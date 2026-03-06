import { createClient } from "https://esm.sh/@supabase/supabase-js@2.98.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

/**
 * Zeus Menu Sync Monitor
 * 
 * Actions:
 * - "check_staleness": Scans dispensaries for stale menu data (>24h since last sync)
 * - "log_sync": Logs a menu sync result for a dispensary
 * - "get_status": Returns sync status for all dispensaries
 * 
 * Designed to be invoked by cron or manually from admin dashboard.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const { action, dispensary_id, source_type, records_processed, errors } = await req.json();

    // ── CHECK STALENESS ──
    if (action === "check_staleness") {
      const staleThresholdHours = 24;
      const cutoff = new Date(Date.now() - staleThresholdHours * 60 * 60 * 1000).toISOString();

      // Get all active dispensaries
      const { data: dispensaries, error: dErr } = await supabase
        .from("dispensaries")
        .select("id, name, slug, city, updated_at")
        .eq("status", "active");

      if (dErr) throw dErr;

      // Get latest sync per dispensary
      const { data: syncs, error: sErr } = await supabase
        .from("menu_sync_logs")
        .select("dispensary_id, synced_at, sync_status")
        .order("synced_at", { ascending: false });

      if (sErr) throw sErr;

      // Build latest sync map
      const latestSync = new Map<string, { synced_at: string; sync_status: string }>();
      for (const s of syncs || []) {
        if (!latestSync.has(s.dispensary_id)) {
          latestSync.set(s.dispensary_id, { synced_at: s.synced_at, sync_status: s.sync_status });
        }
      }

      const stale: Array<{ id: string; name: string; slug: string; city: string; last_synced: string | null; hours_stale: number | null }> = [];
      const fresh: Array<{ id: string; name: string; last_synced: string }> = [];

      for (const d of dispensaries || []) {
        const sync = latestSync.get(d.id);
        if (!sync || sync.synced_at < cutoff) {
          const hoursSince = sync
            ? Math.round((Date.now() - new Date(sync.synced_at).getTime()) / (1000 * 60 * 60))
            : null;
          stale.push({ id: d.id, name: d.name, slug: d.slug, city: d.city, last_synced: sync?.synced_at || null, hours_stale: hoursSince });
        } else {
          fresh.push({ id: d.id, name: d.name, last_synced: sync.synced_at });
        }
      }

      console.log(`[Zeus Menu Sync] ${stale.length} stale, ${fresh.length} fresh out of ${dispensaries?.length || 0} dispensaries`);

      return new Response(
        JSON.stringify({
          success: true,
          total: dispensaries?.length || 0,
          stale_count: stale.length,
          fresh_count: fresh.length,
          stale,
          fresh,
          checked_at: new Date().toISOString(),
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── LOG SYNC ──
    if (action === "log_sync") {
      if (!dispensary_id) {
        return new Response(
          JSON.stringify({ success: false, error: "dispensary_id is required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { data, error } = await supabase
        .from("menu_sync_logs")
        .insert({
          dispensary_id,
          source_type: source_type || "manual",
          sync_status: errors && errors.length > 0 ? "error" : "success",
          records_processed: records_processed || 0,
          errors_json: errors || [],
        })
        .select()
        .single();

      if (error) throw error;

      // Update dispensary updated_at timestamp
      await supabase
        .from("dispensaries")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", dispensary_id);

      console.log(`[Zeus Menu Sync] Logged sync for dispensary ${dispensary_id}: ${data.sync_status}`);

      return new Response(
        JSON.stringify({ success: true, sync_log: data }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── GET STATUS ──
    if (action === "get_status") {
      const { data, error } = await supabase
        .from("menu_sync_logs")
        .select("*, dispensaries(name, slug)")
        .order("synced_at", { ascending: false })
        .limit(50);

      if (error) throw error;

      return new Response(
        JSON.stringify({ success: true, logs: data }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: false, error: "Unknown action. Use: check_staleness, log_sync, get_status" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("[Zeus Menu Sync] Error:", e);
    return new Response(
      JSON.stringify({ success: false, error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
