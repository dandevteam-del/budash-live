import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CartItem } from "@/components/CartContext";

export interface CreateOrderParams {
  cartId?: string;
  dispensaryId: string;
  items: CartItem[];
  subtotal: number;
  fulfillmentType?: "pickup" | "delivery";
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes?: string;
}

const PLATFORM_FEE_RATE = 0.05;

export function useCreateOrder() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (params: CreateOrderParams) => {
      const platformFee = params.subtotal * PLATFORM_FEE_RATE;
      const total = params.subtotal + platformFee;

      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          cart_id: params.cartId,
          user_id: user?.id,
          dispensary_id: params.dispensaryId,
          status: "pending",
          subtotal: params.subtotal,
          platform_fee: platformFee,
          total,
          fulfillment_type: params.fulfillmentType ?? "pickup",
          customer_name: params.customerName,
          customer_email: params.customerEmail,
          customer_phone: params.customerPhone,
          notes: params.notes,
        })
        .select()
        .single();

      if (error) throw error;

      // Insert order items
      const { error: itemsError } = await supabase.from("order_items").insert(
        params.items.map((i) => ({
          order_id: order.id,
          product_id: i.product_id,
          product_name: i.name,
          quantity: i.quantity,
          unit_price: i.price,
        }))
      );
      if (itemsError) throw itemsError;

      // Initial status history
      await supabase.from("order_status_history").insert({
        order_id: order.id,
        status: "pending",
        note: "Order placed",
      });

      return order;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["user-orders"] });
    },
  });
}

export function useOrder(orderId: string | undefined) {
  return useQuery({
    queryKey: ["order", orderId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*), dispensaries(name, phone, city, state), order_status_history(*)")
        .eq("id", orderId!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!orderId,
    refetchInterval: 30_000,
  });
}

export function useUserOrders() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["user-orders", user?.id],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("orders")
        .select("*, order_items(*), dispensaries(name, city)")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, status, note }: { orderId: string; status: string; note?: string }) => {
      const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
      if (error) throw error;
      await supabase.from("order_status_history").insert({ order_id: orderId, status, note });
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["order", vars.orderId] });
      qc.invalidateQueries({ queryKey: ["dispensary-orders"] });
    },
  });
}

export function useDispensaryOrders(dispensaryId: string | undefined) {
  return useQuery({
    queryKey: ["dispensary-orders", dispensaryId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("dispensary_id", dispensaryId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!dispensaryId,
    refetchInterval: 60_000,
  });
}
