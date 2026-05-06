import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle, Building2, Edit2, IndianRupee,
  Loader2, MapPin, Plus, Search, Trash2, X, Camera, Image as ImageIcon,
  ChevronRight, Bed, Bath, Square, Type, XCircle, MoreHorizontal, Filter,
  Home, Activity, Briefcase
} from 'lucide-react';
import { propertyAPI } from '@/lib/api';
import { queryKeys } from '@/utils/queryConfig';
import { useToast } from '@/components/ui/use-toast';
import { useCompanyId } from '@/hooks/useCompanyId';
import ConfirmDialog from '@/components/ConfirmDialog';
import { motion, AnimatePresence } from "framer-motion";
import { WonderAccordion } from '@/components/WonderCRM';

interface Property {
  _id: string;
  title: string;
  location: string;
  description?: string;
  price: number | string;
  bedrooms: number;
  bathrooms: number;
  sqft: string;
  type: string;
  status: string;
  images?: string[];
}

const STATUS_THEMES: Record<string, { bg: string; text: string; dot: string }> = {
  Available:         { bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-500' },
  Pending:           { bg: 'bg-amber-50', text: 'text-amber-600', dot: 'bg-amber-500' },
  Sold:              { bg: 'bg-[#111111]/5', text: 'text-[#111111]', dot: 'bg-[#111111]' },
  Rented:            { bg: 'bg-blue-50', text: 'text-blue-600', dot: 'bg-blue-500' },
  'Under Maintenance': { bg: 'bg-red-50', text: 'text-red-600', dot: 'bg-red-500' },
};

const emptyForm = {
  title: '', description: '', price: '', type: 'House',
  bedrooms: '0', bathrooms: '0', sqft: '', location: '', phone: '', status: 'Available',
};

export default function AdminProperties() {
  const [search, setSearch]           = useState('');
  const [typeFilter, setTypeFilter]   = useState('all');
  const [showModal, setShowModal]     = useState(false);
  const [editProp, setEditProp]       = useState<Property | null>(null);
  const [deleteId, setDeleteId]       = useState<string | null>(null);
  const [form, setForm]               = useState(emptyForm);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
 
  const queryClient = useQueryClient();
  const { toast }   = useToast();
  const companyId   = useCompanyId();

  const { data: propsData, isLoading, error, isFetching } = useQuery({
    queryKey: queryKeys.properties.list({ search, type: typeFilter, companyId }),
    queryFn: () =>
      propertyAPI.getAll({
        companyId,
        search: search || undefined,
        type:   typeFilter === 'all' ? undefined : typeFilter,
        limit: 50,
      }),
  });

  const properties = Array.isArray(propsData?.data) ? propsData.data : [];

  const stats = useMemo(() => {
    const totalValue = properties.reduce((s: number, p: Property) => s + Number(p.price || 0), 0);
    return {
      total: properties.length,
      available: properties.filter((p: Property) => p.status === 'Available').length,
      totalValue,
      avgValue: properties.length ? totalValue / properties.length : 0,
    };
  }, [properties]);

  const openCreate = () => { 
    setForm(emptyForm); 
    setEditProp(null); 
    setSelectedFiles([]);
    setPreviews([]);
    setShowModal(true); 
  };
  const openEdit   = (p: Property) => {
    setForm({
      title:       p.title,
      description: p.description || '',
      price:       String(p.price),
      type:        p.type,
      bedrooms:    String(p.bedrooms),
      bathrooms:   String(p.bathrooms),
      sqft:        p.sqft,
      location:    p.location,
      phone:       '',
      status:      p.status,
    });
    setEditProp(p);
    setSelectedFiles([]);
    setPreviews(p.images || []);
    setShowModal(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + previews.length > 10) {
      toast({ title: 'Protocol Error', description: 'Maximum 10 images allowed per asset record.', variant: 'destructive' });
      return;
    }
    
    setSelectedFiles(prev => [...prev, ...files]);
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviews(prev => [...prev, ...newPreviews]);
  };

  const removePreview = (index: number) => {
    const existingImagesCount = (editProp?.images || []).length;
    if (index < existingImagesCount) {
      setPreviews(prev => prev.filter((_, i) => i !== index));
    } else {
      const fileIndex = index - existingImagesCount;
      setSelectedFiles(prev => prev.filter((_, i) => i !== fileIndex));
      setPreviews(prev => prev.filter((_, i) => i !== index));
    }
  };

  const createMutation = useMutation({
    mutationFn: () => {
      const formData = new FormData();
      formData.append('companyId', companyId);
      formData.append('title', form.title.trim());
      formData.append('description', form.description.trim());
      formData.append('price', form.price.trim());
      formData.append('type', form.type);
      formData.append('bedrooms', form.bedrooms);
      formData.append('bathrooms', form.bathrooms);
      formData.append('sqft', form.sqft.trim());
      formData.append('location', form.location.trim());
      formData.append('phone', form.phone.trim());
      formData.append('status', form.status);
      selectedFiles.forEach(file => formData.append('images', file));
      return propertyAPI.create(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      toast({ title: 'Success', description: 'Asset record successfully initialized.' });
      setShowModal(false);
      setSelectedFiles([]);
      setPreviews([]);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Initialization failed.', variant: 'destructive' }),
  });

  const updateMutation = useMutation({
    mutationFn: () => {
      const formData = new FormData();
      formData.append('title', form.title.trim());
      formData.append('description', form.description.trim());
      formData.append('price', form.price.trim());
      formData.append('type', form.type);
      formData.append('bedrooms', form.bedrooms);
      formData.append('bathrooms', form.bathrooms);
      formData.append('sqft', form.sqft.trim());
      formData.append('location', form.location.trim());
      formData.append('status', form.status);
      const existingUrls = previews.filter(url => url.startsWith('http'));
      formData.append('images', JSON.stringify(existingUrls));
      selectedFiles.forEach(file => formData.append('images', file));
      return propertyAPI.update(editProp!._id, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      toast({ title: 'Success', description: 'Asset parameters updated successfully.' });
      setShowModal(false);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Update failure.', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => propertyAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      toast({ title: 'Success', description: 'Asset record removed from database.' });
      setDeleteId(null);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Termination failed.', variant: 'destructive' }),
  });

  if (isLoading) return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <Loader2 className="h-10 w-10 animate-spin text-[#111111]" />
        <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-[0.3em]">Synchronizing Inventory...</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-10 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#111111]/5 rounded-full mb-4 border border-[#111111]/5">
            <Home size={12} className="text-[#111111]" />
            <span className="text-[10px] font-bold text-[#111111] uppercase tracking-wider">Asset Management</span>
          </div>
          <h1 className="text-4xl font-semibold text-[#111111] tracking-tight mb-2">
            Property <span className="text-[#9ca3af] font-medium italic">Portfolio</span>
          </h1>
          <p className="text-sm text-[#6b7280] font-medium uppercase tracking-[0.1em]">
            Managing {stats.total} institutional assets in the current cycle
          </p>
        </div>
        
        <div className="flex items-center gap-4">
            <div className="relative w-64 hidden lg:block">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9ca3af]" size={16} />
                <input 
                    type="text" 
                    placeholder="Search inventory..." 
                    className="w-full h-14 pl-12 pr-6 rounded-full bg-white border border-[#f3f4f6] text-sm focus:border-[#111111] outline-none transition-all"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>
            <button
                onClick={openCreate}
                className="h-14 px-8 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-widest hover:bg-[#2d2d2d] transition-all flex items-center gap-3 shadow-lg shadow-black/10"
            >
                <Plus size={16} /> Initialize Asset
            </button>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Volume', value: stats.total, icon: Briefcase },
          { label: 'Live Listings', value: stats.available, icon: Activity },
          { label: 'Portfolio Val.', value: `₹${(stats.totalValue / 10000000).toFixed(1)}Cr`, icon: IndianRupee },
          { label: 'Avg Unit Val.', value: `₹${(stats.avgValue / 100000).toFixed(1)}L`, icon: AlertCircle },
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
                {['all', 'House', 'Apartment', 'Villa', 'Land', 'Commercial', 'Office'].map(t => (
                    <button 
                        key={t}
                        onClick={() => { setTypeFilter(t); }}
                        className={`h-9 px-5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${typeFilter === t ? 'bg-[#111111] text-white shadow-lg shadow-black/10' : 'bg-white border border-[#f3f4f6] text-[#6b7280] hover:bg-[#f9fafb]'}`}
                    >
                        {t}
                    </button>
                ))}
            </div>
        </div>
      </div>

      {/* Properties Grid */}
      <AnimatePresence mode="popLayout">
        {properties.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white py-32 text-center rounded-[32px] border border-[#f3f4f6] border-dashed"
          >
            <Building2 className="h-12 w-12 text-[#d1d5db] mx-auto mb-6" strokeWidth={1} />
            <p className="text-[11px] text-[#9ca3af] font-bold uppercase tracking-[0.2em]">No assets identified in this sector</p>
          </motion.div>
        ) : (
          <div className="wm-stack">
            {properties.map((p: Property, i: number) => {
              const theme = STATUS_THEMES[p.status] || STATUS_THEMES.Sold;
              return (
                <motion.div
                  key={p._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="wm-card wm-split-card group"
                >
                  <span className="wm-card-number">{String(i + 1).padStart(2, '0')}</span>
                  <div className="wm-card-media relative">
                    {p.images && p.images.length > 0 ? (
                      <img
                        src={p.images[0]}
                        alt={p.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-[#f9fafb]">
                        <Building2 className="h-10 w-10 text-[#d1d5db]" strokeWidth={1} />
                      </div>
                    )}
                    
                    <div className="absolute top-6 left-6">
                      <div className="wm-pill is-active shadow-lg shadow-black/5">
                        <div className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} />
                        <span className="text-[9px] font-bold uppercase tracking-widest">{p.status}</span>
                      </div>
                    </div>
                    
                    <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity translate-y-4 group-hover:translate-y-0 duration-500">
                        <button
                            onClick={() => openEdit(p)}
                            className="h-10 px-4 rounded-full bg-white text-[#111111] text-[9px] font-bold uppercase tracking-widest shadow-xl flex items-center gap-2 hover:bg-[#111111] hover:text-white transition-all"
                        >
                            <Edit2 size={12} /> Configure
                        </button>
                    </div>
                  </div>

                  <div className="wm-card-body">
                    <div>
                      <span className="wm-section-label">{p.type} / {p.status}</span>
                      <h3 className="wm-card-title mt-4">{p.title}</h3>
                      <p className="wm-card-copy mt-4">
                        {p.location} asset listed at Rs {Number(p.price).toLocaleString('en-IN')} with verified metrics for bedrooms, bathrooms, and area.
                      </p>
                    </div>

                    <div className="wm-tag-row">
                      <span className="wm-pill"><MapPin size={12} /> {p.location}</span>
                      <span className="wm-pill"><Bed size={12} /> {p.bedrooms} Bed</span>
                      <span className="wm-pill"><Bath size={12} /> {p.bathrooms} Bath</span>
                      <span className="wm-pill"><Square size={12} /> {p.sqft} Sqft</span>
                    </div>

                    <WonderAccordion
                      value={`Best fit for ${p.type.toLowerCase()} buyers comparing ${p.location} inventory at a ${p.status.toLowerCase()} stage.`}
                      advantage="Image-led inventory cards keep listing quality, pricing, and sales readiness visible while preserving quick edit and removal actions."
                    />

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-lg font-bold text-[#111111]">Rs {Number(p.price).toLocaleString('en-IN')}</span>
                      <button
                          onClick={() => setDeleteId(p._id)}
                          className="w-10 h-10 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm"
                      >
                          <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Terminate Asset Record"
        description="This action will permanently remove this property from the institutional portfolio."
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
              className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-[40px] shadow-2xl overflow-y-auto no-scrollbar flex flex-col"
            >
              <div className="px-10 py-8 border-b border-[#f3f4f6] flex items-center justify-between sticky top-0 bg-white/90 backdrop-blur-md z-10">
                <div>
                  <h2 className="text-2xl font-bold text-[#111111] tracking-tight">
                    {editProp ? 'Asset Modification' : 'Asset Initialization'}
                  </h2>
                  <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-widest mt-1">Configuring institutional real estate parameters</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-12 h-12 rounded-full bg-[#f9fafb] flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={e => { e.preventDefault(); editProp ? updateMutation.mutate() : createMutation.mutate(); }} className="p-10 space-y-10">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Asset Designation *</label>
                  <input
                    className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                    placeholder="E.G. SKYLINE RESIDENCE IV"
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Asset Brief *</label>
                  <textarea
                    className="w-full h-32 p-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all resize-none"
                    placeholder="Institutional overview of the asset..."
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Typology</label>
                    <select className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                      {['House', 'Apartment', 'Villa', 'Land', 'Commercial', 'Office'].map(t => (
                        <option key={t} value={t}>{t.toUpperCase()}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Cycle Status</label>
                    <select className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                      {['Available', 'Pending', 'Sold', 'Rented', 'Under Maintenance'].map(s => (
                        <option key={s} value={s}>{s.toUpperCase()}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Capital Valuation (₹) *</label>
                    <div className="relative">
                      <IndianRupee size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
                      <input className="w-full h-14 pl-14 pr-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all" type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Spatial Metrics (SQFT) *</label>
                    <div className="relative">
                      <Square size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
                      <input className="w-full h-14 pl-14 pr-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all" type="number" value={form.sqft} onChange={e => setForm(f => ({ ...f, sqft: e.target.value }))} required />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Bedrooms</label>
                    <div className="relative">
                       <Bed size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
                       <input type="number" min="0" className="w-full h-14 pl-14 pr-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all" value={form.bedrooms} onChange={e => setForm(f => ({ ...f, bedrooms: e.target.value }))} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Bathrooms</label>
                    <div className="relative">
                      <Bath size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
                      <input type="number" min="0" className="w-full h-14 pl-14 pr-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all" value={form.bathrooms} onChange={e => setForm(f => ({ ...f, bathrooms: e.target.value }))} />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Geographic Coordinates *</label>
                  <div className="relative">
                    <MapPin size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
                    <input className="w-full h-14 pl-14 pr-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all" placeholder="REGION, CITY" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} required />
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex justify-between items-end">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Visual Documentation (Max 10)</label>
                    <span className="text-[10px] font-bold text-[#111111] uppercase tracking-widest">{previews.length}/10 ADDED</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    {previews.map((url, i) => (
                      <div key={i} className="relative aspect-square rounded-[20px] border border-[#f3f4f6] overflow-hidden bg-[#f9fafb] group">
                        <img src={url} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removePreview(i)}
                          className="absolute inset-0 bg-[#111111]/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
                        >
                          <XCircle size={24} />
                        </button>
                      </div>
                    ))}
                    {previews.length < 10 && (
                      <label className="cursor-pointer aspect-square rounded-[20px] border-2 border-dashed border-[#f3f4f6] hover:border-[#111111] hover:bg-[#f9fafb] transition-all flex flex-col items-center justify-center gap-2 text-[#9ca3af] hover:text-[#111111]">
                        <Camera size={24} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Capture</span>
                        <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
                      </label>
                    )}
                  </div>
                </div>

                <div className="flex gap-4 pt-10 border-t border-[#f3f4f6]">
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
                    {(createMutation.isPending || updateMutation.isPending)
                      ? <Loader2 className="animate-spin h-5 w-5 mx-auto" />
                      : editProp ? 'Update Parameters' : 'Authorize Initialization'}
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
