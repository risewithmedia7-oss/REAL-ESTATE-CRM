import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X, Search, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import PropertyCard from "@/components/PropertyCard";
import Footer from "@/components/Footer";
import { propertyAPI } from "@/lib/api";
import { Property } from "@/lib/properties";

interface ApiProperty {
  _id: string; title: string; price: string; location: string;
  bedrooms?: number; bathrooms?: number; sqft: string;
  image?: string; images?: string[]; description: string;
  features?: string[]; phone?: string; type?: string;
}

const mapProperty = (p: ApiProperty): Property => ({
  id: p._id, title: p.title, price: p.price, location: p.location,
  bedrooms: p.bedrooms || 0, bathrooms: p.bathrooms || 0, sqft: p.sqft,
  image: p.image || p.images?.[0] || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2070",
  description: p.description || "", features: p.features || [],
  phone: p.phone || "", images: p.images || [],
});

const PROPERTY_TYPES = ["House", "Apartment", "Villa", "Land", "Commercial", "Penthouse"];

interface Filters {
  location: string; type: string; minPrice: string; maxPrice: string;
}

const Properties = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState<Filters>({
    location: searchParams.get("location") || "",
    type: searchParams.get("type") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
  });

  const loadProperties = useCallback(async () => {
    setLoading(true);
    try {
      const res = await propertyAPI.getAll({
        location: filters.location || undefined,
        type: filters.type || undefined,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        sort: "newest",
      });
      const data = Array.isArray(res.data) ? res.data : [];
      setProperties(data.map(mapProperty));
    } catch (err: unknown) {
      console.error("Failed to load properties", err);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [filters.location, filters.type, filters.minPrice, filters.maxPrice]);

  useEffect(() => { loadProperties(); }, [loadProperties]);

  const handleFilterChange = (key: keyof Filters, val: string) => {
    setFilters(prev => ({ ...prev, [key]: val }));
  };

  const applyFilters = () => {
    const newParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) newParams.append(key, value);
    });
    setSearchParams(newParams);
    setShowFilters(false);
  };

  const clearAll = () => {
    setFilters({ location: "", type: "", minPrice: "", maxPrice: "" });
    setSearchParams({});
    setShowFilters(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F0E8] flex flex-col">
      <Navbar />

      {/* Dark Hero Header */}
      <section className="relative pt-32 pb-16 bg-[#0B0F1A]">
        <div className="grain-overlay" />
        <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-12">
          <span className="section-label mb-4">Asset Portfolio</span>
          <h1 className="font-display text-4xl md:text-6xl font-300 text-[#F5F0E8] tracking-[-0.02em] mb-4">
            The collection
          </h1>
          <p className="font-body text-base text-[#8A8578] max-w-xl">
            A curated selection of architectural masterpieces managed with institutional precision.
          </p>
        </div>
      </section>

      <main className="flex-1 py-16">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          {/* Filter Bar */}
          <div className="flex items-center justify-between mb-12 pb-6 border-b border-[rgba(201,169,110,0.15)]">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-3 font-body text-sm text-[#1E2235] hover:text-[#C9A96E] transition-colors"
            >
              <SlidersHorizontal size={16} />
              {showFilters ? "Close Filters" : "Refine Selection"}
            </button>
            <span className="font-body text-[12px] text-[#8A8578] uppercase tracking-[0.15em]">
              {properties.length} Results
            </span>
          </div>

          {/* Expandable Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-12"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-[rgba(201,169,110,0.15)]">
                  <div className="space-y-3">
                    <label className="lux-label">Property Type</label>
                    <select
                      value={filters.type}
                      onChange={(e) => handleFilterChange("type", e.target.value)}
                      className="lux-input"
                    >
                      <option value="">All Categories</option>
                      {PROPERTY_TYPES.map((t) => (
                        <option key={t} value={t.toLowerCase()}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="lux-label">Location</label>
                    <div className="relative">
                      <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8578]" />
                      <input
                        type="text"
                        placeholder="City or area..."
                        value={filters.location}
                        onChange={(e) => handleFilterChange("location", e.target.value)}
                        className="lux-input pl-10"
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="lux-label">Price Range</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        placeholder="Min"
                        value={filters.minPrice}
                        onChange={(e) => handleFilterChange("minPrice", e.target.value)}
                        className="lux-input flex-1"
                      />
                      <span className="text-[#8A8578]">—</span>
                      <input
                        type="number"
                        placeholder="Max"
                        value={filters.maxPrice}
                        onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
                        className="lux-input flex-1"
                      />
                    </div>
                  </div>
                  <div className="flex items-end gap-3">
                    <button onClick={applyFilters} className="btn-primary flex-1 justify-center">
                      Apply
                    </button>
                    <button
                      onClick={clearAll}
                      className="h-[46px] w-[46px] flex items-center justify-center border border-[rgba(201,169,110,0.3)] text-[#8A8578] hover:text-[#C9A96E] hover:border-[#C9A96E] transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Property Grid */}
          {loading ? (
            <div className="py-32 text-center">
              <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#C9A96E] mb-4" />
              <p className="font-body text-[12px] text-[#8A8578] uppercase tracking-[0.2em]">Loading properties...</p>
            </div>
          ) : properties.length === 0 ? (
            <div className="py-32 text-center">
              <p className="font-body text-sm text-[#8A8578] mb-4">No properties match your criteria.</p>
              <button onClick={clearAll} className="btn-ghost">
                Reset filters <X size={14} />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {properties.map((property, i) => (
                <PropertyCard key={property.id} property={property} index={i} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Properties;
