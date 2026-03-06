import { createClient } from "https://esm.sh/@supabase/supabase-js@2.98.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

/**
 * Menu Sync Edge Function
 * 
 * Supports multiple POS connectors. Currently implemented:
 * - Dutchie POS API (https://api.pos.dutchie.com)
 * - Future: Flowhub, Treez, Cova
 * 
 * Actions:
 * - "sync": Pull products from POS and upsert into products table
 * - "check_staleness": (existing) Scan for stale menu data
 * - "log_sync": (existing) Log a sync result
 * - "get_status": (existing) Return sync status
 * - "test_connection": Verify POS API key works
 */

// ─── Dutchie API helpers ───

interface DutchieProduct {
  productId: string;
  name: string;
  brandName?: string;
  category?: string;
  subCategory?: string;
  strainType?: string;
  thcContent?: number;
  cbdContent?: number;
  weight?: string;
  price?: number;
  salePrice?: number;
  quantity?: number;
  description?: string;
  imageUrl?: string;
}

async function fetchDutchieProducts(apiKey: string, endpoint?: string): Promise<DutchieProduct[]> {
  const baseUrl = endpoint || "https://api.pos.dutchie.com";
  const encoded = btoa(`${apiKey}:`);

  const response = await fetch(`${baseUrl}/products`, {
    headers: {
      "Authorization": `Basic ${encoded}`,
      "Accept": "application/json",
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Dutchie API error [${response.status}]: ${body}`);
  }

  const data = await response.json();
  
  // Dutchie returns products in various formats depending on version
  // Handle both array and paginated responses
  const rawProducts = Array.isArray(data) ? data : (data.products || data.data || []);

  return rawProducts.map((p: any) => ({
    productId: p.productId || p.id || p._id || "",
    name: p.name || p.productName || "",
    brandName: p.brandName || p.brand || null,
    category: p.category || p.productCategory || null,
    subCategory: p.subCategory || p.subcategory || null,
    strainType: p.strainType || p.strain_type || null,
    thcContent: parseFloat(p.thcContent || p.thc || "0") || null,
    cbdContent: parseFloat(p.cbdContent || p.cbd || "0") || null,
    weight: p.weight || p.size || null,
    price: parseFloat(p.price || p.retailPrice || "0") || 0,
    salePrice: parseFloat(p.salePrice || p.discountPrice || "0") || null,
    quantity: parseInt(p.quantity || p.inventory || "0", 10) || 0,
    description: p.description || null,
    imageUrl: p.imageUrl || p.image || null,
  }));
}

async function testDutchieConnection(apiKey: string, endpoint?: string): Promise<{ success: boolean; location?: string; error?: string }> {
  const baseUrl = endpoint || "https://api.pos.dutchie.com";
  const encoded = btoa(`${apiKey}:`);

  try {
    const response = await fetch(`${baseUrl}/whoami`, {
      headers: {
        "Authorization": `Basic ${encoded}`,
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      return { success: false, error: `HTTP ${response.status}` };
    }

    const data = await response.json();
    return { success: true, location: data.locationName || data.name || "Connected" };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Unknown error" };
  }
}

// ─── Category normalization ───

async function normalizeCategory(supabase: any, raw: string): Promise<string> {
  if (!raw) return "Flower";
  const { data } = await supabase
    .from("category_mapping_rules")
    .select("canonical_category")
    .ilike("source_value", raw.trim())
    .limit(1)
    .single();
  return data?.canonical_category || raw;
}

// ─── Slug helper ───
function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const body = await req.json();
    const { action, dispensary_id, connector_type } = body;

    // ── TEST CONNECTION ──
    if (action === "test_connection") {
      if (!dispensary_id) {
        return new Response(JSON.stringify({ success: false, error: "dispensary_id required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      // Get connector config
      const { data: connector, error: cErr } = await supabase
        .from("pos_connectors")
        .select("*")
        .eq("dispensary_id", dispensary_id)
        .eq("connector_type", connector_type || "dutchie")
        .single();

      if (cErr || !connector) {
        return new Response(JSON.stringify({ success: false, error: "Connector not found" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      let result: { success: boolean; location?: string; error?: string };

      switch (connector.connector_type) {
        case "dutchie":
          result = await testDutchieConnection(connector.api_key_encrypted, connector.api_endpoint);
          break;
        default:
          result = { success: false, error: `Unsupported connector: ${connector.connector_type}` };
      }

      // Update connector status
      await supabase
        .from("pos_connectors")
        .update({
          last_sync_status: result.success ? "connected" : "error",
          updated_at: new Date().toISOString(),
        })
        .eq("id", connector.id);

      return new Response(JSON.stringify(result),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ── SYNC ──
    if (action === "sync") {
      if (!dispensary_id) {
        return new Response(JSON.stringify({ success: false, error: "dispensary_id required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const type = connector_type || "dutchie";

      // Get connector config
      const { data: connector, error: cErr } = await supabase
        .from("pos_connectors")
        .select("*")
        .eq("dispensary_id", dispensary_id)
        .eq("connector_type", type)
        .eq("is_active", true)
        .single();

      if (cErr || !connector) {
        return new Response(JSON.stringify({ success: false, error: "No active connector found" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      let products: DutchieProduct[] = [];
      const errors: string[] = [];

      // Fetch from POS
      try {
        switch (type) {
          case "dutchie":
            products = await fetchDutchieProducts(connector.api_key_encrypted, connector.api_endpoint);
            break;
          default:
            throw new Error(`Unsupported connector type: ${type}`);
        }
      } catch (e) {
        errors.push(e instanceof Error ? e.message : "Fetch failed");
      }

      if (errors.length > 0 && products.length === 0) {
        // Total failure
        await supabase.from("menu_sync_logs").insert({
          dispensary_id,
          source_type: type,
          sync_status: "error",
          records_processed: 0,
          errors_json: errors,
        });

        await supabase
          .from("pos_connectors")
          .update({ last_sync_at: new Date().toISOString(), last_sync_status: "error", updated_at: new Date().toISOString() })
          .eq("id", connector.id);

        return new Response(JSON.stringify({ success: false, errors }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      // Upsert products
      let upserted = 0;
      const upsertErrors: string[] = [];

      for (const p of products) {
        if (!p.name || !p.productId) continue;

        const category = await normalizeCategory(supabase, p.category || "");
        const slug = slugify(`${p.name}-${p.weight || ""}-${dispensary_id.slice(0, 8)}`);

        const row = {
          dispensary_id,
          external_source_id: p.productId,
          name: p.name,
          normalized_name: p.name.toLowerCase().trim(),
          category,
          subcategory: p.subCategory || null,
          brand: p.brandName || null,
          strain_type: p.strainType || null,
          thc_percentage: p.thcContent,
          cbd_percentage: p.cbdContent,
          weight: p.weight || null,
          price: p.price,
          sale_price: p.salePrice && p.salePrice > 0 ? p.salePrice : null,
          stock_quantity: p.quantity,
          in_stock: (p.quantity ?? 0) > 0,
          image_url: p.imageUrl || null,
          description: p.description || null,
          slug,
          source_type: type,
          last_synced_at: new Date().toISOString(),
          approval_status: "approved",
        };

        // Upsert by external_source_id + dispensary_id
        const { error: uErr } = await supabase
          .from("products")
          .upsert(row, { onConflict: "dispensary_id,external_source_id", ignoreDuplicates: false })
          .select("id")
          .single();

        if (uErr) {
          // Fallback: try insert without upsert constraint (if no unique index exists yet)
          const { error: insertErr } = await supabase
            .from("products")
            .insert(row);
          
          if (insertErr) {
            upsertErrors.push(`${p.name}: ${insertErr.message}`);
          } else {
            upserted++;
          }
        } else {
          upserted++;
        }

        // Capture price snapshot
        if (p.price > 0) {
          await supabase.from("price_snapshots").insert({
            product_id: (await supabase.from("products").select("id").eq("external_source_id", p.productId).eq("dispensary_id", dispensary_id).single()).data?.id,
            dispensary_id,
            price: p.price,
            sale_price: p.salePrice && p.salePrice > 0 ? p.salePrice : null,
          }).then(() => {});
        }
      }

      // Log sync
      const syncStatus = upsertErrors.length === 0 ? "success" : (upserted > 0 ? "partial" : "error");
      await supabase.from("menu_sync_logs").insert({
        dispensary_id,
        source_type: type,
        sync_status: syncStatus,
        records_processed: upserted,
        errors_json: upsertErrors.length > 0 ? upsertErrors : null,
      });

      // Update connector
      await supabase
        .from("pos_connectors")
        .update({ last_sync_at: new Date().toISOString(), last_sync_status: syncStatus, updated_at: new Date().toISOString() })
        .eq("id", connector.id);

      // Update dispensary timestamp
      await supabase
        .from("dispensaries")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", dispensary_id);

      console.log(`[Menu Sync] ${type} sync for ${dispensary_id}: ${upserted} products, ${upsertErrors.length} errors`);

      return new Response(
        JSON.stringify({
          success: true,
          connector_type: type,
          products_synced: upserted,
          products_total: products.length,
          errors: upsertErrors,
          synced_at: new Date().toISOString(),
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── CHECK STALENESS (existing) ──
    if (action === "check_staleness") {
      const staleThresholdHours = 24;
      const cutoff = new Date(Date.now() - staleThresholdHours * 60 * 60 * 1000).toISOString();

      const { data: dispensaries, error: dErr } = await supabase
        .from("dispensaries")
        .select("id, name, slug, city, updated_at")
        .eq("status", "active");
      if (dErr) throw dErr;

      const { data: syncs, error: sErr } = await supabase
        .from("menu_sync_logs")
        .select("dispensary_id, synced_at, sync_status")
        .order("synced_at", { ascending: false });
      if (sErr) throw sErr;

      const latestSync = new Map<string, { synced_at: string; sync_status: string }>();
      for (const s of syncs || []) {
        if (!latestSync.has(s.dispensary_id)) {
          latestSync.set(s.dispensary_id, { synced_at: s.synced_at, sync_status: s.sync_status });
        }
      }

      const stale: any[] = [];
      const fresh: any[] = [];

      for (const d of dispensaries || []) {
        const sync = latestSync.get(d.id);
        if (!sync || sync.synced_at < cutoff) {
          stale.push({ id: d.id, name: d.name, slug: d.slug, city: d.city, last_synced: sync?.synced_at || null });
        } else {
          fresh.push({ id: d.id, name: d.name, last_synced: sync.synced_at });
        }
      }

      return new Response(
        JSON.stringify({ success: true, total: dispensaries?.length || 0, stale_count: stale.length, fresh_count: fresh.length, stale, fresh }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── LOG SYNC (existing) ──
    if (action === "log_sync") {
      if (!dispensary_id) {
        return new Response(JSON.stringify({ success: false, error: "dispensary_id required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const { data, error } = await supabase
        .from("menu_sync_logs")
        .insert({
          dispensary_id,
          source_type: body.source_type || "manual",
          sync_status: body.errors?.length > 0 ? "error" : "success",
          records_processed: body.records_processed || 0,
          errors_json: body.errors || [],
        })
        .select()
        .single();
      if (error) throw error;

      await supabase.from("dispensaries").update({ updated_at: new Date().toISOString() }).eq("id", dispensary_id);

      return new Response(JSON.stringify({ success: true, sync_log: data }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ── GET STATUS (existing) ──
    if (action === "get_status") {
      const { data, error } = await supabase
        .from("menu_sync_logs")
        .select("*, dispensaries(name, slug)")
        .order("synced_at", { ascending: false })
        .limit(50);
      if (error) throw error;

      return new Response(JSON.stringify({ success: true, logs: data }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ── PUBLIC PREFILL ──
    // Import products for an unclaimed/new dispensary from a provided payload
    // Products are created with approval_status='pending_review' and source_type='public_prefill'
    if (action === "public_prefill") {
      if (!dispensary_id) {
        return new Response(JSON.stringify({ success: false, error: "dispensary_id required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const items: Array<{
        name: string;
        category?: string;
        brand?: string;
        strain_type?: string;
        thc_percentage?: number;
        cbd_percentage?: number;
        weight?: string;
        price: number;
        sale_price?: number;
        description?: string;
        image_url?: string;
        external_source_id?: string;
      }> = body.products || [];

      if (items.length === 0) {
        return new Response(JSON.stringify({ success: false, error: "No products provided" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      let inserted = 0;
      const prefillErrors: string[] = [];
      const now = new Date().toISOString();

      for (const item of items) {
        if (!item.name || !item.price) {
          prefillErrors.push(`Skipped: missing name or price`);
          continue;
        }

        const category = await normalizeCategory(supabase, item.category || "");
        const slug = slugify(`${item.name}-${item.weight || ""}-${dispensary_id.slice(0, 8)}`);

        const row = {
          dispensary_id,
          external_source_id: item.external_source_id || `prefill-${slugify(item.name)}-${Date.now()}`,
          name: item.name,
          normalized_name: item.name.toLowerCase().trim(),
          category,
          brand: item.brand || null,
          strain_type: item.strain_type || null,
          thc_percentage: item.thc_percentage || null,
          cbd_percentage: item.cbd_percentage || null,
          weight: item.weight || null,
          price: item.price,
          sale_price: item.sale_price && item.sale_price > 0 ? item.sale_price : null,
          stock_quantity: 0,
          in_stock: true,
          image_url: item.image_url || null,
          description: item.description || null,
          slug,
          source_type: "public_prefill",
          approval_status: "pending_review",
          last_synced_at: now,
        };

        const { error: iErr } = await supabase.from("products").insert(row);
        if (iErr) {
          prefillErrors.push(`${item.name}: ${iErr.message}`);
        } else {
          inserted++;
        }
      }

      // Log the prefill
      await supabase.from("menu_sync_logs").insert({
        dispensary_id,
        source_type: "public_prefill",
        sync_status: prefillErrors.length === 0 ? "success" : (inserted > 0 ? "partial" : "error"),
        records_processed: inserted,
        errors_json: prefillErrors.length > 0 ? prefillErrors : null,
      });

      console.log(`[Menu Sync] Public prefill for ${dispensary_id}: ${inserted} products, ${prefillErrors.length} errors`);

      return new Response(
        JSON.stringify({
          success: true,
          products_inserted: inserted,
          products_total: items.length,
          errors: prefillErrors,
          approval_status: "pending_review",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── APPROVE / REJECT PREFILLED PRODUCTS ──
    if (action === "approve_products" || action === "reject_products") {
      const productIds: string[] = body.product_ids || [];
      if (productIds.length === 0) {
        return new Response(JSON.stringify({ success: false, error: "product_ids required" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const newStatus = action === "approve_products" ? "approved" : "rejected";

      const { error, count } = await supabase
        .from("products")
        .update({ approval_status: newStatus, updated_at: new Date().toISOString() })
        .in("id", productIds);

      if (error) throw error;

      return new Response(
        JSON.stringify({ success: true, updated: count || productIds.length, new_status: newStatus }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: false, error: "Unknown action. Use: sync, test_connection, public_prefill, approve_products, reject_products, check_staleness, log_sync, get_status" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("[Menu Sync] Error:", e);
    return new Response(
      JSON.stringify({ success: false, error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
