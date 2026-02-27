import mixMatchImg from "@/assets/mix-match.jpg";

const MixNMatch = () => {
  return (
    <section className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <div className="relative rounded-lg overflow-hidden aspect-square">
            <img
              src={mixMatchImg}
              alt="Mix N Match cannabis strains"
              className="w-full h-full object-cover"
              loading="lazy"
            />
            {/* Price badge */}
            <div className="absolute top-6 right-6 bg-primary text-primary-foreground rounded-full w-24 h-24 flex flex-col items-center justify-center">
              <span className="text-xs uppercase tracking-wider font-medium">From</span>
              <span
                className="text-2xl font-bold"
                style={{ fontFamily: "var(--font-display)" }}
              >
                $99
              </span>
              <span className="text-[10px] uppercase">½ oz</span>
            </div>
          </div>

          {/* Content */}
          <div>
            <p
              className="text-primary text-xs uppercase tracking-[0.4em] mb-3"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Special Offer
            </p>
            <h2
              className="text-foreground text-4xl sm:text-5xl font-bold uppercase tracking-wide mb-6 leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Mix N Match
              <br />
              <span className="text-primary">THC ½ O's</span>
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-6">
              Build your own half ounce with any combination of our premium flower strains. 
              Choose from our wide selection of Indica, Sativa, and Hybrid varieties to create 
              your perfect custom mix.
            </p>
            <ul className="space-y-3 mb-8">
              {[
                "Choose any strains from our menu",
                "Mix Indica, Sativa & Hybrid freely",
                "Available for Rec & Med patients",
                "Fresh selection updated daily",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3 text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <a
              href="#menu"
              className="inline-block bg-primary text-primary-foreground px-10 py-4 text-sm font-semibold uppercase tracking-widest rounded hover:opacity-90 transition-opacity"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Shop Mix N Match
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MixNMatch;
