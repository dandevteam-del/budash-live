import logoImg from "@/assets/logo-buddash.png";

const Logo = ({ compact = false }: { compact?: boolean }) => {
  return (
    <img
      src={logoImg}
      alt="Buddash.ai"
      className={compact ? "h-8 w-auto" : "h-12 w-auto"}
      
    />
  );
};

export default Logo;
