import { useMerchantAccount } from "@/hooks/useMerchantAccount";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ClipboardList } from "lucide-react";

type OrderStatus = "pending" | "confirmed" | "preparing" | "ready" | "fulfilled" | "cancelled";

interface Order {
  id: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  total: number;
  status: OrderStatus;
  fulfillment_type: string;
  notes: string | null;
  created_at: string;
}

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string; next: OrderStatus | null; nextLabel: string | null }> = {
  pending:   { label: "Pending",   color: "text-yellow-400", bg: "bg-yellow-400/10",  next: "confirmed",  nextLabel: "Accept" },
  confirmed: { label: "Confirmed", color: "text-blue-400",   bg: "bg-blue-400/10",    next: "preparing",  nextLabel: "Start Preparing" },
  preparing: { label: "Preparing", color: "text-orange-400", bg: "bg-orange-400/10",  next: "ready",      nextLabel: "Mark Ready" },
  ready:     { label: "Ready",     color: "text-green-400",  bg: "bg-green-400/10",   next: "fulfilled",  nextLabel: "Mark Fulfilled" },
  fulfilled: { label: "Fulfilled", color: "text-muted-foreground", bg: "bg-secondary/30", next: null, nextLabel: null },
  cancelled: { label: "Cancelled", color: "text-red-400",    bg: "bg-red-400/10",     next: null,         nextLabel: null },
};

const DashboardOrders = () => {
  const { dispensaryId } = useMerchantAccount();
  const queryClient = useQueryClient();

  const { data: orders, isLoading } = useQuery({
    queryKey: ["merchant-orders", dispensaryId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("id, customer_name, customer_email, customer_phone, total, status, fulfillment_type, notes, created_at")
        .eq("dispensary_id", dispensaryId!)
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data as Order[];
    },
    enabled: !!dispensaryId,
    refetchInterval: 30_000,
  });

  const updateStatus = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: OrderStatus }) => {
      const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
      if (error) throw error;
      await supabase.from("order_status_history").insert({ order_id: orderId, status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["merchant-orders"] });
      queryClient.invalidateQueries({ queryKey: ["dash-order-stats"] });
      toast.success("Order status updated");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Update failed"),
  });

  const activeOrders = orders?.filter((o) => !["fulfilled", "cancelled"].includes(o.status)) || [];
  const completedOrders = orders?.filter((o) => ["fulfilled", "cancelled"].includes(o.status)) || [];

  const OrderCard = ({ order }: { order: Order }) => {
    const cfg = STATUS_CONFIG[order.status];
    return (
      <div className="bg-card border border-secondary rounded-xl p-5">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
              <span className="text-xs text-muted-foreground capitalize">{order.fulfillment_type}</span>
            </div>
            <p className="text-foreground font-semibold">{order.customer_name || "Anonymous"}</p>
            <div className="text-xs text-muted-foreground mt-0.5 space-x-2">
              {order.customer_email && <span>{order.customer_email}</span>}
              {order.customer_phone && <span>{order.customer_phone}</span>}
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="text-foreground font-bold text-lg" style={{ fontFamily: "var(--font-display)" }}>${Number(order.total).toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleString()}</p>
          </div>
        </div>
        {order.notes && (
          <p className="text-sm text-muted-foreground bg-secondary/30 rounded-lg px-3 py-2 mb-3 italic">"{order.notes}"</p>
        )}
        <div className="flex items-center gap-2">
          {cfg.next && (
            <button
              onClick={() => updateStatus.mutate({ orderId: order.id, status: cfg.next! })}
              disabled={updateStatus.isPending}
              className="flex-1 bg-primary text-primary-foreground text-xs font-semibold uppercase tracking-wider py-2 px-4 rounded-lg hover:opacity-90 disabled:opacity-50"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {cfg.nextLabel}
            </button>
          )}
          {!["cancelled", "fulfilled"].includes(order.status) && (
            <button
              onClick={() => updateStatus.mutate({ orderId: order.id, status: "cancelled" })}
              disabled={updateStatus.isPending}
              className="text-xs text-muted-foreground hover:text-red-400 transition-colors px-3 py-2"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>Orders</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage pickup and delivery orders · Auto-refreshes every 30s</p>
        </div>
        {activeOrders.length > 0 && (
          <span className="bg-primary/20 text-primary text-sm font-bold px-3 py-1 rounded-full">{activeOrders.length} active</span>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-4">{[1,2,3].map((i) => <div key={i} className="h-32 bg-secondary/30 rounded-xl animate-pulse" />)}</div>
      ) : (
        <>
          {activeOrders.length > 0 ? (
            <div className="mb-10">
              <h2 className="text-foreground text-xs uppercase tracking-wider font-semibold mb-4">Active ({activeOrders.length})</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {activeOrders.map((o) => <OrderCard key={o.id} order={o} />)}
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-muted-foreground mb-10">
              <ClipboardList className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="font-medium">No active orders</p>
              <p className="text-sm mt-1">New orders will appear here automatically</p>
            </div>
          )}
          {completedOrders.length > 0 && (
            <div>
              <h2 className="text-foreground text-xs uppercase tracking-wider font-semibold mb-4">Completed</h2>
              <div className="space-y-3">
                {completedOrders.slice(0, 10).map((o) => (
                  <div key={o.id} className="flex items-center justify-between bg-card border border-secondary/50 rounded-xl px-5 py-3">
                    <div>
                      <p className="text-foreground text-sm font-medium">{o.customer_name || "Anonymous"}</p>
                      <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString()} · {o.fulfillment_type}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-foreground text-sm font-semibold">${Number(o.total).toFixed(2)}</p>
                      <p className={`text-xs ${STATUS_CONFIG[o.status].color}`}>{STATUS_CONFIG[o.status].label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DashboardOrders;
