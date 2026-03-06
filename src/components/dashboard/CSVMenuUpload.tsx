import { useState, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Upload, FileText, AlertCircle, CheckCircle2, X, ArrowRight } from "lucide-react";

interface ParsedRow {
  name: string;
  category: string;
  brand: string;
  strain_type: string;
  thc_percentage: string;
  cbd_percentage: string;
  weight: string;
  price: string;
  sale_price: string;
  description: string;
  in_stock: string;
  [key: string]: string;
}

interface ColumnMapping {
  [csvColumn: string]: string;
}

const PRODUCT_FIELDS = [
  { value: "name", label: "Product Name", required: true },
  { value: "category", label: "Category" },
  { value: "brand", label: "Brand" },
  { value: "strain_type", label: "Strain Type" },
  { value: "thc_percentage", label: "THC %" },
  { value: "cbd_percentage", label: "CBD %" },
  { value: "weight", label: "Weight" },
  { value: "price", label: "Price", required: true },
  { value: "sale_price", label: "Sale Price" },
  { value: "description", label: "Description" },
  { value: "in_stock", label: "In Stock" },
  { value: "_skip", label: "— Skip —" },
];

function parseCSV(text: string): { headers: string[]; rows: string[][] } {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return { headers: [], rows: [] };
  
  const parseRow = (line: string): string[] => {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
        else inQuotes = !inQuotes;
      } else if (char === "," && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = parseRow(lines[0]);
  const rows = lines.slice(1).filter(l => l.trim()).map(parseRow);
  return { headers, rows };
}

function autoMapColumns(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {};
  const patterns: Record<string, RegExp> = {
    name: /^(product.?name|name|title|item)$/i,
    category: /^(category|type|product.?type)$/i,
    brand: /^(brand|manufacturer|vendor)$/i,
    strain_type: /^(strain.?type|strain|genetics)$/i,
    thc_percentage: /^(thc|thc.?%|thc.?percent)$/i,
    cbd_percentage: /^(cbd|cbd.?%|cbd.?percent)$/i,
    weight: /^(weight|size|quantity|amount)$/i,
    price: /^(price|cost|retail.?price)$/i,
    sale_price: /^(sale.?price|discount.?price|promo.?price)$/i,
    description: /^(description|desc|details|notes)$/i,
    in_stock: /^(in.?stock|available|stock|inventory)$/i,
  };

  for (const header of headers) {
    for (const [field, regex] of Object.entries(patterns)) {
      if (regex.test(header)) {
        mapping[header] = field;
        break;
      }
    }
    if (!mapping[header]) mapping[header] = "_skip";
  }
  return mapping;
}

interface CSVMenuUploadProps {
  dispensaryId: string;
}

export default function CSVMenuUpload({ dispensaryId }: CSVMenuUploadProps) {
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<"upload" | "map" | "preview" | "done">("upload");
  const [csvData, setCsvData] = useState<{ headers: string[]; rows: string[][] }>({ headers: [], rows: [] });
  const [columnMapping, setColumnMapping] = useState<ColumnMapping>({});
  const [mappedProducts, setMappedProducts] = useState<ParsedRow[]>([]);
  const [importStats, setImportStats] = useState({ added: 0, errors: 0 });

  // Fetch category mapping rules for normalization
  const { data: categoryRules } = useQuery({
    queryKey: ["category-mapping-rules"],
    queryFn: async () => {
      const { data } = await supabase.from("category_mapping_rules").select("source_value, canonical_category, canonical_subcategory");
      return data || [];
    },
  });

  const normalizeCategory = useCallback((raw: string): string => {
    if (!raw) return "Flower";
    const lower = raw.toLowerCase().trim();
    const rule = categoryRules?.find(r => r.source_value === lower);
    return rule?.canonical_category || raw;
  }, [categoryRules]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      const parsed = parseCSV(text);
      if (parsed.headers.length === 0) {
        toast.error("Could not parse CSV — check file format");
        return;
      }
      setCsvData(parsed);
      setColumnMapping(autoMapColumns(parsed.headers));
      setStep("map");
    };
    reader.readAsText(file);
  };

  const handleMappingConfirm = () => {
    const nameCol = Object.entries(columnMapping).find(([, v]) => v === "name")?.[0];
    const priceCol = Object.entries(columnMapping).find(([, v]) => v === "price")?.[0];

    if (!nameCol) { toast.error("Please map a column to 'Product Name'"); return; }
    if (!priceCol) { toast.error("Please map a column to 'Price'"); return; }

    const products = csvData.rows.map(row => {
      const product: ParsedRow = {
        name: "", category: "", brand: "", strain_type: "",
        thc_percentage: "", cbd_percentage: "", weight: "",
        price: "", sale_price: "", description: "", in_stock: "true",
      };
      csvData.headers.forEach((header, i) => {
        const field = columnMapping[header];
        if (field && field !== "_skip") {
          product[field] = row[i] || "";
        }
      });
      product.category = normalizeCategory(product.category);
      return product;
    }).filter(p => p.name.trim() && p.price.trim());

    setMappedProducts(products);
    setStep("preview");
  };

  const importMutation = useMutation({
    mutationFn: async () => {
      let added = 0;
      let errors = 0;

      for (const product of mappedProducts) {
        const price = parseFloat(product.price.replace(/[^0-9.]/g, ""));
        if (isNaN(price)) { errors++; continue; }

        const salePrice = product.sale_price ? parseFloat(product.sale_price.replace(/[^0-9.]/g, "")) : null;
        const thc = product.thc_percentage ? parseFloat(product.thc_percentage.replace(/[^0-9.]/g, "")) : null;
        const cbd = product.cbd_percentage ? parseFloat(product.cbd_percentage.replace(/[^0-9.]/g, "")) : null;

        const { error } = await supabase.from("products").insert({
          name: product.name.trim(),
          category: product.category || "Flower",
          brand: product.brand || null,
          strain_type: product.strain_type || null,
          thc_percentage: thc,
          cbd_percentage: cbd,
          weight: product.weight || null,
          price,
          sale_price: isNaN(salePrice as number) ? null : salePrice,
          description: product.description || null,
          in_stock: product.in_stock?.toLowerCase() !== "false" && product.in_stock !== "0",
          dispensary_id: dispensaryId,
          source_type: "csv_import",
          last_synced_at: new Date().toISOString(),
        });

        if (error) errors++;
        else added++;
      }

      // Log the sync
      await supabase.from("menu_sync_logs").insert({
        dispensary_id: dispensaryId,
        source_type: "csv_import",
        sync_status: errors === 0 ? "success" : "partial",
        records_processed: added,
        errors_json: errors > 0 ? { count: errors } : null,
      });

      return { added, errors };
    },
    onSuccess: (stats) => {
      setImportStats(stats);
      setStep("done");
      queryClient.invalidateQueries({ queryKey: ["merchant-products"] });
      toast.success(`Imported ${stats.added} products`);
    },
    onError: (e) => toast.error(e.message),
  });

  const reset = () => {
    setStep("upload");
    setCsvData({ headers: [], rows: [] });
    setColumnMapping({});
    setMappedProducts([]);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="bg-card border border-secondary rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-foreground font-bold text-sm uppercase tracking-wider" style={{ fontFamily: "var(--font-display)" }}>
          CSV Menu Import
        </h3>
        {step !== "upload" && (
          <button onClick={reset} className="text-muted-foreground hover:text-foreground text-xs flex items-center gap-1">
            <X className="w-3 h-3" /> Reset
          </button>
        )}
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6 text-xs">
        {["Upload", "Map Columns", "Preview", "Done"].map((label, i) => {
          const stepIndex = ["upload", "map", "preview", "done"].indexOf(step);
          return (
            <div key={label} className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded ${i <= stepIndex ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                {label}
              </span>
              {i < 3 && <ArrowRight className="w-3 h-3 text-muted-foreground" />}
            </div>
          );
        })}
      </div>

      {/* Step 1: Upload */}
      {step === "upload" && (
        <div
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed border-secondary rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
        >
          <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-foreground font-medium mb-1">Drop CSV file or click to browse</p>
          <p className="text-muted-foreground text-xs">Supports standard CSV with headers. Max 10MB.</p>
          <input ref={fileRef} type="file" accept=".csv" onChange={handleFileSelect} className="hidden" />
        </div>
      )}

      {/* Step 2: Column Mapping */}
      {step === "map" && (
        <div>
          <p className="text-muted-foreground text-sm mb-4">
            We detected {csvData.headers.length} columns and {csvData.rows.length} rows. Map each CSV column to a product field:
          </p>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {csvData.headers.map((header) => (
              <div key={header} className="flex items-center gap-3">
                <span className="text-foreground text-sm w-40 truncate flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  {header}
                </span>
                <ArrowRight className="w-3 h-3 text-muted-foreground shrink-0" />
                <select
                  value={columnMapping[header] || "_skip"}
                  onChange={(e) => setColumnMapping({ ...columnMapping, [header]: e.target.value })}
                  className="bg-background border border-secondary rounded-lg px-3 py-1.5 text-foreground text-sm flex-1"
                >
                  {PRODUCT_FIELDS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label} {f.required ? "*" : ""}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <button
            onClick={handleMappingConfirm}
            className="mt-4 bg-primary text-primary-foreground px-6 py-2 rounded-lg text-sm font-semibold"
          >
            Preview Import
          </button>
        </div>
      )}

      {/* Step 3: Preview */}
      {step === "preview" && (
        <div>
          <p className="text-muted-foreground text-sm mb-4">
            Ready to import <span className="text-primary font-semibold">{mappedProducts.length}</span> products. Preview:
          </p>
          <div className="border border-secondary rounded-lg overflow-hidden max-h-64 overflow-y-auto">
            <div className="grid grid-cols-[1fr_auto_auto_auto] gap-3 px-4 py-2 bg-secondary/30 text-muted-foreground text-xs uppercase tracking-wider font-semibold sticky top-0">
              <span>Name</span><span>Category</span><span>Price</span><span>THC</span>
            </div>
            {mappedProducts.slice(0, 20).map((p, i) => (
              <div key={i} className="grid grid-cols-[1fr_auto_auto_auto] gap-3 px-4 py-2 border-t border-secondary/30 text-sm">
                <span className="text-foreground truncate">{p.name}</span>
                <span className="text-muted-foreground">{p.category}</span>
                <span className="text-primary">${parseFloat(p.price.replace(/[^0-9.]/g, "")).toFixed(2)}</span>
                <span className="text-muted-foreground">{p.thc_percentage ? `${p.thc_percentage}%` : "—"}</span>
              </div>
            ))}
            {mappedProducts.length > 20 && (
              <div className="px-4 py-2 text-center text-muted-foreground text-xs">
                +{mappedProducts.length - 20} more products
              </div>
            )}
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => importMutation.mutate()}
              disabled={importMutation.isPending}
              className="bg-primary text-primary-foreground px-6 py-2 rounded-lg text-sm font-semibold disabled:opacity-50"
            >
              {importMutation.isPending ? `Importing... (${mappedProducts.length})` : `Import ${mappedProducts.length} Products`}
            </button>
            <button onClick={() => setStep("map")} className="text-muted-foreground hover:text-foreground text-sm">
              Back to mapping
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Done */}
      {step === "done" && (
        <div className="text-center py-4">
          <CheckCircle2 className="w-10 h-10 text-primary mx-auto mb-3" />
          <p className="text-foreground font-semibold mb-1">Import Complete</p>
          <p className="text-muted-foreground text-sm">
            {importStats.added} products added
            {importStats.errors > 0 && (
              <span className="text-destructive ml-2">• {importStats.errors} errors</span>
            )}
          </p>
          <button onClick={reset} className="mt-4 text-primary text-sm font-medium hover:underline">
            Import another file
          </button>
        </div>
      )}
    </div>
  );
}
