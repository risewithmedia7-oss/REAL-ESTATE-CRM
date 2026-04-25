import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Zap, Plus, Trash2, ToggleLeft, ToggleRight, 
  Settings2, Bell, UserPlus, RefreshCcw, Loader2, AlertCircle
} from 'lucide-react';
import { automationAPI, employeeAPI } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import PageHeader from '@/components/PageHeader';
import SlideDrawer from '@/components/SlideDrawer';
import ConfirmDialog from '@/components/ConfirmDialog';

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
  const [drawerOpen, setDrawerOpen] = useState(false);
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

  // Fetch rules
  const { data: rulesData, isLoading } = useQuery({
    queryKey: ['automationRules'],
    queryFn: async () => {
      const res = await automationAPI.getAll();
      return res.data;
    },
  });

  // Fetch employees for assignment action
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
      toast({ title: 'Automation Rule Created' });
      setDrawerOpen(false);
      setFormData({ name: '', description: '', trigger: 'new_lead', triggerValue: '', action: 'notify', actionValue: '' });
    },
    onError: (err: any) => {
      toast({ 
        title: 'Error', 
        description: err.response?.data?.message || 'Failed to create rule',
        variant: 'destructive'
      });
    }
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => automationAPI.toggleStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automationRules'] });
      toast({ title: 'Rule Status Updated' });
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

  return (
    <div className="space-y-6 pb-10">
      <PageHeader 
        title="Workflow Automation" 
        subtitle="Automate your CRM tasks with custom rules and triggers."
        action={
          <button 
            onClick={() => setDrawerOpen(true)}
            className="crm-btn flex items-center gap-2"
          >
            <Plus className="h-4 w-4" /> Add Rule
          </button>
        }
      />

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : rules.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="bg-primary/10 text-primary p-4 rounded-full w-fit mx-auto mb-4">
            <Zap className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">No Automation Rules</h3>
          <p className="text-muted-foreground mt-2 max-w-md mx-auto">
            You haven't created any automation rules yet. Automate lead assignments, notifications, and more to save time.
          </p>
          <button 
            onClick={() => setDrawerOpen(true)}
            className="mt-6 crm-btn-secondary"
          >
            Create Your First Rule
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rules.map((rule: any) => (
            <div key={rule._id} className={`card p-6 border-l-4 ${rule.isActive ? 'border-l-primary' : 'border-l-muted'} transition-all hover:shadow-md`}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-foreground">{rule.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{rule.description || 'No description'}</p>
                </div>
                <button 
                  onClick={() => toggleMutation.mutate(rule._id)}
                  className={`transition-colors ${rule.isActive ? 'text-primary' : 'text-muted-foreground'}`}
                >
                  {rule.isActive ? <ToggleRight className="h-7 w-7" /> : <ToggleLeft className="h-7 w-7" />}
                </button>
              </div>

              <div className="space-y-3 py-4 border-y border-border/50 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground w-16">Trigger:</span>
                  <span className="font-medium bg-muted px-2 py-0.5 rounded text-xs">
                    {TRIGGERS.find(t => t.id === rule.trigger)?.label || rule.trigger}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground w-16">Action:</span>
                  <span className="font-medium bg-primary/10 text-primary px-2 py-0.5 rounded text-xs">
                    {ACTIONS.find(a => a.id === rule.action)?.label || rule.action}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center text-xs text-muted-foreground">
                <span>Executed {rule.executionCount || 0} times</span>
                <button 
                  onClick={() => setDeleteId(rule._id)}
                  className="p-1.5 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Side Drawer for Creating Rules */}
      <SlideDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Create Automation Rule"
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Rule Name</label>
            <input 
              type="text"
              placeholder="e.g. Auto-assign Website Leads"
              className="input-field"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Description</label>
            <textarea 
              rows={2}
              placeholder="What does this rule do?"
              className="input-field resize-none"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Trigger</label>
              <select 
                className="input-field"
                value={formData.trigger}
                onChange={(e) => setFormData({ ...formData, trigger: e.target.value })}
              >
                {TRIGGERS.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Action</label>
              <select 
                className="input-field"
                value={formData.action}
                onChange={(e) => setFormData({ ...formData, action: e.target.value })}
              >
                {ACTIONS.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
              </select>
            </div>
          </div>

          {formData.action === 'assign' && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Select Employee</label>
              <select 
                className="input-field"
                value={formData.actionValue}
                onChange={(e) => setFormData({ ...formData, actionValue: e.target.value })}
              >
                <option value="">Select an employee...</option>
                {employees.map((emp: any) => (
                  <option key={emp._id} value={emp._id}>{emp.name}</option>
                ))}
              </select>
            </div>
          )}

          {formData.action === 'notify' && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Notification Message</label>
              <input 
                type="text"
                placeholder="e.g. New lead requires attention!"
                className="input-field"
                value={formData.actionValue}
                onChange={(e) => setFormData({ ...formData, actionValue: e.target.value })}
              />
            </div>
          )}

          <div className="pt-6 border-t border-border flex gap-3">
            <button 
              onClick={() => createMutation.mutate(formData)}
              disabled={!formData.name || createMutation.isPending}
              className="flex-1 crm-btn flex items-center justify-center gap-2"
            >
              {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Rule'}
            </button>
            <button 
              onClick={() => setDrawerOpen(false)}
              className="crm-btn-secondary"
            >
              Cancel
            </button>
          </div>
        </div>
      </SlideDrawer>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Delete Rule"
        description="Are you sure you want to delete this automation rule? This action cannot be undone."
        confirmText="Delete Rule"
      />
    </div>
  );
}
