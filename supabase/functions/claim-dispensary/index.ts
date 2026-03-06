import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Not authenticated" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // User client to get the authenticated user
    const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Invalid session" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Admin client for writes
    const admin = createClient(supabaseUrl, serviceKey);

    const body = await req.json();
    const { dispensary_id, full_name, business_email, phone, license_number, notes } = body;

    if (!dispensary_id) {
      return new Response(JSON.stringify({ error: "dispensary_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check if dispensary exists and is not already claimed
    const { data: dispensary, error: dErr } = await admin
      .from("dispensaries")
      .select("id, name, claimed")
      .eq("id", dispensary_id)
      .single();

    if (dErr || !dispensary) {
      return new Response(JSON.stringify({ error: "Dispensary not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (dispensary.claimed) {
      return new Response(JSON.stringify({ error: "This dispensary has already been claimed" }), {
        status: 409,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check if user already has a merchant account for this dispensary
    const { data: existing } = await admin
      .from("merchant_accounts")
      .select("id")
      .eq("owner_user_id", user.id)
      .eq("dispensary_id", dispensary_id)
      .maybeSingle();

    if (existing) {
      return new Response(JSON.stringify({ error: "You already have access to this dispensary" }), {
        status: 409,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create merchant_account linking user to dispensary
    const { error: maErr } = await admin.from("merchant_accounts").insert({
      owner_user_id: user.id,
      dispensary_id: dispensary_id,
      permissions_json: {
        full_name,
        business_email,
        phone: phone || null,
        license_number: license_number || null,
        notes: notes || null,
        claimed_at: new Date().toISOString(),
      },
    });

    if (maErr) {
      console.error("merchant_accounts insert error:", maErr);
      return new Response(JSON.stringify({ error: "Failed to create merchant account" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Mark dispensary as claimed
    const { error: updateErr } = await admin
      .from("dispensaries")
      .update({ claimed: true })
      .eq("id", dispensary_id);

    if (updateErr) {
      console.error("dispensary update error:", updateErr);
    }

    // Assign merchant role if not already assigned
    const { data: existingRole } = await admin
      .from("user_roles")
      .select("id")
      .eq("user_id", user.id)
      .eq("role", "merchant")
      .maybeSingle();

    if (!existingRole) {
      await admin.from("user_roles").insert({
        user_id: user.id,
        role: "merchant",
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        dispensary_name: dispensary.name,
        message: "Dispensary claimed successfully",
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("claim-dispensary error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
