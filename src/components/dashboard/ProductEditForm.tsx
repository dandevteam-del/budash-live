import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Save, X, Image as ImageIcon } from "lucide-react";

const CATEGORIES = ["Flower", "Pre-Rolls", "Edibles", "Concentrates", "Vapes", "Topicals", "Tinctures", "Accessories", "Seeds"];
const STRAIN_TYPES = ["Indica", "Sativa", "Hybrid", "CBD", ""];

interface ProductEditFormProps {
  dispensaryId: string;
  product?: {
    id: string;
    name: string;
    category: string;
    brand: string | null;
    strain_type: string | null;
    thc_percentage: number | null;
    cbd_percentage: number | null;
    weight: string | null;
    price: number;
    sale_price: number | null;
    description: string | null;
    image_url: string | null;
    in_stock: boolean;
    source_type?: string | null;
  };
  onClose: () => void;
}

export default function ProductEditForm({ dispensaryId, product, onClose }: ProductEditFormProps) {
  const queryClient = useQueryClient();
  const isEdit = !!product;
  const isSynced = product?.source_type && product.source_type !== "manual" && product.source_type !== "csv_import";

  const [form, setForm] = useState({
    name: product?.name || "",
    category: product?.category || "Flower",
    brand: product?.brand || "",
    strain_type: product?.strain_type || "",
    thc_percentage: product?.thc_percentage?.toString() || "",
    cbd_percentage: product?.cbd_percentage?.toString() || "",
    weight: product?.weight || "",
    price: product?.price?.toString() || "",
    sale_price: product?.sale_price?.toString() || "",
    description: product?.description || "",
    in_stock: product?.in_stock ?? true,
    image_url: product?.image_url || "",
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(product?.image_url || null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      let imageUrl = form.image_url;

      // Upload image if selected
      if (imageFile) {
        const ext = imageFile.name.split(".").pop();
        const path = `${dispensaryId}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("menu-uploads")
          .upload(path, imageFile);
        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("menu-uploads")
          .getPublicUrl(path);
        imageUrl = urlData.publicUrl;
      }

      const payload = {
        name: form.name.trim(),
        category: form.category,
        brand: form.brand.trim() || null,
        strain_type: form.strain_type || null,
        thc_percentage: form.thc_percentage ? parseFloat(form.thc_percentage) : null,
        cbd_percentage: form.cbd_percentage ? parseFloat(form.cbd_percentage) : null,
        weight: form.weight.trim() || null,
        price: parseFloat(form.price),
        sale_price: form.sale_price ? parseFloat(form.sale_price) : null,
        description: form.description.trim() || null,
        image_url: imageUrl || null,
        in_stock: form.in_stock,
        dispensary_id: dispensaryId,
        source_type: "manual" as const,
      };

      if (isNaN(payload.price)) throw new Error("Invalid price");

      if (isEdit && isSynced) {
        // Save as overrides instead of directly modifying synced product
        const overrides = Object.entries(payload).filter(([key, val]) => {
          const original = product[key as keyof typeof product];
          return val !== original && key !== "dispensary_id" && key !== "source_type";
        });

        for (const [field, value] of overrides) {
          await supabase.from("product_overrides").upsert({
            product_id: product.id,
            field_name: field,
            override_value: String(value ?? ""),
            overridden_by: (await supabase.auth.getUser()).data.user!.id,
          }, { onConflict: "product_id,field_name" });
        }
      } else if (isEdit) {
        const { error } = await supabase.from("products").update(payload).eq("id", product.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("products").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["merchant-products"] });
      toast.success(isEdit ? "Product updated" : "Product added");
      onClose();
    },
    onError: (e) => toast.error(e.message),
  });

  const set = (field: string, value: string | boolean) => setForm(f => ({ ...f, [field]: value }));

  return (
    <div className="bg-card border border-secondary rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-foreground font-bold text-sm uppercase tracking-wider" style={{ fontFamily: "var(--font-display)" }}>
          {isEdit ? "Edit Product" : "New Product"}
          {isSynced && (
            <span className="ml-2 text-xs font-normal text-accent bg-accent/10 px-2 py-0.5 rounded">
              Synced — edits saved as overrides
            </span>
          )}
        </h3>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Name */}
        <div className="md:col-span-2">
          <label className="text-muted-foreground text-xs uppercase tracking-wider mb-1 block">Product Name *</label>
          <input value={form.name} onChange={e => set("name", e.target.value)}
            className="w-full bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
        </div>

        {/* Category */}
        <div>
          <label className="text-muted-foreground text-xs uppercase tracking-wider mb-1 block">Category</label>
          <select value={form.category} onChange={e => set("category", e.target.value)}
            className="w-full bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm">
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>

        {/* Brand */}
        <div>
          <label className="text-muted-foreground text-xs uppercase tracking-wider mb-1 block">Brand</label>
          <input value={form.brand} onChange={e => set("brand", e.target.value)}
            className="w-full bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
        </div>

        {/* Strain Type */}
        <div>
          <label className="text-muted-foreground text-xs uppercase tracking-wider mb-1 block">Strain Type</label>
          <select value={form.strain_type} onChange={e => set("strain_type", e.target.value)}
            className="w-full bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm">
            <option value="">None</option>
            {STRAIN_TYPES.filter(Boolean).map(s => <option key={s}>{s}</option>)}
          </select>
        </div>

        {/* Weight */}
        <div>
          <label className="text-muted-foreground text-xs uppercase tracking-wider mb-1 block">Weight / Size</label>
          <input value={form.weight} onChange={e => set("weight", e.target.value)} placeholder="e.g. 3.5g, 1oz"
            className="w-full bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
        </div>

        {/* THC */}
        <div>
          <label className="text-muted-foreground text-xs uppercase tracking-wider mb-1 block">THC %</label>
          <input type="number" step="0.1" value={form.thc_percentage} onChange={e => set("thc_percentage", e.target.value)}
            className="w-full bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
        </div>

        {/* CBD */}
        <div>
          <label className="text-muted-foreground text-xs uppercase tracking-wider mb-1 block">CBD %</label>
          <input type="number" step="0.1" value={form.cbd_percentage} onChange={e => set("cbd_percentage", e.target.value)}
            className="w-full bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
        </div>

        {/* Price */}
        <div>
          <label className="text-muted-foreground text-xs uppercase tracking-wider mb-1 block">Price *</label>
          <input type="number" step="0.01" value={form.price} onChange={e => set("price", e.target.value)}
            className="w-full bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
        </div>

        {/* Sale Price */}
        <div>
          <label className="text-muted-foreground text-xs uppercase tracking-wider mb-1 block">Sale Price</label>
          <input type="number" step="0.01" value={form.sale_price} onChange={e => set("sale_price", e.target.value)}
            className="w-full bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
        </div>

        {/* In Stock Toggle */}
        <div className="flex items-center gap-3">
          <label className="text-muted-foreground text-xs uppercase tracking-wider">In Stock</label>
          <button
            onClick={() => set("in_stock", !form.in_stock)}
            className={`w-10 h-5 rounded-full transition-colors ${form.in_stock ? "bg-primary" : "bg-secondary"}`}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition-transform ${form.in_stock ? "translate-x-5" : "translate-x-0.5"}`} />
          </button>
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <label className="text-muted-foreground text-xs uppercase tracking-wider mb-1 block">Description</label>
          <textarea rows={3} value={form.description} onChange={e => set("description", e.target.value)}
            className="w-full bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50 resize-none" />
        </div>

        {/* Image Upload */}
        <div className="md:col-span-2">
          <label className="text-muted-foreground text-xs uppercase tracking-wider mb-1 block">Product Image</label>
          <div className="flex items-center gap-4">
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="w-16 h-16 rounded-lg object-cover border border-secondary" />
            ) : (
              <div className="w-16 h-16 rounded-lg border border-dashed border-secondary flex items-center justify-center">
                <ImageIcon className="w-5 h-5 text-muted-foreground" />
              </div>
            )}
            <label className="cursor-pointer text-primary text-sm font-medium hover:underline">
              {imagePreview ? "Change image" : "Upload image"}
              <input type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />
            </label>
          </div>
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button
          onClick={() => saveMutation.mutate()}
          disabled={!form.name.trim() || !form.price || saveMutation.isPending}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saveMutation.isPending ? "Saving..." : isEdit ? "Save Changes" : "Add Product"}
        </button>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-sm">Cancel</button>
      </div>
    </div>
  );
}
