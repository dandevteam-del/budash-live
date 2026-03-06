import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useDispensary } from "@/hooks/useDispensaries";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Logo from "@/components/Logo";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Shield, CheckCircle, Store } from "lucide-react";

const ClaimDispensary = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: dispensary, isLoading: loadingDispensary } = useDispensary(slug || "");
  const { user, loading: loadingAuth } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [alreadyClaimed, setAlreadyClaimed] = useState(false);

  useEffect(() => {
    if (dispensary?.claimed) {
      setAlreadyClaimed(true);
    }
  }, [dispensary]);

  useEffect(() => {
    if (user?.email) {
      setBusinessEmail(user.email);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispensary || !user) return;

    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("claim-dispensary", {
        body: {
          dispensary_id: dispensary.id,
          full_name: fullName,
          business_email: businessEmail,
          phone,
          license_number: licenseNumber,
          notes,
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setSubmitted(true);
      toast({
        title: "Claim submitted!",
        description: "Your dispensary has been linked to your account.",
      });

      setTimeout(() => navigate("/dashboard"), 2000);
    } catch (err: any) {
      toast({
        title: "Claim failed",
        description: err.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDispensary || loadingAuth) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-16 flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </main>
      </div>
    );
  }

  if (!dispensary) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-16 text-center">
          <h1 className="text-2xl text-foreground font-bold">Dispensary Not Found</h1>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-16 flex items-center justify-center px-6">
          <div className="w-full max-w-md text-center">
            <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
            <h1
              className="text-2xl font-bold text-foreground mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Sign in to Claim
            </h1>
            <p className="text-muted-foreground text-sm mb-6">
              You need a merchant account to claim <strong>{dispensary.name}</strong>.
            </p>
            <div className="flex gap-3 justify-center">
              <Link to={`/login?redirect=/claim/${slug}`}>
                <Button>Sign In</Button>
              </Link>
              <Link to={`/signup?redirect=/claim/${slug}`}>
                <Button variant="outline">Create Account</Button>
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-16 flex items-center justify-center px-6">
          <div className="w-full max-w-md text-center">
            <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
            <h1
              className="text-2xl font-bold text-foreground mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Listing Claimed!
            </h1>
            <p className="text-muted-foreground text-sm mb-6">
              <strong>{dispensary.name}</strong> is now linked to your merchant account. Redirecting to dashboard...
            </p>
          </div>
        </main>
      </div>
    );
  }

  if (alreadyClaimed) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-16 flex items-center justify-center px-6">
          <div className="w-full max-w-md text-center">
            <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h1
              className="text-2xl font-bold text-foreground mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Already Claimed
            </h1>
            <p className="text-muted-foreground text-sm mb-6">
              <strong>{dispensary.name}</strong> has already been claimed by another merchant.
            </p>
            <Link to={`/dispensary/${slug}`}>
              <Button variant="outline">Back to Profile</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-28 pb-16 flex items-center justify-center px-6">
        <div className="w-full max-w-lg">
          {/* Header */}
          <div className="text-center mb-8">
            <Store className="w-10 h-10 text-primary mx-auto mb-3" />
            <h1
              className="text-2xl font-bold text-foreground"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Claim {dispensary.name}
            </h1>
            <p className="text-muted-foreground text-sm mt-2">
              Verify your ownership to manage this listing, update your menu, and access analytics.
            </p>
          </div>

          {/* Dispensary Summary */}
          <div className="bg-card border border-secondary rounded-xl p-4 mb-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-secondary/50 rounded-lg flex items-center justify-center shrink-0">
              <Store className="w-6 h-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-foreground font-medium">{dispensary.name}</p>
              <p className="text-muted-foreground text-xs">
                {dispensary.address_1 && `${dispensary.address_1}, `}{dispensary.city}, {dispensary.state}
              </p>
            </div>
          </div>

          {/* Claim Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-foreground mb-1 block">Full Name *</label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                required
                className="bg-secondary/50"
              />
            </div>
            <div>
              <label className="text-sm text-foreground mb-1 block">Business Email *</label>
              <Input
                type="email"
                value={businessEmail}
                onChange={(e) => setBusinessEmail(e.target.value)}
                placeholder="you@dispensary.com"
                required
                className="bg-secondary/50"
              />
            </div>
            <div>
              <label className="text-sm text-foreground mb-1 block">Phone</label>
              <Input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 000-0000"
                className="bg-secondary/50"
              />
            </div>
            <div>
              <label className="text-sm text-foreground mb-1 block">License Number</label>
              <Input
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                placeholder="State cannabis license #"
                className="bg-secondary/50"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Providing your license number speeds up verification.
              </p>
            </div>
            <div>
              <label className="text-sm text-foreground mb-1 block">Additional Notes</label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Anything else we should know..."
                rows={3}
                className="bg-secondary/50"
              />
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Submitting..." : "Claim This Listing"}
            </Button>

            <p className="text-[11px] text-muted-foreground text-center">
              By claiming, you confirm you are an authorized representative of this business.
            </p>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ClaimDispensary;
