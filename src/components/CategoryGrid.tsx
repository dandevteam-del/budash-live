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
  return (
    <section id="menu" className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat, i) => (
            <a
              key={cat.name}
              href="#"
              className={`group relative overflow-hidden rounded-lg aspect-[4/3] ${
                i >= 3 ? "sm:col-span-1 lg:col-span-1" : ""
              } ${i === 3 ? "lg:col-start-1" : ""}`}
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3
                  className="text-foreground text-2xl font-bold uppercase tracking-wide mb-1"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {cat.name}
                </h3>
                <p className="text-muted-foreground text-sm">{cat.description}</p>
              </div>
              {/* Hover border */}
              <div className="absolute inset-0 border-2 border-transparent group-hover:border-primary/50 rounded-lg transition-colors duration-300" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryGrid;
