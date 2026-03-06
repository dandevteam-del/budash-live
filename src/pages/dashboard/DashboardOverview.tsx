import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Eye, Users, ShoppingBag, MessageSquare, DollarSign, TrendingUp, Zap, PhoneCall, ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const DashboardOverview = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Page views from analytics (placeholder — hook into real Supabase analytics table when ready)
  const { data: leadsCount } = useQuery({
    queryKey: ["dashboard-leads-count"],
    queryFn: async () => {
      const { count } = await supabase
        .from("dispensary_leads")
        .select("*", { count: "exact", head: true });
      return count ?? 0;
    },
  });

  const { data: menuCount } = useQuery({
    queryKey: ["dashboard-products-count"],
    queryFn: async () => {
      const { count } = await supabase
        .from("products")
        .select("*", { count: "exact", head: true });
      return count ?? 0;
    },
  });

  const metrics = [
    {
      icon: Eye,
      label: "Page Views",
      value: "1,284",
      sub: "this month",
      trend: "+12% vs last mo",
    },
    {
      icon: Users,
      label: "Active Leads",
      value: leadsCount !== undefined ? String(leadsCount) : "—",
      sub: "in pipeline",
      trend: "View in Leads",
    },
    {
      icon: ShoppingBag,
      label: "Menu Items",
      value: menuCount !== undefined ? String(menuCount) : "—",
      sub: "active products",
      trend: "View Menu",
    },
    {
      icon: MessageSquare,
      label: "Zeus AI Chats",
      value: "347",
      sub: "this month",
      trend: "+34% vs last mo",
    },
    {
      icon: DollarSign,
      label: "Monthly Revenue",
      value: "$—",
      sub: "via Stripe",
      trend: "Connect Stripe",
    },
    {
      icon: TrendingUp,
      label: "SEO Score",
      value: "72",
      sub: "out of 100",
      trend: "Improve with Zeus",
    },
  ];

  return (
    <div>
      <h1
        className="text-2xl font-bold text-foreground mb-2"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Dashboard
      </h1>
      <p className="text-muted-foreground text-sm mb-8">
        Welcome back, {user?.email}
      </p>

      {/* Metric cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {metrics.map((card) => (
          <div key={card.label} className="bg-card border border-secondary rounded-xl p-6">
            <div className="flex items-start justify-between mb-3">
              <card.icon className="w-5 h-5 text-primary" />
            </div>
            <p className="text-2xl font-bold text-foreground mb-0.5" style={{ fontFamily: "var(--font-display)" }}>
              {card.value}
            </p>
            <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1" style={{ fontFamily: "var(--font-display)" }}>
              {card.label}
            </p>
            <p className="text-muted-foreground/60 text-xs">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-card border border-secondary rounded-xl p-6">
        <h2
          className="text-foreground font-bold text-sm uppercase tracking-wider mb-5"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate("/dashboard/outreach")}
            className="flex items-center gap-3 p-4 bg-primary/10 border border-primary/20 rounded-lg hover:bg-primary/15 transition-colors text-left group"
          >
            <Zap className="w-5 h-5 text-primary shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-bold text-foreground mb-0.5" style={{ fontFamily: "var(--font-display)" }}>
                Generate SEO Content
              </p>
              <p className="text-xs text-muted-foreground">Zeus writes 30 pages this month</p>
            </div>
            <ArrowRight className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>

          <button
            onClick={() => navigate("/dashboard/outreach")}
            className="flex items-center gap-3 p-4 bg-secondary border border-border rounded-lg hover:bg-secondary/80 transition-colors text-left group"
          >
            <PhoneCall className="w-5 h-5 text-primary shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-bold text-foreground mb-0.5" style={{ fontFamily: "var(--font-display)" }}>
                Launch Outreach Campaign
              </p>
              <p className="text-xs text-muted-foreground">Zeus calls prospects for you</p>
            </div>
            <ArrowRight className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>

          <button
            onClick={() => navigate("/dashboard/leads")}
            className="flex items-center gap-3 p-4 bg-secondary border border-border rounded-lg hover:bg-secondary/80 transition-colors text-left group"
          >
            <Users className="w-5 h-5 text-primary shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-bold text-foreground mb-0.5" style={{ fontFamily: "var(--font-display)" }}>
                View Leads
              </p>
              <p className="text-xs text-muted-foreground">See your lead pipeline</p>
            </div>
            <ArrowRight className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
