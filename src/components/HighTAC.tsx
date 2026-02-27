import highTacImg from "@/assets/high-tac.jpg";

const HighTAC = () => {
  return (
    <section className="py-20 bg-secondary/20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Content - left on desktop */}
          <div>
            <p
              className="text-primary text-xs uppercase tracking-[0.4em] mb-3"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Maximum Potency
            </p>
            <h2
              className="text-foreground text-4xl sm:text-5xl font-bold uppercase tracking-wide mb-6 leading-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              High TAC
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-6">
              For the connoisseur seeking the highest potency flower available. Our High TAC selection 
              features strains testing at the top of their class, delivering maximum total active 
              cannabinoids for an unmatched experience.
            </p>

            {/* TAC stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { value: "30%+", label: "THC" },
                { value: "35%+", label: "Total TAC" },
                { value: "Top 1%", label: "Potency" },
              ].map((stat) => (
                <div key={stat.label} className="bg-card rounded-lg p-4 text-center border border-secondary/50">
                  <div
                    className="text-primary text-2xl font-bold mb-1"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-muted-foreground text-xs uppercase tracking-widest">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            <a
              href="#menu"
              className="inline-block bg-primary text-primary-foreground px-10 py-4 text-sm font-semibold uppercase tracking-widest rounded hover:opacity-90 transition-opacity"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Shop High TAC
            </a>
          </div>

          {/* Image - right on desktop */}
          <div className="relative rounded-lg overflow-hidden aspect-square order-first lg:order-last">
            <img
              src={highTacImg}
              alt="High TAC cannabis flower"
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HighTAC;
