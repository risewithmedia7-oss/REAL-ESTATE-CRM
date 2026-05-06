import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import BookingModal from "./BookingModal";
import { propertyAPI } from "@/lib/api";
import { Property } from "@/lib/properties";

const formatPrice = (raw: string | number): string => {
  const num = typeof raw === "number" ? raw : parseFloat(String(raw).replace(/[^0-9.]/g, ""));
  if (isNaN(num)) return String(raw);
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(num);
};

const PROPERTY_TYPES = ["Residences", "Penthouses", "Villas", "Commercial", "Land", "Condominiums"];
const LOCATIONS = ["Beverly Hills", "Manhattan", "Miami", "Dubai", "London", "Monaco"];

const HeroSection = () => {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [featuredProperty, setFeaturedProperty] = useState<Property | null>(null);
  const [loadingProperty, setLoadingProperty] = useState(true);
  const scrollLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await propertyAPI.getAll({ limit: 1, sort: "newest" });
        if (res.data && res.data.length > 0) {
          const p = res.data[0];
          setFeaturedProperty({
            id: p._id,
            title: p.title,
            price: p.price,
            location: p.location,
            bedrooms: p.bedrooms || 0,
            bathrooms: p.bathrooms || 0,
            sqft: p.sqft,
            image: p.image || p.images?.[0] || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=90&w=2400",
            description: p.description,
            features: p.features || [],
            phone: p.phone || "",
            images: p.images || []
          });
        }
      } catch (err) {
        console.error("Failed to fetch hero property", err);
      } finally {
        setLoadingProperty(false);
      }
    };
    fetchFeatured();
  }, []);

  const heroImage = featuredProperty?.image || "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?q=90&w=2400&auto=format&fit=crop";

  return (
    <section 
      className="relative w-full h-[100vh] h-[100svh] min-h-[600px] overflow-hidden flex flex-col justify-center"
      style={{
        backgroundImage: `url('${heroImage}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Lightened overlay gradient for vibrancy — max 0.55 opacity */}
      <div 
        className="absolute inset-0 z-0" 
        style={{ background: 'linear-gradient(to bottom, rgba(11,15,26,0.25) 0%, rgba(11,15,26,0.55) 100%)' }} 
      />

      {/* SVG Grain Texture */}
      <div className="grain-overlay z-[1]" />

      {/* Content */}
      <div className="relative z-10 w-full pt-[110px] max-w-[1280px] mx-auto px-[5vw]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          <span className="section-label" style={{ marginBottom: '16px' }}>Curated Real Estate</span>
          
          <h1 className="display-hero">
            Defining the{" "}
            <em className="font-light italic">new standard</em>{" "}
            of luxury living
          </h1>
          
          <p className="font-body text-base text-[#F5F0E8]/70 max-w-xl leading-relaxed mb-10 lg:mb-12">
            A selection of architectural masterpieces, managed with
            institutional precision and designed for the discerning.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-6">
            <Link to="/properties" className="btn-primary w-full sm:w-auto justify-center">
              Explore Collection
              <ArrowRight size={16} />
            </Link>
            <button
              onClick={() => setBookingOpen(true)}
              className="btn-ghost w-full sm:w-auto justify-center"
            >
              Request a Tour
              <ArrowRight size={16} />
            </button>
          </div>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 lg:mt-16 max-w-3xl"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.target as HTMLFormElement;
              const type = (form.elements.namedItem("type") as HTMLSelectElement)?.value;
              const location = (form.elements.namedItem("location") as HTMLSelectElement)?.value;
              const params = new URLSearchParams();
              if (type) params.set("type", type);
              if (location) params.set("location", location);
              window.location.href = `/properties?${params.toString()}`;
            }}
            className="flex flex-col sm:flex-row items-stretch bg-white rounded-2xl sm:rounded-full overflow-hidden shadow-2xl"
          >
            <select
              name="type"
              className="flex-1 px-6 py-4 lg:py-5 font-body text-sm text-[#1E2235] bg-transparent border-none outline-none focus:ring-0 appearance-none cursor-pointer h-[56px] lg:h-auto"
              defaultValue=""
            >
              <option value="" disabled>Property Type</option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t.toLowerCase()}>{t}</option>
              ))}
            </select>
            <div className="hidden sm:block w-[1px] my-3 bg-[#E5E2DC]" />
            <select
              name="location"
              className="flex-1 px-6 py-4 lg:py-5 font-body text-sm text-[#1E2235] bg-transparent border-none outline-none focus:ring-0 appearance-none cursor-pointer h-[56px] lg:h-auto"
              defaultValue=""
            >
              <option value="" disabled>Location</option>
              {LOCATIONS.map((l) => (
                <option key={l} value={l.toLowerCase()}>{l}</option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-[#0B0F1A] text-[#F5F0E8] font-body text-sm font-500 px-10 py-4 lg:py-5 hover:bg-[#1E2235] transition-colors h-[56px] lg:h-auto"
            >
              Search
            </button>
          </form>
        </motion.div>
      </div>

      {/* Scroll Indicator — hidden on small mobile to save space */}
      <div className="hidden sm:flex absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-3">
        <span className="font-body text-[10px] text-[#8A8578] uppercase tracking-[0.2em]">Scroll</span>
        <div className="w-[1px] h-10 bg-[#C9A96E]/30 relative overflow-hidden">
          <div
            ref={scrollLineRef}
            className="w-full bg-[#C9A96E] absolute top-0 left-0"
            style={{
              height: "100%",
              animation: "scrollLine 2s ease-in-out infinite",
            }}
          />
        </div>
      </div>

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        propertyTitle={featuredProperty?.title || "Luxury Property"}
        propertyId={featuredProperty?.id}
      />
    </section>
  );
};

export default HeroSection;
