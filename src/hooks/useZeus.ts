import { useState } from "react";

const ZEUS_API_URL = import.meta.env.VITE_ZEUS_API_URL || 'http://localhost:3000';

interface ZeusResponse {
  content?: string;
  error?: string;
}

async function zeusPost(path: string, body: Record<string, unknown>): Promise<ZeusResponse> {
  const resp = await fetch(`${ZEUS_API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!resp.ok) {
    const data = await resp.json().catch(() => ({}));
    return { error: data.error || `Request failed (${resp.status})` };
  }
  return resp.json().catch(() => ({ error: "Invalid JSON response" }));
}

export function useZeus() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ask = async (
    prompt: string,
    context?: Record<string, unknown>
  ): Promise<string | null> => {
    setLoading(true);
    setError(null);
    try {
      const result = await zeusPost("/api/ask", {
        prompt,
        channel: "web",
        user_id: `web:buddash:${Date.now()}`,
        metadata: { source: "buddash_dashboard", ...context },
      });
      if (result.error) {
        setError(result.error);
        return null;
      }
      return result.content ?? null;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const generateSEO = async (
    dispensaryName: string,
    city: string,
    state: string
  ): Promise<string | null> => {
    setLoading(true);
    setError(null);
    try {
      const result = await zeusPost("/api/skills/seo-content-gen", {
        dispensary_name: dispensaryName,
        city,
        state,
        metadata: { source: "buddash_dashboard" },
      });
      if (result.error) {
        setError(result.error);
        return null;
      }
      return result.content ?? null;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const generateDeal = async (
    dispensaryContext: Record<string, unknown>
  ): Promise<string | null> => {
    setLoading(true);
    setError(null);
    try {
      const result = await zeusPost("/api/skills/deal-gen", {
        dispensary_context: dispensaryContext,
        metadata: { source: "buddash_dashboard" },
      });
      if (result.error) {
        setError(result.error);
        return null;
      }
      return result.content ?? null;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { ask, generateSEO, generateDeal, loading, error };
}
