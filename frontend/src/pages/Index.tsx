import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeaturedProperties from "@/components/FeaturedProperties";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <Navbar />
      <HeroSection />
      <FeaturedProperties />
      <Footer />
    </div>
  );
};

export default Index;
