import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import Navbar from "@/components/Navbar";
import PropertyCard from "@/components/PropertyCard";
import Footer from "@/components/Footer";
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

type FilterKey = "location" | "type" | "bedrooms" | "minPrice" | "maxPrice" | "sort";

const mapProperty = (property: ApiProperty): Property => ({
  id: property._id,
  title: property.title,
  price: property.price,
  location: property.location,
  bedrooms: property.bedrooms || 0,
  bathrooms: property.bathrooms || 0,
  sqft: property.sqft,
  image: property.image || property.images?.[0] || "/placeholder.svg",
  description: property.description || "",
  features: property.features || [],
  phone: property.phone || "",
  images: property.images || [],
});

const Properties = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    location: "",
    type: "",
    bedrooms: "",
    minPrice: "",
    maxPrice: "",
    sort: "newest",
  });

  const loadProperties = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        location: filters.location || undefined,
        type: filters.type || undefined,
        bedrooms: filters.bedrooms || undefined,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        sort: filters.sort || "newest",
      };

      const response = await propertyAPI.getAll(params);
      const data = Array.isArray(response.data) ? response.data : [];
      setProperties(data.map(mapProperty));
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Failed to load properties.");
      } else {
        setError("Failed to load properties.");
      }
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [filters.location, filters.type, filters.bedrooms, filters.minPrice, filters.maxPrice, filters.sort]);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  const handleFilterChange = (key: FilterKey, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      location: "",
      type: "",
      bedrooms: "",
      minPrice: "",
      maxPrice: "",
      sort: "newest",
    });
  };

  return (
    <div className="min-h-screen page-gradient-bg">
      <Navbar />
      <div className="pt-32 pb-24 px-6">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-8 glass-panel-strong rounded-sm py-12 px-6"
          >
            <p className="font-sans text-xs uppercase tracking-[0.4em] text-primary mb-4">
              Our Collection
            </p>
            <h1 className="font-serif text-4xl md:text-6xl font-bold text-foreground">
              All Properties
            </h1>
          </motion.div>

          <div className="glass-panel-strong rounded-sm p-5 mb-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
            <input
              value={filters.location}
              onChange={(e) => handleFilterChange("location", e.target.value)}
              placeholder="Location"
              className="px-3 py-2 bg-muted/40 border border-border rounded-sm text-sm text-foreground outline-none focus:ring-1 focus:ring-primary"
            />
            <select
              value={filters.type}
              onChange={(e) => handleFilterChange("type", e.target.value)}
              className="px-3 py-2 bg-muted/40 border border-border rounded-sm text-sm text-foreground outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Any Type</option>
              <option value="House">House</option>
              <option value="Apartment">Apartment</option>
              <option value="Land">Land</option>
              <option value="Commercial">Commercial</option>
            </select>
            <select
              value={filters.bedrooms}
              onChange={(e) => handleFilterChange("bedrooms", e.target.value)}
              className="px-3 py-2 bg-muted/40 border border-border rounded-sm text-sm text-foreground outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Any Beds</option>
              <option value="1">1 Bed</option>
              <option value="2">2 Beds</option>
              <option value="3">3 Beds</option>
              <option value="4">4 Beds</option>
              <option value="5">5 Beds</option>
            </select>
            <input
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(e) => handleFilterChange("minPrice", e.target.value)}
              placeholder="Min Price"
              className="px-3 py-2 bg-muted/40 border border-border rounded-sm text-sm text-foreground outline-none focus:ring-1 focus:ring-primary"
            />
            <input
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
              placeholder="Max Price"
              className="px-3 py-2 bg-muted/40 border border-border rounded-sm text-sm text-foreground outline-none focus:ring-1 focus:ring-primary"
            />
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange("sort", e.target.value)}
              className="px-3 py-2 bg-muted/40 border border-border rounded-sm text-sm text-foreground outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
            </select>
          </div>

          <div className="flex justify-end mb-6">
            <button
              type="button"
              onClick={clearFilters}
              className="px-4 py-2 text-sm border border-border rounded-sm text-muted-foreground hover:text-foreground hover:border-primary transition-colors"
            >
              Clear Filters
            </button>
          </div>

          {loading && (
            <div className="text-center py-16 text-muted-foreground">Loading properties...</div>
          )}

          {!loading && error && (
            <div className="text-center py-16 text-red-400">{error}</div>
          )}

          {!loading && !error && properties.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              No properties found for the selected filters.
            </div>
          )}

          {!loading && !error && properties.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {properties.map((property, index) => (
                <PropertyCard key={property.id} property={property} index={index} />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Properties;
