const AboutSection = () => {
  return (
    <section id="about" className="py-24 bg-secondary/30">
      <div className="max-w-5xl mx-auto px-6 text-center">
        <p
          className="text-primary text-xs uppercase tracking-[0.4em] mb-3"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Our Story
        </p>
        <h2
          className="text-foreground text-4xl sm:text-5xl font-bold uppercase tracking-wide mb-8"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Rooted in Tradition
        </h2>
        <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl mx-auto mb-6">
          At The Heirloom Collective, we believe in honoring the plant and the people who cultivate it. 
          Our commitment to quality starts at the seed and extends through every step of the growing process. 
          We work with local growers who share our passion for clean, sustainable cultivation practices.
        </p>
        <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl mx-auto mb-10">
          Every product on our shelves is carefully selected and tested to ensure the highest standards 
          of purity, potency, and flavor. We're proud to serve our community with transparency and integrity.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-16">
          {[
            { value: "100%", label: "Lab Tested" },
            { value: "Local", label: "Craft Growers" },
            { value: "Daily", label: "Fresh Selection" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div
                className="text-primary text-4xl font-bold mb-2"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {stat.value}
              </div>
              <div className="text-muted-foreground text-sm uppercase tracking-widest">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
