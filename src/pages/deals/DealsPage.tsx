import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/seo/SEOHead";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tag, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const cityDisplayName = (slug: string) =>
  slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

const DealsPage = () => {
  const { city } = useParams<{ city: string }>();
  const displayCity = city ? cityDisplayName(city) : "All Locations";

  const { data: deals, isLoading } = useQuery({
    queryKey: ["deals", city],
    queryFn: async () => {
      let query = supabase.from("deals").select("*, dispensaries(name, slug, city)").eq("active", true);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={`Cannabis Deals in ${displayCity} | BudDash`}
        description={`Find the best cannabis deals and discounts in ${displayCity}. Daily specials, first-timer discounts, and more.`}
        canonical={city ? `/deals/${city}` : "/deals"}
      />
      <Navbar />
      <main className="pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Deals" },
              ...(city ? [{ label: displayCity }] : []),
            ]}
          />

          <div className="mt-6 mb-10">
            <div className="flex items-center gap-2 text-primary mb-2">
              <Tag className="w-5 h-5" />
              <span className="text-xs uppercase tracking-widest font-semibold" style={{ fontFamily: "var(--font-display)" }}>
                Deals & Specials
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground" style={{ fontFamily: "var(--font-display)" }}>
              Cannabis Deals in {displayCity}
            </h1>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 bg-secondary/30 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : deals && deals.length > 0 ? (
            <div className="space-y-4">
              {deals.map((deal) => (
                <div key={deal.id} className="bg-card border border-secondary rounded-xl p-6 hover:border-primary/30 transition-colors">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-foreground font-bold text-lg">{deal.title}</h3>
                      {deal.description && (
                        <p className="text-muted-foreground text-sm mt-1">{deal.description}</p>
                      )}
                      <div className="flex items-center gap-3 mt-3">
                        {deal.discount_percent && (
                          <Badge className="bg-primary/20 text-primary">{deal.discount_percent}% OFF</Badge>
                        )}
                        {deal.end_date && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            Ends {new Date(deal.end_date).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    {(deal as any).dispensaries && (
                      <Link
                        to={`/dispensary/${(deal as any).dispensaries.slug}`}
                        className="text-primary text-sm hover:underline shrink-0"
                      >
                        {(deal as any).dispensaries.name} →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <Tag className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>No active deals right now. Check back soon!</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default DealsPage;
