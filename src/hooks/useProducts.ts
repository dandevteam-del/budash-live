import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useProducts(filters?: {
  dispensaryId?: string;
  category?: string;
  search?: string;
  limit?: number;
}) {
  return useQuery({
    queryKey: ["products", filters],
    queryFn: async () => {
      let query = supabase.from("products").select("*").eq("in_stock", true);

      if (filters?.dispensaryId) {
        query = query.eq("dispensary_id", filters.dispensaryId);
      }
      if (filters?.category) {
        query = query.ilike("category", filters.category);
      }
      if (filters?.search) {
        query = query.or(
          `name.ilike.%${filters.search}%,description.ilike.%${filters.search}%,brand.ilike.%${filters.search}%`
        );
      }
      if (filters?.limit) {
        query = query.limit(filters.limit);
      }

      query = query.order("featured", { ascending: false }).order("name");

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("sort_order");
      if (error) throw error;
      return data;
    },
  });
}
