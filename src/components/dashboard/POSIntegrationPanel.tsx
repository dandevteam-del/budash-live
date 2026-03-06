import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Link2, Unlink, RefreshCw, CheckCircle2, AlertCircle,
  Clock, Plug, ChevronDown, ChevronUp, Settings2, Zap,
} from "lucide-react";

const CONNECTOR_TYPES = [
  { id: "dutchie", label: "Dutchie POS", description: "Sync menus from Dutchie Point of Sale", apiUrl: "https://api.pos.dutchie.com", icon: "🌿" },
  { id: "flowhub", label: "Flowhub", description: "Coming soon — Flowhub integration", apiUrl: "", icon: "🔄", disabled: true },
  { id: "treez", label: "Treez", description: "Coming soon — Treez integration", apiUrl: "", icon: "🌲", disabled: true },
  { id: "cova", label: "Cova POS", description: "Coming soon — Cova integration", apiUrl: "", icon: "📦", disabled: true },
];

const STATUS_COLORS: Record<string, string> = {
  connected: "text-green-500",
  success: "text-green-500",
  partial: "text-yellow-500",
  error: "text-destructive",
  pending: "text-muted-foreground",
};

interface POSIntegrationPanelProps {
  dispensaryId: string;
}

export default function POSIntegrationPanel({ dispensaryId }: POSIntegrationPanelProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [expandedConnector, setExpandedConnector] = useState<string | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [endpointInput, setEndpointInput] = useState("");
  const [syncInterval, setSyncInterval] = useState(60);

  // Fetch existing connectors for this dispensary
  const { data: connectors, isLoading } = useQuery({
    queryKey: ["pos-connectors", dispensaryId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pos_connectors")
        .select("*")
        .eq("dispensary_id", dispensaryId);
      if (error) throw error;
      return data || [];
    },
    enabled: !!dispensaryId,
  });

  // Fetch recent sync logs
  const { data: syncLogs } = useQuery({
    queryKey: ["sync-logs", dispensaryId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("menu_sync_logs")
        .select("*")
        .eq("dispensary_id", dispensaryId)
        .order("synced_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return data || [];
    },
    enabled: !!dispensaryId,
  });

  // Save connector
  const saveMutation = useMutation({
    mutationFn: async ({ connectorType, apiKey, endpoint, interval }: {
      connectorType: string; apiKey: string; endpoint: string; interval: number;
    }) => {
      const { error } = await supabase.from("pos_connectors").upsert({
        dispensary_id: dispensaryId,
        connector_type: connectorType,
        api_key_encrypted: apiKey,
        api_endpoint: endpoint || null,
        sync_interval_minutes: interval,
        is_active: true,
        updated_at: new Date().toISOString(),
      }, { onConflict: "dispensary_id,connector_type" });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pos-connectors", dispensaryId] });
      toast.success("Connector saved");
      setApiKeyInput("");
    },
    onError: (e) => toast.error(e.message),
  });

  // Test connection
  const testMutation = useMutation({
    mutationFn: async (connectorType: string) => {
      const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
      const res = await fetch(`https://${projectId}.supabase.co/functions/v1/menu-sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
        },
        body: JSON.stringify({
          action: "test_connection",
          dispensary_id: dispensaryId,
          connector_type: connectorType,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Connection test failed");
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["pos-connectors", dispensaryId] });
      toast.success(`Connected! Location: ${data.location || "Verified"}`);
    },
    onError: (e) => toast.error(e.message),
  });

  // Trigger sync
  const syncMutation = useMutation({
    mutationFn: async (connectorType: string) => {
      const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
      const res = await fetch(`https://${projectId}.supabase.co/functions/v1/menu-sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
        },
        body: JSON.stringify({
          action: "sync",
          dispensary_id: dispensaryId,
          connector_type: connectorType,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.errors?.[0] || data.error || "Sync failed");
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["pos-connectors", dispensaryId] });
      queryClient.invalidateQueries({ queryKey: ["sync-logs", dispensaryId] });
      queryClient.invalidateQueries({ queryKey: ["merchant-products"] });
      toast.success(`Synced ${data.products_synced} of ${data.products_total} products`);
    },
    onError: (e) => toast.error(e.message),
  });

  // Disconnect
  const disconnectMutation = useMutation({
    mutationFn: async (connectorId: string) => {
      const { error } = await supabase.from("pos_connectors").update({ is_active: false }).eq("id", connectorId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pos-connectors", dispensaryId] });
      toast.success("Connector disconnected");
    },
  });

  const getConnector = (type: string) => connectors?.find(c => c.connector_type === type && c.is_active);

  return (
    <div className="bg-card border border-secondary rounded-xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <Plug className="w-5 h-5 text-primary" />
        <h3 className="text-foreground font-bold text-sm uppercase tracking-wider" style={{ fontFamily: "var(--font-display)" }}>
          POS Integrations
        </h3>
      </div>
      <p className="text-muted-foreground text-sm mb-6">
        Connect your point-of-sale system to automatically sync your menu, prices, and inventory.
      </p>

      <div className="space-y-3">
        {CONNECTOR_TYPES.map((ct) => {
          const existing = getConnector(ct.id);
          const isExpanded = expandedConnector === ct.id;
          const isDisabled = ct.disabled;

          return (
            <div key={ct.id} className={`border rounded-lg overflow-hidden transition-colors ${
              existing ? "border-primary/30 bg-primary/5" : "border-secondary"
            } ${isDisabled ? "opacity-50" : ""}`}>
              {/* Header */}
              <button
                onClick={() => !isDisabled && setExpandedConnector(isExpanded ? null : ct.id)}
                disabled={isDisabled}
                className="w-full flex items-center justify-between px-4 py-3 text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{ct.icon}</span>
                  <div>
                    <span className="text-foreground font-medium text-sm">{ct.label}</span>
                    {existing && (
                      <span className={`ml-2 text-xs ${STATUS_COLORS[existing.last_sync_status || "pending"]}`}>
                        {existing.last_sync_status === "success" ? "● Synced" :
                         existing.last_sync_status === "connected" ? "● Connected" :
                         existing.last_sync_status === "error" ? "● Error" : "● Pending"}
                      </span>
                    )}
                    {isDisabled && <span className="ml-2 text-xs text-muted-foreground">Coming soon</span>}
                  </div>
                </div>
                {!isDisabled && (isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />)}
              </button>

              {/* Expanded config */}
              {isExpanded && (
                <div className="px-4 pb-4 border-t border-secondary/50 pt-3">
                  {existing ? (
                    <div className="space-y-3">
                      {/* Status */}
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Status</span>
                        <span className={`font-medium ${STATUS_COLORS[existing.last_sync_status || "pending"]}`}>
                          {existing.last_sync_status || "Not synced"}
                        </span>
                      </div>
                      {existing.last_sync_at && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Last synced</span>
                          <span className="text-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(existing.last_sync_at).toLocaleString()}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Sync interval</span>
                        <span className="text-foreground">{existing.sync_interval_minutes} min</span>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => syncMutation.mutate(ct.id)}
                          disabled={syncMutation.isPending}
                          className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${syncMutation.isPending ? "animate-spin" : ""}`} />
                          {syncMutation.isPending ? "Syncing..." : "Sync Now"}
                        </button>
                        <button
                          onClick={() => testMutation.mutate(ct.id)}
                          disabled={testMutation.isPending}
                          className="flex items-center gap-1.5 border border-secondary text-foreground px-4 py-2 rounded-lg text-xs font-semibold hover:bg-secondary/30 disabled:opacity-50"
                        >
                          <Zap className="w-3.5 h-3.5" />Test
                        </button>
                        <button
                          onClick={() => disconnectMutation.mutate(existing.id)}
                          className="flex items-center gap-1.5 text-destructive hover:bg-destructive/10 px-4 py-2 rounded-lg text-xs font-semibold"
                        >
                          <Unlink className="w-3.5 h-3.5" />Disconnect
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-muted-foreground text-xs">{ct.description}</p>
                      <div>
                        <label className="text-muted-foreground text-xs uppercase tracking-wider mb-1 block">API Key</label>
                        <input
                          type="password"
                          value={apiKeyInput}
                          onChange={(e) => setApiKeyInput(e.target.value)}
                          placeholder="Paste your Dutchie API key"
                          className="w-full bg-background border border-secondary rounded-lg px-4 py-2 text-foreground text-sm focus:outline-none focus:border-primary/50"
                        />
                      </div>
                      <div>
                        <label className="text-muted-foreground text-xs uppercase tracking-wider mb-1 block">API Endpoint (optional)</label>
                        <input
                          value={endpointInput}
                          onChange={(e) => setEndpointInput(e.target.value)}
                          placeholder={ct.apiUrl || "Default endpoint"}
                          className="w-full bg-background border border-secondary rounded-lg px-4 py-2 text-foreground text-sm focus:outline-none focus:border-primary/50"
                        />
                      </div>
                      <div>
                        <label className="text-muted-foreground text-xs uppercase tracking-wider mb-1 block">Sync every (minutes)</label>
                        <input
                          type="number"
                          value={syncInterval}
                          onChange={(e) => setSyncInterval(parseInt(e.target.value) || 60)}
                          min={15}
                          max={1440}
                          className="w-32 bg-background border border-secondary rounded-lg px-4 py-2 text-foreground text-sm focus:outline-none focus:border-primary/50"
                        />
                      </div>
                      <button
                        onClick={() => saveMutation.mutate({ connectorType: ct.id, apiKey: apiKeyInput, endpoint: endpointInput, interval: syncInterval })}
                        disabled={!apiKeyInput.trim() || saveMutation.isPending}
                        className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2 rounded-lg text-xs font-semibold disabled:opacity-50"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        {saveMutation.isPending ? "Saving..." : "Connect"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Recent sync logs */}
      {syncLogs && syncLogs.length > 0 && (
        <div className="mt-6">
          <h4 className="text-muted-foreground text-xs uppercase tracking-wider font-semibold mb-2">Recent Syncs</h4>
          <div className="space-y-1">
            {syncLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between text-xs px-3 py-1.5 bg-secondary/20 rounded">
                <span className="text-muted-foreground">{new Date(log.synced_at).toLocaleString()}</span>
                <span className="text-muted-foreground">{log.source_type}</span>
                <span className={`font-medium ${STATUS_COLORS[log.sync_status]}`}>
                  {log.sync_status} ({log.records_processed} records)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
