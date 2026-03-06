import { Link } from "react-router-dom";
import { Star, MapPin, Clock, Truck, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface DispensaryCardProps {
  dispensary: {
    slug: string;
    name: string;
    short_description?: string | null;
    address_1?: string | null;
    city: string;
    state: string;
    rating?: number | null;
    review_count?: number | null;
    recreational_available: boolean;
    medical_available: boolean;
    delivery_available: boolean;
    pickup_available: boolean;
    delivery_fee?: number | null;
    delivery_time?: string | null;
    logo_url?: string | null;
    featured: boolean;
    verification_status: string;
  };
}

const DispensaryCard = ({ dispensary }: DispensaryCardProps) => {
  const d = dispensary;

  return (
    <Link
      to={`/dispensary/${d.slug}`}
      className="group block bg-card border border-secondary rounded-xl overflow-hidden hover:border-primary/40 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5"
    >
      {/* Header */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3
                className="text-foreground font-bold text-sm uppercase tracking-wider truncate"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {d.name}
              </h3>
              {d.featured && (
                <Badge variant="outline" className="border-primary text-primary text-[10px] shrink-0">
                  Featured
                </Badge>
              )}
            </div>
            {d.short_description && (
              <p className="text-muted-foreground text-xs line-clamp-2 mt-1">
                {d.short_description}
              </p>
            )}
          </div>
          {d.verification_status === "verified" && (
            <Shield className="w-4 h-4 text-primary shrink-0 ml-2" />
          )}
        </div>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-muted-foreground text-xs mb-3">
          <MapPin className="w-3 h-3 shrink-0" />
          <span className="truncate">{d.address_1 || `${d.city}, ${d.state}`}</span>
        </div>

        {/* Rating */}
        {d.rating != null && d.rating > 0 && (
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-primary fill-primary" />
              <span className="text-foreground text-sm font-semibold">{d.rating.toFixed(1)}</span>
            </div>
            {d.review_count != null && d.review_count > 0 && (
              <span className="text-muted-foreground text-xs">
                ({d.review_count.toLocaleString()} reviews)
              </span>
            )}
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5">
          {d.recreational_available && (
            <Badge variant="secondary" className="text-[10px]">REC</Badge>
          )}
          {d.medical_available && (
            <Badge variant="secondary" className="text-[10px]">MED</Badge>
          )}
          {d.pickup_available && (
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Clock className="w-2.5 h-2.5" /> Pickup
            </span>
          )}
          {d.delivery_available && (
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Truck className="w-2.5 h-2.5" />
              Delivery{d.delivery_fee === 0 ? " (Free)" : d.delivery_fee ? ` ($${d.delivery_fee})` : ""}
            </span>
          )}
        </div>
      </div>

      {/* Footer CTA */}
      <div className="border-t border-secondary/50 px-5 py-3 bg-secondary/20 group-hover:bg-primary/10 transition-colors">
        <span
          className="text-primary text-xs font-semibold uppercase tracking-widest"
          style={{ fontFamily: "var(--font-display)" }}
        >
          View Menu →
        </span>
      </div>
    </Link>
  );
};

export default DispensaryCard;
