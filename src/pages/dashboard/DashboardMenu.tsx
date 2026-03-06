import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2, Pencil, Upload, Package, Plug, ShieldCheck } from "lucide-react";
import { useState } from "react";
import CSVMenuUpload from "@/components/dashboard/CSVMenuUpload";
import POSIntegrationPanel from "@/components/dashboard/POSIntegrationPanel";
import ProductEditForm from "@/components/dashboard/ProductEditForm";
import ApprovalQueue from "@/components/dashboard/ApprovalQueue";

const DashboardMenu = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showCSV, setShowCSV] = useState(false);
  const [showPOS, setShowPOS] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showApprovalQueue, setShowApprovalQueue] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("all");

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
      const { data, error } = await supabase.from("products").select("*").eq("dispensary_id", merchant!.dispensary_id).neq("approval_status", "rejected").order("category").order("name");
      if (error) throw error;
      return data;
    },
    enabled: !!merchant?.dispensary_id,
  });

  const { data: pendingCount } = useQuery({
    queryKey: ["pending-count", merchant?.dispensary_id],
    queryFn: async () => {
      const { count } = await supabase.from("products").select("id", { count: "exact", head: true }).eq("dispensary_id", merchant!.dispensary_id).eq("approval_status", "pending_review");
      return count || 0;
    },
    enabled: !!merchant?.dispensary_id,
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

  const categories = Array.from(new Set(products?.map(p => p.category) || [])).sort();
  const filtered = filterCategory === "all" ? products : products?.filter(p => p.category === filterCategory);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>Menu Manager</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {products?.length || 0} products • {categories.length} categories
          </p>
        </div>
        <div className="flex items-center gap-3">
          {(pendingCount ?? 0) > 0 && (
            <button
              onClick={() => { setShowApprovalQueue(!showApprovalQueue); setShowPOS(false); setShowCSV(false); setShowAddForm(false); setEditingProduct(null); }}
              className="relative flex items-center gap-2 border border-yellow-500/50 text-yellow-500 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-yellow-500/10 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />Review
              <span className="absolute -top-2 -right-2 bg-yellow-500 text-background text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {pendingCount}
              </span>
            </button>
          )}
          <button
            onClick={() => { setShowPOS(!showPOS); setShowCSV(false); setShowAddForm(false); setEditingProduct(null); setShowApprovalQueue(false); }}
            className="flex items-center gap-2 border border-secondary text-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:bg-secondary/30 transition-colors"
          >
            <Plug className="w-4 h-4" />POS Sync
          </button>
          <button
            onClick={() => { setShowCSV(!showCSV); setShowPOS(false); setShowAddForm(false); setEditingProduct(null); setShowApprovalQueue(false); }}
            className="flex items-center gap-2 border border-secondary text-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:bg-secondary/30 transition-colors"
          >
            <Upload className="w-4 h-4" />CSV Import
          </button>
          <button
            onClick={() => { setShowAddForm(!showAddForm); setShowCSV(false); setShowPOS(false); setEditingProduct(null); setShowApprovalQueue(false); }}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2 rounded-lg text-sm font-semibold uppercase tracking-widest hover:opacity-90"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <Plus className="w-4 h-4" />Add Product
          </button>
        </div>
      </div>

      {/* POS Integration Panel */}
      {showPOS && merchant?.dispensary_id && (
        <div className="mb-6">
          <POSIntegrationPanel dispensaryId={merchant.dispensary_id} />
        </div>
      )}

      {/* CSV Upload Panel */}
      {showCSV && merchant?.dispensary_id && (
        <div className="mb-6">
          <CSVMenuUpload dispensaryId={merchant.dispensary_id} />
        </div>
      )}

      {/* Approval Queue */}
      {showApprovalQueue && merchant?.dispensary_id && (
        <div className="mb-6">
          <ApprovalQueue dispensaryId={merchant.dispensary_id} />
        </div>
      )}

      {/* Add/Edit Product Form */}
      {(showAddForm || editingProduct) && merchant?.dispensary_id && (
        <div className="mb-6">
          <ProductEditForm
            dispensaryId={merchant.dispensary_id}
            product={editingProduct || undefined}
            onClose={() => { setShowAddForm(false); setEditingProduct(null); }}
          />
        </div>
      )}

      {/* Category Filter */}
      {categories.length > 1 && (
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          <button
            onClick={() => setFilterCategory("all")}
            className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              filterCategory === "all" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            All ({products?.length})
          </button>
          {categories.map(cat => {
            const count = products?.filter(p => p.category === cat).length || 0;
            return (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  filterCategory === cat ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Product List */}
      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 bg-secondary/30 rounded-lg animate-pulse" />)}</div>
      ) : (
        <div className="border border-secondary rounded-xl overflow-hidden">
          <div className="grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 px-6 py-3 bg-secondary/30 text-muted-foreground text-xs uppercase tracking-wider font-semibold">
            <span></span><span>Product</span><span>Category</span><span>Price</span><span>Stock</span><span></span>
          </div>
          {filtered?.map((p) => (
            <div key={p.id} className="grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 px-6 py-3 border-t border-secondary/50 items-center">
              {/* Image */}
              <div className="w-10 h-10 rounded-lg bg-secondary/30 overflow-hidden flex items-center justify-center">
                {p.image_url ? (
                  <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <Package className="w-4 h-4 text-muted-foreground" />
                )}
              </div>
              {/* Name */}
              <div>
                <p className="text-foreground text-sm font-medium">{p.name}</p>
                <div className="flex items-center gap-2">
                  {p.weight && <span className="text-muted-foreground text-xs">{p.weight}</span>}
                  {p.brand && <span className="text-muted-foreground text-xs">• {p.brand}</span>}
                  {p.thc_percentage && <span className="text-muted-foreground text-xs">• THC {p.thc_percentage}%</span>}
                </div>
              </div>
              {/* Category */}
              <span className="text-muted-foreground text-sm">{p.category}</span>
              {/* Price */}
              <div className="text-right">
                {p.sale_price ? (
                  <>
                    <span className="text-primary font-semibold text-sm">${p.sale_price}</span>
                    <span className="text-muted-foreground text-xs line-through ml-1">${p.price}</span>
                  </>
                ) : (
                  <span className="text-primary font-semibold text-sm">${p.price}</span>
                )}
              </div>
              {/* Stock */}
              <span className={`text-xs font-medium ${p.in_stock ? "text-green-500" : "text-destructive"}`}>
                {p.in_stock ? "In Stock" : "Out"}
              </span>
              {/* Actions */}
              <div className="flex items-center gap-2">
                <button onClick={() => { setEditingProduct(p); setShowAddForm(false); setShowCSV(false); }} className="text-muted-foreground hover:text-foreground transition-colors">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => deleteMutation.mutate(p.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {(!filtered || filtered.length === 0) && (
            <div className="px-6 py-8 text-center text-muted-foreground">
              {filterCategory !== "all" ? `No ${filterCategory} products.` : "No products yet. Add products manually or import a CSV above."}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DashboardMenu;
