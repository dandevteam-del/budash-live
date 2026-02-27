import product1 from "@/assets/product-1.jpg";
import product2 from "@/assets/product-2.jpg";
import product3 from "@/assets/product-3.jpg";
import product4 from "@/assets/product-4.jpg";

const products = [
  {
    name: "OG Kush",
    category: "Flower",
    type: "Indica",
    thc: "24%",
    price: "$45",
    image: product1,
  },
  {
    name: "Golden Cartridge",
    category: "Vape",
    type: "Hybrid",
    thc: "89%",
    price: "$55",
    image: product2,
  },
  {
    name: "Green Apple Gummies",
    category: "Edible",
    type: "Sativa",
    thc: "10mg",
    price: "$25",
    image: product3,
  },
  {
    name: "King Size Pre-Roll",
    category: "Pre-Roll",
    type: "Indica",
    thc: "28%",
    price: "$15",
    image: product4,
  },
];

const ShopCollection = () => {
  return (
    <section className="py-24 bg-secondary/20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-14 gap-4">
          <div>
            <p
              className="text-primary text-xs uppercase tracking-[0.4em] mb-3"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Featured Products
            </p>
            <h2
              className="text-foreground text-4xl sm:text-5xl font-bold uppercase tracking-wide"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Shop Our Collection
            </h2>
          </div>
          <a
            href="#menu"
            className="text-primary text-sm uppercase tracking-widest font-medium hover:opacity-80 transition-opacity border-b border-primary/40 pb-0.5"
            style={{ fontFamily: "var(--font-display)" }}
          >
            View All →
          </a>
        </div>

        {/* Product grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <a
              key={product.name}
              href="#"
              className="group bg-card rounded-lg overflow-hidden border border-secondary/50 hover:border-primary/30 transition-colors duration-300"
            >
              {/* Image */}
              <div className="relative aspect-square overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                {/* Type badge */}
                <span className="absolute top-3 left-3 bg-primary/90 text-primary-foreground text-[10px] uppercase tracking-widest font-semibold px-3 py-1 rounded-full">
                  {product.type}
                </span>
              </div>

              {/* Info */}
              <div className="p-5">
                <p className="text-muted-foreground text-xs uppercase tracking-widest mb-1">
                  {product.category}
                </p>
                <h3
                  className="text-foreground text-lg font-bold uppercase tracking-wide mb-3"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {product.name}
                </h3>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-xs">
                    THC: {product.thc}
                  </span>
                  <span
                    className="text-primary text-lg font-bold"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {product.price}
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ShopCollection;
