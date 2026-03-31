import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import PropertyCard from "@/components/PropertyCard";
import Footer from "@/components/Footer";
import { properties } from "@/lib/properties";

const Properties = () => {
  return (
    <div className="min-h-screen page-gradient-bg">
      <Navbar />
      <div className="pt-32 pb-24 px-6">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16 glass-panel-strong rounded-sm py-12 px-6"
          >
            <p className="font-sans text-xs uppercase tracking-[0.4em] text-primary mb-4">
              Our Collection
            </p>
            <h1 className="font-serif text-4xl md:text-6xl font-bold text-foreground">
              All Properties
            </h1>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {properties.map((property, index) => (
              <PropertyCard key={property.id} property={property} index={index} />
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Properties;
