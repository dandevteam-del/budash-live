import logoImg from "@/assets/logo-buddash.png";

const Logo = ({ compact = false }: { compact?: boolean }) => {
  return (
    <img
      src={logoImg}
      alt="Buddash.ai"
      className={`${compact ? "h-14 w-auto" : "h-20 w-auto"} mix-blend-screen`}
      style={{ filter: "brightness(1.1) contrast(1.05)" }}
    />
  );
};

export default Logo;
