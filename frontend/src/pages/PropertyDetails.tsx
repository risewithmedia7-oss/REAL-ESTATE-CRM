import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MapPin, Bed, Bath, Maximize, Phone, Share2, Heart, CheckCircle2 } from "lucide-react";
import axios from "axios";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BookingModal from "@/components/BookingModal";
import { propertyAPI } from "@/lib/api";
import { Property } from "@/lib/properties";

/** Format a raw price value into a readable string like $1,100,000 */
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
  image: p.image || p.images?.[0] || "/placeholder.svg",
  description: p.description || "", features: p.features || [],
  phone: p.phone || "", images: p.images || [],
});

const PropertyDetails = () => {
  const { id } = useParams();
  const [bookingOpen, setBookingOpen] = useState(false);
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImg, setActiveImg] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!id) { setError("Property not found."); setLoading(false); return; }
      setLoading(true); setError("");
      try {
        const res = await propertyAPI.getById(id);
        setProperty(mapProperty(res.data));
      } catch (err: unknown) {
        setError(axios.isAxiosError(err) ? err.response?.data?.message || "Property not found." : "Property not found.");
        setProperty(null);
      } finally { setLoading(false); }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-20">
          <div className="max-w-7xl mx-auto px-6 py-10 animate-pulse space-y-6">
            <div className="h-[480px] bg-muted rounded-2xl" />
            <div className="grid grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 bg-muted rounded-xl" />)}
            </div>
            <div className="grid grid-cols-3 gap-8 mt-8">
              <div className="col-span-2 space-y-4">
                <div className="h-8 bg-muted rounded w-2/3" />
                <div className="h-4 bg-muted rounded w-1/3" />
                <div className="h-32 bg-muted rounded" />
              </div>
              <div className="h-64 bg-muted rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <p className="font-serif text-2xl text-foreground">{error || "Property not found."}</p>
        <Link to="/properties" className="font-sans text-sm text-muted-foreground hover:text-foreground underline">
          Back to Properties
        </Link>
      </div>
    );
  }

  const allImages = [property.image, ...(property.images || [])].filter((img, idx, arr) => img && arr.indexOf(img) === idx);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-20">
        <div className="max-w-7xl mx-auto px-6 py-8">

          {/* Back */}
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="mb-6">
            <Link to="/properties" className="inline-flex items-center gap-2 font-sans text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft size={15} /> Back to Properties
            </Link>
          </motion.div>

          {/* Gallery */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            {/* Main image */}
            <div className="relative rounded-2xl overflow-hidden aspect-[16/9] md:aspect-[21/9] bg-muted mb-3">
              <img
                src={allImages[activeImg]}
                alt={`${property.title} — image ${activeImg + 1}`}
                className="w-full h-full object-cover transition-opacity duration-300"
                loading="eager"
              />
              <div className="absolute top-4 right-4 flex gap-2">
                <button
                  onClick={() => setSaved(!saved)}
                  className={`p-2.5 rounded-xl backdrop-blur-sm transition-all ${saved ? "bg-red-500 text-white" : "bg-white/90 text-foreground hover:bg-white"}`}
                  aria-label="Save property"
                >
                  <Heart size={16} fill={saved ? "currentColor" : "none"} />
                </button>
                <button
                  onClick={() => navigator.share?.({ title: property.title, url: window.location.href })}
                  className="p-2.5 rounded-xl bg-white/90 backdrop-blur-sm text-foreground hover:bg-white transition-all"
                  aria-label="Share property"
                >
                  <Share2 size={16} />
                </button>
              </div>
              {allImages.length > 1 && (
                <div className="absolute bottom-4 right-4 bg-black/50 text-white text-xs font-sans px-3 py-1 rounded-full backdrop-blur-sm">
                  {activeImg + 1} / {allImages.length}
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {allImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
                {allImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`shrink-0 w-24 h-16 rounded-xl overflow-hidden border-2 transition-all ${i === activeImg ? "border-foreground" : "border-transparent opacity-60 hover:opacity-90"}`}
                  >
                    <img src={img} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
            {/* Left: Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="lg:col-span-2 space-y-8"
            >
              {/* Title + location */}
              <div>
                <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-2">{property.title}</h1>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin size={15} className="shrink-0" />
                  <span className="font-sans text-sm">{property.location}</span>
                </div>
              </div>

              {/* Stats bar */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { icon: Bed, label: "Bedrooms", value: property.bedrooms || "—" },
                  { icon: Bath, label: "Bathrooms", value: property.bathrooms || "—" },
                  { icon: Maximize, label: "Area", value: property.sqft ? `${property.sqft} sq ft` : "—" },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="bg-white rounded-xl border border-border p-4 text-center">
                    <Icon size={18} className="text-muted-foreground mx-auto mb-2" strokeWidth={1.5} />
                    <p className="font-serif text-xl font-semibold text-foreground">{value}</p>
                    <p className="font-sans text-xs text-muted-foreground mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              {/* Description */}
              <div className="bg-white rounded-xl border border-border p-6">
                <h2 className="font-serif text-xl font-semibold text-foreground mb-4">About this Property</h2>
                <p className="font-sans text-sm text-muted-foreground leading-[1.85]">{property.description}</p>
              </div>

              {/* Features */}
              {property.features?.length > 0 && (
                <div className="bg-white rounded-xl border border-border p-6">
                  <h2 className="font-serif text-xl font-semibold text-foreground mb-4">Features & Amenities</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {property.features.map((f) => (
                      <div key={f} className="flex items-center gap-2.5 p-3 rounded-lg bg-muted/50">
                        <CheckCircle2 size={14} className="text-accent shrink-0" />
                        <span className="font-sans text-sm text-foreground">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Right: Contact card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.5 }}
              className="lg:col-span-1"
            >
              <div className="sticky top-28 bg-white rounded-2xl border border-border shadow-sm p-6 space-y-5">
                <div>
                  <p className="font-sans text-xs uppercase tracking-[0.3em] text-muted-foreground mb-1">Listed Price</p>
                  <p className="font-serif text-3xl font-bold text-foreground">{formatPrice(property.price)}</p>
                </div>

                <div className="border-t border-border pt-5 space-y-3">
                  <button
                    id="request-viewing-btn"
                    onClick={() => setBookingOpen(true)}
                    className="w-full py-3.5 bg-foreground text-white font-sans text-sm font-medium rounded-xl hover:opacity-85 transition-opacity"
                  >
                    Request a Viewing
                  </button>
                  {property.phone && (
                    <a
                      href={`tel:${property.phone}`}
                      className="w-full py-3.5 border border-border text-foreground font-sans text-sm font-medium rounded-xl hover:bg-muted transition-colors flex items-center justify-center gap-2"
                    >
                      <Phone size={14} />
                      Call Agent
                    </a>
                  )}
                </div>

                {property.phone && (
                  <div className="border-t border-border pt-4">
                    <p className="font-sans text-xs text-muted-foreground mb-1">Agent Direct Line</p>
                    <p className="font-sans text-sm font-medium text-foreground">{property.phone}</p>
                  </div>
                )}

                <div className="border-t border-border pt-4 bg-muted/30 rounded-xl p-4">
                  <p className="font-sans text-xs text-muted-foreground leading-relaxed">
                    All enquiries are handled with complete discretion.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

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
