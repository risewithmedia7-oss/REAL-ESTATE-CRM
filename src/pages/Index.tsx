import Navbar from "@/components/Navbar";
import CompanyOnboardingBanner from "@/components/CompanyOnboardingBanner";
import HeroSection from "@/components/HeroSection";
import FeaturedProperties from "@/components/FeaturedProperties";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen page-gradient-bg">
      <Navbar />
      {/* Add spacing for fixed navbar (h-20 = 5rem = 80px) */}
      <div className="h-20"></div>
      <CompanyOnboardingBanner />
      <HeroSection />
      <FeaturedProperties />
      <Footer />
    </div>
  );
};

export default Index;
