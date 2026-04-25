import { Link } from "react-router-dom";
import { Instagram, Twitter, Linkedin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-white border-t border-border">
      {/* Gold accent top stripe */}
      <div className="h-[3px] bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />

      <div className="max-w-7xl mx-auto px-6 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-14 mb-14">

          {/* Brand */}
          <div className="lg:col-span-1">
            <h3 className="font-serif text-2xl font-bold text-foreground mb-1">
              ESTATE LUXE
            </h3>
            <p className="font-sans text-[0.6rem] uppercase tracking-[0.4em] text-muted-foreground mb-5 font-semibold">
              Luxury Homes
            </p>
            <p className="font-sans text-sm text-muted-foreground leading-relaxed max-w-xs">
              Curating extraordinary living experiences for discerning clients.
              Where every home tells a story of exceptional taste.
            </p>
            <div className="flex items-center gap-2 mt-7">
              {[
                { icon: Instagram, label: "Instagram" },
                { icon: Twitter, label: "Twitter" },
                { icon: Linkedin, label: "LinkedIn" },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="p-2.5 rounded-lg border border-border text-muted-foreground hover:border-amber-400 hover:text-amber-500 transition-all duration-300"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-sans text-[0.65rem] uppercase tracking-[0.35em] text-muted-foreground font-bold mb-5">
              Navigation
            </h4>
            <div className="flex flex-col gap-3">
              {[
                { label: "Home", to: "/" },
                { label: "Properties", to: "/properties" },
                { label: "About Us", to: "/about" },
                { label: "Contact", to: "/contact" },
                { label: "List Your Property", to: "/company/signup" },
              ].map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  className="font-sans text-sm text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-300"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Browse */}
          <div>
            <h4 className="font-sans text-[0.65rem] uppercase tracking-[0.35em] text-muted-foreground font-bold mb-5">
              Browse
            </h4>
            <div className="flex flex-col gap-3">
              {["Apartments", "Villas", "Penthouses", "Commercial", "Land", "New Developments"].map(
                (type) => (
                  <Link
                    key={type}
                    to={`/properties?type=${type}`}
                    className="font-sans text-sm text-muted-foreground hover:text-foreground hover:translate-x-1 transition-all duration-300"
                  >
                    {type}
                  </Link>
                )
              )}
            </div>
          </div>

          {/* Contact - minimal, no fake data */}
          <div>
            <h4 className="font-sans text-[0.65rem] uppercase tracking-[0.35em] text-muted-foreground font-bold mb-5">
              Get In Touch
            </h4>
            <div className="flex flex-col gap-4">
              <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                Have a question or looking for your dream property? Reach out
                through our contact page.
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 font-sans text-sm font-semibold transition-colors hover:underline underline-offset-4"
                style={{ color: "hsl(38,55%,48%)" }}
              >
                Contact Us →
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-border pt-8 flex flex-col sm:flex-row items-center justify-between gap-5">
          <p className="font-sans text-xs text-muted-foreground">
            © 2026 Estate Luxe Glow. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="font-sans text-xs text-muted-foreground hover:text-foreground transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="font-sans text-xs text-muted-foreground hover:text-foreground transition-colors">
              Terms of Service
            </a>
            <Link to="/admin/login" className="font-sans text-xs text-muted-foreground hover:text-foreground transition-colors">
              Agent Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
