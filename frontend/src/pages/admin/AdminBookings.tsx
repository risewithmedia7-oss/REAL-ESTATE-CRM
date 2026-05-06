import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Mail, Phone, PhoneCall, Plus, Search, X, Calendar, Clock, User, AlertCircle, Building2, Eye, Loader2,
  CheckCircle2, AlertTriangle, XCircle, ArrowRight, Filter, ChevronRight, UserCircle, MessageSquare
} from 'lucide-react';
import { bookingAPI, propertyAPI } from '@/lib/api';
import { queryKeys } from '@/utils/queryConfig';
import { useToast } from '@/components/ui/use-toast';
import { useCompanyId } from '@/hooks/useCompanyId';
import SlideDrawer from '@/components/SlideDrawer';
import { motion, AnimatePresence } from 'framer-motion';

interface Booking {
  _id: string;
  propertyId?: { title?: string; price?: number };
  propertyTitle?: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  date?: string;
  timeSlot?: string;
  notes?: string;
  calledAt?: string;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt: string;
}

const STATUS_THEMES: Record<Booking['status'], { bg: string; text: string; dot: string }> = {
  Pending:   { bg: 'bg-blue-50', text: 'text-blue-600', dot: 'bg-blue-500' },
  Confirmed: { bg: 'bg-amber-50', text: 'text-amber-600', dot: 'bg-amber-500' },
  Completed: { bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-500' },
  Cancelled: { bg: 'bg-red-50', text: 'text-red-600', dot: 'bg-red-500' },
};

const fmtDate = (d?: string) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function AdminBookings() {
  const [search, setSearch]               = useState('');
  const [statusFilter, setStatusFilter]   = useState('all');
  const [page, setPage]                   = useState(1);
  const [selected, setSelected]           = useState<Booking | null>(null);
  const [drawerOpen, setDrawerOpen]       = useState(false);
  const [form, setForm]                   = useState({
    propertyId: '', userName: '', userEmail: '', userPhone: '', date: '', timeSlot: '10:00 AM', notes: ''
  });
  const limit = 12;

  const queryClient = useQueryClient();
  const { toast }   = useToast();
  const companyId   = useCompanyId();

  const { data: bookingsData, isLoading, error, isFetching } = useQuery({
    queryKey: queryKeys.bookings.list({ search, status: statusFilter, page, limit, companyId }),
    queryFn: async () => {
      const res = await bookingAPI.getAll({
        companyId,
        search:  search || undefined,
        status:  statusFilter === 'all' ? undefined : statusFilter,
        page,
        limit,
      });
      return res.data;
    },
  });

  const raw        = bookingsData;
  const bookings   = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : [];
  const pagination = raw?.pagination ?? { total: 0, totalPages: 1, page: 1, limit };

  const { data: propsData } = useQuery({
    queryKey: ['properties', 'all'],
    queryFn: async () => {
      const res = await propertyAPI.getAll({ limit: 100 });
      return Array.isArray(res.data) ? res.data : [];
    },
  });
  const propertyList = propsData || [];

  const stats = useMemo(() => ({
    total:     pagination.total,
    pending:   bookings.filter((b: Booking) => b.status === 'Pending').length,
    confirmed: bookings.filter((b: Booking) => b.status === 'Confirmed').length,
    completed: bookings.filter((b: Booking) => b.status === 'Completed').length,
  }), [bookings, pagination.total]);

  const createMutation = useMutation({
    mutationFn: (data: any) => bookingAPI.create({ ...data, companyId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      toast({ title: 'Success', description: 'Enquiry record successfully initialized.' });
      setDrawerOpen(false);
      setForm({ propertyId: '', userName: '', userEmail: '', userPhone: '', date: '', timeSlot: '10:00 AM', notes: '' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Initialization failed.', variant: 'destructive' }),
  });

  const markCalledMutation = useMutation({
    mutationFn: (id: string) => bookingAPI.markAsCalled(id, 'Called from admin bookings'),
    onSuccess: res => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      if (res?.data?._id) setSelected(res.data);
      toast({ title: 'Success', description: 'Communication session logged.' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Log failure.', variant: 'destructive' }),
  });

  const handleEmail = (b: Booking) => {
    if (!b.userEmail) { toast({ title: 'No email available', variant: 'destructive' }); return; }
    const sub  = encodeURIComponent(`Regarding your enquiry for ${b.propertyId?.title ?? b.propertyTitle ?? 'the property'}`);
    const body = encodeURIComponent(`Hi ${b.userName ?? 'there'},\n\nThis is regarding your recent enquiry on ${fmtDate(b.date ?? b.createdAt)}.\n\nBest regards.`);
    window.location.href = `mailto:${b.userEmail}?subject=${sub}&body=${body}`;
  };

  if (isLoading) return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <Loader2 className="h-10 w-10 animate-spin text-[#111111]" />
        <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-[0.3em]">Synchronizing Enquiries...</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-10 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#111111]/5 rounded-full mb-4 border border-[#111111]/5">
            <Calendar size={12} className="text-[#111111]" />
            <span className="text-[10px] font-bold text-[#111111] uppercase tracking-wider">Asset Logistics</span>
          </div>
          <h1 className="text-4xl font-semibold text-[#111111] tracking-tight mb-2">
            Enquiry <span className="text-[#9ca3af] font-medium italic">Nexus</span>
          </h1>
          <p className="text-sm text-[#6b7280] font-medium uppercase tracking-[0.1em]">
            Managing {pagination.total} active logistics nodes in the current cycle
          </p>
        </div>
        
        <button
            onClick={() => setDrawerOpen(true)}
            className="h-14 px-8 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest hover:bg-[#2d2d2d] transition-all flex items-center gap-3 shadow-lg shadow-black/10"
        >
            <Plus size={16} /> Initialize Enquiry
        </button>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Volume', value: stats.total, icon: Building2 },
          { label: 'Pending Review', value: stats.pending, icon: Clock },
          { label: 'Confirmed', value: stats.confirmed, icon: CheckCircle2 },
          { label: 'Settled', value: stats.completed, icon: UserCircle },
        ].map(({ label, value, icon: Icon }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white p-6 rounded-[28px] border border-[#f3f4f6] shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
               <div className="w-10 h-10 rounded-full bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center text-[#111111] group-hover:bg-[#111111] group-hover:text-white transition-colors">
                  <Icon size={18} strokeWidth={2} />
               </div>
               <div className="h-1 w-8 rounded-full bg-[#f3f4f6]" />
            </div>
            <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-wider mb-1">{label}</p>
            <p className="text-2xl font-bold text-[#111111]">{value}</p>
          </motion.div>
        ))}
      </div>

      {/* Filtering */}
      <div className="flex flex-col lg:flex-row gap-4 items-center px-4">
        <div className="relative flex-1 w-full max-w-md">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-[#9ca3af]" size={16} />
            <input 
                type="text" 
                placeholder="SEARCH ENQUIRIES..." 
                className="w-full h-14 pl-14 pr-6 rounded-full bg-white border border-[#f3f4f6] text-sm focus:border-[#111111] outline-none transition-all"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
        </div>
        <div className="flex-1 flex items-center gap-3 w-full overflow-x-auto no-scrollbar py-2">
            <Filter size={14} className="text-[#9ca3af] shrink-0" />
            <div className="flex gap-2">
                {['all', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map(s => (
                    <button 
                        key={s}
                        onClick={() => { setStatusFilter(s); setPage(1); }}
                        className={`h-9 px-5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${statusFilter === s ? 'bg-[#111111] text-white shadow-lg shadow-black/10' : 'bg-white border border-[#f3f4f6] text-[#6b7280] hover:bg-[#f9fafb]'}`}
                    >
                        {s}
                    </button>
                ))}
            </div>
        </div>
      </div>

      {/* Grid */}
      <div className="min-h-[400px]">
        {bookings.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white py-32 text-center rounded-[32px] border border-[#f3f4f6] border-dashed"
          >
            <Building2 className="h-12 w-12 text-[#d1d5db] mx-auto mb-6" strokeWidth={1} />
            <p className="text-[11px] text-[#9ca3af] font-bold uppercase tracking-[0.2em]">Queue is currently vacant</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence mode="popLayout">
              {bookings.map((b: Booking, i: number) => {
                const theme = STATUS_THEMES[b.status] || STATUS_THEMES.Pending;
                return (
                  <motion.div
                    key={b._id}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-white p-8 rounded-[40px] border border-[#f3f4f6] shadow-sm hover:shadow-2xl transition-all duration-700 group flex flex-col"
                  >
                    <div className="flex justify-between items-start mb-8">
                        <div className={`h-8 px-4 rounded-full flex items-center justify-center gap-2 border ${theme.bg} ${theme.text} border-current/10 shadow-sm`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} />
                            <span className="text-[9px] font-bold uppercase tracking-widest">{b.status}</span>
                        </div>
                        <div className="text-right">
                          <p className="text-[9px] text-[#9ca3af] uppercase tracking-widest font-bold">Appointment</p>
                          <p className="text-[11px] font-bold text-[#111111] uppercase mt-0.5">{fmtDate(b.date ?? b.createdAt)}</p>
                        </div>
                    </div>

                    <div className="space-y-4 mb-8 flex-1">
                        <h3 className="text-lg font-bold text-[#111111] leading-tight group-hover:text-[#9ca3af] transition-colors truncate">
                          {b.propertyId?.title ?? b.propertyTitle ?? 'UNDEFINED ASSET'}
                        </h3>
                        <div className="flex items-center gap-2 text-[#6b7280]">
                          <User size={14} className="text-[#9ca3af]" />
                          <span className="text-[11px] font-bold tracking-widest uppercase truncate">{b.userName || 'ANONYMOUS'}</span>
                        </div>
                        
                        <div className="space-y-2 pt-2">
                            <div className="flex items-center gap-3 text-[#9ca3af]">
                                <Mail size={12} />
                                <span className="text-[10px] font-bold uppercase tracking-wider truncate">{b.userEmail || 'UNREGISTERED'}</span>
                            </div>
                            <div className="flex items-center gap-3 text-[#9ca3af]">
                                <Phone size={12} />
                                <span className="text-[10px] font-bold uppercase tracking-wider">{b.userPhone || 'LINK_DOWN'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-[#f3f4f6]">
                      <button
                        onClick={() => setSelected(b)}
                        className="w-10 h-10 rounded-full bg-[#f9fafb] text-[#111111] flex items-center justify-center hover:bg-[#111111] hover:text-white transition-all shadow-sm"
                      >
                        <Eye size={16} />
                      </button>
                      <div className="flex gap-2">
                        {b.userPhone && (
                          <button
                            onClick={() => {
                              window.location.href = `tel:${b.userPhone}`;
                              markCalledMutation.mutate(b._id);
                            }}
                            className="h-10 px-4 rounded-full bg-[#111111] text-white text-[9px] font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-[#2d2d2d] transition-all shadow-lg shadow-black/10"
                          >
                            <PhoneCall size={12} /> Comms
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-16 flex items-center justify-between px-10 py-8 rounded-[40px] bg-white border border-[#f3f4f6] shadow-sm">
            <span className="text-[10px] text-[#9ca3af] tracking-widest font-bold uppercase">
              Sequence {pagination.page} of {pagination.totalPages} · {pagination.total} Nodes
            </span>
            <div className="flex gap-4">
              <button 
                className="w-12 h-12 rounded-full bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white disabled:opacity-30 transition-all shadow-sm"
                onClick={() => setPage(p => Math.max(1, p - 1))} 
                disabled={page === 1 || isFetching}
              >
                <ArrowRight size={20} className="rotate-180" />
              </button>
              <button 
                className="w-12 h-12 rounded-full bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white disabled:opacity-30 transition-all shadow-sm"
                onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))} 
                disabled={page === pagination.totalPages || isFetching}
              >
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="absolute inset-0 bg-[#111111]/40 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-10 border-b border-[#f3f4f6] flex justify-between items-center bg-[#f9fafb]">
                <div>
                  <h2 className="text-2xl font-bold text-[#111111] tracking-tight">Enquiry <span className="text-[#9ca3af] italic font-medium">Dossier</span></h2>
                  <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-widest mt-1">Verification of intent & parameters</p>
                </div>
                <button 
                  onClick={() => setSelected(null)}
                  className="w-12 h-12 rounded-full bg-white border border-[#f3f4f6] flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white transition-all shadow-sm"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-10 grid grid-cols-2 gap-8">
                {[
                  { label: 'Subject Asset', value: selected.propertyId?.title ?? selected.propertyTitle ?? 'N/A', icon: Building2 },
                  { label: 'Cycle Status', value: selected.status.toUpperCase(), icon: AlertCircle, color: STATUS_THEMES[selected.status].text },
                  { label: 'Principal Identity', value: selected.userName ?? 'N/A', icon: User },
                  { label: 'Comms Link', value: selected.userPhone ?? 'N/A', icon: Phone },
                  { label: 'Digital Address', value: selected.userEmail ?? 'N/A', icon: Mail, wide: true },
                  { label: 'Temporal Node', value: `${fmtDate(selected.date ?? selected.createdAt)}${selected.timeSlot ? ` @ ${selected.timeSlot}` : ''}`, icon: Clock, wide: true },
                  { label: 'Contextual Notes', value: selected.notes || 'No supplementary context provided.', icon: MessageSquare, wide: true, subtle: true },
                ].map(({ label, value, icon: Icon, wide, color, subtle }) => (
                  <div key={label} className={`${wide ? 'col-span-2' : ''} space-y-2`}>
                    <div className="flex items-center gap-2 text-[#9ca3af]">
                      <Icon size={12} />
                      <span className="text-[9px] font-bold uppercase tracking-widest">{label}</span>
                    </div>
                    <div className={`p-5 rounded-2xl bg-[#f9fafb] border border-[#f3f4f6] text-xs font-bold tracking-tight ${color || 'text-[#111111]'} ${subtle ? 'font-medium italic text-[#6b7280]' : ''}`}>
                      {value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-10 bg-[#f9fafb] flex gap-4">
                {selected.userPhone && (
                  <button
                    onClick={() => {
                      window.location.href = `tel:${selected.userPhone}`;
                      markCalledMutation.mutate(selected._id);
                    }}
                    className="flex-1 h-14 bg-[#111111] text-white rounded-full text-[11px] font-bold tracking-widest flex items-center justify-center gap-3 shadow-lg shadow-black/10"
                  >
                    <PhoneCall size={16} /> ESTABLISH COMMS
                  </button>
                )}
                <button
                  onClick={() => handleEmail(selected)}
                  className="flex-1 h-14 bg-white border border-[#f3f4f6] text-[#111111] rounded-full text-[11px] font-bold tracking-widest hover:bg-[#f9fafb] transition-all"
                >
                  DIGITAL DISPATCH
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Drawer */}
      <SlideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setForm({ propertyId: '', userName: '', userEmail: '', userPhone: '', date: '', timeSlot: '10:00 AM', notes: '' }); }}
        title="Manual Initialization"
        subtitle="Creating a new logistics node in the registry"
      >
        <form
          onSubmit={e => { e.preventDefault(); createMutation.mutate(form); }}
          className="space-y-8"
        >
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Objective Asset</label>
            <select
                className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                value={form.propertyId}
                onChange={e => setForm(f => ({ ...f, propertyId: e.target.value }))}
                required
              >
                <option value="">SELECT TARGET ASSET...</option>
                {propertyList.map((p: any) => (
                  <option key={p._id} value={p._id}>{p.title.toUpperCase()} — ₹{(p.price / 100000).toFixed(1)}L</option>
                ))}
              </select>
          </div>

          {[
            { label: 'Principal Identity', key: 'userName', icon: User, placeholder: 'E.G. ALEXANDER VANCE' },
            { label: 'Digital Address', key: 'userEmail', icon: Mail, placeholder: 'E.G. VANCE@LUXE.IO' },
            { label: 'Comms Link', key: 'userPhone', icon: Phone, placeholder: 'E.G. +91 99887 76655' },
          ].map(({ label, key, icon: Icon, placeholder }) => (
            <div key={key} className="space-y-2">
                <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">{label}</label>
                <div className="relative">
                  <Icon className="absolute left-6 top-1/2 -translate-y-1/2 text-[#9ca3af]" size={16} />
                  <input
                    className="w-full h-14 pl-14 pr-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                    placeholder={placeholder}
                    value={(form as any)[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    required
                  />
                </div>
            </div>
          ))}

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
                <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Temporal Node</label>
                <input
                    type="date"
                    className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                    value={form.date}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    required
                />
            </div>
            <div className="space-y-2">
                <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Time Slot</label>
                <select
                    className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                    value={form.timeSlot}
                    onChange={e => setForm(f => ({ ...f, timeSlot: e.target.value }))}
                >
                    {['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM'].map(t => (
                    <option key={t} value={t}>{t}</option>
                    ))}
                </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Contextual Brief (Optional)</label>
            <textarea
              className="w-full h-32 p-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all resize-none"
              placeholder="SPECIFIC ASSET REQUIREMENTS..."
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>

          <div className="pt-10 flex gap-4 border-t border-[#f3f4f6]">
            <button type="button" onClick={() => setDrawerOpen(false)} className="flex-1 h-14 rounded-full bg-[#f9fafb] text-[#111111] text-[11px] font-bold uppercase tracking-widest">Cancel</button>
            <button
                type="submit"
                disabled={createMutation.isPending}
                className="flex-[2] h-14 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest shadow-lg shadow-black/10 flex items-center justify-center gap-3"
            >
                {createMutation.isPending ? <Loader2 className="animate-spin" /> : <Plus size={16} />} COMMIT ENQUIRY
            </button>
          </div>
        </form>
      </SlideDrawer>
    </div>
  );
}
