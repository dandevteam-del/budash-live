import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Globe, Upload, Loader2, CheckCircle, AlertCircle } from "lucide-react";

/**
 * Admin-only panel to trigger public-source menu prefill for any dispensary.
 * Allows pasting a JSON array of products or a URL for scraping.
 */
const PublicPrefillPanel = () => {
  const queryClient = useQueryClient();
  const [selectedDispensary, setSelectedDispensary] = useState("");
  const [jsonInput, setJsonInput] = useState("");
  const [lastResult, setLastResult] = useState<any>(null);

  const { data: dispensaries } = useQuery({
    queryKey: ["all-dispensaries-prefill"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dispensaries")
        .select("id, name, city, claimed")
        .order("name");
      if (error) throw error;
      return data;
    },
  });

  const prefillMutation = useMutation({
    mutationFn: async ({ dispensaryId, products }: { dispensaryId: string; products: any[] }) => {
      const { data, error } = await supabase.functions.invoke("menu-sync", {
        body: {
          action: "public_prefill",
          dispensary_id: dispensaryId,
          products,
        },
      });
      if (error) throw error;
      if (!data.success) throw new Error(data.error || "Prefill failed");
      return data;
    },
    onSuccess: (data) => {
      setLastResult(data);
      queryClient.invalidateQueries({ queryKey: ["pending-products"] });
      toast.success(`Prefilled ${data.products_inserted} of ${data.products_total} products`);
    },
    onError: (e) => {
      toast.error(e.message);
      setLastResult(null);
    },
  });

  const handlePrefill = () => {
    if (!selectedDispensary) {
      toast.error("Select a dispensary");
      return;
    }
    let products: any[];
    try {
      products = JSON.parse(jsonInput);
      if (!Array.isArray(products)) throw new Error("Must be an array");
    } catch {
      toast.error("Invalid JSON — paste an array of product objects");
      return;
    }
    prefillMutation.mutate({ dispensaryId: selectedDispensary, products });
  };

  const sampleJson = `[
  {
    "name": "Blue Dream 3.5g",
    "category": "Flower",
    "brand": "Local Farms",
    "strain_type": "Hybrid",
    "thc_percentage": 22.5,
    "weight": "3.5g",
    "price": 35,
    "sale_price": 30,
    "description": "A classic sativa-dominant hybrid"
  }
]`;

  return (
    <div className="border border-secondary rounded-xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <Globe className="w-5 h-5 text-primary" />
        <div>
          <h3 className="text-foreground font-semibold" style={{ fontFamily: "var(--font-display)" }}>
            Public Source Prefill
          </h3>
          <p className="text-muted-foreground text-xs">
            Import menu data for a dispensary — products will require merchant approval before publishing
          </p>
        </div>
      </div>

      {/* Dispensary selector */}
      <div className="mb-4">
        <label className="text-foreground text-xs font-semibold uppercase tracking-wider block mb-1">
          Target Dispensary
        </label>
        <select
          value={selectedDispensary}
          onChange={(e) => setSelectedDispensary(e.target.value)}
          className="w-full bg-secondary/30 border border-secondary rounded-lg px-3 py-2 text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Select a dispensary…</option>
          {dispensaries?.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name} — {d.city} {d.claimed ? "" : "(unclaimed)"}
            </option>
          ))}
        </select>
      </div>

      {/* JSON input */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <label className="text-foreground text-xs font-semibold uppercase tracking-wider">
            Product Data (JSON Array)
          </label>
          <button
            onClick={() => setJsonInput(sampleJson)}
            className="text-primary text-xs hover:underline"
          >
            Load sample
          </button>
        </div>
        <textarea
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          rows={10}
          placeholder={sampleJson}
          className="w-full bg-secondary/30 border border-secondary rounded-lg px-3 py-2 text-foreground text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary resize-y"
        />
      </div>

      {/* Submit */}
      <button
        onClick={handlePrefill}
        disabled={prefillMutation.isPending || !selectedDispensary || !jsonInput.trim()}
        className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-lg text-sm font-semibold uppercase tracking-widest hover:opacity-90 disabled:opacity-50 transition-opacity"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {prefillMutation.isPending ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Upload className="w-4 h-4" />
        )}
        Import as Pending
      </button>

      {/* Result */}
      {lastResult && (
        <div className="mt-4 border border-secondary rounded-lg p-4 bg-secondary/10">
          <div className="flex items-center gap-2 mb-2">
            {lastResult.errors?.length > 0 ? (
              <AlertCircle className="w-4 h-4 text-yellow-500" />
            ) : (
              <CheckCircle className="w-4 h-4 text-green-500" />
            )}
            <span className="text-foreground text-sm font-semibold">
              {lastResult.products_inserted} / {lastResult.products_total} imported
            </span>
          </div>
          <p className="text-muted-foreground text-xs">
            Status: <span className="text-yellow-500 font-semibold">{lastResult.approval_status}</span> — merchant must approve before products appear on menu
          </p>
          {lastResult.errors?.length > 0 && (
            <ul className="mt-2 text-xs text-destructive space-y-0.5">
              {lastResult.errors.map((e: string, i: number) => (
                <li key={i}>• {e}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default PublicPrefillPanel;
