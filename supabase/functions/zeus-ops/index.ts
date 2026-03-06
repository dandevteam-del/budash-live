import { createClient } from "https://esm.sh/@supabase/supabase-js@2.98.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

/**
 * Zeus Ops — Merchant Scoring, Prospect Pipeline & QA
 * 
 * Actions:
 * - "score_listings": Calculate completeness score for all dispensary listings
 * - "get_scores": Return all scores sorted by completeness
 * - "pipeline_status": Get onboarding pipeline summary
 * - "advance_pipeline": Move a prospect to the next pipeline stage
 * - "qa_audit": Run quality checks across all dispensary data
 */

function scoreListing(d: Record<string, unknown>): { score: number; missing: string[]; suggestions: string[] } {
  const checks: Array<{ field: string; label: string; weight: number }> = [
    { field: "name", label: "Business name", weight: 5 },
    { field: "slug", label: "URL slug", weight: 5 },
    { field: "description", label: "Full description", weight: 10 },
    { field: "short_description", label: "Short description", weight: 8 },
    { field: "address_1", label: "Street address", weight: 10 },
    { field: "phone", label: "Phone number", weight: 8 },
    { field: "website", label: "Website URL", weight: 5 },
    { field: "email", label: "Email", weight: 5 },
    { field: "hours_json", label: "Business hours", weight: 10 },
    { field: "logo_url", label: "Logo image", weight: 8 },
    { field: "hero_image_url", label: "Hero image", weight: 5 },
    { field: "cover_image_url", label: "Cover image", weight: 3 },
    { field: "license_number", label: "License number", weight: 5 },
    { field: "seo_title", label: "SEO title", weight: 4 },
    { field: "seo_description", label: "SEO description", weight: 4 },
    { field: "latitude", label: "Geo coordinates", weight: 5 },
  ];

  let earned = 0;
  let total = 0;
  const missing: string[] = [];
  const suggestions: string[] = [];

  for (const check of checks) {
    total += check.weight;
    const val = d[check.field];
    const filled = val !== null && val !== undefined && val !== "" && val !== "{}" && val !== "[]";
    if (filled) {
      earned += check.weight;
    } else {
      missing.push(check.label);
    }
  }

  // Bonus checks
  if (d.rating && (d.rating as number) > 0) earned += 2; total += 2;
  if (d.review_count && (d.review_count as number) > 0) earned += 2; total += 2;

  const score = Math.round((earned / total) * 100);

  // Generate suggestions
  if (missing.includes("Full description")) suggestions.push("Add a detailed description to improve search visibility");
  if (missing.includes("Business hours")) suggestions.push("Add hours so customers know when you're open");
  if (missing.includes("Logo image")) suggestions.push("Upload a logo to build brand recognition");
  if (missing.includes("Geo coordinates")) suggestions.push("Add location coordinates for map discovery");
  if (missing.includes("SEO title")) suggestions.push("Add a custom SEO title for better search rankings");
  if (score < 50) suggestions.push("Your listing is incomplete — fill in missing fields to rank higher");

  return { score, missing, suggestions };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const { action, prospect_id, new_status, dispensary_id } = await req.json();

    // ── SCORE ALL LISTINGS ──
    if (action === "score_listings") {
      const { data: dispensaries, error } = await supabase
        .from("dispensaries")
        .select("*")
        .eq("status", "active");

      if (error) throw error;

      const scores = (dispensaries || []).map((d) => {
        const { score, missing, suggestions } = scoreListing(d as Record<string, unknown>);
        return {
          id: d.id,
          name: d.name,
          slug: d.slug,
          city: d.city,
          score,
          missing_count: missing.length,
          missing,
          suggestions,
          claimed: d.claimed,
          verification_status: d.verification_status,
        };
      });

      scores.sort((a, b) => a.score - b.score);

      const avgScore = scores.length > 0
        ? Math.round(scores.reduce((sum, s) => sum + s.score, 0) / scores.length)
        : 0;

      console.log(`[Zeus Ops] Scored ${scores.length} listings. Average: ${avgScore}%`);

      return new Response(
        JSON.stringify({
          success: true,
          total: scores.length,
          average_score: avgScore,
          needs_attention: scores.filter((s) => s.score < 60).length,
          scores,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── GET SCORES (lightweight) ──
    if (action === "get_scores") {
      const { data: dispensaries, error } = await supabase
        .from("dispensaries")
        .select("id, name, slug, city, claimed, verification_status")
        .eq("status", "active");

      if (error) throw error;

      return new Response(
        JSON.stringify({ success: true, dispensaries }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── PIPELINE STATUS ──
    if (action === "pipeline_status") {
      const { data: pipeline, error } = await supabase
        .from("onboarding_pipeline")
        .select("*")
        .order("updated_at", { ascending: false });

      if (error) throw error;

      const byStatus = new Map<string, number>();
      for (const p of pipeline || []) {
        byStatus.set(p.outreach_status, (byStatus.get(p.outreach_status) || 0) + 1);
      }

      return new Response(
        JSON.stringify({
          success: true,
          total: pipeline?.length || 0,
          by_status: Object.fromEntries(byStatus),
          prospects: pipeline,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── ADVANCE PIPELINE ──
    if (action === "advance_pipeline") {
      if (!prospect_id || !new_status) {
        return new Response(
          JSON.stringify({ success: false, error: "prospect_id and new_status required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const validStatuses = ["target", "contacted", "demo_scheduled", "onboarded", "claimed", "premium_trial", "active_paying"];
      if (!validStatuses.includes(new_status)) {
        return new Response(
          JSON.stringify({ success: false, error: `Invalid status. Valid: ${validStatuses.join(", ")}` }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { data, error } = await supabase
        .from("onboarding_pipeline")
        .update({
          outreach_status: new_status,
          updated_at: new Date().toISOString(),
        })
        .eq("id", prospect_id)
        .select()
        .single();

      if (error) throw error;

      console.log(`[Zeus Ops] Advanced prospect ${prospect_id} to ${new_status}`);

      return new Response(
        JSON.stringify({ success: true, prospect: data }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── QA AUDIT ──
    if (action === "qa_audit") {
      const issues: Array<{ type: string; severity: string; entity: string; detail: string }> = [];

      // Check dispensaries for data quality
      const { data: dispensaries } = await supabase
        .from("dispensaries")
        .select("id, name, slug, description, address_1, phone, hours_json, logo_url, rating, review_count")
        .eq("status", "active");

      for (const d of dispensaries || []) {
        if (!d.description || d.description.length < 20) {
          issues.push({ type: "thin_content", severity: "high", entity: d.name, detail: "Description missing or too short" });
        }
        if (!d.address_1) {
          issues.push({ type: "missing_field", severity: "high", entity: d.name, detail: "No street address" });
        }
        if (!d.phone) {
          issues.push({ type: "missing_field", severity: "medium", entity: d.name, detail: "No phone number" });
        }
        if (!d.logo_url) {
          issues.push({ type: "missing_image", severity: "medium", entity: d.name, detail: "No logo uploaded" });
        }
        const hours = d.hours_json as Record<string, unknown> | null;
        if (!hours || Object.keys(hours).length === 0) {
          issues.push({ type: "missing_field", severity: "high", entity: d.name, detail: "No business hours" });
        }
      }

      // Check for products without dispensary links
      const { count: orphanProducts } = await supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .is("dispensary_id", null);

      if (orphanProducts && orphanProducts > 0) {
        issues.push({ type: "orphan_data", severity: "high", entity: "Products", detail: `${orphanProducts} products not linked to any dispensary` });
      }

      // Check for stale SEO pages
      const staleDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const { count: staleSeoPages } = await supabase
        .from("seo_pages")
        .select("id", { count: "exact", head: true })
        .lt("last_generated_at", staleDate);

      if (staleSeoPages && staleSeoPages > 0) {
        issues.push({ type: "stale_content", severity: "low", entity: "SEO Pages", detail: `${staleSeoPages} SEO pages not regenerated in 7+ days` });
      }

      issues.sort((a, b) => {
        const severityOrder = { high: 0, medium: 1, low: 2 };
        return (severityOrder[a.severity as keyof typeof severityOrder] || 2) - (severityOrder[b.severity as keyof typeof severityOrder] || 2);
      });

      console.log(`[Zeus QA] Found ${issues.length} issues (${issues.filter((i) => i.severity === "high").length} high)`);

      return new Response(
        JSON.stringify({
          success: true,
          total_issues: issues.length,
          high: issues.filter((i) => i.severity === "high").length,
          medium: issues.filter((i) => i.severity === "medium").length,
          low: issues.filter((i) => i.severity === "low").length,
          issues,
          audited_at: new Date().toISOString(),
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: false, error: "Unknown action. Use: score_listings, get_scores, pipeline_status, advance_pipeline, qa_audit" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("[Zeus Ops] Error:", e);
    return new Response(
      JSON.stringify({ success: false, error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
