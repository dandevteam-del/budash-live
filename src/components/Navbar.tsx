import { useState } from "react";
import { Menu, X, MapPin, Phone, Clock } from "lucide-react";
import Logo from "./Logo";

const navLinks = [
  { label: "Home", href: "#" },
  { label: "Menu", href: "#menu" },
  { label: "About", href: "#about" },
  { label: "Locations", href: "#locations" },
  { label: "Contact", href: "#contact" },
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-b border-secondary">
      {/* Top bar */}
      <div className="bg-secondary/50 py-1.5 hidden md:block">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3 h-3" />
              Multiple Locations in MA
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="w-3 h-3" />
              (508) 555-0193
            </span>
          </div>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3 h-3" />
            Open Daily 9AM – 9PM
          </span>
        </div>
      </div>

      {/* Main nav */}
      <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="w-28">
          <Logo />
        </div>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="text-foreground/80 hover:text-primary text-xs uppercase tracking-[0.2em] font-medium transition-colors"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Order button */}
        <a
          href="#menu"
          className="hidden md:inline-block bg-primary text-primary-foreground px-6 py-2.5 text-xs font-semibold uppercase tracking-widest rounded hover:opacity-90 transition-opacity"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Order Now
        </a>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-foreground"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-card border-t border-secondary px-6 py-6 space-y-4">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block text-foreground/80 hover:text-primary text-sm uppercase tracking-[0.2em] font-medium"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {link.label}
            </a>
          ))}
          <a
            href="#menu"
            onClick={() => setMobileOpen(false)}
            className="block bg-primary text-primary-foreground px-6 py-3 text-center text-xs font-semibold uppercase tracking-widest rounded mt-4"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Order Now
          </a>
        </div>
      )}
    </header>
  );
};

export default Navbar;
