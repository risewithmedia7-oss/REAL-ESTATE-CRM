import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  CalendarCheck,
  Users,
  Handshake,
  UserRound,
  MapPin,
  Banknote,
  User,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Zap,
  ArrowUpDown,
} from 'lucide-react';
import { useAuth } from '@/components/AuthContext';

const navLinks = [
  { label: 'Dashboard',    to: '/admin/dashboard',   icon: LayoutDashboard },
  { label: 'Properties',   to: '/admin/properties',  icon: Building2 },
  { label: 'Leads',        to: '/admin/leads',       icon: Users },
  { label: 'Deals',        to: '/admin/deals',       icon: Handshake },
  { label: 'Contacts',     to: '/admin/contacts',    icon: UserRound },
  { label: 'Site Visits',  to: '/admin/visits',      icon: MapPin },
  { label: 'Automation',   to: '/admin/automation',  icon: Zap },
  { label: 'Import/Export',to: '/admin/import-export',icon: ArrowUpDown },
  { label: 'Profile',      to: '/admin/profile',     icon: User },
];

export default function AdminSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { admin, logout, isCompanyActive } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const isActive = (to: string) =>
    location.pathname === to || location.pathname.startsWith(to + '/');

  const filteredLinks = isCompanyActive 
    ? navLinks 
    : [
        { label: 'Subscription', to: '/admin/payment-setup', icon: Banknote },
        { label: 'Profile',      to: '/admin/profile',      icon: User },
      ];

  return (
    <aside className="crm-sidebar flex flex-col h-screen sticky top-0 overflow-y-auto no-scrollbar">
      {/* Brand */}
      <div className="px-5 py-6 border-b border-[hsl(var(--sidebar-border))]">
        <div className="flex items-center gap-2.5">
          <div
            className="h-8 w-8 rounded-md flex items-center justify-center flex-shrink-0"
            style={{ background: 'hsl(var(--primary))' }}
          >
            <Building2 className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-[13px] font-bold tracking-widest uppercase text-white/90">
              {isCompanyActive ? 'Estate Luxe' : 'Pending Activation'}
            </p>
            <p className="text-[10px] text-white/40 tracking-wider uppercase mt-0.5">
              CRM
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="px-3 pb-2 text-[10px] uppercase tracking-[0.15em] text-white/30 font-medium">
          {isCompanyActive ? 'Workspace' : 'Activation Required'}
        </p>
        {filteredLinks.map(({ label, to, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={`crm-sidebar-link ${isActive(to) ? 'active' : ''}`}
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            <span className="flex-1">{label}</span>
            {isActive(to) && <ChevronRight className="h-3 w-3 opacity-60" />}
          </Link>
        ))}

        {admin?.role === 'superadmin' && (
          <>
            <p className="px-3 pb-2 pt-6 text-[10px] uppercase tracking-[0.15em] text-white/30 font-medium">
              System
            </p>
            <Link
              to="/admin/approvals"
              className={`crm-sidebar-link ${isActive('/admin/approvals') ? 'active' : ''}`}
            >
              <ShieldCheck className="h-4 w-4 flex-shrink-0 text-amber-400" />
              <span className="flex-1">Approvals</span>
              {isActive('/admin/approvals') && <ChevronRight className="h-3 w-3 opacity-60" />}
            </Link>
          </>
        )}
      </nav>

      {/* User + Logout */}
      <div className="px-3 pb-5 pt-3 border-t border-[hsl(var(--sidebar-border))]">
        {admin?.name && (
          <div className="px-3 py-2.5 mb-2 rounded-lg" style={{ background: 'hsl(var(--sidebar-hover-bg))' }}>
            <p className="text-[11px] uppercase tracking-wider text-white/35 mb-0.5">Admin</p>
            <p className="text-sm font-medium text-white/80 truncate">{admin.name}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="crm-sidebar-link w-full hover:!text-red-400"
        >
          <LogOut className="h-4 w-4 flex-shrink-0" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
