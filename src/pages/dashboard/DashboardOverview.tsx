import { useAuth } from "@/hooks/useAuth";

const DashboardOverview = () => {
  const { user } = useAuth();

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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {[
          { label: "Page Views", value: "—", sub: "Coming soon" },
          { label: "Menu Views", value: "—", sub: "Coming soon" },
          { label: "Leads", value: "—", sub: "Coming soon" },
        ].map((card) => (
          <div key={card.label} className="bg-card border border-secondary rounded-xl p-6">
            <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">{card.label}</p>
            <p className="text-2xl font-bold text-foreground">{card.value}</p>
            <p className="text-muted-foreground text-xs mt-1">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-secondary rounded-xl p-6">
        <h2 className="text-foreground font-bold text-sm uppercase tracking-wider mb-4" style={{ fontFamily: "var(--font-display)" }}>
          Quick Actions
        </h2>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>• Complete your listing profile to improve search visibility</p>
          <p>• Add deals to attract more customers</p>
          <p>• Sync your menu for real-time product availability</p>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
