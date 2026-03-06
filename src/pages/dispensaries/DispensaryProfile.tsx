import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/seo/SEOHead";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import StarRating from "@/components/marketplace/StarRating";
import OpenClosedBadge from "@/components/marketplace/OpenClosedBadge";
import { useDispensary } from "@/hooks/useDispensaries";
import { useProducts } from "@/hooks/useProducts";
import { MapPin, Phone, Globe, Clock, Shield, Truck, Cannabis } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import BudtenderChat from "@/components/BudtenderChat";

const DispensaryProfile = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: dispensary, isLoading } = useDispensary(slug || "");
  const { data: products } = useProducts({ dispensaryId: dispensary?.id });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="h-64 bg-secondary/30 rounded-xl animate-pulse" />
          </div>
        </main>
      </div>
    );
  }

  if (!dispensary) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-28 pb-16 text-center">
          <h1 className="text-2xl text-foreground font-bold">Dispensary Not Found</h1>
          <Link to="/dispensaries/new-buffalo" className="text-primary mt-4 inline-block">
            Browse all dispensaries →
          </Link>
        </main>
      </div>
    );
  }

  const d = dispensary;
  const hoursJson = d.hours_json as Record<string, string> | null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${window.location.origin}/dispensary/${d.slug}`,
    name: d.name,
    description: d.short_description || d.description,
    address: {
      "@type": "PostalAddress",
      streetAddress: d.address_1,
      addressLocality: d.city,
      addressRegion: d.state,
      postalCode: d.postal_code,
    },
    ...(d.phone ? { telephone: d.phone } : {}),
    ...(d.website ? { url: d.website } : {}),
    ...(d.rating ? {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: d.rating,
        reviewCount: d.review_count,
      },
    } : {}),
  };

  const categories = products
    ? [...new Set(products.map((p) => p.category))]
    : [];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={`${d.name} | Cannabis Dispensary in ${d.city}, ${d.state}`}
        description={d.short_description || d.description || `Visit ${d.name} in ${d.city}, ${d.state}. Browse menu, deals, and reviews.`}
        canonical={`/dispensary/${d.slug}`}
        jsonLd={jsonLd}
      />
      <Navbar />
      <main className="pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: d.city, href: `/dispensaries/${d.city.toLowerCase().replace(/\s+/g, "-")}` },
              { label: d.name },
            ]}
          />

          {/* Profile Header */}
          <div className="mt-6 mb-10">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1
                    className="text-3xl md:text-4xl font-bold text-foreground"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {d.name}
                  </h1>
                  <OpenClosedBadge hoursJson={hoursJson} />
                  {d.verification_status === "verified" && (
                    <Shield className="w-5 h-5 text-primary" />
                  )}
                </div>

                {d.rating != null && d.rating > 0 && (
                  <div className="mb-3">
                    <StarRating rating={d.rating} size="md" reviewCount={d.review_count || 0} />
                  </div>
                )}

                <p className="text-muted-foreground max-w-2xl mb-4">
                  {d.description}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {d.recreational_available && <Badge variant="secondary">Recreational</Badge>}
                  {d.medical_available && <Badge variant="secondary">Medical</Badge>}
                  {d.pickup_available && <Badge variant="outline">Pickup Available</Badge>}
                  {d.delivery_available && <Badge variant="outline">Delivery</Badge>}
                </div>
              </div>

              {/* CTAs */}
              <div className="flex gap-3 shrink-0">
                <Link
                  to={`/menu?dispensary=${d.slug}`}
                  className="bg-primary text-primary-foreground px-8 py-3 text-sm font-semibold uppercase tracking-widest rounded hover:opacity-90 transition-opacity"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  View Full Menu
                </Link>
                {!d.claimed && (
                  <Link
                    to={`/claim/${d.slug}`}
                    className="border border-primary text-primary px-6 py-3 text-sm font-semibold uppercase tracking-widest rounded hover:bg-primary/10 transition-colors"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Claim Listing
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {/* Contact */}
            <div className="bg-card border border-secondary rounded-xl p-6">
              <h2 className="text-foreground font-bold text-sm uppercase tracking-wider mb-4" style={{ fontFamily: "var(--font-display)" }}>
                Contact & Location
              </h2>
              <div className="space-y-3 text-sm">
                {d.address_1 && (
                  <div className="flex items-start gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{d.address_1}</span>
                  </div>
                )}
                {d.phone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="w-4 h-4 shrink-0" />
                    <a href={`tel:${d.phone}`} className="hover:text-primary transition-colors">{d.phone}</a>
                  </div>
                )}
                {d.website && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Globe className="w-4 h-4 shrink-0" />
                    <a href={d.website} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors truncate">
                      {d.website.replace(/https?:\/\//, "")}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Hours */}
            <div className="bg-card border border-secondary rounded-xl p-6">
              <h2 className="text-foreground font-bold text-sm uppercase tracking-wider mb-4" style={{ fontFamily: "var(--font-display)" }}>
                <Clock className="w-4 h-4 inline mr-2" />Hours
              </h2>
              {hoursJson ? (
                <div className="space-y-1.5 text-sm">
                  {Object.entries(hoursJson).map(([day, hours]) => (
                    <div key={day} className="flex justify-between text-muted-foreground">
                      <span className="capitalize">{day}</span>
                      <span>{hours as string}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">Hours not available</p>
              )}
            </div>

            {/* Delivery */}
            <div className="bg-card border border-secondary rounded-xl p-6">
              <h2 className="text-foreground font-bold text-sm uppercase tracking-wider mb-4" style={{ fontFamily: "var(--font-display)" }}>
                <Truck className="w-4 h-4 inline mr-2" />Services
              </h2>
              <div className="space-y-2 text-sm text-muted-foreground">
                {d.pickup_available && <p>✓ In-store pickup</p>}
                {d.delivery_available && (
                  <>
                    <p>✓ Delivery available</p>
                    {d.delivery_fee != null && (
                      <p className="pl-4">Fee: {d.delivery_fee === 0 ? "Free" : `$${d.delivery_fee}`}</p>
                    )}
                    {d.delivery_time && <p className="pl-4">Est: {d.delivery_time}</p>}
                    {d.free_delivery_min && <p className="pl-4">Free over ${d.free_delivery_min}</p>}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Categories Quick Links */}
          {categories.length > 0 && (
            <section className="mb-12">
              <h2 className="text-xl font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-display)" }}>
                Menu Categories
              </h2>
              <div className="flex flex-wrap gap-3">
                {categories.map((cat) => (
                  <Link
                    key={cat}
                    to={`/menu?dispensary=${d.slug}&category=${cat}`}
                    className="bg-secondary/50 border border-secondary hover:border-primary/40 text-foreground px-4 py-2 rounded-lg text-sm transition-colors"
                  >
                    <Cannabis className="w-3 h-3 inline mr-1.5" />
                    {cat}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Product Preview */}
          {products && products.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>
                  Featured Products
                </h2>
                <Link to={`/menu?dispensary=${d.slug}`} className="text-primary text-sm hover:underline">
                  View all {products.length} products →
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {products.slice(0, 8).map((p) => (
                  <div key={p.id} className="bg-card border border-secondary rounded-lg p-4">
                    <p className="text-foreground text-sm font-medium truncate">{p.name}</p>
                    <p className="text-muted-foreground text-xs">{p.category}</p>
                    <p className="text-primary font-semibold text-sm mt-1">${p.price}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
      <BudtenderChat />
    </div>
  );
};

export default DispensaryProfile;
