import { useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/seo/SEOHead";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import DispensaryCard from "@/components/marketplace/DispensaryCard";
import SearchBar from "@/components/search/SearchBar";
import { useDispensaries } from "@/hooks/useDispensaries";
import { MapPin } from "lucide-react";
import { useState } from "react";

const cityDisplayName = (slug: string) =>
  slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

const CityPage = () => {
  const { city } = useParams<{ city: string }>();
  const displayCity = cityDisplayName(city || "");
  const { data: dispensaries, isLoading } = useDispensaries(city);
  const [search, setSearch] = useState("");

  const filtered = dispensaries?.filter((d) =>
    !search || d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.short_description?.toLowerCase().includes(search.toLowerCase())
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Dispensaries in ${displayCity}`,
    numberOfItems: filtered?.length || 0,
    itemListElement: filtered?.map((d, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "LocalBusiness",
        name: d.name,
        address: { "@type": "PostalAddress", addressLocality: d.city, addressRegion: d.state },
        ...(d.rating ? { aggregateRating: { "@type": "AggregateRating", ratingValue: d.rating, reviewCount: d.review_count } } : {}),
      },
    })),
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={`Best Dispensaries in ${displayCity}, MI | BudDash`}
        description={`Find the best cannabis dispensaries in ${displayCity}, Michigan. Compare prices, menus, deals, and reviews. ${filtered?.length || 0} dispensaries listed.`}
        canonical={`/dispensaries/${city}`}
        jsonLd={jsonLd}
      />
      <Navbar />
      <main className="pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Dispensaries", href: "/dispensaries/new-buffalo" },
              { label: displayCity },
            ]}
          />

          {/* Hero */}
          <div className="mt-6 mb-10">
            <div className="flex items-center gap-2 text-primary mb-2">
              <MapPin className="w-5 h-5" />
              <span className="text-xs uppercase tracking-widest font-semibold" style={{ fontFamily: "var(--font-display)" }}>
                {displayCity}, Michigan
              </span>
            </div>
            <h1
              className="text-3xl md:text-4xl font-bold text-foreground mb-3"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Dispensaries in {displayCity}
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Browse {filtered?.length || 0} licensed cannabis dispensaries in {displayCity}, MI.
              Compare menus, prices, deals, and reviews to find the perfect shop.
            </p>
          </div>

          {/* Search */}
          <SearchBar
            placeholder={`Search dispensaries in ${displayCity}...`}
            className="max-w-lg mb-8"
            onSearch={setSearch}
          />

          {/* Results */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-56 bg-secondary/30 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filtered && filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((d) => (
                <DispensaryCard key={d.id} dispensary={d} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <p>No dispensaries found in {displayCity}.</p>
            </div>
          )}

          {/* FAQ Section for SEO */}
          <section className="mt-16 border-t border-secondary pt-12">
            <h2 className="text-xl font-bold text-foreground mb-6" style={{ fontFamily: "var(--font-display)" }}>
              Frequently Asked Questions
            </h2>
            <div className="space-y-6 max-w-3xl">
              <div>
                <h3 className="text-foreground font-semibold mb-1">How many dispensaries are in {displayCity}?</h3>
                <p className="text-muted-foreground text-sm">
                  There are currently {filtered?.length || 0} licensed cannabis dispensaries operating in {displayCity}, Michigan.
                </p>
              </div>
              <div>
                <h3 className="text-foreground font-semibold mb-1">Do I need a medical card to buy cannabis in {displayCity}?</h3>
                <p className="text-muted-foreground text-sm">
                  No. Michigan allows recreational cannabis sales to adults 21+. Some dispensaries also serve medical patients with additional benefits.
                </p>
              </div>
              <div>
                <h3 className="text-foreground font-semibold mb-1">What are the cheapest dispensaries in {displayCity}?</h3>
                <p className="text-muted-foreground text-sm">
                  Several dispensaries offer competitive pricing including ounce deals starting at $20-35. Use our price comparison tools to find the best deals.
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

export default CityPage;
