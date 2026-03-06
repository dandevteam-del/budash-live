import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

export function useMerchantAccount() {
  const { user } = useAuth();

  const { data: merchant, isLoading, error } = useQuery({
    queryKey: ["merchant-account", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("merchant_accounts")
        .select("*, dispensaries(*)")
        .eq("owner_user_id", user!.id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
    staleTime: 30_000,
  });

  return {
    merchant,
    dispensary: merchant?.dispensaries as Record<string, any> | undefined,
    dispensaryId: merchant?.dispensary_id as string | undefined,
    isLoading,
    error,
  };
}
