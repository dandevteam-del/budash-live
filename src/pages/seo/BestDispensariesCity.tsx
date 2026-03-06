import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Star, MapPin, Clock, ArrowRight } from "lucide-react";

const CITY_META: Record<string, { name: string; state: string; description: string }> = {
  "new-buffalo-mi": { name: "New Buffalo", state: "MI", description: "Top-rated dispensaries in New Buffalo, Michigan — just off I-94 near the Indiana border." },
  "three-oaks-mi": { name: "Three Oaks", state: "MI", description: "Best cannabis dispensaries in Three Oaks, Michigan's scenic southwest corridor." },
  "buchanan-mi": { name: "Buchanan", state: "MI", description: "Top dispensaries in Buchanan, MI serving the South Bend/Indiana border region." },
  "niles-mi": { name: "Niles", state: "MI", description: "Best-rated dispensaries in Niles, Michigan — close to the Indiana border." },
  "dowagiac-mi": { name: "Dowagiac", state: "MI", description: "Top cannabis dispensaries in Dowagiac, SW Michigan." },
};

const BestDispensariesCity = () => {
  const { city } = useParams<{ city: string }>();
  const meta = city ? CITY_META[city] : null;
  const cityName = meta?.name || city?.replace(/-mi$/, "").replace(/-/g, " ") || "SW Michigan";

  const { data: dispensaries, isLoading } = useQuery({
    queryKey: ["best-dispensaries", city],
    queryFn: async () => {
      const { data } = await supabase
        .from("dispensaries")
        .select("id, name, slug, city, state, rating, review_count, description, address_1, recreational_available, medical_available, delivery_available")
        .ilike("city", `%${cityName}%`)
        .order("rating", { ascending: false })
        .limit(10);
      return data || [];
    },
    enabled: !!cityName,
  });

  const pageTitle = `Best Dispensaries in ${cityName}, MI (${new Date().getFullYear()})`;
  const pageDesc = meta?.description || `Find the best-rated cannabis dispensaries in ${cityName}, Michigan. Compare menus, deals, and hours.`;

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: pageTitle,
    description: pageDesc,
    itemListElement: (dispensaries || []).map((d, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "LocalBusiness",
        name: d.name,
        description: d.description,
        address: { "@type": "PostalAddress", addressLocality: d.city, addressRegion: d.state },
        aggregateRating: d.rating ? { "@type": "AggregateRating", ratingValue: d.rating, reviewCount: d.review_count || 0 } : undefined,
      },
    })),
  };

  return (
    <>
      <Helmet>
        <title>{pageTitle} | Buddash.ai</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={`https://buddash.ai/best-dispensaries/${city}`} />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>

      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="mb-8">
            <p className="text-primary text-sm font-semibold uppercase tracking-wider mb-2">SW Michigan Cannabis</p>
            <h1 className="text-4xl font-bold text-foreground mb-3" style={{ fontFamily: "var(--font-display)" }}>
              Best Dispensaries in {cityName}, MI
            </h1>
            <p className="text-muted-foreground">{pageDesc}</p>
          </div>

          {isLoading ? (
            <div className="space-y-4">{[1,2,3].map((i) => <div key={i} className="h-32 bg-secondary/30 rounded-xl animate-pulse" />)}</div>
          ) : dispensaries && dispensaries.length > 0 ? (
            <div className="space-y-4">
              {dispensaries.map((d, i) => (
                <Link key={d.id} to={`/dispensary/${d.slug}`} className="block bg-card border border-secondary rounded-xl p-6 hover:border-primary/40 transition-colors group">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 font-bold text-primary" style={{ fontFamily: "var(--font-display)" }}>
                      #{i + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-3 mb-1">
                        <h2 className="text-foreground font-bold text-lg group-hover:text-primary transition-colors" style={{ fontFamily: "var(--font-display)" }}>{d.name}</h2>
                        {d.rating && (
                          <span className="flex items-center gap-1 text-yellow-400 text-sm shrink-0">
                            <Star className="w-4 h-4 fill-current" /> {Number(d.rating).toFixed(1)}
                            <span className="text-muted-foreground text-xs">({d.review_count || 0})</span>
                          </span>
                        )}
                      </div>
                      {d.address_1 && (
                        <p className="text-muted-foreground text-sm flex items-center gap-1 mb-2">
                          <MapPin className="w-3.5 h-3.5" /> {d.address_1}
                        </p>
                      )}
                      {d.description && <p className="text-muted-foreground text-sm line-clamp-2">{d.description}</p>}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {d.recreational_available && <span className="text-xs bg-secondary/50 text-muted-foreground px-2 py-0.5 rounded-full">Recreational</span>}
                        {d.medical_available && <span className="text-xs bg-secondary/50 text-muted-foreground px-2 py-0.5 rounded-full">Medical</span>}
                        {d.delivery_available && <span className="text-xs bg-secondary/50 text-muted-foreground px-2 py-0.5 rounded-full">Delivery</span>}
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-1" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <p className="font-medium mb-2">No dispensaries listed yet for {cityName}</p>
              <Link to="/" className="text-primary hover:underline text-sm">Browse all dispensaries</Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default BestDispensariesCity;
