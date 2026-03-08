import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export interface StaffingRequestParams {
  dispensaryId: string;
  workerType: string;
  shiftDate?: string;
  shiftsNeeded?: number;
  description?: string;
  budgetPerShift?: number;
}

export function useStaffingRequests(dispensaryId: string | undefined) {
  return useQuery({
    queryKey: ["staffing-requests", dispensaryId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("staffing_requests")
        .select("*, assignments(id, status, workers(name, rating))")
        .eq("dispensary_id", dispensaryId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!dispensaryId,
  });
}

export function useOpenStaffingRequests() {
  return useQuery({
    queryKey: ["open-staffing-requests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("staffing_requests")
        .select("*, dispensaries(name, city)")
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data || [];
    },
    refetchInterval: 60_000,
  });
}

export function useCreateStaffingRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: StaffingRequestParams) => {
      const { data, error } = await (supabase as any)
        .from("staffing_requests")
        .insert({
          dispensary_id: params.dispensaryId,
          worker_type: params.workerType,
          shift_date: params.shiftDate,
          shifts_needed: params.shiftsNeeded ?? 1,
          description: params.description,
          status: "open",
          budget_per_shift: params.budgetPerShift,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["staffing-requests", vars.dispensaryId] });
    },
  });
}

export function useUpdateStaffingRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string; dispensaryId?: string }) => {
      const { error } = await (supabase as any)
        .from("staffing_requests")
        .update({ status })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["staffing-requests"] }),
  });
}
