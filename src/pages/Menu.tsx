import { useState, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, ArrowLeft, Leaf, Filter, Store } from "lucide-react";
import {
  DISPENSARIES,
  getAllProducts,
  getProducts,
  getCategories,
  type Product,
  type Dispensary,
} from "@/data/dispensaries";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Menu = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispensarySlug = searchParams.get("dispensary") || "all";
  const [activeCategory, setActiveCategory] = useState(searchParams.get("category") || "All");
  const [search, setSearch] = useState("");

  // Get products based on dispensary filter
  const allProducts = useMemo<Product[]>(() => {
    if (dispensarySlug === "all") return getAllProducts();
    return getProducts(dispensarySlug);
  }, [dispensarySlug]);

  // Active dispensary info (if filtered)
  const activeDispensary = useMemo<Dispensary | undefined>(() => {
    if (dispensarySlug === "all") return undefined;
    return DISPENSARIES.find((d) => d.slug === dispensarySlug);
  }, [dispensarySlug]);

  // Build dynamic category list from available products
  const categories = useMemo<string[]>(() => {
    const cats = [...new Set(allProducts.map((p) => p.category))].sort();
    return ["All", ...cats];
  }, [allProducts]);

  // Reset category if it doesn't exist in the current product set
  const safeCategory = categories.includes(activeCategory) ? activeCategory : "All";

  // Filter products
  const filtered = useMemo<Product[]>(() => {
    return allProducts.filter((p) => {
      if (safeCategory !== "All" && p.category !== safeCategory) return false;
      if (
        search &&
        !p.name.toLowerCase().includes(search.toLowerCase()) &&
        !p.description.toLowerCase().includes(search.toLowerCase()) &&
        !p.dispensaryName.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      return true;
    });
  }, [allProducts, safeCategory, search]);

  // Dispensary filter handler
  const handleDispensaryChange = (slug: string) => {
    const params = new URLSearchParams(searchParams);
    if (slug === "all") {
      params.delete("dispensary");
    } else {
      params.set("dispensary", slug);
    }
    setSearchParams(params);
    setActiveCategory("All");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          {/* Header */}
          <div className="flex items-center gap-4 mb-2">
            <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1
              className="text-foreground text-4xl sm:text-5xl font-bold uppercase tracking-wide"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {activeDispensary ? activeDispensary.name : "Full Menu"}
            </h1>
          </div>
          <p className="text-muted-foreground mb-6 ml-9">
            {activeDispensary
              ? `${activeDispensary.address} \u00B7 ${activeDispensary.phone}`
              : "Browse products from all 15 New Buffalo dispensaries"}
          </p>

          {/* Dispensary info header when filtered */}
          {activeDispensary && (
            <div className="bg-card border border-secondary/50 rounded-lg p-5 mb-8 ml-9">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 shrink-0">
                  <Store className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2">
                    {activeDispensary.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    <span className="text-xs text-muted-foreground">
                      {activeDispensary.hours}
                    </span>
                    <span className="text-xs text-muted-foreground/40">&bull;</span>
                    <span className={`text-xs font-semibold ${activeDispensary.isOpen ? "text-green-400" : "text-red-400"}`}>
                      {activeDispensary.isOpen ? "Open Now" : "Closed"}
                    </span>
                    <span className="text-xs text-muted-foreground/40">&bull;</span>
                    <span className="text-xs text-primary font-semibold">
                      {activeDispensary.productCount} products
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDispensaryChange("all")}
                  className="text-xs text-primary hover:text-primary/80 underline whitespace-nowrap transition-colors"
                >
                  View all dispensaries
                </button>
              </div>
            </div>
          )}

          {/* Search + Dispensary Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search products, dispensaries..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-card border border-secondary rounded-lg pl-10 pr-4 py-3 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <select
                value={dispensarySlug}
                onChange={(e) => handleDispensaryChange(e.target.value)}
                className="appearance-none bg-card border border-secondary rounded-lg pl-10 pr-10 py-3 text-foreground text-sm focus:outline-none focus:border-primary/50 transition-colors cursor-pointer min-w-[220px]"
              >
                <option value="all">All Dispensaries</option>
                {DISPENSARIES.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
              {/* Dropdown chevron */}
              <svg
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Category tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-10 scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-xs uppercase tracking-widest font-semibold transition-colors ${
                  safeCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-secondary text-muted-foreground hover:text-foreground hover:border-primary/30"
                }`}
                style={{ fontFamily: "var(--font-display)" }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Results count */}
          <p className="text-muted-foreground text-sm mb-6">
            {filtered.length} product{filtered.length !== 1 ? "s" : ""} found
            {dispensarySlug !== "all" && activeDispensary && (
              <span>
                {" "}at <span className="text-primary">{activeDispensary.name}</span>
              </span>
            )}
          </p>

          {/* Product grid */}
          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <Leaf className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">No products match your filters</p>
              <button
                onClick={() => {
                  setActiveCategory("All");
                  setSearch("");
                  handleDispensaryChange("all");
                }}
                className="mt-4 text-primary text-sm underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filtered.map((product) => (
                <div
                  key={product.id}
                  className="group bg-card rounded-lg overflow-hidden border border-secondary/50 hover:border-primary/30 transition-colors duration-300"
                >
                  {/* Image placeholder */}
                  <div className="relative aspect-square bg-secondary/20 flex items-center justify-center overflow-hidden">
                    <Leaf className="w-16 h-16 text-primary/20 transition-transform duration-500 group-hover:scale-110" />
                    {/* Category badge */}
                    <div className="absolute top-3 left-3">
                      <span className="text-[10px] uppercase tracking-widest font-semibold px-3 py-1 rounded-full bg-primary/15 text-primary">
                        {product.category}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-5">
                    <p className="text-muted-foreground text-xs uppercase tracking-widest mb-1">
                      {product.category}
                    </p>
                    <h3
                      className="text-foreground text-lg font-bold uppercase tracking-wide mb-1"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {product.name}
                    </h3>
                    {product.description && (
                      <p className="text-muted-foreground text-xs leading-relaxed mb-3 line-clamp-2">
                        {product.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className="text-primary text-lg font-bold"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {product.priceDisplay}
                      </span>
                    </div>
                    {product.weight && (
                      <p className="text-muted-foreground/60 text-[10px] uppercase tracking-widest mb-2">
                        {product.weight}
                      </p>
                    )}
                    {/* Dispensary attribution */}
                    <div className="flex items-center gap-1.5 pt-2 border-t border-secondary/30">
                      <Store className="w-3 h-3 text-muted-foreground/50 shrink-0" />
                      <Link
                        to={`/menu?dispensary=${product.dispensarySlug}`}
                        className="text-muted-foreground text-[11px] hover:text-primary transition-colors truncate"
                      >
                        {product.dispensaryName}
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Menu;
