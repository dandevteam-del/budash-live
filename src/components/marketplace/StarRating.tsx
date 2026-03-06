import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  reviewCount?: number;
}

const sizeMap = { sm: "w-3 h-3", md: "w-4 h-4", lg: "w-5 h-5" };
const textMap = { sm: "text-xs", md: "text-sm", lg: "text-base" };

const StarRating = ({ rating, size = "sm", showValue = true, reviewCount }: StarRatingProps) => {
  const stars = Array.from({ length: 5 }, (_, i) => i + 1);

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {stars.map((s) => (
          <Star
            key={s}
            className={`${sizeMap[size]} ${
              s <= Math.round(rating)
                ? "text-primary fill-primary"
                : "text-muted-foreground/30"
            }`}
          />
        ))}
      </div>
      {showValue && (
        <span className={`${textMap[size]} text-foreground font-semibold`}>
          {rating.toFixed(1)}
        </span>
      )}
      {reviewCount != null && (
        <span className={`${textMap[size]} text-muted-foreground`}>
          ({reviewCount.toLocaleString()})
        </span>
      )}
    </div>
  );
};

export default StarRating;
