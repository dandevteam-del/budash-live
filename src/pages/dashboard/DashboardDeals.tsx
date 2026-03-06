import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Tag } from "lucide-react";
import { useState } from "react";

const DashboardDeals = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [newDeal, setNewDeal] = useState({ title: "", description: "", deal_type: "percent_off", discount_percent: "", slug: "" });

  const { data: merchant } = useQuery({
    queryKey: ["merchant-account", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("merchant_accounts").select("dispensary_id").eq("owner_user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const { data: deals, isLoading } = useQuery({
    queryKey: ["merchant-deals", merchant?.dispensary_id],
    queryFn: async () => {
      const { data, error } = await supabase.from("deals").select("*").eq("dispensary_id", merchant!.dispensary_id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!merchant?.dispensary_id,
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      const slug = newDeal.slug || newDeal.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
      const { error } = await supabase.from("deals").insert({
        title: newDeal.title,
        description: newDeal.description || null,
        deal_type: newDeal.deal_type,
        discount_percent: newDeal.discount_percent ? parseFloat(newDeal.discount_percent) : null,
        dispensary_id: merchant!.dispensary_id,
        slug,
        active: true,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["merchant-deals"] });
      setShowAdd(false);
      setNewDeal({ title: "", description: "", deal_type: "percent_off", discount_percent: "", slug: "" });
      toast.success("Deal created");
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>Deals</h1>
        <button onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-lg text-sm font-semibold uppercase tracking-widest hover:opacity-90"
          style={{ fontFamily: "var(--font-display)" }}><Plus className="w-4 h-4" />Create Deal</button>
      </div>

      {showAdd && (
        <div className="bg-card border border-secondary rounded-xl p-6 mb-8 max-w-2xl">
          <h3 className="text-foreground font-bold text-sm uppercase tracking-wider mb-4">New Deal</h3>
          <div className="space-y-4">
            <input placeholder="Deal title (e.g. 20% Off First Visit)" value={newDeal.title} onChange={(e) => setNewDeal({ ...newDeal, title: e.target.value })}
              className="w-full bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
            <textarea placeholder="Description" value={newDeal.description} onChange={(e) => setNewDeal({ ...newDeal, description: e.target.value })} rows={2}
              className="w-full bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
            <div className="grid grid-cols-2 gap-4">
              <select value={newDeal.deal_type} onChange={(e) => setNewDeal({ ...newDeal, deal_type: e.target.value })}
                className="bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm">
                <option value="percent_off">Percent Off</option><option value="dollar_off">Dollar Off</option><option value="bogo">BOGO</option><option value="bundle">Bundle</option>
              </select>
              <input placeholder="Discount %" type="number" value={newDeal.discount_percent} onChange={(e) => setNewDeal({ ...newDeal, discount_percent: e.target.value })}
                className="bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
            </div>
          </div>
          <button onClick={() => addMutation.mutate()} disabled={!newDeal.title || addMutation.isPending}
            className="mt-4 bg-primary text-primary-foreground px-6 py-2 rounded-lg text-sm font-semibold disabled:opacity-50">
            {addMutation.isPending ? "Creating..." : "Create Deal"}
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-20 bg-secondary/30 rounded-lg animate-pulse" />)}</div>
      ) : (
        <div className="space-y-4">
          {deals?.map((d) => (
            <div key={d.id} className="bg-card border border-secondary rounded-xl p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><Tag className="w-5 h-5 text-primary" /></div>
              <div className="flex-1">
                <h3 className="text-foreground font-bold text-sm">{d.title}</h3>
                {d.description && <p className="text-muted-foreground text-xs mt-1">{d.description}</p>}
                <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                  <span>{d.deal_type}</span>
                  {d.discount_percent && <span>{d.discount_percent}% off</span>}
                  <span className={d.active ? "text-green-400" : "text-red-400"}>{d.active ? "Active" : "Inactive"}</span>
                </div>
              </div>
            </div>
          ))}
          {(!deals || deals.length === 0) && (<div className="text-center py-12 text-muted-foreground">No deals yet. Create your first deal to attract customers.</div>)}
        </div>
      )}
    </div>
  );
};

export default DashboardDeals;
