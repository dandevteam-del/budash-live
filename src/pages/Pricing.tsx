import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Zap, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/seo/SEOHead";

const STRIPE_URLS = {
  starter_monthly: import.meta.env.VITE_STRIPE_STARTER_PRICE_ID || "#",
  growth_monthly: import.meta.env.VITE_STRIPE_GROWTH_PRICE_ID || "#",
  enterprise_monthly: import.meta.env.VITE_STRIPE_ENTERPRISE_PRICE_ID || "#",
};

const tiers = [
  {
    name: "Starter",
    monthlyPrice: 197,
    annualPrice: 164,
    desc: "For independent dispensaries taking their first step into AI-powered growth.",
    badge: null,
    stripeId: "starter_monthly",
    cta: "Start Free Trial",
    ctaLink: "/signup",
    features: [
      { included: true, text: "1 dispensary location" },
      { included: true, text: "Basic listing on Buddash marketplace" },
      { included: true, text: "Zeus AI Chat — 500 messages/mo" },
      { included: true, text: "Lead capture forms" },
      { included: true, text: "Monthly analytics report" },
      { included: true, text: "Email support" },
      { included: false, text: "SEO automation" },
      { included: false, text: "Power dialer outreach" },
      { included: false, text: "White-label Zeus AI" },
    ],
  },
  {
    name: "Growth",
    monthlyPrice: 497,
    annualPrice: 414,
    desc: "For dispensaries serious about dominating local SEO and converting more leads.",
    badge: "Most Popular",
    stripeId: "growth_monthly",
    cta: "Start Free Trial",
    ctaLink: "/signup",
    features: [
      { included: true, text: "3 dispensary locations" },
      { included: true, text: "Featured listing placement" },
      { included: true, text: "Zeus AI Chat — unlimited messages" },
      { included: true, text: "SEO automation (30 pages/mo)" },
      { included: true, text: "Lead capture + CRM pipeline" },
      { included: true, text: "Weekly analytics + email reports" },
      { included: true, text: "Deal promotion scheduling" },
      { included: true, text: "Priority support" },
      { included: false, text: "Power dialer outreach" },
    ],
  },
  {
    name: "Enterprise",
    monthlyPrice: 997,
    annualPrice: 831,
    desc: "Full Zeus AI power for multi-location operations and serious scaling.",
    badge: "Best Value",
    stripeId: "enterprise_monthly",
    cta: "Talk to Sales",
    ctaLink: "/signup",
    features: [
      { included: true, text: "Unlimited locations" },
      { included: true, text: "White-label Zeus AI (your branding)" },
      { included: true, text: "Zeus AI Chat — unlimited + priority LLM" },
      { included: true, text: "SEO automation — unlimited pages" },
      { included: true, text: "Full CRM integration" },
      { included: true, text: "Power dialer outreach campaigns" },
      { included: true, text: "Custom domain (yoursite.ai)" },
      { included: true, text: "Dedicated account manager" },
      { included: true, text: "API access" },
    ],
  },
];

const FAQ = [
  {
    q: "Is there a free trial?",
    a: "Yes — every plan starts with a 14-day free trial. No credit card required.",
  },
  {
    q: "Can I change plans later?",
    a: "Absolutely. Upgrade or downgrade anytime from your dashboard. Changes take effect immediately.",
  },
  {
    q: "What is Zeus AI?",
    a: "Zeus is Buddash's proprietary AI engine. It powers your AI budtender chat, generates SEO content, qualifies leads, and runs outreach campaigns autonomously.",
  },
  {
    q: "How does the SEO automation work?",
    a: "Zeus generates city-targeted landing pages, strain guides, and product descriptions optimized for Google. Growth plan customers see an average of +1,200 organic visitors per month within 90 days.",
  },
  {
    q: "What happens after my trial ends?",
    a: "You'll be prompted to enter payment details. If you don't upgrade, your listing stays active on a free tier with limited Zeus AI messages.",
  },
];

