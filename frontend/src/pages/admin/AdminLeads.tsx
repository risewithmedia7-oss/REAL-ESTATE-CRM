import { useCallback, useMemo, useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle, CheckCircle, Flame, Loader2, Plus, Search, Trash2,
} from 'lucide-react';
import { leadAPI, employeeAPI, propertyAPI } from '@/lib/api';
import { queryKeys } from '@/utils/queryConfig';
import { useToast } from '@/components/ui/use-toast';
import { useCompanyId } from '@/hooks/useCompanyId';
import PageHeader from '@/components/PageHeader';
import ConfirmDialog from '@/components/ConfirmDialog';
import SlideDrawer from '@/components/SlideDrawer';

interface Lead {
  _id: string;
  leadName: string;
  leadEmail: string;
  leadPhone: string;
  leadStage: string;
  priority: string;
  assignedTo?: { name: string; _id: string };
  propertyId?: { title: string };
  outcome: string;
  createdAt: string;
}

const STAGE_BADGE: Record<string, string> = {
  'Initial Interest':      'badge-active',
  Contacted:               'badge-primary',
  'Site Visit Scheduled':  'badge-pending',
  'Site Visit Completed':  'badge-gold',
  Negotiation:             'badge-pending',
  'Deal Created':          'badge-success',
  Closed:                  'badge-neutral',
};

const PRIORITY_BADGE: Record<string, string> = {
  Hot:  'badge-danger',
  Warm: 'badge-pending',
  Cold: 'badge-active',
};

