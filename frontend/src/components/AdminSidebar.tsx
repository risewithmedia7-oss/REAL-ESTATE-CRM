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
  Fingerprint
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
        
        {admin?.role === 'superadmin' && (
          <div className="mt-4 pt-4 border-t border-[rgba(201,169,110,0.15)]">
            <Link
              to="/admin/approvals/identities"
              className={`sidebar-nav-item ${isActive('/admin/approvals/identities') ? 'active' : ''}`}
            >
              <Fingerprint size={16} className={isActive('/admin/approvals/identities') ? 'text-accent' : ''} />
              <span className="text-accent font-bold">Identity Vault</span>
            </Link>
          </div>
        )}
      </nav>

      {/* Profile / Account Node */}
      <div className="mt-auto pt-6 border-t border-[rgba(201,169,110,0.15)]">
        <Link 
          to={admin?.role === 'superadmin' ? '/admin/approvals/profile' : '/admin/profile'} 
          className="flex items-center gap-3 group px-2 py-3 rounded-xl hover:bg-[#C9A96E]/5 transition-all duration-300"
        >
          <div className="w-10 h-10 bg-white border border-[rgba(201,169,110,0.3)] flex items-center justify-center rounded-lg shadow-sm group-hover:border-[#C9A96E]/50 transition-all">
            <span className="font-body text-[11px] font-bold text-[#C9A96E]">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-body text-[13px] font-semibold text-[#1E2235] group-hover:text-[#C9A96E] transition-colors truncate">
              {admin?.name || 'Authorized User'}
            </p>
            <p className="font-body text-[9px] text-[#8A8578] uppercase tracking-widest flex items-center gap-1.5">
              <span className={`w-1 h-1 rounded-full ${admin?.role === 'superadmin' ? 'bg-accent' : 'bg-emerald-500'}`} />
              {admin?.role || 'Manager'}
            </p>
          </div>
        </Link>
      </div>
    </aside>
  );
}
