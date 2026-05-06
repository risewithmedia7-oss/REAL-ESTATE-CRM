import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  UserCircle,
  Handshake,
  Home,
  Calendar,
  BarChart2,
  Banknote,
  CheckSquare,
  FileDown,
  Settings,
} from 'lucide-react';
import { useAuth } from '@/components/AuthContext';

const navLinks = [
  { label: 'Intelligence', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Leads Pipeline', to: '/admin/leads', icon: Users },
  { label: 'Portfolio', to: '/admin/properties', icon: Building2 },
  { label: 'Relations', to: '/admin/contacts', icon: UserCircle },
  { label: 'Active Deals', to: '/admin/deals', icon: Handshake },
  { label: 'Booking Desk', to: '/admin/bookings', icon: Home },
  { label: 'Site Tours', to: '/admin/visits', icon: Calendar },
  { label: 'Insights', to: '/admin/analytics', icon: BarChart2 },
  { label: 'Commissions', to: '/admin/commissions', icon: Banknote },
  { label: 'Workflows', to: '/admin/automation', icon: CheckSquare },
  { label: 'Data Exchange', to: '/admin/import-export', icon: FileDown },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export default function AdminSidebar() {
  const location = useLocation();
  const { admin } = useAuth();

  const isActive = (to: string) => {
    if (to === '/admin/settings') return location.pathname.startsWith('/admin/settings');
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  const initials = admin?.name
    ? admin.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'AD';

  return (
    <aside className="crm-sidebar" aria-label="CRM Navigation">
      {/* Brand */}
      <div className="mb-10">
        <Link to="/admin/dashboard" className="group">
          <span className="font-display text-2xl text-[#1E2235] tracking-[-0.02em]">
            Estately<span className="text-[#C9A96E]">.</span>
          </span>
          <span className="block font-body text-[10px] text-[#8A8578] uppercase tracking-[0.2em] mt-1">
            Workspace
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col gap-0.5 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
        {navLinks.map(({ label, to, icon: Icon }) => {
          const active = isActive(to);
          return (
            <Link
              key={to}
              to={to}
              className={`sidebar-nav-item ${active ? 'active' : ''}`}
            >
              <Icon size={16} className={active ? 'text-[#C9A96E]' : ''} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Profile */}
      <div className="mt-auto pt-6 border-t border-[rgba(201,169,110,0.15)]">
        <Link to="/admin/profile" className="flex items-center gap-3 group">
          <div className="w-9 h-9 bg-white border border-[rgba(201,169,110,0.3)] flex items-center justify-center">
            <span className="font-body text-[10px] font-500 text-[#C9A96E]">{initials}</span>
          </div>
          <div>
            <p className="font-body text-[12px] font-500 text-[#1E2235] group-hover:text-[#C9A96E] transition-colors">
              {admin?.name || 'Admin'}
            </p>
            <p className="font-body text-[10px] text-[#8A8578]">
              {admin?.role || 'Manager'}
            </p>
          </div>
        </Link>
      </div>
    </aside>
  );
}
