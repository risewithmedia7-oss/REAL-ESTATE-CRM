import { useEffect, useState } from "react";
import { ArrowRight, Loader2, Star, Shield, Award } from "lucide-react";
import { Link } from "react-router-dom";
import PropertyCard from "./PropertyCard";
import { propertyAPI } from "@/lib/api";
import { Property } from "@/lib/properties";

interface ApiProperty {
  _id: string; title: string; price: string; location: string;
  bedrooms?: number; bathrooms?: number; sqft: string;
  image?: string; images?: string[]; description: string;
  features?: string[]; phone?: string;
}

const mapProperty = (p: ApiProperty): Property => ({
  id: p._id, title: p.title, price: p.price, location: p.location,
  bedrooms: p.bedrooms || 0, bathrooms: p.bathrooms || 0, sqft: p.sqft,
  image: p.image || p.images?.[0] || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2070",
  description: p.description || "", features: p.features || [],
  phone: p.phone || "", images: p.images || [],
});

const marqueeItems = [
  "Beverly Hills", "Manhattan", "Dubai Marina", "South Beach", "Mayfair",
  "Monaco", "Aspen", "Palm Beach", "Malibu", "Hamptons",
  "Residences", "Penthouses", "Villas", "Estates", "Commercial"
];

const whyUsItems = [
  {
    icon: Shield,
    title: "Absolute Discretion",
    desc: "Every transaction is handled with total confidentiality — your privacy is never compromised."
  },
  {
    icon: Star,
    title: "Curated Excellence",
    desc: "We don't list everything. Every property in our portfolio meets the highest standard of quality and taste."
  },
  {
    icon: Award,
    title: "Institutional Precision",
    desc: "From valuation to closing, our process is built on rigorous analytics and decades of market expertise."
  },
];

const FeaturedProperties = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await propertyAPI.getAll({ sort: "newest" });
        const data = Array.isArray(res.data) ? res.data : [];
        if (mounted) setProperties(data.slice(0, 6).map(mapProperty));
      } catch {
        if (mounted) setProperties([]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const heroProperty = properties[0];
  const gridProperties = properties.slice(1);

  return (
    <>
      {/* ━━ 1. STATS STRIP — #F5F0E8 warm cream ━━ */}
      <section className="bg-[#F5F0E8] border-b border-[rgba(201,169,110,0.15)]">
        <div className="site-container">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {[
              { value: "$2.4B+", label: "Portfolio Value" },
              { value: "12", label: "Global Cities" },
              { value: "450+", label: "Broker Network" },
              { value: "98%", label: "Client Retention" },
            ].map((stat, i) => (
              <div key={i} className="stat-block relative">
                <div className="stat-value text-[#1E2235]">{stat.value}</div>
                <div className="stat-label text-[#8A8578]">{stat.label}</div>
                {i < 3 && (
                  <div className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 w-[0.5px] h-12 bg-[#C9A96E]/20" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━ 2. FEATURED LISTINGS — #FFFFFF white ━━ */}
      <section className="site-section bg-white">
        <div className="site-container">
          <div className="text-center" style={{ marginBottom: '48px' }}>
            <div className="gold-rule" style={{ marginBottom: '16px' }} />
            <span className="section-label">The Collection</span>
            <h2 className="display-medium text-[#1E2235]">
              Selected portfolios
            </h2>
          </div>

          {loading ? (
            <div className="py-24 text-center">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#C9A96E]" />
            </div>
          ) : gridProperties.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-body text-sm text-[#8A8578]">No properties available.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {(heroProperty ? [heroProperty, ...gridProperties] : gridProperties).map((property, i) => (
                <PropertyCard key={property.id} property={property} index={i} />
              ))}
            </div>
          )}

          <div className="text-center" style={{ marginTop: '48px' }}>
            <Link to="/properties" className="btn-ghost">
              View full collection
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ━━ 3. MARQUEE DIVIDER — #F5F0E8 cream with gold borders ━━ */}
      <div className="marquee-strip bg-[#F5F0E8] border-y border-[rgba(201,169,110,0.2)]">
        <div className="marquee-content text-[#C9A96E]">
          {[...marqueeItems, ...marqueeItems].map((item, i) => (
            <span key={i} className="flex items-center gap-8">
              {item}
              <span className="text-[#C9A96E]/30">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* ━━ 4. WHY US / FEATURES — #FFFFFF white ━━ */}
      <section className="site-section bg-white section-sep">
        <div className="site-container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24">
            <div>
              <span className="section-label">Why Estately</span>
              <h2 className="display-medium text-[#1E2235]">
                Built on conviction, defined by taste
              </h2>
              <p className="font-body text-base text-[#8A8578] leading-relaxed max-w-lg" style={{ marginBottom: '48px' }}>
                We combine institutional-grade analytics with white-glove advisory
                to deliver results that exceed expectations — every time.
              </p>
              <Link to="/about" className="btn-ghost">
                Learn more about us
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="flex flex-col">
              {whyUsItems.map((item, i) => (
                <div key={item.title}>
                  <div style={{ padding: '28px 0' }}>
                    <div className="flex items-start gap-4">
                      <item.icon size={20} strokeWidth={1.5} className="text-[#C9A96E] mt-1 shrink-0" />
                      <div>
                        <h4 className="font-body text-[15px] font-500 text-[#1E2235]" style={{ marginBottom: '8px' }}>{item.title}</h4>
                        <p className="font-body text-[13px] text-[#8A8578] leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  </div>
                  {i < whyUsItems.length - 1 && (
                    <div className="h-[0.5px] bg-[rgba(201,169,110,0.15)]" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ━━ 5. CTA BAND — #0B0F1A dark navy ━━ */}
      <section className="site-section bg-[#0B0F1A]">
        <div className="site-container text-center">
          <div className="gold-rule" style={{ marginBottom: '16px' }} />
          <span className="section-label">Get Started</span>
          <h2 className="display-medium text-[#F5F0E8]">
            Your exceptional home awaits
          </h2>
          <p className="font-body text-base text-[#8A8578] max-w-xl mx-auto" style={{ marginBottom: '48px' }}>
            Experience a new standard of real estate service where your vision is our absolute priority.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/properties" className="btn-primary">
              View Collection
              <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="btn-secondary">
              Private Inquiry
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default FeaturedProperties;
