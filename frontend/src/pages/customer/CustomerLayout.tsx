import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { 
  LogOut, Menu, LayoutDashboard, 
  Home, Heart, Calendar, FileText, Bell, ChevronDown, UserCircle2
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useUserAuth } from '@/components/UserAuthContext';

const NAV_ITEMS = [
  { name: 'Dashboard',   to: '/customer/dashboard',   icon: LayoutDashboard },
  { name: 'Properties',  to: '/customer/properties',  icon: Home },
  { name: 'Saved',       to: '/customer/saved',       icon: Heart },
  { name: 'Site Visits', to: '/customer/visits',      icon: Calendar },
  { name: 'Documents',   to: '/customer/documents',   icon: FileText },
  { name: 'My Account',  to: '/customer/profile',     icon: UserCircle2 },
];

export default function CustomerLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useUserAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayName = user?.name || 'User';
  const initials = displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
  const role = user?.role || 'Client';

  return (
    <div className="flex h-screen overflow-hidden bg-transparent font-sans">
      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/20 lg:hidden backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-[#f3f4f6] transform transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col`}
      >
        <div className="h-24 flex flex-col justify-center px-6 shrink-0">
          <span className="font-sans font-semibold text-2xl text-[#111111] tracking-tight">
            Estately
          </span>
          <span className="text-[10px] text-[#9ca3af] font-semibold tracking-widest uppercase">Portal</span>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.name}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-4 px-5 py-3 rounded-full text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-[#111111] text-white shadow-md'
                    : 'text-[#6b7280] hover:bg-[#f9fafb] hover:text-[#111111]'
                }`
              }
            >
              <item.icon size={18} strokeWidth={2} />
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-[#f3f4f6] shrink-0">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-4 px-5 py-3 rounded-full text-[13px] font-medium text-[#6b7280] transition-all hover:text-red-500 hover:bg-red-50"
          >
            <LogOut size={18} strokeWidth={2} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-24 shrink-0 flex items-center justify-between px-8 bg-transparent">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden w-10 h-10 rounded-full bg-white border border-[#f3f4f6] flex items-center justify-center text-[#6b7280] shadow-sm"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={18} />
            </button>
          </div>

          <div className="flex items-center gap-6">
            <button className="w-12 h-12 rounded-full bg-white border border-[#f3f4f6] flex items-center justify-center text-[#6b7280] hover:text-[#111111] transition-all shadow-sm">
               <Bell size={20} strokeWidth={2} />
            </button>
            <NavLink
              to="/customer/profile"
              className="flex items-center gap-3 pl-2 bg-white border border-[#f3f4f6] rounded-full p-1.5 pr-4 shadow-sm hover:shadow-md transition-all"
            >
              <div className="w-9 h-9 rounded-full bg-[#111111] flex items-center justify-center text-white font-bold text-xs">
                {initials}
              </div>
              <div className="flex flex-col text-left">
                <p className="text-[13px] font-semibold text-[#111111] leading-tight">{displayName}</p>
                <p className="text-[10px] text-[#6b7280] font-medium leading-tight capitalize">{role}</p>
              </div>
              <ChevronDown size={14} className="text-[#9ca3af] ml-1" />
            </NavLink>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 md:p-10 no-scrollbar relative">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
