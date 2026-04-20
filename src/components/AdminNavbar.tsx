import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, Bell, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/components/AuthContext';
import { useRealtimeNotifications } from '@/hooks/useRealtimeNotifications';
import { NotificationCenter } from '@/components/NotificationCenter';

const adminNavLinks = [
  { label: 'Dashboard', to: '/admin/dashboard' },
  { label: 'Properties', to: '/admin/properties' },
  { label: 'Bookings', to: '/admin/bookings' },
  { label: 'Leads', to: '/admin/leads' },
  { label: 'Deals', to: '/admin/deals' },
];

const AdminNavbar = () => {
  const [open, setOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { admin, logout } = useAuth();
  const { unreadCount } = useRealtimeNotifications({ enabled: !!admin });

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
    setOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel-strong border-b border-white/20">
      <div className="container mx-auto flex items-center justify-between h-20 px-6">
        {/* Logo */}
        <Link to="/admin/dashboard" className="flex items-center gap-2">
          <span className="font-sans text-2xl font-bold tracking-[0.08em] text-primary">
            ROUGE RIVER
          </span>
          <span className="hidden sm:block text-sm font-sans text-muted-foreground border-l border-border pl-2 ml-1">
            Luxury Homes
          </span>
          <span className="hidden rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[10px] font-sans font-bold uppercase tracking-[0.18em] text-primary md:inline-flex">
            CRM
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-10">
          {adminNavLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={`text-base font-sans font-semibold tracking-[0.04em] transition-colors duration-300 hover:text-primary ${
                location.pathname === link.to ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              {link.label}
            </Link>
          ))}

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-4 py-2 text-sm font-sans font-semibold tracking-[0.04em] text-muted-foreground transition-colors duration-300 hover:border-primary hover:text-primary"
          >
            View Website
            <ArrowUpRight size={14} />
          </a>

          {admin?.name && (
            <>
              <span className="text-base font-sans text-muted-foreground">
                {admin.name}
              </span>
              <div className="w-px h-5 bg-border" />
            </>
          )}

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
            className="flex items-center gap-2 text-base font-sans font-semibold tracking-[0.04em] text-muted-foreground hover:text-primary transition-colors"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>

        {/* Notification Dropdown (Desktop) */}
        {showNotifications && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="hidden md:absolute md:top-20 md:right-4 md:w-96 md:block md:z-50"
          >
            <NotificationCenter isOpen={true} onClose={() => setShowNotifications(false)} />
          </motion.div>
        )}

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden text-foreground"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-panel-strong border-t border-border"
          >
            <div className="flex flex-col py-6 px-6 gap-4">
              {adminNavLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className={`text-base font-sans font-semibold tracking-[0.03em] transition-colors duration-300 ${
                    location.pathname === link.to
                      ? 'text-primary'
                      : 'text-foreground hover:text-primary'
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              <div className="border-t border-border pt-4">
                <p className="mb-3 text-xs font-sans uppercase tracking-[0.2em] text-muted-foreground">
                  Public Site
                </p>
                <a
                  href="/"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center gap-2 text-base font-sans font-semibold tracking-[0.03em] text-foreground transition-colors duration-300 hover:text-primary"
                >
                  View Website
                  <ArrowUpRight size={14} />
                </a>
              </div>

              <div className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs font-sans font-semibold uppercase tracking-[0.18em] text-primary">
                CRM Workspace
              </div>

              {admin?.name && (
                <div className="border-t border-border pt-4 mt-2">
                  <span className="text-base font-sans text-muted-foreground">
                    Admin: {admin.name}
                  </span>
                </div>
              )}

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-base font-sans font-semibold tracking-[0.03em] text-foreground hover:text-primary transition-colors text-left"
              >
                <LogOut size={14} />
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default AdminNavbar;
