import heroImg from "@/assets/hero-main.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImg})` }}
      />
      <div className="absolute inset-0 bg-background/60" />

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <p
          className="text-primary text-sm uppercase tracking-[0.4em] mb-4"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Recreational & Medical Dispensaries in Massachusetts
        </p>
        <h1
          className="text-foreground text-5xl sm:text-6xl md:text-7xl font-bold uppercase leading-[1.1] tracking-wide mb-6"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Craft-Quality Massachusetts Cannabis
        </h1>
        <p className="text-muted-foreground text-lg sm:text-xl mb-10 max-w-xl mx-auto leading-relaxed">
          Premium flower, pre‑rolls, concentrates, edibles & vapes — cultivated with passion and precision.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="#menu"
            className="bg-primary text-primary-foreground px-10 py-4 text-sm font-semibold uppercase tracking-widest rounded hover:opacity-90 transition-opacity"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Shop Menu
          </a>
          <a
            href="#about"
            className="border border-foreground/40 text-foreground px-10 py-4 text-sm font-semibold uppercase tracking-widest rounded hover:bg-foreground/10 transition-colors"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Our Story
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
        <div className="w-px h-16 bg-gradient-to-b from-transparent to-primary/60" />
      </div>
    </section>
  );
};

export default HeroSection;
