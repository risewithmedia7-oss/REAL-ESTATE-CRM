import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  AlertCircle, Calendar, Clock, Loader2, MapPin, MessageSquare, Plus, Users, 
  ChevronRight, CalendarDays, UserCheck, Timer, X, CheckCircle
} from 'lucide-react';
import { visitAPI, employeeAPI, propertyAPI } from '@/lib/api';
import { queryKeys } from '@/utils/queryConfig';
import { useCompanyId } from '@/hooks/useCompanyId';
import SlideDrawer from '@/components/SlideDrawer';
import { useToast } from '@/components/ui/use-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface Visit {
  _id: string;
  propertyId?: { _id: string; title: string };
  contactId?: { _id: string; firstName?: string; lastName?: string; name?: string };
  assignedEmployee?: { _id: string; name: string };
  visitDate: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  notes?: string;
  feedback?: { notes?: string };
}

const STATUS_THEMES: Record<Visit['status'], { accent: string; bg: string; dot: string }> = {
  Scheduled: { accent: 'text-blue-600', bg: 'bg-blue-50', dot: 'bg-blue-500' },
  Completed: { accent: 'text-emerald-600', bg: 'bg-emerald-50', dot: 'bg-emerald-500' },
  Cancelled: { accent: 'text-red-600', bg: 'bg-red-50', dot: 'bg-red-500' },
};

