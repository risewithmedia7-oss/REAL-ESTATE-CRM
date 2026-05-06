import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  AlertCircle, IndianRupee, Loader2, Plus, Trash2, ChevronRight, 
  TrendingUp, CheckCircle2, Clock, X, Filter, Search, MoreHorizontal,
  Handshake, Target, ArrowUpRight, Users
} from 'lucide-react';
import { dealAPI, propertyAPI, contactAPI } from '@/lib/api';
import { queryKeys } from '@/utils/queryConfig';
import { useToast } from '@/components/ui/use-toast';
import { useCompanyId } from '@/hooks/useCompanyId';
import ConfirmDialog from '@/components/ConfirmDialog';
import { motion, AnimatePresence } from 'framer-motion';

interface Deal {
  _id: string;
  dealName: string;
  dealValue: number;
  dealStage: string;
  leadId?: { leadName: string; _id: string };
  propertyId?: { title: string; _id: string };
  contactId?: { firstName?: string; lastName?: string; name?: string };
  outcome: 'Pending' | 'Won' | 'Lost';
  expectedClosingDate?: string;
  assignedTo?: { name: string };
  createdAt: string;
}

const STAGES = ['New', 'Contacted', 'Site Visit Scheduled', 'Site Visit Completed', 'Negotiation', 'Closed'];

