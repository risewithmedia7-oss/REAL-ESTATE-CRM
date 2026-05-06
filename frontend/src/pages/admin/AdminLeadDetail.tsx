import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Phone, Mail, MapPin, Calendar, User, Building2,
  TrendingUp, Clock, Flame, PhoneCall, FileText, Handshake,
  ChevronRight, Loader2, AlertCircle, CheckCircle, XCircle,
  MoreVertical, Share2, Shield, CalendarDays, Wallet, Activity,
  ShieldCheck, UserCircle, History, MessageSquare, ArrowUpRight
} from 'lucide-react';
import { leadAPI, employeeAPI } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import SlideDrawer from '@/components/SlideDrawer';
import { motion, AnimatePresence } from 'framer-motion';

const STAGE_ORDER = [
  'Initial Interest', 'Contacted', 'Site Visit Scheduled',
  'Site Visit Completed', 'Negotiation', 'Deal Created', 'Closed',
];

const PRIORITY_THEMES: Record<string, { bg: string; text: string; dot: string }> = {
  Hot:  { bg: 'bg-red-50', text: 'text-red-600', dot: 'bg-red-500' },
  Warm: { bg: 'bg-amber-50', text: 'text-amber-600', dot: 'bg-amber-500' },
  Cold: { bg: 'bg-blue-50', text: 'text-blue-600', dot: 'bg-blue-500' },
};

const ACTIVITY_THEMES: Record<string, { icon: any; bg: string; text: string }> = {
  call:          { icon: PhoneCall, bg: 'bg-blue-50', text: 'text-blue-600' },
  note:          { icon: MessageSquare, bg: 'bg-amber-50', text: 'text-amber-600' },
  stage_change:  { icon: ChevronRight, bg: 'bg-purple-50', text: 'text-purple-600' },
  deal_created:  { icon: Handshake, bg: 'bg-[#111111]/5', text: 'text-[#111111]' },
  assignment:    { icon: User, bg: 'bg-indigo-50', text: 'text-indigo-600' },
  visit:         { icon: MapPin, bg: 'bg-rose-50', text: 'text-rose-600' },
  status_change: { icon: CheckCircle, bg: 'bg-emerald-50', text: 'text-emerald-600' },
};

