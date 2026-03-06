import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/seo/SEOHead";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { useCityProducts, buildComparisons } from "@/hooks/usePriceComparison";
import { DollarSign, TrendingDown, Store, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

const displayName = (slug: string) =>
  slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

const PriceComparison = () => {
  const { city } = useParams<{ city: string }>();
  const cityDisplay = displayName(city || "");
  const { data: products, isLoading } = useCityProducts(city);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const comparisons = products ? buildComparisons(products) : [];
  const categories = [...new Set(comparisons.map((c) => c.category))];
  const filtered = selectedCategory
    ? comparisons.filter((c) => c.category === selectedCategory)
    : comparisons;

  // Best deal per category
  const cheapest = new Map<string, typeof comparisons[0]>();
  for (const row of comparisons) {
    if (!cheapest.has(row.category) || row.min_price < cheapest.get(row.category)!.min_price) {
      cheapest.set(row.category, row);
    }
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Price Comparison – Dispensaries in ${cityDisplay}, MI`,
    numberOfItems: comparisons.length,
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={`Cheapest Weed in ${cityDisplay}, MI | Price Comparison | BudDash`}
        description={`Compare cannabis prices across ${new Set(comparisons.map((c) => c.dispensary_name)).size} dispensaries in ${cityDisplay}, Michigan. Find the cheapest flower, vapes, edibles, and more.`}
        canonical={`/compare/${city}`}
        jsonLd={jsonLd}
      />
      <Navbar />
      <main className="pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: cityDisplay, href: `/dispensaries/${city}` },
              { label: "Price Comparison" },
            ]}
          />

          {/* Hero */}
          <div className="mt-6 mb-10">
            <div className="flex items-center gap-2 text-primary mb-2">
              <TrendingDown className="w-5 h-5" />
              <span className="text-xs uppercase tracking-widest font-semibold" style={{ fontFamily: "var(--font-display)" }}>
                Price Comparison
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3" style={{ fontFamily: "var(--font-display)" }}>
              Cheapest Weed in {cityDisplay}
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Side-by-side price comparison across dispensaries in {cityDisplay}, MI.
              Updated with current menu data.
            </p>
          </div>

          {/* Quick wins — cheapest per category */}
          {cheapest.size > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              {[...cheapest.entries()].slice(0, 4).map(([cat, row]) => (
                <div key={cat} className="bg-card border border-secondary rounded-xl p-5">
                  <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">{cat}</p>
                  <p className="text-foreground text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
                    ${row.min_price.toFixed(2)}
                  </p>
                  <Link to={`/dispensary/${row.dispensary_slug}`} className="text-primary text-xs hover:underline">
                    {row.dispensary_name}
                  </Link>
                </div>
              ))}
            </div>
          )}

          {/* Category filter */}
          <div className="flex flex-wrap gap-2 mb-8">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-lg text-sm transition-colors border ${
                !selectedCategory
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-secondary/50 border-secondary text-foreground hover:border-primary/40"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg text-sm transition-colors border ${
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-secondary/50 border-secondary text-foreground hover:border-primary/40"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Comparison table */}
          {isLoading ? (
            <div className="h-64 bg-secondary/30 rounded-xl animate-pulse" />
          ) : filtered.length > 0 ? (
            <div className="border border-secondary rounded-xl overflow-hidden">
              <div className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-4 px-6 py-3 bg-secondary/30 text-muted-foreground text-xs uppercase tracking-wider font-semibold border-b border-secondary">
                <span>Category</span>
                <span>Dispensary</span>
                <span>Starting At</span>
                <span>Avg Price</span>
                <span className="text-right">Products</span>
              </div>
              {filtered.map((row, i) => {
                const isCheapest = cheapest.get(row.category)?.dispensary_name === row.dispensary_name;
                return (
                  <div
                    key={`${row.category}-${row.dispensary_name}-${i}`}
                    className={`grid grid-cols-[1fr_auto_auto_auto_auto] gap-4 px-6 py-4 border-b border-secondary/50 items-center hover:bg-secondary/10 transition-colors ${isCheapest ? "bg-primary/5" : ""}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-foreground text-sm font-medium">{row.category}</span>
                      {isCheapest && (
                        <Badge className="bg-primary/20 text-primary border-primary/30 text-[9px]">
                          <DollarSign className="w-2.5 h-2.5 mr-0.5" />Best Price
                        </Badge>
                      )}
                    </div>
                    <Link to={`/dispensary/${row.dispensary_slug}`} className="text-primary text-sm hover:underline whitespace-nowrap flex items-center gap-1">
                      <Store className="w-3 h-3" />{row.dispensary_name}
                    </Link>
                    <span className="text-foreground font-semibold text-sm">${row.min_price.toFixed(2)}</span>
                    <span className="text-muted-foreground text-sm">${row.avg_price.toFixed(2)}</span>
                    <span className="text-muted-foreground text-sm text-right">{row.product_count}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <p>No price data available for {cityDisplay}.</p>
            </div>
          )}

          {/* Related links for SEO */}
          <section className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-secondary pt-12">
            <div>
              <h2 className="text-xl font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-display)" }}>
                Compare Prices in Other Cities
              </h2>
              <div className="flex flex-wrap gap-3">
                {["new-buffalo", "three-oaks", "buchanan", "niles", "dowagiac"]
                  .filter((c) => c !== city)
                  .map((c) => (
                    <Link key={c} to={`/compare/${c}`} className="bg-secondary/50 border border-secondary hover:border-primary/40 text-foreground px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-1">
                      {displayName(c)} <ArrowRight className="w-3 h-3" />
                    </Link>
                  ))}
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-display)" }}>
                Browse by Category
              </h2>
              <div className="flex flex-wrap gap-3">
                {categories.map((cat) => (
                  <Link
                    key={cat}
                    to={`/category/${cat.toLowerCase().replace(/\s+/g, "-")}/${city}`}
                    className="bg-secondary/50 border border-secondary hover:border-primary/40 text-foreground px-4 py-2 rounded-lg text-sm transition-colors"
                  >
                    {cat}
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section className="mt-12 border-t border-secondary pt-12">
            <h2 className="text-xl font-bold text-foreground mb-6" style={{ fontFamily: "var(--font-display)" }}>
              Frequently Asked Questions
            </h2>
            <div className="space-y-6 max-w-3xl">
              <div>
                <h3 className="text-foreground font-semibold mb-1">Which dispensary in {cityDisplay} has the cheapest weed?</h3>
                <p className="text-muted-foreground text-sm">
                  Prices vary by category. Check our comparison table above to find the lowest starting prices across all dispensaries in {cityDisplay}.
                </p>
              </div>
              <div>
                <h3 className="text-foreground font-semibold mb-1">Are prices on BudDash up to date?</h3>
                <p className="text-muted-foreground text-sm">
                  We sync menu data regularly. Prices shown reflect the most recent data available from each dispensary's menu.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PriceComparison;
