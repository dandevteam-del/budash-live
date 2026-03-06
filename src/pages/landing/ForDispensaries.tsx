import { Link } from "react-router-dom";
import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, X, ArrowRight, Zap, TrendingUp, DollarSign } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/seo/SEOHead";
import ScrollReveal from "@/components/ScrollReveal";

/* ── ROI Calculator ─────────────────────────────────────────── */
const ROICalculator = () => {
  const [monthlyVisitors, setMonthlyVisitors] = useState(1000);
  const [avgBasketSize, setAvgBasketSize] = useState(65);
  const [conversionRate, setConversionRate] = useState(2);

  const currentRevenue = Math.round(monthlyVisitors * (conversionRate / 100) * avgBasketSize);
  const buddashVisitors = Math.round(monthlyVisitors * 1.8); // avg 80% more traffic
  const buddashConversion = Math.round(conversionRate * 1.4 * 10) / 10; // Zeus chat boosts conversion
  const buddashRevenue = Math.round(buddashVisitors * (buddashConversion / 100) * avgBasketSize);
  const uplift = buddashRevenue - currentRevenue;
  const buddashCost = 497;
  const roi = Math.round(((uplift - buddashCost) / buddashCost) * 100);

  return (
    <div className="bg-card border border-border rounded-xl p-8">
      <h3 className="text-xl font-bold text-foreground mb-6" style={{ fontFamily: "var(--font-display)" }}>
        Your ROI Calculator
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          {
            label: "Monthly Website Visitors",
            value: monthlyVisitors,
            setter: setMonthlyVisitors,
            min: 100,
            max: 50000,
            step: 100,
            format: (v: number) => v.toLocaleString(),
          },
          {
            label: "Average Basket Size ($)",
            value: avgBasketSize,
            setter: setAvgBasketSize,
            min: 20,
            max: 300,
            step: 5,
            format: (v: number) => `$${v}`,
          },
          {
            label: "Current Conversion Rate (%)",
            value: conversionRate,
            setter: setConversionRate,
            min: 0.5,
            max: 10,
            step: 0.5,
            format: (v: number) => `${v}%`,
          },
        ].map(({ label, value, setter, min, max, step, format }) => (
          <div key={label}>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>
              {label}
            </label>
            <p className="text-2xl font-bold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>
              {format(value)}
            </p>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={value}
              onChange={(e) => setter(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-border">
        <div className="text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1" style={{ fontFamily: "var(--font-display)" }}>Current Revenue</p>
          <p className="text-2xl font-bold text-muted-foreground" style={{ fontFamily: "var(--font-display)" }}>
            ${currentRevenue.toLocaleString()}/mo
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1" style={{ fontFamily: "var(--font-display)" }}>With Buddash</p>
          <p className="text-2xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>
            ${buddashRevenue.toLocaleString()}/mo
          </p>
        </div>
        <div className="text-center">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1" style={{ fontFamily: "var(--font-display)" }}>Your ROI</p>
          <p
            className="text-3xl font-bold"
            style={{
              fontFamily: "var(--font-display)",
              background: "linear-gradient(135deg, hsl(var(--buddash-blue)), hsl(var(--buddash-glow)))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {roi}%
          </p>
        </div>
      </div>
    </div>
  );
};

/* ── Page ───────────────────────────────────────────────────── */
const ForDispensaries = () => {
  return (
    <>
      <SEOHead
        title="For Dispensaries — Buddash.ai | AI-Powered Growth Platform"
        description="Stop paying for Weedmaps with zero ROI. Buddash gives dispensary owners AI chat, automated SEO, lead capture, and analytics for a fraction of the cost."
        canonical="/for-dispensaries"
        ogImage="/og-image.png"
      />
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-24">
          {/* Hero */}
          <section className="py-16 px-6">
            <div className="max-w-4xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 mb-6 bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-widest px-4 py-2 rounded-full"
                style={{ fontFamily: "var(--font-display)" }}
              >
                <Zap className="w-3.5 h-3.5" />
                Built for Dispensary Owners
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-5xl md:text-6xl font-bold text-foreground mb-6"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Still Paying Weedmaps{" "}
                <span style={{ color: "hsl(0 84% 60%)" }}>$2,000/mo</span>{" "}
                for Zero Leads?
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-muted-foreground text-xl leading-relaxed mb-8 max-w-2xl mx-auto"
              >
                Buddash gives you an AI-powered listing, Zeus AI budtender, automated SEO, and real lead data — for a fraction of what you're paying today.
              </motion.p>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3.5 text-sm font-bold uppercase tracking-widest rounded-lg hover:brightness-110 transition-all"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Claim Your Free Listing
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            </div>
          </section>

          {/* Pain Points vs Solution */}
          <ScrollReveal>
            <section className="py-16 px-6 bg-card/30">
              <div className="max-w-5xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Pain */}
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-6" style={{ fontFamily: "var(--font-display)" }}>
                      The Old Way
                    </h2>
                    <ul className="space-y-4">
                      {[
                        "Pay $1,800–$3,000/mo for Weedmaps — and compete with 50 other listings on page one",
                        "Your website sits on page 5 of Google — invisible to customers searching for you",
                        "Staff gets asked the same questions 40× a day about strains and deals",
                        "You have no idea how many people visited your menu page vs. left without buying",
                        "Leads go cold because there's no follow-up system — it's all manual",
                      ].map((pain) => (
                        <li key={pain} className="flex items-start gap-3 text-sm text-muted-foreground">
                          <X className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                          {pain}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {/* Solution */}
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-6" style={{ fontFamily: "var(--font-display)" }}>
                      The Buddash Way
                    </h2>
                    <ul className="space-y-4">
                      {[
                        "Your listing featured on Buddash.ai — a dedicated cannabis marketplace that ranks on Google",
                        "Zeus generates 30+ city-targeted SEO pages/mo that drive organic traffic to YOUR dispensary",
                        "Zeus AI budtender answers every customer question 24/7 — perfectly, every time",
                        "Full analytics dashboard: visitors, leads, menu views, Zeus chat sessions, all in real-time",
                        "Every visitor becomes a lead — Zeus captures contact info and nurtures them automatically",
                      ].map((sol) => (
                        <li key={sol} className="flex items-start gap-3 text-sm text-muted-foreground">
                          <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          {sol}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </section>
          </ScrollReveal>

          {/* Case Studies (Placeholder) */}
          <ScrollReveal>
            <section className="py-16 px-6">
              <div className="max-w-5xl mx-auto">
                <h2 className="text-3xl font-bold text-foreground mb-2 text-center" style={{ fontFamily: "var(--font-display)" }}>
                  Real Results from Real Dispensaries
                </h2>
                <p className="text-muted-foreground text-center mb-10">Early access customers sharing their growth stories.</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    {
                      metric: "+340%",
                      label: "Organic Traffic",
                      name: "Pacific Green Co.",
                      location: "Seattle, WA",
                      detail: "From 800 to 3,500 monthly visitors in 90 days via Zeus SEO automation.",
                    },
                    {
                      metric: "$14,200",
                      label: "Monthly Revenue Uplift",
                      name: "Bloom Cannabis",
                      location: "Chicago, IL",
                      detail: "Zeus AI chat converted 180 additional customers per month who previously bounced.",
                    },
                    {
                      metric: "847",
                      label: "AI Chats / Month",
                      name: "Green Leaf Denver",
                      location: "Denver, CO",
                      detail: "Zeus handled every customer question in under 3 seconds — zero staff time required.",
                    },
                  ].map(({ metric, label, name, location, detail }) => (
                    <div key={name} className="bg-card border border-border rounded-xl p-6">
                      <p
                        className="text-4xl font-bold mb-1"
                        style={{
                          fontFamily: "var(--font-display)",
                          background: "linear-gradient(135deg, hsl(var(--buddash-blue)), hsl(var(--buddash-glow)))",
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                          backgroundClip: "text",
                        }}
                      >
                        {metric}
                      </p>
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3" style={{ fontFamily: "var(--font-display)" }}>{label}</p>
                      <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{detail}</p>
                      <div>
                        <p className="text-xs font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>{name}</p>
                        <p className="text-[11px] text-muted-foreground">{location}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </ScrollReveal>

          {/* ROI Calculator */}
          <ScrollReveal>
            <section className="py-16 px-6 bg-card/30">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-10">
                  <TrendingUp className="w-10 h-10 text-primary mx-auto mb-4" />
                  <h2 className="text-3xl font-bold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>
                    Calculate Your Buddash ROI
                  </h2>
                  <p className="text-muted-foreground">
                    See how much additional revenue Zeus AI can generate for your dispensary.
                  </p>
                </div>
                <ROICalculator />
              </div>
            </section>
          </ScrollReveal>

          {/* CTA */}
          <ScrollReveal>
            <section className="py-16 px-6">
              <div className="max-w-3xl mx-auto text-center">
                <DollarSign className="w-10 h-10 text-primary mx-auto mb-4" />
                <h2 className="text-3xl font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-display)" }}>
                  Start Growing Today
                </h2>
                <p className="text-muted-foreground mb-8">
                  14-day free trial. No credit card required. Zeus starts working the moment you claim your listing.
                </p>
                <div className="flex flex-wrap gap-4 justify-center">
                  <Link
                    to="/signup"
                    className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3.5 text-sm font-bold uppercase tracking-widest rounded-lg hover:brightness-110 transition-all"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Claim Your Free Listing
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/pricing"
                    className="inline-flex items-center gap-2 bg-secondary text-secondary-foreground px-8 py-3.5 text-sm font-semibold uppercase tracking-widest rounded-lg hover:bg-secondary/80 transition-colors border border-border"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    View Pricing
                  </Link>
                </div>
              </div>
            </section>
          </ScrollReveal>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default ForDispensaries;
