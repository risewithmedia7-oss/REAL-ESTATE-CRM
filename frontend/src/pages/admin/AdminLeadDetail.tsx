import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Phone, Mail, MapPin, Calendar, User, Building2,
  TrendingUp, Clock, Flame, PhoneCall, FileText, Handshake,
  ChevronRight, Loader2, AlertCircle, CheckCircle, XCircle,
} from 'lucide-react';
import { leadAPI, employeeAPI } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import SlideDrawer from '@/components/SlideDrawer';

const STAGE_ORDER = [
  'Initial Interest', 'Contacted', 'Site Visit Scheduled',
  'Site Visit Completed', 'Negotiation', 'Deal Created', 'Closed',
];

const PRIORITY_STYLE: Record<string, string> = {
  Hot: 'bg-red-100 text-red-700 border-red-200',
  Warm: 'bg-amber-100 text-amber-700 border-amber-200',
  Cold: 'bg-blue-100 text-blue-700 border-blue-200',
};

const ACTIVITY_ICON: Record<string, any> = {
  call: PhoneCall, note: FileText, stage_change: ChevronRight,
  deal_created: Handshake, assignment: User, visit: MapPin, status_change: CheckCircle,
};

function fmt(date: string) {
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function AdminLeadDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [callDrawer, setCallDrawer] = useState(false);
  const [noteDrawer, setNoteDrawer] = useState(false);
  const [convertDrawer, setConvertDrawer] = useState(false);
  const [callForm, setCallForm] = useState({ outcome: 'Follow Up', notes: '', nextFollowUpDate: '', duration: '' });
  const [noteText, setNoteText] = useState('');
  const [dealForm, setDealForm] = useState({ dealName: '', dealValue: '', commissionPercent: '2' });

  const { data: lead, isLoading, error } = useQuery({
    queryKey: ['lead', id],
    queryFn: () => leadAPI.getById(id!).then(r => r.data?.data ?? r.data),
  });

  const { data: empData } = useQuery({
    queryKey: ['employees'],
    queryFn: () => employeeAPI.getAll().then(r => r.data?.data ?? r.data),
  });
  const employees = Array.isArray(empData) ? empData : (empData?.employees ?? []);

  const invalidate = () => qc.invalidateQueries({ queryKey: ['lead', id] });

  const stageMutation = useMutation({
    mutationFn: (stage: string) => leadAPI.updateStage(id!, stage),
    onSuccess: () => { invalidate(); toast({ title: 'Stage updated' }); },
    onError: () => toast({ title: 'Error', variant: 'destructive', description: 'Failed to update stage' }),
  });

  const callMutation = useMutation({
    mutationFn: (data: any) => leadAPI.addCallLog(id!, data),
    onSuccess: () => {
      invalidate(); setCallDrawer(false); setCallForm({ outcome: 'Follow Up', notes: '', nextFollowUpDate: '', duration: '' });
      toast({ title: 'Call logged successfully' });
    },
    onError: (e: any) => toast({ title: 'Error', variant: 'destructive', description: e.response?.data?.message ?? 'Failed to log call' }),
  });

  const noteMutation = useMutation({
    mutationFn: (notes: string) => leadAPI.addNote(id!, notes),
    onSuccess: () => { invalidate(); setNoteDrawer(false); setNoteText(''); toast({ title: 'Note added' }); },
    onError: () => toast({ title: 'Error', variant: 'destructive', description: 'Failed to add note' }),
  });

  const convertMutation = useMutation({
    mutationFn: (data: any) => leadAPI.convertToDeal(id!, data),
    onSuccess: () => { invalidate(); setConvertDrawer(false); toast({ title: '🎉 Deal created!', description: 'Lead converted to deal successfully.' }); navigate('/admin/deals'); },
    onError: (e: any) => toast({ title: 'Error', variant: 'destructive', description: e.response?.data?.message ?? 'Conversion failed' }),
  });

  const lostMutation = useMutation({
    mutationFn: () => leadAPI.markAsLost(id!, 'Marked as lost by admin'),
    onSuccess: () => { invalidate(); toast({ title: 'Marked as lost' }); },
  });

  if (isLoading) return (
    <div className="flex h-64 items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  );

  if (error || !lead) return (
    <div className="flex h-64 flex-col items-center justify-center gap-2 text-destructive">
      <AlertCircle className="h-6 w-6" />
      <p>Lead not found or access denied.</p>
    </div>
  );

  const currentStageIdx = STAGE_ORDER.indexOf(lead.leadStage);
  const activity = [...(lead.activityLog ?? [])].sort(
    (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Back + Header */}
      <div>
        <button
          onClick={() => navigate('/admin/leads')}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Leads
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-foreground">{lead.leadName}</h1>
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${PRIORITY_STYLE[lead.priority] ?? ''}`}>
                  {lead.priority === 'Hot' && '🔥 '}{lead.priority}
                </span>
                {lead.leadStatus === 'Converted' && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">✓ Converted</span>
                )}
                {lead.leadStatus === 'Lost' && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">✗ Lost</span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                {lead.leadEmail} · {lead.leadPhone}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          {lead.outcome === 'Pending' && (
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setCallDrawer(true)} className="crm-btn-secondary flex items-center gap-1.5 text-xs px-3 py-2">
                <PhoneCall className="h-3.5 w-3.5" /> Log Call
              </button>
              <button onClick={() => setNoteDrawer(true)} className="crm-btn-secondary flex items-center gap-1.5 text-xs px-3 py-2">
                <FileText className="h-3.5 w-3.5" /> Add Note
              </button>
              {!lead.dealId && (
                <button onClick={() => { setDealForm({ dealName: `Deal — ${lead.leadName}`, dealValue: lead.budget?.toString() ?? '', commissionPercent: '2' }); setConvertDrawer(true); }}
                  className="crm-btn flex items-center gap-1.5 text-xs px-3 py-2">
                  <Handshake className="h-3.5 w-3.5" /> Convert to Deal
                </button>
              )}
              {lead.outcome !== 'Lost' && (
                <button onClick={() => lostMutation.mutate()} className="crm-btn-secondary flex items-center gap-1.5 text-xs px-3 py-2 hover:!text-red-500">
                  <XCircle className="h-3.5 w-3.5" /> Mark Lost
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Stage Pipeline */}
      <div className="card p-4 md:p-5">
        <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-4">Pipeline Stage</p>
        <div className="flex items-center gap-0 overflow-x-auto pb-1">
          {STAGE_ORDER.map((stage, i) => {
            const done = i < currentStageIdx;
            const active = i === currentStageIdx;
            return (
              <div key={stage} className="flex items-center min-w-0">
                <button
                  onClick={() => lead.outcome === 'Pending' && stageMutation.mutate(stage)}
                  disabled={lead.outcome !== 'Pending' || stageMutation.isPending}
                  className={`text-[10px] sm:text-xs px-2 sm:px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all
                    ${active ? 'bg-primary text-white shadow-sm' : done ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}
                    ${lead.outcome === 'Pending' ? 'cursor-pointer' : 'cursor-default'}
                  `}
                >
                  {done && '✓ '}{stage}
                </button>
                {i < STAGE_ORDER.length - 1 && (
                  <ChevronRight className={`h-3 w-3 shrink-0 mx-0.5 ${i < currentStageIdx ? 'text-primary' : 'text-border'}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Info + Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* Activity Timeline */}
          <div className="card p-5">
            <h3 className="font-semibold text-foreground mb-5 text-sm">Activity Timeline</h3>
            {activity.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No activity yet. Log a call to get started.</p>
            ) : (
              <div className="space-y-4">
                {activity.map((entry: any, i: number) => {
                  const Icon = ACTIVITY_ICON[entry.type] ?? Clock;
                  return (
                    <div key={i} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0
                          ${entry.type === 'call' ? 'bg-blue-100 text-blue-600' :
                            entry.type === 'deal_created' ? 'bg-emerald-100 text-emerald-600' :
                            entry.type === 'note' ? 'bg-amber-100 text-amber-600' :
                            'bg-muted text-muted-foreground'}`}>
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        {i < activity.length - 1 && <div className="w-px flex-1 bg-border/60 mt-1 min-h-4" />}
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="text-sm text-foreground">{entry.description}</p>
                        <p className="text-[11px] text-muted-foreground mt-1">
                          {entry.createdByName && <span className="font-medium">{entry.createdByName} · </span>}
                          {fmt(entry.createdAt)}
                        </p>
                        {entry.metadata?.nextFollowUpDate && (
                          <p className="text-[11px] text-primary mt-1">
                            📅 Follow-up: {new Date(entry.metadata.nextFollowUpDate).toLocaleDateString('en-IN')}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Call Logs */}
          {lead.callLogs?.length > 0 && (
            <div className="card p-5">
              <h3 className="font-semibold text-foreground mb-4 text-sm">Call History ({lead.callLogs.length})</h3>
              <div className="space-y-3">
                {[...lead.callLogs].reverse().map((log: any, i: number) => (
                  <div key={i} className="p-3 rounded-lg bg-muted/40 border border-border/50">
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                        log.outcome === 'Interested' ? 'bg-emerald-100 text-emerald-700' :
                        log.outcome === 'Not Interested' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>{log.outcome}</span>
                      <span className="text-[10px] text-muted-foreground">{fmt(log.createdAt)}</span>
                    </div>
                    {log.notes && <p className="text-sm text-muted-foreground">{log.notes}</p>}
                    {log.nextFollowUpDate && (
                      <p className="text-xs text-primary mt-1">
                        📅 Follow-up: {new Date(log.nextFollowUpDate).toLocaleDateString('en-IN')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Details */}
        <div className="space-y-5">
          {/* Contact Info */}
          <div className="card p-5 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Contact</h4>
            <InfoRow icon={Mail} label={lead.leadEmail} />
            <InfoRow icon={Phone} label={lead.leadPhone} />
            {lead.assignedTo?.name && <InfoRow icon={User} label={`Agent: ${lead.assignedTo.name}`} />}
          </div>

          {/* Property */}
          {lead.propertyId && (
            <div className="card p-5 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Property</h4>
              <InfoRow icon={Building2} label={lead.propertyId.title} />
              {lead.propertyId.location && <InfoRow icon={MapPin} label={lead.propertyId.location} />}
              {lead.propertyId.price && (
                <InfoRow icon={TrendingUp} label={`₹${(lead.propertyId.price / 100000).toFixed(1)}L`} />
              )}
            </div>
          )}

          {/* Lead Details */}
          <div className="card p-5 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Lead Details</h4>
            <Row label="Source" value={lead.leadSource} />
            <Row label="Score" value={lead.leadScore ?? '—'} />
            <Row label="Budget" value={lead.budget ? `₹${(lead.budget / 100000).toFixed(1)}L` : '—'} />
            <Row label="Timeline" value={lead.timeline ?? '—'} />
            {lead.nextFollowUpDate && (
              <Row label="Next Follow-up" value={new Date(lead.nextFollowUpDate).toLocaleDateString('en-IN')} highlight />
            )}
            <Row label="Created" value={new Date(lead.createdAt).toLocaleDateString('en-IN')} />
          </div>

          {/* Linked Deal */}
          {lead.dealId && (
            <div className="card p-5 bg-emerald-50/50 border-emerald-200/60">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-4 w-4 text-emerald-600" />
                <h4 className="text-xs font-semibold uppercase tracking-widest text-emerald-700">Converted to Deal</h4>
              </div>
              <p className="text-sm font-medium text-foreground">{lead.dealId.dealName}</p>
              {lead.dealId.dealValue && (
                <p className="text-xs text-muted-foreground mt-1">₹{(lead.dealId.dealValue / 100000).toFixed(1)}L</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Drawers ─────────────────────────────────────────── */}
      {/* Log Call Drawer */}
      <SlideDrawer isOpen={callDrawer} onClose={() => setCallDrawer(false)} title="Log Call">
        <div className="space-y-4 p-5">
          <div>
            <label className="label">Outcome *</label>
            <select className="input-field" value={callForm.outcome} onChange={e => setCallForm(p => ({ ...p, outcome: e.target.value }))}>
              {['Interested', 'Not Interested', 'Follow Up', 'No Answer', 'Call Back Later'].map(o => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Call Notes</label>
            <textarea className="input-field h-24 resize-none" placeholder="What was discussed..." value={callForm.notes} onChange={e => setCallForm(p => ({ ...p, notes: e.target.value }))} />
          </div>
          <div>
            <label className="label">Next Follow-up Date</label>
            <input type="date" className="input-field" value={callForm.nextFollowUpDate} onChange={e => setCallForm(p => ({ ...p, nextFollowUpDate: e.target.value }))} />
          </div>
          <div>
            <label className="label">Duration (minutes)</label>
            <input type="number" className="input-field" placeholder="e.g. 15" value={callForm.duration} onChange={e => setCallForm(p => ({ ...p, duration: e.target.value }))} />
          </div>
          <button
            onClick={() => callMutation.mutate({ ...callForm, duration: callForm.duration ? Number(callForm.duration) : undefined })}
            disabled={callMutation.isPending}
            className="crm-btn w-full flex items-center justify-center gap-2"
          >
            {callMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <PhoneCall className="h-4 w-4" />}
            Save Call Log
          </button>
        </div>
      </SlideDrawer>

      {/* Add Note Drawer */}
      <SlideDrawer isOpen={noteDrawer} onClose={() => setNoteDrawer(false)} title="Add Note">
        <div className="space-y-4 p-5">
          <div>
            <label className="label">Note *</label>
            <textarea className="input-field h-36 resize-none" placeholder="Internal notes about this lead..." value={noteText} onChange={e => setNoteText(e.target.value)} />
          </div>
          <button
            onClick={() => noteMutation.mutate(noteText)}
            disabled={noteMutation.isPending || !noteText.trim()}
            className="crm-btn w-full flex items-center justify-center gap-2"
          >
            {noteMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
            Save Note
          </button>
        </div>
      </SlideDrawer>

      {/* Convert to Deal Drawer */}
      <SlideDrawer isOpen={convertDrawer} onClose={() => setConvertDrawer(false)} title="Convert to Deal">
        <div className="space-y-4 p-5">
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-100 text-xs text-amber-800">
            This will create a new Deal and mark this lead as Converted.
          </div>
          <div>
            <label className="label">Deal Name *</label>
            <input className="input-field" value={dealForm.dealName} onChange={e => setDealForm(p => ({ ...p, dealName: e.target.value }))} />
          </div>
          <div>
            <label className="label">Deal Value (₹)</label>
            <input type="number" className="input-field" placeholder="e.g. 5000000" value={dealForm.dealValue} onChange={e => setDealForm(p => ({ ...p, dealValue: e.target.value }))} />
          </div>
          <div>
            <label className="label">Commission %</label>
            <input type="number" className="input-field" value={dealForm.commissionPercent} onChange={e => setDealForm(p => ({ ...p, commissionPercent: e.target.value }))} />
          </div>
          <button
            onClick={() => convertMutation.mutate({ ...dealForm, dealValue: Number(dealForm.dealValue), commissionPercent: Number(dealForm.commissionPercent) })}
            disabled={convertMutation.isPending || !dealForm.dealName}
            className="crm-btn w-full flex items-center justify-center gap-2"
          >
            {convertMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Handshake className="h-4 w-4" />}
            Create Deal
          </button>
        </div>
      </SlideDrawer>
    </div>
  );
}

function InfoRow({ icon: Icon, label }: { icon: any; label: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
      <span className="text-foreground truncate">{label}</span>
    </div>
  );
}

function Row({ label, value, highlight }: { label: string; value: any; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-medium ${highlight ? 'text-primary' : 'text-foreground'}`}>{value}</span>
    </div>
  );
}
