import logoImg from "@/assets/logo-buddash.png";

const Logo = ({ compact = false }: { compact?: boolean }) => {
  return (
    <img
      src={logoImg}
      alt="Bud Dash - Secure Transportation"
      className={`${compact ? "h-12" : "h-16"} w-auto flex-shrink-0 object-contain`}
    />
  );
};

export default Logo;
