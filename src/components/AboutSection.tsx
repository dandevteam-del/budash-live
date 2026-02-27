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
            In our state-of-the-art facility, The Heirloom Collective combines world-class genetics with an incredibly 
            talented cultivation and processing team. Our innovative cultivation technique does not use foliar or pesticides — 
            we focus on optimal climate and microbial root-environment to maintain plant health naturally.
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.2}>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl mx-auto mb-10">
            Every product on our shelves is carefully selected and tested to ensure the highest standards 
            of purity, potency, and flavor. We're proud to serve our Massachusetts community with transparency and integrity.
          </p>
        </ScrollReveal>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-16">
          {[
            { value: "100%", label: "Lab Tested" },
            { value: "Local", label: "Craft Growers" },
            { value: "Daily", label: "Fresh Selection" },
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
