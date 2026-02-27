import collectionImg from "@/assets/collection-hero.jpg";
import ScrollReveal from "./ScrollReveal";

const HeirloomCollection = () => {
  return (
    <section className="relative py-28 overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${collectionImg})` }}
      />
      <div className="absolute inset-0 bg-background/70" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        <ScrollReveal>
          <p
            className="text-primary text-xs uppercase tracking-[0.4em] mb-4"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Exclusive In-House Brand
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.1}>
          <h2
            className="text-foreground text-4xl sm:text-6xl font-bold uppercase tracking-wide mb-6 leading-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            The Heirloom Collection
          </h2>
        </ScrollReveal>
        <ScrollReveal delay={0.2}>
          <p className="text-muted-foreground text-lg sm:text-xl max-w-3xl mx-auto leading-relaxed mb-10">
            Our Heirloom lineup brings craft-quality flower, pre‑rolls, concentrates, edibles & vapes — 
            grown and crafted exclusively for The Heirloom Collective. Premium quality you won't find anywhere else.
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.3}>
          <a
            href="#menu"
            className="inline-block bg-primary text-primary-foreground px-10 py-4 text-sm font-semibold uppercase tracking-widest rounded hover:opacity-90 transition-opacity"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Explore the Collection
          </a>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default HeirloomCollection;
