import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Mail, Phone, Calendar } from "lucide-react";

const DashboardLeads = () => {
  const { user } = useAuth();

  const { data: merchant } = useQuery({
    queryKey: ["merchant-account", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("merchant_accounts").select("dispensary_id").eq("owner_user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const { data: leads, isLoading } = useQuery({
    queryKey: ["merchant-leads", merchant?.dispensary_id],
    queryFn: async () => {
      const { data, error } = await supabase.from("leads").select("*").eq("dispensary_id", merchant!.dispensary_id).order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return data;
    },
    enabled: !!merchant?.dispensary_id,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>Leads</h1>
      <p className="text-muted-foreground text-sm mb-8">Customer inquiries and contact submissions</p>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-16 bg-secondary/30 rounded-lg animate-pulse" />)}</div>
      ) : leads && leads.length > 0 ? (
        <div className="space-y-4">
          {leads.map((l) => (
            <div key={l.id} className="bg-card border border-secondary rounded-xl p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  {l.email && <span className="text-foreground text-sm font-medium">{l.email}</span>}
                  {l.phone && <span className="text-muted-foreground text-sm flex items-center gap-1"><Phone className="w-3 h-3" />{l.phone}</span>}
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(l.created_at).toLocaleDateString()}</span>
                  {l.source && <span>Source: {l.source}</span>}
                  <span className={`capitalize ${l.status === "new" ? "text-primary" : ""}`}>{l.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <Mail className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p>No leads yet. Leads will appear here as customers contact you through BudDash.</p>
        </div>
      )}
    </div>
  );
};

export default DashboardLeads;
