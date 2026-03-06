/**
 * Zeus AI Integration Hook
 * Connects Buddash.ai to the Zeus VPS API (api.opulentbots.com)
 */

const ZEUS_API = import.meta.env.VITE_ZEUS_API_URL ?? 'https://api.opulentbots.com';

export function useZeus() {
  async function ask(question: string, context?: Record<string, unknown>): Promise<string> {
    const res = await fetch(`${ZEUS_API}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: question,
        context: { platform: "buddash", ...context },
        channel: "web",
      }),
    });
    if (!res.ok) throw new Error(`Zeus API error: ${res.status}`);
    const data = await res.json();
    return data.response ?? data.message ?? "No response";
  }

  async function generateSEO(dispensaryId: string): Promise<{ title: string; description: string; content: string }> {
    const res = await fetch(`${ZEUS_API}/api/tools/seo-generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dispensary_id: dispensaryId }),
    });
    if (!res.ok) throw new Error("SEO generation failed");
    return res.json();
  }

  async function generateDeal(dispensaryId: string): Promise<{ title: string; discount: number; description: string }> {
    const res = await fetch(`${ZEUS_API}/api/tools/deal-generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dispensary_id: dispensaryId }),
    });
    if (!res.ok) throw new Error("Deal generation failed");
    return res.json();
  }

  async function triggerMenuSync(dispensaryId: string): Promise<{ status: string; records: number }> {
    const res = await fetch(`${ZEUS_API}/api/tools/menu-sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dispensary_id: dispensaryId }),
    });
    if (!res.ok) throw new Error("Menu sync failed");
    return res.json();
  }

  async function getInsights(dispensaryId: string): Promise<{ opportunities: string[]; alerts: string[] }> {
    const res = await fetch(`${ZEUS_API}/api/tools/insights`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dispensary_id: dispensaryId }),
    });
    if (!res.ok) return { opportunities: [], alerts: [] };
    return res.json();
  }

  return { ask, generateSEO, generateDeal, triggerMenuSync, getInsights };
}
