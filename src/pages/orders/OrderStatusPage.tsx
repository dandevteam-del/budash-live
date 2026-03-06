import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle, Clock, ChefHat, Package, XCircle, ArrowLeft } from "lucide-react";

const STATUS_STEPS = [
  { key: "pending",   label: "Order Received",  icon: Clock },
  { key: "confirmed", label: "Confirmed",        icon: CheckCircle },
  { key: "preparing", label: "Being Prepared",   icon: ChefHat },
  { key: "ready",     label: "Ready",            icon: Package },
  { key: "fulfilled", label: "Fulfilled",        icon: CheckCircle },
];

const OrderStatusPage = () => {
  const { id } = useParams<{ id: string }>();

  const { data: order, isLoading } = useQuery({
    queryKey: ["order-status", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*), dispensaries(name, phone, city, state)")
        .eq("id", id!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
    refetchInterval: 30_000,
  });

  if (isLoading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!order) return (
    <div className="min-h-screen bg-background flex items-center justify-center text-center p-8">
      <div>
        <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
        <h1 className="text-foreground text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>Order Not Found</h1>
        <Link to="/" className="text-primary hover:underline text-sm">Back to home</Link>
      </div>
    </div>
  );

  const isCancelled = order.status === "cancelled";
  const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === order.status);
  const dispensary = (order as any).dispensaries;
  const orderItems = ((order as any).order_items as any[]) || [];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to home
        </Link>
        <h1 className="text-3xl font-bold text-foreground mb-2" style={{ fontFamily: "var(--font-display)" }}>Order Status</h1>
        <p className="text-muted-foreground text-sm mb-8">Order #{id?.slice(-8).toUpperCase()} · {dispensary?.name}</p>

        {isCancelled ? (
          <div className="bg-red-400/10 border border-red-400/30 rounded-2xl p-6 mb-8 text-center">
            <XCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
            <h2 className="text-foreground font-bold text-lg mb-1">Order Cancelled</h2>
            <p className="text-muted-foreground text-sm">Contact the dispensary for details.</p>
          </div>
        ) : (
          <div className="bg-card border border-secondary rounded-2xl p-6 mb-8">
            <div className="space-y-4">
              {STATUS_STEPS.map((step, idx) => {
                const StepIcon = step.icon;
                const isPast = idx < currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                return (
                  <div key={step.key} className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isCurrent ? "bg-primary text-primary-foreground" : isPast ? "bg-primary/20 text-primary" : "bg-secondary/50 text-muted-foreground"}`}>
                      <StepIcon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${isCurrent ? "text-foreground" : isPast ? "text-foreground/70" : "text-muted-foreground"}`}>{step.label}</p>
                      {isCurrent && <p className="text-xs text-primary mt-0.5">Current status</p>}
                    </div>
                    {isPast && <CheckCircle className="w-5 h-5 text-primary shrink-0" />}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="bg-card border border-secondary rounded-2xl p-6">
          <h2 className="text-foreground font-bold text-sm uppercase tracking-wider mb-4" style={{ fontFamily: "var(--font-display)" }}>Order Summary</h2>
          <div className="space-y-3 mb-4">
            {orderItems.map((item: any) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-foreground">{item.product_name} × {item.quantity}</span>
                <span className="text-muted-foreground">${(item.unit_price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-secondary pt-3 flex justify-between font-bold text-foreground">
            <span>Total</span><span>${Number(order.total).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderStatusPage;
