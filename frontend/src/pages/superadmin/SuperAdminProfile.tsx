import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  User, Mail, Lock, Shield, Save, Loader2,
  ShieldAlert, Fingerprint, Activity, Command,
  Key, Globe2, ShieldCheck, ArrowUpRight
} from 'lucide-react';
import { authAPI } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/components/AuthContext';

export default function SuperAdminProfile() {
  const [activeTab, setActiveTab] = useState<'general' | 'security'>('general');
  const [passForm, setPassForm] = useState({ current: '', new: '', confirm: '' });

  const { toast } = useToast();
  const { admin } = useAuth();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['superadmin-profile'],
    queryFn: async () => {
      const res = await authAPI.getProfile();
      return res.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: { name: string }) => authAPI.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin-profile'] });
      toast({ title: 'IDENTITY_SYNCED', description: 'Superadmin identity parameters have been updated.' });
    },
    onError: (e: any) =>
      toast({ title: 'SYNC_FAILURE', description: e.response?.data?.message ?? 'Update failed.', variant: 'destructive' }),
  });

  const passMutation = useMutation({
    mutationFn: (data: any) => authAPI.changePassword(data),
    onSuccess: () => {
      toast({ title: 'KEY_ROTATED', description: 'Master access key has been rotated successfully.' });
      setPassForm({ current: '', new: '', confirm: '' });
    },
    onError: (e: any) =>
      toast({ title: 'ROTATION_FAILURE', description: e.response?.data?.message ?? 'Key rotation failed.', variant: 'destructive' }),
  });

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8">
      <div className="relative">
        <Loader2 className="h-12 w-12 animate-spin text-accent" />
        <div className="absolute inset-0 bg-accent/20 blur-xl rounded-full animate-pulse" />
      </div>
      <p className="text-[10px] tracking-[0.4em] text-white/20 uppercase font-bold animate-pulse">
        Authenticating Identity Node...
      </p>
    </div>
  );

  const displayName = profile?.name || admin?.name || 'SUPER_ADMIN';
  const initials = displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="space-y-12 pb-32 relative">
      {/* Atmosphere */}
      <div className="absolute top-0 right-0 w-1/3 h-1/2 bg-accent/5 blur-[120px] pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pt-4 relative z-10">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-zinc-950 border border-white/5 shadow-2xl flex items-center justify-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <Command size={28} className="text-accent relative z-10" />
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-serif text-white tracking-tighter leading-tight uppercase">
              Identity_<span className="italic text-accent">Node</span>
            </h1>
            <p className="text-[10px] text-white/20 tracking-[0.4em] uppercase font-bold mt-1">
              Superadmin Profile Management
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 px-6 py-3 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_12px_rgba(52,211,153,0.5)]" />
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.3em]">Root Access Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-10 relative z-10">

        {/* Sidebar */}
        <div className="space-y-3">
          {[
            { id: 'general', label: 'Identity Config', icon: User, desc: 'Profile parameters' },
            { id: 'security', label: 'Master Key', icon: Shield, desc: 'Rotate access keys' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full text-left px-8 py-6 rounded-[20px] transition-all duration-500 border ${
                activeTab === tab.id
                  ? 'bg-accent/10 border-accent/30 text-accent shadow-[0_0_30px_rgba(197,160,89,0.1)]'
                  : 'bg-zinc-900/50 border-white/5 text-white/30 hover:bg-white/5 hover:text-white/60 hover:border-white/10'
              }`}
            >
              <div className="flex items-center gap-4 mb-1">
                <tab.icon size={16} strokeWidth={activeTab === tab.id ? 2.5 : 1.5} />
                <span className="text-[11px] font-bold uppercase tracking-widest">{tab.label}</span>
              </div>
              <p className={`text-[9px] font-bold uppercase tracking-wider ${activeTab === tab.id ? 'text-accent/50' : 'text-white/15'}`}>
                {tab.desc}
              </p>
            </button>
          ))}

          {/* Node Status */}
          <div className="mt-4 p-7 rounded-[20px] bg-zinc-950 border border-white/5 space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <Activity size={14} className="text-accent" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">Node Status</span>
            </div>
            {[
              { label: 'Access Level', value: 'ROOT', color: 'text-accent' },
              { label: 'Auth Role', value: 'SUPERADMIN', color: 'text-white' },
              { label: 'Security Tier', value: 'Tier Ω', color: 'text-emerald-400' },
            ].map(item => (
              <div key={item.label} className="flex justify-between items-center">
                <span className="text-[9px] text-white/20 font-bold uppercase tracking-wider">{item.label}</span>
                <span className={`text-[11px] font-bold ${item.color}`}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'general' ? (
            <motion.div
              key="general"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-8"
            >
              {/* Identity Card */}
              <div className="luxury-card bg-zinc-900/60 backdrop-blur-3xl border-none p-10 shadow-2xl">
                {/* Avatar Row */}
                <div className="flex flex-col md:flex-row items-center gap-10 mb-12">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-[20px] bg-zinc-950 border border-white/5 flex items-center justify-center text-3xl font-serif font-bold text-accent shadow-[0_0_30px_rgba(197,160,89,0.15)]">
                      {initials}
                    </div>
                    <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-[10px] bg-accent/10 border border-accent/30 flex items-center justify-center">
                      <Fingerprint size={14} className="text-accent" />
                    </div>
                  </div>
                  <div className="text-center md:text-left">
                    <h3 className="text-2xl font-serif text-white tracking-tight uppercase">{displayName}</h3>
                    <div className="flex items-center gap-3 mt-3 justify-center md:justify-start flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-[9px] font-bold text-accent uppercase tracking-wider">
                        Superadmin
                      </span>
                      <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] font-bold text-white/30 uppercase tracking-wider">
                        Root Clearance
                      </span>
                    </div>
                  </div>
                </div>

                <form
                  onSubmit={e => {
                    e.preventDefault();
                    const name = (e.currentTarget.elements.namedItem('name') as HTMLInputElement).value;
                    updateMutation.mutate({ name });
                  }}
                  className="space-y-8"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-white/30 uppercase tracking-widest ml-1 flex items-center gap-2">
                        <User size={10} /> Identity Designation
                      </label>
                      <input
                        name="name"
                        defaultValue={profile?.name}
                        className="w-full h-14 px-6 rounded-2xl bg-zinc-950 border border-white/5 focus:border-accent/40 outline-none text-sm font-medium text-white transition-all placeholder:text-white/20"
                        placeholder="SUPERADMIN_NAME"
                        required
                      />
                    </div>
                    <div className="space-y-2 opacity-50">
                      <label className="text-[10px] font-bold text-white/30 uppercase tracking-widest ml-1 flex items-center gap-2">
                        <Mail size={10} /> Registry Link (Email)
                      </label>
                      <input
                        value={profile?.email || admin?.email || ''}
                        disabled
                        className="w-full h-14 px-6 rounded-2xl bg-zinc-950 border border-white/5 text-sm font-medium text-white/40 cursor-not-allowed italic"
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/5">
                    <button
                      type="submit"
                      disabled={updateMutation.isPending}
                      className="w-full h-14 rounded-2xl bg-accent/10 border border-accent/30 text-accent text-[11px] font-bold uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-accent hover:text-zinc-950 transition-all duration-500"
                    >
                      {updateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save size={16} />}
                      Sync Identity
                    </button>
                  </div>
                </form>
              </div>

              {/* Global Node Info */}
              <div className="luxury-card bg-zinc-900/60 backdrop-blur-3xl border-none p-10 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity duration-1000 p-10">
                  <Globe2 size={120} strokeWidth={0.5} />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-5 mb-10">
                    <div className="w-14 h-14 rounded-2xl bg-zinc-950 border border-white/5 flex items-center justify-center">
                      <Globe2 size={20} className="text-accent" strokeWidth={1.5} />
                    </div>
                    <div>
                      <h4 className="text-lg font-serif text-white tracking-tight uppercase">Global Access Node</h4>
                      <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest mt-1">Platform-wide administrative rights</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
                    {[
                      { label: 'Access Scope', value: 'GLOBAL' },
                      { label: 'Tenant Control', value: 'FULL' },
                      { label: 'Session Protocol', value: 'AES-256' },
                    ].map(item => (
                      <div key={item.label} className="space-y-2">
                        <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest">{item.label}</p>
                        <p className="text-xl font-serif text-white uppercase">{item.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-10 pt-8 border-t border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.5)]" />
                      <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-[0.2em]">All Systems Operational</span>
                    </div>
                    <div className="flex items-center gap-2 text-white/20">
                      <ArrowUpRight size={12} className="text-accent" />
                      <span className="text-[9px] font-bold uppercase tracking-widest">99.8% Uptime</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="security"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="luxury-card bg-zinc-900/60 backdrop-blur-3xl border-none p-10 shadow-2xl"
            >
              <div className="flex items-center gap-6 mb-12">
                <div className="w-14 h-14 rounded-2xl bg-zinc-950 border border-white/5 flex items-center justify-center">
                  <Key size={20} className="text-accent" strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="text-xl font-serif text-white tracking-tight uppercase">Master Key Rotation</h4>
                  <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest mt-1">Rotate superadmin access credentials</p>
                </div>
              </div>

              <div className="p-8 rounded-[20px] bg-red-500/5 border border-red-500/15 mb-10 space-y-3">
                <div className="flex items-center gap-3 text-red-400">
                  <ShieldAlert size={16} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Critical Protocol Alert</span>
                </div>
                <p className="text-[10px] text-red-400/50 font-bold uppercase tracking-widest leading-relaxed">
                  Rotating the master key will terminate all active admin sessions across all tenants. Confirm communication channels before proceeding.
                </p>
              </div>

              <form
                onSubmit={e => {
                  e.preventDefault();
                  passMutation.mutate({
                    currentPassword: passForm.current,
                    newPassword: passForm.new,
                    confirmPassword: passForm.confirm,
                  });
                }}
                className="space-y-8 max-w-xl"
              >
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/30 uppercase tracking-widest ml-1">Current Master Key</label>
                  <input
                    type="password"
                    className="w-full h-14 px-6 rounded-2xl bg-zinc-950 border border-white/5 focus:border-accent/40 outline-none text-sm font-medium text-white transition-all placeholder:text-white/20"
                    placeholder="••••••••"
                    value={passForm.current}
                    onChange={e => setPassForm(p => ({ ...p, current: e.target.value }))}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-white/30 uppercase tracking-widest ml-1">New Key</label>
                    <input
                      type="password"
                      className="w-full h-14 px-6 rounded-2xl bg-zinc-950 border border-white/5 focus:border-accent/40 outline-none text-sm font-medium text-white transition-all placeholder:text-white/20"
                      placeholder="MIN 8 CHARS"
                      value={passForm.new}
                      onChange={e => setPassForm(p => ({ ...p, new: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-white/30 uppercase tracking-widest ml-1">Verify Key</label>
                    <input
                      type="password"
                      className="w-full h-14 px-6 rounded-2xl bg-zinc-950 border border-white/5 focus:border-accent/40 outline-none text-sm font-medium text-white transition-all placeholder:text-white/20"
                      placeholder="REPEAT KEY"
                      value={passForm.confirm}
                      onChange={e => setPassForm(p => ({ ...p, confirm: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="pt-8">
                  <button
                    type="submit"
                    disabled={passMutation.isPending}
                    className="w-full h-14 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] font-bold uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-red-500 hover:text-white transition-all duration-500"
                  >
                    {passMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield size={16} />}
                    Authorize Key Rotation
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
