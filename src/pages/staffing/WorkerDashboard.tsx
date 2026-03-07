import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Calendar, DollarSign, Clock, CheckCircle, Briefcase, Star } from "lucide-react";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  confirmed: "bg-green-500/10 text-green-400 border-green-500/20",
  completed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
};

const WorkerDashboard = () => {
  const { user, loading } = useAuth();
  const qc = useQueryClient();

  const { data: worker } = useQuery({
    queryKey: ["my-worker", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("workers").select("*").eq("user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const { data: assignments } = useQuery({
    queryKey: ["my-assignments", worker?.id],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("assignments")
        .select("*, staffing_requests(worker_type, shift_date, description, budget_per_shift, dispensaries(name, city))")
        .eq("worker_id", worker!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!worker?.id,
  });

  const { data: openRequests } = useQuery({
    queryKey: ["open-requests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("staffing_requests")
        .select("*, dispensaries(name, city)")
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data || [];
    },
    enabled: !!worker,
  });

  const applyMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const req = openRequests?.find((r: any) => r.id === requestId);
      const { error } = await (supabase as any).from("assignments").insert({
        request_id: requestId,
        worker_id: worker!.id,
        dispensary_id: req?.dispensary_id,
        status: "pending",
        shift_date: req?.shift_date,
        payout: req?.budget_per_shift,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Application submitted!");
      qc.invalidateQueries({ queryKey: ["my-assignments"] });
      qc.invalidateQueries({ queryKey: ["open-requests"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!user) return <Navigate to="/workers/join" replace />;

  const totalEarnings = assignments
    ?.filter((a: any) => a.status === "completed")
    .reduce((sum: number, a: any) => sum + (Number(a.payout) || 0), 0) || 0;

  const confirmedShifts = assignments?.filter((a: any) => a.status === "confirmed").length || 0;
  const completedShifts = assignments?.filter((a: any) => a.status === "completed").length || 0;

  // Filter out requests already applied to
  const appliedRequestIds = new Set(assignments?.map((a: any) => a.request_id));
  const availableRequests = openRequests?.filter((r: any) => !appliedRequestIds.has(r.id)) || [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-32 pb-20">
        <div className="max-w-5xl mx-auto px-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>
              Worker Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              {worker ? `Welcome back, ${worker.name}` : "Complete your profile to get matched with shifts"}
            </p>
          </div>

          {!worker ? (
            <div className="bg-card border border-secondary rounded-xl p-8 text-center">
              <Briefcase className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h2 className="text-foreground font-bold text-lg mb-2">No profile found</h2>
              <p className="text-muted-foreground mb-4">Create your worker profile to start getting matched with shifts.</p>
              <a href="/workers/join" className="inline-block bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90">
                Create Profile
              </a>
            </div>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                {[
                  { label: "Total Earned", value: `$${totalEarnings.toFixed(0)}`, icon: DollarSign, color: "text-green-400" },
                  { label: "Confirmed Shifts", value: confirmedShifts, icon: Clock, color: "text-yellow-400" },
                  { label: "Completed", value: completedShifts, icon: CheckCircle, color: "text-blue-400" },
                  { label: "Rating", value: (worker as any).rating > 0 ? `${(worker as any).rating.toFixed(1)} ★` : "New", icon: Star, color: "text-yellow-400" },
                ].map((s) => (
                  <div key={s.label} className="bg-card border border-secondary rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-muted-foreground text-xs uppercase tracking-wider">{s.label}</p>
                      <s.icon className={`w-4 h-4 ${s.color}`} />
                    </div>
                    <p className="text-xl font-bold text-foreground">{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Worker profile summary */}
              <div className="bg-card border border-secondary rounded-xl p-5 mb-8">
                <h2 className="text-foreground font-bold mb-3">Your Profile</h2>
                <div className="flex flex-wrap gap-2 mb-3">
                  {worker.worker_types?.map((t: string) => (
                    <span key={t} className="text-xs bg-primary/15 text-primary px-3 py-1 rounded-full font-semibold">{t}</span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  {worker.email && <span>{worker.email}</span>}
                  {worker.phone && <span>{worker.phone}</span>}
                  {worker.certifications?.length > 0 && (
                    <span>Certs: {worker.certifications.join(", ")}</span>
                  )}
                </div>
              </div>

              {/* My assignments */}
              <div className="mb-8">
                <h2 className="text-foreground font-bold text-lg mb-4">My Assignments</h2>
                {!assignments || assignments.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No assignments yet — apply to a shift below.</p>
                ) : (
                  <div className="space-y-3">
                    {assignments.map((a: any) => (
                      <div key={a.id} className="bg-card border border-secondary rounded-xl p-4 flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-foreground font-semibold">{a.staffing_requests?.worker_type}</h3>
                            <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${STATUS_COLORS[a.status] || STATUS_COLORS.pending}`}>
                              {a.status}
                            </span>
                          </div>
                          <p className="text-muted-foreground text-sm">{a.staffing_requests?.dispensaries?.name} · {a.staffing_requests?.dispensaries?.city}</p>
                          <div className="flex gap-4 text-xs text-muted-foreground mt-1">
                            {a.shift_date && (
                              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(a.shift_date).toLocaleDateString()}</span>
                            )}
                            {a.payout && (
                              <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />${a.payout}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Available requests */}
              <div>
                <h2 className="text-foreground font-bold text-lg mb-4">Available Shifts</h2>
                {availableRequests.length === 0 ? (
                  <div className="text-center py-10 bg-card border border-secondary rounded-xl">
                    <Calendar className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-muted-foreground text-sm">No open shifts right now. Check back soon.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {availableRequests.map((req: any) => (
                      <div key={req.id} className="bg-card border border-secondary rounded-xl p-4 flex items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-foreground font-semibold">{req.worker_type}</h3>
                            {req.shifts_needed > 1 && <span className="text-xs text-muted-foreground">{req.shifts_needed} needed</span>}
                          </div>
                          <p className="text-muted-foreground text-sm">{req.dispensaries?.name} · {req.dispensaries?.city}</p>
                          <div className="flex gap-4 text-xs text-muted-foreground mt-1">
                            {req.shift_date && (
                              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(req.shift_date).toLocaleDateString()}</span>
                            )}
                            {req.budget_per_shift && (
                              <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />${req.budget_per_shift}/shift</span>
                            )}
                          </div>
                          {req.description && <p className="text-muted-foreground text-xs mt-1 line-clamp-1">{req.description}</p>}
                        </div>
                        <button
                          onClick={() => applyMutation.mutate(req.id)}
                          disabled={applyMutation.isPending}
                          className="shrink-0 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
                        >
                          Apply
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default WorkerDashboard;
