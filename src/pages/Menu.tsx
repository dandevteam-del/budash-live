import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, Filter, ArrowLeft, Leaf, Flame } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Product {
  id: string;
  name: string;
  brand: string | null;
  category: string;
  subcategory: string | null;
  strain_type: string | null;
  thc_percentage: number | null;
  cbd_percentage: number | null;
  price: number;
  weight: string | null;
  description: string | null;
  image_url: string | null;
  in_stock: boolean;
  stock_quantity: number;
  featured: boolean;
}

const CATEGORIES = ["All", "Flower", "Vapes", "Edibles", "Pre-Rolls", "Concentrates", "Topicals", "Tinctures"];
const STRAIN_FILTERS = ["All", "Indica", "Sativa", "Hybrid", "CBD"];

const Menu = () => {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(searchParams.get("category") || "All");
  const [activeStrain, setActiveStrain] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("featured", { ascending: false })
        .order("name");
      if (!error && data) setProducts(data as Product[]);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  const filtered = products.filter((p) => {
    if (activeCategory !== "All" && p.category !== activeCategory) return false;
    if (activeStrain !== "All" && p.strain_type !== activeStrain) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.brand?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const strainColor = (type: string | null) => {
    switch (type) {
      case "Indica": return "bg-purple-500/20 text-purple-300";
      case "Sativa": return "bg-green-500/20 text-green-300";
      case "Hybrid": return "bg-amber-500/20 text-amber-300";
      case "CBD": return "bg-blue-500/20 text-blue-300";
      default: return "bg-muted text-muted-foreground";
    }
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
            <h1 className="text-foreground text-4xl sm:text-5xl font-bold uppercase tracking-wide" style={{ fontFamily: "var(--font-display)" }}>
              Full Menu
            </h1>
          </div>
          <p className="text-muted-foreground mb-10 ml-9">Browse our complete selection of premium cannabis products</p>

          {/* Search + Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search products or brands..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-card border border-secondary rounded-lg pl-10 pr-4 py-3 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>
          </div>

          {/* Category tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-xs uppercase tracking-widest font-semibold transition-colors ${
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-secondary text-muted-foreground hover:text-foreground hover:border-primary/30"
                }`}
                style={{ fontFamily: "var(--font-display)" }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Strain filter */}
          <div className="flex gap-2 mb-10">
            {STRAIN_FILTERS.map((strain) => (
              <button
                key={strain}
                onClick={() => setActiveStrain(strain)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                  activeStrain === strain
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {strain}
              </button>
            ))}
          </div>

          {/* Results count */}
          <p className="text-muted-foreground text-sm mb-6">
            {filtered.length} product{filtered.length !== 1 ? "s" : ""} found
          </p>

          {/* Product grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-card rounded-lg border border-secondary/50 overflow-hidden animate-pulse">
                  <div className="aspect-square bg-secondary/30" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 bg-secondary/30 rounded w-1/3" />
                    <div className="h-4 bg-secondary/30 rounded w-2/3" />
                    <div className="h-3 bg-secondary/30 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <Leaf className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">No products match your filters</p>
              <button onClick={() => { setActiveCategory("All"); setActiveStrain("All"); setSearch(""); }} className="mt-4 text-primary text-sm underline">
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filtered.map((product) => (
                <div
                  key={product.id}
                  className={`group bg-card rounded-lg overflow-hidden border transition-colors duration-300 ${
                    product.in_stock ? "border-secondary/50 hover:border-primary/30" : "border-secondary/30 opacity-60"
                  }`}
                >
                  {/* Image placeholder */}
                  <div className="relative aspect-square bg-secondary/20 flex items-center justify-center overflow-hidden">
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                    ) : (
                      <Leaf className="w-16 h-16 text-primary/20" />
                    )}
                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex gap-2">
                      {product.strain_type && (
                        <span className={`text-[10px] uppercase tracking-widest font-semibold px-3 py-1 rounded-full ${strainColor(product.strain_type)}`}>
                          {product.strain_type}
                        </span>
                      )}
                    </div>
                    {product.featured && (
                      <span className="absolute top-3 right-3 bg-primary/90 text-primary-foreground text-[10px] uppercase tracking-widest font-semibold px-2 py-1 rounded-full flex items-center gap-1">
                        <Flame className="w-3 h-3" /> Featured
                      </span>
                    )}
                    {!product.in_stock && (
                      <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                        <span className="text-foreground text-sm font-bold uppercase tracking-widest" style={{ fontFamily: "var(--font-display)" }}>
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-muted-foreground text-xs uppercase tracking-widest">{product.category}</p>
                      {product.subcategory && (
                        <>
                          <span className="text-muted-foreground/40 text-xs">•</span>
                          <p className="text-muted-foreground text-xs">{product.subcategory}</p>
                        </>
                      )}
                    </div>
                    <h3 className="text-foreground text-lg font-bold uppercase tracking-wide mb-1" style={{ fontFamily: "var(--font-display)" }}>
                      {product.name}
                    </h3>
                    {product.brand && (
                      <p className="text-muted-foreground text-xs mb-3">{product.brand}</p>
                    )}
                    {product.description && (
                      <p className="text-muted-foreground text-xs leading-relaxed mb-3 line-clamp-2">{product.description}</p>
                    )}
                    <div className="flex items-center justify-between">
                      <div className="flex gap-3 text-xs text-muted-foreground">
                        {product.thc_percentage !== null && product.thc_percentage > 0 && (
                          <span>THC: {product.thc_percentage}%</span>
                        )}
                        {product.cbd_percentage !== null && product.cbd_percentage > 0 && (
                          <span>CBD: {product.cbd_percentage}%</span>
                        )}
                      </div>
                      <span className="text-primary text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>
                        ${Number(product.price).toFixed(0)}
                      </span>
                    </div>
                    {product.weight && (
                      <p className="text-muted-foreground/60 text-[10px] uppercase tracking-widest mt-2">{product.weight}</p>
                    )}
                    {product.in_stock && product.stock_quantity <= 10 && product.stock_quantity > 0 && (
                      <p className="text-amber-400 text-[10px] uppercase tracking-widest mt-2 font-semibold">
                        Only {product.stock_quantity} left
                      </p>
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
