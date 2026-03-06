import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { CheckCircle } from "lucide-react";

const WORKER_TYPES = ["Budtender", "Trimmer", "Delivery Driver", "Manager", "Security", "Extraction Tech", "Packager", "Receptionist"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const WorkerOnboarding = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: user?.email || "",
    phone: "",
    bio: "",
    types: [] as string[],
    days: [] as string[],
    certifications: "",
  });

  const toggleType = (t: string) => setForm((f) => ({ ...f, types: f.types.includes(t) ? f.types.filter((x) => x !== t) : [...f.types, t] }));
  const toggleDay = (d: string) => setForm((f) => ({ ...f, days: f.days.includes(d) ? f.days.filter((x) => x !== d) : [...f.days, d] }));

  const handleSubmit = async () => {
    if (!form.name || !form.email || form.types.length === 0) {
      toast.error("Please fill in your name, email, and at least one worker type");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.from("workers").insert({
        user_id: user?.id || null,
        name: form.name,
        email: form.email,
        phone: form.phone || null,
        bio: form.bio || null,
        worker_types: form.types,
        availability_json: { days: form.days },
        certifications: form.certifications ? form.certifications.split(",").map((c) => c.trim()) : [],
        status: "active",
      });
      if (error) throw error;
      setSubmitted(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="text-center max-w-md">
        <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
        <h1 className="text-foreground text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>You're on the list!</h1>
        <p className="text-muted-foreground mb-6">We'll match you with open shifts at nearby dispensaries and reach out when something fits your availability.</p>
        <button onClick={() => navigate("/staffing")} className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-bold uppercase tracking-wider hover:opacity-90" style={{ fontFamily: "var(--font-display)" }}>
          View Open Shifts
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>Join Buddash Staffing</h1>
        <p className="text-muted-foreground mb-8">Create your worker profile and get matched with shifts at SW Michigan dispensaries.</p>

        <div className="space-y-6">
          {/* Basic info */}
          {[
            { key: "name", label: "Full Name", type: "text", required: true },
            { key: "email", label: "Email", type: "email", required: true },
            { key: "phone", label: "Phone", type: "tel", required: false },
          ].map((f) => (
            <div key={f.key}>
              <label className="text-foreground text-sm font-medium mb-1.5 block">{f.label}{f.required && " *"}</label>
              <input type={f.type} value={form[f.key as keyof typeof form] as string}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                className="w-full bg-card border border-secondary rounded-lg px-4 py-3 text-foreground text-sm focus:outline-none focus:border-primary/50" />
            </div>
          ))}

          {/* Worker types */}
          <div>
            <label className="text-foreground text-sm font-medium mb-2 block">Worker Types * <span className="text-muted-foreground font-normal">(select all that apply)</span></label>
            <div className="flex flex-wrap gap-2">
              {WORKER_TYPES.map((t) => (
                <button key={t} onClick={() => toggleType(t)}
                  className={`px-4 py-2 rounded-lg text-sm transition-colors ${form.types.includes(t) ? "bg-primary text-primary-foreground" : "border border-secondary text-muted-foreground hover:text-foreground"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div>
            <label className="text-foreground text-sm font-medium mb-2 block">Available Days</label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <button key={d} onClick={() => toggleDay(d)}
                  className={`px-3 py-2 rounded-lg text-sm transition-colors ${form.days.includes(d) ? "bg-primary/20 text-primary border border-primary/30" : "border border-secondary text-muted-foreground hover:text-foreground"}`}>
                  {d.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          {/* Bio + certs */}
          <div>
            <label className="text-foreground text-sm font-medium mb-1.5 block">Bio / Experience</label>
            <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3}
              placeholder="Tell dispensaries about your experience..." className="w-full bg-card border border-secondary rounded-lg px-4 py-3 text-foreground text-sm focus:outline-none focus:border-primary/50" />
          </div>

          <div>
            <label className="text-foreground text-sm font-medium mb-1.5 block">Certifications <span className="text-muted-foreground font-normal">(comma-separated)</span></label>
            <input type="text" value={form.certifications} onChange={(e) => setForm({ ...form, certifications: e.target.value })}
              placeholder="METRC, ServSafe, CPR..." className="w-full bg-card border border-secondary rounded-lg px-4 py-3 text-foreground text-sm focus:outline-none focus:border-primary/50" />
          </div>

          <button onClick={handleSubmit} disabled={loading}
            className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold uppercase tracking-wider hover:opacity-90 disabled:opacity-50"
            style={{ fontFamily: "var(--font-display)" }}>
            {loading ? "Submitting..." : "Join Buddash Staffing"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkerOnboarding;
