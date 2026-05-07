import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  User, Mail, Phone, Lock, Shield, Save, Loader2,
  ShieldAlert, Fingerprint, ShieldCheck, Activity,
  ArrowRight, Home, Calendar, Heart
} from 'lucide-react';
import { userAPI } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useUserAuth } from '@/components/UserAuthContext';

export default function CustomerProfile() {
  const [activeTab, setActiveTab] = useState<'general' | 'security'>('general');
  const [passForm, setPassForm] = useState({ current: '', new: '', confirm: '' });

  const { toast } = useToast();
  const { user } = useUserAuth();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['customer-profile'],
    queryFn: async () => {
      const res = await userAPI.getProfile();
      return res.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: { name: string; phone: string }) => userAPI.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-profile'] });
      toast({ title: 'Profile Updated', description: 'Your information has been saved successfully.' });
    },
    onError: (e: any) =>
      toast({ title: 'Update Failed', description: e.response?.data?.message ?? 'Could not update profile.', variant: 'destructive' }),
  });

  if (isLoading) return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <Loader2 className="h-10 w-10 animate-spin text-[#111111]" />
        <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-[0.3em]">Loading profile...</p>
      </div>
    </div>
  );

  const displayName = profile?.name || user?.name || 'User';
  const initials = displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="space-y-10 pb-20">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#111111]/5 rounded-full mb-4 border border-[#111111]/5">
            <ShieldCheck size={12} className="text-[#111111]" />
            <span className="text-[10px] font-bold text-[#111111] uppercase tracking-wider">My Account</span>
          </div>
          <h1 className="text-4xl font-semibold text-[#111111] tracking-tight mb-2">
            Profile <span className="text-[#9ca3af] font-medium italic">Settings</span>
          </h1>
          <p className="text-sm text-[#6b7280] font-medium uppercase tracking-[0.1em]">
            Manage your personal information and security
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-10">

        {/* Sidebar */}
        <div className="space-y-2">
          {[
            { id: 'general', label: 'Personal Info', icon: User, desc: 'Name, email & phone' },
            { id: 'security', label: 'Security', icon: Shield, desc: 'Change password' },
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

          {/* Quick Stats */}
          <div className="mt-8 p-7 rounded-[28px] bg-[#f9fafb] border border-[#f3f4f6] space-y-4">
            <div className="flex items-center gap-3 text-[#111111] mb-3">
              <Activity size={14} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Account Summary</span>
            </div>
            {[
              { icon: Home, label: 'Properties Viewed', value: '12' },
              { icon: Heart, label: 'Saved Listings', value: '4' },
              { icon: Calendar, label: 'Site Visits', value: '2' },
            ].map(stat => (
              <div key={stat.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#9ca3af]">
                  <stat.icon size={12} />
                  <span className="text-[9px] font-bold uppercase tracking-wider">{stat.label}</span>
                </div>
                <span className="text-[13px] font-bold text-[#111111]">{stat.value}</span>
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
              className="space-y-8"
            >
              <div className="wm-form-panel">
                {/* Avatar + name */}
                <div className="flex flex-col md:flex-row items-center gap-10 mb-12">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center text-3xl font-bold text-[#111111]">
                      {initials}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#111111] text-white flex items-center justify-center border-4 border-white">
                      <Fingerprint size={14} />
                    </div>
                  </div>
                  <div className="text-center md:text-left">
                    <h3 className="text-2xl font-bold text-[#111111] tracking-tight">{displayName}</h3>
                    <div className="flex items-center gap-3 mt-2 justify-center md:justify-start">
                      <span className="px-3 py-1 rounded-full bg-[#111111]/5 border border-[#111111]/10 text-[9px] font-bold text-[#111111] uppercase tracking-wider">
                        {profile?.role || 'Client'}
                      </span>
                      <span className="text-[9px] font-bold text-[#9ca3af] uppercase tracking-widest">Verified Member</span>
                    </div>
                  </div>
                </div>

                <form
                  onSubmit={e => {
                    e.preventDefault();
                    const el = e.currentTarget.elements;
                    const name = (el.namedItem('name') as HTMLInputElement).value;
                    const phone = (el.namedItem('phone') as HTMLInputElement).value;
                    updateMutation.mutate({ name, phone });
                  }}
                  className="space-y-8"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1 flex items-center gap-2">
                        <User size={10} /> Full Name
                      </label>
                      <input
                        name="name"
                        defaultValue={profile?.name}
                        className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                        placeholder="Your full name"
                        required
                      />
                    </div>
                    <div className="space-y-2 opacity-60">
                      <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1 flex items-center gap-2">
                        <Mail size={10} /> Email Address
                      </label>
                      <input
                        value={profile?.email || user?.email || ''}
                        disabled
                        className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-[#f3f4f6] text-sm font-medium cursor-not-allowed italic"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1 flex items-center gap-2">
                        <Phone size={10} /> Phone Number
                      </label>
                      <input
                        name="phone"
                        defaultValue={profile?.phone || user?.phone || ''}
                        className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                        placeholder="+91 00000 00000"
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
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>

              {/* Membership Card */}
              <div className="wm-form-panel relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#f9fafb] -mr-32 -mt-32 rounded-full pointer-events-none group-hover:scale-110 transition-transform duration-700" />
                <div className="relative z-10">
                  <div className="flex items-center gap-6 mb-8">
                    <div className="w-14 h-14 rounded-2xl bg-[#f9fafb] border border-[#f3f4f6] text-[#111111] flex items-center justify-center">
                      <ShieldCheck size={20} />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-[#111111] tracking-tight">Membership Status</h4>
                      <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-widest mt-1">Your portal access level</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                    <div className="space-y-1">
                      <p className="text-[9px] font-bold text-[#9ca3af] uppercase tracking-widest">Account Type</p>
                      <p className="text-lg font-bold text-[#111111]">{(profile?.role || 'client').toUpperCase()}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[9px] font-bold text-[#9ca3af] uppercase tracking-widest">Member Since</p>
                      <p className="text-lg font-bold text-[#111111]">
                        {profile?.createdAt ? new Date(profile.createdAt).getFullYear() : '2025'}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[9px] font-bold text-[#9ca3af] uppercase tracking-widest">Access Level</p>
                      <p className="text-lg font-bold text-[#111111]">Standard</p>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-[#f3f4f6] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-[0.2em]">Account Active</span>
                    </div>
                    <button className="text-[10px] font-bold text-[#111111] uppercase tracking-widest flex items-center gap-3 hover:translate-x-2 transition-transform">
                      View Listings <ArrowRight size={14} />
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
                  <h4 className="text-xl font-bold text-[#111111] tracking-tight">Change Password</h4>
                  <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-widest mt-1">Keep your account secure</p>
                </div>
              </div>

              <div className="p-8 rounded-[24px] bg-amber-50 border border-amber-100 mb-10 space-y-3">
                <div className="flex items-center gap-3 text-amber-600">
                  <ShieldAlert size={16} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Security Notice</span>
                </div>
                <p className="text-[10px] text-amber-700/70 font-bold uppercase tracking-widest leading-relaxed">
                  Changing your password will log you out of all active sessions.
                </p>
              </div>

              <form
                onSubmit={e => {
                  e.preventDefault();
                  // User password change — extend userAPI if needed
                  toast({ title: 'Feature Coming Soon', description: 'Password change will be available shortly.' });
                }}
                className="space-y-8 max-w-xl"
              >
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Current Password</label>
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
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">New Password</label>
                    <input
                      type="password"
                      className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                      placeholder="Min 8 characters"
                      value={passForm.new}
                      onChange={e => setPassForm(p => ({ ...p, new: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest ml-1">Confirm Password</label>
                    <input
                      type="password"
                      className="w-full h-14 px-6 rounded-2xl bg-[#f9fafb] border border-transparent focus:bg-white focus:border-[#111111] outline-none text-sm font-medium transition-all"
                      placeholder="Repeat new password"
                      value={passForm.confirm}
                      onChange={e => setPassForm(p => ({ ...p, confirm: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="pt-8">
                  <button type="submit" className="wm-submit w-full gap-3">
                    <Shield size={16} />
                    Update Password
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
