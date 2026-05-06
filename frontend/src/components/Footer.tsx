import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const Footer = () => {
  const [email, setEmail] = useState("");

  return (
    <footer className="bg-[#0B0F1A] border-t border-[#C9A96E]">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 pt-20 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
          {/* Logo + Tagline */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-block mb-6">
              <span className="font-display text-3xl font-400 text-[#F5F0E8]">
                Estately<span className="text-[#C9A96E]">.</span>
              </span>
            </Link>
            <p className="font-body text-sm text-[#8A8578] leading-relaxed mb-8 max-w-xs">
              Redefining the real estate experience through architectural
              precision and institutional-grade service.
            </p>
            <div className="flex items-center gap-6">
              {["Instagram", "LinkedIn", "Twitter"].map((social) => (
                <a
                  key={social}
                  href="#"
                  className="font-body text-[12px] text-[#8A8578] hover:text-[#C9A96E] transition-colors"
                >
                  {social}
                </a>
              ))}
            </div>
          </div>

          {/* Properties */}
          <div>
            <span className="section-label mb-6">Properties</span>
            <ul className="space-y-3">
              {[
                { label: "All Properties", to: "/properties" },
                { label: "Residences", to: "/properties?type=house" },
                { label: "Condominiums", to: "/properties?type=condo" },
                { label: "Commercial", to: "/properties?type=commercial" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="font-body text-sm text-[#8A8578] hover:text-[#C9A96E] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <span className="section-label mb-6">Company</span>
            <ul className="space-y-3">
              {[
                { label: "About Us", to: "/about" },
                { label: "Contact", to: "/contact" },
                { label: "Admin Portal", to: "/admin/login" },
                { label: "Careers", to: "#" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="font-body text-sm text-[#8A8578] hover:text-[#C9A96E] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <span className="section-label mb-6">Newsletter</span>
            <p className="font-body text-sm text-[#8A8578] mb-6">
              Receive curated insights on exceptional properties.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setEmail("");
              }}
              className="flex border border-[#C9A96E]/30 overflow-hidden"
            >
              <input
                type="email"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 px-4 py-3 bg-transparent font-body text-sm text-[#F5F0E8] placeholder:text-[#8A8578] outline-none border-none"
              />
              <button
                type="submit"
                className="px-4 py-3 bg-[#C9A96E] text-[#0B0F1A] hover:bg-[#b8983f] transition-colors"
              >
                <ArrowRight size={16} />
              </button>
            </form>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 border-t border-[rgba(201,169,110,0.1)] flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-body text-[12px] text-[#8A8578]">
            © 2026 Estately. All rights reserved.
          </p>
          <div className="flex items-center gap-8">
            <a href="#" className="font-body text-[12px] text-[#8A8578] hover:text-[#C9A96E] transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="font-body text-[12px] text-[#8A8578] hover:text-[#C9A96E] transition-colors">
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
