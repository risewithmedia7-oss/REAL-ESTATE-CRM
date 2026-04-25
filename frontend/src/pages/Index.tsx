import Navbar from "@/components/Navbar";
import CompanyOnboardingBanner from "@/components/CompanyOnboardingBanner";
import HeroSection from "@/components/HeroSection";
import FeaturedProperties from "@/components/FeaturedProperties";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen page-gradient-bg">
      <Navbar />
      <HeroSection />
      <CompanyOnboardingBanner />
      <FeaturedProperties />
      <Footer />
    </div>
  );
};

export default Index;
