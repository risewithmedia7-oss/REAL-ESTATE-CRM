import { useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  Bell, 
  ExternalLink, 
  LogOut, 
  Search, 
  LayoutDashboard, 
  Users, 
  Building2, 
  UserCircle, 
  Menu,
  UserCircle2
} from 'lucide-react';
import AdminSidebar from '@/components/AdminSidebar';
import { NotificationCenter } from '@/components/NotificationCenter';
import { useAuth } from '@/components/AuthContext';
import { useRealtimeNotifications } from '@/hooks/useRealtimeNotifications';

const pageCopy = [
  { match: '/admin/dashboard', title: 'Intelligence', subtitle: 'A calm view of pipeline health and revenue movement.' },
  { match: '/admin/leads', title: 'Leads Pipeline', subtitle: 'Qualify buyer intent and keep follow-ups moving.' },
  { match: '/admin/properties', title: 'Portfolio', subtitle: 'Manage the portfolio your brokers bring to market.' },
  { match: '/admin/bookings', title: 'Booking Desk', subtitle: 'Coordinate inquiries and client requests.' },
  { match: '/admin/deals', title: 'Active Deals', subtitle: 'Track transactions from first contact to close.' },
  { match: '/admin/contacts', title: 'Relations', subtitle: 'Keep relationship context clear and actionable.' },
  { match: '/admin/visits', title: 'Site Tours', subtitle: 'Plan and review scheduled property tours.' },
  { match: '/admin/commissions', title: 'Commissions', subtitle: 'Review broker payouts and approval state.' },
  { match: '/admin/analytics', title: 'Insights', subtitle: 'Read performance signals without the noise.' },
  { match: '/admin/import-export', title: 'Data Exchange', subtitle: 'Move CRM records in and out with confidence.' },
  { match: '/admin/automation', title: 'Workflows', subtitle: 'Shape repeatable tasks and follow-up rules.' },
  { match: '/admin/settings', title: 'Configuration', subtitle: 'Manage workspace defaults and profiles.' },
];

const bottomNavLinks = [
  { label: 'Dash', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Leads', to: '/admin/leads', icon: Users },
  { label: 'Portfolio', to: '/admin/properties', icon: Building2 },
  { label: 'Contacts', to: '/admin/contacts', icon: UserCircle },
];

const AdminLayout = () => {
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { admin, logout } = useAuth();
  const { unreadCount } = useRealtimeNotifications({ enabled: !!admin, showToast: false });

  const currentPage = useMemo(() => {
    return pageCopy.find((page) => location.pathname.startsWith(page.match)) ?? {
      title: 'Workspace',
      subtitle: 'Manage the work behind every listing.',
    };
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-[100dvh] bg-[#F5F0E8] overflow-x-hidden">
      {/* Sidebar — hidden on mobile */}
      <div className="hidden lg:block">
        <AdminSidebar />
      </div>

      <main className="flex-1 lg:ml-[280px] transition-all duration-700 min-w-0">
        {/* Top Bar */}
        <div className="px-4 lg:px-8 py-4 flex items-center justify-between bg-white border-b border-[rgba(201,169,110,0.15)] sticky top-0 z-30">
          <div className="flex items-center gap-4">
            {/* Mobile Sidebar Trigger (Optional placeholder or just logo) */}
            <span className="lg:hidden font-display text-xl text-[#1E2235]">Estately<span className="text-[#C9A96E]">.</span></span>
            
            <span className="hidden lg:block font-body text-[12px] text-[#8A8578]">
              Workspace / <span className="text-[#1E2235] font-500">{currentPage.title}</span>
            </span>
          </div>

          <div className="flex items-center gap-4 lg:gap-6">
            <Link to="/" target="_blank" className="hidden sm:flex font-body text-[12px] text-[#8A8578] hover:text-[#C9A96E] transition-colors items-center gap-2">
              <ExternalLink size={14} />
              View Site
            </Link>
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative text-[#8A8578] hover:text-[#1E2235] transition-colors p-1"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-[#C9A96E] rounded-full" />
                )}
              </button>
              {showNotifications && (
                <div className="absolute right-0 top-12 z-50">
                  <NotificationCenter isOpen onClose={() => setShowNotifications(false)} />
                </div>
              )}
            </div>
            
            <Link 
              to={admin?.role === 'superadmin' ? '/admin/approvals/profile' : '/admin/profile'} 
              className="text-[#8A8578] hover:text-[#C9A96E] transition-colors p-1"
              title="My Account"
            >
              <UserCircle2 size={20} />
            </Link>
            <button onClick={handleLogout} className="text-[#8A8578] hover:text-[#1E2235] transition-colors p-1">
              <LogOut size={18} />
            </button>
          </div>
        </div>

        {/* Page Header */}
        <div className="px-4 lg:px-8 pt-8 lg:pt-12 pb-6 lg:pb-8">
          <div className="max-w-[1200px]">
            <span className="section-label">{admin?.company?.name || 'Institutional'}</span>
            <h1 className="font-display text-3xl lg:text-4xl font-400 text-[#1E2235] tracking-[-0.02em] mb-2">
              {currentPage.title}
            </h1>
            <p className="font-body text-sm text-[#8A8578] max-w-2xl">
              {currentPage.subtitle}
            </p>
          </div>
        </div>

        {/* Content Area */}
        <div className="px-4 lg:px-8 pb-24 lg:pb-16">
          <div className="max-w-[1400px]">
            <Outlet />
          </div>
        </div>
      </main>

      {/* Bottom Nav Bar — mobile only */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-[rgba(201,169,110,0.15)] flex items-center justify-around px-4 z-[1000] pb-safe">
        {bottomNavLinks.map((link) => {
          const Icon = link.icon;
          const active = location.pathname.startsWith(link.to);
          return (
            <Link 
              key={link.to} 
              to={link.to} 
              className={`flex flex-col items-center gap-1 p-2 ${active ? 'text-[#C9A96E]' : 'text-[#8A8578]'}`}
            >
              <Icon size={20} />
              <span className="text-[10px] font-medium uppercase tracking-tighter">{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default AdminLayout;
