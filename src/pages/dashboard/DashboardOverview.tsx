import { useAuth } from "@/hooks/useAuth";
import { useMerchantAccount } from "@/hooks/useMerchantAccount";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ClipboardList, Tag, Users, ShoppingBag, TrendingUp, ArrowRight } from "lucide-react";

const DashboardOverview = () => {
  const { user } = useAuth();
  const { dispensary, dispensaryId } = useMerchantAccount();

  const { data: productCount } = useQuery({
    queryKey: ["dash-product-count", dispensaryId],
    queryFn: async () => {
      const { count } = await supabase.from("products").select("id", { count: "exact", head: true }).eq("dispensary_id", dispensaryId!);
      return count || 0;
    },
    enabled: !!dispensaryId,
  });

  const { data: dealCount } = useQuery({
    queryKey: ["dash-deal-count", dispensaryId],
    queryFn: async () => {
      const { count } = await supabase.from("deals").select("id", { count: "exact", head: true }).eq("dispensary_id", dispensaryId!).eq("active", true);
      return count || 0;
    },
    enabled: !!dispensaryId,
  });

  const { data: leadCount } = useQuery({
    queryKey: ["dash-lead-count", dispensaryId],
    queryFn: async () => {
      const { count } = await supabase.from("leads").select("id", { count: "exact", head: true }).eq("dispensary_id", dispensaryId!);
      return count || 0;
    },
    enabled: !!dispensaryId,
  });

  const { data: orderStats } = useQuery({
    queryKey: ["dash-order-stats", dispensaryId],
    queryFn: async () => {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const { data, error } = await supabase
        .from("orders")
        .select("id, total, status")
        .eq("dispensary_id", dispensaryId!)
        .gte("created_at", weekAgo);
      if (error) return { count: 0, revenue: 0, pending: 0 };
      const count = data.length;
      const revenue = data.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
      const pending = data.filter((o) => o.status === "pending" || o.status === "confirmed").length;
      return { count, revenue, pending };
    },
    enabled: !!dispensaryId,
    refetchInterval: 30_000, // Poll every 30s for new orders
  });

  const { data: recentOrders } = useQuery({
    queryKey: ["dash-recent-orders", dispensaryId],
    queryFn: async () => {
      const { data } = await supabase
        .from("orders")
        .select("id, customer_name, total, status, created_at, fulfillment_type")
        .eq("dispensary_id", dispensaryId!)
        .order("created_at", { ascending: false })
        .limit(5);
      return data || [];
    },
    enabled: !!dispensaryId,
    refetchInterval: 30_000,
  });

  const statusColors: Record<string, string> = {
    pending: "text-yellow-400",
    confirmed: "text-blue-400",
    preparing: "text-orange-400",
    ready: "text-green-400",
    fulfilled: "text-muted-foreground",
    cancelled: "text-red-400",
  };

  const stats = [
    { label: "Products", value: String(productCount ?? "—"), icon: ShoppingBag, href: "/dashboard/menu", sub: "In your menu" },
    { label: "Active Deals", value: String(dealCount ?? "—"), icon: Tag, href: "/dashboard/deals", sub: "Running now" },
    { label: "Orders (7d)", value: String(orderStats?.count ?? "—"), icon: ClipboardList, href: "/dashboard/orders", sub: `$${(orderStats?.revenue ?? 0).toFixed(0)} revenue` },
    { label: "Leads", value: String(leadCount ?? "—"), icon: Users, href: "/dashboard/leads", sub: "Total inquiries" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>
        Dashboard
      </h1>
      <p className="text-muted-foreground text-sm mb-8">
        {dispensary?.name || `Welcome, ${user?.email}`}
        {dispensary && ` · ${dispensary.city}, ${dispensary.state}`}
      </p>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((s) => (
          <Link key={s.label} to={s.href} className="bg-card border border-secondary rounded-xl p-6 hover:border-primary/40 transition-colors group">
            <div className="flex items-center justify-between mb-3">
              <p className="text-muted-foreground text-xs uppercase tracking-wider">{s.label}</p>
              <s.icon className="w-4 h-4 text-primary" />
            </div>
            <p className="text-3xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>{s.value}</p>
            <p className="text-muted-foreground text-xs mt-1">{s.sub}</p>
          </Link>
        ))}
      </div>

      {/* Orders pending alert */}
      {(orderStats?.pending ?? 0) > 0 && (
        <div className="mb-6 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ClipboardList className="w-5 h-5 text-yellow-400" />
            <p className="text-foreground text-sm font-medium">
              {orderStats!.pending} order{orderStats!.pending !== 1 ? "s" : ""} awaiting your response
            </p>
          </div>
          <Link to="/dashboard/orders" className="flex items-center gap-1 text-yellow-400 text-sm font-medium hover:underline">
            View orders <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent orders */}
        <div className="bg-card border border-secondary rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-foreground font-bold text-sm uppercase tracking-wider" style={{ fontFamily: "var(--font-display)" }}>Recent Orders</h2>
            <Link to="/dashboard/orders" className="text-primary text-xs hover:underline">View all</Link>
          </div>
          {recentOrders && recentOrders.length > 0 ? (
            <div className="space-y-3">
              {recentOrders.map((o) => (
                <div key={o.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="text-foreground font-medium">{o.customer_name || "Anonymous"}</p>
                    <p className="text-muted-foreground text-xs capitalize">{o.fulfillment_type} · {new Date(o.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-foreground font-semibold">${Number(o.total).toFixed(2)}</p>
                    <p className={`text-xs capitalize ${statusColors[o.status] || "text-muted-foreground"}`}>{o.status}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No orders yet. Enable ordering to start accepting.</p>
          )}
        </div>

        {/* Quick actions */}
        <div className="bg-card border border-secondary rounded-xl p-6">
          <h2 className="text-foreground font-bold text-sm uppercase tracking-wider mb-4" style={{ fontFamily: "var(--font-display)" }}>Quick Actions</h2>
          <div className="space-y-3">
            {[
              { label: "Update your listing profile", href: "/dashboard/listing", detail: "Improve search ranking" },
              { label: "Add or edit deals", href: "/dashboard/deals", detail: "Attract more customers" },
              { label: "Manage your menu", href: "/dashboard/menu", detail: "Keep products current" },
              { label: "Post a staffing request", href: "/dashboard/staffing", detail: "Find budtenders, trimmers" },
            ].map((a) => (
              <Link key={a.href} to={a.href} className="flex items-center justify-between text-sm text-muted-foreground hover:text-foreground transition-colors py-1">
                <div>
                  <span>{a.label}</span>
                  <p className="text-xs text-muted-foreground/60">{a.detail}</p>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Rating */}
      {dispensary?.rating && (
        <div className="mt-6 bg-card border border-secondary rounded-xl p-5 flex items-center gap-4">
          <TrendingUp className="w-8 h-8 text-primary shrink-0" />
          <div>
            <p className="text-foreground font-semibold">{Number(dispensary.rating).toFixed(1)} stars · {dispensary.review_count || 0} reviews</p>
            <p className="text-muted-foreground text-sm">Your customer rating on Buddash</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardOverview;
