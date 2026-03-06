import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Users, Briefcase, Star, MapPin, ArrowRight, CheckCircle } from "lucide-react";

const WORKER_TYPES = [
  { type: "Budtender", description: "Floor sales, customer consultation, POS", icon: "🌿" },
  { type: "Trimmer", description: "Post-harvest trimming and processing", icon: "✂️" },
  { type: "Delivery Driver", description: "Cannabis delivery compliance and logistics", icon: "🚗" },
  { type: "Manager", description: "Dispensary management and compliance", icon: "📋" },
  { type: "Security", description: "Licensed cannabis security personnel", icon: "🛡️" },
  { type: "Extraction Tech", description: "Lab processing and extraction", icon: "⚗️" },
];

const StaffingPage = () => {
  const { data: openRequests } = useQuery({
    queryKey: ["open-staffing-requests"],
    queryFn: async () => {
      const { data } = await supabase
        .from("staffing_requests")
        .select("*, dispensaries(name, city, state)")
        .eq("status", "open")
        .gte("shift_date", new Date().toISOString().split("T")[0])
        .order("shift_date")
        .limit(6);
      return data || [];
    },
  });

  return (
    <>
      <Helmet>
        <title>Cannabis Staffing SW Michigan | Buddash.ai</title>
        <meta name="description" content="Find cannabis jobs or hire staff across SW Michigan. Budtenders, trimmers, delivery drivers, and more." />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Hero */}
        <section className="border-b border-secondary py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-primary text-sm font-semibold uppercase tracking-wider mb-4">Buddash Staffing</p>
            <h1 className="text-5xl font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-display)" }}>
              Work With SW Michigan's Top Dispensaries
            </h1>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              Connect with licensed cannabis dispensaries across New Buffalo, Niles, Buchanan, and Three Oaks. Flexible shifts, competitive pay, and a growing industry.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/workers/join" className="bg-primary text-primary-foreground px-8 py-4 rounded-xl font-bold uppercase tracking-wider hover:opacity-90 transition-opacity" style={{ fontFamily: "var(--font-display)" }}>
                Join as a Worker
              </Link>
              <Link to="/dashboard/staffing" className="border border-primary text-primary px-8 py-4 rounded-xl font-bold uppercase tracking-wider hover:bg-primary/10 transition-colors" style={{ fontFamily: "var(--font-display)" }}>
                Post a Shift
              </Link>
            </div>
          </div>
        </section>

        {/* Worker types */}
        <section className="py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-foreground mb-8 text-center" style={{ fontFamily: "var(--font-display)" }}>
              We Place All Cannabis Roles
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {WORKER_TYPES.map((w) => (
                <div key={w.type} className="bg-card border border-secondary rounded-xl p-6">
                  <span className="text-3xl mb-3 block">{w.icon}</span>
                  <h3 className="text-foreground font-bold mb-1" style={{ fontFamily: "var(--font-display)" }}>{w.type}</h3>
                  <p className="text-muted-foreground text-sm">{w.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Open shifts */}
        {openRequests && openRequests.length > 0 && (
          <section className="py-16 px-4 border-t border-secondary">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold text-foreground mb-8" style={{ fontFamily: "var(--font-display)" }}>
                Open Shifts
              </h2>
              <div className="space-y-4">
                {openRequests.map((req) => {
                  const d = (req as any).dispensaries;
                  return (
                    <div key={req.id} className="bg-card border border-secondary rounded-xl p-5 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-foreground font-semibold">{req.worker_type}</span>
                          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{req.shifts_needed} shift{req.shifts_needed !== 1 ? "s" : ""}</span>
                        </div>
                        <p className="text-muted-foreground text-sm flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {d?.name}, {d?.city} · {new Date(req.shift_date).toLocaleDateString()}
                        </p>
                        {req.budget_per_shift && <p className="text-primary text-sm font-semibold mt-1">${req.budget_per_shift}/shift</p>}
                      </div>
                      <Link to="/workers/join" className="flex items-center gap-1 text-primary text-sm font-semibold hover:underline shrink-0">
                        Apply <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Worker benefits */}
        <section className="py-16 px-4 border-t border-secondary">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-foreground mb-8 text-center" style={{ fontFamily: "var(--font-display)" }}>
              Why Work Through Buddash?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                "Flexible scheduling — pick your shifts",
                "Competitive pay, paid weekly",
                "Work with top dispensary brands",
                "Build your cannabis career",
                "No experience required for some roles",
                "Compliant and licensed placements only",
              ].map((b) => (
                <div key={b} className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-foreground text-sm">{b}</span>
                </div>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link to="/workers/join" className="inline-block bg-primary text-primary-foreground px-10 py-4 rounded-xl font-bold uppercase tracking-wider hover:opacity-90" style={{ fontFamily: "var(--font-display)" }}>
                Get Started Today
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default StaffingPage;
