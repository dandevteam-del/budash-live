const Logo = ({ compact = false }: { compact?: boolean }) => {
  const svgSize = compact ? "w-12 h-12" : "w-36 h-36";
  const idSuffix = compact ? "-c" : "";

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 200 200"
        className={svgSize}
        aria-label="93Petro logo"
      >
        <defs>
          {/* Top arch: left-to-right, sweeps upward */}
          <path
            id={`arch-top${idSuffix}`}
            d="M 25,110 A 80,80 0 0,1 175,110"
            fill="none"
          />
          {/* Bottom arch: left-to-right, sweeps downward — text reads correctly */}
          <path
            id={`arch-bot${idSuffix}`}
            d="M 40,140 A 68,68 0 0,0 160,140"
            fill="none"
          />
        </defs>

        {/* Outer double circle */}
        <circle cx="100" cy="100" r="92" fill="none" stroke="hsl(60, 10%, 90%)" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="86" fill="none" stroke="hsl(60, 10%, 90%)" strokeWidth="0.5" />

        {/* Arched text top: NINETY THREE */}
        <text
          fill="hsl(60, 10%, 90%)"
          fontSize="12.5"
          fontFamily="'Oswald', sans-serif"
          fontWeight="500"
          letterSpacing="5"
          textAnchor="middle"
        >
          <textPath href={`#arch-top${idSuffix}`} startOffset="50%">
            NINETY THREE
          </textPath>
        </text>

        {/* Center monogram: 93 */}
        <g transform="translate(100, 100)" fill="hsl(60, 10%, 90%)">
          {/* Decorative diamonds */}
          <rect x="-42" y="-5" width="7" height="7" transform="rotate(45 -38.5 -1.5)" />
          <rect x="35" y="-5" width="7" height="7" transform="rotate(45 38.5 -1.5)" />

          {/* Decorative lines */}
          <line x1="-28" y1="0" x2="-18" y2="0" stroke="hsl(60, 10%, 90%)" strokeWidth="1" />
          <line x1="18" y1="0" x2="28" y2="0" stroke="hsl(60, 10%, 90%)" strokeWidth="1" />

          {/* 93 */}
          <text
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="44"
            fontFamily="'Oswald', sans-serif"
            fontWeight="700"
            letterSpacing="4"
          >
            93
          </text>
        </g>

        {/* Small fuel pump icon */}
        <g transform="translate(100, 135)" fill="hsl(60, 10%, 90%)" opacity="0.85">
          <rect x="-5" y="-4" width="10" height="8" rx="1" />
          <rect x="-3" y="-7" width="6" height="3.5" rx="0.5" fill="none" stroke="hsl(60, 10%, 90%)" strokeWidth="0.7" />
          <rect x="5" y="-2" width="2.5" height="5" rx="0.5" />
          <line x1="7.5" y1="-2" x2="10" y2="-5.5" stroke="hsl(60, 10%, 90%)" strokeWidth="0.8" />
        </g>

        {/* Bottom arched text: PETRO — path sweeps downward so text reads right-side up */}
        <text
          fill="hsl(60, 10%, 90%)"
          fontSize="13"
          fontFamily="'Oswald', sans-serif"
          fontWeight="500"
          letterSpacing="10"
          textAnchor="middle"
        >
          <textPath href={`#arch-bot${idSuffix}`} startOffset="50%">
            PETRO
          </textPath>
        </text>
      </svg>
    </div>
  );
};

export default Logo;
