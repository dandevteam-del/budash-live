import { Outlet } from "react-router-dom";
const AdminLayout = () => (
  <div className="min-h-screen bg-background text-foreground">
    <nav className="p-4 border-b border-border">
      <span className="font-bold text-buddash-blue">Buddash Admin</span>
    </nav>
    <main className="p-8"><Outlet /></main>
  </div>
);
export default AdminLayout;
