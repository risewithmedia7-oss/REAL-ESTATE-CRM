import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const CompanyOnboardingBanner = () => {
  const [isVisible, setIsVisible] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user dismissed banner in this session
    const isDismissed = sessionStorage.getItem("dismissCompanyBanner");
    if (isDismissed === "true") {
      setIsVisible(false);
    }
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    sessionStorage.setItem("dismissCompanyBanner", "true");
  };

  const handleCreateCRM = () => {
    navigate("/company/signup");
  };

  const handleAdminLogin = () => {
    navigate("/admin/login");
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="w-full bg-gradient-to-r from-amber-800/95 via-orange-800/95 to-red-900/95 text-white backdrop-blur-md shadow-md border-b border-white/15"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            {/* Desktop: Horizontal Layout */}
            <div className="hidden md:flex items-center justify-between gap-6">
              {/* Left: Message */}
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <span className="text-2xl flex-shrink-0">🏢</span>
                <div className="min-w-0">
                  <p className="font-serif font-bold text-lg text-white">
                    Build Your Real Estate Empire
                  </p>
                  <p className="text-sm text-orange-100">
                    Get your own CRM platform to manage leads, properties & team
                  </p>
                </div>
              </div>

              {/* Right: CTA */}
              <div className="flex items-center gap-4 flex-shrink-0">
                <button
                  onClick={handleCreateCRM}
                  className="bg-white hover:bg-orange-50 text-amber-900 font-serif font-bold px-6 py-2.5 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 whitespace-nowrap"
                >
                  Create CRM Platform
                </button>
                <button
                  onClick={handleAdminLogin}
                  className="text-orange-100 hover:text-white text-sm underline transition-colors duration-200 whitespace-nowrap"
                >
                  Already registered?
                </button>
                <button
                  onClick={handleClose}
                  className="text-orange-200 hover:text-white p-1.5 hover:bg-white/20 rounded-lg transition-colors ml-2"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Mobile: Vertical Stack */}
            <div className="md:hidden">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <span className="text-2xl flex-shrink-0 mt-0.5">🏢</span>
                  <div className="min-w-0">
                    <p className="font-serif font-bold text-base text-white">
                      Build Your Real Estate Empire
                    </p>
                    <p className="text-xs text-orange-100 mt-0.5">
                      Get your own CRM to manage leads, properties & team
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="text-orange-200 hover:text-white p-1.5 hover:bg-white/20 rounded-lg flex-shrink-0"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Mobile Buttons */}
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleCreateCRM}
                  className="w-full bg-white hover:bg-orange-50 text-amber-900 font-serif font-bold py-2.5 rounded-lg transition-all duration-200 text-sm"
                >
                  Create CRM Platform
                </button>
                <button
                  onClick={handleAdminLogin}
                  className="text-center text-orange-100 hover:text-white text-sm underline transition-colors py-1"
                >
                  Already registered?
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CompanyOnboardingBanner;
