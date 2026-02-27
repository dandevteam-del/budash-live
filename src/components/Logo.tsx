const Logo = ({ compact = false }: { compact?: boolean }) => {
  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <svg viewBox="0 0 200 100" className="w-20 h-auto" aria-label="The Heirloom Collective logo">
          <defs>
            <path id="arch-sm" d="M 20,90 A 80,80 0 0,1 180,90" fill="none" />
          </defs>
          <text
            fill="hsl(60, 10%, 90%)"
            fontSize="16"
            fontFamily="'Oswald', sans-serif"
            fontWeight="500"
            letterSpacing="6"
            textAnchor="middle"
          >
            <textPath href="#arch-sm" startOffset="50%">
              THE HEIRLOOM
            </textPath>
          </text>
          <g transform="translate(100, 62)" fill="hsl(60, 10%, 90%)">
            <rect x="-32" y="-4" width="6" height="6" transform="rotate(45 -29 -1)" />
            <rect x="26" y="-4" width="6" height="6" transform="rotate(45 29 -1)" />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="28"
              fontFamily="'Oswald', sans-serif"
              fontWeight="700"
              letterSpacing="2"
            >
              HC
            </text>
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <svg viewBox="0 0 200 100" className="w-44 h-auto" aria-label="The Heirloom Collective logo">
        <defs>
          <path id="arch" d="M 20,90 A 80,80 0 0,1 180,90" fill="none" />
        </defs>
        <text
          fill="hsl(60, 10%, 90%)"
          fontSize="16"
          fontFamily="'Oswald', sans-serif"
          fontWeight="500"
          letterSpacing="6"
          textAnchor="middle"
        >
          <textPath href="#arch" startOffset="50%">
            THE HEIRLOOM
          </textPath>
        </text>
        <g transform="translate(100, 62)" fill="hsl(60, 10%, 90%)">
          <rect x="-32" y="-4" width="6" height="6" transform="rotate(45 -29 -1)" />
          <rect x="26" y="-4" width="6" height="6" transform="rotate(45 29 -1)" />
          <text
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="28"
            fontFamily="'Oswald', sans-serif"
            fontWeight="700"
            letterSpacing="2"
          >
            HC
          </text>
        </g>
      </svg>
      <span
        className="text-foreground tracking-[0.35em] text-sm font-medium"
        style={{ fontFamily: "var(--font-display)" }}
      >
        COLLECTIVE
      </span>
    </div>
  );
};

export default Logo;
