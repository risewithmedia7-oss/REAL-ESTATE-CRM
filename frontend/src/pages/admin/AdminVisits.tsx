import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, Calendar, Clock, Loader2, MapPin, MessageSquare, Plus, Users } from 'lucide-react';
import { visitAPI } from '@/lib/api';
import { queryKeys } from '@/utils/queryConfig';
import { useCompanyId } from '@/hooks/useCompanyId';
import PageHeader from '@/components/PageHeader';
import SlideDrawer from '@/components/SlideDrawer';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/components/ui/use-toast';

interface Visit {
  _id: string;
  propertyId?: { title: string };
  contactId?: { firstName?: string; lastName?: string; name?: string };
  assignedEmployee?: { name: string };
  visitDate: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  notes?: string;
  feedback?: { notes?: string };
}

const STATUS_BADGE: Record<Visit['status'], string> = {
  Scheduled: 'badge-active',
  Completed: 'badge-success',
  Cancelled: 'badge-danger',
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
  const [form, setForm] = useState({ visitDate: '', status: 'Scheduled', notes: '' });
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0],
  );

  const createMutation = useMutation({
    mutationFn: () => visitAPI.create({ ...form, companyId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.visits.all(companyId) });
      toast({ title: 'Visit scheduled' });
      setDrawerOpen(false);
      setForm({ visitDate: '', status: 'Scheduled', notes: '' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed to schedule visit', variant: 'destructive' }),
  });

  const { data: visitsData, isLoading, error } = useQuery({
    queryKey: queryKeys.visits.all(companyId),
    queryFn: () => visitAPI.getAll({ companyId }),
  });

  const raw    = visitsData?.data;
  const visits: Visit[] = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : [];

  const visitsByDate = useMemo(() =>
    visits.reduce((acc: Record<string, Visit[]>, v: Visit) => {
      const date = new Date(v.visitDate).toISOString().split('T')[0];
      if (!acc[date]) acc[date] = [];
      acc[date].push(v);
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
  const sortedDates = Object.keys(visitsByDate).sort();

  if (isLoading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" style={{ color: 'hsl(var(--primary))' }} /></div>;
  if (error) return <div className="flex h-64 flex-col items-center justify-center gap-2"><AlertCircle className="h-6 w-6 text-red-500" /><p className="text-sm text-red-600">Failed to load site visits</p></div>;

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Site Visits"
        subtitle={`${visits.length} visits scheduled`}
        action={
          <button
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors"
            style={{ background: 'hsl(var(--primary))' }}
          >
            <Plus className="h-4 w-4" /> Schedule Visit
          </button>
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total',     value: stats.total,     cls: 'text-foreground' },
          { label: 'Scheduled', value: stats.scheduled, cls: 'text-blue-600' },
          { label: 'Completed', value: stats.completed, cls: 'text-emerald-600' },
          { label: 'Cancelled', value: stats.cancelled, cls: 'text-red-600' },
        ].map(({ label, value, cls }) => (
          <div key={label} className="card p-4">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
            <p className={`text-2xl font-bold ${cls}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Two-panel layout */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[240px_1fr]">
        {/* Date list */}
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-semibold text-foreground">Visit Dates</span>
          </div>
          {sortedDates.length === 0 ? (
            <p className="text-xs text-muted-foreground py-4 text-center">No visits yet</p>
          ) : (
            <div className="space-y-1.5 max-h-[420px] overflow-y-auto no-scrollbar">
              {sortedDates.map(date => (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`w-full text-left rounded-lg px-3 py-2.5 transition-all ${
                    selectedDate === date
                      ? 'text-white'
                      : 'text-foreground hover:bg-muted'
                  }`}
                  style={selectedDate === date ? { background: 'hsl(var(--primary))' } : {}}
                >
                  <p className="text-sm font-medium">{fmtDate(date)}</p>
                  <p className={`text-xs mt-0.5 ${selectedDate === date ? 'text-white/70' : 'text-muted-foreground'}`}>
                    {visitsByDate[date].length} visit{visitsByDate[date].length !== 1 ? 's' : ''}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Visit cards for selected date */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              {fmtDate(selectedDate)}
            </h3>
            <span className="badge badge-neutral text-xs">{todayVisits.length} visits</span>
          </div>

          {todayVisits.length === 0 ? (
            <div className="card crm-empty py-12">
              <MapPin className="crm-empty-icon" />
              <p className="text-sm text-muted-foreground">No visits for this date</p>
            </div>
          ) : (
            todayVisits.map((v: Visit) => {
              const contactName =
                v.contactId?.name ??
                [v.contactId?.firstName, v.contactId?.lastName].filter(Boolean).join(' ') ??
                'Unassigned';

              return (
                <div key={v._id} className="card-hover p-5 space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h4 className="text-sm font-semibold text-foreground">
                        {v.propertyId?.title ?? 'Untitled property'}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-0.5">{contactName}</p>
                    </div>
                    <span className={`badge flex-shrink-0 ${STATUS_BADGE[v.status]}`}>
                      {v.status}
                    </span>
                  </div>

                  {/* Meta row */}
                  <div className="flex flex-wrap gap-4 border-t border-border/50 pt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" /> {fmtTime(v.visitDate)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" /> {v.assignedEmployee?.name ?? 'Unassigned'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" /> On-site
                    </span>
                  </div>

                  {/* Notes */}
                  {(v.feedback?.notes ?? v.notes) && (
                    <div className="flex items-start gap-2 rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">
                      <MessageSquare className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
                      <p>{v.feedback?.notes ?? v.notes}</p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Create drawer */}
      <SlideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setForm({ visitDate: '', status: 'Scheduled', notes: '' }); }}
        title="Schedule Visit"
        subtitle="Add a new site visit"
      >
        <form
          onSubmit={e => { e.preventDefault(); createMutation.mutate(); }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Date & Time</label>
            <input
              type="datetime-local"
              className="input-field"
              value={form.visitDate}
              onChange={e => setForm(f => ({ ...f, visitDate: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Status</label>
            <select
              className="input-field"
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
            >
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Notes</label>
            <textarea
              className="input-field min-h-[80px]"
              placeholder="Additional information..."
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => { setDrawerOpen(false); setForm({ visitDate: '', status: 'Scheduled', notes: '' }); }}
              className="flex-1 btn-outline rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >Cancel</button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-60"
              style={{ background: 'hsl(var(--primary))' }}
            >
              {createMutation.isPending ? 'Scheduling...' : 'Schedule Visit'}
            </button>
          </div>
        </form>
      </SlideDrawer>
    </div>
  );
}
