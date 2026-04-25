import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle, Banknote, CheckCircle, Clock, Loader2, TrendingUp,
} from 'lucide-react';
import { commissionAPI } from '@/lib/api';
import { queryKeys } from '@/utils/queryConfig';
import { useToast } from '@/components/ui/use-toast';
import { useCompanyId } from '@/hooks/useCompanyId';
import PageHeader from '@/components/PageHeader';
import ConfirmDialog from '@/components/ConfirmDialog';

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

const STATUS_BADGE: Record<Commission['status'], string> = {
  Pending:  'badge-pending',
  Approved: 'badge-active',
  Paid:     'badge-success',
  Disputed: 'badge-danger',
};

const STATUS_FILTERS = ['all', 'Pending', 'Approved', 'Paid', 'Disputed'];

const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export default function AdminCommissions() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage]                 = useState(1);
  const [approveId, setApproveId]       = useState<string | null>(null);
  const [payId, setPayId]               = useState<string | null>(null);
  const limit = 20;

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
      toast({ title: 'Commission approved' });
      setApproveId(null);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed', variant: 'destructive' }),
  });

  const payMutation = useMutation({
    mutationFn: (id: string) => commissionAPI.updateStatus(id, 'paid'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.commissions.all });
      toast({ title: 'Commission marked as paid' });
      setPayId(null);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed', variant: 'destructive' }),
  });

  if (isLoading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" style={{ color: 'hsl(var(--primary))' }} /></div>;
  if (error) return <div className="flex h-64 flex-col items-center justify-center gap-2"><AlertCircle className="h-6 w-6 text-red-500" /><p className="text-sm text-red-600">Failed to load commissions</p></div>;

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Commissions"
        subtitle={`${pagination.total} commission records${isFetching ? ' · refreshing' : ''}`}
      />

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Tracked', value: `₹${(stats.total / 100000).toFixed(1)}L`,   icon: TrendingUp, cls: 'text-foreground' },
          { label: 'Pending',       value: `₹${(stats.pending / 100000).toFixed(1)}L`,  icon: Clock,      cls: 'text-amber-600' },
          { label: 'Approved',      value: `₹${(stats.approved / 100000).toFixed(1)}L`, icon: CheckCircle,cls: 'text-blue-600' },
          { label: 'Paid Out',      value: `₹${(stats.paid / 100000).toFixed(1)}L`,     icon: Banknote,   cls: 'text-emerald-600' },
        ].map(({ label, value, icon: Icon, cls }) => (
          <div key={label} className="kpi-card">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
              <p className={`text-xl font-bold ${cls}`}>{value}</p>
            </div>
            <div className="kpi-card-icon">
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map(status => (
          <button
            key={status}
            onClick={() => { setStatusFilter(status); setPage(1); }}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all border ${
              statusFilter === status
                ? 'text-white border-transparent'
                : 'border-border text-foreground hover:bg-muted'
            }`}
            style={statusFilter === status ? { background: 'hsl(var(--primary))' } : {}}
          >
            {status === 'all' ? 'All' : status}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {commissions.length === 0 ? (
          <div className="crm-empty py-14">
            <Banknote className="crm-empty-icon" />
            <p className="text-sm text-muted-foreground">No commissions found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Agent</th>
                  <th>Deal</th>
                  <th>Deal Value</th>
                  <th>Rate</th>
                  <th>Commission</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {commissions.map((c: Commission) => (
                  <tr key={c._id}>
                    <td className="font-medium text-foreground">
                      {c.employeeId?.name ?? c.agentId?.name ?? 'Unassigned'}
                    </td>
                    <td className="text-muted-foreground">{c.dealId?.dealName ?? '—'}</td>
                    <td className="font-medium text-foreground">₹{(c.dealValue || 0).toLocaleString('en-IN')}</td>
                    <td className="text-muted-foreground">{c.commissionRate ?? c.commissionPercentage ?? 0}%</td>
                    <td className="font-semibold" style={{ color: 'hsl(var(--primary))' }}>
                      ₹{(c.commissionAmount || 0).toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[c.status]}`}>{c.status}</span>
                    </td>
                    <td className="text-sm text-muted-foreground">{fmtDate(c.createdAt)}</td>
                    <td>
                      <div className="flex items-center gap-1 justify-end">
                        {c.status === 'Pending' && (
                          <button
                            onClick={() => setApproveId(c._id)}
                            className="rounded-md px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
                          >
                            Approve
                          </button>
                        )}
                        {c.status === 'Approved' && (
                          <button
                            onClick={() => setPayId(c._id)}
                            className="rounded-md px-2.5 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors"
                          >
                            Mark Paid
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="crm-pagination border-t border-border px-5 py-3">
            <span className="crm-pagination-info">Page {pagination.page} of {pagination.totalPages} · {pagination.total} records</span>
            <div className="flex gap-2">
              <button className="crm-pagination-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1 || isFetching}>← Prev</button>
              <button className="crm-pagination-btn" onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))} disabled={page === pagination.totalPages || isFetching}>Next →</button>
            </div>
          </div>
        )}
      </div>

      {/* Approve confirm */}
      <ConfirmDialog
        open={!!approveId}
        title="Approve commission?"
        message="This will mark the commission as approved and notify the agent."
        confirmLabel="Approve"
        variant="default"
        onConfirm={() => approveId && approveMutation.mutate(approveId)}
        onCancel={() => setApproveId(null)}
      />

      {/* Pay confirm */}
      <ConfirmDialog
        open={!!payId}
        title="Mark as paid?"
        message="This will record the commission as fully paid out."
        confirmLabel="Mark Paid"
        variant="default"
        onConfirm={() => payId && payMutation.mutate(payId)}
        onCancel={() => setPayId(null)}
      />
    </div>
  );
}
