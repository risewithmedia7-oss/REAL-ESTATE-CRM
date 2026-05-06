import { useCallback, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle, CheckCircle, Flame, Loader2, Plus, Search, Trash2,
  ChevronRight, Filter, Download, Activity, Clock, Users,
  Mail, Phone, Building2, UserCircle, MoreHorizontal
} from 'lucide-react';
import { leadAPI, employeeAPI, propertyAPI } from '@/lib/api';
import { queryKeys } from '@/utils/queryConfig';
import { useToast } from '@/components/ui/use-toast';
import { useCompanyId } from '@/hooks/useCompanyId';
import ConfirmDialog from '@/components/ConfirmDialog';
import SlideDrawer from '@/components/SlideDrawer';
import { motion, AnimatePresence } from "framer-motion";
import { WonderAccordion } from '@/components/WonderCRM';

interface Lead {
  _id: string;
  leadName: string;
  leadEmail: string;
  leadPhone: string;
  leadStage: string;
  priority: 'Hot' | 'Warm' | 'Cold';
  assignedTo?: { name: string; _id: string };
  propertyId?: { title: string; _id: string };
  outcome: string;
  createdAt: string;
}

const STAGE_THEMES: Record<string, { dot: string; bg: string; text: string }> = {
  'Initial Interest':      { dot: 'bg-blue-500', bg: 'bg-blue-50', text: 'text-blue-600' },
  Contacted:               { dot: 'bg-purple-500', bg: 'bg-purple-50', text: 'text-purple-600' },
  'Site Visit Scheduled':  { dot: 'bg-amber-500', bg: 'bg-amber-50', text: 'text-amber-600' },
  'Site Visit Completed':  { dot: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-600' },
  Negotiation:             { dot: 'bg-indigo-500', bg: 'bg-indigo-50', text: 'text-indigo-600' },
  'Deal Created':          { dot: 'bg-[#111111]', bg: 'bg-[#111111]/5', text: 'text-[#111111]' },
  Closed:                  { dot: 'bg-[#9ca3af]', bg: 'bg-[#f9fafb]', text: 'text-[#6b7280]' },
};

const STAGES = [
  'Initial Interest', 'Contacted', 'Site Visit Scheduled',
  'Site Visit Completed', 'Negotiation', 'Deal Created', 'Closed',
];

const emptyForm = {
  leadName: '', leadEmail: '', leadPhone: '', propertyId: '',
  assignedTo: '', leadStage: 'Initial Interest', priority: 'Warm', outcome: 'Pending',
};

export default function AdminLeads() {
  const [searchParams] = useSearchParams();
  const [search, setSearch]                 = useState('');
  const [stageFilter, setStageFilter]       = useState(searchParams.get('stage') || 'all');
  const [priorityFilter, setPriorityFilter] = useState(searchParams.get('priority') || 'all');
  const [page, setPage]                     = useState(1);
  const [deleteId, setDeleteId]     = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm]             = useState(emptyForm);
  const limit = 12;

  const queryClient = useQueryClient();
  const { toast }   = useToast();
  const companyId   = useCompanyId();
  const navigate    = useNavigate();

  const { data: empsData } = useQuery({
    queryKey: ['employees', 'all'],
    queryFn: async () => {
      const res = await employeeAPI.getAll();
      return res.data;
    },
  });

  const { data: propsData } = useQuery({
    queryKey: ['properties', 'all'],
    queryFn: async () => {
      const res = await propertyAPI.getAll({ limit: 100 });
      return res.data;
    },
  });

  const { data: leadsData, isLoading, error, isFetching } = useQuery({
    queryKey: queryKeys.leads.list({ search, stage: stageFilter, priority: priorityFilter, page, limit, companyId }),
    queryFn: () =>
      leadAPI.getAll({
        companyId,
        search:   search || undefined,
        stage:    stageFilter   === 'all' ? undefined : stageFilter,
        priority: priorityFilter === 'all' ? undefined : priorityFilter,
        page,
        limit,
      }),
  });

  const leads = Array.isArray(leadsData?.data) ? leadsData.data : [];
  const pagination = leadsData?.pagination || { page: 1, totalPages: 1, total: 0 };

  const stats = useMemo(() => {
    return {
      total: pagination.total,
      hot:   leads.filter((l: Lead) => l.priority === 'Hot').length,
      active: leads.filter((l: Lead) => l.leadStage !== 'Closed').length,
      converted: leads.filter((l: Lead) => l.leadStage === 'Deal Created').length,
    };
  }, [leads, pagination.total]);

  const createMutation = useMutation({
    mutationFn: () => leadAPI.create({ ...form, companyId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
      toast({ title: 'Success', description: 'Lead profile successfully initialized.' });
      setDrawerOpen(false);
      setForm(emptyForm);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Initialization failed.', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => leadAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
      toast({ title: 'Success', description: 'Lead removed from pipeline.' });
      setDeleteId(null);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Termination failed.', variant: 'destructive' }),
  });

  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => { setSearch(e.target.value); setPage(1); }, []);

  const handleExport = async () => {
    try {
      const response = await leadAPI.getAll({ companyId, limit: 1000 }); // Get all for export
      const csvContent = "data:text/csv;charset=utf-8," 
        + "Name,Email,Phone,Stage,Priority,Outcome\n"
        + response.data.map((l: Lead) => `${l.leadName},${l.leadEmail},${l.leadPhone},${l.leadStage},${l.priority},${l.outcome}`).join("\n");
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `estately_leads_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: 'Success', description: 'Lead intelligence exported to CSV.' });
    } catch (e) {
      toast({ title: 'Error', description: 'Export failed.', variant: 'destructive' });
    }
  };

  if (isLoading) return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <Loader2 className="h-10 w-10 animate-spin text-[#111111]" />
        <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-[0.3em]">Synchronizing Intelligence...</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-10 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#111111]/5 rounded-full mb-4 border border-[#111111]/5">
            <Users size={12} className="text-[#111111]" />
            <span className="text-[10px] font-bold text-[#111111] uppercase tracking-wider">Acquisition Control</span>
          </div>
          <h1 className="text-4xl font-semibold text-[#111111] tracking-tight mb-2">
            Pipeline <span className="text-[#9ca3af] font-medium italic">Protocol</span>
          </h1>
          <p className="text-sm text-[#6b7280] font-medium uppercase tracking-[0.1em]">
            {stats.total} Lead sequences currently in cultivation
          </p>
        </div>
        
        <div className="flex items-center gap-4">
            <div className="relative w-64 hidden lg:block">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9ca3af]" size={16} />
                <input 
                    type="text" 
                    placeholder="Search intelligence..." 
                    className="w-full h-14 pl-12 pr-6 rounded-full bg-white border border-[#f3f4f6] text-sm focus:border-[#111111] outline-none transition-all"
                    value={search}
                    onChange={handleSearch}
                />
            </div>
            <button
                onClick={() => setDrawerOpen(true)}
                className="h-14 px-8 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest hover:bg-[#2d2d2d] transition-all flex items-center gap-3 shadow-lg shadow-black/10"
            >
                <Plus size={16} /> Initialize Lead
            </button>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Volume',  value: stats.total, icon: Activity },
          { label: 'High Intent',   value: stats.hot, icon: Flame },
          { label: 'Active Cycle',  value: stats.active, icon: Clock },
          { label: 'Conversion Won', value: stats.converted, icon: CheckCircle },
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
        <div className="flex-1 flex items-center gap-3 w-full">
            <Filter size={14} className="text-[#9ca3af]" />
            <div className="flex flex-wrap gap-2">
                {['all', ...STAGES].map(s => (
                    <button 
                        key={s}
                        onClick={() => setStageFilter(s)}
                        className={`h-9 px-5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${stageFilter === s ? 'bg-[#111111] text-white' : 'bg-white border border-[#f3f4f6] text-[#6b7280] hover:bg-[#f9fafb]'}`}
                    >
                        {s}
                    </button>
                ))}
            </div>
        </div>
        
        <div className="flex items-center gap-4 w-full lg:w-auto">
            <select
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
                className="h-12 px-6 rounded-full bg-white border border-[#f3f4f6] text-[10px] font-bold uppercase tracking-widest text-[#111111] outline-none focus:border-[#111111] transition-all min-w-[160px]"
            >
                <option value="all">ALL PRIORITY</option>
                <option value="Hot">HOT</option>
                <option value="Warm">WARM</option>
                <option value="Cold">COLD</option>
            </select>
            <button 
                onClick={handleExport}
                className="h-12 px-6 rounded-full bg-[#f9fafb] border border-[#f3f4f6] text-[#111111] hover:bg-[#111111] hover:text-white transition-all flex items-center justify-center"
            >
                <Download size={16} />
            </button>
        </div>
      </div>

      {/* Leads Grid */}
      <AnimatePresence mode="popLayout">
        {leads.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white py-32 text-center rounded-[32px] border border-[#f3f4f6] border-dashed"
          >
            <UserCircle className="h-12 w-12 text-[#d1d5db] mx-auto mb-6" strokeWidth={1} />
            <p className="text-[11px] text-[#9ca3af] font-bold uppercase tracking-[0.2em]">No intelligence sequences found</p>
          </motion.div>
        ) : (
          <div className="wm-stack">
            {leads.map((lead: Lead, i: number) => {
              const theme = STAGE_THEMES[lead.leadStage] || STAGE_THEMES.Closed;
              return (
                <motion.div
                  key={lead._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => navigate(`/admin/leads/${lead._id}`)}
                  className="wm-card wm-split-card group cursor-pointer"
                >
                  <span className="wm-card-number">{String(i + 1).padStart(2, '0')}</span>
                  <div className="wm-card-media wm-card-media--initial">
                    <div className="wm-card-initial">
                      <span>{lead.leadName.charAt(0)}</span>
                    </div>
                  </div>

                  <div className="wm-card-body">
                    <div>
                      <span className="wm-section-label">{lead.priority} lead / {lead.leadStage}</span>
                      <h3 className="wm-card-title mt-4">{lead.leadName}</h3>
                      <p className="wm-card-copy mt-4">
                        {lead.propertyId?.title || 'General buyer inquiry'} is moving through the acquisition pipeline with {(lead.outcome || 'Pending').toLowerCase()} outcome status.
                      </p>
                    </div>

                    <div className="wm-tag-row">
                      <span className={`wm-pill ${lead.priority === 'Hot' ? 'is-active' : ''}`}>
                        <Flame size={12} /> {lead.priority}
                      </span>
                      <span className="wm-pill">
                        <Mail size={12} /> {lead.leadEmail}
                      </span>
                      <span className="wm-pill">
                        <Phone size={12} /> {lead.leadPhone}
                      </span>
                    </div>

                    <WonderAccordion
                      value={`${lead.leadName} is assigned to ${lead.assignedTo?.name || 'the sales team'} with a current stage of ${lead.leadStage}.`}
                      advantage="Centralized lead intelligence keeps follow-ups, property interest, and pipeline readiness visible without opening a separate profile."
                    />

                    <div className="flex items-center justify-between pt-2">
                      <div className={`h-8 px-4 rounded-full flex items-center justify-center gap-2 border ${theme.bg} ${theme.text} border-current/10`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} />
                        <span className="text-[9px] font-bold uppercase tracking-[0.1em]">{lead.leadStage}</span>
                      </div>

                      <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0 duration-500">
                        <button 
                            onClick={(e) => { e.stopPropagation(); setDeleteId(lead._id); }}
                            className="w-10 h-10 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm"
                        >
                            <Trash2 size={14} />
                        </button>
                        <button className="w-10 h-10 rounded-full bg-[#111111] text-white flex items-center justify-center shadow-lg shadow-black/10">
                            <ChevronRight size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-10 py-6 bg-white border border-[#f3f4f6] rounded-[32px] shadow-sm">
          <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest">
            Protocol Page {pagination.page} / {pagination.totalPages}
          </p>
          <div className="flex gap-4">
            <button
              className="h-12 px-8 rounded-full bg-[#f9fafb] border border-[#f3f4f6] text-[10px] font-bold text-[#111111] uppercase tracking-widest hover:bg-[#111111] hover:text-white transition-all"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1 || isFetching}
            >Prev</button>
            <button
              className="h-12 px-8 rounded-full bg-[#f9fafb] border border-[#f3f4f6] text-[10px] font-bold text-[#111111] uppercase tracking-widest hover:bg-[#111111] hover:text-white transition-all"
              onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
              disabled={page === pagination.totalPages || isFetching}
            >Next</button>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Terminate Lead Protocol"
        description="This action will permanently remove this sequence from the acquisition pipeline."
        confirmText="Terminate Protocol"
      />

      <SlideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setForm(emptyForm); }}
        title="Protocol Initialization"
        subtitle="Initialize new acquisition sequence"
      >
        <form
          onSubmit={e => { e.preventDefault(); createMutation.mutate(); }}
          className="space-y-8"
        >
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Asset Interest *</label>
            <select
              className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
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

          {[
            { label: 'Full Designation', key: 'leadName', placeholder: 'EXECUTIVE_NAME', required: true },
            { label: 'Intelligence Channel (Email)', key: 'leadEmail', placeholder: 'CHANNEL@PROTOCOL.COM', required: true },
            { label: 'Voice Link (Phone)', key: 'leadPhone', placeholder: '+XX XXX XXX XXXX', required: true },
          ].map(({ label, key, placeholder, required }) => (
            <div className="space-y-2" key={key}>
              <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">{label}</label>
              <input
                className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                placeholder={placeholder}
                value={form[key as keyof typeof form]}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                required={required}
              />
            </div>
          ))}

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Pipeline Node</label>
              <select
                className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                value={form.leadStage}
                onChange={e => setForm(f => ({ ...f, leadStage: e.target.value }))}
              >
                {STAGES.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Priority Protocol</label>
              <select
                className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                value={form.priority}
                onChange={e => setForm(f => ({ ...f, priority: e.target.value as any }))}
              >
                <option value="Hot">HOT</option>
                <option value="Warm">WARM</option>
                <option value="Cold">COLD</option>
              </select>
            </div>
          </div>

          <div className="flex gap-4 pt-10 border-t border-[#f3f4f6]">
            <button
              type="button"
              onClick={() => { setDrawerOpen(false); setForm(emptyForm); }}
              className="flex-1 h-14 rounded-full bg-[#f9fafb] text-[#111111] text-[11px] font-bold uppercase tracking-widest hover:bg-[#f3f4f6] transition-all"
            >Cancel</button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-[2] h-14 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest hover:bg-[#2d2d2d] transition-all shadow-lg shadow-black/10 flex items-center justify-center gap-3"
            >
              {createMutation.isPending ? <Loader2 className="animate-spin w-5 h-5 mx-auto" /> : <Activity size={16} />}
              Authorize Lead
            </button>
          </div>
        </form>
      </SlideDrawer>
    </div>
  );
}
