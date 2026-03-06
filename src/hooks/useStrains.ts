import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useStrain(slug: string) {
  return useQuery({
    queryKey: ["strain", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("strains")
        .select("*")
        .eq("slug", slug)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });
}

export function useStrains() {
  return useQuery({
    queryKey: ["strains"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("strains")
        .select("*")
        .order("name");
      if (error) throw error;
      return data;
    },
  });
}

export function useStrainProducts(strainName?: string) {
  return useQuery({
    queryKey: ["products", "strain", strainName],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*, dispensaries(name, slug, city, state, rating)")
        .eq("in_stock", true)
        .or(`name.ilike.%${strainName}%,normalized_name.ilike.%${strainName}%`)
        .order("price");
      if (error) throw error;
      return data;
    },
    enabled: !!strainName,
  });
}