const Pricing = () => {
  const [annual, setAnnual] = useState(false);

  return (
    <>
      <SEOHead
        title="Pricing — Buddash.ai | AI-Powered Dispensary Platform"
        description="Starter $197/mo, Growth $497/mo, Enterprise $997/mo. AI budtender, SEO automation, and lead capture for cannabis dispensaries. 14-day free trial."
        canonical="/pricing"
        ogImage="/og-image.png"
      />
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-24">
          {/* Hero */}
          <section className="py-16 px-6 text-center">
            <p className="text-primary text-xs font-bold uppercase tracking-widest mb-3" style={{ fontFamily: "var(--font-display)" }}>
              Transparent Pricing
            </p>
            <h1
              className="text-5xl md:text-6xl font-bold text-foreground mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Plans for Every Dispensary
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-8">
              Start free. Scale with Zeus. Every plan includes a 14-day trial — no credit card required.
            </p>

            {/* Annual toggle */}
            <div className="inline-flex items-center gap-3 bg-card border border-border rounded-full px-4 py-2">
              <button
                onClick={() => setAnnual(false)}
                className={`text-sm font-semibold px-3 py-1 rounded-full transition-colors ${!annual ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                style={{ fontFamily: "var(--font-display)" }}
              >
                Monthly
              </button>
              <button
                onClick={() => setAnnual(true)}
                className={`text-sm font-semibold px-3 py-1 rounded-full transition-colors flex items-center gap-1.5 ${annual ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                style={{ fontFamily: "var(--font-display)" }}
              >
                Annual
                <Badge variant="secondary" className="text-[10px] py-0">2 months free</Badge>
              </button>
            </div>
          </section>

          {/* Cards */}
          <section className="px-6 pb-20">
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
              {tiers.map((tier) => {
                const price = annual ? tier.annualPrice : tier.monthlyPrice;
                const isPopular = tier.badge === "Most Popular";
                return (
                  <Card
                    key={tier.name}
                    className={`flex flex-col relative ${isPopular ? "border-primary shadow-[0_0_40px_hsl(var(--primary)/0.15)]" : "border-border"}`}
                  >
                    {tier.badge && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <Badge
                          className="text-[10px] font-bold uppercase tracking-widest px-3 py-1"
                          style={isPopular ? { background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))" } : {}}
                        >
                          {tier.badge}
                        </Badge>
                      </div>
                    )}
                    <CardHeader className="pb-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h2 className="text-xl font-bold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>
                            {tier.name}
                          </h2>
                          <p className="text-muted-foreground text-xs leading-relaxed">{tier.desc}</p>
                        </div>
                      </div>
                      <div className="flex items-baseline gap-1 mt-4">
                        <span className="text-4xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>
                          ${price}
                        </span>
                        <span className="text-muted-foreground text-sm">/mo</span>
                        {annual && (
                          <span className="text-xs text-primary font-semibold ml-1">billed annually</span>
                        )}
                      </div>
                    </CardHeader>

                    <CardContent className="flex-1">
                      <ul className="space-y-2.5">
                        {tier.features.map((f) => (
                          <li key={f.text} className={`flex items-start gap-2.5 text-sm ${f.included ? "text-muted-foreground" : "text-muted-foreground/40"}`}>
                            {f.included
                              ? <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                              : <X className="w-4 h-4 shrink-0 mt-0.5" />
                            }
                            {f.text}
                          </li>
                        ))}
                      </ul>
                    </CardContent>

                    <CardFooter className="pt-6">
                      <Button
                        asChild
                        className="w-full font-bold uppercase tracking-widest text-sm"
                        style={{ fontFamily: "var(--font-display)" }}
                        variant={isPopular ? "default" : "outline"}
                      >
                        <Link to={tier.ctaLink}>
                          <Zap className="w-4 h-4 mr-2" />
                          {tier.cta}
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </section>

          {/* FAQ */}
          <section className="py-16 px-6 border-t border-border bg-card/30">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl font-bold text-foreground text-center mb-10" style={{ fontFamily: "var(--font-display)" }}>
                Frequently Asked Questions
              </h2>
              <div className="space-y-6">
                {FAQ.map(({ q, a }) => (
                  <div key={q} className="border-b border-border pb-6 last:border-0">
                    <h3 className="text-foreground font-bold text-sm mb-2" style={{ fontFamily: "var(--font-display)" }}>
                      {q}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{a}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Pricing;
