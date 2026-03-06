import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Save } from "lucide-react";

const DashboardListing = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch merchant's dispensary
  const { data: merchant } = useQuery({
    queryKey: ["merchant-account", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("merchant_accounts").select("*, dispensaries(*)").eq("owner_user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const dispensary = merchant?.dispensaries as any;
  const [form, setForm] = useState<Record<string, string>>({});

  const updateMutation = useMutation({
    mutationFn: async (updates: Record<string, any>) => {
      const { error } = await supabase.from("dispensaries").update(updates).eq("id", dispensary.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["merchant-account"] });
      toast.success("Listing updated successfully");
    },
    onError: (e) => toast.error(e.message),
  });

  if (!dispensary) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-display)" }}>Listing</h1>
        <p className="text-muted-foreground">No dispensary linked to your account. Contact support to claim your listing.</p>
      </div>
    );
  }

  const fields = [
    { key: "name", label: "Business Name", type: "text" },
    { key: "short_description", label: "Short Description", type: "text" },
    { key: "description", label: "Full Description", type: "textarea" },
    { key: "address_1", label: "Address", type: "text" },
    { key: "phone", label: "Phone", type: "text" },
    { key: "email", label: "Email", type: "email" },
    { key: "website", label: "Website", type: "url" },
    { key: "seo_title", label: "SEO Title", type: "text" },
    { key: "seo_description", label: "SEO Description", type: "textarea" },
  ];

  const handleSave = () => {
    const updates: Record<string, any> = {};
    for (const f of fields) {
      if (form[f.key] !== undefined && form[f.key] !== dispensary[f.key]) {
        updates[f.key] = form[f.key];
      }
    }
    if (Object.keys(updates).length > 0) updateMutation.mutate(updates);
    else toast.info("No changes to save");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>Edit Listing</h1>
          <p className="text-muted-foreground text-sm mt-1">{dispensary.name} · {dispensary.city}, {dispensary.state}</p>
        </div>
        <button onClick={handleSave} disabled={updateMutation.isPending}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-semibold uppercase tracking-widest hover:opacity-90 transition-opacity disabled:opacity-50"
          style={{ fontFamily: "var(--font-display)" }}>
          <Save className="w-4 h-4" />{updateMutation.isPending ? "Saving..." : "Save Changes"}
        </button>
      </div>

      <div className="space-y-6 max-w-2xl">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="text-foreground text-sm font-medium mb-1.5 block">{f.label}</label>
            {f.type === "textarea" ? (
              <textarea value={form[f.key] ?? dispensary[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} rows={3}
                className="w-full bg-card border border-secondary rounded-lg px-4 py-3 text-foreground text-sm focus:outline-none focus:border-primary/50 transition-colors" />
            ) : (
              <input type={f.type} value={form[f.key] ?? dispensary[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                className="w-full bg-card border border-secondary rounded-lg px-4 py-3 text-foreground text-sm focus:outline-none focus:border-primary/50 transition-colors" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardListing;
