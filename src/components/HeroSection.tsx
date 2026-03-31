import { motion } from "framer-motion";
import { Search, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-property.jpg";

const HeroSection = () => {
  return (
    <section className="relative h-screen min-h-[700px] w-full overflow-hidden">
      <img
        src={heroImage}
        alt="Luxury estate with infinity pool overlooking mountains at golden hour"
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />
      <div className="hero-overlay absolute inset-0" />

      <div className="relative z-10 flex flex-col items-center justify-center h-full px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="font-sans text-sm uppercase tracking-[0.4em] text-secondary mb-6"
        >
          Exceptional Properties · Curated Living
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-primary-foreground leading-[1.05] max-w-5xl"
        >
          Find Your
          <br />
          <span className="italic font-medium">Perfect Estate</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="flex flex-col sm:flex-row gap-4 mt-10"
        >
          <Link
            to="/properties"
            className="px-8 py-4 bg-primary text-primary-foreground font-sans text-sm uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 flex items-center gap-3"
          >
            View Properties
            <ArrowRight size={16} />
          </Link>
          <button className="px-8 py-4 glass-panel text-primary-foreground font-sans text-sm uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:bg-primary-foreground/20">
            Book a Call
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.1 }}
          className="mt-16 w-full max-w-3xl"
        >
          <div className="glass-panel-strong rounded-sm px-6 py-4 flex items-center gap-4">
            <Search size={20} className="text-muted-foreground shrink-0" />
            <input
              type="text"
              placeholder="Search by location, property type, or keyword..."
              className="flex-1 bg-transparent border-none outline-none font-sans text-sm text-foreground placeholder:text-muted-foreground"
            />
            <button className="px-6 py-2.5 bg-primary text-primary-foreground text-xs font-sans uppercase tracking-widest font-medium rounded-sm shrink-0 transition-all hover:shadow-lg hover:shadow-primary/20">
              Search
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
