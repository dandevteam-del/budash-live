import { useState } from "react";
import Logo from "./Logo";
import SocialIcons from "./SocialIcons";
import heroBg from "@/assets/hero-bg.jpg";

const AgeGate = ({ onVerified }: { onVerified: () => void }) => {
  const [denied, setDenied] = useState(false);

  return (
    <div className="relative min-h-screen w-full flex flex-col">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroBg})` }}
      />
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-background/30" />

      {/* Centered card */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4">
        <div className="bg-card/95 backdrop-blur-sm rounded-xl px-8 py-12 sm:px-16 sm:py-14 max-w-lg w-full flex flex-col items-center gap-8">
          <Logo />
          <SocialIcons />

          {denied ? (
            <div className="text-center">
              <h1
                className="text-foreground text-2xl sm:text-3xl font-bold uppercase leading-tight tracking-wide"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Sorry, you must be 21 or older to visit this site.
              </h1>
            </div>
          ) : (
            <>
              <h1
                className="text-foreground text-3xl sm:text-4xl font-bold uppercase text-center leading-tight tracking-wide"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Are you at least 21 or a qualified patient?
              </h1>

              <div className="flex gap-4">
                <button
                  onClick={onVerified}
                  className="bg-primary text-primary-foreground px-8 py-3 text-sm font-semibold uppercase tracking-widest rounded hover:opacity-90 transition-opacity"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Yes I Am
                </button>
                <button
                  onClick={() => setDenied(true)}
                  className="border border-foreground text-foreground px-8 py-3 text-sm font-semibold uppercase tracking-widest rounded hover:bg-foreground/10 transition-colors"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  No, Not Yet
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Dark footer bar */}
      <div className="relative z-10 h-16 bg-background/90 backdrop-blur-sm" />
    </div>
  );
};

export default AgeGate;
