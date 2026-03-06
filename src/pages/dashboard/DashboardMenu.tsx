import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

const DashboardMenu = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: "", category: "Flower", price: "", weight: "", description: "" });

  const { data: merchant } = useQuery({
    queryKey: ["merchant-account", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("merchant_accounts").select("dispensary_id").eq("owner_user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ["merchant-products", merchant?.dispensary_id],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("dispensary_id", merchant!.dispensary_id).order("category").order("name");
      if (error) throw error;
      return data;
    },
    enabled: !!merchant?.dispensary_id,
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("products").insert({
        name: newProduct.name,
        category: newProduct.category,
        price: parseFloat(newProduct.price),
        weight: newProduct.weight || null,
        description: newProduct.description || null,
        dispensary_id: merchant!.dispensary_id,
        in_stock: true,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["merchant-products"] });
      setShowAdd(false);
      setNewProduct({ name: "", category: "Flower", price: "", weight: "", description: "" });
      toast.success("Product added");
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["merchant-products"] });
      toast.success("Product removed");
    },
    onError: (e) => toast.error(e.message),
  });

  const categories = ["Flower", "Pre-Rolls", "Edibles", "Concentrates", "Vapes", "Topicals", "Tinctures"];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>Menu Manager</h1>
        <button onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-lg text-sm font-semibold uppercase tracking-widest hover:opacity-90"
          style={{ fontFamily: "var(--font-display)" }}>
          <Plus className="w-4 h-4" />Add Product
        </button>
      </div>

      {showAdd && (
        <div className="bg-card border border-secondary rounded-xl p-6 mb-8 max-w-2xl">
          <h3 className="text-foreground font-bold text-sm uppercase tracking-wider mb-4">New Product</h3>
          <div className="grid grid-cols-2 gap-4">
            <input placeholder="Product name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              className="col-span-2 bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
            <select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
              className="bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm">
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
            <input placeholder="Price" type="number" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
              className="bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
            <input placeholder="Weight (e.g. 3.5g)" value={newProduct.weight} onChange={(e) => setNewProduct({ ...newProduct, weight: e.target.value })}
              className="bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
            <input placeholder="Description" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
              className="bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
          </div>
          <button onClick={() => addMutation.mutate()} disabled={!newProduct.name || !newProduct.price || addMutation.isPending}
            className="mt-4 bg-primary text-primary-foreground px-6 py-2 rounded-lg text-sm font-semibold disabled:opacity-50">
            {addMutation.isPending ? "Adding..." : "Add Product"}
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-secondary/30 rounded-lg animate-pulse" />)}</div>
      ) : (
        <div className="border border-secondary rounded-xl overflow-hidden">
          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-6 py-3 bg-secondary/30 text-muted-foreground text-xs uppercase tracking-wider font-semibold">
            <span>Product</span><span>Category</span><span>Price</span><span></span>
          </div>
          {products?.map((p) => (
            <div key={p.id} className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-6 py-3 border-t border-secondary/50 items-center">
              <div><p className="text-foreground text-sm font-medium">{p.name}</p>{p.weight && <p className="text-muted-foreground text-xs">{p.weight}</p>}</div>
              <span className="text-muted-foreground text-sm">{p.category}</span>
              <span className="text-primary font-semibold text-sm">${p.price}</span>
              <button onClick={() => deleteMutation.mutate(p.id)} className="text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
          {(!products || products.length === 0) && (<div className="px-6 py-8 text-center text-muted-foreground">No products yet. Add your first product above.</div>)}
        </div>
      )}
    </div>
  );
};

export default DashboardMenu;
