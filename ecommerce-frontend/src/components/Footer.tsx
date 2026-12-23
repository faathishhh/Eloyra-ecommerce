
import { Link } from "react-router-dom";
import SocialLinks from "./SocialLinks";
import { Mail, Phone, MapPin } from "lucide-react";

function Footer() {
  return (
    <footer className="bg-[#10261f] text-white">
      <div className="mx-auto max-w-7xl px-6 py-10 sm:px-8">
        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <h2 className="font-serif text-3xl tracking-wider text-[#d4af37]">
              ELYORA
            </h2>

            <p className="mt-3 max-w-xs text-sm leading-6 text-white/65">
              Discover elegance in every detail. Experience timeless style
              with ELYORA.
            </p>

            <div className="mt-4">
              <SocialLinks />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[#d4af37]">
              Quick Links
            </h3>

            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link to="/" className="hover:text-white">Home</Link></li>
              <li><Link to="/products" className="hover:text-white">Shop All</Link></li>
              <li><Link to="/categories" className="hover:text-white">Categories</Link></li>
              <li><Link to="/wishlist" className="hover:text-white">My Wishlist</Link></li>
              <li><Link to="/orders" className="hover:text-white">My Orders</Link></li>
              <li><Link to="/profile" className="hover:text-white">My Account</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[#d4af37]">
              Customer Care
            </h3>

            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
              <li><Link to="/orders" className="hover:text-white">Order Details</Link></li>
              <li><Link to="/contact" className="hover:text-white">Help & Support</Link></li>
              <li><Link to="/contact" className="hover:text-white">Feedback</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-[#d4af37]">
              Contact Us
            </h3>

            <ul className="space-y-3 text-sm text-white/70">
              <li className="flex items-center gap-3">
                <MapPin size={16} className="shrink-0 text-[#d4af37]" />
                Kerala, India
              </li>

              <li className="flex items-center gap-3">
                <Mail size={16} className="shrink-0 text-[#d4af37]" />
                <a href="mailto:support@elyora.com" className="hover:text-white">
                  support@elyora.com
                </a>
              </li>

              <li className="flex items-center gap-3">
                <Phone size={16} className="shrink-0 text-[#d4af37]" />
                <a href="tel:+910000000000" className="hover:text-white">
                  +91 00000 00000
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-8 border-t border-white/15 pt-5">
          <div className="flex flex-col items-center justify-between gap-4 text-center text-xs text-white/60 md:flex-row md:text-left">
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
              <a
                href="https://speedine.in/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#d4af37]"
              >
                Privacy Policy
              </a>

              <span className="text-white/30">|</span>

              <a
                href="https://speedine.in/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#d4af37]"
              >
                Terms & Conditions
              </a>

              <span className="text-white/30">|</span>

              <a
                href="https://speedine.in/return"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#d4af37]"
              >
                Return & Refund Policy
              </a>
            </div>

            <p>© 2026 ELYORA. All rights reserved.</p>

            <p>
              Powered by{" "}
              <a
                href="https://extechnology.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white hover:text-[#d4af37]"
              >
                extechnology
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
