import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Zap, RefreshCw, CheckCircle, AlertCircle, Clock, Activity, Play } from "lucide-react";
import { toast } from "sonner";

const ZEUS_API = import.meta.env.VITE_ZEUS_API_URL ?? "https://api.opulentbots.com";

const JOBS = [
  { id: "menu-sync", label: "Menu Sync", description: "Pull fresh product data from all connected dispensary POS systems", icon: RefreshCw },
  { id: "seo-gen", label: "SEO Generation", description: "Generate meta tags, schema markup, and page content for all dispensary profiles", icon: Zap },
  { id: "deal-gen", label: "Deal Generation", description: "Auto-generate weekly deal suggestions for unclaimed dispensaries", icon: Activity },
  { id: "lead-enrichment", label: "Lead Enrichment", description: "Enrich leads with business data and send outreach sequences", icon: Play },
  { id: "price-snapshot", label: "Price Snapshots", description: "Capture price comparison snapshots for all tracked products", icon: Clock },
];

const AdminZeus = () => {
  const [jobStatus, setJobStatus] = useState<Record<string, "idle" | "running" | "done" | "error">>({});
  const [chatInput, setChatInput] = useState("");
  const [chatLog, setChatLog] = useState<{ role: "user" | "zeus"; text: string }[]>([]);
  const [chatLoading, setChatLoading] = useState(false);

  const { data: syncLogs } = useQuery({
    queryKey: ["admin-sync-logs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("menu_sync_logs")
        .select("*, dispensaries(name)")
        .order("synced_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data || [];
    },
    refetchInterval: 30_000,
  });

  const triggerJob = async (jobId: string) => {
    setJobStatus((s) => ({ ...s, [jobId]: "running" }));
    try {
      const res = await fetch(`${ZEUS_API}/api/jobs/${jobId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "admin_dashboard" }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setJobStatus((s) => ({ ...s, [jobId]: "done" }));
      toast.success(`${JOBS.find((j) => j.id === jobId)?.label} triggered`);
      setTimeout(() => setJobStatus((s) => ({ ...s, [jobId]: "idle" })), 5000);
    } catch (err: any) {
      setJobStatus((s) => ({ ...s, [jobId]: "error" }));
      toast.error(`Job failed: ${err.message}`);
      setTimeout(() => setJobStatus((s) => ({ ...s, [jobId]: "idle" })), 5000);
    }
  };

  const sendChat = async () => {
    if (!chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatInput("");
    setChatLog((l) => [...l, { role: "user", text: msg }]);
    setChatLoading(true);
    try {
      const res = await fetch(`${ZEUS_API}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, context: { source: "admin" } }),
      });
      const data = await res.json();
      setChatLog((l) => [...l, { role: "zeus", text: data.response || data.message || "No response" }]);
    } catch {
      setChatLog((l) => [...l, { role: "zeus", text: "Zeus is offline. Check VPS connection." }]);
    } finally {
      setChatLoading(false);
    }
  };

  const connected = !!import.meta.env.VITE_ZEUS_API_URL;

  return (
    <div>
      <div className="flex items-center gap-3 mb-1">
        <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>Zeus Automation</h1>
        <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${
          connected ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${connected ? "bg-green-400" : "bg-yellow-400"} animate-pulse`} />
          {connected ? "Connected" : "No VPS URL configured"}
        </span>
      </div>
      <p className="text-muted-foreground text-sm mb-8">AI automation engine · job triggers · VPS monitoring</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Job Triggers */}
        <div>
          <h2 className="text-foreground font-bold mb-4">Job Queue</h2>
          <div className="space-y-3">
            {JOBS.map((job) => {
              const status = jobStatus[job.id] || "idle";
              return (
                <div key={job.id} className="bg-card border border-secondary rounded-xl p-4 flex items-start gap-4">
                  <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 shrink-0 mt-0.5">
                    <job.icon className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-foreground font-semibold text-sm">{job.label}</span>
                      {status === "done" && <CheckCircle className="w-3.5 h-3.5 text-green-400" />}
                      {status === "error" && <AlertCircle className="w-3.5 h-3.5 text-red-400" />}
                      {status === "running" && <RefreshCw className="w-3.5 h-3.5 text-primary animate-spin" />}
                    </div>
                    <p className="text-muted-foreground text-xs leading-relaxed">{job.description}</p>
                  </div>
                  <button
                    onClick={() => triggerJob(job.id)}
                    disabled={status === "running" || !connected}
                    className="shrink-0 flex items-center gap-1.5 bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40"
                  >
                    <Play className="w-3 h-3" />
                    {status === "running" ? "Running..." : "Run"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Zeus Chat */}
        <div>
          <h2 className="text-foreground font-bold mb-4">Ask Zeus</h2>
          <div className="bg-card border border-secondary rounded-xl overflow-hidden flex flex-col" style={{ height: "420px" }}>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatLog.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <Zap className="w-8 h-8 text-primary/30 mx-auto mb-2" />
                    <p className="text-muted-foreground text-sm">Ask Zeus anything about platform performance, automation, or strategy.</p>
                  </div>
                </div>
              ) : (
                chatLog.map((m, i) => (
                  <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] px-4 py-2.5 rounded-xl text-sm ${
                      m.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary/50 text-foreground"
                    }`}>
                      {m.role === "zeus" && <span className="text-primary text-xs font-bold block mb-1">Zeus</span>}
                      {m.text}
                    </div>
                  </div>
                ))
              )}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-secondary/50 px-4 py-2.5 rounded-xl">
                    <span className="text-primary text-xs font-bold block mb-1">Zeus</span>
                    <span className="text-muted-foreground text-sm">Thinking...</span>
                  </div>
                </div>
              )}
            </div>
            <div className="border-t border-secondary p-3 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendChat()}
                placeholder="Ask Zeus..."
                disabled={!connected}
                className="flex-1 bg-background border border-secondary rounded-lg px-3 py-2 text-foreground text-sm focus:outline-none focus:border-primary/50 disabled:opacity-50"
              />
              <button onClick={sendChat} disabled={chatLoading || !connected || !chatInput.trim()}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50">
                Send
              </button>
            </div>
          </div>

          {/* Recent sync logs */}
          {syncLogs && syncLogs.length > 0 && (
            <div className="mt-6">
              <h3 className="text-foreground font-bold text-sm mb-3">Recent Menu Syncs</h3>
              <div className="space-y-2">
                {syncLogs.slice(0, 5).map((log: any) => (
                  <div key={log.id} className="flex items-center justify-between bg-card border border-secondary/50 rounded-lg px-3 py-2">
                    <div>
                      <span className="text-foreground text-sm">{log.dispensaries?.name || "Unknown"}</span>
                      <span className="text-muted-foreground text-xs ml-2">{log.records_synced} records</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                        log.status === "success" ? "text-green-400 bg-green-500/10" : "text-red-400 bg-red-500/10"
                      }`}>
                        {log.status}
                      </span>
                      <span className="text-muted-foreground text-xs">{new Date(log.synced_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminZeus;
