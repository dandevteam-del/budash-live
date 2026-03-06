import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import {
  PhoneCall,
  Users,
  TrendingUp,
  Zap,
  Mail,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  FunnelChart,
  Funnel,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from "recharts";

const ADMIN_EMAILS = ["dandevteam@gmail.com"];

const funnelData = [
  { name: "Prospected", value: 2840, fill: "hsl(217 91% 60% / 0.8)" },
  { name: "Called", value: 1120, fill: "hsl(217 91% 60% / 0.65)" },
  { name: "Interested", value: 340, fill: "hsl(199 89% 48% / 0.8)" },
  { name: "Trial", value: 87, fill: "hsl(43 90% 60% / 0.8)" },
  { name: "Paid", value: 31, fill: "hsl(43 90% 60%)" },
];

const campaigns = [
  { name: "CA Dispensaries — March", calls: 1240, connected: 412, converted: 18, status: "active" },
  { name: "CO — Denver Metro", calls: 680, connected: 201, converted: 9, status: "active" },
  { name: "WA — Seattle + Eastside", calls: 340, connected: 98, converted: 4, status: "paused" },
  { name: "MI — Detroit Metro", calls: 180, connected: 52, converted: 2, status: "scheduled" },
];

const prospects = [
  { name: "Green Leaf Denver", city: "Denver", state: "CO", rating: 4.7, revenue: "$120k/mo", status: "Interested", last_contact: "Today" },
  { name: "Pacific Green Co", city: "Seattle", state: "WA", rating: 4.5, revenue: "$95k/mo", status: "Trial", last_contact: "Yesterday" },
  { name: "Harvest Moon", city: "Los Angeles", state: "CA", rating: 4.8, revenue: "$200k/mo", status: "Called", last_contact: "3 days ago" },
  { name: "The High Road", city: "Portland", state: "OR", rating: 4.3, revenue: "$60k/mo", status: "Prospected", last_contact: "1 week ago" },
  { name: "Bloom Cannabis", city: "Chicago", state: "IL", rating: 4.6, revenue: "$150k/mo", status: "Interested", last_contact: "Today" },
  { name: "Sacred Herb", city: "San Francisco", state: "CA", rating: 4.9, revenue: "$180k/mo", status: "Called", last_contact: "2 days ago" },
  { name: "Mountain High", city: "Boulder", state: "CO", rating: 4.4, revenue: "$75k/mo", status: "Trial", last_contact: "Yesterday" },
  { name: "Emerald City Greens", city: "Seattle", state: "WA", rating: 4.2, revenue: "$55k/mo", status: "Prospected", last_contact: "5 days ago" },
];

const activityLog = [
  { time: "2 min ago", action: "Zeus called Green Leaf Denver — connected, scheduled demo for Friday" },
  { time: "8 min ago", action: "Zeus sent follow-up email to Harvest Moon — subject: Your Buddash trial is waiting" },
  { time: "15 min ago", action: "Zeus generated 30 SEO pages for Pacific Green Co's trial listing" },
  { time: "22 min ago", action: "Zeus called Bloom Cannabis — voicemail left, follow-up scheduled in 2 days" },
  { time: "35 min ago", action: "Zeus qualified 12 new leads from CA dispensary directory scrape" },
  { time: "48 min ago", action: "Zeus sent SMS to 47 prospects in Denver — 12 replies received" },
  { time: "1 hr ago", action: "Zeus launched Mountain High trial — onboarding sequence started" },
  { time: "1.5 hrs ago", action: "Zeus called Sacred Herb — connected, very interested, sending proposal" },
  { time: "2 hrs ago", action: "Zeus scraped 340 new dispensary prospects from WA state license registry" },
  { time: "3 hrs ago", action: "Zeus converted The High Road from Trial → Paid ($497/mo Growth plan)" },
];

const statusColors: Record<string, string> = {
  Prospected: "secondary",
  Called: "outline",
  Interested: "default",
  Trial: "default",
  Paid: "default",
};

const statusStyle: Record<string, React.CSSProperties> = {
  Trial: { background: "hsl(var(--zeus-gold) / 0.2)", color: "hsl(var(--zeus-gold))", border: "1px solid hsl(var(--zeus-gold) / 0.3)" },
  Paid: { background: "hsl(142 71% 45% / 0.15)", color: "hsl(142 71% 45%)", border: "1px solid hsl(142 71% 45% / 0.3)" },
  Interested: { background: "hsl(var(--primary) / 0.15)", color: "hsl(var(--primary))", border: "1px solid hsl(var(--primary) / 0.3)" },
};

const campaignStatusStyle: Record<string, React.CSSProperties> = {
  active: { background: "hsl(142 71% 45% / 0.15)", color: "hsl(142 71% 45%)", border: "1px solid hsl(142 71% 45% / 0.3)" },
  paused: { background: "hsl(var(--zeus-gold) / 0.15)", color: "hsl(var(--zeus-gold))", border: "1px solid hsl(var(--zeus-gold) / 0.3)" },
  scheduled: { background: "hsl(var(--primary) / 0.15)", color: "hsl(var(--primary))", border: "1px solid hsl(var(--primary) / 0.3)" },
};

const OutreachDashboard = () => {
  const { user } = useAuth();
  if (!user || !ADMIN_EMAILS.includes(user.email ?? "")) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>
          Zeus Outreach Command Center
        </h1>
        <p className="text-muted-foreground text-sm">Zeus is autonomously prospecting, calling, and converting dispensaries.</p>
      </div>

      {/* Campaign stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: PhoneCall, label: "Total Calls Made", value: "2,440", sub: "this month" },
          { icon: Users, label: "Connected", value: "763", sub: "31% connect rate" },
          { icon: TrendingUp, label: "Converted to Trial", value: "87", sub: "11% trial rate" },
          { icon: Zap, label: "Paid Customers", value: "31", sub: "$13,597 MRR" },
        ].map(({ icon: Icon, label, value, sub }) => (
          <Card key={label}>
            <CardContent className="pt-5">
              <div className="flex items-start justify-between mb-3">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold text-foreground mb-0.5" style={{ fontFamily: "var(--font-display)" }}>{value}</p>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-0.5" style={{ fontFamily: "var(--font-display)" }}>{label}</p>
              <p className="text-xs text-muted-foreground/60">{sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pipeline Funnel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm uppercase tracking-wider" style={{ fontFamily: "var(--font-display)" }}>
              Lead Pipeline Funnel
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <FunnelChart>
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                  labelStyle={{ color: "hsl(var(--foreground))", fontFamily: "var(--font-display)", fontSize: "11px" }}
                />
                <Funnel dataKey="value" data={funnelData} isAnimationActive>
                  {funnelData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                  <LabelList position="right" fill="hsl(var(--foreground))" stroke="none" dataKey="name" style={{ fontSize: "11px", fontFamily: "var(--font-display)" }} />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Active Campaigns */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm uppercase tracking-wider" style={{ fontFamily: "var(--font-display)" }}>
              Active Campaigns
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {campaigns.map((c) => (
                <div key={c.name} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                  <div>
                    <p className="text-xs font-semibold text-foreground mb-0.5" style={{ fontFamily: "var(--font-display)" }}>{c.name}</p>
                    <p className="text-[11px] text-muted-foreground">{c.calls} calls · {c.connected} connected · {c.converted} converted</p>
                  </div>
                  <span
                    className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full"
                    style={{ ...(campaignStatusStyle[c.status] || {}), fontFamily: "var(--font-display)" }}
                  >
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm uppercase tracking-wider" style={{ fontFamily: "var(--font-display)" }}>
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button size="sm" className="text-xs font-bold uppercase tracking-widest" style={{ fontFamily: "var(--font-display)" }}>
              <PhoneCall className="w-3.5 h-3.5 mr-1.5" />
              Launch Zeus Dialer Campaign
            </Button>
            <Button size="sm" variant="outline" className="text-xs font-bold uppercase tracking-widest" style={{ fontFamily: "var(--font-display)" }}>
              <Zap className="w-3.5 h-3.5 mr-1.5" />
              Generate SEO Content
            </Button>
            <Button size="sm" variant="outline" className="text-xs font-bold uppercase tracking-widest" style={{ fontFamily: "var(--font-display)" }}>
              <Mail className="w-3.5 h-3.5 mr-1.5" />
              Send Email Blast
            </Button>
            <Button size="sm" variant="ghost" className="text-xs font-bold uppercase tracking-widest" style={{ fontFamily: "var(--font-display)" }}>
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
              Sync Lead Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Top Prospects Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm uppercase tracking-wider" style={{ fontFamily: "var(--font-display)" }}>
            Top Prospects
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs uppercase tracking-wider">Dispensary</TableHead>
                <TableHead className="text-xs uppercase tracking-wider">Location</TableHead>
                <TableHead className="text-xs uppercase tracking-wider">Rating</TableHead>
                <TableHead className="text-xs uppercase tracking-wider">Est. Revenue</TableHead>
                <TableHead className="text-xs uppercase tracking-wider">Status</TableHead>
                <TableHead className="text-xs uppercase tracking-wider">Last Contact</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {prospects.map((p) => (
                <TableRow key={p.name}>
                  <TableCell className="font-semibold text-sm text-foreground">{p.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{p.city}, {p.state}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{p.rating}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{p.revenue}</TableCell>
                  <TableCell>
                    <span
                      className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full"
                      style={{ ...(statusStyle[p.status] || { background: "hsl(var(--secondary))", color: "hsl(var(--muted-foreground))" }), fontFamily: "var(--font-display)" }}
                    >
                      {p.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{p.last_contact}</TableCell>
                  <TableCell>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Zeus Activity Log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm uppercase tracking-wider flex items-center gap-2" style={{ fontFamily: "var(--font-display)" }}>
            <Zap className="w-4 h-4 text-primary" />
            Zeus Activity Log
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {activityLog.map((entry, i) => (
              <div key={i} className="flex items-start gap-3 py-2 border-b border-border/50 last:border-0">
                <span className="text-[10px] text-muted-foreground/60 shrink-0 mt-0.5 w-16">{entry.time}</span>
                <p className="text-xs text-muted-foreground">{entry.action}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OutreachDashboard;
