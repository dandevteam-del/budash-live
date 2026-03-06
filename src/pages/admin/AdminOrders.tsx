import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Search, Filter } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  confirmed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  preparing: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  ready: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  fulfilled: "bg-green-500/10 text-green-400 border-green-500/20",
  cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
};

const STATUSES = ["all", "pending", "confirmed", "preparing", "ready", "fulfilled", "cancelled"];

const AdminOrders = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: orders, isLoading } = useQuery({
    queryKey: ["admin-orders", statusFilter],
    queryFn: async () => {
      let q = supabase
        .from("orders")
        .select("*, dispensaries(name), order_items(product_name, quantity, unit_price)")
        .order("created_at", { ascending: false })
        .limit(200);
      if (statusFilter !== "all") q = q.eq("status", statusFilter);
      const { data, error } = await q;
      if (error) throw error;
      return data || [];
    },
    refetchInterval: 30_000,
  });

  const filtered = (orders || []).filter((o: any) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      o.customer_name?.toLowerCase().includes(s) ||
      o.customer_email?.toLowerCase().includes(s) ||
      o.id?.toLowerCase().includes(s) ||
      o.dispensaries?.name?.toLowerCase().includes(s)
    );
  });

  const totalRevenue = (orders || [])
    .filter((o: any) => o.status === "fulfilled")
    .reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0);

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>All Orders</h1>
      <p className="text-muted-foreground text-sm mb-6">
        Platform-wide order activity · {orders?.length || 0} orders · <span className="text-green-400">${totalRevenue.toFixed(0)} fulfilled</span>
      </p>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search customer, dispensary, order ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-card border border-secondary rounded-lg pl-10 pr-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none bg-card border border-secondary rounded-lg pl-10 pr-8 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50 capitalize cursor-pointer">
            {STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-card border border-secondary rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-secondary">
              <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider">Order</th>
              <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider hidden sm:table-cell">Customer</th>
              <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">Dispensary</th>
              <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider">Status</th>
              <th className="text-right px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider">Total</th>
              <th className="text-right px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider hidden lg:table-cell">Date</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <tr key={i} className="border-b border-secondary/50">
                  <td colSpan={6} className="px-4 py-3"><div className="h-4 bg-secondary/30 rounded animate-pulse" /></td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No orders found</td>
              </tr>
            ) : (
              filtered.map((o: any) => (
                <tr key={o.id} className="border-b border-secondary/50 hover:bg-secondary/10 transition-colors">
                  <td className="px-4 py-3">
                    <div className="text-foreground font-mono text-xs">{o.id.slice(0, 8).toUpperCase()}</div>
                    <div className="text-muted-foreground text-xs mt-0.5">{o.fulfillment_type || "pickup"}</div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <div className="text-foreground text-sm">{o.customer_name || "—"}</div>
                    <div className="text-muted-foreground text-xs">{o.customer_email || ""}</div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-muted-foreground text-sm">{o.dispensaries?.name || "—"}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${STATUS_COLORS[o.status] || STATUS_COLORS.pending}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-foreground font-semibold">${Number(o.total || 0).toFixed(2)}</span>
                  </td>
                  <td className="px-4 py-3 text-right hidden lg:table-cell">
                    <span className="text-muted-foreground text-xs">{new Date(o.created_at).toLocaleDateString()}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrders;
