import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Search, Phone, Mail, ChevronRight } from "lucide-react";
import { toast } from "sonner";

const STAGES = ["prospect", "contacted", "demo_scheduled", "trial", "onboarding", "live", "churned"];

const STAGE_COLORS: Record<string, string> = {
  prospect: "bg-gray-500/10 text-gray-400 border-gray-500/20",
  contacted: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  demo_scheduled: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  trial: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  onboarding: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  live: "bg-green-500/10 text-green-400 border-green-500/20",
  churned: "bg-red-500/10 text-red-400 border-red-500/20",
};

const AdminOnboarding = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [selected, setSelected] = useState<any>(null);

  const { data: pipeline, isLoading } = useQuery({
    queryKey: ["admin-onboarding"],
    queryFn: async () => {
      // Try onboarding_pipeline first, fall back to leads
      const { data: leads, error } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return leads || [];
    },
    refetchInterval: 60_000,
  });

  const updateStage = useMutation({
    mutationFn: async ({ id, stage }: { id: string; stage: string }) => {
      const { error } = await supabase.from("leads").update({ status: stage } as any).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, { stage }) => {
      toast.success(`Moved to ${stage}`);
      qc.invalidateQueries({ queryKey: ["admin-onboarding"] });
      if (selected) setSelected({ ...selected, status: stage });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const filtered = (pipeline || []).filter((l: any) => {
    const matchSearch = !search ||
      l.dispensary_name?.toLowerCase().includes(search.toLowerCase()) ||
      l.email?.toLowerCase().includes(search.toLowerCase()) ||
      l.phone?.includes(search);
    const matchStage = stageFilter === "all" || l.status === stageFilter;
    return matchSearch && matchStage;
  });

  // Stage counts
  const stageCounts = STAGES.reduce((acc: Record<string, number>, s) => {
    acc[s] = (pipeline || []).filter((l: any) => l.status === s).length;
    return acc;
  }, {});

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>Onboarding Pipeline</h1>
      <p className="text-muted-foreground text-sm mb-6">Dispensary acquisition funnel · {pipeline?.length || 0} total leads</p>

      {/* Stage funnel */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        <button onClick={() => setStageFilter("all")}
          className={`shrink-0 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${stageFilter === "all" ? "bg-primary text-primary-foreground" : "bg-card border border-secondary text-muted-foreground hover:text-foreground"}`}>
          All ({pipeline?.length || 0})
        </button>
        {STAGES.map((s) => (
          <button key={s} onClick={() => setStageFilter(s)}
            className={`shrink-0 px-3 py-2 rounded-lg text-xs font-semibold transition-colors capitalize ${stageFilter === s ? "bg-primary text-primary-foreground" : "bg-card border border-secondary text-muted-foreground hover:text-foreground"}`}>
            {s.replace("_", " ")} ({stageCounts[s] || 0})
          </button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* List */}
        <div className="flex-1">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search leads..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-card border border-secondary rounded-lg pl-10 pr-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50"
            />
          </div>

          <div className="bg-card border border-secondary rounded-xl overflow-hidden">
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="border-b border-secondary/50 px-4 py-3">
                  <div className="h-4 bg-secondary/30 rounded animate-pulse" />
                </div>
              ))
            ) : filtered.length === 0 ? (
              <div className="px-4 py-8 text-center text-muted-foreground">No leads found</div>
            ) : (
              filtered.map((l: any) => (
                <button key={l.id} onClick={() => setSelected(l)}
                  className={`w-full text-left px-4 py-3 border-b border-secondary/50 hover:bg-secondary/10 transition-colors flex items-center justify-between ${selected?.id === l.id ? "bg-secondary/20" : ""}`}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-foreground font-semibold text-sm truncate">
                        {l.dispensary_name || l.email || "Unknown"}
                      </span>
                      <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border shrink-0 ${STAGE_COLORS[l.status] || STAGE_COLORS.prospect}`}>
                        {(l.status || "prospect").replace("_", " ")}
                      </span>
                    </div>
                    <div className="text-muted-foreground text-xs truncate">{l.email}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 ml-2" />
                </button>
              ))
            )}
          </div>
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="lg:w-72 bg-card border border-secondary rounded-xl p-5 shrink-0 h-fit sticky top-6">
            <h2 className="text-foreground font-bold mb-1">{selected.dispensary_name || "Lead"}</h2>
            <span className={`inline-block text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border mb-4 ${STAGE_COLORS[selected.status] || STAGE_COLORS.prospect}`}>
              {(selected.status || "prospect").replace("_", " ")}
            </span>

            <div className="space-y-2 mb-5">
              {selected.email && (
                <a href={`mailto:${selected.email}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                  <Mail className="w-3.5 h-3.5" />{selected.email}
                </a>
              )}
              {selected.phone && (
                <a href={`tel:${selected.phone}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                  <Phone className="w-3.5 h-3.5" />{selected.phone}
                </a>
              )}
              {selected.created_at && (
                <p className="text-xs text-muted-foreground">Added: {new Date(selected.created_at).toLocaleDateString()}</p>
              )}
            </div>

            <p className="text-muted-foreground text-xs uppercase tracking-wider mb-2">Move to Stage</p>
            <div className="space-y-1">
              {STAGES.map((s) => (
                <button key={s} onClick={() => updateStage.mutate({ id: selected.id, stage: s })}
                  disabled={selected.status === s || updateStage.isPending}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors capitalize ${
                    selected.status === s
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}>
                  {s.replace("_", " ")}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOnboarding;
