import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Building2 } from "lucide-react";

const CompanyOnboardingBanner = () => {
  const [isVisible, setIsVisible] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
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
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="w-full bg-surface border-b border-border relative z-[100]"
        >
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
              
              {/* Message */}
              <div className="flex items-center gap-4 text-center md:text-left">
                <div className="w-10 h-10 bg-surface-soft border border-border flex items-center justify-center shrink-0 rounded-[24px]">
                  <Building2 size={18} className="text-gold" />
                </div>
                <div>
                  <h4 className="font-display text-sm font-bold text-primary-lux">Architect Your Empire</h4>
                  <p className="text-[10px] text-secondary-lux uppercase tracking-wider font-semibold">
                    Institutional CRM solutions for elite portfolios.
                  </p>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center justify-center gap-6">
                <button
                  onClick={handleCreateCRM}
                  className="px-6 py-2 bg-gold text-white text-[10px] font-bold uppercase tracking-wider transition-colors hover:bg-gold-dark rounded-md shadow-sm"
                >
                  Create Platform
                </button>
                <button
                  onClick={handleAdminLogin}
                  className="text-[10px] text-secondary-lux hover:text-primary-lux transition-colors uppercase tracking-wider font-bold"
                >
                  Advisor Login
                </button>
                <div className="w-px h-4 bg-border hidden sm:block" />
                <button
                  onClick={handleClose}
                  className="text-muted-lux hover:text-primary-lux transition-colors"
                >
                  <X size={16} strokeWidth={2} />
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
