import { MapPin, Bed, Bath, Maximize } from "lucide-react";
import { Link } from "react-router-dom";
import { Property } from "@/lib/properties";

interface PropertyCardProps {
  property: Property;
  index?: number;
}

/** Format a raw price value into a readable string like $1,100,000 */
const formatPrice = (raw: string | number): string => {
  const num = typeof raw === "number" ? raw : parseFloat(String(raw).replace(/[^0-9.]/g, ""));
  if (isNaN(num)) return String(raw); // already formatted or unparseable — return as-is
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(num);
};

const PropertyCard = ({ property }: PropertyCardProps) => {
  return (
    <Link to={`/property/${property.id}`} className="group block luxury-card">
      {/* Image */}
      <div className="luxury-card-image">
        <img
          src={property.image}
          alt={property.title}
          loading="lazy"
          width={640}
          height={480}
          className="w-full h-full object-cover"
        />
        <div className="luxury-card-badge">
          {formatPrice(property.price)}
        </div>
      </div>

      {/* Info */}
      <div className="luxury-card-content">
        <h3 className="luxury-card-title group-hover:text-accent transition-colors duration-300">
          {property.title}
        </h3>
        <div className="luxury-card-location">
          <MapPin size={14} className="shrink-0" />
          <span>{property.location}</span>
        </div>

        <div className="luxury-card-specs">
          {property.bedrooms > 0 && (
            <div className="luxury-card-spec">
              <Bed size={14} />
              <span>{property.bedrooms} Beds</span>
            </div>
          )}
          {property.bathrooms > 0 && (
            <div className="luxury-card-spec">
              <Bath size={14} />
              <span>{property.bathrooms} Baths</span>
            </div>
          )}
          {property.sqft && (
            <div className="luxury-card-spec">
              <Maximize size={14} />
              <span>{property.sqft} sq ft</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;
