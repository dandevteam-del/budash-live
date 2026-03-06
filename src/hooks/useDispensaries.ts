import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useDispensaries(city?: string) {
  return useQuery({
    queryKey: ["dispensaries", city],
    queryFn: async () => {
      let query = supabase
        .from("dispensaries")
        .select("*")
        .eq("status", "active")
        .order("rating", { ascending: false });

      if (city) {
        query = query.ilike("city", city.replace(/-/g, " "));
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

export function useDispensary(slug: string) {
  return useQuery({
    queryKey: ["dispensary", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dispensaries")
        .select("*")
        .eq("slug", slug)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });
}

export function useFeaturedDispensaries() {
  return useQuery({
    queryKey: ["dispensaries", "featured"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dispensaries")
        .select("*")
        .eq("status", "active")
        .order("rating", { ascending: false })
        .limit(6);
      if (error) throw error;
      return data;
    },
  });
}
