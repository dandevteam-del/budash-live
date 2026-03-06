import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Eye, ShoppingBag, Users, TrendingUp } from "lucide-react";

const DashboardAnalytics = () => {
  const { user } = useAuth();

  const { data: merchant } = useQuery({
    queryKey: ["merchant-account", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("merchant_accounts").select("dispensary_id, dispensaries(name, rating, review_count)").eq("owner_user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const { data: productCount } = useQuery({
    queryKey: ["merchant-product-count", merchant?.dispensary_id],
    queryFn: async () => {
      const { count } = await supabase.from("products").select("id", { count: "exact", head: true }).eq("dispensary_id", merchant!.dispensary_id);
      return count || 0;
    },
    enabled: !!merchant?.dispensary_id,
  });

  const { data: dealCount } = useQuery({
    queryKey: ["merchant-deal-count", merchant?.dispensary_id],
    queryFn: async () => {
      const { count } = await supabase.from("deals").select("id", { count: "exact", head: true }).eq("dispensary_id", merchant!.dispensary_id).eq("active", true);
      return count || 0;
    },
    enabled: !!merchant?.dispensary_id,
  });

  const dispensary = merchant?.dispensaries as any;

  const cards = [
    { label: "Rating", value: dispensary?.rating?.toFixed(1) || "—", icon: TrendingUp, sub: `${dispensary?.review_count || 0} reviews` },
    { label: "Products Listed", value: String(productCount || 0), icon: ShoppingBag, sub: "In-stock items" },
    { label: "Active Deals", value: String(dealCount || 0), icon: Eye, sub: "Currently running" },
    { label: "Profile Views", value: "—", icon: Users, sub: "Coming soon" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>Analytics</h1>
      <p className="text-muted-foreground text-sm mb-8">{dispensary?.name || "Your dispensary"} performance overview</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {cards.map((c) => (
          <div key={c.label} className="bg-card border border-secondary rounded-xl p-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-muted-foreground text-xs uppercase tracking-wider">{c.label}</p>
              <c.icon className="w-4 h-4 text-primary" />
            </div>
            <p className="text-3xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>{c.value}</p>
            <p className="text-muted-foreground text-xs mt-1">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-secondary rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-primary" />
          <h2 className="text-foreground font-bold text-sm uppercase tracking-wider" style={{ fontFamily: "var(--font-display)" }}>Insights</h2>
        </div>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>• Your listing is live and searchable on BudDash</p>
          {(productCount || 0) < 10 && <p>• Add more products to improve search visibility</p>}
          {(dealCount || 0) === 0 && <p>• Create deals to attract more customers from our deals pages</p>}
          <p>• Detailed analytics including page views, menu views, and conversion tracking coming soon</p>
        </div>
      </div>
    </div>
  );
};

export default DashboardAnalytics;
