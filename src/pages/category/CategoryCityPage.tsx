import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/seo/SEOHead";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { useProducts } from "@/hooks/useProducts";
import { useDispensaries } from "@/hooks/useDispensaries";
import { Tag, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const displayName = (slug: string) =>
  slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

const CategoryCityPage = () => {
  const { category, city } = useParams<{ category: string; city: string }>();
  const catDisplay = displayName(category || "");
  const cityDisplay = displayName(city || "");

  const { data: products, isLoading } = useProducts({ category: catDisplay });
  const { data: dispensaries } = useDispensaries(city);

  // Filter products to only those from dispensaries in this city
  const dispensaryIds = new Set(dispensaries?.map((d) => d.id) || []);
  const cityProducts = products?.filter((p) => p.dispensary_id && dispensaryIds.has(p.dispensary_id)) || [];

  // Group by dispensary
  const byDispensary = new Map<string, typeof cityProducts>();
  for (const p of cityProducts) {
    const key = p.dispensary_id || "unknown";
    if (!byDispensary.has(key)) byDispensary.set(key, []);
    byDispensary.get(key)!.push(p);
  }

  const dispensaryMap = new Map(dispensaries?.map((d) => [d.id, d]) || []);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${catDisplay} in ${cityDisplay}, MI`,
    numberOfItems: cityProducts.length,
    itemListElement: cityProducts.slice(0, 20).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Product",
        name: p.name,
        offers: {
          "@type": "Offer",
          price: p.sale_price ?? p.price,
          priceCurrency: "USD",
        },
      },
    })),
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={`Best ${catDisplay} in ${cityDisplay}, MI | Compare Prices | BudDash`}
        description={`Find the best ${catDisplay.toLowerCase()} in ${cityDisplay}, Michigan. Compare ${cityProducts.length} products across ${byDispensary.size} dispensaries. Best prices and deals on ${catDisplay.toLowerCase()}.`}
        canonical={`/category/${category}/${city}`}
        jsonLd={jsonLd}
      />
      <Navbar />
      <main className="pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: cityDisplay, href: `/dispensaries/${city}` },
              { label: catDisplay },
            ]}
          />

          {/* Hero */}
          <div className="mt-6 mb-10">
            <div className="flex items-center gap-2 text-primary mb-2">
              <Tag className="w-5 h-5" />
              <span className="text-xs uppercase tracking-widest font-semibold" style={{ fontFamily: "var(--font-display)" }}>
                {catDisplay} · {cityDisplay}, Michigan
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3" style={{ fontFamily: "var(--font-display)" }}>
              {catDisplay} in {cityDisplay}
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Compare {cityProducts.length} {catDisplay.toLowerCase()} products across {byDispensary.size} dispensaries in {cityDisplay}, MI.
              Find the best prices and widest selection.
            </p>
          </div>

          {/* Products by dispensary */}
          {isLoading ? (
            <div className="space-y-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-48 bg-secondary/30 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : byDispensary.size > 0 ? (
            <div className="space-y-10">
              {[...byDispensary.entries()].map(([dId, prods]) => {
                const disp = dispensaryMap.get(dId);
                return (
                  <section key={dId} className="border border-secondary rounded-xl overflow-hidden">
                    <div className="bg-card px-6 py-4 border-b border-secondary flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Store className="w-4 h-4 text-primary" />
                        <Link
                          to={`/dispensary/${disp?.slug}`}
                          className="text-foreground font-bold text-sm uppercase tracking-wider hover:text-primary transition-colors"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {disp?.name || "Unknown"}
                        </Link>
                        {disp?.rating != null && disp.rating > 0 && (
                          <Badge variant="secondary" className="text-[10px]">
                            ★ {disp.rating.toFixed(1)}
                          </Badge>
                        )}
                      </div>
                      <span className="text-muted-foreground text-xs">{prods.length} products</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-secondary/30">
                      {prods.slice(0, 8).map((p) => (
                        <div key={p.id} className="bg-card p-4">
                          <p className="text-foreground text-sm font-medium truncate">{p.name}</p>
                          {p.strain_type && (
                            <Badge variant="outline" className="text-[9px] mt-1">{p.strain_type}</Badge>
                          )}
                          {p.thc_percentage != null && (
                            <p className="text-muted-foreground text-[11px] mt-1">THC {p.thc_percentage}%</p>
                          )}
                          <div className="flex items-center gap-2 mt-2">
                            {p.sale_price ? (
                              <>
                                <span className="text-primary font-semibold text-sm">${p.sale_price}</span>
                                <span className="text-muted-foreground text-xs line-through">${p.price}</span>
                              </>
                            ) : (
                              <span className="text-primary font-semibold text-sm">${p.price}</span>
                            )}
                            {p.weight && <span className="text-muted-foreground text-[10px]">/ {p.weight}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                    {prods.length > 8 && (
                      <div className="bg-card px-6 py-3 border-t border-secondary">
                        <Link to={`/menu?dispensary=${disp?.slug}&category=${category}`} className="text-primary text-xs font-semibold uppercase tracking-widest hover:underline">
                          View all {prods.length} →
                        </Link>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <p>No {catDisplay.toLowerCase()} found in {cityDisplay}.</p>
            </div>
          )}

          {/* Related categories */}
          <section className="mt-16 border-t border-secondary pt-12">
            <h2 className="text-xl font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-display)" }}>
              More Categories in {cityDisplay}
            </h2>
            <div className="flex flex-wrap gap-3">
              {["flower", "vapes", "edibles", "concentrates", "pre-rolls", "topicals", "tinctures"]
                .filter((c) => c !== category)
                .map((c) => (
                  <Link
                    key={c}
                    to={`/category/${c}/${city}`}
                    className="bg-secondary/50 border border-secondary hover:border-primary/40 text-foreground px-4 py-2 rounded-lg text-sm transition-colors capitalize"
                  >
                    {displayName(c)}
                  </Link>
                ))}
            </div>
          </section>

          {/* FAQ for SEO */}
          <section className="mt-12 border-t border-secondary pt-12">
            <h2 className="text-xl font-bold text-foreground mb-6" style={{ fontFamily: "var(--font-display)" }}>
              Frequently Asked Questions
            </h2>
            <div className="space-y-6 max-w-3xl">
              <div>
                <h3 className="text-foreground font-semibold mb-1">Where can I buy {catDisplay.toLowerCase()} in {cityDisplay}?</h3>
                <p className="text-muted-foreground text-sm">
                  There are {byDispensary.size} dispensaries offering {catDisplay.toLowerCase()} in {cityDisplay}, Michigan. Browse our listings above to compare prices and selection.
                </p>
              </div>
              <div>
                <h3 className="text-foreground font-semibold mb-1">What is the cheapest {catDisplay.toLowerCase()} in {cityDisplay}?</h3>
                <p className="text-muted-foreground text-sm">
                  Prices start as low as ${cityProducts.length > 0 ? Math.min(...cityProducts.map((p) => p.sale_price ?? p.price)).toFixed(2) : "—"} for {catDisplay.toLowerCase()} in {cityDisplay}. Use our price comparison tools to find the best deals.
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

export default CategoryCityPage;
