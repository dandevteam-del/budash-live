import { Facebook, Instagram, Youtube } from "lucide-react";

const SocialIcons = () => {
  return (
    <div className="flex items-center gap-5">
      <a
        href="https://www.facebook.com/buddash.ai"
        target="_blank"
        rel="noopener noreferrer"
        className="text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Facebook"
      >
        <Facebook className="w-5 h-5" />
      </a>
      <a
        href="https://www.instagram.com/buddash.ai"
        target="_blank"
        rel="noopener noreferrer"
        className="text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Instagram"
      >
        <Instagram className="w-5 h-5" />
      </a>
      <a
        href="https://www.youtube.com/channel/UCcNTwhDU4m6uYq9nPadrVkw"
        target="_blank"
        rel="noopener noreferrer"
        className="text-muted-foreground hover:text-foreground transition-colors"
        aria-label="YouTube"
      >
        <Youtube className="w-5 h-5" />
      </a>
    </div>
  );
};

export default SocialIcons;
