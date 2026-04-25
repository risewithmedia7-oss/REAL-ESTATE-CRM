import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle, Edit2, Loader2, Mail, Phone, Plus, Search, Trash2, UserRound,
} from 'lucide-react';
import { contactAPI } from '@/lib/api';
import { queryKeys } from '@/utils/queryConfig';
import { useToast } from '@/components/ui/use-toast';
import { useCompanyId } from '@/hooks/useCompanyId';
import PageHeader from '@/components/PageHeader';
import ConfirmDialog from '@/components/ConfirmDialog';
import SlideDrawer from '@/components/SlideDrawer';

interface Contact {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  contactType: string;
  company?: string;
  createdAt: string;
}

const TYPE_BADGE: Record<string, string> = {
  Buyer:    'badge-active',
  Seller:   'badge-success',
  Investor: 'badge-primary',
  Agent:    'badge-gold',
  Other:    'badge-neutral',
};

const CONTACT_TYPES = ['Buyer', 'Seller', 'Investor', 'Agent', 'Other'];

const emptyForm = {
  firstName: '', lastName: '', email: '', phone: '',
  contactType: 'Buyer', company: '',
};

const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export default function AdminContacts() {
  const [search, setSearch]         = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [page, setPage]             = useState(1);
  const [deleteId, setDeleteId]     = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editContact, setEditContact] = useState<Contact | null>(null);
  const [form, setForm]             = useState(emptyForm);
  const limit = 20;

  const queryClient = useQueryClient();
  const { toast }   = useToast();
  const companyId   = useCompanyId();

  const { data: contactsData, isLoading, error, isFetching } = useQuery({
    queryKey: queryKeys.contacts.list({ search, type: typeFilter, page, limit, companyId }),
    queryFn: () =>
      contactAPI.getAll({
        companyId,
        search:      search || undefined,
        contactType: typeFilter === 'all' ? undefined : typeFilter,
        page,
        limit,
      }),
  });

  const contacts   = Array.isArray(contactsData?.data) ? contactsData.data : [];
  const pagination = contactsData?.pagination ?? { total: 0, totalPages: 1, page: 1, limit };

  const stats = useMemo(() => ({
    total:     pagination.total,
    buyers:    contacts.filter((c: Contact) => c.contactType === 'Buyer').length,
    sellers:   contacts.filter((c: Contact) => c.contactType === 'Seller').length,
    investors: contacts.filter((c: Contact) => c.contactType === 'Investor').length,
  }), [contacts, pagination.total]);

  const openCreate = () => { setForm(emptyForm); setEditContact(null); setDrawerOpen(true); };
  const openEdit   = (c: Contact) => {
    setForm({ firstName: c.firstName, lastName: c.lastName, email: c.email, phone: c.phone, contactType: c.contactType, company: c.company ?? '' });
    setEditContact(c);
    setDrawerOpen(true);
  };

  const createMutation = useMutation({
    mutationFn: () => contactAPI.create({ ...form, companyId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.contacts.all });
      toast({ title: 'Contact created' });
      setDrawerOpen(false);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed', variant: 'destructive' }),
  });

  const updateMutation = useMutation({
    mutationFn: () => contactAPI.update(editContact!._id, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.contacts.all });
      toast({ title: 'Contact updated' });
      setDrawerOpen(false);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => contactAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.contacts.all });
      toast({ title: 'Contact deleted' });
      setDeleteId(null);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed', variant: 'destructive' }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    editContact ? updateMutation.mutate() : createMutation.mutate();
  };

  if (isLoading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" style={{ color: 'hsl(var(--primary))' }} /></div>;
  if (error) return <div className="flex h-64 flex-col items-center justify-center gap-2"><AlertCircle className="h-6 w-6 text-red-500" /><p className="text-sm text-red-600">Failed to load contacts</p></div>;

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Contacts"
        subtitle={`${pagination.total} contacts in your database${isFetching ? ' · refreshing' : ''}`}
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors"
            style={{ background: 'hsl(var(--primary))' }}
          >
            <Plus className="h-4 w-4" /> New Contact
          </button>
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total',     value: stats.total,     cls: 'text-foreground' },
          { label: 'Buyers',    value: stats.buyers,    cls: 'text-blue-600' },
          { label: 'Sellers',   value: stats.sellers,   cls: 'text-emerald-600' },
          { label: 'Investors', value: stats.investors, cls: 'text-purple-600' },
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
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="input-field pl-9"
          />
        </div>
        <select
          value={typeFilter}
          onChange={e => { setTypeFilter(e.target.value); setPage(1); }}
          className="crm-filter-select min-w-[150px]"
        >
          <option value="all">All Types</option>
          {CONTACT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {contacts.length === 0 ? (
          <div className="crm-empty py-14">
            <UserRound className="crm-empty-icon" />
            <p className="text-sm text-muted-foreground">No contacts found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Type</th>
                  <th>Company</th>
                  <th>Added</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((c: Contact) => (
                  <tr key={c._id}>
                    <td className="font-medium text-foreground">{c.firstName} {c.lastName}</td>
                    <td>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Mail className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="truncate max-w-[180px]">{c.email}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Phone className="h-3.5 w-3.5 flex-shrink-0" />
                        {c.phone}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${TYPE_BADGE[c.contactType] ?? 'badge-neutral'}`}>
                        {c.contactType}
                      </span>
                    </td>
                    <td className="text-sm text-muted-foreground">{c.company || '—'}</td>
                    <td className="text-sm text-muted-foreground">{fmtDate(c.createdAt)}</td>
                    <td>
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          onClick={() => openEdit(c)}
                          className="p-1.5 rounded-md text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setDeleteId(c._id)}
                          className="p-1.5 rounded-md text-muted-foreground hover:bg-red-50 hover:text-red-600 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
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
            <span className="crm-pagination-info">Page {pagination.page} of {pagination.totalPages} · {pagination.total} contacts</span>
            <div className="flex gap-2">
              <button className="crm-pagination-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1 || isFetching}>← Prev</button>
              <button className="crm-pagination-btn" onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))} disabled={page === pagination.totalPages || isFetching}>Next →</button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete contact?"
        message="This contact and all related records will be permanently removed."
        confirmLabel="Delete"
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />

      <SlideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setForm(emptyForm); setEditContact(null); }}
        title={editContact ? 'Edit Contact' : 'New Contact'}
        subtitle={editContact ? 'Update this contact\'s details.' : 'Add a new contact to your database.'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">First Name</label>
              <input className="input-field" placeholder="Ravi" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Last Name</label>
              <input className="input-field" placeholder="Kumar" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
            <input type="email" className="input-field" placeholder="ravi@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Phone</label>
            <input className="input-field" placeholder="+91 98765 43210" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Type</label>
              <select className="input-field" value={form.contactType} onChange={e => setForm(f => ({ ...f, contactType: e.target.value }))}>
                {CONTACT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Company</label>
              <input className="input-field" placeholder="Optional" value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => { setDrawerOpen(false); setForm(emptyForm); setEditContact(null); }}
              className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >Cancel</button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="flex-1 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-60"
              style={{ background: 'hsl(var(--primary))' }}
            >
              {(createMutation.isPending || updateMutation.isPending) ? 'Saving…' : editContact ? 'Update Contact' : 'Create Contact'}
            </button>
          </div>
        </form>
      </SlideDrawer>
    </div>
  );
}
