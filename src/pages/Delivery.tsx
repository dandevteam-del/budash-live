import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Star, MapPin, Clock, Truck, Search, ChevronRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/seo/SEOHead";
import { useDispensaries } from "@/hooks/useDispensaries";
import OpenClosedBadge from "@/components/marketplace/OpenClosedBadge";
import DispensaryMap from "@/components/DispensaryMap";

type Filter = "all" | "delivery" | "pickup" | "top";

const FILTER_OPTIONS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "delivery", label: "Delivery" },
  { key: "pickup", label: "Pickup" },
  { key: "top", label: "Top Rated" },
];

const Delivery = () => {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<Filter>("all");
  const { data: dispensaries, isLoading } = useDispensaries();

  const filtered = useMemo(() => {
    let results = [...(dispensaries || [])];
    if (search.trim()) {
      const q = search.toLowerCase();
      results = results.filter(
        (d) => d.name.toLowerCase().includes(q) || d.city.toLowerCase().includes(q) ||
          d.short_description?.toLowerCase().includes(q)
      );
    }
    switch (activeFilter) {
      case "delivery": results = results.filter((d) => d.delivery_available); break;
      case "pickup": results = results.filter((d) => d.pickup_available); break;
      case "top": results = results.filter((d) => (d.rating ?? 0) >= 4.7); break;
    }
    return results;
  }, [dispensaries, search, activeFilter]);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Cannabis Delivery & Pickup | New Buffalo, MI | BudDash"
        description={`Order from ${dispensaries?.length || 0} New Buffalo dispensaries — delivery and pickup available. Compare menus, prices, and deals.`}
        canonical="/delivery"
      />
      <Navbar />
      <main className="pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h1 className="text-foreground text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-widest mb-4" style={{ fontFamily: "var(--font-display)" }}>
              Delivery & Pickup
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
              Order from {dispensaries?.length || 0} New Buffalo dispensaries
            </p>
          </div>

          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input type="text" placeholder="Search dispensaries..." value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-card border border-secondary rounded-lg pl-11 pr-4 py-3.5 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors" />
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {FILTER_OPTIONS.map((f) => (
              <button key={f.key} onClick={() => setActiveFilter(f.key)}
                className={`whitespace-nowrap px-5 py-2 rounded-full text-xs uppercase tracking-widest font-semibold transition-colors ${
                  activeFilter === f.key ? "bg-primary text-primary-foreground" : "bg-card border border-secondary/50 text-muted-foreground hover:text-foreground hover:border-primary/30"
                }`} style={{ fontFamily: "var(--font-display)" }}>
                {f.label}
              </button>
            ))}
          </div>

          {!isLoading && dispensaries && dispensaries.length > 0 && (
            <DispensaryMap dispensaries={dispensaries} />
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (<div key={i} className="h-56 bg-secondary/30 rounded-xl animate-pulse" />))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <Truck className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">No dispensaries match your search</p>
              <button onClick={() => { setSearch(""); setActiveFilter("all"); }} className="mt-4 text-primary text-sm underline">Clear all filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((d) => (
                <div key={d.id} className="group bg-card rounded-lg border border-secondary/50 hover:border-primary/30 transition-colors duration-300 flex flex-col">
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <Link to={`/dispensary/${d.slug}`} className="hover:text-primary transition-colors">
                        <h3 className="text-foreground text-lg font-bold uppercase tracking-wide leading-tight" style={{ fontFamily: "var(--font-display)" }}>{d.name}</h3>
                      </Link>
                      <OpenClosedBadge hoursJson={d.hours_json as Record<string, string> | null} />
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground text-xs mb-3">
                      <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span>{d.address_1 || `${d.city}, ${d.state}`}</span>
                    </div>
                    {d.rating != null && d.rating > 0 && (
                      <div className="flex items-center gap-2 mb-4">
                        <Star className="w-3.5 h-3.5 text-primary fill-primary" />
                        <span className="text-foreground text-sm font-bold" style={{ fontFamily: "var(--font-display)" }}>{d.rating.toFixed(1)}</span>
                        <span className="text-muted-foreground text-xs">({d.review_count?.toLocaleString()} reviews)</span>
                      </div>
                    )}
                    <div className="flex items-center gap-4 mb-4 text-xs">
                      {d.delivery_available && (
                        <div className="flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-primary" />
                          <span className="text-primary font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-display)" }}>
                            {d.delivery_fee === 0 ? "Free Delivery" : `$${d.delivery_fee} delivery`}
                          </span>
                        </div>
                      )}
                      {d.delivery_time && (
                        <>
                          <span className="text-muted-foreground/40">|</span>
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                            <span className="text-muted-foreground">{d.delivery_time}</span>
                          </div>
                        </>
                      )}
                    </div>
                    {d.short_description && (<p className="text-muted-foreground text-xs leading-relaxed mb-4 line-clamp-2">{d.short_description}</p>)}
                    <Link to={`/dispensary/${d.slug}`}
                      className="flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary px-4 py-3 rounded-lg text-xs font-semibold uppercase tracking-widest transition-colors mt-auto"
                      style={{ fontFamily: "var(--font-display)" }}>
                      View Menu <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="text-center mt-10">
            <p className="text-muted-foreground text-sm">
              Showing <span className="text-foreground font-semibold">{filtered.length}</span> of {dispensaries?.length || 0} dispensaries
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Delivery;
