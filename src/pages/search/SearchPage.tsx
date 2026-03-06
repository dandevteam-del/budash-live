import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/seo/SEOHead";
import SearchBar from "@/components/search/SearchBar";
import DispensaryCard from "@/components/marketplace/DispensaryCard";
import { useDispensaries } from "@/hooks/useDispensaries";
import { useProducts } from "@/hooks/useProducts";

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);

  const { data: dispensaries } = useDispensaries();
  const { data: products } = useProducts({ search: query, limit: 20 });

  const filteredDispensaries = dispensaries?.filter(
    (d) =>
      d.name.toLowerCase().includes(query.toLowerCase()) ||
      d.description?.toLowerCase().includes(query.toLowerCase()) ||
      d.city.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={query ? `Search: ${query} | BudDash` : "Search | BudDash"}
        description={`Search for dispensaries, products, strains, and deals in Southwest Michigan.`}
        noindex
      />
      <Navbar />
      <main className="pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          <h1
            className="text-2xl font-bold text-foreground mb-6"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Search
          </h1>

          <SearchBar
            placeholder="Search dispensaries, products, strains..."
            className="max-w-2xl mb-10"
            size="lg"
            onSearch={setQuery}
          />

          {query && (
            <>
              {/* Dispensary Results */}
              {filteredDispensaries && filteredDispensaries.length > 0 && (
                <section className="mb-12">
                  <h2 className="text-lg font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-display)" }}>
                    Dispensaries ({filteredDispensaries.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredDispensaries.slice(0, 6).map((d) => (
                      <DispensaryCard key={d.id} dispensary={d} />
                    ))}
                  </div>
                </section>
              )}

              {/* Product Results */}
              {products && products.length > 0 && (
                <section>
                  <h2 className="text-lg font-bold text-foreground mb-4" style={{ fontFamily: "var(--font-display)" }}>
                    Products ({products.length})
                  </h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {products.map((p) => (
                      <div key={p.id} className="bg-card border border-secondary rounded-lg p-4">
                        <p className="text-foreground text-sm font-medium truncate">{p.name}</p>
                        <p className="text-muted-foreground text-xs">{p.category}</p>
                        <p className="text-primary font-semibold text-sm mt-1">${p.price}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {(!filteredDispensaries || filteredDispensaries.length === 0) &&
                (!products || products.length === 0) && (
                  <div className="text-center py-16 text-muted-foreground">
                    <p>No results found for "{query}"</p>
                  </div>
                )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SearchPage;
