import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Send } from "lucide-react";

interface LeadCaptureProps {
  dispensaryId?: string;
  source?: string;
  campaign?: string;
  className?: string;
}

const LeadCapture = ({ dispensaryId, source = "website", campaign, className = "" }: LeadCaptureProps) => {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const { error } = await supabase.from("leads").insert({
        email,
        phone: phone || null,
        dispensary_id: dispensaryId || null,
        source,
        campaign: campaign || null,
      });
      if (error) throw error;
      setSubmitted(true);
      toast.success("Thanks! We'll be in touch.");
    } catch (e: any) {
      toast.error(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className={`bg-card border border-secondary rounded-xl p-6 text-center ${className}`}>
        <p className="text-primary font-semibold">✓ You're on the list!</p>
        <p className="text-muted-foreground text-sm mt-1">We'll send you the best deals and updates.</p>
      </div>
    );
  }

  return (
    <div className={`bg-card border border-secondary rounded-xl p-6 ${className}`}>
      <h3 className="text-foreground font-bold text-sm uppercase tracking-wider mb-2" style={{ fontFamily: "var(--font-display)" }}>
        Get Deal Alerts
      </h3>
      <p className="text-muted-foreground text-xs mb-4">Be the first to know about deals and new products.</p>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <input type="email" required placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)}
          className="flex-1 bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
        <input type="tel" placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)}
          className="flex-1 bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50" />
        <button type="submit" disabled={loading}
          className="flex items-center justify-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-semibold uppercase tracking-widest hover:opacity-90 disabled:opacity-50 shrink-0"
          style={{ fontFamily: "var(--font-display)" }}>
          <Send className="w-3.5 h-3.5" />{loading ? "..." : "Subscribe"}
        </button>
      </form>
    </div>
  );
};

export default LeadCapture;
