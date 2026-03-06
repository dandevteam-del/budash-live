import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

interface InternalLinksProps {
  currentCity?: string;
  currentCategory?: string;
  className?: string;
}

const CITIES = ["new-buffalo", "three-oaks", "buchanan", "niles", "dowagiac"];
const CATEGORIES = ["flower", "vapes", "edibles", "concentrates", "pre-rolls"];

const displayName = (slug: string) =>
  slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

const InternalLinks = ({ currentCity, currentCategory, className = "" }: InternalLinksProps) => {
  const otherCities = CITIES.filter((c) => c !== currentCity);
  const otherCategories = CATEGORIES.filter((c) => c !== currentCategory);

  return (
    <section className={`border-t border-secondary pt-12 ${className}`}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* City links */}
        <div>
          <h3 className="text-foreground font-bold text-sm uppercase tracking-wider mb-4" style={{ fontFamily: "var(--font-display)" }}>
            Dispensaries by City
          </h3>
          <div className="space-y-2">
            {otherCities.slice(0, 5).map((c) => (
              <Link key={c} to={`/dispensaries/${c}`} className="flex items-center gap-2 text-muted-foreground text-sm hover:text-primary transition-colors">
                <ArrowRight className="w-3 h-3" />{displayName(c)}, MI
              </Link>
            ))}
          </div>
        </div>

        {/* Category links */}
        <div>
          <h3 className="text-foreground font-bold text-sm uppercase tracking-wider mb-4" style={{ fontFamily: "var(--font-display)" }}>
            Browse by Category
          </h3>
          <div className="space-y-2">
            {otherCategories.map((c) => (
              <Link key={c} to={`/category/${c}/${currentCity || "new-buffalo"}`} className="flex items-center gap-2 text-muted-foreground text-sm hover:text-primary transition-colors">
                <ArrowRight className="w-3 h-3" />{displayName(c)}
              </Link>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <div>
          <h3 className="text-foreground font-bold text-sm uppercase tracking-wider mb-4" style={{ fontFamily: "var(--font-display)" }}>
            Quick Links
          </h3>
          <div className="space-y-2">
            <Link to={`/compare/${currentCity || "new-buffalo"}`} className="flex items-center gap-2 text-muted-foreground text-sm hover:text-primary transition-colors">
              <ArrowRight className="w-3 h-3" />Price Comparison
            </Link>
            <Link to={`/deals/${currentCity || "new-buffalo"}`} className="flex items-center gap-2 text-muted-foreground text-sm hover:text-primary transition-colors">
              <ArrowRight className="w-3 h-3" />Latest Deals
            </Link>
            <Link to="/search" className="flex items-center gap-2 text-muted-foreground text-sm hover:text-primary transition-colors">
              <ArrowRight className="w-3 h-3" />Search Products
            </Link>
            <Link to="/menu" className="flex items-center gap-2 text-muted-foreground text-sm hover:text-primary transition-colors">
              <ArrowRight className="w-3 h-3" />Full Menu
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InternalLinks;