const OUTCOME_BADGE: Record<string, string> = {
  Pending:   'badge-neutral',
  Won:       'badge-success',
  Lost:      'badge-danger',
  Abandoned: 'badge-pending',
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
  const limit = 20;

  const queryClient = useQueryClient();
  const { toast }   = useToast();
  const companyId   = useCompanyId();
  const navigate    = useNavigate();

  const { data: empsData } = useQuery({
    queryKey: ['employees', 'all'],
    queryFn: async () => {
      const res = await employeeAPI.getAll();
      return Array.isArray(res.data) ? res.data : [];
    },
  });
  const employeeList = empsData || [];

  const { data: propsData } = useQuery({
    queryKey: ['properties', 'all'],
    queryFn: async () => {
      const res = await propertyAPI.getAll({ limit: 100 });
      return Array.isArray(res.data) ? res.data : [];
    },
  });
  const propertyList = propsData || [];

  /* ── Queries ──────────────────────────────────── */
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

  const leads      = Array.isArray(leadsData?.data) ? leadsData.data : [];
  const pagination = leadsData?.pagination ?? { total: 0, totalPages: 1, page: 1, limit };

  useEffect(() => {
    const stage = searchParams.get('stage');
    const priority = searchParams.get('priority');
    if (stage) setStageFilter(stage);
    if (priority) setPriorityFilter(priority);
  }, [searchParams]);

  const stats = useMemo(() => ({
    hot:     leads.filter((l: Lead) => l.priority === 'Hot').length,
    pending: leads.filter((l: Lead) => l.outcome  === 'Pending').length,
    won:     leads.filter((l: Lead) => l.outcome  === 'Won').length,
    total:   pagination.total,
  }), [leads, pagination.total]);

  /* ── Mutations ────────────────────────────────── */
  const createMutation = useMutation({
    mutationFn: () => leadAPI.create({ ...form, companyId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
      toast({ title: 'Lead created' });
      setDrawerOpen(false);
      setForm(emptyForm);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed to create lead', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => leadAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
      toast({ title: 'Lead deleted' });
      setDeleteId(null);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed to delete lead', variant: 'destructive' }),
  });

  const updateStageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: string }) => leadAPI.updateStage(id, stage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
      toast({ title: 'Stage updated' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed to update stage', variant: 'destructive' }),
  });

  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => { setSearch(e.target.value); setPage(1); }, []);

  /* ── States ───────────────────────────────────── */
  if (isLoading) return (
    <div className="flex h-64 items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin" style={{ color: 'hsl(var(--primary))' }} />
    </div>
  );

  if (error) return (
    <div className="flex h-64 flex-col items-center justify-center gap-2">
      <AlertCircle className="h-6 w-6 text-red-500" />
      <p className="text-sm text-red-600">Failed to load leads</p>
    </div>
  );

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Leads"
        subtitle={`${pagination.total} leads in your pipeline${isFetching ? ' · refreshing' : ''}`}
        action={
          <button
            onClick={() => setDrawerOpen(true)}
            className="btn-primary btn inline-flex items-center gap-2 px-4 py-2.5 text-sm rounded-lg text-white font-medium"
            style={{ background: 'hsl(var(--primary))' }}
          >
            <Plus className="h-4 w-4" /> New Lead
          </button>
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total',   value: stats.total,   cls: 'text-foreground' },
          { label: 'Hot',     value: stats.hot,     cls: 'text-red-600' },
          { label: 'Pending', value: stats.pending, cls: 'text-amber-600' },
          { label: 'Won',     value: stats.won,     cls: 'text-emerald-600' },
        ].map(({ label, value, cls }) => (
          <div key={label} className="card p-4">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
            <p className={`text-2xl font-bold ${cls}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="crm-filter-bar">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, email, or phone…"
            value={search}
            onChange={handleSearch}
            className="input-field pl-9"
          />
        </div>
        <select
          value={stageFilter}
          onChange={e => { setStageFilter(e.target.value); setPage(1); }}
          className="crm-filter-select min-w-[150px]"
        >
          <option value="all">All Stages</option>
          {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          value={priorityFilter}
          onChange={e => { setPriorityFilter(e.target.value); setPage(1); }}
          className="crm-filter-select min-w-[140px]"
        >
          <option value="all">All Priorities</option>
          <option value="Hot">Hot</option>
          <option value="Warm">Warm</option>
          <option value="Cold">Cold</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="crm-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Stage</th>
                <th>Priority</th>
                <th>Outcome</th>
                <th>Assigned</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="crm-empty py-12">
                      <p className="text-sm text-muted-foreground">No leads found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                leads.map((lead: Lead) => (
                  <tr key={lead._id} className="cursor-pointer" onClick={() => navigate(`/admin/leads/${lead._id}`)}>
                    <td>
                      <div className="font-medium text-foreground hover:text-primary transition-colors">{lead.leadName}</div>
                      {lead.propertyId?.title && (
                        <div className="text-xs text-muted-foreground mt-0.5 truncate max-w-[180px]">
                          {lead.propertyId.title}
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="text-sm text-muted-foreground">{lead.leadEmail}</div>
                      <div className="text-xs text-muted-foreground">{lead.leadPhone}</div>
                    </td>
                    <td>
                      <span className={`badge ${STAGE_BADGE[lead.leadStage] ?? 'badge-neutral'}`}>
                        {lead.leadStage}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${PRIORITY_BADGE[lead.priority] ?? 'badge-neutral'}`}>
                        {lead.priority === 'Hot' && <Flame className="h-3 w-3 mr-1" />}
                        {lead.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${OUTCOME_BADGE[lead.outcome] ?? 'badge-neutral'}`}>
                        {lead.outcome}
                      </span>
                    </td>
                    <td className="text-sm text-muted-foreground">
                      {lead.assignedTo?.name ?? <span className="text-muted-foreground/50">—</span>}
                    </td>
                    <td>
                      <div className="flex items-center gap-1 justify-end">
                        {lead.leadStage !== 'Closed' && (
                          <button
                            onClick={() => {
                              const idx = STAGES.indexOf(lead.leadStage);
                              if (idx < STAGES.length - 1) {
                                updateStageMutation.mutate({ id: lead._id, stage: STAGES[idx + 1] });
                              }
                            }}
                            disabled={updateStageMutation.isPending}
                            className="p-1.5 rounded-md text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors disabled:opacity-40"
                            title="Advance stage"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => setDeleteId(lead._id)}
                          className="p-1.5 rounded-md text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-colors"
                          title="Delete lead"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="crm-pagination border-t border-border px-5 py-3">
            <span className="crm-pagination-info">
              Page {pagination.page} of {pagination.totalPages} · {pagination.total} leads
            </span>
            <div className="flex gap-2">
              <button
                className="crm-pagination-btn"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1 || isFetching}
              >← Prev</button>
              <button
                className="crm-pagination-btn"
                onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                disabled={page === pagination.totalPages || isFetching}
              >Next →</button>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteId}
        title="Delete lead?"
        message="This action is permanent and cannot be undone."
        confirmLabel="Delete"
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />

      {/* Create drawer */}
      <SlideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setForm(emptyForm); }}
        title="New Lead"
        subtitle="Add a new lead to your pipeline"
      >
        <form
          onSubmit={e => { e.preventDefault(); createMutation.mutate(); }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Property of Interest *</label>
            <select
              className="input-field"
              value={(form as any).propertyId || ''}
              onChange={e => setForm(f => ({ ...f, propertyId: e.target.value }))}
              required
            >
              <option value="">Select a property</option>
              {propertyList.map((p: any) => (
                <option key={p._id} value={p._id}>{p.title} - ${p.price}</option>
              ))}
            </select>
          </div>

          {[
            { label: 'Full Name', key: 'leadName', placeholder: 'e.g. Ravi Kumar', required: true },
            { label: 'Email', key: 'leadEmail', placeholder: 'ravi@example.com', required: true },
            { label: 'Phone', key: 'leadPhone', placeholder: '+91 98765 43210', required: true },
          ].map(({ label, key, placeholder, required }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-foreground mb-1.5">{label}</label>
              <input
                className="input-field"
                placeholder={placeholder}
                value={form[key as keyof typeof form]}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                required={required}
              />
            </div>
          ))}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Stage</label>
              <select
                className="input-field"
                value={form.leadStage}
                onChange={e => setForm(f => ({ ...f, leadStage: e.target.value }))}
              >
                {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Assigned To</label>
              <select
                className="input-field"
                value={form.assignedTo}
                onChange={e => setForm(f => ({ ...f, assignedTo: e.target.value }))}
              >
                <option value="">Unassigned</option>
                {employeeList.map((emp: any) => (
                  <option key={emp._id} value={emp._id}>{emp.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Priority</label>
              <select
                className="input-field"
                value={form.priority}
                onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
              >
                <option value="Hot">Hot</option>
                <option value="Warm">Warm</option>
                <option value="Cold">Cold</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => { setDrawerOpen(false); setForm(emptyForm); }}
              className="flex-1 btn-outline rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >Cancel</button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-60"
              style={{ background: 'hsl(var(--primary))' }}
            >
              {createMutation.isPending ? 'Creating…' : 'Create Lead'}
            </button>
          </div>
        </form>
      </SlideDrawer>
    </div>
  );
}
