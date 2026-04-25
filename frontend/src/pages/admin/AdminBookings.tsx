import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Mail, Phone, PhoneCall, Plus, Search, X, Calendar, Clock, User, AlertCircle, Building2, Eye, Loader2,
} from 'lucide-react';
import { bookingAPI, propertyAPI } from '@/lib/api';
import { queryKeys } from '@/utils/queryConfig';
import { useToast } from '@/components/ui/use-toast';
import { useCompanyId } from '@/hooks/useCompanyId';
import PageHeader from '@/components/PageHeader';
import SlideDrawer from '@/components/SlideDrawer';

interface Booking {
  _id: string;
  propertyId?: { title?: string };
  propertyTitle?: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  date?: string;
  timeSlot?: string;
  notes?: string;
  calledAt?: string;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt: string;
}

const STATUS_BADGE: Record<Booking['status'], string> = {
  Pending:   'badge-active',
  Confirmed: 'badge-pending',
  Completed: 'badge-success',
  Cancelled: 'badge-danger',
};

const fmtDate = (d?: string) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function AdminBookings() {
  const [search, setSearch]               = useState('');
  const [statusFilter, setStatusFilter]   = useState('all');
  const [page, setPage]                   = useState(1);
  const [selected, setSelected]           = useState<Booking | null>(null);
  const [drawerOpen, setDrawerOpen]       = useState(false);
  const [form, setForm]                   = useState({
    propertyId: '', userName: '', userEmail: '', userPhone: '', date: '', timeSlot: '10:00 AM', notes: ''
  });
  const limit = 20;

  const queryClient = useQueryClient();
  const { toast }   = useToast();
  const companyId   = useCompanyId();

  const { data: bookingsData, isLoading, error, isFetching } = useQuery({
    queryKey: queryKeys.bookings.list({ search, status: statusFilter, page, limit, companyId }),
    queryFn: () =>
      bookingAPI.getAll({
        companyId,
        search:  search || undefined,
        status:  statusFilter === 'all' ? undefined : statusFilter,
        page,
        limit,
      }),
  });

  const raw        = bookingsData?.data;
  const bookings   = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : [];
  const pagination = raw?.pagination ?? { total: 0, totalPages: 1, page: 1, limit };

  const { data: propsData } = useQuery({
    queryKey: ['properties', 'all'],
    queryFn: async () => {
      const res = await propertyAPI.getAll({ limit: 100 });
      return Array.isArray(res.data) ? res.data : [];
    },
  });
  const propertyList = propsData || [];

  const stats = useMemo(() => ({
    total:     pagination.total,
    pending:   bookings.filter((b: Booking) => b.status === 'Pending').length,
    confirmed: bookings.filter((b: Booking) => b.status === 'Confirmed').length,
    completed: bookings.filter((b: Booking) => b.status === 'Completed').length,
  }), [bookings, pagination.total]);

  const createMutation = useMutation({
    mutationFn: (data: any) => bookingAPI.create({ ...data, companyId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      toast({ title: 'Booking created' });
      setDrawerOpen(false);
      setForm({ propertyId: '', userName: '', userEmail: '', userPhone: '', date: '', timeSlot: '10:00 AM', notes: '' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed to create booking', variant: 'destructive' }),
  });

  const markCalledMutation = useMutation({
    mutationFn: (id: string) => bookingAPI.markAsCalled(id, 'Called from admin bookings'),
    onSuccess: res => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      if (res?.data?._id) setSelected(res.data);
      toast({ title: 'Call logged', description: 'Booking marked as called.' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed', variant: 'destructive' }),
  });

  const handleEmail = (b: Booking) => {
    if (!b.userEmail) { toast({ title: 'No email available', variant: 'destructive' }); return; }
    const sub  = encodeURIComponent(`Regarding your booking for ${b.propertyId?.title ?? b.propertyTitle ?? 'the property'}`);
    const body = encodeURIComponent(`Hi ${b.userName ?? 'there'},\n\nThis is regarding your booking on ${fmtDate(b.date ?? b.createdAt)}.\n\nThanks.`);
    window.location.href = `mailto:${b.userEmail}?subject=${sub}&body=${body}`;
  };

  if (isLoading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" style={{ color: 'hsl(var(--primary))' }} /></div>;
  if (error) return <div className="flex h-64 flex-col items-center justify-center gap-2"><AlertCircle className="h-6 w-6 text-red-500" /><p className="text-sm text-red-600">Failed to load bookings</p></div>;

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Bookings"
        subtitle={`${pagination.total} property enquiries${isFetching ? ' · refreshing' : ''}`}
        action={
          <button
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors"
            style={{ background: 'hsl(var(--primary))' }}
          >
            <Plus className="h-4 w-4" /> New Booking
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total',     value: stats.total,     cls: 'text-foreground' },
          { label: 'Pending',   value: stats.pending,   cls: 'text-blue-600' },
          { label: 'Confirmed', value: stats.confirmed, cls: 'text-amber-600' },
          { label: 'Completed', value: stats.completed, cls: 'text-emerald-600' },
        ].map(({ label, value, cls }) => (
          <div key={label} className="card p-4">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
            <p className={`text-2xl font-bold ${cls}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="crm-filter-bar">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by property, client, email…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="input-field pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          className="crm-filter-select min-w-[150px]"
        >
          <option value="all">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        {bookings.length === 0 ? (
          <div className="crm-empty py-14">
            <Building2 className="crm-empty-icon" />
            <p className="text-sm text-muted-foreground">No bookings found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Client</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b: Booking) => (
                  <tr key={b._id}>
                    <td className="font-medium text-foreground">
                      {b.propertyId?.title ?? b.propertyTitle ?? 'N/A'}
                    </td>
                    <td>{b.userName ?? 'N/A'}</td>
                    <td>
                      <div className="space-y-0.5 text-muted-foreground text-xs">
                        {b.userEmail && <div className="flex items-center gap-1"><Mail className="h-3 w-3" /> {b.userEmail}</div>}
                        {b.userPhone && <div className="flex items-center gap-1"><Phone className="h-3 w-3" /> {b.userPhone}</div>}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[b.status]}`}>{b.status}</span>
                    </td>
                    <td className="text-muted-foreground text-sm">{fmtDate(b.date ?? b.createdAt)}</td>
                    <td>
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          onClick={() => setSelected(b)}
                          className="p-1.5 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {b.userPhone && (
                          <a href={`tel:${b.userPhone}`}>
                            <button
                              type="button"
                              onClick={() => markCalledMutation.mutate(b._id)}
                              disabled={markCalledMutation.isPending}
                              className="p-1.5 rounded-md text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors disabled:opacity-40"
                              title="Call client"
                            >
                              <PhoneCall className="h-4 w-4" />
                            </button>
                          </a>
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
            <span className="crm-pagination-info">
              Page {pagination.page} of {pagination.totalPages} · {pagination.total} bookings
            </span>
            <div className="flex gap-2">
              <button className="crm-pagination-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1 || isFetching}>← Prev</button>
              <button className="crm-pagination-btn" onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))} disabled={page === pagination.totalPages || isFetching}>Next →</button>
            </div>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-xl bg-card border border-border shadow-xl">
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div>
                <h2 className="text-lg font-semibold text-foreground">Booking Details</h2>
                <p className="text-sm text-muted-foreground mt-0.5">Review and contact this client.</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-2 gap-4">
              {[
                { label: 'Property',    value: selected.propertyId?.title ?? selected.propertyTitle ?? 'N/A' },
                { label: 'Status',      value: selected.status },
                { label: 'Client',      value: selected.userName ?? 'N/A' },
                { label: 'Phone',       value: selected.userPhone ?? 'N/A' },
                { label: 'Email',       value: selected.userEmail ?? 'N/A', wide: true },
                { label: 'Appointment', value: `${fmtDate(selected.date ?? selected.createdAt)}${selected.timeSlot ? ` at ${selected.timeSlot}` : ''}` },
              ].map(({ label, value, wide }) => (
                <div key={label} className={`${wide ? 'col-span-2' : ''} rounded-lg bg-muted/40 px-4 py-3 border border-border/50`}>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">{label}</p>
                  <p className="text-sm font-medium text-foreground break-words">{value}</p>
                </div>
              ))}
            </div>

            <div className="px-6 pb-5 flex flex-wrap gap-3">
              {selected.userPhone && (
                <a href={`tel:${selected.userPhone}`}>
                  <button
                    type="button"
                    onClick={() => markCalledMutation.mutate(selected._id)}
                    disabled={markCalledMutation.isPending}
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-60"
                    style={{ background: 'hsl(var(--primary))' }}
                  >
                    <PhoneCall className="h-4 w-4" />
                    {markCalledMutation.isPending ? 'Calling…' : 'Call Client'}
                  </button>
                </a>
              )}
              {selected.userEmail && (
                <button
                  type="button"
                  onClick={() => handleEmail(selected)}
                  className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
                >
                  <Mail className="h-4 w-4" /> Email Client
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <SlideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setForm({ propertyId: '', userName: '', userEmail: '', userPhone: '', date: '', timeSlot: '10:00 AM', notes: '' }); }}
        title="New Booking"
        subtitle="Schedule a manual property visit"
      >
        <form
          onSubmit={e => { e.preventDefault(); createMutation.mutate(form); }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Property *</label>
            <select
              className="input-field"
              value={form.propertyId}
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
            { label: 'Client Name', key: 'userName', icon: User, placeholder: 'e.g. John Doe', required: true },
            { label: 'Email', key: 'userEmail', icon: Mail, placeholder: 'john@example.com', required: true },
            { label: 'Phone', key: 'userPhone', icon: Phone, placeholder: '+91 98765 43210', required: true },
          ].map(({ label, key, icon: Icon, placeholder, required }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-foreground mb-1.5">{label}</label>
              <div className="relative">
                <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  className="input-field pl-10"
                  placeholder={placeholder}
                  value={(form as any)[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  required={required}
                />
              </div>
            </div>
          ))}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="date"
                  className="input-field pl-10"
                  value={form.date}
                  onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Time Slot</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <select
                  className="input-field pl-10"
                  value={form.timeSlot}
                  onChange={e => setForm(f => ({ ...f, timeSlot: e.target.value }))}
                >
                  {['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Notes (Optional)</label>
            <textarea
              className="input-field min-h-[100px] resize-none"
              placeholder="Any specific requirements or instructions..."
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => { setDrawerOpen(false); setForm({ propertyId: '', userName: '', userEmail: '', userPhone: '', date: '', timeSlot: '10:00 AM', notes: '' }); }}
              className="flex-1 btn-outline rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >Cancel</button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-60"
              style={{ background: 'hsl(var(--primary))' }}
            >
              {createMutation.isPending ? 'Scheduling…' : 'Schedule Visit'}
            </button>
          </div>
        </form>
      </SlideDrawer>
    </div>
  );
}
