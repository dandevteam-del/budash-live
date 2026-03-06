import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Zap, ArrowRight, MessageSquare, BarChart2, Search } from "lucide-react";
import ZeusAvatar from "@/components/ZeusAvatar";

const chatLines = [
  { role: "user", text: "How do I boost my dispensary SEO?" },
  { role: "zeus", text: "I'll generate 10 city-targeted pages for you right now. Which markets are you targeting?" },
  { role: "user", text: "Denver, Boulder, Aurora" },
  { role: "zeus", text: "Done. 30 SEO pages scheduled. Estimating +1,200 organic visitors/mo. ⚡" },
];

const ChatMockup = () => (
  <div
    className="rounded-2xl border border-white/10 overflow-hidden shadow-2xl w-full max-w-sm"
    style={{ background: "hsl(var(--zeus-panel))" }}
  >
    {/* Header */}
    <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2.5" style={{ background: "hsl(var(--zeus-dark))" }}>
      <ZeusAvatar state="idle" size={28} />
      <div>
        <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "hsl(var(--zeus-gold))", fontFamily: "var(--font-display)" }}>
          Zeus AI ⚡
        </p>
        <p className="text-[10px]" style={{ color: "hsl(var(--zeus-muted))" }}>AI Budtender · Buddash.ai</p>
      </div>
      <span className="ml-auto w-2 h-2 rounded-full bg-green-400 animate-pulse" />
    </div>
    {/* Messages */}
    <div className="p-3 space-y-2.5">
      {chatLines.map((line, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 + i * 0.35 }}
          className={`flex ${line.role === "user" ? "justify-end" : "justify-start"}`}
        >
          <div
            className={`text-[11px] px-3 py-2 rounded-xl max-w-[85%] leading-relaxed ${
              line.role === "user"
                ? "text-zeus-dark font-medium rounded-br-sm"
                : "rounded-bl-sm"
            }`}
            style={{
              background: line.role === "user" ? "hsl(var(--zeus-gold))" : "hsl(var(--zeus-bubble))",
              color: line.role === "user" ? "hsl(var(--zeus-dark))" : "hsl(var(--zeus-text))",
            }}
          >
            {line.text}
          </div>
        </motion.div>
      ))}
    </div>
  </div>
);

const statPills = [
  { icon: MessageSquare, label: "AI Budtender" },
  { icon: Search, label: "SEO Automation" },
  { icon: BarChart2, label: "Lead Analytics" },
];

export const BuddashHero = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden pt-24 pb-16">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full opacity-20 blur-3xl"
          style={{ background: "radial-gradient(circle, hsl(var(--buddash-blue)) 0%, transparent 70%)" }}
        />
        <div
          className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full opacity-10 blur-3xl"
          style={{ background: "radial-gradient(circle, hsl(var(--zeus-gold)) 0%, transparent 70%)" }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        {/* Left — copy */}
        <div>
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 mb-6 bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-widest px-4 py-2 rounded-full"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <Zap className="w-3.5 h-3.5" />
            Powered by Zeus AI
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight text-foreground mb-6"
            style={{ fontFamily: "var(--font-display)" }}
          >
            The AI Platform That Puts Your{" "}
            <span
              className="inline-block"
              style={{
                background: "linear-gradient(135deg, hsl(var(--buddash-blue)), hsl(var(--buddash-glow)))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Dispensary
            </span>{" "}
            on Autopilot
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-muted-foreground text-lg md:text-xl leading-relaxed mb-8 max-w-lg"
          >
            Zeus AI handles your budtender chat, SEO content, lead capture, and customer analytics — so you can focus on what you love.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap gap-4 mb-10"
          >
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3.5 text-sm font-bold uppercase tracking-widest rounded-lg hover:brightness-110 transition-all"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Claim Your Free Listing
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 bg-secondary text-secondary-foreground px-8 py-3.5 text-sm font-semibold uppercase tracking-widest rounded-lg hover:bg-secondary/80 transition-colors border border-border"
              style={{ fontFamily: "var(--font-display)" }}
            >
              See It In Action
            </a>
          </motion.div>

          {/* Feature pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap gap-3"
          >
            {statPills.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-1.5 bg-card border border-border text-muted-foreground text-xs px-3 py-1.5 rounded-full"
              >
                <Icon className="w-3.5 h-3.5 text-primary" />
                {label}
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right — Zeus chat mockup */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="flex justify-center lg:justify-end"
        >
          <div className="relative">
            {/* Outer glow ring on avatar */}
            <motion.div
              className="absolute -top-8 -right-8 w-24 h-24 rounded-full"
              style={{ background: "radial-gradient(circle, hsl(var(--zeus-gold) / 0.4) 0%, transparent 70%)" }}
              animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.2, 0.5] }}
              transition={{ repeat: Infinity, duration: 3 }}
            />
            <div className="absolute -top-6 -right-4 w-16 h-16 flex items-center justify-center">
              <ZeusAvatar state="speaking" size={56} />
            </div>
            <ChatMockup />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default BuddashHero;
