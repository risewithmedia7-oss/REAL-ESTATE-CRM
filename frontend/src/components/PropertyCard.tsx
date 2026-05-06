import { Bed, Bath, Maximize } from "lucide-react";
import { Link } from "react-router-dom";
import { Property } from "@/lib/properties";
import { motion } from "framer-motion";

interface PropertyCardProps {
  property: Property;
  index?: number;
}

const formatPrice = (raw: string | number): string => {
  const str = String(raw);
  if (str.includes("₹") || str.includes("Cr") || str.includes("L") || str.includes("/mo")) {
    return str;
  }
  const num = typeof raw === "number" ? raw : parseFloat(str.replace(/[^0-9.]/g, ""));
  if (isNaN(num)) return str;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(num);
};

const PropertyCard = ({ property, index = 0 }: PropertyCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      viewport={{ once: true }}
    >
      <Link to={`/property/${property.id}`} className="block property-card group">
        {/* Image */}
        <div className="card-image relative aspect-[4/3]">
          <img
            src={property.image}
            alt={property.title}
            className="w-full h-full object-cover"
          />
          {/* Price badge */}
          <div className="absolute top-4 left-4 bg-[#0B0F1A]/90 text-[#C9A96E] font-body text-[12px] font-500 px-3 py-1.5">
            {formatPrice(property.price)}
          </div>
        </div>

        {/* Card Content — dark text on white bg */}
        <div className="p-5 pb-6">
          <h3 className="font-display text-xl font-400 text-[#1E2235] mb-1 tracking-[-0.02em] line-clamp-1 group-hover:text-[#C9A96E] transition-colors">
            {property.title}
          </h3>
          <p className="font-body text-[13px] text-[#8A8578] mb-4">
            {property.location}
          </p>

          {/* Details row */}
          <div className="flex items-center gap-4 text-[13px] text-[#8A8578] font-body">
            {property.bedrooms > 0 && (
              <span className="flex items-center gap-1.5">
                <Bed size={14} className="text-[#C9A96E]" />
                {property.bedrooms}
              </span>
            )}
            {property.bathrooms > 0 && (
              <span className="flex items-center gap-1.5">
                <Bath size={14} className="text-[#C9A96E]" />
                {property.bathrooms}
              </span>
            )}
            {property.sqft && (
              <span className="flex items-center gap-1.5">
                <Maximize size={14} className="text-[#C9A96E]" />
                {property.sqft} sqft
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default PropertyCard;
