import { useCart as useCartContext } from "@/components/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useCallback } from "react";

// Re-exports CartContext + adds Supabase persistence helpers
export { useCart } from "@/components/CartContext";

export function useCartPersistence() {
  const { user } = useAuth();
  const { items, clearCart } = useCartContext();

  const syncToSupabase = useCallback(async (dispensaryId: string) => {
    if (!user) return null;
    const { data: cart, error } = await (supabase as any)
      .from("carts")
      .upsert({ user_id: user.id, dispensary_id: dispensaryId }, { onConflict: "user_id" })
      .select()
      .single();
    if (error || !cart) return null;
    await (supabase as any).from("cart_items").delete().eq("cart_id", cart.id);
    if (items.length > 0) {
      await (supabase as any).from("cart_items").insert(
        items.map((i: any) => ({
          cart_id: cart.id,
          product_id: i.product_id,
          quantity: i.quantity,
          unit_price: i.price,
        }))
      );
    }
    return cart.id;
  }, [user, items]);

  return { syncToSupabase };
}
