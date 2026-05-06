import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  User, Mail, Shield, Lock, Building, Check, Loader2, AlertCircle, Save,
  Fingerprint, Settings, CreditCard, ShieldAlert, ArrowRight,
  ShieldCheck, Smartphone, Globe, Key, Activity
} from 'lucide-react';
import { authAPI } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminProfile() {
  const [activeTab, setActiveTab] = useState<'general' | 'security'>('general');
  const [passForm, setPassForm]   = useState({ current: '', new: '', confirm: '' });
  
  const { toast }   = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading, error } = useQuery({
    queryKey: ['admin-profile'],
    queryFn: async () => {
        const res = await authAPI.getProfile();
        return res.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: { name: string }) => authAPI.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-profile'] });
      toast({ title: 'Success', description: 'Identity parameters successfully updated in the registry.' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Update failure.', variant: 'destructive' }),
  });

  const passMutation = useMutation({
    mutationFn: (data: any) => authAPI.changePassword(data),
    onSuccess: () => {
      toast({ title: 'Success', description: 'Security keys rotated successfully.' });
      setPassForm({ current: '', new: '', confirm: '' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Rotation failure.', variant: 'destructive' }),
  });

  if (isLoading) return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <Loader2 className="h-10 w-10 animate-spin text-[#111111]" />
        <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-[0.3em]">Synchronizing Identity...</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-10 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#111111]/5 rounded-full mb-4 border border-[#111111]/5">
            <ShieldCheck size={12} className="text-[#111111]" />
            <span className="text-[10px] font-bold text-[#111111] uppercase tracking-wider">Identity Management</span>
          </div>
          <h1 className="text-4xl font-semibold text-[#111111] tracking-tight mb-2">
            Profile <span className="text-[#9ca3af] font-medium italic">Protocol</span>
          </h1>
          <p className="text-sm text-[#6b7280] font-medium uppercase tracking-[0.1em]">
            Institutional credential and access control management
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-10">
        
        {/* Sidebar Nav */}
        <div className="space-y-2">
          {[
            { id: 'general',  label: 'General Access', icon: User, desc: 'Identity parameters' },
            { id: 'security', label: 'Security Node', icon: Shield, desc: 'Protocol rotation' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full group text-left px-8 py-6 rounded-[24px] transition-all duration-300 border ${
                activeTab === tab.id
                  ? 'bg-[#111111] text-white border-[#111111] shadow-lg shadow-black/10'
                  : 'bg-white border-[#f3f4f6] text-[#6b7280] hover:bg-[#f9fafb] hover:text-[#111111]'
              }`}
            >
              <div className="flex items-center gap-4 mb-1">
                <tab.icon size={16} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
                <span className="text-[11px] font-bold uppercase tracking-widest">{tab.label}</span>
              </div>
              <p className={`text-[9px] font-bold uppercase tracking-wider ${activeTab === tab.id ? 'text-white/40' : 'text-[#9ca3af]'}`}>
                {tab.desc}
              </p>
            </button>
          ))}

          <div className="mt-10 p-8 rounded-[32px] bg-[#f9fafb] border border-[#f3f4f6]">
             <div className="flex items-center gap-3 mb-4 text-[#111111]">
                <Activity size={16} />
                <span className="text-[10px] font-bold uppercase tracking-widest">System Status</span>
             </div>
             <p className="text-[9px] text-[#9ca3af] font-bold leading-relaxed uppercase tracking-widest">
                Authenticated as: <span className="text-[#111111]">{profile?.role?.toUpperCase()}</span>
             </p>
          </div>
        </div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {activeTab === 'general' ? (
            <motion.div
              key="general"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="wm-form-panel">
                <div className="flex flex-col md:flex-row items-center gap-10 mb-12">
                   <div className="relative">
                      <div className="w-24 h-24 rounded-full bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center text-3xl font-bold text-[#111111] font-display">
                        {profile?.name?.charAt(0)}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#111111] text-white flex items-center justify-center border-4 border-white">
                        <Fingerprint size={14} />
                      </div>
                   </div>
                   <div className="text-center md:text-left">
                      <h3 className="text-2xl font-bold text-[#111111] tracking-tight">{profile?.name}</h3>
                      <div className="flex items-center gap-3 mt-2 justify-center md:justify-start">
                         <span className="px-3 py-1 rounded-full bg-[#111111]/5 border border-[#111111]/10 text-[9px] font-bold text-[#111111] uppercase tracking-wider">
                           {profile?.role || 'Executive'}
                         </span>
                         <span className="text-[9px] font-bold text-[#9ca3af] uppercase tracking-widest">Security Level 4</span>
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
                        <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Identity Designation</label>
                        <input
                            name="name"
                            defaultValue={profile?.name}
                            className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                            placeholder="ADMINISTRATOR_NAME"
                        />
                    </div>
                    <div className="space-y-2 opacity-60">
                        <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Registry Link (Email)</label>
                        <input
                            value={profile?.email}
                            disabled
                            className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-[#f3f4f6] text-sm font-medium cursor-not-allowed italic"
                        />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-[#f3f4f6]">
                      <button
                        type="submit"
                        disabled={updateMutation.isPending}
                        className="wm-submit w-full gap-3"
                      >
                        {updateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save size={16} />}
                        Sync Identity
                      </button>
                  </div>
                </form>
              </div>

              {/* Organization Info */}
              <div className="wm-form-panel relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-[#f9fafb] -mr-32 -mt-32 rounded-full pointer-events-none group-hover:scale-110 transition-transform duration-700" />
                  
                  <div className="relative z-10">
                      <div className="flex items-center gap-6 mb-10">
                        <div className="w-14 h-14 rounded-2xl bg-[#f9fafb] border border-[#f3f4f6] text-[#111111] flex items-center justify-center">
                            <Building size={20} />
                        </div>
                        <div>
                            <h4 className="text-lg font-bold text-[#111111] tracking-tight leading-tight">Organizational Node</h4>
                            <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-widest mt-1">Institutional Association Parameters</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                        <div className="space-y-1">
                            <p className="text-[9px] font-bold text-[#9ca3af] uppercase tracking-widest">Entity Name</p>
                            <p className="text-lg font-bold text-[#111111]">{profile?.companyId?.name || 'Unlinked Entity'}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[9px] font-bold text-[#9ca3af] uppercase tracking-widest">Active Plan</p>
                            <p className="text-lg font-bold text-[#111111]">{profile?.companyId?.plan?.toUpperCase() || 'STANDARD'} PROTOCOL</p>
                        </div>
                      </div>

                      <div className="mt-10 pt-8 border-t border-[#f3f4f6] flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-[0.2em]">Deployment: Active</span>
                         </div>
                         <button className="text-[10px] font-bold text-[#111111] uppercase tracking-widest flex items-center gap-3 hover:translate-x-2 transition-transform">
                            Manage Workspace <ArrowRight size={14} />
                         </button>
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
              className="wm-form-panel"
            >
              <div className="flex items-center gap-6 mb-12">
                <div className="w-14 h-14 rounded-2xl bg-[#f9fafb] border border-[#f3f4f6] text-[#111111] flex items-center justify-center">
                  <Lock size={20} />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-[#111111] tracking-tight leading-tight">Security Protocol</h4>
                  <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-widest mt-1">Rotate administrative access keys</p>
                </div>
              </div>

              <div className="p-8 rounded-[24px] bg-red-50 border border-red-100 mb-10 space-y-3">
                  <div className="flex items-center gap-3 text-red-500">
                    <ShieldAlert size={16} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Protocol Alert</span>
                  </div>
                  <p className="text-[10px] text-red-700/60 font-bold uppercase tracking-widest leading-relaxed">
                    Initiating a key rotation will terminate all active session nodes. Ensure communication channels are verified.
                  </p>
              </div>

              <form
                onSubmit={e => {
                  e.preventDefault();
                  passMutation.mutate({ currentPassword: passForm.current, newPassword: passForm.new, confirmPassword: passForm.confirm });
                }}
                className="space-y-8 max-w-xl"
              >
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Existing Key</label>
                  <input
                    type="password"
                    className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                    placeholder="••••••••"
                    value={passForm.current}
                    onChange={e => setPassForm(p => ({ ...p, current: e.target.value }))}
                    required
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">New Protocol Key</label>
                    <input
                        type="password"
                        className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                        placeholder="MIN 8 CHARS"
                        value={passForm.new}
                        onChange={e => setPassForm(p => ({ ...p, new: e.target.value }))}
                        required
                    />
                    </div>
                    <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Verify Key</label>
                    <input
                        type="password"
                        className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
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
                      className="wm-submit w-full gap-3"
                    >
                      {passMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield size={16} />}
                      Authorize Rotation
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
