import { MapPin, Phone, Clock, Mail, Truck } from "lucide-react";
import Logo from "./Logo";
import SocialIcons from "./SocialIcons";

const Footer = () => {
  return (
    <footer id="contact" className="bg-card border-t border-secondary">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-1 flex flex-col items-start gap-4">
            <div className="w-28">
              <Logo />
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              SW Michigan's cannabis marketplace — dispensaries, deals, menus, and online ordering across the corridor.
            </p>
            <SocialIcons />
          </div>

          {/* Quick Links */}
          <div>
            <h4
              className="text-foreground text-sm font-semibold uppercase tracking-widest mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Quick Links
            </h4>
            <ul className="space-y-3 text-muted-foreground text-sm">
              {[
                { label: "Menu", href: "/menu" },
                { label: "Delivery", href: "/delivery" },
                { label: "Shop", href: "#shop" },
                { label: "About", href: "#about" },
              ].map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-primary transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Service Area */}
          <div id="locations">
            <h4
              className="text-foreground text-sm font-semibold uppercase tracking-widest mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Service Area
            </h4>
            <ul className="space-y-5 text-muted-foreground text-sm">
              <li>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                  <span>New Buffalo, MI 49117<br />& surrounding areas</span>
                </div>
              </li>
              <li>
                <div className="flex items-start gap-2">
                  <Truck className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                  <span>16+ licensed dispensaries<br />across SW Michigan</span>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                <span>Delivery: 9 AM – 9 PM daily</span>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4
              className="text-foreground text-sm font-semibold uppercase tracking-widest mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Contact
            </h4>
            <ul className="space-y-3 text-muted-foreground text-sm">
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                <span>hello@buddash.ai</span>
              </li>
            </ul>
            <div className="mt-6">
              <a
                href="/delivery"
                className="inline-block bg-primary text-primary-foreground px-6 py-2.5 text-xs font-semibold uppercase tracking-widest rounded hover:opacity-90 transition-opacity"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Order Now
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-8 border-t border-secondary/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-muted-foreground text-xs">
            &copy; {new Date().getFullYear()} Buddash.ai. All rights reserved. SW Michigan cannabis marketplace.
          </p>
          <div className="flex gap-6 text-muted-foreground text-xs">
            <a href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="/terms" className="hover:text-primary transition-colors">Terms of Use</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
