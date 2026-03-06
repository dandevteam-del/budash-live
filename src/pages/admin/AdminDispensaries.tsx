import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Search, CheckCircle, XCircle, MapPin, ExternalLink } from "lucide-react";
import { toast } from "sonner";

const AdminDispensaries = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "claimed" | "unclaimed">("all");

  const { data: dispensaries, isLoading } = useQuery({
    queryKey: ["admin-dispensaries"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dispensaries")
        .select("*, merchant_accounts(id, plan, status)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    refetchInterval: 30_000,
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, active }: { id: string; active: boolean }) => {
      const { error } = await supabase.from("dispensaries").update({ active } as any).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, { active }) => {
      toast.success(active ? "Dispensary activated" : "Dispensary deactivated");
      qc.invalidateQueries({ queryKey: ["admin-dispensaries"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const filtered = (dispensaries || []).filter((d: any) => {
    const matchSearch = !search || d.name?.toLowerCase().includes(search.toLowerCase()) || d.city?.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "all" ? true :
      filter === "claimed" ? !!d.merchant_accounts?.length :
      !d.merchant_accounts?.length;
    return matchSearch && matchFilter;
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>Manage Dispensaries</h1>
      <p className="text-muted-foreground text-sm mb-6">All dispensaries on the platform · {dispensaries?.length || 0} total</p>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-card border border-secondary rounded-lg pl-10 pr-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "claimed", "unclaimed"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider font-semibold transition-colors capitalize ${
                filter === f ? "bg-primary text-primary-foreground" : "bg-card border border-secondary text-muted-foreground hover:text-foreground"
              }`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-card border border-secondary rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-secondary">
              <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider">Dispensary</th>
              <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider hidden sm:table-cell">Location</th>
              <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider">Claim</th>
              <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">Plan</th>
              <th className="text-right px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i} className="border-b border-secondary/50">
                  <td colSpan={5} className="px-4 py-3"><div className="h-4 bg-secondary/30 rounded animate-pulse" /></td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">No dispensaries found</td>
              </tr>
            ) : (
              filtered.map((d: any) => (
                <tr key={d.id} className="border-b border-secondary/50 hover:bg-secondary/10 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-foreground">{d.name}</div>
                    {d.slug && <div className="text-muted-foreground text-xs">/dispensaries/{d.slug}</div>}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <div className="flex items-center gap-1 text-muted-foreground text-xs">
                      <MapPin className="w-3 h-3" />{d.city}, {d.state}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {d.merchant_accounts?.length > 0 ? (
                      <span className="flex items-center gap-1 text-green-400 text-xs"><CheckCircle className="w-3 h-3" />Claimed</span>
                    ) : (
                      <span className="flex items-center gap-1 text-muted-foreground text-xs"><XCircle className="w-3 h-3" />Unclaimed</span>
                    )}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    {d.merchant_accounts?.[0]?.plan ? (
                      <span className="text-xs bg-primary/15 text-primary px-2 py-0.5 rounded capitalize">
                        {d.merchant_accounts[0].plan}
                      </span>
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <a href={`/dispensaries/${d.slug}`} target="_blank" rel="noreferrer"
                        className="p-1.5 text-muted-foreground hover:text-foreground transition-colors">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={() => updateStatus.mutate({ id: d.id, active: !(d as any).active })}
                        disabled={updateStatus.isPending}
                        className={`text-xs px-3 py-1.5 rounded font-semibold transition-colors ${
                          (d as any).active !== false
                            ? "text-red-400 hover:bg-red-500/10"
                            : "text-green-400 hover:bg-green-500/10"
                        }`}>
                        {(d as any).active !== false ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDispensaries;
