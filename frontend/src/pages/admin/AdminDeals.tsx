import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, IndianRupee, Loader2, Plus, Trash2 } from 'lucide-react';
import { dealAPI } from '@/lib/api';
import { queryKeys } from '@/utils/queryConfig';
import { useToast } from '@/components/ui/use-toast';
import { useCompanyId } from '@/hooks/useCompanyId';
import PageHeader from '@/components/PageHeader';
import ConfirmDialog from '@/components/ConfirmDialog';
import SlideDrawer from '@/components/SlideDrawer';

interface Deal {
  _id: string;
  dealName: string;
  dealValue: number;
  dealStage: string;
  leadId?: { leadName: string };
  propertyId?: { title: string };
  outcome: string;
  expectedClosingDate?: string;
  assignedTo?: { name: string };
  createdAt: string;
}

const STAGES = ['New', 'Contacted', 'Site Visit Scheduled', 'Site Visit Completed', 'Negotiation', 'Closed'];

const STAGE_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  New:                      { bg: '#EBF4FF', text: '#1D4ED8', dot: '#3B82F6' },
  Contacted:                { bg: '#F5F3FF', text: '#7C3AED', dot: '#8B5CF6' },
  'Site Visit Scheduled':   { bg: '#FFFBEB', text: '#92400E', dot: '#F59E0B' },
  'Site Visit Completed':   { bg: '#FFF7ED', text: '#9A3412', dot: '#F97316' },
  Negotiation:              { bg: '#FDF2F8', text: '#86198F', dot: '#D946EF' },
  Closed:                   { bg: '#F0FDF4', text: '#166534', dot: '#22C55E' },
};

const OUTCOME_BADGE: Record<string, string> = {
  Pending: 'badge-neutral',
  Won:     'badge-success',
  Lost:    'badge-danger',
};