const fmtTime = (d: string) =>
  new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export default function AdminVisits() {
  const companyId = useCompanyId();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState({ 
    visitDate: '', 
    status: 'Scheduled', 
    notes: '',
    propertyId: '',
    assignedEmployee: ''
  });
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0],
  );

  const { data: propsData } = useQuery({
    queryKey: ['properties', 'all'],
    queryFn: async () => {
      const res = await propertyAPI.getAll({ limit: 100 });
      return res.data;
    },
  });

  const { data: empsData } = useQuery({
    queryKey: ['employees', 'all'],
    queryFn: async () => {
      const res = await employeeAPI.getAll();
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: () => visitAPI.create({ ...form, companyId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.visits.all(companyId) });
      toast({ title: 'Success', description: 'Site visit scheduled successfully.' });
      setDrawerOpen(false);
      setForm({ visitDate: '', status: 'Scheduled', notes: '', propertyId: '', assignedEmployee: '' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed to schedule visit', variant: 'destructive' }),
  });

  const { data: visitsData, isLoading } = useQuery({
    queryKey: queryKeys.visits.all(companyId),
    queryFn: () => visitAPI.getAll({ companyId }),
  });

  const raw = visitsData?.data;
  const visits: Visit[] = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : [];

  const visitsByDate = useMemo(() =>
    visits.reduce((acc: Record<string, Visit[]>, v: Visit) => {
      try {
        const date = new Date(v.visitDate).toISOString().split('T')[0];
        if (!acc[date]) acc[date] = [];
        acc[date].push(v);
      } catch (e) {
        // Skip invalid dates
      }
      return acc;
    }, {}),
    [visits],
  );

  const stats = useMemo(() => ({
    total:     visits.length,
    scheduled: visits.filter(v => v.status === 'Scheduled').length,
    completed: visits.filter(v => v.status === 'Completed').length,
    cancelled: visits.filter(v => v.status === 'Cancelled').length,
  }), [visits]);

  const todayVisits = visitsByDate[selectedDate] ?? [];
  const sortedDates = Object.keys(visitsByDate).sort((a, b) => b.localeCompare(a));

  if (isLoading) return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <Loader2 className="h-10 w-10 animate-spin text-[#111111]" />
        <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-[0.3em]">Synchronizing Timeline...</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-10 pb-20">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#111111]/5 rounded-full mb-4 border border-[#111111]/5">
            <Calendar size={12} className="text-[#111111]" />
            <span className="text-[10px] font-bold text-[#111111] uppercase tracking-wider">Logistics Control</span>
          </div>
          <h1 className="text-4xl font-semibold text-[#111111] tracking-tight mb-2">
            Site <span className="text-[#9ca3af] font-medium italic">Operations</span>
          </h1>
          <p className="text-sm text-[#6b7280] font-medium uppercase tracking-[0.1em]">
            {visits.length} Operational sequences currently active
          </p>
        </div>
        
        <button
          onClick={() => setDrawerOpen(true)}
          className="h-14 px-8 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest hover:bg-[#2d2d2d] transition-all flex items-center gap-3 shadow-lg shadow-black/10"
        >
          <Plus size={16} /> Schedule Sequence
        </button>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Events',  value: stats.total, icon: Calendar, color: 'bg-white' },
          { label: 'Pending Cycle', value: stats.scheduled, icon: Clock, color: 'bg-white' },
          { label: 'Verified',      value: stats.completed, icon: UserCheck, color: 'bg-white' },
          { label: 'Terminated',    value: stats.cancelled, icon: AlertCircle, color: 'bg-white' },
        ].map(({ label, value, icon: Icon, color }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`${color} p-6 rounded-[28px] border border-[#f3f4f6] shadow-sm hover:shadow-md transition-all group`}
          >
            <div className="flex items-center justify-between mb-4">
               <div className="w-10 h-10 rounded-full bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center text-[#111111] group-hover:bg-[#111111] group-hover:text-white transition-colors">
                  <Icon size={18} strokeWidth={2} />
               </div>
               <div className="h-1 w-8 rounded-full bg-[#f3f4f6]" />
            </div>
            <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-wider mb-1">{label}</p>
            <p className="text-3xl font-bold text-[#111111]">{value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-10 xl:grid-cols-[340px_1fr]">
        
        {/* Date Selector Panel */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[32px] border border-[#f3f4f6] shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <CalendarDays className="text-[#111111]" size={20} />
              <h3 className="text-sm font-bold text-[#111111] uppercase tracking-wider">Temporal Nodes</h3>
            </div>
            
            {sortedDates.length === 0 ? (
              <div className="py-12 text-center border-2 border-dashed border-[#f3f4f6] rounded-[24px]">
                <p className="text-[10px] text-[#d1d5db] font-bold uppercase tracking-widest">No dates found</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[500px] overflow-y-auto no-scrollbar pr-1">
                {sortedDates.map(date => {
                  const active = selectedDate === date;
                  return (
                    <button
                      key={date}
                      onClick={() => setSelectedDate(date)}
                      className={`w-full group text-left rounded-[20px] p-5 transition-all duration-300 relative border ${
                        active
                          ? 'bg-[#111111] text-white border-[#111111] shadow-lg shadow-black/10'
                          : 'bg-[#f9fafb] border-transparent text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111111]'
                      }`}
                    >
                      <p className="text-sm font-bold mb-1">{fmtDate(date)}</p>
                      <div className="flex items-center justify-between">
                        <p className={`text-[10px] font-bold uppercase tracking-wider ${active ? 'text-white/50' : 'text-[#9ca3af]'}`}>
                          {visitsByDate[date].length} Operational Sequences
                        </p>
                        <ChevronRight size={14} className={`transition-transform ${active ? 'translate-x-1' : 'opacity-0'}`} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Selected Date Content */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-4">
            <div>
              <h3 className="text-xl font-bold text-[#111111] tracking-tight">Sequence Log</h3>
              <p className="text-xs text-[#9ca3af] font-bold uppercase tracking-widest mt-1">{fmtDate(selectedDate)}</p>
            </div>
            <div className="h-8 px-4 rounded-full bg-[#f9fafb] border border-[#f3f4f6] text-[10px] font-bold text-[#111111] flex items-center justify-center uppercase tracking-widest">
              {todayVisits.length} Active
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <AnimatePresence mode="popLayout">
              {todayVisits.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white py-24 text-center rounded-[32px] border border-[#f3f4f6] border-dashed"
                >
                  <MapPin className="h-10 w-10 text-[#d1d5db] mx-auto mb-4" strokeWidth={1.5} />
                  <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-widest">No sequences identified for this node</p>
                </motion.div>
              ) : (
                todayVisits.map((v: Visit, i: number) => {
                  const contactName =
                    v.contactId?.name ??
                    [v.contactId?.firstName, v.contactId?.lastName].filter(Boolean).join(' ') ??
                    'UNSPECIFIED CLIENT';
                  
                  const theme = STATUS_THEMES[v.status] || STATUS_THEMES.Scheduled;

                  return (
                    <motion.div
                      key={v._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="bg-white p-8 rounded-[32px] border border-[#f3f4f6] shadow-sm hover:shadow-md transition-all group"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-8">
                        <div className="space-y-2">
                          <h4 className="text-lg font-bold text-[#111111] group-hover:text-[#9ca3af] transition-colors leading-tight">
                            {v.propertyId?.title || 'General Asset Consultation'}
                          </h4>
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center">
                                <Users size={12} className="text-[#9ca3af]" />
                            </div>
                            <p className="text-[11px] font-bold text-[#6b7280] uppercase tracking-wider">{contactName}</p>
                          </div>
                        </div>
                        <div className={`h-8 px-5 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center justify-center border ${theme.bg} ${theme.accent} border-current/10`}>
                          {v.status}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-y border-[#f3f4f6]">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full bg-[#f9fafb] flex items-center justify-center text-[#9ca3af]">
                              <Timer size={16} />
                           </div>
                           <div>
                              <p className="text-[9px] text-[#9ca3af] font-bold uppercase tracking-widest">Protocol Time</p>
                              <p className="text-sm font-bold text-[#111111]">{fmtTime(v.visitDate)}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full bg-[#f9fafb] flex items-center justify-center text-[#9ca3af]">
                              <UserCheck size={16} />
                           </div>
                           <div>
                              <p className="text-[9px] text-[#9ca3af] font-bold uppercase tracking-widest">Assigned Advisor</p>
                              <p className="text-sm font-bold text-[#111111] truncate">{v.assignedEmployee?.name || 'Pending Assignment'}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full bg-[#f9fafb] flex items-center justify-center text-[#9ca3af]">
                              <MapPin size={16} />
                           </div>
                           <div>
                              <p className="text-[9px] text-[#9ca3af] font-bold uppercase tracking-widest">Deployment</p>
                              <p className="text-sm font-bold text-[#111111]">On-Site Intelligence</p>
                           </div>
                        </div>
                      </div>

                      {(v.feedback?.notes ?? v.notes) && (
                        <div className="mt-6 flex items-start gap-4 p-5 rounded-[24px] bg-[#f9fafb] border border-[#f3f4f6]">
                          <MessageSquare size={14} className="text-[#9ca3af] mt-0.5" />
                          <p className="text-[11px] text-[#6b7280] font-medium leading-relaxed italic">
                            "{v.feedback?.notes ?? v.notes}"
                          </p>
                        </div>
                      )}
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <SlideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setForm({ visitDate: '', status: 'Scheduled', notes: '', propertyId: '', assignedEmployee: '' }); }}
        title="Protocol Initialization"
        subtitle="Schedule new site operation"
      >
        <form
          onSubmit={e => { e.preventDefault(); createMutation.mutate(); }}
          className="space-y-8"
        >
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Operational Asset</label>
            <select
              className="w-full h-14 px-5 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
              value={form.propertyId}
              onChange={e => setForm(f => ({ ...f, propertyId: e.target.value }))}
              required
            >
              <option value="">SELECT PROPERTY...</option>
              {Array.isArray(propsData) && propsData.map((p: any) => (
                <option key={p._id} value={p._id}>{p.title}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Temporal Node</label>
            <input
              type="datetime-local"
              className="w-full h-14 px-5 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
              value={form.visitDate}
              onChange={e => setForm(f => ({ ...f, visitDate: e.target.value }))}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
                <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Advisor</label>
                <select
                className="w-full h-14 px-5 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                value={form.assignedEmployee}
                onChange={e => setForm(f => ({ ...f, assignedEmployee: e.target.value }))}
                >
                <option value="">SELECT ADVISOR...</option>
                {Array.isArray(empsData) && empsData.map((e: any) => (
                    <option key={e._id} value={e._id}>{e.name}</option>
                ))}
                </select>
            </div>
            <div className="space-y-2">
                <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Status</label>
                <select
                className="w-full h-14 px-5 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                >
                <option value="Scheduled">SCHEDULED</option>
                <option value="Completed">COMPLETED</option>
                <option value="Cancelled">CANCELLED</option>
                </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Operational Narrative</label>
            <textarea
              className="w-full px-5 py-4 min-h-[140px] rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all resize-none"
              placeholder="DEFINE SEQUENCE OBJECTIVES..."
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>

          <div className="flex gap-4 pt-6 border-t border-[#f3f4f6]">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="flex-1 h-14 rounded-full bg-[#f9fafb] text-[#111111] text-[11px] font-bold uppercase tracking-widest hover:bg-[#f3f4f6] transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-[2] h-14 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest hover:bg-[#2d2d2d] transition-all shadow-lg shadow-black/10 flex items-center justify-center gap-3"
            >
              {createMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
              Commit Sequence
            </button>
          </div>
        </form>
      </SlideDrawer>
    </div>
  );
}
