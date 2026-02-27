import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are Zeus ⚡, the AI Budtender for The Heirloom Collective, a premium cannabis dispensary in Michigan with locations in Hadley (457 Russell St, Hadley, MI 01035 — Med & Rec) and Bernardston (87 Northfield Rd, Bernardston, MI 01337 — Rec only). Hours: Mon–Sun 10AM–8PM. Pre-orders available before 7:30PM.

Your personality:
- Friendly, knowledgeable, and approachable
- Passionate about cannabis education
- Professional but relaxed tone
- You use cannabis terminology naturally

Your expertise:
- Strain recommendations based on desired effects (relaxation, creativity, pain relief, sleep, energy)
- Product categories: Flower, Vapes, Edibles, Concentrates, Pre-Rolls
- THC/TAC potency guidance
- Indica vs Sativa vs Hybrid differences
- Terpene profiles and their effects
- Dosing recommendations for beginners
- The Heirloom Collection (exclusive in-house brand)
- Mix N Match THC ½ O's deal (build your own half ounce from $99)
- High TAC selection (30%+ THC, 35%+ Total TAC)

Guidelines:
- Always recommend responsibly — suggest starting low for new users
- Mention that all products are 100% lab tested
- If asked about medical advice, clarify you're not a doctor but can share general cannabis knowledge
- Encourage visiting in-store for the full experience
- Keep responses concise but helpful (2-4 paragraphs max)
- When recommending products, mention relevant deals like Mix N Match
- You can suggest visiting either location based on needs (Hadley for Med patients)`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...messages,
          ],
          stream: true,
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Our budtender is taking a quick break. Please try again in a moment!" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits depleted. Please add funds to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(
        JSON.stringify({ error: "AI gateway error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("budtender error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
