import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import categoryFlower from "@/assets/category-flower.jpg";
import categoryVapes from "@/assets/category-vapes.jpg";
import categoryEdibles from "@/assets/category-edibles.jpg";
import categoryConcentrates from "@/assets/category-concentrates.jpg";
import categoryPrerolls from "@/assets/category-prerolls.jpg";

const categories = [
  { name: "Flower", image: categoryFlower, description: "Hand-trimmed premium buds" },
  { name: "Vapes", image: categoryVapes, description: "Pure oil cartridges" },
  { name: "Edibles", image: categoryEdibles, description: "Artisan-crafted treats" },
  { name: "Concentrates", image: categoryConcentrates, description: "Potent extracts" },
  { name: "Pre-Rolls", image: categoryPrerolls, description: "Ready to enjoy" },
];

const CategoryGrid = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = 320;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <section id="menu" className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header with arrows */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <p
              className="text-primary text-xs uppercase tracking-[0.4em] mb-3"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Browse Our Selection
            </p>
            <h2
              className="text-foreground text-4xl sm:text-5xl font-bold uppercase tracking-wide"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Shop by Category
            </h2>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={() => scroll("left")}
              className="w-10 h-10 rounded-full border border-foreground/20 flex items-center justify-center text-foreground/60 hover:text-foreground hover:border-primary/50 transition-colors"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="w-10 h-10 rounded-full border border-foreground/20 flex items-center justify-center text-foreground/60 hover:text-foreground hover:border-primary/50 transition-colors"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Sliding bar */}
      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto scrollbar-hide px-6 max-w-7xl mx-auto snap-x snap-mandatory pb-4"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {categories.map((cat) => (
          <a
            key={cat.name}
            href="#"
            className="group relative flex-shrink-0 w-[280px] sm:w-[300px] aspect-[3/4] overflow-hidden rounded-lg snap-start"
          >
            <img
              src={cat.image}
              alt={cat.name}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <h3
                className="text-foreground text-xl font-bold uppercase tracking-wide mb-1"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {cat.name}
              </h3>
              <p className="text-muted-foreground text-sm">{cat.description}</p>
            </div>
            <div className="absolute inset-0 border-2 border-transparent group-hover:border-primary/50 rounded-lg transition-colors duration-300" />
          </a>
        ))}
      </div>
    </section>
  );
};

export default CategoryGrid;
