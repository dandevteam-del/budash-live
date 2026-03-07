import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { TrendingUp } from "lucide-react";
import ScrollReveal from "./ScrollReveal";

const formatCurrency = (n: number) =>
  "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });

const ROICalculator = () => {
  const [visitors, setVisitors] = useState(1000);
  const [basket, setBasket] = useState(65);
  const [conversion, setConversion] = useState(2);

  const currentRevenue = visitors * (conversion / 100) * basket;
  // Buddash assumes +1.52x lift via SEO traffic, better conversion, upsells
  const buddashConversion = Math.min(conversion * 1.4, 15);
  const buddashVisitors = visitors * 1.8;
  const buddashRevenue = buddashVisitors * (buddashConversion / 100) * basket;
  const roi = currentRevenue > 0 ? Math.round(((buddashRevenue - currentRevenue) / currentRevenue) * 100) : 0;

  return (
    <section className="py-24 bg-background">
      <div className="max-w-4xl mx-auto px-6">
        <ScrollReveal>
          <div className="flex justify-center mb-6">
            <TrendingUp className="w-10 h-10 text-primary" />
          </div>
          <h2
            className="text-foreground text-3xl sm:text-4xl font-bold text-center mb-3"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Calculate Your Buddash ROI
          </h2>
          <p className="text-muted-foreground text-center text-lg mb-12 max-w-2xl mx-auto">
            See how much additional revenue Zeus AI can generate for your dispensary.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="bg-card border border-secondary rounded-2xl p-8 sm:p-10">
            <h3
              className="text-foreground text-lg font-bold mb-8"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Your ROI Calculator
            </h3>

            {/* Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-10">
              {/* Monthly Visitors */}
              <div>
                <label className="text-muted-foreground text-[11px] uppercase tracking-[0.15em] font-semibold block mb-2">
                  Monthly Website Visitors
                </label>
                <p
                  className="text-foreground text-3xl font-bold mb-4"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {visitors.toLocaleString()}
                </p>
                <Slider
                  value={[visitors]}
                  onValueChange={([v]) => setVisitors(v)}
                  min={100}
                  max={50000}
                  step={100}
                />
              </div>

              {/* Basket Size */}
              <div>
                <label className="text-muted-foreground text-[11px] uppercase tracking-[0.15em] font-semibold block mb-2">
                  Average Basket Size ($)
                </label>
                <p
                  className="text-foreground text-3xl font-bold mb-4"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  ${basket}
                </p>
                <Slider
                  value={[basket]}
                  onValueChange={([v]) => setBasket(v)}
                  min={10}
                  max={300}
                  step={5}
                />
              </div>

              {/* Conversion Rate */}
              <div>
                <label className="text-muted-foreground text-[11px] uppercase tracking-[0.15em] font-semibold block mb-2">
                  Current Conversion Rate (%)
                </label>
                <p
                  className="text-foreground text-3xl font-bold mb-4"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {conversion}%
                </p>
                <Slider
                  value={[conversion]}
                  onValueChange={([v]) => setConversion(v)}
                  min={0.5}
                  max={10}
                  step={0.5}
                />
              </div>
            </div>

            <div className="border-t border-secondary my-8" />

            {/* Results */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
              <div>
                <p className="text-muted-foreground text-[11px] uppercase tracking-[0.15em] font-semibold mb-2">
                  Current Revenue
                </p>
                <p
                  className="text-muted-foreground text-2xl sm:text-3xl font-bold"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {formatCurrency(currentRevenue)}/mo
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-[11px] uppercase tracking-[0.15em] font-semibold mb-2">
                  With Buddash
                </p>
                <p
                  className="text-foreground text-2xl sm:text-3xl font-bold"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {formatCurrency(buddashRevenue)}/mo
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-[11px] uppercase tracking-[0.15em] font-semibold mb-2">
                  Your ROI
                </p>
                <p
                  className="text-primary text-2xl sm:text-3xl font-bold"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {roi}%
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default ROICalculator;
