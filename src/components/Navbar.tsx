import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, LogOut, Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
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
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const { isAuthenticated: adminAuth, logout: adminLogout } = useAuth();
  const { isAuthenticated: userAuth, logout: userLogout, user } = useUserAuth();
  const { unreadCount } = useRealtimeNotifications({ enabled: adminAuth || userAuth });

  const handleLogout = () => {
    if (adminAuth) {
      adminLogout();
    } else if (userAuth) {
      userLogout();
    }
    setOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel-strong">
      <div className="container mx-auto flex items-center justify-between h-20 px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-serif text-2xl font-bold tracking-wide text-primary">
            ROUGE RIVER
          </span>
          <span className="hidden sm:block text-xs font-sans uppercase tracking-[0.3em] text-muted-foreground border-l border-border pl-2 ml-1">
            Luxury Homes
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={`text-sm font-sans font-medium tracking-wide uppercase transition-colors duration-300 hover:text-primary ${
                location.pathname === link.to ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {adminAuth && (
            <>
              <Link
                to="/admin/dashboard"
                className="text-sm font-sans font-medium tracking-wide uppercase text-muted-foreground hover:text-primary transition-colors"
              >
                Dashboard
              </Link>
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-1 text-muted-foreground hover:text-primary transition-colors"
                  aria-label="Notifications"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm font-sans font-medium tracking-wide uppercase text-muted-foreground hover:text-primary transition-colors"
              >
                <LogOut size={14} />
                Logout
              </button>
            </>
          )}

          {userAuth ? (
            <>
              <div className="flex items-center gap-3 text-sm font-sans text-muted-foreground">
                <span>{user?.name}</span>
              </div>
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-1 text-muted-foreground hover:text-primary transition-colors"
                  aria-label="Notifications"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm font-sans font-medium tracking-wide uppercase text-muted-foreground hover:text-primary transition-colors"
              >
                <LogOut size={14} />
                Logout
              </button>
            </>
          ) : !adminAuth ? (
            <>
              <Link
                to="/login"
                className="text-sm font-sans font-medium tracking-wide uppercase text-muted-foreground hover:text-primary transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-6 py-2.5 bg-primary text-primary-foreground text-sm font-sans font-medium tracking-wide uppercase rounded-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/20"
              >
                Register
              </Link>
            </>
          ) : null}
        </div>

        <button
          className="md:hidden text-foreground"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Notification Dropdown (Desktop) */}
      {showNotifications && (adminAuth || userAuth) && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="hidden md:absolute md:top-20 md:right-4 md:w-96 md:block md:z-50"
        >
          <NotificationCenter isOpen={true} onClose={() => setShowNotifications(false)} />
        </motion.div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-panel-strong border-t border-border"
          >
            <div className="flex flex-col py-6 px-6 gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="text-sm font-sans font-medium tracking-wide uppercase text-foreground hover:text-primary transition-colors"
                >
                  {link.label}
                </Link>
              ))}

              {adminAuth && (
                <>
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setOpen(false)}
                    className="text-sm font-sans font-medium tracking-wide uppercase text-foreground hover:text-primary transition-colors"
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-sm font-sans font-medium tracking-wide uppercase text-foreground hover:text-primary transition-colors text-left"
                  >
                    <LogOut size={14} />
                    Logout (Admin)
                  </button>
                </>
              )}

              {userAuth ? (
                <>
                  <div className="text-sm font-sans text-foreground">Welcome, {user?.name}</div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-sm font-sans font-medium tracking-wide uppercase text-foreground hover:text-primary transition-colors text-left"
                  >
                    <LogOut size={14} />
                    Logout
                  </button>
                </>
              ) : !adminAuth ? (
                <>
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="text-sm font-sans font-medium tracking-wide uppercase text-foreground hover:text-primary transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setOpen(false)}
                    className="px-6 py-2.5 bg-primary text-primary-foreground text-sm font-sans font-medium tracking-wide uppercase rounded-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/20 inline-block"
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
