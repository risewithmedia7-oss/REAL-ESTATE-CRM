import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="glass-panel-strong border-t border-border py-16 px-6">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="font-serif text-2xl font-bold text-primary mb-2">
              ROUGE RIVER
            </h3>
            <p className="font-sans text-xs uppercase tracking-[0.3em] text-muted-foreground mb-4">
              Luxury Homes
            </p>
            <p className="font-sans text-sm text-muted-foreground leading-relaxed max-w-xs">
              Curating extraordinary living experiences for discerning clients since 2005.
            </p>
          </div>

          <div>
            <h4 className="font-sans text-xs uppercase tracking-[0.3em] text-foreground font-semibold mb-5">
              Navigation
            </h4>
            <div className="flex flex-col gap-3">
              {["Home", "Properties", "About", "Contact"].map((link) => (
                <Link
                  key={link}
                  to={link === "Home" ? "/" : `/${link.toLowerCase()}`}
                  className="font-sans text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {link}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-sans text-xs uppercase tracking-[0.3em] text-foreground font-semibold mb-5">
              Contact
            </h4>
            <div className="flex flex-col gap-3 font-sans text-sm text-muted-foreground">
              <p>contact@rougeriverhomes.com</p>
              <p>+1 (310) 555-0100</p>
              <p>Beverly Hills, California</p>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-border text-center">
          <p className="font-sans text-xs text-muted-foreground tracking-wider">
            © 2026 Rouge River Luxury Homes. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
