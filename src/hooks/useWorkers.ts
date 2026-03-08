import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export interface WorkerProfile {
  name: string;
  email?: string;
  phone?: string;
  bio?: string;
  worker_types: string[];
  availability_json?: Record<string, unknown>;
  certifications?: string[];
}

export function useMyWorkerProfile() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my-worker", user?.id],
    queryFn: async () => {
      const { data } = await (supabase as any)
        .from("workers")
        .select("*")
        .eq("user_id", user!.id)
        .single();
      return data;
    },
    enabled: !!user,
  });
}

export function useCreateWorkerProfile() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: WorkerProfile) => {
      const { data, error } = await (supabase as any)
        .from("workers")
        .insert({ ...profile, user_id: user!.id, status: "active", rating: 0 })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["my-worker"] }),
  });
}

export function useUpdateWorkerProfile() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (updates: Partial<WorkerProfile>) => {
      const { error } = await (supabase as any)
        .from("workers")
        .update(updates)
        .eq("user_id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["my-worker"] }),
  });
}

export function useWorkers() {
  return useQuery({
    queryKey: ["all-workers"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("workers")
        .select("*")
        .eq("status", "active")
        .order("rating", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });
}
