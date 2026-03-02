import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Star, MapPin, Clock, Truck, Phone, ExternalLink, Search, ChevronRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { DISPENSARIES, getProducts } from "@/data/dispensaries";

type Filter = "all" | "open" | "free" | "top";

const FILTER_OPTIONS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "open", label: "Open Now" },
  { key: "free", label: "Free Delivery" },
  { key: "top", label: "Top Rated" },
];

const Delivery = () => {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    let results = [...DISPENSARIES];

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      results = results.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.address.toLowerCase().includes(q) ||
          d.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Category filter
    switch (activeFilter) {
      case "open":
        results = results.filter((d) => d.isOpen);
        break;
      case "free":
        results = results.filter((d) => d.deliveryFee === 0);
        break;
      case "top":
        results = results.filter((d) => d.rating >= 4.7);
        break;
    }

    return results;
  }, [search, activeFilter]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-6">

          {/* ── Header ────────────────────────────────────────── */}
          <div className="text-center mb-12">
            <h1
              className="text-foreground text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-widest mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Delivery
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
              Order from {DISPENSARIES.length} New Buffalo dispensaries — delivered to your door
            </p>
          </div>

          {/* ── Search ────────────────────────────────────────── */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search dispensaries by name, address, or tags..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-card border border-secondary rounded-lg pl-11 pr-4 py-3.5 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>
          </div>

          {/* ── Filter pills ──────────────────────────────────── */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {FILTER_OPTIONS.map((f) => (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                className={`whitespace-nowrap px-5 py-2 rounded-full text-xs uppercase tracking-widest font-semibold transition-colors ${
                  activeFilter === f.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-secondary/50 text-muted-foreground hover:text-foreground hover:border-primary/30"
                }`}
                style={{ fontFamily: "var(--font-display)" }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* ── Dispensary grid ────────────────────────────────── */}
          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <Truck className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">No dispensaries match your search</p>
              <button
                onClick={() => {
                  setSearch("");
                  setActiveFilter("all");
                }}
                className="mt-4 text-primary text-sm underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((dispensary) => {
                const products = getProducts(dispensary.slug);
                const firstHighlight = dispensary.menuHighlights[0] || "";

                return (
                  <div
                    key={dispensary.slug}
                    className="group bg-card rounded-lg border border-secondary/50 hover:border-primary/30 transition-colors duration-300 flex flex-col"
                  >
                    {/* Card body */}
                    <div className="p-6 flex-1 flex flex-col">

                      {/* Top row: name + open/closed badge */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <Link
                          to={`/menu?dispensary=${dispensary.slug}`}
                          className="hover:text-primary transition-colors"
                        >
                          <h3
                            className="text-foreground text-lg font-bold uppercase tracking-wide leading-tight"
                            style={{ fontFamily: "var(--font-display)" }}
                          >
                            {dispensary.name}
                          </h3>
                        </Link>
                        <span
                          className={`shrink-0 text-[10px] uppercase tracking-widest font-semibold px-2.5 py-1 rounded-full ${
                            dispensary.isOpen
                              ? "bg-green-500/15 text-green-400"
                              : "bg-red-500/15 text-red-400"
                          }`}
                        >
                          {dispensary.isOpen ? "Open" : "Closed"}
                        </span>
                      </div>

                      {/* Address */}
                      <div className="flex items-center gap-2 text-muted-foreground text-xs mb-3">
                        <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>{dispensary.address}</span>
                      </div>

                      {/* Rating + reviews */}
                      <div className="flex items-center gap-2 mb-4">
                        <div className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-primary fill-primary" />
                          <span
                            className="text-foreground text-sm font-bold"
                            style={{ fontFamily: "var(--font-display)" }}
                          >
                            {dispensary.rating.toFixed(1)}
                          </span>
                        </div>
                        <span className="text-muted-foreground/60 text-xs">•</span>
                        <span className="text-muted-foreground text-xs">
                          {dispensary.reviewCount.toLocaleString()} reviews
                        </span>
                      </div>

                      {/* Delivery info row */}
                      <div className="flex items-center gap-4 mb-4 text-xs">
                        <div className="flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-primary" />
                          {dispensary.deliveryFee === 0 ? (
                            <span className="text-primary font-semibold uppercase tracking-wider" style={{ fontFamily: "var(--font-display)" }}>
                              Free Delivery
                            </span>
                          ) : (
                            <span className="text-muted-foreground">
                              ${dispensary.deliveryFee.toFixed(2)} delivery
                              {dispensary.freeDeliveryMin && (
                                <span className="text-muted-foreground/60"> · Free over ${dispensary.freeDeliveryMin}</span>
                              )}
                            </span>
                          )}
                        </div>
                        <span className="text-muted-foreground/40">|</span>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                          <span className="text-muted-foreground">{dispensary.deliveryTime}</span>
                        </div>
                      </div>

                      {/* Description / first menu highlight */}
                      {firstHighlight && (
                        <p className="text-muted-foreground text-xs leading-relaxed mb-4 line-clamp-2">
                          {firstHighlight}
                        </p>
                      )}

                      {/* Tags */}
                      {dispensary.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {dispensary.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] uppercase tracking-widest font-medium bg-secondary/30 text-muted-foreground px-2.5 py-1 rounded-full"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Product count */}
                      <p className="text-muted-foreground/60 text-[10px] uppercase tracking-widest mt-auto mb-4">
                        {products.length} products available
                      </p>

                      {/* CTA */}
                      <Link
                        to={`/menu?dispensary=${dispensary.slug}`}
                        className="flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary px-4 py-3 rounded-lg text-xs font-semibold uppercase tracking-widest transition-colors"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        View Menu
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Results count ─────────────────────────────────── */}
          <div className="text-center mt-10">
            <p className="text-muted-foreground text-sm">
              Showing{" "}
              <span className="text-foreground font-semibold">{filtered.length}</span>{" "}
              of {DISPENSARIES.length} dispensar{DISPENSARIES.length !== 1 ? "ies" : "y"}
            </p>
          </div>

        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Delivery;
