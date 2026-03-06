import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/seo/SEOHead";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { useStrain, useStrainProducts } from "@/hooks/useStrains";
import { Badge } from "@/components/ui/badge";
import { Leaf, Dna, Sparkles, FlaskConical } from "lucide-react";

const typeColor: Record<string, string> = {
  sativa: "bg-green-900/40 text-green-300 border-green-700/50",
  indica: "bg-purple-900/40 text-purple-300 border-purple-700/50",
  hybrid: "bg-amber-900/40 text-amber-300 border-amber-700/50",
};

const StrainPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: strain, isLoading } = useStrain(slug || "");
  const { data: products } = useStrainProducts(strain?.name);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-16">
          <div className="max-w-5xl mx-auto px-6">
            <div className="h-64 bg-secondary/30 rounded-xl animate-pulse" />
          </div>
        </main>
      </div>
    );
  }

  if (!strain) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-16 text-center">
          <h1 className="text-2xl text-foreground font-bold">Strain Not Found</h1>
          <Link to="/dispensaries/new-buffalo" className="text-primary mt-4 inline-block">Browse dispensaries →</Link>
        </main>
      </div>
    );
  }

  const effects = (strain.effects_json as string[]) || [];
  const flavors = (strain.flavors_json as string[]) || [];
  const aliases = (strain.aliases_json as string[]) || [];
  const lineage = strain.lineage_json as Record<string, string> | null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: strain.name,
    description: strain.description || `${strain.name} is a ${strain.type || "cannabis"} strain.`,
    category: "Cannabis Strain",
    ...(products && products.length > 0
      ? {
          offers: {
            "@type": "AggregateOffer",
            lowPrice: Math.min(...products.map((p) => p.sale_price ?? p.price)),
            highPrice: Math.max(...products.map((p) => p.sale_price ?? p.price)),
            priceCurrency: "USD",
            offerCount: products.length,
          },
        }
      : {}),
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={`${strain.name} Strain | THC ${strain.thc_avg ?? "—"}% | Prices & Info | BudDash`}
        description={strain.seo_description || strain.description || `Learn about ${strain.name}, a ${strain.type || "cannabis"} strain. Compare prices across dispensaries in SW Michigan.`}
        canonical={`/strains/${strain.slug}`}
        jsonLd={jsonLd}
      />
      <Navbar />
      <main className="pt-28 pb-16">
        <div className="max-w-5xl mx-auto px-6">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Strains", href: "/strains" }, { label: strain.name }]} />

          {/* Header */}
          <div className="mt-6 mb-10">
            <div className="flex items-center gap-3 flex-wrap mb-3">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>
                {strain.name}
              </h1>
              {strain.type && (
                <Badge className={`${typeColor[strain.type.toLowerCase()] || "bg-secondary text-foreground"} border text-xs uppercase tracking-wider`}>
                  {strain.type}
                </Badge>
              )}
            </div>
            {aliases.length > 0 && (
              <p className="text-muted-foreground text-sm mb-3">Also known as: {aliases.join(", ")}</p>
            )}
            <p className="text-muted-foreground max-w-3xl">{strain.description}</p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            <div className="bg-card border border-secondary rounded-xl p-5 text-center">
              <FlaskConical className="w-5 h-5 text-primary mx-auto mb-2" />
              <p className="text-foreground text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
                {strain.thc_avg != null ? `${strain.thc_avg}%` : "—"}
              </p>
              <p className="text-muted-foreground text-xs uppercase tracking-wider">Avg THC</p>
            </div>
            <div className="bg-card border border-secondary rounded-xl p-5 text-center">
              <FlaskConical className="w-5 h-5 text-primary mx-auto mb-2" />
              <p className="text-foreground text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
                {strain.cbd_avg != null ? `${strain.cbd_avg}%` : "—"}
              </p>
              <p className="text-muted-foreground text-xs uppercase tracking-wider">Avg CBD</p>
            </div>
            <div className="bg-card border border-secondary rounded-xl p-5 text-center">
              <Sparkles className="w-5 h-5 text-primary mx-auto mb-2" />
              <p className="text-foreground text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
                {effects.length}
              </p>
              <p className="text-muted-foreground text-xs uppercase tracking-wider">Effects</p>
            </div>
            <div className="bg-card border border-secondary rounded-xl p-5 text-center">
              <Leaf className="w-5 h-5 text-primary mx-auto mb-2" />
              <p className="text-foreground text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
                {products?.length || 0}
              </p>
              <p className="text-muted-foreground text-xs uppercase tracking-wider">Available</p>
            </div>
          </div>

          {/* Effects & Flavors */}
          {(effects.length > 0 || flavors.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {effects.length > 0 && (
                <div className="bg-card border border-secondary rounded-xl p-6">
                  <h2 className="text-foreground font-bold text-sm uppercase tracking-wider mb-4" style={{ fontFamily: "var(--font-display)" }}>
                    <Sparkles className="w-4 h-4 inline mr-2" />Effects
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {effects.map((e) => (
                      <Badge key={e} variant="secondary">{e}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {flavors.length > 0 && (
                <div className="bg-card border border-secondary rounded-xl p-6">
                  <h2 className="text-foreground font-bold text-sm uppercase tracking-wider mb-4" style={{ fontFamily: "var(--font-display)" }}>
                    <Leaf className="w-4 h-4 inline mr-2" />Flavors
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {flavors.map((f) => (
                      <Badge key={f} variant="outline">{f}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Lineage */}
          {lineage && Object.keys(lineage).length > 0 && (
            <div className="bg-card border border-secondary rounded-xl p-6 mb-12">
              <h2 className="text-foreground font-bold text-sm uppercase tracking-wider mb-4" style={{ fontFamily: "var(--font-display)" }}>
                <Dna className="w-4 h-4 inline mr-2" />Lineage
              </h2>
              <div className="flex flex-wrap gap-3">
                {Object.entries(lineage).map(([key, val]) => (
                  <div key={key} className="text-sm text-muted-foreground">
                    <span className="text-foreground capitalize">{key}</span>: {val}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Products carrying this strain */}
          {products && products.length > 0 && (
            <section className="mb-12">
              <h2 className="text-xl font-bold text-foreground mb-6" style={{ fontFamily: "var(--font-display)" }}>
                Where to Buy {strain.name}
              </h2>
              <div className="border border-secondary rounded-xl overflow-hidden">
                <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-6 py-3 bg-secondary/30 text-muted-foreground text-xs uppercase tracking-wider font-semibold border-b border-secondary">
                  <span>Product</span>
                  <span>Dispensary</span>
                  <span>THC</span>
                  <span className="text-right">Price</span>
                </div>
                {products.slice(0, 15).map((p) => {
                  const disp = p.dispensaries as any;
                  return (
                    <div key={p.id} className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-6 py-4 border-b border-secondary/50 items-center hover:bg-secondary/10 transition-colors">
                      <div>
                        <p className="text-foreground text-sm font-medium">{p.name}</p>
                        <p className="text-muted-foreground text-xs">{p.category} {p.weight ? `· ${p.weight}` : ""}</p>
                      </div>
                      <Link to={`/dispensary/${disp?.slug}`} className="text-primary text-sm hover:underline whitespace-nowrap">
                        {disp?.name || "—"}
                      </Link>
                      <span className="text-muted-foreground text-sm">{p.thc_percentage != null ? `${p.thc_percentage}%` : "—"}</span>
                      <div className="text-right">
                        {p.sale_price ? (
                          <>
                            <span className="text-primary font-semibold text-sm">${p.sale_price}</span>
                            <span className="text-muted-foreground text-xs line-through ml-1">${p.price}</span>
                          </>
                        ) : (
                          <span className="text-primary font-semibold text-sm">${p.price}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* SEO: nearby city links */}
          <section className="border-t border-secondary pt-12">
            <h2 className="text-xl font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-display)" }}>
              Find {strain.name} Near You
            </h2>
            <div className="flex flex-wrap gap-3">
              {["new-buffalo", "three-oaks", "buchanan", "niles", "dowagiac"].map((c) => (
                <Link
                  key={c}
                  to={`/dispensaries/${c}`}
                  className="bg-secondary/50 border border-secondary hover:border-primary/40 text-foreground px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  {c.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default StrainPage;
