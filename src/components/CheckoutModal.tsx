import { useState } from "react";
import { X, CheckCircle } from "lucide-react";
import { useCart } from "./CartContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

type Step = "review" | "contact" | "confirm";

interface CheckoutModalProps {
  onClose: () => void;
}

const CheckoutModal = ({ onClose }: CheckoutModalProps) => {
  const { items, total, dispensaryId, clearCart } = useCart();
  const [step, setStep] = useState<Step>("review");
  const [contact, setContact] = useState({ name: "", email: "", phone: "", notes: "" });
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("pickup");
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const navigate = useNavigate();

  const platformFee = total * 0.05; // 5% platform fee
  const orderTotal = total + platformFee;

  const handleCheckout = async () => {
    setLoading(true);
    try {
      // Create order
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          dispensary_id: dispensaryId,
          status: "pending",
          subtotal: total,
          platform_fee: platformFee,
          total: orderTotal,
          fulfillment_type: fulfillment,
          customer_name: contact.name,
          customer_email: contact.email,
          customer_phone: contact.phone,
          notes: contact.notes || null,
        })
        .select("id")
        .single();

      if (orderError) throw orderError;

      // Insert order items
      await supabase.from("order_items").insert(
        items.map((item) => ({
          order_id: order.id,
          product_id: item.product_id,
          product_name: item.name,
          quantity: item.quantity,
          unit_price: item.price,
        }))
      );

      // Log initial status
      await supabase.from("order_status_history").insert({ order_id: order.id, status: "pending" });

      setOrderId(order.id);
      setStep("confirm");
      clearCart();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Order failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-60 flex items-center justify-center p-4">
      <div className="bg-card border border-secondary rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-secondary">
          <h2 className="text-foreground font-bold" style={{ fontFamily: "var(--font-display)" }}>
            {step === "review" && "Review Order"}
            {step === "contact" && "Your Info"}
            {step === "confirm" && "Order Placed!"}
          </h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          {/* Step 1: Review */}
          {step === "review" && (
            <>
              <div className="space-y-3 mb-5">
                {items.map((item) => (
                  <div key={item.product_id} className="flex justify-between text-sm">
                    <span className="text-foreground">{item.name} × {item.quantity}</span>
                    <span className="text-muted-foreground">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-secondary pt-3 space-y-1 mb-5">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Subtotal</span><span>${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Platform fee (5%)</span><span>${platformFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-foreground font-bold mt-2">
                  <span>Total</span><span>${orderTotal.toFixed(2)}</span>
                </div>
              </div>
              <div className="flex gap-3 mb-5">
                {(["pickup", "delivery"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setFulfillment(type)}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all ${
                      fulfillment === type
                        ? "bg-primary text-primary-foreground"
                        : "border border-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setStep("contact")}
                className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-bold uppercase tracking-wider hover:opacity-90"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Continue
              </button>
            </>
          )}

          {/* Step 2: Contact */}
          {step === "contact" && (
            <>
              <div className="space-y-3 mb-5">
                {[
                  { key: "name", label: "Full Name", type: "text", required: true },
                  { key: "email", label: "Email", type: "email", required: true },
                  { key: "phone", label: "Phone", type: "tel", required: false },
                  { key: "notes", label: "Notes (optional)", type: "text", required: false },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="text-foreground text-xs font-medium mb-1 block">{f.label}{f.required && " *"}</label>
                    <input
                      type={f.type}
                      value={contact[f.key as keyof typeof contact]}
                      onChange={(e) => setContact({ ...contact, [f.key]: e.target.value })}
                      className="w-full bg-background border border-secondary rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-primary/50"
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep("review")} className="flex-1 border border-secondary py-3 rounded-xl text-muted-foreground text-sm hover:text-foreground">
                  Back
                </button>
                <button
                  onClick={handleCheckout}
                  disabled={!contact.name || !contact.email || loading}
                  className="flex-1 bg-primary text-primary-foreground py-3 rounded-xl font-bold uppercase tracking-wider hover:opacity-90 disabled:opacity-50"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {loading ? "Placing..." : "Place Order"}
                </button>
              </div>
            </>
          )}

          {/* Step 3: Confirmation */}
          {step === "confirm" && (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
              <h3 className="text-foreground text-xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>Order Placed!</h3>
              <p className="text-muted-foreground text-sm mb-6">
                Your {fulfillment} order has been sent to the dispensary. You'll receive a confirmation shortly.
              </p>
              <div className="space-y-3">
                {orderId && (
                  <button
                    onClick={() => { onClose(); navigate(`/orders/${orderId}`); }}
                    className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-bold uppercase tracking-wider hover:opacity-90"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Track Order
                  </button>
                )}
                <button onClick={onClose} className="w-full border border-secondary py-3 rounded-xl text-muted-foreground text-sm hover:text-foreground">
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;
