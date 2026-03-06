import { useState, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, ArrowLeft, Leaf, Filter, Store } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/seo/SEOHead";
import AddToCartButton from "@/components/AddToCartButton";
import { useProducts, useCategories } from "@/hooks/useProducts";
import { useDispensaries } from "@/hooks/useDispensaries";

const Menu = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispensarySlug = searchParams.get("dispensary") || "all";
  const categoryParam = searchParams.get("category") || "All";
  const [activeCategory, setActiveCategory] = useState(categoryParam);
  const [search, setSearch] = useState("");

  const { data: allDispensaries } = useDispensaries();
  const activeDispensary = useMemo(() => {
    if (dispensarySlug === "all") return undefined;
    return allDispensaries?.find((d) => d.slug === dispensarySlug);
  }, [dispensarySlug, allDispensaries]);

  const { data: dbProducts, isLoading } = useProducts({
    dispensaryId: activeDispensary?.id,
    category: activeCategory !== "All" ? activeCategory : undefined,
    search: search || undefined,
  });
  const { data: dbCategories } = useCategories();

  const categories = useMemo(() => {
    const cats = dbCategories?.map((c) => c.name) || [];
    return ["All", ...cats];
  }, [dbCategories]);

  const safeCategory = categories.includes(activeCategory) ? activeCategory : "All";

  const handleDispensaryChange = (slug: string) => {
    const params = new URLSearchParams(searchParams);
    if (slug === "all") params.delete("dispensary");
    else params.set("dispensary", slug);
    setSearchParams(params);
    setActiveCategory("All");
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={activeDispensary ? `${activeDispensary.name} Menu | BudDash` : "Full Menu | All Dispensaries | BudDash"}
        description={activeDispensary
          ? `Browse the full menu at ${activeDispensary.name} in ${activeDispensary.city}, ${activeDispensary.state}.`
          : "Browse cannabis products from all New Buffalo dispensaries. Compare prices and find the best deals."}
        canonical={activeDispensary ? `/menu?dispensary=${activeDispensary.slug}` : "/menu"}
      />
      <Navbar />
      <main className="pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-4 mb-2">
            <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors"><ArrowLeft className="w-5 h-5" /></Link>
            <h1 className="text-foreground text-4xl sm:text-5xl font-bold uppercase tracking-wide" style={{ fontFamily: "var(--font-display)" }}>
              {activeDispensary ? activeDispensary.name : "Full Menu"}
            </h1>
          </div>
          <p className="text-muted-foreground mb-6 ml-9">
            {activeDispensary
              ? `${activeDispensary.address_1 || activeDispensary.city} · ${activeDispensary.phone || ""}`
              : `Browse products from all ${allDispensaries?.length || 0} New Buffalo dispensaries`}
          </p>

          {activeDispensary && (
            <div className="bg-card border border-secondary/50 rounded-lg p-5 mb-8 ml-9">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 shrink-0">
                  <Store className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2">{activeDispensary.description}</p>
                </div>
                <button onClick={() => handleDispensaryChange("all")} className="text-xs text-primary hover:text-primary/80 underline whitespace-nowrap transition-colors">
                  View all dispensaries
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input type="text" placeholder="Search products, brands..." value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-card border border-secondary rounded-lg pl-10 pr-4 py-3 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors" />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <select value={dispensarySlug} onChange={(e) => handleDispensaryChange(e.target.value)}
                className="appearance-none bg-card border border-secondary rounded-lg pl-10 pr-10 py-3 text-foreground text-sm focus:outline-none focus:border-primary/50 transition-colors cursor-pointer min-w-[220px]">
                <option value="all">All Dispensaries</option>
                {allDispensaries?.map((d) => (<option key={d.id} value={d.slug}>{d.name}</option>))}
              </select>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 mb-10 scrollbar-hide">
            {categories.map((cat) => (
              <button key={cat} onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-xs uppercase tracking-widest font-semibold transition-colors ${
                  safeCategory === cat ? "bg-primary text-primary-foreground" : "bg-card border border-secondary text-muted-foreground hover:text-foreground hover:border-primary/30"
                }`} style={{ fontFamily: "var(--font-display)" }}>
                {cat}
              </button>
            ))}
          </div>

          <p className="text-muted-foreground text-sm mb-6">
            {dbProducts?.length || 0} product{(dbProducts?.length || 0) !== 1 ? "s" : ""} found
            {activeDispensary && (<span> at <span className="text-primary">{activeDispensary.name}</span></span>)}
          </p>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (<div key={i} className="h-64 bg-secondary/30 rounded-xl animate-pulse" />))}
            </div>
          ) : !dbProducts || dbProducts.length === 0 ? (
            <div className="text-center py-20">
              <Leaf className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">No products match your filters</p>
              <button onClick={() => { setActiveCategory("All"); setSearch(""); handleDispensaryChange("all"); }} className="mt-4 text-primary text-sm underline">Clear all filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {dbProducts.map((p) => (
                <div key={p.id} className="group bg-card rounded-lg overflow-hidden border border-secondary/50 hover:border-primary/30 transition-colors duration-300">
                  <div className="relative aspect-square bg-secondary/20 flex items-center justify-center overflow-hidden">
                    <Leaf className="w-16 h-16 text-primary/20 transition-transform duration-500 group-hover:scale-110" />
                    <div className="absolute top-3 left-3">
                      <span className="text-[10px] uppercase tracking-widest font-semibold px-3 py-1 rounded-full bg-primary/15 text-primary">{p.category}</span>
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="text-muted-foreground text-xs uppercase tracking-widest mb-1">{p.category}</p>
                    <h3 className="text-foreground text-lg font-bold uppercase tracking-wide mb-1" style={{ fontFamily: "var(--font-display)" }}>{p.name}</h3>
                    {p.description && (<p className="text-muted-foreground text-xs leading-relaxed mb-3 line-clamp-2">{p.description}</p>)}
                    <div className="flex items-center justify-between mb-2">
                      {p.sale_price ? (
                        <div className="flex items-center gap-2">
                          <span className="text-primary text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>${p.sale_price}</span>
                          <span className="text-muted-foreground text-sm line-through">${p.price}</span>
                        </div>
                      ) : (
                        <span className="text-primary text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>${p.price}</span>
                      )}
                    </div>
                    {p.weight && (<p className="text-muted-foreground/60 text-[10px] uppercase tracking-widest mb-2">{p.weight}</p>)}
                    {p.in_stock !== false && (
                      <AddToCartButton
                        item={{
                          product_id: p.id,
                          name: p.name,
                          price: Number(p.sale_price || p.price),
                          weight: p.weight || undefined,
                          category: p.category || undefined,
                          dispensary_id: p.dispensary_id,
                          dispensary_name: activeDispensary?.name,
                        }}
                        className="w-full justify-center mt-2"
                      />
                    )}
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
