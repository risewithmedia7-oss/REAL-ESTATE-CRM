import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  Shield, User, Mail, Key, Fingerprint, 
  Search, ShieldAlert, Lock, Loader2, 
  Activity, Eye, EyeOff, Terminal, 
  ArrowUpRight, Command, Trash2, X,
  AlertTriangle, ShieldX
} from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { superadminAPI } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';

interface Identity {
  _id: string;
  name: string;
  email: string;
  role: string;
  password?: string;
  type: 'Staff/Admin' | 'Client/User';
  createdAt: string;
}

export default function SuperAdminIdentities() {
  const [searchTerm, setSearchTerm] = useState('');
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; type: string; name: string } | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: identities, isLoading } = useQuery({
    queryKey: ['superadmin', 'identities'],
    queryFn: async () => {
      const res = await superadminAPI.getIdentities();
      return res.data.data || [];
    }
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id, type }: { id: string; type: string }) => superadminAPI.deleteIdentity(id, type),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin', 'identities'] });
      toast({ title: 'Purge Successful', description: 'The identity has been permanently removed from the registry.' });
      setDeleteConfirm(null);
    },
    onError: (err: any) => {
      toast({ 
        title: 'Purge Failed', 
        description: err.response?.data?.message || 'Unauthorized action or registry error.', 
        variant: 'destructive' 
      });
      setDeleteConfirm(null);
    }
  });

  const togglePassword = (id: string) => {
    setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredIdentities = identities?.filter((id: Identity) => 
    id.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    id.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    id._id.includes(searchTerm)
  );

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8">
      <div className="relative">
        <Loader2 className="h-12 w-12 animate-spin text-[#C9A96E]" />
        <div className="absolute inset-0 bg-[#C9A96E]/20 blur-xl rounded-full animate-pulse" />
      </div>
      <p className="text-[10px] tracking-[0.4em] text-[#8A8578] uppercase font-bold animate-pulse">Decrypting Identity Registry...</p>
    </div>
  );

  return (
    <div className="min-h-screen space-y-12 pb-32 max-w-[1600px] mx-auto px-8 md:px-12 relative overflow-hidden">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 pt-12 relative z-10">
        <div className="flex items-center gap-8">
          <div className="w-20 h-20 rounded-[28px] bg-[#1E2235] border border-white/5 shadow-2xl flex items-center justify-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-[#C9A96E]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <Terminal size={32} className="text-[#C9A96E] relative z-10" />
          </div>
          <div>
            <h1 className="text-6xl font-display text-[#1E2235] tracking-tighter leading-tight">
              Identity_<span className="italic text-[#8A8578]">Vault</span>
            </h1>
            <p className="text-[11px] text-[#8A8578] tracking-[0.4em] uppercase font-bold mt-2 flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-[#C9A96E] animate-pulse" />
              Institutional Credential Management
            </p>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-[#8A8578] group-hover:text-[#C9A96E] transition-colors" size={20} />
            <input 
              type="text"
              placeholder="Search registry..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-72 h-16 pl-14 pr-8 rounded-[20px] bg-white border border-[rgba(201,169,110,0.15)] focus:border-[#C9A96E] focus:ring-4 focus:ring-[#C9A96E]/5 outline-none text-[13px] font-medium text-[#1E2235] transition-all placeholder:text-[#8A8578]/50 shadow-sm"
            />
          </div>
          <div className="h-14 w-px bg-[rgba(201,169,110,0.15)] hidden sm:block" />
          <div className="flex flex-col items-end gap-2">
             <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-red-50 border border-red-100 shadow-sm">
                <ShieldAlert size={16} className="text-red-500" />
                <span className="text-[11px] font-bold text-red-600 uppercase tracking-[0.2em]">Elevated Privileges</span>
             </div>
             <p className="text-[10px] text-[#8A8578] uppercase font-bold tracking-widest opacity-40">Auth: Root_Superadmin</p>
          </div>
        </div>
      </div>

      {/* Identity Table */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[40px] border border-[rgba(201,169,110,0.15)] overflow-hidden shadow-[0_20px_60px_-15px_rgba(30,34,53,0.08)] relative z-10"
      >
        <div className="px-12 py-10 border-b border-[rgba(201,169,110,0.1)] flex items-center justify-between bg-[#F5F0E8]/30">
          <div className="flex items-center gap-4">
             <Activity size={20} className="text-[#C9A96E] animate-pulse" />
             <span className="text-[11px] font-bold text-[#1E2235] tracking-[0.2em] uppercase">Active Session Records: {identities?.length || 0}</span>
          </div>
          <div className="flex items-center gap-3">
             <Lock size={14} className="text-[#8A8578]" />
             <span className="text-[10px] text-[#8A8578] uppercase font-bold tracking-[0.4em]">Encrypted Data Pool</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#F5F0E8]/20 border-b border-[rgba(201,169,110,0.1)]">
                <th className="px-12 py-8 text-[11px] font-bold uppercase tracking-[0.4em] text-[#8A8578]">Identification</th>
                <th className="px-12 py-8 text-[11px] font-bold uppercase tracking-[0.4em] text-[#8A8578]">Registry Link</th>
                <th className="px-12 py-8 text-[11px] font-bold uppercase tracking-[0.4em] text-[#8A8578]">Security Hash</th>
                <th className="px-12 py-8 text-[11px] font-bold uppercase tracking-[0.4em] text-[#8A8578]">Clearance</th>
                <th className="px-12 py-8 text-[11px] font-bold uppercase tracking-[0.4em] text-[#8A8578] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(201,169,110,0.1)]">
              <AnimatePresence>
                {filteredIdentities?.map((id: Identity, i: number) => (
                  <motion.tr
                    key={id._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="group hover:bg-[#F5F0E8]/10 transition-colors duration-500"
                  >
                    <td className="px-12 py-10">
                      <div className="flex items-center gap-6">
                        <div className="w-14 h-14 rounded-2xl bg-white border border-[rgba(201,169,110,0.15)] flex items-center justify-center text-[#8A8578] group-hover:text-[#C9A96E] group-hover:border-[#C9A96E] transition-all shadow-sm">
                          <Fingerprint size={24} strokeWidth={1.5} />
                        </div>
                        <div className="space-y-1">
                          <p className="font-display text-xl text-[#1E2235] group-hover:text-[#C9A96E] transition-colors leading-none">{id.name}</p>
                          <p className="text-[10px] text-[#8A8578] font-bold tracking-widest font-mono mt-1 opacity-60">ID: {id._id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-12 py-10">
                      <div className="space-y-1">
                        <p className="text-[14px] text-[#1E2235] font-medium tracking-tight">{id.email}</p>
                        <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest flex items-center gap-2">
                           <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Active Node
                        </p>
                      </div>
                    </td>
                    <td className="px-12 py-10">
                      <div className="flex items-center gap-4 group/pass max-w-[200px]">
                        <div className="relative flex-1 truncate">
                          <span className="font-mono text-[10px] tracking-widest text-[#8A8578] opacity-60 group-hover/pass:opacity-100 transition-opacity">
                            {visiblePasswords[id._id] ? (id.password || 'HASHED_SECRET') : '••••••••••••••••'}
                          </span>
                        </div>
                        <button 
                          onClick={() => togglePassword(id._id)}
                          className="p-2 rounded-xl bg-white border border-[rgba(201,169,110,0.1)] text-[#8A8578] hover:text-[#C9A96E] hover:border-[#C9A96E] transition-all shadow-sm"
                        >
                          {visiblePasswords[id._id] ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </td>
                    <td className="px-12 py-10">
                       <div className="inline-flex flex-col items-start">
                          <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] border shadow-sm ${
                            id.type === 'Staff/Admin' ? 'bg-[#1E2235] border-[#1E2235] text-[#C9A96E]' : 'bg-white border-[rgba(201,169,110,0.15)] text-[#1E2235]'
                          }`}>
                            {id.type}
                          </span>
                          <span className="text-[9px] text-[#8A8578] font-bold uppercase tracking-widest mt-2 ml-1">{id.role}</span>
                       </div>
                    </td>
                    <td className="px-12 py-10 text-right">
                       <button 
                        onClick={() => setDeleteConfirm({ id: id._id, type: id.type, name: id.name })}
                        className="p-3 rounded-2xl text-[#8A8578] hover:bg-red-50 hover:text-red-600 hover:border-red-100 border border-transparent transition-all"
                        title="Purge Identity"
                       >
                          <Trash2 size={20} strokeWidth={1.5} />
                       </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-12 py-10 bg-[#F5F0E8]/10 border-t border-[rgba(201,169,110,0.1)] flex items-center justify-between">
           <div className="flex items-center gap-10">
              <div className="flex items-center gap-3">
                 <div className="w-1.5 h-1.5 rounded-full bg-[#C9A96E] animate-pulse" />
                 <span className="text-[10px] font-bold text-[#8A8578] uppercase tracking-[0.3em]">AES-256-Audit_Enabled</span>
              </div>
              <div className="flex items-center gap-3">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                 <span className="text-[10px] font-bold text-[#8A8578] uppercase tracking-[0.3em]">Link_State: Secure</span>
              </div>
           </div>
           <p className="text-[10px] text-[#8A8578] font-bold uppercase tracking-[0.5em] opacity-40">System_Vault_v2.1.0</p>
        </div>
      </motion.div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirm(null)}
              className="absolute inset-0 bg-[#1E2235]/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-[500px] bg-white rounded-[40px] shadow-2xl overflow-hidden border border-red-100"
            >
              <div className="p-12 text-center">
                <div className="w-20 h-20 bg-red-50 rounded-[28px] flex items-center justify-center mx-auto mb-8 border border-red-100 text-red-500">
                  <ShieldX size={40} strokeWidth={1.5} />
                </div>
                <h3 className="text-3xl font-display text-[#1E2235] mb-4">Purge Identity?</h3>
                <p className="text-[#8A8578] font-body text-base leading-relaxed mb-10">
                  You are about to permanently remove <span className="text-red-600 font-bold">{deleteConfirm.name}</span> from the Estately registry. This action cannot be reversed.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setDeleteConfirm(null)}
                    className="h-16 rounded-2xl border border-[rgba(201,169,110,0.2)] text-[#1E2235] font-bold uppercase tracking-widest text-[11px] hover:bg-[#F5F0E8] transition-all"
                  >
                    Abort Access
                  </button>
                  <button 
                    onClick={() => deleteMutation.mutate({ id: deleteConfirm.id, type: deleteConfirm.type })}
                    disabled={deleteMutation.isPending}
                    className="h-16 rounded-2xl bg-red-600 text-white font-bold uppercase tracking-widest text-[11px] hover:bg-red-700 transition-all shadow-lg shadow-red-500/20 flex items-center justify-center gap-3"
                  >
                    {deleteMutation.isPending ? <Loader2 className="animate-spin" size={18} /> : (
                      <>
                        <Trash2 size={18} />
                        Confirm Purge
                      </>
                    )}
                  </button>
                </div>
              </div>
              <div className="bg-red-50 py-4 px-12 border-t border-red-100">
                 <p className="text-[10px] text-red-400 font-bold uppercase tracking-[0.2em]">Security Protocol 11-B Active</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
