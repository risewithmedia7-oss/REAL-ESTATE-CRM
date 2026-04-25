import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  User, Mail, Phone, Shield, Lock, Building, Check, Loader2, AlertCircle, Save,
} from 'lucide-react';
import { authAPI } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import PageHeader from '@/components/PageHeader';

export default function AdminProfile() {
  const [activeTab, setActiveTab] = useState<'general' | 'security'>('general');
  const [passForm, setPassForm]   = useState({ current: '', new: '', confirm: '' });
  
  const { toast }   = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading, error } = useQuery({
    queryKey: ['admin-profile'],
    queryFn: () => authAPI.getProfile().then(res => res.data),
  });

  const updateMutation = useMutation({
    mutationFn: (data: { name: string }) => authAPI.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-profile'] });
      toast({ title: 'Profile updated', description: 'Your personal information has been saved.' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed to update profile', variant: 'destructive' }),
  });

  const passMutation = useMutation({
    mutationFn: (data: any) => authAPI.changePassword(data),
    onSuccess: () => {
      toast({ title: 'Password changed', description: 'Your password has been updated successfully.' });
      setPassForm({ current: '', new: '', confirm: '' });
    },
    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed to change password', variant: 'destructive' }),
  });

  if (isLoading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  if (error) return <div className="flex h-64 flex-col items-center justify-center gap-2 text-destructive"><AlertCircle className="h-6 w-6" /><p>Failed to load profile</p></div>;

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="Account Settings"
        subtitle="Manage your profile and security preferences"
      />

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left: Nav */}
        <div className="w-full lg:w-64 space-y-1">
          {[
            { id: 'general',  label: 'General Info', icon: User },
            { id: 'security', label: 'Security',     icon: Shield },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Right: Content */}
        <div className="flex-1 space-y-6">
          {activeTab === 'general' ? (
            <div className="space-y-6">
              {/* Profile Card */}
              <div className="card p-6 md:p-8">
                <div className="flex items-center gap-6 mb-8">
                  <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 text-primary">
                    <User className="h-10 w-10" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-foreground">{profile?.name}</h3>
                    <p className="text-sm text-muted-foreground">{profile?.role === 'superadmin' ? 'System Administrator' : 'Company Admin'}</p>
                  </div>
                </div>

                <form
                  onSubmit={e => {
                    e.preventDefault();
                    const name = (e.currentTarget.elements.namedItem('name') as HTMLInputElement).value;
                    updateMutation.mutate({ name });
                  }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-6"
                >
                  <div className="space-y-1.5">
                    <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        name="name"
                        defaultValue={profile?.name}
                        className="input-field pl-10"
                        placeholder="Your name"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        value={profile?.email}
                        disabled
                        className="input-field pl-10 bg-muted/50 cursor-not-allowed"
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">Email cannot be changed manually. Contact support.</p>
                  </div>

                  <div className="col-span-full pt-4 border-t border-border/50 flex justify-end">
                    <button
                      type="submit"
                      disabled={updateMutation.isPending}
                      className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-white transition-all hover:shadow-lg hover:shadow-primary/30 disabled:opacity-50"
                    >
                      {updateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>

              {/* Company Info */}
              <div className="card p-6 md:p-8 bg-muted/20 border-dashed">
                <div className="flex items-center gap-3 mb-6">
                  <Building className="h-5 w-5 text-primary" />
                  <h4 className="font-bold text-foreground">Company Information</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Company Name</p>
                    <p className="text-sm font-medium text-foreground">{profile?.companyId?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Subscription Plan</p>
                    <span className="badge badge-gold uppercase text-[10px] px-2 py-0.5">{profile?.companyId?.plan || 'Free'}</span>
                  </div>
                  <div className="col-span-full">
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Company Email</p>
                    <p className="text-sm font-medium text-foreground">{profile?.companyId?.email || '—'}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card p-6 md:p-8 space-y-8">
              <div className="flex items-center gap-3">
                <Lock className="h-5 w-5 text-primary" />
                <h4 className="font-bold text-foreground">Security & Password</h4>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 flex gap-4">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                <div className="text-sm text-amber-800">
                  <p className="font-semibold">Important Note</p>
                  <p className="opacity-80">Changing your password will require you to sign in again on all devices. Make sure you have access to your email.</p>
                </div>
              </div>

              <form
                onSubmit={e => {
                  e.preventDefault();
                  passMutation.mutate({ currentPassword: passForm.current, newPassword: passForm.new, confirmPassword: passForm.confirm });
                }}
                className="space-y-6 max-w-md"
              >
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Current Password</label>
                  <input
                    type="password"
                    className="input-field"
                    placeholder="••••••••"
                    value={passForm.current}
                    onChange={e => setPassForm(p => ({ ...p, current: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">New Password</label>
                  <input
                    type="password"
                    className="input-field"
                    placeholder="Minimum 8 characters"
                    value={passForm.new}
                    onChange={e => setPassForm(p => ({ ...p, new: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Confirm New Password</label>
                  <input
                    type="password"
                    className="input-field"
                    placeholder="Repeat new password"
                    value={passForm.confirm}
                    onChange={e => setPassForm(p => ({ ...p, confirm: e.target.value }))}
                    required
                  />
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={passMutation.isPending}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-white transition-all hover:shadow-lg hover:shadow-primary/30 disabled:opacity-50"
                  >
                    {passMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
