import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export function useAssignments(dispensaryId: string | undefined) {
  return useQuery({
    queryKey: ["assignments", dispensaryId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("assignments")
        .select("*, workers(name, email, phone, rating, worker_types), staffing_requests(worker_type, shift_date, description)")
        .eq("dispensary_id", dispensaryId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!dispensaryId,
  });
}

export function useMyAssignments(workerId: string | undefined) {
  return useQuery({
    queryKey: ["my-assignments", workerId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("assignments")
        .select("*, staffing_requests(worker_type, shift_date, description, budget_per_shift, dispensaries(name, city))")
        .eq("worker_id", workerId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!workerId,
  });
}

export function useApplyToShift() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      requestId,
      workerId,
      dispensaryId,
      shiftDate,
      payout,
    }: {
      requestId: string;
      workerId: string;
      dispensaryId?: string;
      shiftDate?: string;
      payout?: number;
    }) => {
      const { error } = await (supabase as any).from("assignments").insert({
        request_id: requestId,
        worker_id: workerId,
        dispensary_id: dispensaryId,
        status: "pending",
        shift_date: shiftDate,
        payout,
      });
      if (error) throw error;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["my-assignments", vars.workerId] });
      qc.invalidateQueries({ queryKey: ["open-staffing-requests"] });
    },
  });
}

export function useUpdateAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
      notes,
    }: {
      id: string;
      status: string;
      dispensaryId?: string;
      notes?: string;
    }) => {
      const { error } = await (supabase as any)
        .from("assignments")
        .update({ status, notes })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["assignments"] }),
  });
}
