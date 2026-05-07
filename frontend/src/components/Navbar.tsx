import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, LogOut, ArrowRight, UserCircle } from "lucide-react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useAuth } from "@/components/AuthContext";
import { useUserAuth } from "@/components/UserAuthContext";

const navLinks = [
  { label: "Portfolio", to: "/properties" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated: adminAuth, logout: adminLogout } = useAuth();
  const { isAuthenticated: userAuth, logout: userLogout, user } = useUserAuth();
  
  const { scrollY } = useScroll();
  
  // Dynamic values based on scroll
  const navWidth = useTransform(scrollY, [0, 50], ["95%", "90%"]);
  const navPadding = useTransform(scrollY, [0, 50], ["16px 24px", "12px 20px"]);
  const navOpacity = useTransform(scrollY, [0, 50], [0.95, 0.9]);
  const navScale = useTransform(scrollY, [0, 50], [1, 0.98]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    if (adminAuth) adminLogout();
    else if (userAuth) userLogout();
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <header className="fixed top-6 left-0 right-0 z-[1000] flex justify-center pointer-events-none">
        <motion.nav
          style={{ 
            width: navWidth,
            padding: navPadding,
            opacity: navOpacity,
            scale: navScale
          }}
          className="pointer-events-auto flex items-center justify-between max-w-[1200px] rounded-full bg-[#0B0F1A]/85 backdrop-blur-[12px] border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] transition-all duration-500"
        >
          {/* Left: Logo */}
          <Link to="/" className="group flex items-center gap-1 shrink-0 px-2">
            <span className="font-display text-2xl font-400 tracking-[-0.02em] text-[#F5F0E8]">
              Estately<span className="text-[#C9A96E]">.</span>
            </span>
          </Link>

          {/* Center: Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => {
              const active = location.pathname === link.to ||
                (link.to.includes('?') && location.pathname + location.search === link.to);
              return (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`nav-link !text-[13px] !font-500 tracking-wide uppercase ${active ? "active" : ""}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right: CTA & Mobile Toggle */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden lg:flex items-center gap-6">
              {userAuth ? (
                <div className="flex items-center gap-6">
                  <Link
                    to="/customer/dashboard"
                    className="flex items-center gap-2 font-body text-[12px] font-500 text-[#C9A96E] hover:text-[#F5F0E8] transition-colors uppercase tracking-wider"
                  >
                    <UserCircle size={16} />
                    Portal
                  </Link>
                  <div className="flex items-center gap-4 border-l border-white/10 pl-6">
                    <span className="font-body text-xs text-[#8A8578]">
                      {user?.name?.split(" ")[0]}
                    </span>
                    <button
                      onClick={handleLogout}
                      className="text-[#8A8578] hover:text-[#C9A96E] transition-colors"
                    >
                      <LogOut size={14} />
                    </button>
                  </div>
                </div>
              ) : adminAuth ? (
                <div className="flex items-center gap-6">
                  <Link
                    to={adminAuth && user?.role === 'superadmin' ? '/admin/approvals/profile' : '/admin/profile'}
                    className="flex items-center gap-2 font-body text-[12px] font-500 text-[#C9A96E] hover:text-[#F5F0E8] transition-colors uppercase tracking-wider"
                  >
                    <UserCircle size={16} />
                    Account
                  </Link>
                  <div className="flex items-center gap-4 border-l border-white/10 pl-6">
                    <Link
                      to="/admin/dashboard"
                      className="btn-secondary !py-2 !px-5 !text-[11px] !rounded-full"
                    >
                      Workspace
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="text-[#8A8578] hover:text-[#C9A96E] transition-colors"
                    >
                      <LogOut size={14} />
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="font-body text-[12px] font-500 text-[#C9A96E] border border-[#C9A96E]/40 px-6 py-2 rounded-full hover:bg-[#C9A96E] hover:text-[#0B0F1A] transition-all duration-400 uppercase tracking-wider"
                >
                  Request Access
                </Link>
              )}
            </div>

            {/* Mobile Toggle */}
            <button
              className="lg:hidden text-[#F5F0E8] w-10 h-10 flex items-center justify-center bg-white/5 rounded-full hover:bg-white/10 transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </motion.nav>
      </header>

      {/* Full-screen Dark Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[1100] bg-[#0B0F1A] flex flex-col justify-center items-center"
          >
            <button
              className="absolute top-8 right-8 text-[#F5F0E8] w-12 h-12 flex items-center justify-center bg-white/5 rounded-full"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <X size={28} />
            </button>

            <div className="flex flex-col items-center gap-10">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.5 }}
                >
                  <Link
                    to={link.to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="font-display text-4xl font-300 text-[#F5F0E8] hover:text-[#C9A96E] transition-colors"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: navLinks.length * 0.08, duration: 0.5 }}
                className="mt-8"
              >
                {!userAuth && !adminAuth ? (
                  <Link
                    to="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="btn-secondary !rounded-full"
                  >
                    Request Access
                    <ArrowRight size={16} />
                  </Link>
                ) : (
                  <div className="flex flex-col items-center gap-6">
                    <Link
                      to={userAuth ? "/customer/dashboard" : "/admin/dashboard"}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="btn-secondary !rounded-full"
                    >
                      Access Portal
                      <UserCircle size={18} />
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="font-body text-sm text-[#8A8578] flex items-center gap-3 uppercase tracking-[0.2em]"
                    >
                      <LogOut size={16} />
                      Terminate Session
                    </button>
                  </div>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
