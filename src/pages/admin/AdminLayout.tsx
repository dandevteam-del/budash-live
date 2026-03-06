import { Navigate, Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { LayoutDashboard, Store, ClipboardList, UserCheck, Users, Zap, Globe, LogOut } from "lucide-react";

const adminNav = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Dispensaries", href: "/admin/dispensaries", icon: Store },
  { label: "Menu Prefill", href: "/admin/prefill", icon: Globe },
  { label: "Orders", href: "/admin/orders", icon: ClipboardList },
  { label: "Staffing", href: "/admin/staffing", icon: UserCheck },
  { label: "Onboarding", href: "/admin/onboarding", icon: Users },
  { label: "Zeus", href: "/admin/zeus", icon: Zap },
];

const AdminLayout = () => {
  const { user, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  // Simple admin guard — in prod would check user_roles table
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-background flex">
      <aside className="w-56 border-r border-secondary bg-card hidden md:flex flex-col">
        <div className="p-5 border-b border-secondary">
          <p className="text-primary font-bold text-sm" style={{ fontFamily: "var(--font-display)" }}>Buddash Admin</p>
          <p className="text-muted-foreground text-xs mt-0.5">Platform Control</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {adminNav.map((item) => {
            const active = location.pathname === item.href;
            return (
              <Link key={item.href} to={item.href}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors ${active ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"}`}>
                <item.icon className="w-4 h-4" />{item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-secondary">
          <button onClick={signOut} className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-destructive transition-colors w-full">
            <LogOut className="w-4 h-4" />Sign Out
          </button>
        </div>
      </aside>
      <main className="flex-1 p-6 md:p-10 overflow-y-auto"><Outlet /></main>
    </div>
  );
};

export default AdminLayout;
