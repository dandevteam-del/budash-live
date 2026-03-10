import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, X, MapPin, ChevronDown, ShoppingCart } from "lucide-react";
import Logo from "./Logo";
import { useCart } from "./CartContext";

const locations = [
  {
    name: "The Bloomery",
    shortName: "Bloomery",
    address: "New Buffalo, MI 49117",
    city: "New Buffalo, MI",
    types: ["Rec"],
  },
  {
    name: "Jars Cannabis",
    shortName: "Jars",
    address: "15600 Red Arrow Hwy",
    city: "New Buffalo, MI 49117",
    types: ["Rec"],
  },
  {
    name: "Pinnacle Emporium",
    shortName: "Pinnacle",
    address: "16906 Red Arrow Hwy",
    city: "New Buffalo, MI 49117",
    types: ["Med", "Rec"],
  },
];

const navLinks = [
  { label: "Menu", href: "/menu" },
  { label: "Delivery", href: "/delivery" },
  { label: "Shop", href: "#shop" },
  { label: "About", href: "#about" },
];

const Navbar = () => {
  const { itemCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [hovered, setHovered] = useState(false);
  const lastScrollY = useRef(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLocationOpen(false);
      }
    };
    if (locationOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [locationOpen]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY.current && currentScrollY > 80) {
        setVisible(false);
      } else {
        setVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-b border-secondary transition-transform duration-300 ${
        visible || hovered ? "translate-y-0" : "-translate-y-full"
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Top bar - Pre-orders + location */}
      <div className="bg-secondary/50 py-1.5 hidden md:block">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="text-primary font-semibold">Pre-Orders Open</span>
            <span className="text-muted-foreground/60">•</span>
            <span>Order Before 7:30PM</span>
          </div>
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setLocationOpen(!locationOpen)}
              className="flex items-center gap-1.5 hover:text-foreground transition-colors"
            >
              <MapPin className="w-3 h-3" />
              <span className="font-medium uppercase tracking-wider" style={{ fontFamily: "var(--font-display)" }}>Find a store</span>
              <ChevronDown className="w-3 h-3" />
            </button>
            {locationOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-card border border-secondary rounded-lg shadow-xl overflow-hidden z-50">
                {locations.map((loc) => (
                  <div key={loc.shortName} className="p-4 border-b border-secondary/50 last:border-0 hover:bg-secondary/30 transition-colors">
                    <h4
                      className="text-foreground text-xs font-bold uppercase tracking-wider mb-1"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {loc.shortName}
                    </h4>
                    <p className="text-muted-foreground text-xs">{loc.address}</p>
                    <p className="text-muted-foreground text-xs mb-2">{loc.city}</p>
                    <div className="flex gap-2">
                      {loc.types.map((type) => (
                        <a
                          key={type}
                          href={`/menu?type=${type.toLowerCase()}`}
                          className="text-[10px] font-semibold uppercase tracking-wider bg-primary/20 text-primary px-2 py-0.5 rounded hover:bg-primary/30 transition-colors"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          Shop {type}
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main nav */}
      <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Logo compact />

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <li key={link.label}>
              {link.href.startsWith("/") ? (
                <a
                  href={link.href}
                  className="text-foreground/80 hover:text-primary text-xs uppercase tracking-[0.2em] font-medium transition-colors"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {link.label}
                </a>
              ) : (
                <a
                  href={link.href}
                  className="text-foreground/80 hover:text-primary text-xs uppercase tracking-[0.2em] font-medium transition-colors"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {link.label}
                </a>
              )}
            </li>
          ))}
        </ul>

        {/* Cart icon */}
        <button
          onClick={openCart}
          className="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Open cart"
        >
          <ShoppingCart className="w-5 h-5" />
          {itemCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
              {itemCount > 9 ? "9+" : itemCount}
            </span>
          )}
        </button>

        {/* Order button */}
        <a
          href="/menu"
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
          {/* Mobile locations */}
          <div className="pt-4 border-t border-secondary/50">
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3" style={{ fontFamily: "var(--font-display)" }}>Locations</p>
            {locations.map((loc) => (
              <div key={loc.shortName} className="mb-3">
                <p className="text-foreground text-sm font-semibold">{loc.shortName}</p>
                <p className="text-muted-foreground text-xs">{loc.address}, {loc.city}</p>
              </div>
            ))}
          </div>
          <a
            href="/menu"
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
