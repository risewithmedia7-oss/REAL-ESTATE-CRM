import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Bed, Bath, Maximize, Phone } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BookingModal from "@/components/BookingModal";
import { properties } from "@/lib/properties";

const PropertyDetails = () => {
  const { id } = useParams();
  const [bookingOpen, setBookingOpen] = useState(false);
  const property = properties.find((p) => p.id === id);

  if (!property) {
    return (
      <div className="min-h-screen page-gradient-bg flex items-center justify-center">
        <p className="font-sans text-muted-foreground">Property not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen page-gradient-bg">
      <Navbar />

      <div className="pt-24 pb-24 px-6">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Link
              to="/properties"
              className="inline-flex items-center gap-2 font-sans text-sm text-muted-foreground hover:text-primary transition-all duration-300 mb-8 glass-panel-neumorphic rounded-sm px-5 py-2.5 hover:shadow-lg"
            >
              <ArrowLeft size={16} />
              Back to Properties
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="overflow-hidden rounded-sm glass-panel-strong p-3"
              >
                <img
                  src={property.image}
                  alt={property.title}
                  className="w-full aspect-[16/10] object-cover rounded-sm"
                  width={800}
                  height={600}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-panel-strong rounded-sm p-8"
              >
                <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-3">
                  {property.title}
                </h1>
                <div className="flex items-center gap-2 text-muted-foreground mb-6">
                  <MapPin size={16} />
                  <span className="font-sans text-sm">{property.location}</span>
                </div>

                <div className="flex flex-wrap gap-6 mb-8 p-5 glass-panel-neumorphic rounded-sm">
                  <div className="flex items-center gap-2">
                    <Bed size={18} className="text-primary" />
                    <span className="font-sans text-sm">{property.bedrooms} Bedrooms</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Bath size={18} className="text-primary" />
                    <span className="font-sans text-sm">{property.bathrooms} Bathrooms</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Maximize size={18} className="text-primary" />
                    <span className="font-sans text-sm">{property.sqft} sq ft</span>
                  </div>
                </div>

                <p className="font-sans text-muted-foreground leading-relaxed mb-8">
                  {property.description}
                </p>

                <h3 className="font-serif text-xl font-semibold text-foreground mb-4">
                  Features & Amenities
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {property.features.map((feature) => (
                    <div
                      key={feature}
                      className="px-4 py-3 glass-panel-neumorphic rounded-sm font-sans text-sm text-foreground transition-all duration-300 hover:shadow-lg hover:translate-y-[-1px]"
                    >
                      {feature}
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="sticky top-28 glass-panel-strong rounded-sm p-7 space-y-6"
              >
                <div>
                  <p className="font-sans text-xs uppercase tracking-[0.3em] text-muted-foreground mb-1">
                    Listed Price
                  </p>
                  <p className="font-serif text-3xl font-bold text-primary">
                    {property.price}
                  </p>
                </div>

                <div className="border-t border-border/50 pt-5">
                  <div className="flex items-center gap-2 text-muted-foreground mb-4">
                    <Phone size={16} />
                    <span className="font-sans text-sm">{property.phone}</span>
                  </div>

                  <button
                    onClick={() => setBookingOpen(true)}
                    className="w-full py-3.5 bg-primary text-primary-foreground font-sans text-sm uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:shadow-xl hover:shadow-primary/25 hover:translate-y-[-1px]"
                  >
                    Book a Call
                  </button>

                  <a
                    href={`tel:${property.phone}`}
                    className="w-full mt-3 py-3.5 glass-panel-neumorphic text-primary font-sans text-sm uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:shadow-lg hover:translate-y-[-1px] flex items-center justify-center gap-2"
                  >
                    <Phone size={14} />
                    Call Now
                  </a>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      <Footer />

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        propertyTitle={property.title}
        phone={property.phone}
      />
    </div>
  );
};

export default PropertyDetails;
