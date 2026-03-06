import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { Zap, Activity, DollarSign, RefreshCw, Search, Cpu, AlertTriangle } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const ADMIN_EMAILS = ["dandevteam@gmail.com"];

const agentPool = {
  powerful: { active: 12, total: 50 },
  lightweight: { active: 234, total: 1000 },
};

const activeTools = [
  { name: "web_search", agent: "zeus-p-004", duration: "2m 14s", status: "running" },
  { name: "seo_content_gen", agent: "zeus-p-011", duration: "45s", status: "running" },
  { name: "dispensary_scrape", agent: "zeus-l-088", duration: "1m 02s", status: "running" },
  { name: "email_campaign", agent: "zeus-l-234", duration: "18s", status: "running" },
  { name: "lead_qualify", agent: "zeus-l-102", duration: "5m 33s", status: "running" },
];

const revenueMetrics = [
  { label: "MRR", value: "$13,597", change: "+$2,480 this week" },
  { label: "Churn Rate", value: "2.1%", change: "0.3% lower than avg" },
  { label: "LTV (avg)", value: "$4,820", change: "based on 18mo avg tenure" },
  { label: "Trial Conversion", value: "35.6%", change: "industry avg: 22%" },
];

const healingLog = [
  { time: "3 min ago", severity: "info", msg: "zeus-p-004: Rate limit from OpenRouter — switched to Anthropic fallback, no downtime" },
  { time: "11 min ago", severity: "info", msg: "zeus-l-088: Scrape target blocked by Cloudflare — rotated proxy, resumed" },
  { time: "27 min ago", severity: "warn", msg: "zeus-p-009: Memory spike (4.1 GB) — auto-recycled agent, state restored" },
  { time: "1 hr ago", severity: "info", msg: "zeus-l-101 through zeus-l-150: Batch task complete, 50 agents returned to pool" },
  { time: "2 hrs ago", severity: "info", msg: "Supabase vector store: auto-reindex triggered — 12,400 new embeddings committed" },
  { time: "3 hrs ago", severity: "warn", msg: "VPS CPU 89% — auto-scaled queue throttle, resolved in 4 min" },
];

const severityStyle: Record<string, React.CSSProperties> = {
  info: { color: "hsl(var(--primary))" },
  warn: { color: "hsl(var(--zeus-gold))" },
  error: { color: "hsl(0 84% 60%)" },
};

