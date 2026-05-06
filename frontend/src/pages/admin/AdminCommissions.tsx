import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle, Banknote, CheckCircle, Clock, Loader2, TrendingUp,
  ShieldCheck, Wallet, ArrowRight, Filter
} from 'lucide-react';
import { commissionAPI } from '@/lib/api';
import { queryKeys } from '@/utils/queryConfig';
import { useToast } from '@/components/ui/use-toast';
import { useCompanyId } from '@/hooks/useCompanyId';
import PageHeader from '@/components/PageHeader';
import ConfirmDialog from '@/components/ConfirmDialog';
import { motion, AnimatePresence } from 'framer-motion';

interface Commission {
  _id: string;
  agentId?: { name: string };
  employeeId?: { name: string };
  dealId?: { dealName: string };
  dealValue: number;
  commissionRate?: number;
  commissionPercentage?: number;
  commissionAmount: number;
  status: 'Pending' | 'Approved' | 'Paid' | 'Disputed';
  createdAt: string;
}

const STATUS_THEMES: Record<Commission['status'], { accent: string; bg: string; border: string }> = {
  Pending:  { accent: 'text-amber-400', bg: 'bg-amber-500/5', border: 'border-amber-500/20' },
  Approved: { accent: 'text-blue-400', bg: 'bg-blue-500/5', border: 'border-blue-500/20' },
  Paid:     { accent: 'text-emerald-400', bg: 'bg-emerald-500/5', border: 'border-emerald-500/20' },
  Disputed: { accent: 'text-red-400', bg: 'bg-red-500/5', border: 'border-red-500/20' },
};

const STATUS_FILTERS = ['all', 'Pending', 'Approved', 'Paid', 'Disputed'];

