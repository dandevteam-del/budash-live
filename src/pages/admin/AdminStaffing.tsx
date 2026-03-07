import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Users, Calendar, DollarSign, CheckCircle } from "lucide-react";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  open: "bg-green-500/10 text-green-400 border-green-500/20",
  filled: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  confirmed: "bg-green-500/10 text-green-400 border-green-500/20",
  completed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
};

const AdminStaffing = () => {
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<"requests" | "workers">("requests");
  const [assignModal, setAssignModal] = useState<{ requestId: string } | null>(null);

  const { data: requests, isLoading: reqLoading } = useQuery({
    queryKey: ["admin-staffing-requests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("staffing_requests")
        .select("*, dispensaries(name, city), assignments(id, status, workers(name, phone))")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    refetchInterval: 30_000,
  });

  const { data: workers, isLoading: wrkLoading } = useQuery({
    queryKey: ["admin-workers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("workers")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const assignWorker = useMutation({
    mutationFn: async ({ requestId, workerId }: { requestId: string; workerId: string }) => {
      const req = requests?.find((r: any) => r.id === requestId);
      const { error } = await (supabase as any).from("assignments").insert({
        request_id: requestId,
        worker_id: workerId,
        dispensary_id: req?.dispensary_id,
        status: "confirmed",
        shift_date: req?.shift_date,
        payout: req?.budget_per_shift,
      });
      if (error) throw error;
      // Update request status
      await supabase.from("staffing_requests").update({ status: "filled" }).eq("id", requestId);
    },
    onSuccess: () => {
      toast.success("Worker assigned!");
      qc.invalidateQueries({ queryKey: ["admin-staffing-requests"] });
      setAssignModal(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const openRequests = requests?.filter((r: any) => r.status === "open").length || 0;
  const totalAssignments = requests?.flatMap((r: any) => r.assignments || []).length || 0;
  const activeWorkers = workers?.filter((w: any) => w.status === "active").length || 0;

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>Staffing Admin</h1>
      <p className="text-muted-foreground text-sm mb-6">Platform staffing operations · manual assignment tool</p>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Open Requests", value: openRequests, icon: Calendar, color: "text-yellow-400" },
          { label: "Total Assignments", value: totalAssignments, icon: CheckCircle, color: "text-green-400" },
          { label: "Active Workers", value: activeWorkers, icon: Users, color: "text-blue-400" },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-secondary rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-muted-foreground text-xs uppercase tracking-wider">{s.label}</p>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {(["requests", "workers"] as const).map((t) => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold capitalize transition-colors ${
              activeTab === t ? "bg-primary text-primary-foreground" : "bg-card border border-secondary text-muted-foreground hover:text-foreground"
            }`}>
            {t}
          </button>
        ))}
      </div>

      {/* Assign modal */}
      {assignModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-secondary rounded-xl p-6 w-full max-w-md">
            <h2 className="text-foreground font-bold mb-4">Assign Worker</h2>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {workers?.filter((w: any) => w.status === "active").map((w: any) => (
                <button key={w.id}
                  onClick={() => assignWorker.mutate({ requestId: assignModal.requestId, workerId: w.id })}
                  disabled={assignWorker.isPending}
                  className="w-full text-left p-3 bg-secondary/20 hover:bg-secondary/40 rounded-lg transition-colors">
                  <div className="font-semibold text-foreground text-sm">{w.name}</div>
                  <div className="text-muted-foreground text-xs">{w.worker_types?.join(", ")} · {w.email}</div>
                  {w.rating > 0 && <div className="text-yellow-400 text-xs mt-0.5">★ {w.rating.toFixed(1)}</div>}
                </button>
              ))}
            </div>
            <button onClick={() => setAssignModal(null)} className="mt-4 text-sm text-muted-foreground hover:text-foreground">Cancel</button>
          </div>
        </div>
      )}

      {activeTab === "requests" ? (
        <div className="bg-card border border-secondary rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-secondary">
                <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider">Request</th>
                <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider hidden sm:table-cell">Dispensary</th>
                <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">Assigned</th>
                <th className="text-right px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody>
              {reqLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b border-secondary/50">
                    <td colSpan={5} className="px-4 py-3"><div className="h-4 bg-secondary/30 rounded animate-pulse" /></td>
                  </tr>
                ))
              ) : !requests || requests.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">No staffing requests</td></tr>
              ) : (
                requests.map((r: any) => (
                  <tr key={r.id} className="border-b border-secondary/50 hover:bg-secondary/10 transition-colors">
                    <td className="px-4 py-3">
                      <div className="text-foreground font-semibold">{r.worker_type}</div>
                      <div className="text-muted-foreground text-xs mt-0.5">
                        {r.shift_date ? new Date(r.shift_date).toLocaleDateString() : "Flexible"} · {r.shifts_needed} needed
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className="text-muted-foreground text-sm">{r.dispensaries?.name}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${STATUS_COLORS[r.status] || STATUS_COLORS.open}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-muted-foreground text-sm">{r.assignments?.length || 0} worker(s)</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.status === "open" && (
                        <button onClick={() => setAssignModal({ requestId: r.id })}
                          className="text-xs bg-primary/15 text-primary hover:bg-primary/25 px-3 py-1.5 rounded font-semibold transition-colors">
                          Assign
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-card border border-secondary rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-secondary">
                <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider">Worker</th>
                <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider hidden sm:table-cell">Types</th>
                <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">Contact</th>
                <th className="text-left px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider">Status</th>
                <th className="text-right px-4 py-3 text-muted-foreground text-xs uppercase tracking-wider">Rating</th>
              </tr>
            </thead>
            <tbody>
              {wrkLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b border-secondary/50">
                    <td colSpan={5} className="px-4 py-3"><div className="h-4 bg-secondary/30 rounded animate-pulse" /></td>
                  </tr>
                ))
              ) : !workers || workers.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">No workers yet</td></tr>
              ) : (
                workers.map((w: any) => (
                  <tr key={w.id} className="border-b border-secondary/50 hover:bg-secondary/10 transition-colors">
                    <td className="px-4 py-3">
                      <div className="text-foreground font-semibold">{w.name}</div>
                      <div className="text-muted-foreground text-xs">{new Date(w.created_at).toLocaleDateString()}</div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {w.worker_types?.slice(0, 2).map((t: string) => (
                          <span key={t} className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded">{t}</span>
                        ))}
                        {w.worker_types?.length > 2 && <span className="text-[10px] text-muted-foreground">+{w.worker_types.length - 2}</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <div className="text-muted-foreground text-xs">{w.email}</div>
                      {w.phone && <div className="text-muted-foreground text-xs">{w.phone}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${
                        w.status === "active" ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"
                      }`}>
                        {w.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-yellow-400 text-sm">{w.rating > 0 ? `★ ${w.rating.toFixed(1)}` : "New"}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminStaffing;
