import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Check, X, Package, Clock, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

interface ApprovalQueueProps {
  dispensaryId: string;
}

const ApprovalQueue = ({ dispensaryId }: ApprovalQueueProps) => {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const { data: pendingProducts, isLoading } = useQuery({
    queryKey: ["pending-products", dispensaryId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("dispensary_id", dispensaryId)
        .eq("approval_status", "pending_review")
        .order("last_synced_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const bulkMutation = useMutation({
    mutationFn: async ({ ids, action }: { ids: string[]; action: "approved" | "rejected" }) => {
      const { error } = await supabase
        .from("products")
        .update({ approval_status: action, updated_at: new Date().toISOString() })
        .in("id", ids);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["pending-products"] });
      queryClient.invalidateQueries({ queryKey: ["merchant-products"] });
      toast.success(`${vars.ids.length} product(s) ${vars.action}`);
      setSelected(new Set());
    },
    onError: (e) => toast.error(e.message),
  });

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (!pendingProducts) return;
    if (selected.size === pendingProducts.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(pendingProducts.map((p) => p.id)));
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-16 bg-secondary/30 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (!pendingProducts || pendingProducts.length === 0) {
    return (
      <div className="border border-secondary rounded-xl p-8 text-center">
        <Check className="w-8 h-8 text-green-500 mx-auto mb-3" />
        <p className="text-foreground font-semibold">All caught up!</p>
        <p className="text-muted-foreground text-sm mt-1">No products awaiting approval.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow-500" />
          <div>
            <p className="text-foreground font-semibold text-sm">
              {pendingProducts.length} product{pendingProducts.length !== 1 ? "s" : ""} awaiting review
            </p>
            <p className="text-muted-foreground text-xs">
              Imported from public sources — review before publishing to your menu
            </p>
          </div>
        </div>
        {selected.size > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => bulkMutation.mutate({ ids: Array.from(selected), action: "approved" })}
              disabled={bulkMutation.isPending}
              className="flex items-center gap-1.5 bg-green-600 text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-green-700 transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              Approve ({selected.size})
            </button>
            <button
              onClick={() => bulkMutation.mutate({ ids: Array.from(selected), action: "rejected" })}
              disabled={bulkMutation.isPending}
              className="flex items-center gap-1.5 bg-destructive text-destructive-foreground px-4 py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              Reject ({selected.size})
            </button>
          </div>
        )}
      </div>

      {/* Product list */}
      <div className="border border-secondary rounded-xl overflow-hidden">
        {/* Select all header */}
        <div className="flex items-center gap-4 px-4 py-2 bg-secondary/30 border-b border-secondary/50">
          <input
            type="checkbox"
            checked={selected.size === pendingProducts.length}
            onChange={selectAll}
            className="w-4 h-4 rounded border-secondary accent-primary"
          />
          <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold flex-1">
            Select all
          </span>
          <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold w-24">Category</span>
          <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold w-20 text-right">Price</span>
          <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold w-28 text-right">Imported</span>
          <span className="w-20" />
        </div>

        {pendingProducts.map((p) => (
          <div
            key={p.id}
            className={`flex items-center gap-4 px-4 py-3 border-t border-secondary/50 transition-colors ${
              selected.has(p.id) ? "bg-primary/5" : ""
            }`}
          >
            <input
              type="checkbox"
              checked={selected.has(p.id)}
              onChange={() => toggleSelect(p.id)}
              className="w-4 h-4 rounded border-secondary accent-primary"
            />
            {/* Product info */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-secondary/30 overflow-hidden flex items-center justify-center shrink-0">
                {p.image_url ? (
                  <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <Package className="w-4 h-4 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-foreground text-sm font-medium truncate">{p.name}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {p.brand && <span>{p.brand}</span>}
                  {p.weight && <span>• {p.weight}</span>}
                  {p.thc_percentage && <span>• THC {p.thc_percentage}%</span>}
                </div>
              </div>
            </div>

            <span className="text-muted-foreground text-sm w-24 truncate">{p.category}</span>
            <span className="text-primary font-semibold text-sm w-20 text-right">${p.price}</span>
            <span className="text-muted-foreground text-xs w-28 text-right flex items-center justify-end gap-1">
              <Clock className="w-3 h-3" />
              {p.last_synced_at ? format(new Date(p.last_synced_at), "MMM d, h:mm a") : "—"}
            </span>

            {/* Quick actions */}
            <div className="flex items-center gap-1 w-20 justify-end">
              <button
                onClick={() => bulkMutation.mutate({ ids: [p.id], action: "approved" })}
                disabled={bulkMutation.isPending}
                className="p-1.5 rounded-md text-green-500 hover:bg-green-500/10 transition-colors"
                title="Approve"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={() => bulkMutation.mutate({ ids: [p.id], action: "rejected" })}
                disabled={bulkMutation.isPending}
                className="p-1.5 rounded-md text-destructive hover:bg-destructive/10 transition-colors"
                title="Reject"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ApprovalQueue;
