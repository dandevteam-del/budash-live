import { createClient } from "https://esm.sh/@supabase/supabase-js@2.98.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

/**
 * Zeus SEO Page Generator
 * 
 * Actions:
 * - "generate_city_pages": Build/refresh SEO payloads for city listing pages
 * - "generate_category_pages": Build city+category page payloads
 * - "generate_dispensary_pages": Build dispensary profile SEO payloads
 * - "get_coverage": Report on SEO page coverage and gaps
 * 
 * Stores results in seo_pages table for client-side rendering.
 */

const CITIES = ["New Buffalo", "Three Oaks", "Buchanan", "Niles", "Dowagiac"];
const CATEGORIES = ["Flower", "Vapes", "Edibles", "Concentrates", "Pre-Rolls", "Topicals", "Tinctures"];

function slugify(text: string): string {
  return text.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const { action } = await req.json();

    // ── GENERATE CITY PAGES ──
    if (action === "generate_city_pages") {
      const results: Array<{ city: string; slug: string; status: string }> = [];

      for (const city of CITIES) {
        const citySlug = slugify(city);

        // Count dispensaries in this city
        const { count } = await supabase
          .from("dispensaries")
          .select("id", { count: "exact", head: true })
          .eq("status", "active")
          .ilike("city", city);

        const dispensaryCount = count || 0;

        // Count products via dispensaries in this city
        const { data: cityDisps } = await supabase
          .from("dispensaries")
          .select("id")
          .eq("status", "active")
          .ilike("city", city);

        const dispIds = cityDisps?.map((d) => d.id) || [];
        let productCount = 0;
        if (dispIds.length > 0) {
          const { count: pCount } = await supabase
            .from("products")
            .select("id", { count: "exact", head: true })
            .eq("in_stock", true)
            .in("dispensary_id", dispIds);
          productCount = pCount || 0;
        }

        const pagePayload = {
          city,
          state: "MI",
          dispensary_count: dispensaryCount,
          product_count: productCount,
          categories: CATEGORIES,
          nearby_cities: CITIES.filter((c) => c !== city),
          faq: [
            { q: `How many dispensaries are in ${city}?`, a: `There are currently ${dispensaryCount} licensed cannabis dispensaries in ${city}, Michigan.` },
            { q: `Do I need a medical card to buy cannabis in ${city}?`, a: `No. Michigan allows recreational cannabis sales to adults 21+. Some dispensaries also serve medical patients.` },
            { q: `What are the cheapest dispensaries in ${city}?`, a: `Compare prices across all ${dispensaryCount} dispensaries using our price comparison tool.` },
          ],
        };

        const slug = `dispensaries/${citySlug}`;
        const { error } = await supabase
          .from("seo_pages")
          .upsert(
            {
              page_type: "city",
              slug,
              city,
              state: "MI",
              target_keyword: `dispensary ${city.toLowerCase()} mi`,
              title: `Best Dispensaries in ${city}, MI | BudDash`,
              meta_description: `Find the best cannabis dispensaries in ${city}, Michigan. Compare prices, menus, deals, and reviews. ${dispensaryCount} dispensaries listed.`,
              schema_json: {
                "@context": "https://schema.org",
                "@type": "ItemList",
                name: `Dispensaries in ${city}`,
                numberOfItems: dispensaryCount,
              },
              page_payload_json: pagePayload,
              canonical_url: `/${slug}`,
              index_status: dispensaryCount > 0 ? "published" : "draft",
              last_generated_at: new Date().toISOString(),
            },
            { onConflict: "slug" }
          );

        results.push({ city, slug, status: error ? `error: ${error.message}` : "ok" });
      }

      console.log(`[Zeus SEO] Generated ${results.length} city pages`);

      return new Response(
        JSON.stringify({ success: true, pages_generated: results.length, results }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── GENERATE CATEGORY+CITY PAGES ──
    if (action === "generate_category_pages") {
      const results: Array<{ slug: string; status: string }> = [];

      for (const city of CITIES) {
        const citySlug = slugify(city);

        // Get dispensary ids for this city
        const { data: cityDisps } = await supabase
          .from("dispensaries")
          .select("id")
          .eq("status", "active")
          .ilike("city", city);

        const dispIds = cityDisps?.map((d) => d.id) || [];

        for (const category of CATEGORIES) {
          const catSlug = slugify(category);
          let productCount = 0;

          if (dispIds.length > 0) {
            const { count } = await supabase
              .from("products")
              .select("id", { count: "exact", head: true })
              .eq("in_stock", true)
              .ilike("category", category)
              .in("dispensary_id", dispIds);
            productCount = count || 0;
          }

          const slug = `category/${catSlug}/${citySlug}`;
          const { error } = await supabase
            .from("seo_pages")
            .upsert(
              {
                page_type: "category_city",
                slug,
                city,
                state: "MI",
                target_keyword: `${category.toLowerCase()} ${city.toLowerCase()} mi`,
                title: `Best ${category} in ${city}, MI | Compare Prices | BudDash`,
                meta_description: `Find the best ${category.toLowerCase()} in ${city}, Michigan. Compare ${productCount} products across ${dispIds.length} dispensaries.`,
                schema_json: {
                  "@context": "https://schema.org",
                  "@type": "ItemList",
                  name: `${category} in ${city}`,
                  numberOfItems: productCount,
                },
                page_payload_json: {
                  city,
                  category,
                  product_count: productCount,
                  dispensary_count: dispIds.length,
                },
                canonical_url: `/${slug}`,
                index_status: productCount > 0 ? "published" : "draft",
                last_generated_at: new Date().toISOString(),
              },
              { onConflict: "slug" }
            );

          results.push({ slug, status: error ? `error: ${error.message}` : "ok" });
        }
      }

      console.log(`[Zeus SEO] Generated ${results.length} category+city pages`);

      return new Response(
        JSON.stringify({ success: true, pages_generated: results.length, results }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── GENERATE DISPENSARY PAGES ──
    if (action === "generate_dispensary_pages") {
      const { data: dispensaries, error: dErr } = await supabase
        .from("dispensaries")
        .select("*")
        .eq("status", "active");

      if (dErr) throw dErr;

      const results: Array<{ slug: string; status: string }> = [];

      for (const d of dispensaries || []) {
        const { count: productCount } = await supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .eq("dispensary_id", d.id)
          .eq("in_stock", true);

        const slug = `dispensary/${d.slug}`;
        const { error } = await supabase
          .from("seo_pages")
          .upsert(
            {
              page_type: "dispensary",
              slug,
              city: d.city,
              state: d.state,
              target_keyword: `${d.name.toLowerCase()} ${d.city.toLowerCase()} dispensary`,
              title: `${d.name} | Cannabis Dispensary in ${d.city}, ${d.state}`,
              meta_description: d.short_description || `Visit ${d.name} in ${d.city}, ${d.state}. Browse menu, deals, and reviews.`,
              schema_json: {
                "@context": "https://schema.org",
                "@type": "LocalBusiness",
                name: d.name,
                address: {
                  "@type": "PostalAddress",
                  streetAddress: d.address_1,
                  addressLocality: d.city,
                  addressRegion: d.state,
                  postalCode: d.postal_code,
                },
                ...(d.phone ? { telephone: d.phone } : {}),
                ...(d.website ? { url: d.website } : {}),
                ...(d.rating ? { aggregateRating: { "@type": "AggregateRating", ratingValue: d.rating, reviewCount: d.review_count } } : {}),
              },
              page_payload_json: {
                dispensary_id: d.id,
                product_count: productCount || 0,
                has_delivery: d.delivery_available,
                has_pickup: d.pickup_available,
                has_medical: d.medical_available,
                has_recreational: d.recreational_available,
              },
              canonical_url: `/${slug}`,
              index_status: "published",
              last_generated_at: new Date().toISOString(),
            },
            { onConflict: "slug" }
          );

        results.push({ slug, status: error ? `error: ${error.message}` : "ok" });
      }

      console.log(`[Zeus SEO] Generated ${results.length} dispensary pages`);

      return new Response(
        JSON.stringify({ success: true, pages_generated: results.length, results }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── GET COVERAGE ──
    if (action === "get_coverage") {
      const { data: pages, error } = await supabase
        .from("seo_pages")
        .select("page_type, slug, index_status, last_generated_at")
        .order("page_type");

      if (error) throw error;

      const byType = new Map<string, { published: number; draft: number; total: number }>();
      for (const p of pages || []) {
        if (!byType.has(p.page_type)) byType.set(p.page_type, { published: 0, draft: 0, total: 0 });
        const t = byType.get(p.page_type)!;
        t.total++;
        if (p.index_status === "published") t.published++;
        else t.draft++;
      }

      // Identify gaps
      const expectedCityPages = CITIES.length;
      const expectedCatPages = CITIES.length * CATEGORIES.length;
      const { count: dispensaryCount } = await supabase
        .from("dispensaries")
        .select("id", { count: "exact", head: true })
        .eq("status", "active");

      const coverage = {
        city: byType.get("city") || { published: 0, draft: 0, total: 0 },
        category_city: byType.get("category_city") || { published: 0, draft: 0, total: 0 },
        dispensary: byType.get("dispensary") || { published: 0, draft: 0, total: 0 },
      };

      const gaps = {
        city_pages_missing: expectedCityPages - (coverage.city.total),
        category_pages_missing: expectedCatPages - (coverage.category_city.total),
        dispensary_pages_missing: (dispensaryCount || 0) - (coverage.dispensary.total),
      };

      return new Response(
        JSON.stringify({ success: true, coverage, gaps, total_pages: pages?.length || 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: false, error: "Unknown action. Use: generate_city_pages, generate_category_pages, generate_dispensary_pages, get_coverage" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("[Zeus SEO] Error:", e);
    return new Response(
      JSON.stringify({ success: false, error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
