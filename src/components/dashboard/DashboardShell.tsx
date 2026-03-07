import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "react-router-dom";
import Logo from "@/components/Logo";
import {
  LayoutDashboard,
  Store,
  ShoppingBag,
  Tag,
  BarChart3,
  Users,
  CreditCard,
  ClipboardList,
  UserCheck,
  LogOut,
  Zap,
} from "lucide-react";

const navItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Listing", href: "/dashboard/listing", icon: Store },
  { label: "Menu Connector", href: "/dashboard/menu-connector", icon: Zap },
  { label: "Menu", href: "/dashboard/menu", icon: ShoppingBag },
  { label: "Deals", href: "/dashboard/deals", icon: Tag },
  { label: "Orders", href: "/dashboard/orders", icon: ClipboardList },
  { label: "Staffing", href: "/dashboard/staffing", icon: UserCheck },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Leads", href: "/dashboard/leads", icon: Users },
  { label: "Billing", href: "/dashboard/billing", icon: CreditCard },
];

const DashboardShell = () => {
  const { user, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-secondary bg-card hidden md:flex flex-col">
        <div className="p-6 border-b border-secondary">
          <Logo compact />
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-2" style={{ fontFamily: "var(--font-display)" }}>
            Merchant Dashboard
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const active = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-secondary">
          <button
            onClick={signOut}
            className="flex items-center gap-3 px-3 py-2 text-sm text-muted-foreground hover:text-destructive transition-colors w-full"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardShell;
