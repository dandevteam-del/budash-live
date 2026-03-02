import ScrollReveal from "./ScrollReveal";

const AboutSection = () => {
  return (
    <section id="about" className="py-24 bg-secondary/30">
      <div className="max-w-5xl mx-auto px-6 text-center">
        <ScrollReveal>
          <p className="text-primary text-xs uppercase tracking-[0.4em] mb-3" style={{ fontFamily: "var(--font-display)" }}>Our Story</p>
          <h2 className="text-foreground text-4xl sm:text-5xl font-bold uppercase tracking-wide mb-8" style={{ fontFamily: "var(--font-display)" }}>Rooted in Tradition</h2>
        </ScrollReveal>
        <ScrollReveal delay={0.1}>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl mx-auto mb-6">
            93 Petro brings together the best dispensaries in New Buffalo, Michigan into one seamless delivery platform.
            Browse real menus with real prices from 15 licensed dispensaries — flower, edibles, concentrates, vapes,
            and more — all delivered to your door.
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.2}>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl mx-auto mb-10">
            Every product on our shelves is carefully selected and tested to ensure the highest standards 
            of purity, potency, and flavor. We're proud to serve our Michigan community with transparency and integrity.
          </p>
        </ScrollReveal>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-16">
          {[
            { value: "15", label: "Dispensaries" },
            { value: "227+", label: "Products" },
            { value: "21+", label: "Age Verified" },
          ].map((stat, i) => (
            <ScrollReveal key={stat.label} delay={0.3 + i * 0.1}>
              <div className="text-center">
                <div className="text-primary text-4xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>{stat.value}</div>
                <div className="text-muted-foreground text-sm uppercase tracking-widest">{stat.label}</div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
