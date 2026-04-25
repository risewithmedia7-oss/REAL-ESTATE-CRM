import { useState } from "react";
import { Search, ArrowRight, MapPin, Home, Building2, Landmark } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import heroImage from "@/assets/hero-property.jpg";

const categories = [
  { label: "Homes", icon: Home, type: "House" },
  { label: "Apartments", icon: Building2, type: "Apartment" },
  { label: "Commercial", icon: Landmark, type: "Commercial" },
];

const HeroSection = () => {
  const [query, setQuery] = useState("");
  const [activeType, setActiveType] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (activeType) params.set("type", activeType);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <section className="relative h-screen min-h-[700px] w-full overflow-hidden">
      <img
        src={heroImage}
        alt="Luxury estate"
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />
      <div className="hero-overlay absolute inset-0" />

      <div className="relative z-10 flex flex-col items-center justify-center h-full px-6 text-center">
        {/* Eyebrow */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="font-sans text-xs uppercase tracking-[0.5em] text-white/60 mb-8 font-medium"
        >
          Exceptional Properties · Curated Living
        </motion.p>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="font-serif text-6xl sm:text-7xl md:text-8xl lg:text-[100px] font-bold text-white leading-[1] max-w-6xl"
        >
          Find Your
          <br />
          <span className="italic font-medium">Perfect Home</span>
        </motion.h1>

        {/* Search box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.8 }}
          className="w-full max-w-3xl mt-16"
        >
          <form onSubmit={handleSearch} className="relative">
            <div className="flex items-center bg-white rounded-2xl shadow-2xl overflow-hidden">
              <div className="flex items-center gap-3 flex-1 px-7">
                <Search size={20} className="text-muted-foreground shrink-0" />
                <input
                  id="hero-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="City, neighbourhood, or address…"
                  className="flex-1 py-5 bg-transparent outline-none font-sans text-base text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <button
                type="submit"
                className="m-2 px-8 py-4 bg-foreground text-white font-sans text-sm font-bold rounded-xl hover:opacity-90 transition-all duration-300 flex items-center gap-2 shrink-0 uppercase tracking-[0.02em]"
              >
                Search
                <ArrowRight size={16} />
              </button>
            </div>
          </form>

          {/* Quick type filters */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <button
              type="button"
              onClick={() => { setActiveType(""); navigate("/properties"); }}
              className={`flex items-center gap-1.5 px-5 py-2 rounded-full font-sans text-xs font-semibold transition-all duration-300 border uppercase tracking-[0.03em] ${
                activeType === ""
                  ? "bg-white text-foreground border-white"
                  : "bg-white/15 text-white/80 border-white/30 hover:bg-white/25"
              }`}
            >
              All Types
            </button>
            {categories.map((cat) => (
              <button
                key={cat.type}
                type="button"
                onClick={() => setActiveType(activeType === cat.type ? "" : cat.type)}
                className={`flex items-center gap-2 px-5 py-2 rounded-full font-sans text-xs font-semibold transition-all duration-300 border uppercase tracking-[0.03em] ${
                  activeType === cat.type
                    ? "bg-white text-foreground border-white"
                    : "bg-white/15 text-white/80 border-white/30 hover:bg-white/25"
                }`}
              >
                <cat.icon size={14} />
                {cat.label}
              </button>
            ))}
          </div>
        </motion.div>


      </div>

      {/* Scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <div className="w-px h-12 bg-gradient-to-b from-white/40 to-transparent animate-pulse" />
      </motion.div>
    </section>
  );
};

export default HeroSection;