export default function AdminDeals() {
  const [search, setSearch]         = useState('');
  const [deleteId, setDeleteId]     = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm]             = useState({ dealName: '', dealValue: '', dealStage: 'New', outcome: 'Pending' });

  const queryClient = useQueryClient();
  const { toast }   = useToast();
  const companyId   = useCompanyId();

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
    const closedDeals = deals.filter((d: Deal) => d.dealStage === 'Closed').length;
    return { totalValue, activeDeals, closedDeals, total: deals.length };
  }, [deals]);

  const createMutation = useMutation({
    mutationFn: () => dealAPI.create({ ...form, dealValue: Number(form.dealValue), companyId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.deals.all });
      toast({ title: 'Deal created' });
      setDrawerOpen(false);
      setForm({ dealName: '', dealValue: '', dealStage: 'New', outcome: 'Pending' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed to create deal', variant: 'destructive' }),
  });

  const updateStageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: string }) => dealAPI.updateStage(id, stage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.deals.all });
      toast({ title: 'Stage updated' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => dealAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.deals.all });
      toast({ title: 'Deal deleted' });
      setDeleteId(null);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed', variant: 'destructive' }),
  });

  if (isLoading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" style={{ color: 'hsl(var(--primary))' }} /></div>;
  if (error) return <div className="flex h-64 flex-col items-center justify-center gap-2"><AlertCircle className="h-6 w-6 text-red-500" /><p className="text-sm text-red-600">Failed to load deals</p></div>;

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Deals Pipeline"
        subtitle={`${deals.length} deals across ${STAGES.length} stages`}
        action={
          <button
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors"
            style={{ background: 'hsl(var(--primary))' }}
          >
            <Plus className="h-4 w-4" /> New Deal
          </button>
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Deals',   value: stats.total,                                              cls: 'text-foreground' },
          { label: 'Active',        value: stats.activeDeals,                                        cls: 'text-blue-600' },
          { label: 'Closed',        value: stats.closedDeals,                                        cls: 'text-emerald-600' },
          { label: 'Pipeline Value',value: `₹${(stats.totalValue / 100000).toFixed(1)}L`,            cls: 'text-foreground', style: { color: 'hsl(var(--primary))' } },
        ].map(({ label, value, cls, style }) => (
          <div key={label} className="card p-4">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
            <p className={`text-2xl font-bold ${cls}`} style={style}>{value}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <input
          type="text"
          placeholder="Search deals…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field"
        />
      </div>

      {/* Kanban board */}
      <div className="overflow-x-auto pb-4 -mx-1 px-1">
        <div className="flex gap-4 min-w-max">
          {STAGES.map(stage => {
            const cols   = groupedDeals[stage] ?? [];
            const colors = STAGE_COLORS[stage] ?? { bg: '#F9FAFB', text: '#374151', dot: '#6B7280' };
            return (
              <div key={stage} className="w-72 flex-shrink-0">
                {/* Stage header */}
                <div className="flex items-center gap-2 mb-3 px-1">
                  <span className="h-2 w-2 rounded-full" style={{ background: colors.dot }} />
                  <span className="text-xs font-semibold text-foreground flex-1">{stage}</span>
                  <span className="text-xs text-muted-foreground font-medium">{cols.length}</span>
                </div>

                {/* Cards */}
                <div className="space-y-3 min-h-[200px]">
                  {cols.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-border py-8 text-center">
                      <p className="text-xs text-muted-foreground/60">Empty</p>
                    </div>
                  ) : (
                    cols.map((deal: Deal) => (
                      <div key={deal._id} className="card-hover p-4 space-y-3">
                        {/* Deal name + outcome */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">{deal.dealName}</p>
                            {deal.leadId && (
                              <p className="text-xs text-muted-foreground truncate mt-0.5">{deal.leadId.leadName}</p>
                            )}
                          </div>
                          <span className={`badge flex-shrink-0 ${OUTCOME_BADGE[deal.outcome] ?? 'badge-neutral'}`}>
                            {deal.outcome}
                          </span>
                        </div>

                        {/* Property */}
                        {deal.propertyId && (
                          <p className="text-xs text-muted-foreground truncate">{deal.propertyId.title}</p>
                        )}

                        {/* Value */}
                        <div className="flex items-center gap-1 text-sm font-bold" style={{ color: 'hsl(var(--primary))' }}>
                          <IndianRupee className="h-3.5 w-3.5" />
                          {(deal.dealValue || 0).toLocaleString('en-IN')}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 pt-1">
                          {stage !== 'Closed' && (
                            <button
                              onClick={() => {
                                const idx = STAGES.indexOf(stage);
                                if (idx < STAGES.length - 1) {
                                  updateStageMutation.mutate({ id: deal._id, stage: STAGES[idx + 1] });
                                }
                              }}
                              disabled={updateStageMutation.isPending}
                              className="flex-1 rounded-md py-1 text-xs font-medium transition-colors disabled:opacity-40"
                              style={{ background: colors.bg, color: colors.text }}
                            >
                              Advance →
                            </button>
                          )}
                          <button
                            onClick={() => setDeleteId(deal._id)}
                            className="p-1 rounded-md text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete deal?"
        message="This will permanently remove the deal from the pipeline."
        confirmLabel="Delete"
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />

      {/* Create drawer */}
      <SlideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setForm({ dealName: '', dealValue: '', dealStage: 'New', outcome: 'Pending' }); }}
        title="New Deal"
        subtitle="Add a new deal to your pipeline"
      >
        <form
          onSubmit={e => { e.preventDefault(); createMutation.mutate(); }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Deal Name</label>
            <input
              className="input-field"
              placeholder="e.g. Luxury Villa Sale"
              value={form.dealName}
              onChange={e => setForm(f => ({ ...f, dealName: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Deal Value (₹)</label>
            <input
              className="input-field"
              type="number"
              placeholder="e.g. 5000000"
              value={form.dealValue}
              onChange={e => setForm(f => ({ ...f, dealValue: e.target.value }))}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Stage</label>
              <select
                className="input-field"
                value={form.dealStage}
                onChange={e => setForm(f => ({ ...f, dealStage: e.target.value }))}
              >
                {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Outcome</label>
              <select
                className="input-field"
                value={form.outcome}
                onChange={e => setForm(f => ({ ...f, outcome: e.target.value }))}
              >
                <option value="Pending">Pending</option>
                <option value="Won">Won</option>
                <option value="Lost">Lost</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => { setDrawerOpen(false); setForm({ dealName: '', dealValue: '', dealStage: 'New', outcome: 'Pending' }); }}
              className="flex-1 btn-outline rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >Cancel</button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-60"
              style={{ background: 'hsl(var(--primary))' }}
            >
              {createMutation.isPending ? 'Creating...' : 'Create Deal'}
            </button>
          </div>
        </form>
      </SlideDrawer>
    </div>
  );
}
