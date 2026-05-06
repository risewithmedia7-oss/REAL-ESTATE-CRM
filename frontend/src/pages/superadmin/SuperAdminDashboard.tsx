import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  CheckCircle2, XCircle, Building2, Clock, ShieldCheck, 
  AlertCircle, Loader2, Users, TrendingUp, Globe2, Command,
  ArrowUpRight, ShieldAlert, Activity, Search, Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/components/ui/use-toast';
import { superadminAPI } from '@/lib/api';

interface Company {
  _id: string;
  name: string;
  email: string;
  phone: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  isActive: boolean;
  createdAt: string;
}

const statusConfig = {
  approved: { label: 'ACTIVE_NODE', cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  rejected: { label: 'ACCESS_DENIED', cls: 'bg-red-500/10 text-red-400 border-red-500/20' },
  pending: { label: 'PENDING_AUDIT', cls: 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)] animate-pulse' },
};

export default function SuperAdminDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: companies, isLoading, error } = useQuery({
    queryKey: ['superadmin', 'companies'],
    queryFn: async () => {
      const res = await superadminAPI.getCompanies();
      return res.data.data || [];
    }
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => superadminAPI.approveCompany(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin', 'companies'] });
      toast({ title: 'PROTOCOL_APPROVED', description: 'Tenant credentials verified and activated.' });
    },
    onError: (err: any) => {
      toast({ title: 'VERIFICATION_FAILURE', description: err.response?.data?.message || 'Protocol activation failed.', variant: 'destructive' });
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: string) => superadminAPI.rejectCompany(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin', 'companies'] });
      toast({ title: 'ACCESS_TERMINATED', variant: 'destructive' });
    }
  });

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8">
      <div className="relative">
        <Loader2 className="h-12 w-12 animate-spin text-accent" />
        <div className="absolute inset-0 bg-accent/20 blur-xl rounded-full animate-pulse" />
      </div>
      <p className="ui-label text-[10px] tracking-[0.4em] text-white/20 uppercase font-bold animate-pulse">Assimilating Global Nexus Data...</p>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
      <div className="w-20 h-20 rounded-[2.5rem] bg-red-500/10 flex items-center justify-center border border-red-500/20 shadow-2xl">
        <AlertCircle size={32} className="text-red-500" />
      </div>
      <div className="text-center space-y-2">
        <h2 className="font-serif text-3xl text-white tracking-tight leading-tight uppercase">Data Link <span className="italic text-accent">Interrupted</span></h2>
        <p className="ui-label text-[10px] text-white/20 tracking-[0.4em] uppercase font-bold">Critical failure in core management services.</p>
      </div>
    </div>
  );

  const pendingCount = companies?.filter((c: Company) => c.approvalStatus === 'pending').length || 0;
  const approvedCount = companies?.filter((c: Company) => c.approvalStatus === 'approved').length || 0;
  const totalCount = companies?.length || 0;

  const stats = [
    { label: 'Awaiting Audit', value: pendingCount, icon: Clock, color: 'text-amber-400', trend: '+12%', bg: 'bg-amber-400/5', glow: 'shadow-[0_0_20px_rgba(245,158,11,0.1)]' },
    { label: 'Active Tenants', value: approvedCount, icon: ShieldCheck, color: 'text-emerald-400', trend: '+8%', bg: 'bg-emerald-400/5', glow: 'shadow-[0_0_20px_rgba(16,185,129,0.1)]' },
    { label: 'Network Reach', value: totalCount, icon: Globe2, color: 'text-white', trend: 'Global', bg: 'bg-white/5', glow: '' },
    { label: 'System Health', value: '99.8%', icon: Activity, color: 'text-accent', trend: 'Stable', bg: 'bg-accent/5', glow: 'shadow-[0_0_20px_rgba(197,160,89,0.1)]' },
  ];

  return (
    <div className="min-h-screen bg-background space-y-12 pb-32 max-w-[1600px] mx-auto px-8 md:px-12 relative overflow-hidden">
      {/* Atmosphere elements */}
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-accent/5 blur-[120px] pointer-events-none" />

      {/* Cinematic Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pt-12">
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-zinc-950 border border-white/5 shadow-2xl flex items-center justify-center group overflow-hidden relative">
              <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <Command size={28} className="text-accent transition-transform duration-700 group-hover:rotate-90 relative z-10" />
            </div>
            <div className="space-y-1">
              <h1 className="text-5xl md:text-6xl font-serif text-white tracking-tighter leading-tight uppercase">Global_<span className="italic text-accent">Ops</span></h1>
              <p className="ui-label text-[10px] text-white/20 tracking-[0.4em] uppercase font-bold">Nexus Administration Console</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-3 px-5 py-2 rounded-full bg-emerald-500/5 border border-emerald-500/10 backdrop-blur-xl">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_12px_rgba(52,211,153,0.5)]" />
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.3em]">Protocol_Active</span>
            </div>
            <p className="ui-label text-[9px] text-white/10 tracking-[0.2em] font-bold uppercase">NODE_ID: SUPER_ADMIN_01</p>
          </div>
          <div className="h-12 w-px bg-white/5" />
          <div className="flex gap-4">
            <button className="w-14 h-14 rounded-2xl bg-zinc-950 border border-white/5 flex items-center justify-center text-white/20 hover:text-accent hover:border-accent/30 transition-all duration-700">
              <Search size={20} strokeWidth={1.5} />
            </button>
            <button className="w-14 h-14 rounded-2xl bg-zinc-950 border border-white/5 flex items-center justify-center text-white/20 hover:text-accent hover:border-accent/30 transition-all duration-700">
              <Filter size={20} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      {/* High-Contrast KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="luxury-card p-10 bg-card/40 backdrop-blur-3xl border-none relative overflow-hidden group hover:translate-y-[-4px] transition-all duration-700 shadow-2xl"
          >
            <div className="absolute top-0 right-0 p-6 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity duration-1000">
              <stat.icon size={100} strokeWidth={1} />
            </div>
            <div className="flex items-center justify-between mb-10">
              <div className={`p-4 rounded-2xl bg-zinc-950 border border-white/5 ${stat.color} ${stat.glow} transition-all duration-700`}>
                <stat.icon size={24} strokeWidth={1.5} />
              </div>
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/5">
                <ArrowUpRight size={12} className="text-accent" />
                <span className="text-[10px] font-bold text-white/20 tracking-[0.2em]">{stat.trend}</span>
              </div>
            </div>
            <div className="space-y-3">
              <h3 className="font-serif text-4xl tracking-tighter text-white font-bold">{stat.value}</h3>
              <p className="ui-label text-[10px] text-white/20 tracking-[0.3em] font-bold uppercase">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Orchestration Table */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="luxury-card bg-card/40 backdrop-blur-3xl border-none overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]"
      >
        <div className="px-12 py-10 border-b border-white/5 flex items-center justify-between bg-zinc-900/50">
          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-white tracking-tight uppercase leading-none">Entity_<span className="italic text-accent">Registry</span></h2>
            <p className="ui-label text-[10px] text-white/20 tracking-[0.4em] font-bold uppercase leading-none">Audit Loop: Active</p>
          </div>
          {pendingCount > 0 && (
            <div className="flex items-center gap-5 px-8 py-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 shadow-[0_10px_30px_rgba(245,158,11,0.1)]">
              <ShieldAlert size={18} className="text-amber-400 animate-pulse" />
              <span className="ui-label text-[11px] font-bold text-amber-400 tracking-[0.3em] uppercase">Critical Audit Required: {pendingCount}</span>
            </div>
          )}
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-950/50 border-b border-white/5">
                <th className="px-12 py-6 ui-label text-[10px] font-bold uppercase tracking-[0.4em] text-white/20">Entity_Identification</th>
                <th className="px-12 py-6 ui-label text-[10px] font-bold uppercase tracking-[0.4em] text-white/20">Communications</th>
                <th className="px-12 py-6 ui-label text-[10px] font-bold uppercase tracking-[0.4em] text-white/20">Protocol_Status</th>
                <th className="px-12 py-6 ui-label text-[10px] font-bold uppercase tracking-[0.4em] text-white/20 text-right">Administrative_Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence>
                {companies?.map((company: Company, i: number) => {
                  const status = statusConfig[company.approvalStatus] || statusConfig.pending;
                  return (
                    <motion.tr
                      key={company._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + (i * 0.05), duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                      className="group hover:bg-white/[0.02] transition-all duration-700"
                    >
                      <td className="px-12 py-10">
                        <div className="flex items-center gap-8">
                          <div className="h-16 w-16 rounded-2xl bg-zinc-950 border border-white/5 text-white/10 flex items-center justify-center shadow-2xl group-hover:text-accent group-hover:scale-110 transition-all duration-700">
                            <Building2 size={28} strokeWidth={1} />
                          </div>
                          <div className="space-y-2">
                            <p className="font-serif text-xl text-white tracking-tight group-hover:text-accent transition-colors duration-700 uppercase leading-none">{company.name}</p>
                            <p className="ui-label text-[11px] text-white/20 font-bold tracking-[0.1em] lowercase leading-none">{company.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-12 py-10">
                        <div className="space-y-2">
                          <p className="ui-label text-[12px] text-white/60 font-bold tracking-[0.1em] flex items-center gap-3 leading-none">
                            <div className="w-1.5 h-1.5 rounded-full bg-accent/40" />
                            {company.phone}
                          </p>
                          <p className="ui-label text-[9px] text-white/10 tracking-[0.3em] font-bold uppercase leading-none">
                            REG_TIMESTAMP: {new Date(company.createdAt).getTime()}
                          </p>
                        </div>
                      </td>
                      <td className="px-12 py-10">
                        <span className={`inline-flex px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.3em] border shadow-2xl backdrop-blur-3xl ${status.cls}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-12 py-10 text-right">
                        {company.approvalStatus === 'pending' ? (
                          <div className="flex items-center justify-end gap-6">
                            <button
                              onClick={() => approveMutation.mutate(company._id)}
                              disabled={approveMutation.isPending}
                              className="group/action flex items-center gap-4 px-8 py-4 text-[10px] font-bold text-emerald-400 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all duration-700 uppercase tracking-[0.3em] disabled:opacity-20 shadow-2xl"
                            >
                              <CheckCircle2 size={16} strokeWidth={1.5} className="group-hover/action:scale-110 transition-transform duration-700" /> 
                              {approveMutation.isPending ? 'SYNCHING...' : 'Verify_&_Sync'}
                            </button>
                            <button
                              onClick={() => rejectMutation.mutate(company._id)}
                              disabled={rejectMutation.isPending}
                              className="group/action flex items-center gap-4 px-8 py-4 text-[10px] font-bold text-red-400 bg-red-500/5 border border-red-500/20 rounded-2xl hover:bg-red-500 hover:text-white transition-all duration-700 uppercase tracking-[0.3em] disabled:opacity-20 shadow-2xl"
                            >
                              <XCircle size={16} strokeWidth={1.5} className="group-hover/action:scale-110 transition-transform duration-700" />
                              Purge
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-4 px-6 py-2 opacity-10">
                            <Clock size={18} strokeWidth={1} className="text-white" />
                            <span className="ui-label text-[10px] font-bold uppercase tracking-[0.4em] text-white">Archive_State</span>
                          </div>
                        )}
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
              {(!companies || companies.length === 0) && (
                <tr>
                  <td colSpan={4} className="px-12 py-40 text-center">
                    <div className="relative inline-block mb-10">
                      <Globe2 className="w-24 h-24 text-white/5 mx-auto animate-pulse" strokeWidth={0.5} />
                      <div className="absolute inset-0 bg-accent/5 blur-[80px] rounded-full" />
                    </div>
                    <h3 className="font-serif text-3xl text-white/20 uppercase tracking-tight">Null Record State</h3>
                    <p className="ui-label text-[11px] text-white/10 tracking-[0.5em] uppercase mt-4 font-bold">Awaiting corporate initialization protocols.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Console Footer */}
        <div className="px-12 py-8 bg-zinc-950/50 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-wrap justify-center gap-10">
            <div className="flex items-center gap-4">
              <div className="w-2 h-2 rounded-full bg-accent animate-pulse shadow-[0_0_10px_rgba(197,160,89,0.5)]" />
              <p className="ui-label text-[9px] text-white/20 tracking-[0.4em] uppercase font-bold">Encryption_Link: AES-256-GCM</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]" />
              <p className="ui-label text-[9px] text-white/20 tracking-[0.4em] uppercase font-bold">System_Latency: 18ms</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.5)]" />
              <p className="ui-label text-[9px] text-white/20 tracking-[0.4em] uppercase font-bold">Nexus_Link: 1.4 Tbps</p>
            </div>
          </div>
          <p className="ui-label text-[10px] text-white/5 tracking-[0.6em] uppercase font-bold">Enterprise_Node_v9.4.0_Luxe</p>
        </div>
      </motion.div>
    </div>
  );
}
