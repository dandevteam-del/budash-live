import logoImg from "@/assets/logo-buddash.png";

const Logo = ({ compact = false }: { compact?: boolean }) => {
  return (
    <div
      className={`${compact ? "h-12 w-12" : "h-16 w-16"} rounded-full overflow-hidden border-2 border-primary/30 shadow-lg flex-shrink-0`}
    >
      <img
        src={logoImg}
        alt="Buddash.ai"
        className="h-full w-full object-cover"
      />
    </div>
  );
};

export default Logo;
