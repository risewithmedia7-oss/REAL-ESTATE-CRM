import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Zap, Plus, Trash2, ToggleLeft, ToggleRight, 
  Bell, UserPlus, RefreshCcw, Loader2, AlertCircle,
  Cpu, ArrowRight, Shield, Activity, X
} from 'lucide-react';
import { automationAPI, employeeAPI } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import ConfirmDialog from '@/components/ConfirmDialog';
import { motion, AnimatePresence } from 'framer-motion';

const TRIGGERS = [
  { id: 'new_lead',      label: 'New Lead Created', icon: UserPlus },
  { id: 'status_change', label: 'Lead Status Changed', icon: RefreshCcw },
  { id: 'inactivity',    label: 'Lead Inactivity', icon: Bell },
  { id: 'lead_score',    label: 'Lead Score Threshold', icon: Zap },
];

const ACTIONS = [
  { id: 'assign',        label: 'Assign to Employee', icon: UserPlus },
  { id: 'notify',        label: 'Send Notification', icon: Bell },
  { id: 'update_status', label: 'Update Lead Status', icon: RefreshCcw },
  { id: 'send_reminder', label: 'Send Reminder Email', icon: Bell },
];

export default function AdminAutomation() {
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    trigger: 'new_lead',
    triggerValue: '',
    action: 'notify',
    actionValue: '',
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: rulesData, isLoading, error } = useQuery({
    queryKey: ['automationRules'],
    queryFn: async () => {
      const res = await automationAPI.getAll();
      return res.data;
    },
  });

  const { data: employeesData } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const res = await employeeAPI.getAll();
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => automationAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automationRules'] });
      toast({ title: 'Success', description: 'New automation rule added.' });
      setShowModal(false);
      setFormData({ name: '', description: '', trigger: 'new_lead', triggerValue: '', action: 'notify', actionValue: '' });
    },
    onError: (err: any) => {
      toast({ 
        title: 'Error', 
        description: err.response?.data?.message || 'Failed to initialize rule',
        variant: 'destructive'
      });
    }
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => automationAPI.toggleStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automationRules'] });
      toast({ title: 'Status Updated' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => automationAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automationRules'] });
      toast({ title: 'Rule Deleted' });
      setDeleteId(null);
    }
  });

  const rules = Array.isArray(rulesData?.data) ? rulesData.data : [];
  const employees = Array.isArray(employeesData) ? employeesData : [];

  if (isLoading) return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-gold" />
        <p className="text-sm font-medium text-secondary-lux uppercase tracking-wider">Loading Automation...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="bg-surface border border-border p-8 rounded-[24px] text-center space-y-4 max-w-sm shadow-sm">
        <AlertCircle className="h-10 w-10 text-red-500 mx-auto" />
        <p className="font-display text-xl text-primary-lux font-semibold">Data Unavailable</p>
        <p className="text-sm text-secondary-lux">We encountered an issue while retrieving automation rules.</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary-lux mb-2">
            Automation Rules
          </h1>
          <p className="text-secondary-lux">
            Streamline workflows with automated triggers and actions.
          </p>
        </div>
        
        <button 
          onClick={() => setShowModal(true)}
          className="btn btn-primary"
        >
          <Plus size={16} /> Add Rule
        </button>
      </div>

      <AnimatePresence mode="popLayout">
        {rules.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface border border-border rounded-[24px] p-16 text-center shadow-xs"
          >
            <div className="w-16 h-16 rounded-full bg-surface-soft flex items-center justify-center mx-auto mb-6">
              <Cpu className="h-8 w-8 text-secondary-lux" strokeWidth={1.5} />
            </div>
            <p className="font-display text-xl font-bold text-primary-lux mb-2">No active rules</p>
            <p className="text-secondary-lux text-sm mb-6">Create your first automation rule to streamline your workflow.</p>
            <button 
              onClick={() => setShowModal(true)}
              className="btn btn-primary mx-auto"
            >
              Create Rule
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {rules.map((rule: any, i: number) => (
              <motion.div 
                key={rule._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
                className={`bg-surface p-6 rounded-[24px] shadow-xs transition-all duration-300 relative overflow-hidden group ${rule.isActive ? 'border border-border' : 'border border-dashed border-border opacity-70 grayscale-[0.3]'}`}
              >
                {rule.isActive && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-gold" />
                )}
                
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-1">
                    <h3 className="font-display font-bold text-primary-lux truncate group-hover:text-gold transition-colors">{rule.name}</h3>
                    <p className="text-xs text-secondary-lux line-clamp-2">{rule.description || 'No description provided'}</p>
                  </div>
                  <button 
                    onClick={() => toggleMutation.mutate(rule._id)}
                    className={`transition-colors hover:scale-105 active:scale-95 ${rule.isActive ? 'text-gold' : 'text-muted-lux'}`}
                  >
                    {rule.isActive ? <ToggleRight size={32} strokeWidth={1.5} /> : <ToggleLeft size={32} strokeWidth={1.5} />}
                  </button>
                </div>

                <div className="flex flex-col gap-4 py-6 border-y border-border mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-lg bg-surface-soft border border-border flex items-center justify-center shrink-0">
                      <Activity size={14} className="text-secondary-lux" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] text-muted-lux uppercase font-semibold tracking-wider mb-0.5">When</p>
                      <p className="text-sm font-medium text-primary-lux truncate">{TRIGGERS.find(t => t.id === rule.trigger)?.label || rule.trigger}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-lg bg-gold-soft border border-gold-light flex items-center justify-center shrink-0">
                      <ArrowRight size={14} className="text-gold" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] text-muted-lux uppercase font-semibold tracking-wider mb-0.5">Do</p>
                      <p className="text-sm font-medium text-primary-lux truncate">{ACTIONS.find(a => a.id === rule.action)?.label || rule.action}</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Shield size={14} className="text-muted-lux" />
                    <span className="text-[10px] text-secondary-lux font-semibold uppercase tracking-wider">Run count: {rule.executionCount || 0}</span>
                  </div>
                  <button 
                    onClick={() => setDeleteId(rule._id)}
                    className="w-8 h-8 rounded-md flex items-center justify-center text-muted-lux hover:bg-red-50 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Delete Rule"
        description="This action will permanently remove this automation rule."
        confirmText="Delete Rule"
      />

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setShowModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-surface border border-border rounded-2xl shadow-xl flex flex-col"
            >
              <div className="px-8 py-6 border-b border-border flex items-center justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold text-primary-lux">Add Automation</h2>
                  <p className="text-sm text-secondary-lux mt-1">Configure a new automated workflow.</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-10 h-10 rounded-full bg-surface-soft flex items-center justify-center text-secondary-lux hover:text-primary-lux transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="section-label">Rule Name *</label>
                  <input 
                    type="text"
                    placeholder="e.g. New Lead Welcome"
                    className="lux-input w-full"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="section-label">Description</label>
                  <textarea 
                    rows={3}
                    placeholder="Describe what this rule does..."
                    className="lux-input w-full resize-y"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="section-label">When</label>
                    <div className="relative">
                      <select 
                        className="lux-input w-full appearance-none pr-10"
                        value={formData.trigger}
                        onChange={(e) => setFormData({ ...formData, trigger: e.target.value })}
                      >
                        {TRIGGERS.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted-lux">
                        <Zap size={16} />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="section-label">Do</label>
                    <div className="relative">
                      <select 
                        className="lux-input w-full appearance-none pr-10"
                        value={formData.action}
                        onChange={(e) => setFormData({ ...formData, action: e.target.value })}
                      >
                        {ACTIONS.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted-lux">
                        <Activity size={16} />
                      </div>
                    </div>
                  </div>
                </div>

                {formData.action === 'assign' && (
                  <div className="space-y-2">
                    <label className="section-label">Assign To</label>
                    <div className="relative">
                      <select 
                        className="lux-input w-full appearance-none pr-10"
                        value={formData.actionValue}
                        onChange={(e) => setFormData({ ...formData, actionValue: e.target.value })}
                      >
                        <option value="">Select Employee...</option>
                        {employees.map((emp: any) => (
                          <option key={emp._id} value={emp._id}>{emp.name}</option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted-lux">
                        <UserPlus size={16} />
                      </div>
                    </div>
                  </div>
                )}

                {formData.action === 'notify' && (
                  <div className="space-y-2">
                    <label className="section-label">Notification Message</label>
                    <div className="relative">
                      <Bell className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-lux" />
                      <input 
                        type="text"
                        placeholder="e.g. New lead requires attention."
                        className="lux-input w-full pl-10"
                        value={formData.actionValue}
                        onChange={(e) => setFormData({ ...formData, actionValue: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                <div className="flex gap-4 pt-6 border-t border-border">
                  <button 
                    onClick={() => setShowModal(false)}
                    className="flex-1 btn btn-ghost"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={() => createMutation.mutate(formData)}
                    disabled={!formData.name || createMutation.isPending}
                    className="flex-[2] btn btn-primary flex items-center justify-center gap-2"
                  >
                    {createMutation.isPending ? <Loader2 className="animate-spin w-4 h-4" /> : <Shield size={16} />}
                    Save Rule
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
