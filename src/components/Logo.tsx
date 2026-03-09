import logoImg from "@/assets/logo-buddash.png";

const Logo = ({ compact = false }: { compact?: boolean }) => {
  return (
    <div
      className={`${compact ? "h-14" : "h-20"} aspect-square rounded-full overflow-hidden bg-background/80 flex items-center justify-center`}
    >
      <img
        src={logoImg}
        alt="Buddash.ai"
        className="h-full w-full object-contain mix-blend-multiply dark:mix-blend-screen dark:invert"
      />
    </div>
  );
};

export default Logo;