const STAGE_THEMES: Record<string, { dot: string; bg: string; text: string }> = {
  New:                      { dot: 'bg-blue-500', bg: 'bg-blue-50', text: 'text-blue-600' },
  Contacted:                { dot: 'bg-indigo-500', bg: 'bg-indigo-50', text: 'text-indigo-600' },
  'Site Visit Scheduled':   { dot: 'bg-amber-500', bg: 'bg-amber-50', text: 'text-amber-600' },
  'Site Visit Completed':   { dot: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-600' },
  Negotiation:              { dot: 'bg-purple-500', bg: 'bg-purple-50', text: 'text-purple-600' },
  Closed:                   { dot: 'bg-[#111111]', bg: 'bg-[#111111]/5', text: 'text-[#111111]' },
};

export default function AdminDeals() {
  const [search, setSearch]         = useState('');
  const [deleteId, setDeleteId]     = useState<string | null>(null);
  const [showModal, setShowModal]   = useState(false);
  const [form, setForm]             = useState({ 
    dealName: '', 
    dealValue: '', 
    dealStage: 'New', 
    outcome: 'Pending',
    propertyId: '',
    contactId: ''
  });

  const queryClient = useQueryClient();
  const { toast }   = useToast();
  const companyId   = useCompanyId();

  const { data: propsData } = useQuery({
    queryKey: ['properties', 'all'],
    queryFn: async () => {
      const res = await propertyAPI.getAll({ limit: 100 });
      return res.data;
    },
  });

  const { data: contactsData } = useQuery({
    queryKey: ['contacts', 'all'],
    queryFn: async () => {
      const res = await contactAPI.getAll({ limit: 100 });
      return res.data;
    },
  });

  const { data: dealsData, isLoading, error } = useQuery({
    queryKey: queryKeys.deals.list({ search, companyId }),
    queryFn: () => dealAPI.getAll({ companyId, search: search || undefined }),
  });

  const deals = Array.isArray(dealsData?.data) ? dealsData.data : [];

  const groupedDeals = useMemo(() => {
    const groups: Record<string, Deal[]> = {};
    STAGES.forEach(s => { groups[s] = []; });
    deals.forEach((d: Deal) => {
      if (groups[d.dealStage]) groups[d.dealStage].push(d);
      else groups['New'] = [...(groups['New'] ?? []), d];
    });
    return groups;
  }, [deals]);

  const stats = useMemo(() => {
    const totalValue  = deals.reduce((s: number, d: Deal) => s + (d.dealValue || 0), 0);
    const activeDeals = deals.filter((d: Deal) => d.dealStage !== 'Closed').length;
    const closedWon   = deals.filter((d: Deal) => d.outcome === 'Won').length;
    return { totalValue, activeDeals, closedWon, total: deals.length };
  }, [deals]);

  const createMutation = useMutation({
    mutationFn: () => dealAPI.create({ ...form, dealValue: Number(form.dealValue), companyId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.deals.all });
      toast({ title: 'Success', description: 'Transaction record successfully added.' });
      setShowModal(false);
      setForm({ dealName: '', dealValue: '', dealStage: 'New', outcome: 'Pending', propertyId: '', contactId: '' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed to create deal', variant: 'destructive' }),
  });

  const updateStageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: string }) => dealAPI.updateStage(id, stage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.deals.all });
      toast({ title: 'Success', description: 'Deal advanced successfully.' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => dealAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.deals.all });
      toast({ title: 'Success', description: 'Deal removed successfully.' });
      setDeleteId(null);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed', variant: 'destructive' }),
  });

  if (isLoading) return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <Loader2 className="h-10 w-10 animate-spin text-[#111111]" />
        <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-[0.3em]">Synchronizing Pipeline...</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-10 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#111111]/5 rounded-full mb-4 border border-[#111111]/5">
            <Handshake size={12} className="text-[#111111]" />
            <span className="text-[10px] font-bold text-[#111111] uppercase tracking-wider">Revenue Operations</span>
          </div>
          <h1 className="text-4xl font-semibold text-[#111111] tracking-tight mb-2">
            Deals <span className="text-[#9ca3af] font-medium italic">Pipeline</span>
          </h1>
          <p className="text-sm text-[#6b7280] font-medium uppercase tracking-[0.1em]">
            Managing ₹{((stats.totalValue || 0) / 10000000).toFixed(2)}Cr in institutional flow
          </p>
        </div>
        
        <div className="flex items-center gap-4">
            <div className="relative w-64 hidden lg:block">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9ca3af]" size={16} />
                <input 
                    type="text" 
                    placeholder="Search transactions..." 
                    className="w-full h-14 pl-12 pr-6 rounded-full bg-white border border-[#f3f4f6] text-sm focus:border-[#111111] outline-none transition-all"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>
            <button
                onClick={() => setShowModal(true)}
                className="h-14 px-8 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest hover:bg-[#2d2d2d] transition-all flex items-center gap-3 shadow-lg shadow-black/10"
            >
                <Plus size={16} /> Initialize Deal
            </button>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Pipeline Value', value: `Rs ${(stats.totalValue / 10000000).toFixed(2)}Cr`, icon: Target },
          { label: 'Active Sequences', value: stats.activeDeals, icon: Clock },
          { label: 'Concluded (Won)', value: stats.closedWon, icon: CheckCircle2 },
          { label: 'Volume Delta', value: stats.total, icon: TrendingUp },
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

      {/* Pipeline Process */}
      <section className="wm-section space-y-8 py-0" data-wm-reveal>
        <div>
          <span className="wm-section-label">Process steps</span>
          <h2 className="text-4xl md:text-6xl font-black uppercase mt-4 text-[#111111]">Pipeline Stages</h2>
        </div>
        <div className="wm-process-timeline">
          {STAGES.map((stage, index) => (
            <div className="wm-process-step" key={stage}>
              <div className="wm-process-step__dot">{String(index + 1).padStart(2, '0')}</div>
              <div>
                <h4>{stage}</h4>
                <p>{(groupedDeals[stage] ?? []).length} active deal{(groupedDeals[stage] ?? []).length === 1 ? '' : 's'} in this stage.</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Kanban Board */}
      <div className="relative overflow-x-auto no-scrollbar pb-12 -mx-8 px-8 kanban-board">
        <div className="flex gap-6 min-w-max">
          {STAGES.map((stage) => {
            const cols = groupedDeals[stage] ?? [];
            const theme = STAGE_THEMES[stage] || STAGE_THEMES.New;
            
            return (
              <div key={stage} className="w-[300px] sm:w-[340px] flex-shrink-0 flex flex-col kanban-column">
                {/* Stage Header */}
                <div className="mb-6 px-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${theme.dot} shadow-[0_0_8px_rgba(0,0,0,0.1)]`} />
                    <h4 className="text-[11px] font-bold text-[#111111] uppercase tracking-[0.15em]">{stage}</h4>
                  </div>
                  <span className="h-6 px-3 rounded-full bg-[#f9fafb] border border-[#f3f4f6] text-[10px] font-bold text-[#9ca3af] flex items-center justify-center">
                    {cols.length}
                  </span>
                </div>

                {/* Card Container */}
                <div className="space-y-4 min-h-[600px] p-4 rounded-[32px] bg-[#f9fafb]/50 border border-[#f3f4f6] flex-1">
                  <AnimatePresence mode="popLayout">
                    {cols.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="py-20 text-center border-2 border-dashed border-[#f3f4f6] rounded-[24px]"
                      >
                        <p className="text-[9px] font-bold text-[#d1d5db] uppercase tracking-widest">No Active Sequences</p>
                      </motion.div>
                    ) : (
                      cols.map((deal: Deal, idx: number) => {
                        const contactName = deal.contactId?.name || (deal.contactId?.firstName ? `${deal.contactId.firstName} ${deal.contactId.lastName}` : deal.leadId?.leadName || 'PRIVATE INVESTOR');
                        
                        return (
                          <motion.div
                            key={deal._id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: idx * 0.05 }}
                            className="bg-white p-6 rounded-[24px] border border-[#f3f4f6] shadow-sm hover:shadow-lg transition-all duration-300 group cursor-pointer relative overflow-hidden"
                          >
                            {/* Outcome Indicator */}
                            {deal.outcome !== 'Pending' && (
                                <div className={`absolute top-0 right-0 px-3 py-1 text-[8px] font-bold uppercase tracking-wider rounded-bl-xl ${deal.outcome === 'Won' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                                    {deal.outcome}
                                </div>
                            )}

                            <div className="mb-4">
                                <h5 className="font-bold text-[#111111] text-sm group-hover:text-[#9ca3af] transition-colors line-clamp-1 pr-6">{deal.dealName}</h5>
                                <div className="flex items-center gap-2 mt-2">
                                    <div className="w-5 h-5 rounded-full bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center">
                                        <Users size={10} className="text-[#9ca3af]" />
                                    </div>
                                    <span className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-wider">{contactName}</span>
                                </div>
                            </div>

                            {deal.propertyId && (
                                <div className="flex items-center gap-3 py-3 border-y border-[#f3f4f6] mb-4">
                                    <div className="w-8 h-8 rounded-lg bg-[#f9fafb] flex items-center justify-center text-[#111111]">
                                        <Target size={14} />
                                    </div>
                                    <span className="text-[11px] font-medium text-[#6b7280] line-clamp-1">{deal.propertyId.title}</span>
                                </div>
                            )}

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-[9px] font-bold text-[#9ca3af] uppercase tracking-widest mb-1">Contract Value</p>
                                    <p className="font-bold text-[#111111] text-base tracking-tight">Rs {(deal.dealValue || 0).toLocaleString('en-IN')}</p>
                                </div>
                                
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300">
                                    {stage !== 'Closed' && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                const currentIdx = STAGES.indexOf(stage);
                                                if (currentIdx < STAGES.length - 1) {
                                                    updateStageMutation.mutate({ id: deal._id, stage: STAGES[currentIdx + 1] });
                                                }
                                            }}
                                            className="w-10 h-10 rounded-full bg-[#111111] text-white flex items-center justify-center shadow-lg shadow-black/10 hover:scale-110 transition-transform"
                                        >
                                            <ArrowUpRight size={16} />
                                        </button>
                                    )}
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setDeleteId(deal._id); }}
                                        className="w-10 h-10 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Terminate Deal Sequence"
        description="This action will permanently remove this transaction from the pipeline."
        confirmText="Terminate Sequence"
      />

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#111111]/40 backdrop-blur-md"
              onClick={() => setShowModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="px-10 py-8 border-b border-[#f3f4f6] flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-[#111111] tracking-tight">Protocol Initialization</h2>
                  <p className="text-xs text-[#9ca3af] font-bold uppercase tracking-widest mt-1">Initializing new transaction sequence</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-12 h-12 rounded-full bg-[#f9fafb] flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={e => { e.preventDefault(); createMutation.mutate(); }} className="p-10 space-y-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Sequence Designation</label>
                  <input
                    className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                    placeholder="E.G. PENTHOUSE ACQUISITION - MARINA BAY"
                    value={form.dealName}
                    onChange={e => setForm(f => ({ ...f, dealName: e.target.value }))}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Target Asset</label>
                        <select
                            className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                            value={form.propertyId}
                            onChange={e => setForm(f => ({ ...f, propertyId: e.target.value }))}
                        >
                            <option value="">SELECT PROPERTY...</option>
                            {Array.isArray(propsData) && propsData.map((p: any) => (
                                <option key={p._id} value={p._id}>{p.title}</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Capital Value (₹)</label>
                        <input
                            className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                            type="number"
                            placeholder="0.00"
                            value={form.dealValue}
                            onChange={e => setForm(f => ({ ...f, dealValue: e.target.value }))}
                            required
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Pipeline Node</label>
                    <select
                      className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                      value={form.dealStage}
                      onChange={e => setForm(f => ({ ...f, dealStage: e.target.value }))}
                    >
                      {STAGES.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Sequence Status</label>
                    <select
                      className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                      value={form.outcome}
                      onChange={e => setForm(f => ({ ...f, outcome: e.target.value as any }))}
                    >
                      <option value="Pending">PENDING</option>
                      <option value="Won">WON</option>
                      <option value="Lost">LOST</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-4 pt-8 border-t border-[#f3f4f6]">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 h-14 rounded-full bg-[#f9fafb] text-[#111111] text-[11px] font-bold uppercase tracking-widest hover:bg-[#f3f4f6] transition-all"
                  >Cancel</button>
                  <button
                    type="submit"
                    disabled={createMutation.isPending}
                    className="flex-[2] h-14 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest hover:bg-[#2d2d2d] transition-all shadow-lg shadow-black/10 flex items-center justify-center gap-3"
                  >
                    {createMutation.isPending ? <Loader2 className="animate-spin w-5 h-5 mx-auto" /> : <Handshake size={16} />}
                    Authorize Deal
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
