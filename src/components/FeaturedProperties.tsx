import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import PropertyCard from "./PropertyCard";
import { properties } from "@/lib/properties";

const FeaturedProperties = () => {
  return (
    <section className="py-24 md:py-32 px-6">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 glass-panel rounded-sm py-12 px-6"
        >
          <p className="font-sans text-xs uppercase tracking-[0.4em] text-primary mb-4">
            Portfolio
          </p>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
            Featured Estates
          </h2>
          <p className="font-sans text-muted-foreground max-w-xl mx-auto leading-relaxed">
            A curated selection of extraordinary properties, each chosen for its exceptional character, location, and uncompromising quality.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.slice(0, 6).map((property, index) => (
            <PropertyCard key={property.id} property={property} index={index} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-16"
        >
          <Link
            to="/properties"
            className="inline-flex items-center gap-3 px-8 py-4 glass-panel-strong border border-primary text-primary font-sans text-sm uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:bg-primary hover:text-primary-foreground"
          >
            View All Properties
            <ArrowRight size={16} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturedProperties;