function fmt(date: string) {
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function AdminLeadDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [callDrawer, setCallDrawer] = useState(false);
  const [noteDrawer, setNoteDrawer] = useState(false);
  const [convertDrawer, setConvertDrawer] = useState(false);
  const [callForm, setCallForm] = useState({ outcome: 'Follow Up', notes: '', nextFollowUpDate: '', duration: '' });
  const [noteText, setNoteText] = useState('');
  const [dealForm, setDealForm] = useState({ dealName: '', dealValue: '', commissionPercent: '2' });

  const { data: lead, isLoading, error } = useQuery({
    queryKey: ['lead', id],
    queryFn: async () => {
        const res = await leadAPI.getById(id!);
        return res.data?.data ?? res.data;
    },
  });

  const { data: empData } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
        const res = await employeeAPI.getAll();
        return res.data?.data ?? res.data;
    },
  });
  const employees = Array.isArray(empData) ? empData : (empData?.employees ?? []);

  const invalidate = () => qc.invalidateQueries({ queryKey: ['lead', id] });

  const stageMutation = useMutation({
    mutationFn: (stage: string) => leadAPI.updateStage(id!, stage),
    onSuccess: () => { invalidate(); toast({ title: 'Success', description: 'Pipeline stage updated successfully.' }); },
    onError: () => toast({ title: 'Error', variant: 'destructive', description: 'Failed to update stage' }),
  });

  const callMutation = useMutation({
    mutationFn: (data: any) => leadAPI.addCallLog(id!, data),
    onSuccess: () => {
      invalidate(); setCallDrawer(false); setCallForm({ outcome: 'Follow Up', notes: '', nextFollowUpDate: '', duration: '' });
      toast({ title: 'Success', description: 'Interaction session logged successfully.' });
    },
    onError: (e: any) => toast({ title: 'Error', variant: 'destructive', description: e.response?.data?.message ?? 'Failed to log call' }),
  });

  const noteMutation = useMutation({
    mutationFn: (notes: string) => leadAPI.addNote(id!, notes),
    onSuccess: () => { invalidate(); setNoteDrawer(false); setNoteText(''); toast({ title: 'Success', description: 'Internal observation recorded.' }); },
    onError: () => toast({ title: 'Error', variant: 'destructive', description: 'Failed to add note' }),
  });

  const convertMutation = useMutation({
    mutationFn: (data: any) => leadAPI.convertToDeal(id!, data),
    onSuccess: () => { invalidate(); setConvertDrawer(false); toast({ title: 'Success', description: 'Lead successfully transitioned to Active Deal.' }); navigate('/admin/deals'); },
    onError: (e: any) => toast({ title: 'Error', variant: 'destructive', description: e.response?.data?.message ?? 'Conversion failed' }),
  });

  const lostMutation = useMutation({
    mutationFn: () => leadAPI.markAsLost(id!, 'Marked as lost by admin'),
    onSuccess: () => { invalidate(); toast({ title: 'Success', description: 'Lead marked as inactive.' }); },
  });

  if (isLoading) return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <Loader2 className="h-10 w-10 animate-spin text-[#111111]" />
        <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-[0.3em]">Synchronizing Intelligence...</p>
      </div>
    </div>
  );

  if (error || !lead) return (
    <div className="flex h-[60vh] flex-col items-center justify-center gap-6 text-center px-6">
      <div className="w-16 h-16 rounded-[24px] bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center">
        <AlertCircle className="h-8 w-8 text-red-500/40" />
      </div>
      <p className="text-[11px] text-[#9ca3af] font-bold uppercase tracking-[0.4em]">Protocol Not Found</p>
      <button onClick={() => navigate('/admin/leads')} className="h-12 px-8 rounded-full bg-[#111111] text-white text-[10px] font-bold uppercase tracking-widest hover:bg-[#2d2d2d] transition-all">
        Return to Registry
      </button>
    </div>
  );

  const currentStageIdx = STAGE_ORDER.indexOf(lead.leadStage);
  const activity = [...(lead.activityLog ?? [])].sort(
    (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="space-y-10 pb-20">
      
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 pt-4">
        <div className="space-y-8">
          <button
            onClick={() => navigate('/admin/leads')}
            className="group flex items-center gap-4 text-[#9ca3af] hover:text-[#111111] transition-all duration-500"
          >
            <div className="w-12 h-12 rounded-full bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center group-hover:bg-[#111111] group-hover:text-white transition-all duration-500">
              <ArrowLeft size={18} />
            </div>
            <span className="text-[10px] tracking-[0.2em] uppercase font-bold">Back to Pipeline</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-center gap-8">
            <div className="relative group">
              <div className="w-28 h-28 rounded-[40px] bg-[#f9fafb] text-[#111111] flex items-center justify-center text-4xl font-bold border border-[#f3f4f6] shadow-sm group-hover:scale-105 transition-all duration-700 font-display">
                {lead.leadName.charAt(0)}
              </div>
              <div className="absolute -bottom-1 -right-1 w-10 h-10 rounded-2xl bg-[#111111] text-white flex items-center justify-center border-4 border-white shadow-lg">
                <Shield size={18} />
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4 flex-wrap">
                <h1 className="text-4xl md:text-5xl font-bold text-[#111111] tracking-tight">{lead.leadName}</h1>
                <div className={`h-8 px-4 rounded-full flex items-center justify-center gap-2 border ${PRIORITY_THEMES[lead.priority]?.bg} ${PRIORITY_THEMES[lead.priority]?.text} border-current/10 shadow-sm`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${PRIORITY_THEMES[lead.priority]?.dot}`} />
                    <span className="text-[9px] font-bold uppercase tracking-widest">{lead.priority} PROTOCOL</span>
                </div>
                {lead.leadStatus === 'Converted' && (
                  <div className="h-8 px-4 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm text-[9px] font-bold uppercase tracking-widest">Converted</div>
                )}
              </div>
              <div className="flex flex-wrap gap-6 text-[#6b7280]">
                  <div className="flex items-center gap-2">
                      <Mail size={14} className="text-[#9ca3af]" />
                      <span className="text-xs font-semibold">{lead.leadEmail}</span>
                  </div>
                  <div className="flex items-center gap-2">
                      <Phone size={14} className="text-[#9ca3af]" />
                      <span className="text-xs font-semibold">{lead.leadPhone}</span>
                  </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4">
          <button onClick={() => setCallDrawer(true)} className="h-14 px-8 rounded-full bg-white border border-[#f3f4f6] text-[#111111] text-[11px] font-bold uppercase tracking-widest hover:bg-[#f9fafb] transition-all flex items-center gap-3 shadow-sm">
            <PhoneCall size={16} /> Log Session
          </button>
          <button onClick={() => setNoteDrawer(true)} className="h-14 px-8 rounded-full bg-white border border-[#f3f4f6] text-[#111111] text-[11px] font-bold uppercase tracking-widest hover:bg-[#f9fafb] transition-all flex items-center gap-3 shadow-sm">
            <FileText size={16} /> Observation
          </button>
          {!lead.dealId && lead.leadStatus !== 'Lost' && (
            <button 
              onClick={() => { setDealForm({ dealName: `DEAL — ${lead.leadName.toUpperCase()}`, dealValue: lead.budget?.toString() ?? '', commissionPercent: '2' }); setConvertDrawer(true); }}
              className="h-14 px-10 bg-[#111111] text-white rounded-full text-[11px] tracking-widest font-bold shadow-lg shadow-black/10 hover:bg-[#2d2d2d] transition-all flex items-center gap-3"
            >
              <Handshake size={16} /> Evolve to Deal
            </button>
          )}
          {lead.leadStatus !== 'Lost' && lead.leadStatus !== 'Converted' && (
            <button onClick={() => lostMutation.mutate()} className="w-14 h-14 rounded-full bg-red-50 text-red-500 border border-red-100 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm">
              <XCircle size={20} />
            </button>
          )}
        </div>
      </div>

      {/* Stage Pipeline */}
      <div className="bg-white p-6 rounded-[40px] border border-[#f3f4f6] shadow-sm overflow-hidden">
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-2 px-4">
          {STAGE_ORDER.map((stage, i) => {
            const done = i < currentStageIdx;
            const active = i === currentStageIdx;
            return (
              <div key={stage} className="flex items-center shrink-0">
                <button
                  onClick={() => lead.leadStatus === 'Pending' && stageMutation.mutate(stage)}
                  disabled={lead.leadStatus !== 'Pending' || stageMutation.isPending}
                  className={`h-11 px-8 rounded-full text-[10px] tracking-widest uppercase transition-all duration-500 font-bold border whitespace-nowrap
                    ${active 
                      ? 'bg-[#111111] text-white border-[#111111] shadow-lg shadow-black/10 scale-105' 
                      : done 
                        ? 'text-[#111111] border-[#111111]/10 bg-[#111111]/5' 
                        : 'text-[#9ca3af] border-[#f3f4f6] hover:bg-[#f9fafb] hover:text-[#111111]'}
                  `}
                >
                  {done && '✓ '}{stage}
                </button>
                {i < STAGE_ORDER.length - 1 && (
                  <div className={`mx-4 w-10 h-px ${i < currentStageIdx ? 'bg-[#111111]/20' : 'bg-[#f3f4f6]'}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Activity Timeline */}
        <div className="lg:col-span-8 space-y-10">
          <div className="bg-white p-12 rounded-[48px] border border-[#f3f4f6] shadow-sm min-h-[600px] relative overflow-hidden">
            <div className="flex items-center justify-between mb-16">
              <div>
                <h3 className="text-2xl font-bold text-[#111111] tracking-tight leading-tight">Interaction Stream</h3>
                <p className="text-[10px] text-[#9ca3af] font-bold tracking-widest uppercase mt-1">Registry of historical protocol engagements</p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center text-[#111111]">
                <History size={24} />
              </div>
            </div>

            {activity.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 gap-6">
                <Clock size={64} strokeWidth={1} className="text-[#f3f4f6]" />
                <p className="text-[11px] tracking-widest font-bold uppercase text-[#9ca3af]">No historical data points</p>
              </div>
            ) : (
              <div className="space-y-12 relative before:absolute before:left-[27px] before:top-4 before:bottom-0 before:w-px before:bg-[#f3f4f6]">
                {activity.map((entry: any, i: number) => {
                  const theme = ACTIVITY_THEMES[entry.type] || { icon: Clock, bg: 'bg-[#f9fafb]', text: 'text-[#9ca3af]' };
                  const Icon = theme.icon;
                  return (
                    <motion.div 
                      key={i} 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + (i * 0.05) }}
                      className="flex gap-10 group relative"
                    >
                      <div className={`relative z-10 w-14 h-14 rounded-2xl border border-[#f3f4f6] shadow-sm flex items-center justify-center shrink-0 ${theme.bg} ${theme.text} group-hover:scale-110 transition-all duration-500`}>
                        <Icon size={20} />
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <p className="text-[13px] font-bold text-[#111111] leading-relaxed max-w-2xl">{entry.description}</p>
                          <span className="text-[9px] text-[#9ca3af] uppercase tracking-widest font-bold shrink-0">{fmt(entry.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-6">
                          {entry.createdByName && (
                            <div className="flex items-center gap-2">
                              <UserCircle size={14} className="text-[#9ca3af]" />
                              <span className="text-[9px] text-[#9ca3af] uppercase tracking-widest font-bold">{entry.createdByName}</span>
                            </div>
                          )}
                          {entry.metadata?.nextFollowUpDate && (
                            <div className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#111111]/5 border border-[#111111]/10">
                              <CalendarDays size={12} className="text-[#111111]" />
                              <span className="text-[9px] text-[#111111] font-bold tracking-widest uppercase">Follow-Up: {new Date(entry.metadata.nextFollowUpDate).toLocaleDateString('en-GB')}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Info Sidebar */}
        <div className="lg:col-span-4 space-y-8">
            {/* Meta Stats */}
            <div className="bg-white p-10 rounded-[40px] border border-[#f3f4f6] shadow-sm space-y-10">
              <div className="space-y-4">
                <h4 className="text-[11px] tracking-widest text-[#9ca3af] uppercase font-bold">Protocol Parameters</h4>
                <div className="h-0.5 bg-[#111111]/10 w-full rounded-full" />
              </div>
              
              <div className="space-y-8">
                {[
                  { label: 'Origin Source', value: lead.leadSource },
                  { label: 'Engagement Score', value: lead.leadScore || 'N/A' },
                  { label: 'Asset Budget', value: lead.budget ? `₹${(lead.budget / 100000).toFixed(1)}L` : 'UNCERTAIN' },
                  { label: 'Intensity Cycle', value: lead.timeline || 'UNDEFINED' },
                  { label: 'Registry UUID', value: lead._id.slice(-8).toUpperCase() },
                ].map((item) => (
                  <div key={item.label} className="flex justify-between items-center group">
                    <span className="text-[10px] text-[#9ca3af] uppercase tracking-widest font-bold">{item.label}</span>
                    <span className="text-[11px] font-bold text-[#111111] group-hover:text-[#9ca3af] transition-colors">{item.value.toString().toUpperCase()}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Asset Link */}
            {lead.propertyId && (
              <div 
                onClick={() => navigate(`/admin/properties`)}
                className="bg-white p-10 rounded-[40px] border border-[#f3f4f6] shadow-sm space-y-8 group hover:shadow-2xl transition-all duration-700 cursor-pointer relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#f9fafb] -mr-16 -mt-16 rounded-full pointer-events-none group-hover:scale-110 transition-transform duration-700" />
                
                <div className="relative z-10">
                    <div className="flex items-start justify-between mb-6">
                        <div className="space-y-3">
                            <h4 className="text-[10px] tracking-widest text-[#9ca3af] uppercase font-bold">Interest Objective</h4>
                            <p className="text-xl font-bold text-[#111111] leading-tight group-hover:text-[#9ca3af] transition-colors">{lead.propertyId.title}</p>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-[#f9fafb] border border-[#f3f4f6] text-[#111111] flex items-center justify-center">
                            <Building2 size={20} />
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3 text-[#9ca3af] mb-8">
                        <MapPin size={14} />
                        <span className="text-[11px] font-bold tracking-widest uppercase truncate">{lead.propertyId.location}</span>
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-[#f3f4f6]">
                        <span className="text-2xl font-bold text-[#111111]">₹{(lead.propertyId.price / 100000).toFixed(1)}L</span>
                        <div className="w-10 h-10 rounded-full bg-[#111111] text-white flex items-center justify-center shadow-lg shadow-black/10 group-hover:translate-x-2 transition-transform">
                            <ArrowUpRight size={18} />
                        </div>
                    </div>
                </div>
              </div>
            )}

            {/* Handlers */}
            <div className="bg-[#111111] p-10 rounded-[40px] shadow-2xl flex items-center gap-6 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl pointer-events-none" />
                <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
                    <ShieldCheck size={28} className="text-white" />
                </div>
                <div className="space-y-1">
                    <h4 className="text-[10px] tracking-widest text-white/40 uppercase font-bold">Protocol Lead</h4>
                    <p className="text-sm font-bold tracking-tight uppercase">{lead.assignedTo?.name || 'CENTRAL INTELLIGENCE'}</p>
                </div>
            </div>

            {/* Deal Status */}
            {lead.dealId && (
              <motion.div 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-emerald-50 p-10 rounded-[40px] border border-emerald-100 space-y-8"
              >
                <div className="flex items-center gap-4 text-emerald-600">
                  <CheckCircle size={24} />
                  <h4 className="text-[11px] tracking-[0.3em] font-bold uppercase">Converted Asset</h4>
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#111111] leading-tight mb-2">{lead.dealId.dealName}</p>
                  <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">₹{(lead.dealId.dealValue / 100000).toFixed(1)}L FISCAL SETTLEMENT</p>
                </div>
                <button 
                  onClick={() => navigate(`/admin/deals`)}
                  className="w-full h-14 bg-[#111111] text-white rounded-full text-[11px] tracking-widest font-bold shadow-lg shadow-black/10 hover:bg-[#2d2d2d] transition-all"
                >
                  VIEW DEAL ARCHIVE
                </button>
              </motion.div>
            )}
        </div>
      </div>

      {/* Drawers */}
      <SlideDrawer open={callDrawer} onClose={() => setCallDrawer(false)} title="Registry Session" subtitle="Log communication intelligence">
        <form onSubmit={e => { e.preventDefault(); callMutation.mutate({ ...callForm, duration: callForm.duration ? Number(callForm.duration) : undefined }); }} className="space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Session Outcome</label>
            <select className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all" value={callForm.outcome} onChange={e => setCallForm(p => ({ ...p, outcome: e.target.value }))}>
              {['Interested', 'Not Interested', 'Follow Up', 'No Answer', 'Call Back Later'].map(o => (
                <option key={o}>{o.toUpperCase()}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Session Summary</label>
            <textarea className="w-full h-32 p-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all resize-none" placeholder="LOG KEY PARAMETERS..." value={callForm.notes} onChange={e => setCallForm(p => ({ ...p, notes: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Follow-up Cycle</label>
              <input type="date" className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all" value={callForm.nextFollowUpDate} onChange={e => setCallForm(p => ({ ...p, nextFollowUpDate: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Duration (Min)</label>
              <input type="number" className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all" placeholder="E.G. 15" value={callForm.duration} onChange={e => setCallForm(p => ({ ...p, duration: e.target.value }))} />
            </div>
          </div>
          <div className="pt-10 flex gap-4 border-t border-[#f3f4f6]">
            <button type="button" onClick={() => setCallDrawer(false)} className="flex-1 h-14 rounded-full bg-[#f9fafb] text-[#111111] text-[11px] font-bold uppercase tracking-widest">Cancel</button>
            <button type="submit" disabled={callMutation.isPending} className="flex-[2] h-14 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest shadow-lg shadow-black/10 flex items-center justify-center gap-3">
              {callMutation.isPending ? <Loader2 className="animate-spin" /> : <PhoneCall size={16} />} Commit Session
            </button>
          </div>
        </form>
      </SlideDrawer>

      <SlideDrawer open={noteDrawer} onClose={() => setNoteDrawer(false)} title="Internal Observation" subtitle="Record entity context">
        <div className="space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Observation Content</label>
            <textarea className="w-full h-60 p-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all resize-none" placeholder="INTERNAL INTELLIGENCE..." value={noteText} onChange={e => setNoteText(e.target.value)} />
          </div>
          <div className="pt-10 flex gap-4 border-t border-[#f3f4f6]">
            <button type="button" onClick={() => setNoteDrawer(false)} className="flex-1 h-14 rounded-full bg-[#f9fafb] text-[#111111] text-[11px] font-bold uppercase tracking-widest">Cancel</button>
            <button onClick={() => noteMutation.mutate(noteText)} disabled={noteMutation.isPending || !noteText.trim()} className="flex-[2] h-14 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest shadow-lg shadow-black/10 flex items-center justify-center gap-3">
              {noteMutation.isPending ? <Loader2 className="animate-spin" /> : <FileText size={16} />} Save Observation
            </button>
          </div>
        </div>
      </SlideDrawer>

      <SlideDrawer open={convertDrawer} onClose={() => setConvertDrawer(false)} title="Evolution Protocol" subtitle="Execute deal transition">
        <div className="space-y-8">
          <div className="p-8 rounded-[32px] bg-amber-50 border border-amber-100 space-y-4">
             <div className="flex items-center gap-3 text-amber-600">
                <AlertCircle size={18} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Critical Alert</span>
             </div>
             <p className="text-[10px] text-amber-700/60 leading-relaxed font-bold uppercase tracking-widest">
               COMMENCING DEAL TRANSITION. THIS WILL INITIALIZE FISCAL TRACKING AND MARK IDENTITY AS CONVERTED IN THE CORE REGISTRY.
             </p>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Deal Designation</label>
            <input className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all" value={dealForm.dealName} onChange={e => setDealForm(p => ({ ...p, dealName: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Valuation (₹)</label>
              <div className="relative">
                <Wallet className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-[#9ca3af]" />
                <input type="number" className="w-full h-14 pl-14 pr-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all" placeholder="5,00,000" value={dealForm.dealValue} onChange={e => setDealForm(p => ({ ...p, dealValue: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Allocation %</label>
              <div className="relative">
                <TrendingUp className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-[#9ca3af]" />
                <input type="number" className="w-full h-14 pl-14 pr-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all" value={dealForm.commissionPercent} onChange={e => setDealForm(p => ({ ...p, commissionPercent: e.target.value }))} />
              </div>
            </div>
          </div>
          <div className="pt-10 flex gap-4 border-t border-[#f3f4f6]">
            <button type="button" onClick={() => setConvertDrawer(false)} className="flex-1 h-14 rounded-full bg-[#f9fafb] text-[#111111] text-[11px] font-bold uppercase tracking-widest">Cancel</button>
            <button onClick={() => convertMutation.mutate({ ...dealForm, dealValue: Number(dealForm.dealValue), commissionPercent: Number(dealForm.commissionPercent) })} disabled={convertMutation.isPending || !dealForm.dealName} className="flex-[2] h-14 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest shadow-lg shadow-black/10 flex items-center justify-center gap-3">
              {convertMutation.isPending ? <Loader2 className="animate-spin" /> : <Handshake size={16} />} Execute Evolution
            </button>
          </div>
        </div>
      </SlideDrawer>
    </div>
  );
}