const ZeusCommandCenter = () => {
  const { user } = useAuth();
  if (!user || !ADMIN_EMAILS.includes(user.email ?? "")) {
    return <Navigate to="/dashboard" replace />;
  }

  const powerfulPct = Math.round((agentPool.powerful.active / agentPool.powerful.total) * 100);
  const lightweightPct = Math.round((agentPool.lightweight.active / agentPool.lightweight.total) * 100);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-1 flex items-center gap-2" style={{ fontFamily: "var(--font-display)" }}>
          <Zap className="w-6 h-6 text-primary" />
          Zeus Command Center
        </h1>
        <p className="text-muted-foreground text-sm">Monitor Zeus AI engine health, revenue metrics, and autonomous activity.</p>
      </div>

      {/* Agent Pool Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm uppercase tracking-wider flex items-center gap-2" style={{ fontFamily: "var(--font-display)" }}>
              <Cpu className="w-4 h-4 text-primary" />
              Powerful Agents
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-1 mb-3">
              <span className="text-4xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>{agentPool.powerful.active}</span>
              <span className="text-muted-foreground text-sm">/ {agentPool.powerful.total} active</span>
            </div>
            <div className="w-full bg-secondary rounded-full h-2 mb-2">
              <div
                className="h-2 rounded-full transition-all"
                style={{ width: `${powerfulPct}%`, background: "hsl(var(--primary))" }}
              />
            </div>
            <p className="text-xs text-muted-foreground">{powerfulPct}% capacity — Claude Sonnet / GPT-4o</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm uppercase tracking-wider flex items-center gap-2" style={{ fontFamily: "var(--font-display)" }}>
              <Activity className="w-4 h-4 text-primary" />
              Lightweight Agents
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-1 mb-3">
              <span className="text-4xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>{agentPool.lightweight.active}</span>
              <span className="text-muted-foreground text-sm">/ {agentPool.lightweight.total} active</span>
            </div>
            <div className="w-full bg-secondary rounded-full h-2 mb-2">
              <div
                className="h-2 rounded-full transition-all"
                style={{ width: `${lightweightPct}%`, background: "hsl(var(--buddash-glow))" }}
              />
            </div>
            <p className="text-xs text-muted-foreground">{lightweightPct}% capacity — GPT-4o-mini / Haiku</p>
          </CardContent>
        </Card>
      </div>

      {/* Active Tool Calls */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm uppercase tracking-wider flex items-center gap-2" style={{ fontFamily: "var(--font-display)" }}>
            <Activity className="w-4 h-4 text-primary" />
            Active Tool Calls
            <span className="ml-auto">
              <Badge className="text-[10px]" style={{ background: "hsl(142 71% 45% / 0.15)", color: "hsl(142 71% 45%)", border: "1px solid hsl(142 71% 45% / 0.3)" }}>
                {activeTools.length} running
              </Badge>
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {activeTools.map((tool) => (
              <div key={tool.agent} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>{tool.name}</p>
                    <p className="text-[10px] text-muted-foreground">{tool.agent}</p>
                  </div>
                </div>
                <span className="text-[11px] text-muted-foreground">{tool.duration}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Revenue Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {revenueMetrics.map(({ label, value, change }) => (
          <Card key={label}>
            <CardContent className="pt-5">
              <DollarSign className="w-4 h-4 text-primary mb-3" />
              <p className="text-2xl font-bold text-foreground mb-0.5" style={{ fontFamily: "var(--font-display)" }}>{value}</p>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1" style={{ fontFamily: "var(--font-display)" }}>{label}</p>
              <p className="text-[11px] text-muted-foreground/60">{change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Tool Launcher */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm uppercase tracking-wider" style={{ fontFamily: "var(--font-display)" }}>
            Quick Tool Launcher
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button size="sm" className="text-xs font-bold uppercase tracking-widest" style={{ fontFamily: "var(--font-display)" }}>
              <Zap className="w-3.5 h-3.5 mr-1.5" />
              Run Skill
            </Button>
            <Button size="sm" variant="outline" className="text-xs font-bold uppercase tracking-widest" style={{ fontFamily: "var(--font-display)" }}>
              <Search className="w-3.5 h-3.5 mr-1.5" />
              Web Search
            </Button>
            <Button size="sm" variant="outline" className="text-xs font-bold uppercase tracking-widest" style={{ fontFamily: "var(--font-display)" }}>
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
              Restart Agent Pool
            </Button>
            <Button size="sm" variant="ghost" className="text-xs font-bold uppercase tracking-widest text-destructive hover:text-destructive" style={{ fontFamily: "var(--font-display)" }}>
              <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
              Emergency Stop
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Self-Healing Activity Log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm uppercase tracking-wider flex items-center gap-2" style={{ fontFamily: "var(--font-display)" }}>
            <RefreshCw className="w-4 h-4 text-primary" />
            Self-Healing Activity Log
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {healingLog.map((entry, i) => (
              <div key={i} className="flex items-start gap-3 py-2 border-b border-border/50 last:border-0">
                <span className="text-[10px] text-muted-foreground/60 shrink-0 mt-0.5 w-16">{entry.time}</span>
                <span
                  className="text-[10px] font-bold uppercase tracking-widest shrink-0 mt-0.5"
                  style={{ ...(severityStyle[entry.severity] || {}), fontFamily: "var(--font-display)" }}
                >
                  {entry.severity}
                </span>
                <p className="text-xs text-muted-foreground">{entry.msg}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ZeusCommandCenter;
