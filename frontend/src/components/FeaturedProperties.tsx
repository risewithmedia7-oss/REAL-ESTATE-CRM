import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Home, Building2, Landmark, Trees } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import PropertyCard from "./PropertyCard";
import { propertyAPI } from "@/lib/api";
import { Property } from "@/lib/properties";

interface ApiProperty {
  _id: string;
  title: string;
  price: string;
  location: string;
  bedrooms?: number;
  bathrooms?: number;
  sqft: string;
  image?: string;
  images?: string[];
  description: string;
  features?: string[];
  phone?: string;
}

const mapProperty = (p: ApiProperty): Property => ({
  id: p._id,
  title: p.title,
  price: p.price,
  location: p.location,
  bedrooms: p.bedrooms || 0,
  bathrooms: p.bathrooms || 0,
  sqft: p.sqft,
  image: p.image || p.images?.[0] || "/placeholder.svg",
  description: p.description || "",
  features: p.features || [],
  phone: p.phone || "",
  images: p.images || [],
});

const categories = [
  { label: "Houses", icon: Home, type: "House", desc: "Family homes & villas" },
  { label: "Apartments", icon: Building2, type: "Apartment", desc: "Urban living spaces" },
  { label: "Commercial", icon: Landmark, type: "Commercial", desc: "Office & retail spaces" },
  { label: "Land", icon: Trees, type: "Land", desc: "Plot & development land" },
];

const FeaturedProperties = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await propertyAPI.getAll({ sort: "newest" });
        const data = Array.isArray(res.data) ? res.data : [];
        setProperties(data.slice(0, 6).map(mapProperty));
      } catch {
        setProperties([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <>
      {/* ── Categories ──────────────────────────────── */}
      <section className="py-24 px-6 border-b border-border bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-16"
          >
            <div className="luxury-section-header">
              <p className="luxury-section-subtitle">Browse by</p>
              <h2 className="h2">Property Type</h2>
            </div>
            <Link
              to="/properties"
              className="hidden sm:inline-flex items-center gap-3 mt-8 font-sans text-sm font-bold text-muted-foreground hover:text-foreground transition-colors duration-300 uppercase tracking-[0.02em]"
            >
              View all <ArrowRight size={16} />
            </Link>
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat, i) => (
              <motion.button
                key={cat.type}
                onClick={() => navigate(`/properties?type=${cat.type}`)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="group text-left p-8 rounded-2xl border-2 border-border bg-background hover:bg-foreground hover:border-foreground transition-all duration-300 cursor-pointer"
              >
                <div className="mb-6">
                  <cat.icon
                    size={28}
                    className="text-muted-foreground group-hover:text-white transition-colors duration-300"
                    strokeWidth={1.5}
                  />
                </div>
                <h3 className="font-serif text-xl font-semibold text-foreground group-hover:text-white transition-colors duration-300 mb-2">
                  {cat.label}
                </h3>
                <p className="font-sans text-sm text-muted-foreground group-hover:text-white/60 transition-colors duration-300">
                  {cat.desc}
                </p>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Properties ──────────────────────── */}
      <section className="py-24 px-6 bg-background">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-16"
          >
            <div className="luxury-section-header">
              <p className="luxury-section-subtitle">Portfolio</p>
              <h2 className="h2">Featured Properties</h2>
              <p className="font-sans text-body text-muted-foreground mt-4 max-w-2xl">
                A curated selection of extraordinary properties chosen for exceptional character, location, and quality.
              </p>
            </div>
            <Link
              to="/properties"
              className="hidden md:inline-flex items-center gap-3 mt-8 px-6 py-3 border-2 border-foreground rounded-lg font-sans text-sm font-bold text-foreground hover:bg-foreground hover:text-white hover:border-foreground transition-all duration-300 uppercase tracking-[0.02em]"
            >
              View All <ArrowRight size={16} />
            </Link>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden border border-border animate-pulse">
                  <div className="aspect-[4/3] bg-muted" />
                  <div className="p-6 space-y-4">
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                    <div className="h-px bg-border" />
                    <div className="h-3 bg-muted rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : properties.length === 0 ? (
            <div className="text-center py-24 text-muted-foreground">
              <p className="font-sans text-base">No properties available yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {properties.map((property, index) => (
                <motion.div
                  key={property.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                >
                  <PropertyCard property={property} />
                </motion.div>
              ))}
            </div>
          )}

          <div className="mt-12 text-center md:hidden">
            <Link
              to="/properties"
              className="inline-flex items-center gap-3 px-8 py-4 border-2 border-foreground rounded-lg font-sans text-sm font-bold text-foreground hover:bg-foreground hover:text-white transition-all duration-300 uppercase tracking-[0.02em]"
            >
              View All Properties <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ──────────────────────────────── */}
      <section className="py-24 px-6 bg-foreground text-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
          <div>
            <p className="luxury-section-subtitle text-white/50">List with Us</p>
            <h2 className="h2 text-white mt-2 max-w-lg">
              Have a property to sell or rent?
            </h2>
            <p className="font-sans text-body text-white/70 mt-6 max-w-xl">
              Join hundreds of agents and property owners who trust Estate Luxe to showcase their properties to qualified buyers and renters.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 shrink-0">
            <Link
              to="/company/signup"
              className="btn-luxury-primary"
            >
              List Your Property
            </Link>
            <Link
              to="/contact"
              className="btn-luxury-secondary"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default FeaturedProperties;
