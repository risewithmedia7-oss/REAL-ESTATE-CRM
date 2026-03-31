import { motion } from "framer-motion";
import { MapPin, Bed, Bath, Maximize } from "lucide-react";
import { Link } from "react-router-dom";
import { Property } from "@/lib/properties";

interface PropertyCardProps {
  property: Property;
  index: number;
}

const PropertyCard = ({ property, index }: PropertyCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Link to={`/property/${property.id}`} className="group block">
        <div className="relative overflow-hidden rounded-sm aspect-[4/3]">
          <img
            src={property.image}
            alt={property.title}
            loading="lazy"
            width={800}
            height={600}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 p-5 glass-panel rounded-none border-0 border-t border-border/20">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-serif text-xl font-semibold text-primary-foreground">
                {property.title}
              </h3>
              <span className="font-sans text-lg font-bold text-secondary">
                {property.price}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-primary-foreground/70">
              <MapPin size={13} />
              <span className="font-sans text-xs uppercase tracking-wider">
                {property.location}
              </span>
            </div>
          </div>

          <div className="absolute inset-0 rounded-sm transition-shadow duration-500 group-hover:shadow-[inset_0_0_30px_rgba(150,53,30,0.15)]" />
        </div>

        <div className="flex items-center gap-6 mt-4 px-1">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Bed size={14} />
            <span className="font-sans text-xs">{property.bedrooms} Beds</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Bath size={14} />
            <span className="font-sans text-xs">{property.bathrooms} Baths</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Maximize size={14} />
            <span className="font-sans text-xs">{property.sqft} sq ft</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default PropertyCard;
