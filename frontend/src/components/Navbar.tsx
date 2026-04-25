import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, LogOut, Bell } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/components/AuthContext";
import { useUserAuth } from "@/components/UserAuthContext";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { NotificationCenter } from "@/components/NotificationCenter";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "Properties", to: "/properties" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const { isAuthenticated: adminAuth, logout: adminLogout } = useAuth();
  const { isAuthenticated: userAuth, logout: userLogout, user } = useUserAuth();
  const { unreadCount } = useRealtimeNotifications({ enabled: adminAuth || userAuth });

  const isHomePage = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    if (adminAuth) adminLogout();
    else if (userAuth) userLogout();
    setOpen(false);
  };

  const transparent = isHomePage && !scrolled;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        transparent
          ? "bg-transparent"
          : "bg-white/95 backdrop-blur-md border-b border-border shadow-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between h-20 px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className={`flex flex-col`}>
            <span
              className={`font-serif text-2xl font-bold tracking-wide leading-none transition-colors duration-300 ${
                transparent ? "text-white" : "text-foreground"
              }`}
            >
              ESTATE LUXE
            </span>
            <span
              className={`font-sans text-[0.6rem] uppercase tracking-[0.4em] transition-colors duration-300 ${
                transparent ? "text-white/60" : "text-muted-foreground"
              }`}
            >
              Luxury Homes
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={`text-sm font-medium tracking-[0.05em] uppercase transition-all duration-300 relative group ${
                transparent
                  ? "text-white/90 hover:text-white"
                  : location.pathname === link.to
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {link.label}
              <span
                className={`absolute -bottom-1 left-0 h-0.5 bg-current transition-all duration-300 ${
                  location.pathname === link.to ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
          ))}

          {adminAuth && (
            <>
              <Link
                to="/admin/dashboard"
                className={`text-sm font-medium tracking-[0.05em] uppercase transition-colors duration-300 ${
                  transparent ? "text-white/90 hover:text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Dashboard
              </Link>
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={`relative p-2 rounded-full transition-colors duration-300 ${
                    transparent ? "text-white/90 hover:text-white" : "text-muted-foreground hover:text-foreground"
                  }`}
                  aria-label="Notifications"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 bg-accent text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>
              </div>
              <button
                onClick={handleLogout}
                className={`flex items-center gap-2 text-sm font-medium tracking-[0.05em] uppercase transition-colors duration-300 ${
                  transparent ? "text-white/90 hover:text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LogOut size={14} />
                Logout
              </button>
            </>
          )}

          {userAuth ? (
            <>
              <span className={`text-sm font-medium ${transparent ? "text-white/90" : "text-muted-foreground"}`}>
                {user?.name}
              </span>
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={`relative p-2 rounded-full transition-colors duration-300 ${
                    transparent ? "text-white/90 hover:text-white" : "text-muted-foreground hover:text-foreground"
                  }`}
                  aria-label="Notifications"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 bg-accent text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>
              </div>
              <button
                onClick={handleLogout}
                className={`flex items-center gap-2 text-sm font-medium tracking-[0.05em] uppercase transition-colors duration-300 ${
                  transparent ? "text-white/90 hover:text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LogOut size={14} />
                Logout
              </button>
            </>
          ) : !adminAuth ? (
            <>
              <Link
                to="/login"
                className={`text-sm font-medium tracking-[0.05em] uppercase transition-colors duration-300 ${
                  transparent ? "text-white/90 hover:text-white" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className={`px-6 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 tracking-[0.02em] ${
                  transparent
                    ? "bg-white text-foreground hover:bg-white shadow-lg"
                    : "bg-foreground text-white hover:bg-foreground/90 shadow-md"
                }`}
              >
                Register
              </Link>
            </>
          ) : null}
        </div>

        {/* Mobile hamburger */}
        <button
          className={`md:hidden transition-colors ${transparent ? "text-white" : "text-foreground"}`}
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Notification Dropdown */}
      {showNotifications && (adminAuth || userAuth) && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="hidden md:absolute md:top-20 md:right-4 md:w-96 md:block md:z-50"
        >
          <NotificationCenter isOpen={true} onClose={() => setShowNotifications(false)} />
        </motion.div>
      )}

      {/* Mobile Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white/95 backdrop-blur-md border-t border-border"
          >
            <div className="flex flex-col py-5 px-6 gap-4">
              <Link
                to="/"
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-foreground hover:text-muted-foreground transition-colors"
              >
                Home
              </Link>
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className={`text-sm font-medium transition-colors ${
                    location.pathname === link.to
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              {adminAuth && (
                <>
                  <Link to="/admin/dashboard" onClick={() => setOpen(false)} className="text-sm font-medium text-muted-foreground hover:text-foreground">
                    Dashboard
                  </Link>
                  <button onClick={handleLogout} className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground text-left">
                    <LogOut size={14} /> Logout (Admin)
                  </button>
                </>
              )}

              {userAuth ? (
                <>
                  <div className="text-sm font-medium text-foreground">Welcome, {user?.name}</div>
                  <button onClick={handleLogout} className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground text-left">
                    <LogOut size={14} /> Logout
                  </button>
                </>
              ) : !adminAuth ? (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="text-sm font-medium text-muted-foreground hover:text-foreground">
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setOpen(false)}
                    className="inline-block px-5 py-2 bg-foreground text-white text-sm font-medium rounded-lg text-center"
                  >
                    Register
                  </Link>
                </>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
