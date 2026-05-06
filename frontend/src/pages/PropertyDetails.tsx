import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MapPin, Bed, Bath, Maximize, Phone, Loader2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BookingModal from "@/components/BookingModal";
import { propertyAPI } from "@/lib/api";
import { Property } from "@/lib/properties";

const formatPrice = (raw: string | number): string => {
  const num = typeof raw === "number" ? raw : parseFloat(String(raw).replace(/[^0-9.]/g, ""));
  if (isNaN(num)) return String(raw);
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(num);
};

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

const PropertyDetails = () => {
  const { id } = useParams();
  const [bookingOpen, setBookingOpen] = useState(false);
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!id) { setLoading(false); return; }
      setLoading(true);
      try {
        const res = await propertyAPI.getById(id);
        setProperty(mapProperty(res.data));
      } catch (err: unknown) {
        console.error("Failed to load property", err);
        setProperty(null);
      } finally { setLoading(false); }
    };
    load();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-[#0B0F1A] flex flex-col items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-[#C9A96E] mb-4" />
      <p className="font-body text-[11px] text-[#8A8578] uppercase tracking-[0.2em]">Loading property...</p>
    </div>
  );

  if (!property) return (
    <div className="min-h-screen bg-[#0B0F1A] flex flex-col items-center justify-center p-8">
      <h1 className="font-display text-4xl text-[#F5F0E8] mb-6">Property not found</h1>
      <Link to="/properties" className="btn-ghost">
        Return to collection <ArrowRight size={16} />
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F0E8] flex flex-col">
      <Navbar />

      {/* Full-width hero image */}
      <section className="relative h-[70vh] w-full overflow-hidden">
        <img src={property.image} alt={property.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(11,15,26,0.9)] via-[rgba(11,15,26,0.3)] to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16 z-10">
          <div className="max-w-[1400px] mx-auto">
            <Link to="/properties" className="inline-flex items-center gap-2 font-body text-sm text-[#8A8578] hover:text-[#C9A96E] mb-6 transition-colors">
              <ArrowLeft size={16} /> Back to collection
            </Link>
            <div className="w-10 h-[2px] bg-[#C9A96E] mb-4" />
            <h1 className="font-display text-4xl md:text-6xl font-300 text-[#F5F0E8] tracking-[-0.02em] mb-3">
              {property.title}
            </h1>
            <div className="flex items-center gap-3 mb-4">
              <MapPin size={14} className="text-[#C9A96E]" />
              <span className="font-body text-sm text-[#8A8578]">{property.location}</span>
            </div>
            <span className="font-display text-3xl text-[#C9A96E]">{formatPrice(property.price)}</span>
          </div>
        </div>
      </section>

      {/* Gallery thumbnails */}
      {property.images.length > 0 && (
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 -mt-8 relative z-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {property.images.slice(0, 4).map((img, i) => (
              <div key={i} className="aspect-[16/10] overflow-hidden group cursor-pointer border border-white/10">
                <img src={img} alt={`View ${i + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
            ))}
          </div>
        </div>
      )}

      <main className="flex-1 py-12 md:py-20">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            {/* Main content */}
            <div className="lg:col-span-8 space-y-12 md:space-y-16">
              {/* Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { icon: Bed, label: "Bedrooms", value: property.bedrooms },
                  { icon: Bath, label: "Bathrooms", value: property.bathrooms },
                  { icon: Maximize, label: "Area", value: `${property.sqft} sqft` },
                ].map((stat) => (
                  <div key={stat.label} className="bg-[#FAF7F2] p-6 border border-[rgba(201,169,110,0.1)]">
                    <stat.icon size={16} className="text-[#C9A96E] mb-3" />
                    <p className="font-display text-2xl text-[#1E2235]">{stat.value}</p>
                    <p className="font-body text-[11px] text-[#8A8578] uppercase tracking-[0.15em] mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Description */}
              <div>
                <div className="gold-rule !mx-0 mb-6" />
                <span className="section-label">Description</span>
                <p className="font-body text-base text-[#8A8578] leading-relaxed mt-4 max-w-2xl">
                  {property.description}
                </p>
              </div>

              {/* Features */}
              {property.features.length > 0 && (
                <div>
                  <span className="section-label">Features</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 mt-4">
                    {property.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 bg-[#C9A96E] shrink-0" />
                        <span className="font-body text-sm text-[#1E2235]">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-4">
              <div className="bg-[#0B0F1A] p-8 sticky top-24">
                <span className="section-label mb-6">Inquire</span>
                <div className="flex items-center gap-4 mb-8 pb-8 border-b border-[rgba(201,169,110,0.1)]">
                  <div className="w-12 h-12 overflow-hidden">
                    <img src="https://i.pravatar.cc/150?img=47" alt="Broker" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="font-body text-[13px] font-500 text-[#F5F0E8]">Amelia Stephenson</p>
                    <p className="font-body text-[11px] text-[#8A8578]">Senior Portfolio Manager</p>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-3">
                    <Phone size={14} className="text-[#C9A96E]" />
                    <span className="font-body text-sm text-[#F5F0E8]">{property.phone || "+1 (234) 567 890"}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin size={14} className="text-[#C9A96E]" />
                    <span className="font-body text-sm text-[#F5F0E8]">{property.location}</span>
                  </div>
                </div>

                <button onClick={() => setBookingOpen(true)} className="btn-primary w-full justify-center">
                  Schedule Viewing
                  <ArrowRight size={16} />
                </button>
                <button onClick={() => setBookingOpen(true)} className="btn-secondary w-full justify-center mt-3">
                  Send Inquiry
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        propertyId={property.id}
        propertyTitle={property.title}
        phone={property.phone}
      />
    </div>
  );
};

export default PropertyDetails;
