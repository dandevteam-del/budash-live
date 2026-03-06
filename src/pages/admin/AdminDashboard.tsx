import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Store, ClipboardList, UserCheck, Users } from "lucide-react";

const AdminDashboard = () => {
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [dispensaries, orders, workers, leads] = await Promise.all([
        supabase.from("dispensaries").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id, total").gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),
        supabase.from("workers").select("id", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("leads").select("id", { count: "exact", head: true }),
      ]);
      const revenue = (orders.data || []).reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0);
      return {
        dispensaries: dispensaries.count || 0,
        orders: orders.data?.length || 0,
        revenue,
        workers: workers.count || 0,
        leads: leads.count || 0,
      };
    },
    refetchInterval: 60_000,
  });

  const cards = [
    { label: "Dispensaries", value: stats?.dispensaries ?? "—", icon: Store, color: "text-blue-400" },
    { label: "Orders (30d)", value: stats?.orders ?? "—", icon: ClipboardList, color: "text-yellow-400" },
    { label: "Revenue (30d)", value: stats ? `$${stats.revenue.toFixed(0)}` : "—", icon: ClipboardList, color: "text-green-400" },
    { label: "Active Workers", value: stats?.workers ?? "—", icon: UserCheck, color: "text-purple-400" },
    { label: "Total Leads", value: stats?.leads ?? "—", icon: Users, color: "text-orange-400" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>Platform Overview</h1>
      <p className="text-muted-foreground text-sm mb-8">Buddash.ai — SW Michigan Cannabis Marketplace</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-card border border-secondary rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-muted-foreground text-xs uppercase tracking-wider">{c.label}</p>
              <c.icon className={`w-4 h-4 ${c.color}`} />
            </div>
            <p className="text-2xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
