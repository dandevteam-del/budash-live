import heroIndoor from "@/assets/hero-indoor.mp4";
import heroOutdoor from "@/assets/hero-outdoor.mp4";
import heroImg from "@/assets/hero-main.jpg";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback } from "react";

const VIDEOS = [heroIndoor, heroOutdoor];
const CYCLE_DURATION = 10_000; // ms per video

const HeroSection = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const cycle = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % VIDEOS.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(cycle, CYCLE_DURATION);
    return () => clearInterval(timer);
  }, [cycle]);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-32">
      {/* Video Background with crossfade */}
      {VIDEOS.map((src, i) => (
        <video
          key={i}
          autoPlay
          muted
          loop
          playsInline
          poster={i === 0 ? heroImg : undefined}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-[2000ms] ease-in-out"
          style={{ opacity: i === activeIndex ? 1 : 0 }}
        >
          <source src={src} type="video/mp4" />
        </video>
      ))}
      <div className="absolute inset-0 bg-background/60" />

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <motion.p
          className="text-primary text-sm uppercase tracking-[0.4em] mb-4"
          style={{ fontFamily: "var(--font-display)" }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Recreational & Medical Dispensaries in Michigan
        </motion.p>
        <motion.h1
          className="text-foreground text-5xl sm:text-6xl md:text-7xl font-bold uppercase leading-[1.1] tracking-wide mb-6"
          style={{ fontFamily: "var(--font-display)" }}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
        >
          Craft-Quality Michigan Cannabis
        </motion.h1>
        <motion.p
          className="text-muted-foreground text-lg sm:text-xl mb-10 max-w-xl mx-auto leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          Premium flower, pre‑rolls, concentrates, edibles & vapes — cultivated with passion and precision.
        </motion.p>
        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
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
        </motion.div>
      </div>

      {/* Video indicator dots */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-10 flex gap-2">
        {VIDEOS.map((_, i) => (
          <button
            key={i}
            onClick={() => setActiveIndex(i)}
            className={`w-2 h-2 rounded-full transition-all duration-500 ${
              i === activeIndex
                ? "bg-primary w-6"
                : "bg-foreground/30 hover:bg-foreground/50"
            }`}
            aria-label={i === 0 ? "Indoor cultivation" : "Outdoor cultivation"}
          />
        ))}
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
      >
        <div className="w-px h-16 bg-gradient-to-b from-transparent to-primary/60" />
      </motion.div>
    </section>
  );
};

export default HeroSection;
