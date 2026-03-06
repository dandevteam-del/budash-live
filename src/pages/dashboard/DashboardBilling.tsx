import { useMerchantAccount } from "@/hooks/useMerchantAccount";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Check, Zap } from "lucide-react";
import { toast } from "sonner";

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: 197,
    period: "/mo",
    description: "Perfect for single-location dispensaries getting started on Buddash.",
    features: [
      "Verified dispensary listing",
      "Menu management (up to 50 products)",
      "Deal creation & publishing",
      "Lead capture & management",
      "Order management (pickup)",
      "Analytics dashboard",
      "Buddash.ai chat widget",
    ],
    cta: "Get Started",
    highlight: false,
  },
  {
    id: "growth",
    name: "Growth",
    price: 497,
    period: "/mo",
    description: "For dispensaries ready to scale with ordering, staffing, and automation.",
    features: [
      "Everything in Starter",
      "Unlimited menu products",
      "Delivery ordering",
      "Staffing marketplace access",
      "Zeus AI menu sync",
      "Zeus deal generator",
      "Priority search placement",
      "Weekly performance reports",
    ],
    cta: "Upgrade to Growth",
    highlight: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 997,
    period: "/mo",
    description: "For multi-location operators and high-volume dispensaries.",
    features: [
      "Everything in Growth",
      "Multi-location management",
      "Custom Zeus automation",
      "Dedicated account manager",
      "White-label ordering",
      "API access",
      "Custom integrations",
      "SLA guarantee",
    ],
    cta: "Contact Sales",
    highlight: false,
  },
];

const DashboardBilling = () => {
  const { merchant, dispensaryId } = useMerchantAccount();

  const { data: subscription } = useQuery({
    queryKey: ["merchant-subscription", merchant?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("merchant_account_id", merchant!.id)
        .eq("status", "active")
        .single();
      return data;
    },
    enabled: !!merchant?.id,
  });

  const currentPlan = subscription?.plan || "starter";

  const handleUpgrade = (planId: string) => {
    if (planId === "enterprise") {
      window.open("mailto:sales@buddash.ai?subject=Enterprise Plan Inquiry", "_blank");
      return;
    }
    toast.info("Stripe checkout coming soon — contact hello@buddash.ai to upgrade");
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-1" style={{ fontFamily: "var(--font-display)" }}>Billing</h1>
      <p className="text-muted-foreground text-sm mb-8">
        Current plan: <span className="text-primary font-semibold capitalize">{currentPlan}</span>
        {subscription?.period_end && ` · Renews ${new Date(subscription.period_end).toLocaleDateString()}`}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {PLANS.map((plan) => {
          const isActive = currentPlan === plan.id;
          return (
            <div
              key={plan.id}
              className={`rounded-2xl p-6 border flex flex-col ${
                plan.highlight
                  ? "border-primary bg-primary/5"
                  : "border-secondary bg-card"
              } ${isActive ? "ring-2 ring-primary" : ""}`}
            >
              {plan.highlight && (
                <div className="flex items-center gap-1 text-primary text-xs font-bold uppercase tracking-widest mb-3">
                  <Zap className="w-3 h-3" /> Most Popular
                </div>
              )}
              {isActive && (
                <div className="text-xs font-bold uppercase tracking-widest text-green-400 mb-3">Current Plan</div>
              )}

              <h2 className="text-foreground text-xl font-bold mb-1" style={{ fontFamily: "var(--font-display)" }}>{plan.name}</h2>
              <div className="flex items-baseline gap-1 mb-3">
                <span className="text-3xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>${plan.price}</span>
                <span className="text-muted-foreground text-sm">{plan.period}</span>
              </div>
              <p className="text-muted-foreground text-sm mb-6">{plan.description}</p>

              <ul className="space-y-2 flex-1 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-foreground">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleUpgrade(plan.id)}
                disabled={isActive}
                className={`w-full py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all ${
                  isActive
                    ? "bg-secondary/50 text-muted-foreground cursor-default"
                    : plan.highlight
                    ? "bg-primary text-primary-foreground hover:opacity-90"
                    : "border border-primary text-primary hover:bg-primary/10"
                }`}
                style={{ fontFamily: "var(--font-display)" }}
              >
                {isActive ? "Current Plan" : plan.cta}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-8 bg-card border border-secondary rounded-xl p-6">
        <h3 className="text-foreground font-bold text-sm uppercase tracking-wider mb-2" style={{ fontFamily: "var(--font-display)" }}>Questions?</h3>
        <p className="text-muted-foreground text-sm">
          Contact us at <a href="mailto:hello@buddash.ai" className="text-primary hover:underline">hello@buddash.ai</a> or chat with our AI assistant below.
        </p>
      </div>
    </div>
  );
};

export default DashboardBilling;
