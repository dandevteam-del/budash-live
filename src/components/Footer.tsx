import { MapPin, Phone, Clock, Mail } from "lucide-react";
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
              Premium craft cannabis, cultivated with care and passion.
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
              {["Home", "Menu", "About Us", "Rewards", "Careers"].map((link) => (
                <li key={link}>
                  <a href="#" className="hover:text-primary transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Locations */}
          <div id="locations">
            <h4
              className="text-foreground text-sm font-semibold uppercase tracking-widest mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Locations
            </h4>
            <ul className="space-y-3 text-muted-foreground text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                <span>93 Petro Drive, Ste 1<br />Westfield, MA 01085</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                <span>Mon – Sun: 9AM – 9PM</span>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                <span>(508) 555-0193</span>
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
                <span>info@theheirloomcollective.us</span>
              </li>
            </ul>
            <div className="mt-6">
              <a
                href="#menu"
                className="inline-block bg-primary text-primary-foreground px-6 py-2.5 text-xs font-semibold uppercase tracking-widest rounded hover:opacity-90 transition-opacity"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Shop Now
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-8 border-t border-secondary/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-muted-foreground text-xs">
            © {new Date().getFullYear()} The Heirloom Collective. All rights reserved.
          </p>
          <div className="flex gap-6 text-muted-foreground text-xs">
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
