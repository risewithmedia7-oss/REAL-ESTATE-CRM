import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { SlidersHorizontal, X, ChevronDown } from "lucide-react";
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
  image: p.image || p.images?.[0] || "/placeholder.svg",
  description: p.description || "", features: p.features || [],
  phone: p.phone || "", images: p.images || [],
});

const PROPERTY_TYPES = ["House", "Apartment", "Villa", "Land", "Commercial", "Penthouse"];
const BEDROOM_OPTIONS = ["1", "2", "3", "4", "5+"];
const SORT_OPTIONS = [
  { value: "newest",   label: "Newest First" },
  { value: "oldest",   label: "Oldest First" },
  { value: "priceAsc", label: "Price: Low → High" },
  { value: "priceDesc",label: "Price: High → Low" },
];

interface Filters {
  location: string; type: string; bedrooms: string;
  minPrice: string; maxPrice: string; sort: string;
}

interface SidebarProps {
  filters: Filters;
  setFilter: (key: keyof Filters, val: string) => void;
  clearAll: () => void;
  activeCount: number;
}

// ── Defined OUTSIDE Properties so React never re-mounts it on parent re-render
const FilterSidebar = ({ filters, setFilter, clearAll, activeCount }: SidebarProps) => (
  <div className="space-y-0">
    {/* Location */}
    <div className="luxury-filter-group">
      <span className="luxury-filter-label">Location</span>
      <input
        id="f-location"
        type="text"
        value={filters.location}
        onChange={(e) => setFilter("location", e.target.value)}
        placeholder="City or area"
        className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground outline-none focus:border-foreground focus:ring-2 focus:ring-foreground/10 transition-all duration-200"
      />
    </div>

    {/* Property Type */}
    <div className="luxury-filter-group">
      <span className="luxury-filter-label">Property Type</span>
      <div className="flex flex-wrap gap-2">
        {PROPERTY_TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setFilter("type", filters.type === t ? "" : t)}
            className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all duration-200 uppercase tracking-[0.02em] ${
              filters.type === t
                ? "bg-foreground text-white border-foreground"
                : "bg-background text-foreground border-border hover:border-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
    </div>

    {/* Price Range */}
    <div className="luxury-filter-group">
      <span className="luxury-filter-label">Price Range</span>
      <div className="grid grid-cols-2 gap-3">
        <input
          id="f-min"
          type="number"
          min={0}
          value={filters.minPrice}
          onChange={(e) => setFilter("minPrice", e.target.value)}
          placeholder="Min $"
          className="px-4 py-3 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground outline-none focus:border-foreground focus:ring-2 focus:ring-foreground/10 transition-all duration-200"
        />
        <input
          id="f-max"
          type="number"
          min={0}
          value={filters.maxPrice}
          onChange={(e) => setFilter("maxPrice", e.target.value)}
          placeholder="Max $"
          className="px-4 py-3 rounded-lg border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground outline-none focus:border-foreground focus:ring-2 focus:ring-foreground/10 transition-all duration-200"
        />
      </div>
    </div>

    {/* Bedrooms */}
    <div className="luxury-filter-group">
      <span className="luxury-filter-label">Bedrooms</span>
      <div className="flex flex-wrap gap-2">
        {BEDROOM_OPTIONS.map((b) => (
          <button
            key={b}
            onClick={() => setFilter("bedrooms", filters.bedrooms === b ? "" : b)}
            className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all duration-200 uppercase tracking-[0.02em] ${
              filters.bedrooms === b
                ? "bg-foreground text-white border-foreground"
                : "bg-background text-foreground border-border hover:border-foreground"
            }`}
          >
            {b}
          </button>
        ))}
      </div>
    </div>

    {/* Sort */}
    <div className="luxury-filter-group">
      <span className="luxury-filter-label">Sort By</span>
      <div className="relative">
        <select
          id="f-sort"
          value={filters.sort}
          onChange={(e) => setFilter("sort", e.target.value)}
          className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground text-sm appearance-none cursor-pointer outline-none focus:border-foreground focus:ring-2 focus:ring-foreground/10 transition-all duration-200 pr-8"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown
          size={14}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
        />
      </div>
    </div>

    {/* Clear */}
    {activeCount > 0 && (
      <button
        onClick={clearAll}
        className="w-full py-3 text-sm font-bold text-foreground border-2 border-border rounded-lg hover:bg-foreground hover:text-white hover:border-foreground transition-all duration-300 flex items-center justify-center gap-2 uppercase tracking-[0.02em]"
      >
        <X size={14} /> Clear All
      </button>
    )}
  </div>
);

const PropertySkeletons = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
    {Array.from({ length: 6 }).map((_, i) => (
      <div key={i} className="rounded-2xl overflow-hidden border-2 border-border animate-pulse">
        <div className="aspect-[4/3] bg-muted" />
        <div className="p-6 space-y-4">
          <div className="h-5 bg-muted rounded w-3/4" />
          <div className="h-4 bg-muted rounded w-1/2" />
          <div className="h-px bg-border my-4" />
          <div className="h-4 bg-muted rounded w-full" />
        </div>
      </div>
    ))}
  </div>
);

const Properties = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [filters, setFilters] = useState<Filters>({
    location: searchParams.get("q") || searchParams.get("location") || "",
    type: searchParams.get("type") || "",
    bedrooms: searchParams.get("bedrooms") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    sort: "newest",
  });

  const activeCount = [
    filters.location, filters.type, filters.bedrooms,
    filters.minPrice, filters.maxPrice,
  ].filter(Boolean).length;

  const loadProperties = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await propertyAPI.getAll({
        location:  filters.location  || undefined,
        type:      filters.type      || undefined,
        bedrooms:  filters.bedrooms  ? filters.bedrooms.replace("+", "") : undefined,
        minPrice:  filters.minPrice  || undefined,
        maxPrice:  filters.maxPrice  || undefined,
        sort:      filters.sort,
      });
      const data = Array.isArray(res.data) ? res.data : [];
      setProperties(data.map(mapProperty));
    } catch (err: unknown) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Failed to load properties."
          : "Failed to load properties."
      );
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [filters.location, filters.type, filters.bedrooms, filters.minPrice, filters.maxPrice, filters.sort]);

  useEffect(() => { loadProperties(); }, [loadProperties]);

  const setFilter = (key: keyof Filters, val: string) =>
    setFilters((prev) => ({ ...prev, [key]: val }));

  const clearAll = () => {
    setFilters({ location: "", type: "", bedrooms: "", minPrice: "", maxPrice: "", sort: "newest" });
    setSearchParams({});
  };

  const sidebarProps: SidebarProps = { filters, setFilter, clearAll, activeCount };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Page Header */}
      <div className="pt-24 bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-12 flex items-end justify-between gap-6 flex-wrap">
          <div className="luxury-section-header">
            <p className="luxury-section-subtitle">Browse</p>
            <h1 className="h1">All Properties</h1>
          </div>
          <div className="flex items-center gap-4">
            {!loading && (
              <p className="font-sans text-base text-muted-foreground font-medium">
                {properties.length} {properties.length === 1 ? "property" : "properties"} found
              </p>
            )}
            {/* Mobile filter toggle */}
            <button
              id="mobile-filter-btn"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden flex items-center gap-2 px-5 py-3 border-2 border-border rounded-lg font-sans text-sm font-bold hover:bg-muted transition-all duration-300 uppercase tracking-[0.02em]"
            >
              <SlidersHorizontal size={16} />
              Filters
              {activeCount > 0 && (
                <span className="bg-foreground text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-semibold">
                  {activeCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex gap-10">

          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-72 xl:w-80 shrink-0">
            <div className="sticky top-32 bg-white rounded-2xl border-2 border-border p-8 shadow-md">
              <div className="flex items-center justify-between mb-8">
                <span className="font-sans text-sm font-bold text-foreground flex items-center gap-3 uppercase tracking-[0.03em]">
                  <SlidersHorizontal size={18} /> Filters
                </span>
                {activeCount > 0 && (
                  <span className="bg-foreground text-white text-xs rounded-full px-3 py-1 font-sans font-semibold">
                    {activeCount} active
                  </span>
                )}
              </div>
              <FilterSidebar {...sidebarProps} />
            </div>
          </aside>

          {/* Property Grid */}
          <div className="flex-1 min-w-0">
            {loading && <PropertySkeletons />}

            {!loading && error && (
              <div className="text-center py-24">
                <p className="font-sans text-base text-red-500 mb-6">{error}</p>
                <button
                  onClick={loadProperties}
                  className="px-6 py-3 border-2 border-border rounded-lg font-sans text-sm font-bold hover:bg-muted transition-all duration-300 uppercase tracking-[0.02em]"
                >
                  Try Again
                </button>
              </div>
            )}

            {!loading && !error && properties.length === 0 && (
              <div className="text-center py-32">
                <p className="text-5xl mb-6">🏠</p>
                <p className="font-serif text-2xl text-foreground mb-3">No properties found</p>
                <p className="font-sans text-base text-muted-foreground mb-8 max-w-md mx-auto">
                  Try adjusting your filters or browse all available properties.
                </p>
                <button
                  onClick={clearAll}
                  className="px-8 py-3 bg-foreground text-white font-sans text-sm font-bold hover:opacity-90 transition-all duration-300 rounded-lg uppercase tracking-[0.02em]"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {!loading && !error && properties.length > 0 && (
              <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
                {properties.map((p, i) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.05 }}
                  >
                    <PropertyCard property={p} />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/40 z-40 lg:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.26 }}
              className="fixed left-0 top-0 h-full w-80 bg-white z-50 overflow-y-auto p-6 shadow-xl lg:hidden"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="font-sans text-sm font-semibold text-foreground flex items-center gap-2">
                  <SlidersHorizontal size={14} /> Filters
                </span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
              <FilterSidebar {...sidebarProps} />
              <button
                onClick={() => setMobileOpen(false)}
                className="w-full mt-6 py-3 bg-foreground text-white font-sans text-sm font-medium rounded-xl"
              >
                Show {properties.length} Results
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

export default Properties;
