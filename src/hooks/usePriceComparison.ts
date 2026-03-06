import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ComparisonRow {
  category: string;
  dispensary_name: string;
  dispensary_slug: string;
  min_price: number;
  avg_price: number;
  product_count: number;
}

export function useCityProducts(city?: string) {
  return useQuery({
    queryKey: ["city-products", city],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, category, price, sale_price, weight, dispensary_id, dispensaries(name, slug, city, rating)")
        .eq("in_stock", true)
        .order("price");
      if (error) throw error;

      // Filter by city via joined dispensary
      const filtered = city
        ? data?.filter((p: any) => p.dispensaries?.city?.toLowerCase().replace(/\s+/g, "-") === city)
        : data;

      return filtered || [];
    },
    enabled: !!city,
  });
}

export function buildComparisons(products: any[]): ComparisonRow[] {
  const map = new Map<string, Map<string, { prices: number[]; slug: string }>>();

  for (const p of products) {
    const cat = p.category;
    const dName = (p.dispensaries as any)?.name || "Unknown";
    const dSlug = (p.dispensaries as any)?.slug || "";
    const price = p.sale_price ?? p.price;

    if (!map.has(cat)) map.set(cat, new Map());
    const catMap = map.get(cat)!;
    if (!catMap.has(dName)) catMap.set(dName, { prices: [], slug: dSlug });
    catMap.get(dName)!.prices.push(price);
  }

  const rows: ComparisonRow[] = [];
  for (const [category, dispensaries] of map) {
    for (const [dispensary_name, { prices, slug }] of dispensaries) {
      rows.push({
        category,
        dispensary_name,
        dispensary_slug: slug,
        min_price: Math.min(...prices),
        avg_price: +(prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2),
        product_count: prices.length,
      });
    }
  }

  return rows.sort((a, b) => a.category.localeCompare(b.category) || a.min_price - b.min_price);
}
