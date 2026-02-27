import logo93 from "@/assets/logo-93.png";

const Logo = ({ compact = false }: { compact?: boolean }) => {
  const size = compact ? "w-12 h-12" : "w-28 h-28";

  return (
    <div className="flex flex-col items-center gap-1">
      <img
        src={logo93}
        alt="93Petro logo"
        className={`${size} object-contain`}
      />
      {!compact && (
        <span
          className="text-foreground tracking-[0.35em] text-sm font-medium uppercase"
          style={{ fontFamily: "var(--font-display)" }}
        >
          93 Petro
        </span>
      )}
    </div>
  );
};

export default Logo;
