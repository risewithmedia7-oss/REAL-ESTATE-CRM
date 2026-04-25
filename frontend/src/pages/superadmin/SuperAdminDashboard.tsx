import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  CheckCircle2, XCircle, Building2, Clock, ShieldCheck, 
  AlertCircle, Loader2, Users, TrendingUp, Globe2
} from 'lucide-react';
import { motion } from 'framer-motion';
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
  approved: { label: 'Active', cls: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' },
  rejected: { label: 'Rejected', cls: 'bg-red-500/15 text-red-400 border border-red-500/30' },
  pending: { label: 'Pending', cls: 'bg-amber-500/15 text-amber-400 border border-amber-500/30' },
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
      toast({ title: '✅ Company Approved', description: 'The company is now active and can login.' });
    },
    onError: (err: any) => {
      toast({ title: 'Error', description: err.response?.data?.message || 'Failed to approve', variant: 'destructive' });
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: string) => superadminAPI.rejectCompany(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin', 'companies'] });
      toast({ title: 'Company Rejected', variant: 'destructive' });
    }
  });

  if (isLoading) return (
    <div className="flex h-64 items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-amber-500" />
    </div>
  );

  if (error) return (
    <div className="flex h-64 flex-col items-center justify-center gap-2">
      <AlertCircle className="h-6 w-6 text-red-400" />
      <p className="text-sm text-red-400">Failed to load companies</p>
    </div>
  );

  const pendingCount = companies?.filter((c: Company) => c.approvalStatus === 'pending').length || 0;
  const approvedCount = companies?.filter((c: Company) => c.approvalStatus === 'approved').length || 0;
  const totalCount = companies?.length || 0;

  const stats = [
    { label: 'Pending Review', value: pendingCount, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10 border-amber-500/20' },
    { label: 'Active Tenants', value: approvedCount, icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { label: 'Total Registered', value: totalCount, icon: Globe2, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
    { label: 'Platform Health', value: '100%', icon: ShieldCheck, color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' },
  ];

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-sans">Global Management</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {pendingCount > 0 
              ? <span className="text-amber-600 font-semibold">{pendingCount} company{pendingCount > 1 ? 's' : ''} awaiting review</span>
              : 'All companies have been processed'
            }
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-emerald-700 text-xs font-bold uppercase tracking-widest">All Systems Operational</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-card rounded-2xl border border-border p-5"
          >
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border mb-3 ${stat.bg}`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-foreground font-sans">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1 font-medium uppercase tracking-wider">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Companies Table */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <div className="px-6 py-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Users className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Registered Companies</h2>
              <p className="text-xs text-muted-foreground">{totalCount} total tenants</p>
            </div>
          </div>
          {pendingCount > 0 && (
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700 border border-amber-200">
              {pendingCount} needs action
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-muted/30 border-b border-border">
                <th className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Company</th>
                <th className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Contact</th>
                <th className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Status</th>
                <th className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Registered</th>
                <th className="px-6 py-3.5 text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {companies?.map((company: Company, i: number) => {
                const status = statusConfig[company.approvalStatus] || statusConfig.pending;
                return (
                  <motion.tr
                    key={company._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.04 }}
                    className="hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-primary/8 border border-border flex items-center justify-center text-primary flex-shrink-0">
                          <Building2 size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground">{company.name}</p>
                          <p className="text-[11px] text-muted-foreground">{company.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{company.phone}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${status.cls}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Clock size={12} />
                        {new Date(company.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {company.approvalStatus === 'pending' ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => approveMutation.mutate(company._id)}
                            disabled={approveMutation.isPending}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <CheckCircle2 size={13} /> Approve
                          </button>
                          <button
                            onClick={() => rejectMutation.mutate(company._id)}
                            disabled={rejectMutation.isPending}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <XCircle size={13} /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">—</span>
                      )}
                    </td>
                  </motion.tr>
                );
              })}
              {companies?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <Globe2 className="w-10 h-10 text-muted-foreground/20 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No companies registered yet</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
