import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useMerchantAccount } from "@/hooks/useMerchantAccount";
import { Plus, Users, Calendar, DollarSign, CheckCircle, Clock, X } from "lucide-react";
import { toast } from "sonner";

const WORKER_TYPES = ["Budtender", "Trimmer", "Delivery Driver", "Manager", "Security", "Extraction Tech", "Packager", "Receptionist"];

const STATUS_COLORS: Record<string, string> = {
  open: "bg-green-500/10 text-green-400 border-green-500/20",
  filled: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  confirmed: "bg-green-500/10 text-green-400 border-green-500/20",
};

const DashboardStaffing = () => {
  const qc = useQueryClient();
  const { dispensaryId, dispensary } = useMerchantAccount();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    worker_type: WORKER_TYPES[0],
    shift_date: "",
    shifts_needed: 1,
    description: "",
    budget_per_shift: "",
  });

  const { data: requests, isLoading } = useQuery({
    queryKey: ["staffing-requests", dispensaryId],
    queryFn: async () => {
      if (!dispensaryId) return [];
      const { data, error } = await supabase
        .from("staffing_requests")
        .select("*, assignments(id, status, workers(name, phone, email, rating))")
        .eq("dispensary_id", dispensaryId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!dispensaryId,
  });

  const createRequest = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("staffing_requests").insert({
        dispensary_id: dispensaryId,
        worker_type: form.worker_type,
        shift_date: form.shift_date || null,
        shifts_needed: form.shifts_needed,
        description: form.description || null,
        budget_per_shift: form.budget_per_shift ? Number(form.budget_per_shift) : null,
        status: "open",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Staffing request posted");
      qc.invalidateQueries({ queryKey: ["staffing-requests"] });
      setShowForm(false);
      setForm({ worker_type: WORKER_TYPES[0], shift_date: "", shifts_needed: 1, description: "", budget_per_shift: "" });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const cancelRequest = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("staffing_requests").update({ status: "cancelled" }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Request cancelled");
      qc.invalidateQueries({ queryKey: ["staffing-requests"] });
    },
  });

  const open = requests?.filter((r: any) => r.status === "open").length || 0;
  const filled = requests?.filter((r: any) => r.status === "filled").length || 0;
  const totalWorkers = requests?.flatMap((r: any) => r.assignments?.filter((a: any) => a.status === "confirmed") || []).length || 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <div>
          <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>Staffing</h1>
          <p className="text-muted-foreground text-sm">{dispensary?.name || "Your dispensary"} · Shift management</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" /> Post Shift Request
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 my-6">
        {[
          { label: "Open Requests", value: open, icon: Clock, color: "text-yellow-400" },
          { label: "Filled", value: filled, icon: CheckCircle, color: "text-green-400" },
          { label: "Confirmed Workers", value: totalWorkers, icon: Users, color: "text-blue-400" },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-secondary rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-muted-foreground text-xs uppercase tracking-wider">{s.label}</p>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Post Request Form */}
      {showForm && (
        <div className="bg-card border border-secondary rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-foreground font-bold">Post Shift Request</h2>
            <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Worker Type</label>
              <select value={form.worker_type} onChange={(e) => setForm({ ...form, worker_type: e.target.value })}
                className="w-full bg-background border border-secondary rounded-lg px-3 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50">
                {WORKER_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Shift Date</label>
              <input type="date" value={form.shift_date} onChange={(e) => setForm({ ...form, shift_date: e.target.value })}
                className="w-full bg-background border border-secondary rounded-lg px-3 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Shifts Needed</label>
              <input type="number" min={1} max={20} value={form.shifts_needed} onChange={(e) => setForm({ ...form, shifts_needed: Number(e.target.value) })}
                className="w-full bg-background border border-secondary rounded-lg px-3 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Budget / Shift ($)</label>
              <input type="number" placeholder="e.g. 120" value={form.budget_per_shift} onChange={(e) => setForm({ ...form, budget_per_shift: e.target.value })}
                className="w-full bg-background border border-secondary rounded-lg px-3 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm text-muted-foreground mb-1 block">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2}
                placeholder="Any special requirements, experience level needed..."
                className="w-full bg-background border border-secondary rounded-lg px-3 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={() => createRequest.mutate()}
              disabled={createRequest.isPending}
              className="bg-primary text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity">
              {createRequest.isPending ? "Posting..." : "Post Request"}
            </button>
            <button onClick={() => setShowForm(false)} className="px-6 py-2.5 rounded-lg text-sm border border-secondary text-muted-foreground hover:text-foreground">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Requests list */}
      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-32 bg-secondary/30 rounded-xl animate-pulse" />)
        ) : !requests || requests.length === 0 ? (
          <div className="text-center py-16 bg-card border border-secondary rounded-xl">
            <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No staffing requests yet</p>
            <button onClick={() => setShowForm(true)} className="mt-3 text-primary text-sm underline">Post your first request</button>
          </div>
        ) : (
          requests.map((req: any) => (
            <div key={req.id} className="bg-card border border-secondary rounded-xl p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-foreground font-bold">{req.worker_type}</h3>
                    <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${STATUS_COLORS[req.status] || STATUS_COLORS.open}`}>
                      {req.status}
                    </span>
                    {req.shifts_needed > 1 && (
                      <span className="text-xs text-muted-foreground">{req.shifts_needed} shifts</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                    {req.shift_date && (
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(req.shift_date).toLocaleDateString()}</span>
                    )}
                    {req.budget_per_shift && (
                      <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />${req.budget_per_shift}/shift</span>
                    )}
                  </div>
                  {req.description && <p className="text-muted-foreground text-sm mt-2">{req.description}</p>}

                  {/* Assigned workers */}
                  {req.assignments?.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-secondary/50">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Assigned Workers</p>
                      <div className="space-y-1">
                        {req.assignments.map((a: any) => (
                          <div key={a.id} className="flex items-center gap-3 text-sm">
                            <span className={`w-2 h-2 rounded-full ${a.status === "confirmed" ? "bg-green-400" : "bg-yellow-400"}`} />
                            <span className="text-foreground">{a.workers?.name}</span>
                            {a.workers?.phone && <span className="text-muted-foreground">{a.workers.phone}</span>}
                            {a.workers?.email && <span className="text-muted-foreground">{a.workers.email}</span>}
                            {a.workers?.rating > 0 && <span className="text-yellow-400 text-xs">★ {a.workers.rating.toFixed(1)}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {req.status === "open" && (
                  <button onClick={() => cancelRequest.mutate(req.id)}
                    className="text-xs text-muted-foreground hover:text-destructive transition-colors shrink-0">
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DashboardStaffing;
