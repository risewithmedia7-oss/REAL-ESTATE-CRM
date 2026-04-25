import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle, Building2, Edit2, IndianRupee,
  Loader2, MapPin, Plus, Search, Trash2, X, Camera, Image as ImageIcon,
} from 'lucide-react';
import { propertyAPI } from '@/lib/api';
import { queryKeys } from '@/utils/queryConfig';
import { useToast } from '@/components/ui/use-toast';
import { useCompanyId } from '@/hooks/useCompanyId';
import PageHeader from '@/components/PageHeader';
import ConfirmDialog from '@/components/ConfirmDialog';

interface Property {
  _id: string;
  title: string;
  location: string;
  price: number | string;
  bedrooms: number;
  bathrooms: number;
  sqft: string;
  type: string;
  status: string;
  images?: string[];
}

const STATUS_BADGE: Record<string, string> = {
  Available:         'badge-success',
  Pending:           'badge-pending',
  Sold:              'badge-neutral',
  Rented:            'badge-active',
  'Under Maintenance': 'badge-danger',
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
      description: '',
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
      toast({ title: 'Limit exceeded', description: 'Maximum 10 images allowed', variant: 'destructive' });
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
      
      selectedFiles.forEach(file => {
        formData.append('images', file);
      });

      return propertyAPI.create(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      toast({ title: 'Property added' });
      setShowModal(false);
      setSelectedFiles([]);
      setPreviews([]);
    },
    onError: (e: any) => {
      const msg = e.response?.data?.errors?.[0]?.message ?? e.response?.data?.message ?? 'Failed to add property';
      toast({ title: 'Error', description: msg, variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: () => {
      const formData = new FormData();
      formData.append('title', form.title.trim());
      formData.append('price', form.price.trim());
      formData.append('type', form.type);
      formData.append('bedrooms', form.bedrooms);
      formData.append('bathrooms', form.bathrooms);
      formData.append('sqft', form.sqft.trim());
      formData.append('location', form.location.trim());
      formData.append('status', form.status);
      
      const existingUrls = previews.filter(url => url.startsWith('http'));
      formData.append('images', JSON.stringify(existingUrls));
      
      selectedFiles.forEach(file => {
        formData.append('images', file);
      });

      return propertyAPI.update(editProp!._id, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      toast({ title: 'Property updated' });
      setShowModal(false);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Update failed', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => propertyAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      toast({ title: 'Property deleted' });
      setDeleteId(null);
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Delete failed', variant: 'destructive' }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    editProp ? updateMutation.mutate() : createMutation.mutate();
  };

  if (isLoading) return (
    <div className="flex h-64 items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin" style={{ color: 'hsl(var(--primary))' }} />
    </div>
  );
  if (error) return (
    <div className="flex h-64 flex-col items-center justify-center gap-2">
      <AlertCircle className="h-6 w-6 text-red-500" />
      <p className="text-sm text-red-600">Failed to load properties</p>
    </div>
  );

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Properties"
        subtitle={`${properties.length} listings${isFetching ? ' · refreshing' : ''}`}
        action={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors"
            style={{ background: 'hsl(var(--primary))' }}
          >
            <Plus className="h-4 w-4" /> Add Property
          </button>
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total',     value: stats.total,                                       cls: 'text-foreground' },
          { label: 'Available', value: stats.available,                                   cls: 'text-emerald-600' },
          { label: 'Portfolio', value: `₹${(stats.totalValue / 10000000).toFixed(1)}Cr`,  cls: 'text-foreground' },
          { label: 'Avg Price', value: `₹${(stats.avgValue / 100000).toFixed(1)}L`,       cls: 'text-foreground' },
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
            placeholder="Search by title or location…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <select
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
          className="crm-filter-select min-w-[140px]"
        >
          <option value="all">All Types</option>
          {['House', 'Apartment', 'Villa', 'Land', 'Commercial', 'Townhouse', 'Office'].map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {properties.length === 0 ? (
        <div className="card crm-empty py-16">
          <ImageIcon className="crm-empty-icon" />
          <p className="text-sm text-muted-foreground">No properties found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((p: Property) => (
            <div key={p._id} className="card-hover overflow-hidden">
              {p.images && p.images.length > 0 ? (
                <div className="aspect-[16/9] overflow-hidden bg-muted">
                  <img
                    src={p.images[0]}
                    alt={p.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-[16/9] bg-muted flex items-center justify-center">
                  <Building2 className="h-10 w-10 text-muted-foreground/30" />
                </div>
              )}

              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground line-clamp-2 flex-1">{p.title}</h3>
                  <span className={`badge flex-shrink-0 ${STATUS_BADGE[p.status] ?? 'badge-neutral'}`}>
                    {p.status}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                  <span className="truncate">{p.location}</span>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{p.bedrooms} bed · {p.bathrooms} bath · {p.sqft} sqft</span>
                  <span className="badge badge-primary text-[10px]">{p.type}</span>
                </div>

                <div className="flex items-center gap-1 font-bold text-base" style={{ color: 'hsl(var(--primary))' }}>
                  <IndianRupee className="h-4 w-4" />
                  {Number(p.price).toLocaleString('en-IN')}
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => openEdit(p)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                  >
                    <Edit2 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => setDeleteId(p._id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteId}
        title="Delete property?"
        message="This will permanently remove the property and all associated data."
        confirmLabel="Delete"
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-card border border-border shadow-xl">
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div>
                <h2 className="text-lg font-semibold text-foreground">
                  {editProp ? 'Edit Property' : 'Add Property'}
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {editProp ? 'Update the property details below.' : 'Create a new property listing for your company.'}
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-foreground mb-1.5">Title</label>
                <input
                  className="input-field"
                  placeholder="Property title"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  required
                />
              </div>

              {!editProp && (
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Description</label>
                  <textarea
                    className="input-field min-h-[80px] resize-none"
                    placeholder="Describe the property…"
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    required
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Type</label>
                  <select className="input-field" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                    {['House', 'Apartment', 'Villa', 'Land', 'Commercial', 'Townhouse', 'Office'].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Status</label>
                  <select className="input-field" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                    {['Available', 'Pending', 'Sold', 'Rented', 'Under Maintenance'].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Price (₹)</label>
                  <input className="input-field" placeholder="e.g. 5500000" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Area (sqft)</label>
                  <input className="input-field" placeholder="e.g. 2400" value={form.sqft} onChange={e => setForm(f => ({ ...f, sqft: e.target.value }))} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Bedrooms</label>
                  <input type="number" min="0" className="input-field" value={form.bedrooms} onChange={e => setForm(f => ({ ...f, bedrooms: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Bathrooms</label>
                  <input type="number" min="0" className="input-field" value={form.bathrooms} onChange={e => setForm(f => ({ ...f, bathrooms: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Location</label>
                  <input className="input-field" placeholder="City, Area" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} required />
                </div>
                {!editProp && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Contact Phone</label>
                    <input className="input-field" placeholder="+91 98765 43210" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required />
                  </div>
                )}
              </div>

              {/* Image Upload */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-foreground">Property Images</label>
                
                <div className="grid grid-cols-5 gap-2">
                  {previews.map((url, i) => (
                    <div key={i} className="relative aspect-square rounded-lg border border-border overflow-hidden bg-muted group">
                      <img src={url} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removePreview(i)}
                        className="absolute top-1 right-1 p-1 bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                  
                  {previews.length < 10 && (
                    <label className="cursor-pointer aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary/50 hover:bg-muted/50 transition-all flex flex-col items-center justify-center gap-1.5 text-muted-foreground hover:text-primary">
                      <Camera size={20} />
                      <span className="text-[10px] font-medium uppercase tracking-wider">Add</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Upload up to 10 high-quality images. First image will be the cover.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
                >Cancel</button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="flex-1 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-60"
                  style={{ background: 'hsl(var(--primary))' }}
                >
                  {(createMutation.isPending || updateMutation.isPending)
                    ? 'Saving…'
                    : editProp ? 'Update Property' : 'Create Property'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
