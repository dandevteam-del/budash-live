import { Link } from "react-router-dom";
import { Twitter, Instagram, Linkedin, Zap } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-card border-t border-secondary">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-1 flex flex-col items-start gap-4">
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
            <p className="text-muted-foreground text-sm leading-relaxed">
              The AI-powered platform for cannabis dispensaries. Zeus AI handles your budtender chat, SEO, lead capture, and analytics — 24/7.
            </p>
            {/* Social */}
            <div className="flex gap-3 mt-1">
              {[
                { href: "https://twitter.com/buddash_ai", icon: Twitter, label: "Twitter" },
                { href: "https://instagram.com/buddash.ai", icon: Instagram, label: "Instagram" },
                { href: "https://linkedin.com/company/buddash-ai", icon: Linkedin, label: "LinkedIn" },
              ].map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-secondary/80 transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Platform */}
          <div>
            <h4
              className="text-foreground text-sm font-semibold uppercase tracking-widest mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Platform
            </h4>
            <ul className="space-y-3 text-muted-foreground text-sm">
              {[
                { label: "Marketplace", href: "/dispensaries/all" },
                { label: "For Dispensaries", href: "/for-dispensaries" },
                { label: "Pricing", href: "/pricing" },
                { label: "Blog", href: "#" },
                { label: "API", href: "#" },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Product */}
          <div>
            <h4
              className="text-foreground text-sm font-semibold uppercase tracking-widest mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Product
            </h4>
            <ul className="space-y-3 text-muted-foreground text-sm">
              {[
                { label: "Zeus AI Budtender", href: "#" },
                { label: "SEO Automation", href: "#" },
                { label: "Lead Capture", href: "#" },
                { label: "Analytics", href: "#" },
                { label: "Power Dialer", href: "#" },
              ].map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-primary transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4
              className="text-foreground text-sm font-semibold uppercase tracking-widest mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Legal
            </h4>
            <ul className="space-y-3 text-muted-foreground text-sm">
              {[
                { label: "Privacy Policy", href: "#" },
                { label: "Terms of Use", href: "#" },
                { label: "Cookie Policy", href: "#" },
              ].map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-primary transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <Link
                to="/signup"
                className="inline-block bg-primary text-primary-foreground px-6 py-2.5 text-xs font-semibold uppercase tracking-widest rounded hover:brightness-110 transition-all"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Claim Your Listing
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-8 border-t border-secondary/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-muted-foreground text-xs">
            &copy; {new Date().getFullYear()} Buddash.ai. All rights reserved.
          </p>
          <p className="text-muted-foreground text-xs flex items-center gap-1.5">
            Powered by Zeus AI
            <Zap className="w-3 h-3 text-primary" />
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