const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export default function AdminCommissions() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage]                 = useState(1);
  const [approveId, setApproveId]       = useState<string | null>(null);
  const [payId, setPayId]               = useState<string | null>(null);
  const limit = 15;

  const queryClient = useQueryClient();
  const { toast }   = useToast();
  const companyId   = useCompanyId();

  const { data: commissionsData, isLoading, error, isFetching } = useQuery({
    queryKey: queryKeys.commissions.list({ status: statusFilter, page, limit, companyId }),
    queryFn: () =>
      commissionAPI.getAll({
        companyId,
        status: statusFilter === 'all' ? undefined : statusFilter,
        page,
        limit,
      }),
  });

  const commissions = Array.isArray(commissionsData?.data) ? commissionsData.data : [];
  const pagination  = commissionsData?.pagination ?? { total: 0, totalPages: 1, page: 1, limit };

  const stats = useMemo(() => {
    const pending  = commissions.filter((c: Commission) => c.status === 'Pending').reduce((s: number, c: Commission) => s + (c.commissionAmount || 0), 0);
    const approved = commissions.filter((c: Commission) => c.status === 'Approved').reduce((s: number, c: Commission) => s + (c.commissionAmount || 0), 0);
    const paid     = commissions.filter((c: Commission) => c.status === 'Paid').reduce((s: number, c: Commission) => s + (c.commissionAmount || 0), 0);
    return { pending, approved, paid, total: pending + approved + paid };
  }, [commissions]);

  const approveMutation = useMutation({
    mutationFn: (id: string) => commissionAPI.updateStatus(id, 'approved'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.commissions.all });
      toast({ title: 'Allocation Verified', description: 'Commission structure has been authorized for payout.' });
      setApproveId(null);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed', variant: 'destructive' }),
  });

  const payMutation = useMutation({
    mutationFn: (id: string) => commissionAPI.updateStatus(id, 'paid'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.commissions.all });
      toast({ title: 'Transaction Settled', description: 'Subject has been credited with the authorized amount.' });
      setPayId(null);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed', variant: 'destructive' }),
  });

  if (isLoading) return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-8">
        <div className="relative">
          <Loader2 className="h-12 w-12 animate-spin text-accent" />
          <div className="absolute inset-0 bg-accent/20 blur-xl rounded-full" />
        </div>
        <p className="ui-label text-[10px] tracking-[0.4em] text-white/20 uppercase font-bold animate-pulse">Calculating Fiscal Allocations...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-8 px-6">
      <div className="luxury-card p-12 text-center max-w-lg bg-card/60 backdrop-blur-3xl border-none">
        <AlertCircle className="h-12 w-12 text-red-500/40 mx-auto mb-8" />
        <h3 className="font-serif text-3xl text-white mb-4">Fiscal Node Error</h3>
        <p className="ui-label text-[10px] text-white/20 uppercase tracking-widest leading-relaxed">
          The commission intelligence node is unreachable. Financial synchronization required.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background space-y-12 pb-32 max-w-[1600px] mx-auto px-8 md:px-12 relative overflow-hidden">
      {/* Atmosphere elements */}
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-accent/5 blur-[120px] pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-12">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            <span className="ui-label text-[9px] tracking-[0.3em] text-accent font-bold uppercase">Fiscal Oversight</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-serif text-white tracking-tighter leading-tight">
            Commission <span className="italic text-accent">Ledger</span>
          </h1>
          <p className="ui-label text-[10px] text-white/20 uppercase tracking-[0.4em] font-bold">
            {pagination.total} transaction allocations identified{isFetching ? ' · syncing' : ''}
          </p>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Authorized Total', value: `₹${(stats.total / 100000).toFixed(1)}L`, icon: TrendingUp },
          { label: 'Settled Payouts',  value: `₹${(stats.paid / 100000).toFixed(1)}L`, icon: Banknote },
          { label: 'Verified Pending', value: `₹${(stats.approved / 100000).toFixed(1)}L`, icon: ShieldCheck },
          { label: 'Active Pipeline',  value: `₹${(stats.pending / 100000).toFixed(1)}L`, icon: Clock },
        ].map(({ label, value, icon: Icon }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="luxury-card p-8 bg-card/40 backdrop-blur-3xl border-none group hover:translate-y-[-4px] transition-all duration-700"
          >
            <div className="flex items-start justify-between mb-6">
               <div className="p-3 rounded-[24px] bg-zinc-950 border border-white/5 text-accent shadow-2xl group-hover:scale-110 transition-transform duration-700">
                  <Icon size={18} strokeWidth={1.5} />
               </div>
               <div className="h-1 w-12 rounded-full bg-white/5 mt-4" />
            </div>
            <p className="ui-label text-[9px] text-white/20 tracking-[0.4em] uppercase font-bold mb-1">{label}</p>
            <p className="font-serif text-4xl text-white font-bold">{value}</p>
          </motion.div>
        ))}
      </div>

      {/* Filter Section */}
      <div className="flex flex-wrap gap-4">
        {STATUS_FILTERS.map(f => (
          <button
            key={f}
            onClick={() => { setStatusFilter(f); setPage(1); }}
            className={`px-8 h-12 rounded-full ui-label text-[10px] tracking-[0.2em] font-bold uppercase transition-all duration-500 border ${
              statusFilter === f 
                ? 'bg-accent text-background border-accent shadow-[0_10px_20px_rgba(197,160,89,0.3)]' 
                : 'bg-white/5 text-white/20 border-white/10 hover:bg-white/10 hover:text-white'
            }`}
          >
            {f === 'all' ? 'FULL LEDGER' : f}
          </button>
        ))}
      </div>

      {/* Ledger Table */}
      <div className="space-y-6">
        <AnimatePresence mode="popLayout">
          {commissions.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="luxury-card py-32 text-center border-none bg-card/40 backdrop-blur-3xl"
            >
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto border border-white/5 mb-8">
                <Banknote className="h-10 w-10 text-white/10" strokeWidth={1} />
              </div>
              <p className="ui-label text-[10px] text-white/20 uppercase tracking-[0.4em] font-bold">Ledger Vacuum Detected</p>
            </motion.div>
          ) : (
            commissions.map((c: Commission, i: number) => {
              const theme = STATUS_THEMES[c.status];
              return (
                <motion.div
                  key={c._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="luxury-card p-8 bg-card/40 backdrop-blur-3xl border-none group hover:translate-x-2 transition-all duration-700"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                    <div className="flex items-center gap-8">
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-serif text-white shadow-2xl border border-white/5 bg-zinc-950`}>
                        <Banknote size={24} className="text-accent/40" />
                      </div>
                      <div className="space-y-2">
                         <div className="flex items-center gap-3">
                            <h3 className="font-serif text-xl text-white tracking-tight">{c.agentId?.name || c.employeeId?.name || 'System Subject'}</h3>
                            <span className="w-1.5 h-1.5 rounded-full bg-white/10" />
                            <p className="ui-label text-[10px] text-white/20 uppercase tracking-widest font-bold">{c.dealId?.dealName || 'Project Asset'}</p>
                         </div>
                         <p className="ui-label text-[9px] text-white/10 uppercase tracking-[0.3em] font-bold">Allocated on {fmtDate(c.createdAt)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-12">
                      <div className="text-right space-y-1">
                        <p className="ui-label text-[9px] text-white/20 uppercase tracking-[0.3em] font-bold">Allocated Amount</p>
                        <div className="flex items-center justify-end gap-2 text-2xl font-serif text-white font-bold">
                          <span className="text-accent/40 text-sm italic">₹</span>
                          {c.commissionAmount?.toLocaleString('en-IN')}
                        </div>
                      </div>

                      <div className={`px-5 py-2 rounded-full ui-label text-[9px] font-bold tracking-widest uppercase backdrop-blur-xl border ${theme.bg} ${theme.accent} ${theme.border}`}>
                        {c.status}
                      </div>

                      <div className="flex items-center gap-3">
                        {c.status === 'Pending' && (
                          <button
                            onClick={() => setApproveId(c._id)}
                            className="w-12 h-12 rounded-[24px] bg-accent text-background flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-500 shadow-[0_10px_20px_rgba(197,160,89,0.3)]"
                          >
                            <ShieldCheck size={18} />
                          </button>
                        )}
                        {c.status === 'Approved' && (
                          <button
                            onClick={() => setPayId(c._id)}
                            className="px-6 h-12 rounded-[24px] bg-white text-zinc-950 ui-label text-[9px] font-bold tracking-widest uppercase hover:scale-105 active:scale-95 transition-all duration-500 shadow-xl"
                          >
                            Execute Payout
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center gap-4 pt-12">
          {Array.from({ length: pagination.totalPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`w-14 h-14 rounded-2xl ui-label text-[10px] font-bold transition-all duration-500 border ${
                page === i + 1 
                  ? 'bg-accent text-background border-accent shadow-[0_10px_20px_rgba(197,160,89,0.3)]' 
                  : 'bg-white/5 text-white/20 border-white/10 hover:bg-white/10 hover:text-white'
              }`}
            >
              {String(i + 1).padStart(2, '0')}
            </button>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!approveId}
        title="Authorize Allocation"
        message="Verifying this allocation will release the commission structure for final settlement protocol."
        confirmLabel="Verify Record"
        onConfirm={() => approveId && approveMutation.mutate(approveId)}
        onCancel={() => setApproveId(null)}
      />

      <ConfirmDialog
        open={!!payId}
        title="Execute Settlement"
        message="This action will finalize the transaction and mark the allocation as settled in the system ledger."
        confirmLabel="Commit Settlement"
        onConfirm={() => payId && payMutation.mutate(payId)}
        onCancel={() => setPayId(null)}
      />
    </div>
  );
}
