import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  MessageSquare,
  Search,
  BarChart2,
  Users,
  Zap,
  Star,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Globe,
  Phone,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BudtenderChat from "@/components/BudtenderChat";
import { BuddashHero } from "@/components/landing/HeroSection";
import ScrollReveal from "@/components/ScrollReveal";
import SEOHead from "@/components/seo/SEOHead";

/* ── Stats ─────────────────────────────────────────────────── */
const StatsSection = () => (
  <section className="py-16 border-y border-border bg-card/50">
    <div className="max-w-7xl mx-auto px-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        {[
          { value: "10,000+", label: "US Dispensaries", sub: "addressable market" },
          { value: "$50B", label: "Industry Revenue", sub: "and growing 14% YoY" },
          { value: "500+", label: "Active Dispensaries", sub: "on Buddash today" },
          { value: "Zeus AI", label: "Your AI Employee", sub: "works 24/7, never calls in sick" },
        ].map((stat) => (
          <div key={stat.label}>
            <p
              className="text-3xl md:text-4xl font-bold mb-1"
              style={{
                background: "linear-gradient(135deg, hsl(var(--buddash-blue)), hsl(var(--buddash-glow)))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                fontFamily: "var(--font-display)",
              }}
            >
              {stat.value}
            </p>
            <p className="text-foreground text-sm font-semibold uppercase tracking-wider mb-0.5" style={{ fontFamily: "var(--font-display)" }}>
              {stat.label}
            </p>
            <p className="text-muted-foreground text-xs">{stat.sub}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ── Features ───────────────────────────────────────────────── */
const features = [
  {
    icon: MessageSquare,
    title: "Zeus AI Budtender",
    desc: "24/7 AI chat that answers strain questions, handles pre-orders, books consultations, and converts visitors into buyers — on your dispensary page.",
    badge: "Flagship",
  },
  {
    icon: Search,
    title: "SEO Automation",
    desc: "Zeus generates city-targeted landing pages, product descriptions, and blog content that ranks. Dispensaries see +1,200 organic visitors/mo on average.",
    badge: "Growth",
  },
  {
    icon: Users,
    title: "Lead Capture",
    desc: "Every visitor becomes a lead. Zeus collects emails, phone numbers, and purchase intent — then nurtures them automatically via SMS and email.",
    badge: "Revenue",
  },
  {
    icon: BarChart2,
    title: "Analytics Dashboard",
    desc: "Real-time page views, lead counts, Zeus chat sessions, menu views, and SEO ranking reports — all in one dashboard built for dispensary owners.",
    badge: "Insights",
  },
  {
    icon: TrendingUp,
    title: "Deal Promotions",
    desc: "Push flash deals and daily specials to your Buddash listing with one click. Zeus auto-generates deal copy optimized for conversions.",
    badge: "Engagement",
  },
  {
    icon: Phone,
    title: "Power Dialer Outreach",
    desc: "Enterprise tier includes Zeus-powered outreach campaigns. We call dispensaries on your behalf, qualify leads, and schedule demos automatically.",
    badge: "Enterprise",
  },
];

const FeaturesSection = () => (
  <section className="py-20 px-6">
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-14">
        <p className="text-primary text-xs font-bold uppercase tracking-widest mb-3" style={{ fontFamily: "var(--font-display)" }}>
          Everything You Need
        </p>
        <h2
          className="text-4xl md:text-5xl font-bold text-foreground mb-4"
          style={{ fontFamily: "var(--font-display)" }}
        >
          One Platform. Every Growth Channel.
        </h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Stop duct-taping 6 tools together. Buddash gives you AI chat, SEO, leads, analytics, and outreach — all powered by Zeus.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map(({ icon: Icon, title, desc, badge }) => (
          <div
            key={title}
            className="bg-card border border-border rounded-xl p-6 hover:border-primary/40 transition-colors group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest bg-secondary text-muted-foreground px-2 py-1 rounded-full" style={{ fontFamily: "var(--font-display)" }}>
                {badge}
              </span>
            </div>
            <h3 className="text-foreground font-bold text-base mb-2" style={{ fontFamily: "var(--font-display)" }}>
              {title}
            </h3>
            <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ── How It Works ───────────────────────────────────────────── */
const HowItWorksSection = () => (
  <section id="how-it-works" className="py-20 px-6 bg-card/30">
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-14">
        <p className="text-primary text-xs font-bold uppercase tracking-widest mb-3" style={{ fontFamily: "var(--font-display)" }}>
          Simple Setup
        </p>
        <h2 className="text-4xl md:text-5xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>
          Live in 15 Minutes
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          {
            step: "01",
            title: "Claim Your Listing",
            desc: "Search for your dispensary or create a new profile. We pre-fill data from Google and Weedmaps so you start with real info.",
            icon: Globe,
          },
          {
            step: "02",
            title: "Customize With Zeus",
            desc: "Zeus AI interviews you about your dispensary, then generates SEO content, strain guides, and your AI budtender personality.",
            icon: Zap,
          },
          {
            step: "03",
            title: "Grow on Autopilot",
            desc: "Your listing goes live on Buddash.ai. Zeus handles chats 24/7, generates weekly SEO content, and sends you lead reports every Monday.",
            icon: TrendingUp,
          },
        ].map(({ step, title, desc, icon: Icon }) => (
          <div key={step} className="relative text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-4">
              <Icon className="w-7 h-7 text-primary" />
            </div>
            <div
              className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {step}
            </div>
            <h3 className="text-foreground font-bold text-lg mb-3" style={{ fontFamily: "var(--font-display)" }}>
              {title}
            </h3>
            <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ── Pricing ────────────────────────────────────────────────── */
const pricingTiers = [
  {
    name: "Starter",
    price: 197,
    desc: "Perfect for independent dispensaries getting started.",
    features: [
      "1 location",
      "Basic listing profile",
      "Zeus AI Chat (500 messages/mo)",
      "Lead capture forms",
      "Monthly analytics report",
    ],
    cta: "Start Free Trial",
    popular: false,
  },
  {
    name: "Growth",
    price: 497,
    desc: "For dispensaries serious about SEO and lead generation.",
    features: [
      "3 locations",
      "Featured listing placement",
      "Zeus AI Chat (unlimited)",
      "SEO automation (30 pages/mo)",
      "Lead capture + CRM",
      "Weekly analytics + reports",
    ],
    cta: "Start Free Trial",
    popular: true,
  },
  {
    name: "Enterprise",
    price: 997,
    desc: "Full Zeus AI power for multi-location operations.",
    features: [
      "Unlimited locations",
      "White-label Zeus AI",
      "Power dialer outreach",
      "Full CRM integration",
      "Custom domain",
      "Dedicated account manager",
    ],
    cta: "Talk to Sales",
    popular: false,
  },
];

const PricingSection = () => (
  <section className="py-20 px-6" id="pricing">
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-14">
        <p className="text-primary text-xs font-bold uppercase tracking-widest mb-3" style={{ fontFamily: "var(--font-display)" }}>
          Transparent Pricing
        </p>
        <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-display)" }}>
          Plans for Every Dispensary
        </h2>
        <p className="text-muted-foreground">Save 2 months with annual billing.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {pricingTiers.map((tier) => (
          <div
            key={tier.name}
            className={`bg-card border rounded-xl p-8 flex flex-col relative ${
              tier.popular ? "border-primary shadow-[0_0_40px_hsl(var(--primary)/0.15)]" : "border-border"
            }`}
          >
            {tier.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full" style={{ fontFamily: "var(--font-display)" }}>
                Most Popular
              </div>
            )}
            <div className="mb-6">
              <h3 className="text-foreground font-bold text-xl mb-1" style={{ fontFamily: "var(--font-display)" }}>
                {tier.name}
              </h3>
              <p className="text-muted-foreground text-sm mb-4">{tier.desc}</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>
                  ${tier.price}
                </span>
                <span className="text-muted-foreground text-sm">/mo</span>
              </div>
            </div>
            <ul className="space-y-3 mb-8 flex-1">
              {tier.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              to="/signup"
              className={`block text-center py-3 rounded-lg text-sm font-bold uppercase tracking-widest transition-all ${
                tier.popular
                  ? "bg-primary text-primary-foreground hover:brightness-110"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border"
              }`}
              style={{ fontFamily: "var(--font-display)" }}
            >
              {tier.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ── Testimonials ───────────────────────────────────────────── */
const TestimonialsSection = () => (
  <section className="py-20 px-6 bg-card/30">
    <div className="max-w-5xl mx-auto text-center">
      <p className="text-primary text-xs font-bold uppercase tracking-widest mb-3" style={{ fontFamily: "var(--font-display)" }}>
        Social Proof
      </p>
      <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-display)" }}>
        Join 500+ Growing Dispensaries
      </h2>
      <p className="text-muted-foreground text-lg mb-12">Dispensary owners across the US trust Buddash to grow their business with Zeus AI.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            quote: "Zeus answered 847 customer questions last month while I was at a trade show. That's a full-time employee's worth of work.",
            name: "Marcus T.",
            title: "Owner, Green Leaf Denver",
            stars: 5,
          },
          {
            quote: "Our organic traffic tripled in 90 days. Zeus generated 90 city pages and every one of them ranks. It's wild.",
            name: "Sarah K.",
            title: "Marketing Director, Harvest Moon",
            stars: 5,
          },
          {
            quote: "I was paying $1,800/mo for Weedmaps and getting 20 leads. Buddash gives me 200+ leads for $497. The math isn't even close.",
            name: "Derek B.",
            title: "Owner, Pacific Green Co.",
            stars: 5,
          },
        ].map((t) => (
          <div key={t.name} className="bg-card border border-border rounded-xl p-6 text-left">
            <div className="flex gap-0.5 mb-4">
              {Array.from({ length: t.stars }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-zeus-gold text-zeus-gold" style={{ color: "hsl(var(--zeus-gold))" }} />
              ))}
            </div>
            <p className="text-foreground text-sm leading-relaxed mb-4 italic">"{t.quote}"</p>
            <div>
              <p className="text-foreground text-xs font-bold" style={{ fontFamily: "var(--font-display)" }}>{t.name}</p>
              <p className="text-muted-foreground text-xs">{t.title}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ── CTA ────────────────────────────────────────────────────── */
const CTASection = () => (
  <section className="py-20 px-6">
    <div className="max-w-3xl mx-auto text-center">
      <div
        className="rounded-2xl p-12 border border-primary/20 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, hsl(var(--primary)/0.08), hsl(var(--buddash-glow)/0.08))" }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "radial-gradient(circle at 50% 50%, hsl(var(--primary)/0.12) 0%, transparent 60%)",
          }}
        />
        <Zap className="w-12 h-12 text-primary mx-auto mb-6 relative" />
        <h2
          className="text-4xl md:text-5xl font-bold text-foreground mb-4 relative"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Ready to Put Zeus to Work?
        </h2>
        <p className="text-muted-foreground text-lg mb-8 relative">
          Claim your free listing today. No credit card required. Zeus starts working immediately.
        </p>
        <div className="flex flex-wrap gap-4 justify-center relative">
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
    </div>
  </section>
);

/* ── Page ───────────────────────────────────────────────────── */
const Index = () => {
  return (
    <>
      <SEOHead
        title="Buddash.ai — AI-Powered Dispensary Platform"
        description="Zeus AI budtender, automated SEO, lead capture, and analytics for cannabis dispensaries. Join 500+ dispensaries growing with Buddash."
        ogImage="/og-image.png"
      />
      <div className="min-h-screen bg-background">
        <Navbar />
        <main>
          <BuddashHero />
          <ScrollReveal><StatsSection /></ScrollReveal>
          <ScrollReveal delay={0.05}><FeaturesSection /></ScrollReveal>
          <ScrollReveal delay={0.05}><HowItWorksSection /></ScrollReveal>
          <ScrollReveal delay={0.05}><PricingSection /></ScrollReveal>
          <ScrollReveal delay={0.05}><TestimonialsSection /></ScrollReveal>
          <ScrollReveal delay={0.05}><CTASection /></ScrollReveal>
        </main>
        <Footer />
        <BudtenderChat />
      </div>
    </>
  );
};

export default Index;
