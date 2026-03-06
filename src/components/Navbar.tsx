import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Marketplace", href: "/dispensaries/all" },
  { label: "Pricing", href: "/pricing" },
  { label: "For Dispensaries", href: "/for-dispensaries" },
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [hovered, setHovered] = useState(false);
  const lastScrollY = useRef(0);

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
      <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-0.5">
          <span
            className="text-foreground font-bold text-xl tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Buddash
          </span>
          <span
            className="font-bold text-xl"
            style={{ fontFamily: "var(--font-display)", color: "hsl(var(--primary))" }}
          >
            .ai
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <li key={link.label}>
              <Link
                to={link.href}
                className="text-foreground/80 hover:text-primary text-xs uppercase tracking-[0.2em] font-medium transition-colors"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <Link
          to="/signup"
          className="hidden md:inline-block bg-primary text-primary-foreground px-6 py-2.5 text-xs font-semibold uppercase tracking-widest rounded hover:brightness-110 transition-all"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Claim Your Listing
        </Link>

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
            <Link
              key={link.label}
              to={link.href}
              onClick={() => setMobileOpen(false)}
              className="block text-foreground/80 hover:text-primary text-sm uppercase tracking-[0.2em] font-medium"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/signup"
            onClick={() => setMobileOpen(false)}
            className="block bg-primary text-primary-foreground px-6 py-3 text-center text-xs font-semibold uppercase tracking-widest rounded mt-4"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Claim Your Listing
          </Link>
        </div>
      )}
    </header>
  );
};

export default Navbar;
