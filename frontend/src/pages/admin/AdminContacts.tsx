import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle, Edit2, Loader2, Mail, Phone, Plus, Search, Trash2, UserRound,
  Building, Calendar, Filter, ChevronRight, IndianRupee, Users, X, TrendingUp,
  MapPin, MoreHorizontal, UserCircle, ShieldCheck
} from 'lucide-react';
import { contactAPI } from '@/lib/api';
import { queryKeys } from '@/utils/queryConfig';
import { useToast } from '@/components/ui/use-toast';
import { useCompanyId } from '@/hooks/useCompanyId';
import ConfirmDialog from '@/components/ConfirmDialog';
import { motion, AnimatePresence } from 'framer-motion';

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

const TYPE_THEMES: Record<string, { bg: string; text: string; dot: string }> = {
  Buyer:    { bg: 'bg-blue-50', text: 'text-blue-600', dot: 'bg-blue-500' },
  Seller:   { bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-500' },
  Investor: { bg: 'bg-purple-50', text: 'text-purple-600', dot: 'bg-purple-500' },
  Agent:    { bg: 'bg-amber-50', text: 'text-amber-600', dot: 'bg-amber-500' },
  Other:    { bg: 'bg-[#f9fafb]', text: 'text-[#6b7280]', dot: 'bg-[#9ca3af]' },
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
  const [showModal, setShowModal]   = useState(false);
  const [editContact, setEditContact] = useState<Contact | null>(null);
  const [form, setForm]             = useState(emptyForm);
  const limit = 12;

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

  const openCreate = () => { setForm(emptyForm); setEditContact(null); setShowModal(true); };
  const openEdit   = (c: Contact) => {
    setForm({ firstName: c.firstName, lastName: c.lastName, email: c.email, phone: c.phone, contactType: c.contactType, company: c.company ?? '' });
    setEditContact(c);
    setShowModal(true);
  };

  const createMutation = useMutation({
    mutationFn: () => contactAPI.create({ ...form, companyId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.contacts.all });
      toast({ title: 'Success', description: 'Contact successfully integrated into the database.' });
      setShowModal(false);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Sync failure.', variant: 'destructive' }),
  });

  const updateMutation = useMutation({
    mutationFn: () => contactAPI.update(editContact!._id, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.contacts.all });
      toast({ title: 'Success', description: 'Contact parameters updated successfully.' });
      setShowModal(false);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Update failure.', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => contactAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.contacts.all });
      toast({ title: 'Success', description: 'Contact record terminated successfully.' });
      setDeleteId(null);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Termination failed.', variant: 'destructive' }),
  });

  if (isLoading) return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <Loader2 className="h-10 w-10 animate-spin text-[#111111]" />
        <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-[0.3em]">Synchronizing Network...</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-10 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#111111]/5 rounded-full mb-4 border border-[#111111]/5">
            <Users size={12} className="text-[#111111]" />
            <span className="text-[10px] font-bold text-[#111111] uppercase tracking-wider">Stakeholder Intelligence</span>
          </div>
          <h1 className="text-4xl font-semibold text-[#111111] tracking-tight mb-2">
            Client <span className="text-[#9ca3af] font-medium italic">Registry</span>
          </h1>
          <p className="text-sm text-[#6b7280] font-medium uppercase tracking-[0.1em]">
            Managing {stats.total} institutional relationships across the ecosystem
          </p>
        </div>
        
        <div className="flex items-center gap-4">
            <div className="relative w-64 hidden lg:block">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9ca3af]" size={16} />
                <input 
                    type="text" 
                    placeholder="Search registry..." 
                    className="w-full h-14 pl-12 pr-6 rounded-full bg-white border border-[#f3f4f6] text-sm focus:border-[#111111] outline-none transition-all"
                    value={search}
                    onChange={e => { setSearch(e.target.value); setPage(1); }}
                />
            </div>
            <button
                onClick={openCreate}
                className="h-14 px-8 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest hover:bg-[#2d2d2d] transition-all flex items-center gap-3 shadow-lg shadow-black/10"
            >
                <Plus size={16} /> Add Stakeholder
            </button>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Network', value: stats.total, icon: Users },
          { label: 'Asset Buyers', value: stats.buyers, icon: IndianRupee },
          { label: 'Asset Sellers', value: stats.sellers, icon: Building },
          { label: 'Strategic Investors', value: stats.investors, icon: TrendingUp },
        ].map(({ label, value, icon: Icon }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white p-6 rounded-[28px] border border-[#f3f4f6] shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
               <div className="w-10 h-10 rounded-full bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center text-[#111111] group-hover:bg-[#111111] group-hover:text-white transition-colors">
                  <Icon size={18} strokeWidth={2} />
               </div>
               <div className="h-1 w-8 rounded-full bg-[#f3f4f6]" />
            </div>
            <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-wider mb-1">{label}</p>
            <p className="text-2xl font-bold text-[#111111]">{value}</p>
          </motion.div>
        ))}
      </div>

      {/* Filtering */}
      <div className="flex flex-col lg:flex-row gap-4 items-center px-4">
        <div className="flex-1 flex items-center gap-3 w-full overflow-x-auto no-scrollbar py-2">
            <Filter size={14} className="text-[#9ca3af] shrink-0" />
            <div className="flex gap-2">
                {['all', ...CONTACT_TYPES].map(t => (
                    <button 
                        key={t}
                        onClick={() => { setTypeFilter(t); setPage(1); }}
                        className={`h-9 px-5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${typeFilter === t ? 'bg-[#111111] text-white shadow-lg shadow-black/10' : 'bg-white border border-[#f3f4f6] text-[#6b7280] hover:bg-[#f9fafb]'}`}
                    >
                        {t}
                    </button>
                ))}
            </div>
        </div>
      </div>

      {/* Contacts Grid */}
      <AnimatePresence mode="popLayout">
        {contacts.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white py-32 text-center rounded-[32px] border border-[#f3f4f6] border-dashed"
          >
            <UserRound className="h-12 w-12 text-[#d1d5db] mx-auto mb-6" strokeWidth={1} />
            <p className="text-[11px] text-[#9ca3af] font-bold uppercase tracking-[0.2em]">No stakeholders identified in this sector</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {contacts.map((c: Contact, i: number) => {
              const theme = TYPE_THEMES[c.contactType] || TYPE_THEMES.Other;
              return (
                <motion.div
                  key={c._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white p-8 rounded-[32px] border border-[#f3f4f6] shadow-sm hover:shadow-xl transition-all duration-500 group relative overflow-hidden"
                >
                  <div className="flex items-start justify-between mb-8">
                    <div className="w-16 h-16 rounded-full bg-[#f9fafb] border border-[#f3f4f6] text-[#111111] flex items-center justify-center text-xl font-bold font-display group-hover:bg-[#111111] group-hover:text-white transition-all duration-500">
                      {c.firstName.charAt(0)}{c.lastName.charAt(0)}
                    </div>
                    <div className={`h-7 px-4 rounded-full flex items-center justify-center gap-2 border ${theme.bg} ${theme.text} border-current/10`}>
                        <div className={`w-1 h-1 rounded-full ${theme.dot}`} />
                        <span className="text-[8px] font-bold uppercase tracking-[0.15em]">{c.contactType}</span>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h3 className="font-bold text-[#111111] text-lg leading-tight group-hover:text-[#9ca3af] transition-colors truncate">
                        {c.firstName} {c.lastName}
                      </h3>
                      {c.company && (
                        <div className="flex items-center gap-2 mt-1.5">
                          <Building size={12} className="text-[#9ca3af]" />
                          <span className="text-[11px] font-bold text-[#9ca3af] uppercase tracking-wider truncate">{c.company}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-6 border-t border-[#f3f4f6] space-y-4">
                      <div className="flex items-center gap-3 text-[#6b7280]">
                        <div className="w-8 h-8 rounded-lg bg-[#f9fafb] flex items-center justify-center text-[#9ca3af]">
                            <Mail size={14} />
                        </div>
                        <span className="text-xs font-medium truncate">{c.email}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[#6b7280]">
                        <div className="w-8 h-8 rounded-lg bg-[#f9fafb] flex items-center justify-center text-[#9ca3af]">
                            <Phone size={14} />
                        </div>
                        <span className="text-xs font-medium">{c.phone}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-[#f3f4f6]">
                       <div className="flex items-center gap-2 text-[#9ca3af]">
                          <Calendar size={12} />
                          <span className="text-[9px] font-bold uppercase tracking-widest">Added {fmtDate(c.createdAt)}</span>
                       </div>
                       <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0 duration-500">
                         <button
                           onClick={() => openEdit(c)}
                           className="w-10 h-10 rounded-full bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white transition-all shadow-sm"
                         >
                           <Edit2 size={14} />
                         </button>
                         <button
                           onClick={() => setDeleteId(c._id)}
                           className="w-10 h-10 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm"
                         >
                           <Trash2 size={14} />
                         </button>
                       </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-10 py-6 bg-white border border-[#f3f4f6] rounded-[32px] shadow-sm">
          <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest">
            Protocol Page {pagination.page} / {pagination.totalPages}
          </p>
          <div className="flex gap-4">
            <button
              className="h-12 px-8 rounded-full bg-[#f9fafb] border border-[#f3f4f6] text-[10px] font-bold text-[#111111] uppercase tracking-widest hover:bg-[#111111] hover:text-white transition-all"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1 || isFetching}
            >Prev</button>
            <button
              className="h-12 px-8 rounded-full bg-[#f9fafb] border border-[#f3f4f6] text-[10px] font-bold text-[#111111] uppercase tracking-widest hover:bg-[#111111] hover:text-white transition-all"
              onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
              disabled={page === pagination.totalPages || isFetching}
            >Next</button>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Terminate Relationship Record"
        description="This action will permanently remove this stakeholder from the registry."
        confirmText="Terminate Record"
      />

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#111111]/40 backdrop-blur-md"
              onClick={() => setShowModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="px-10 py-8 border-b border-[#f3f4f6] flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-[#111111] tracking-tight">
                    {editContact ? "Modify Identity" : "Registry Initialization"}
                  </h2>
                  <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-widest mt-1">Managing institutional relationship parameters</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-12 h-12 rounded-full bg-[#f9fafb] flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={e => { e.preventDefault(); editContact ? updateMutation.mutate() : createMutation.mutate(); }} className="p-10 space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">First Designation *</label>
                    <input
                      className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                      placeholder="JOHN"
                      value={form.firstName}
                      onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Last Designation *</label>
                    <input
                      className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                      placeholder="DOE"
                      value={form.lastName}
                      onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Intelligence Channel (Email) *</label>
                    <input
                      type="email"
                      className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                      placeholder="PROTOCOL@DOMAIN.COM"
                      value={form.email}
                      onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Voice Link (Phone) *</label>
                    <input
                      className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                      placeholder="+XX XXX XXX XXXX"
                      value={form.phone}
                      onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Sector Class</label>
                    <select
                      className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                      value={form.contactType}
                      onChange={e => setForm(f => ({ ...f, contactType: e.target.value }))}
                    >
                      {CONTACT_TYPES.map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Associated Entity (Optional)</label>
                    <input
                      className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                      placeholder="INSTITUTIONAL_NAME"
                      value={form.company}
                      onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-8 border-t border-[#f3f4f6]">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 h-14 rounded-full bg-[#f9fafb] text-[#111111] text-[11px] font-bold uppercase tracking-widest hover:bg-[#f3f4f6] transition-all"
                  >Cancel</button>
                  <button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="flex-[2] h-14 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest hover:bg-[#2d2d2d] transition-all shadow-lg shadow-black/10 flex items-center justify-center gap-3"
                  >
                    {(createMutation.isPending || updateMutation.isPending) ? <Loader2 className="animate-spin h-5 w-5 mx-auto" /> : <ShieldCheck size={16} />}
                    Commit Stakeholder
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
