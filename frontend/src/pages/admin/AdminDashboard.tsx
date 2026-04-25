import { memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  CartesianGrid, Cell, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  Activity, AlertCircle, Bell, Building2, Clock,
  Flame, IndianRupee, Loader2, PhoneCall, TrendingUp, Users,
} from 'lucide-react';
import { analyticsAPI } from '@/lib/api';
import { useCompanyId } from '@/hooks/useCompanyId';
import PageHeader from '@/components/PageHeader';

interface Dashboard {
  totalLeads: number;
  totalDeals: number;
  totalRevenue: number;
  conversionRate: number;
  properties: number;
  activeEmployees: number;
  pipelineValue: number;
  leadsByStatus: { status: string; count: number }[];
  revenueByMonth: { month: string; revenue: number }[];
  topProperties: { title: string; leads: number }[];
  leadsNeedingAction: any[];
  hotLeads: any[];
  todayFollowUps: any[];
}

/* ── KPI card ───────────────────────────────────────────── */
const KPICard = memo(
  ({
    icon: Icon,
    label,
    value,
    sub,
    color = 'primary',
  }: {
    icon: typeof Users;
    label: string;
    value: string | number;
    sub?: string;
    color?: 'primary' | 'green' | 'amber' | 'blue' | 'purple';
  }) => {
    const iconBg: Record<string, string> = {
      primary: 'bg-primary/8 text-primary',
      green:   'bg-emerald-50 text-emerald-600',
      amber:   'bg-amber-50 text-amber-600',
      blue:    'bg-blue-50 text-blue-600',
      purple:  'bg-purple-50 text-purple-600',
    };
    return (
      <div className="kpi-card">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5">
            {label}
          </p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
        </div>
        <div className={`kpi-card-icon ${iconBg[color]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    );
  }
);
KPICard.displayName = 'KPICard';

const PIE_COLORS = ['hsl(350,65%,30%)', 'hsl(38,55%,50%)', 'hsl(200,65%,45%)', 'hsl(140,55%,40%)'];

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-md text-sm">
      {label && <p className="font-medium text-foreground mb-1">{label}</p>}
      {payload.map((p: any) => (
        <p key={p.dataKey} className="text-muted-foreground">
          {p.name}: <span className="font-semibold text-foreground">{typeof p.value === 'number' ? p.value.toLocaleString('en-IN') : p.value}</span>
        </p>
      ))}
    </div>
  );
};

const PRIORITY_DOT: Record<string, string> = {
  Hot: 'bg-red-500',
  Warm: 'bg-amber-500',
  Cold: 'bg-blue-500',
};

/* ── Main component ─────────────────────────────────────── */
export default function AdminDashboard() {
  const companyId = useCompanyId();
  const navigate  = useNavigate();

  const { data: dashboard, isLoading, error } = useQuery<Dashboard>({
    queryKey: ['dashboard', companyId],
    queryFn: async () => {
      const res = await analyticsAPI.getAdminOverview(
        new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        new Date().toISOString(),
        companyId,
      );
      return res.data as Dashboard;
    },
  });

  const topMax = useMemo(
    () => Math.max(...(dashboard?.topProperties?.map(p => p.leads) ?? [1])),
    [dashboard],
  );

  if (isLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin" style={{ color: 'hsl(var(--primary))' }} />
          <p className="text-sm text-muted-foreground">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <AlertCircle className="h-7 w-7 text-red-500" />
          <p className="text-sm text-red-600">Failed to load dashboard data.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      <PageHeader
        title="Dashboard"
        subtitle="Your 30-day business overview"
      />

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        <KPICard icon={Users}       label="Total Leads"  value={dashboard.totalLeads}  color="primary" />
        <KPICard icon={Activity}    label="Active Deals" value={dashboard.totalDeals}  color="blue" />
        <KPICard icon={Building2}   label="Properties"   value={dashboard.properties}  color="amber" />
        <KPICard
          icon={IndianRupee}
          label="Revenue"
          value={`₹${(dashboard.totalRevenue / 100000).toFixed(1)}L`}
          color="green"
        />
        <KPICard
          icon={TrendingUp}
          label="Pipeline"
          value={`₹${((dashboard.pipelineValue || 0) / 100000).toFixed(1)}L`}
          sub="Active deals"
          color="purple"
        />
        <KPICard
          icon={TrendingUp}
          label="Conversion"
          value={`${(dashboard.conversionRate || 0).toFixed(1)}%`}
          color="primary"
          sub="Lead → Deal"
        />
      </div>

      {/* Intelligence Panels */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Leads Needing Action */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="h-4 w-4 text-red-500" />
            <h2 className="text-sm font-semibold text-foreground">Needs Action</h2>
            {dashboard.leadsNeedingAction?.length > 0 && (
              <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-red-100 text-red-700 font-semibold">
                {dashboard.leadsNeedingAction.length}
              </span>
            )}
          </div>
          {dashboard.leadsNeedingAction?.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">All leads are active 🎉</p>
          ) : (
            <div className="space-y-2.5">
              {dashboard.leadsNeedingAction.slice(0, 5).map((lead: any) => (
                <button
                  key={lead._id}
                  onClick={() => navigate(`/admin/leads/${lead._id}`)}
                  className="w-full flex items-center gap-2.5 text-left hover:bg-muted/60 rounded-lg p-2 transition-colors group"
                >
                  <span className={`h-2 w-2 rounded-full shrink-0 ${PRIORITY_DOT[lead.priority] ?? 'bg-muted'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate group-hover:text-primary transition-colors">{lead.leadName}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{lead.leadStage}</p>
                  </div>
                  <Clock className="h-3 w-3 text-muted-foreground shrink-0" />
                </button>
              ))}
              {dashboard.leadsNeedingAction.length > 5 && (
                <button onClick={() => navigate('/admin/leads')} className="text-xs text-primary hover:underline w-full text-center pt-1">
                  +{dashboard.leadsNeedingAction.length - 5} more
                </button>
              )}
            </div>
          )}
        </div>

        {/* Hot Leads */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Flame className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-semibold text-foreground">Hot Leads</h2>
            {dashboard.hotLeads?.length > 0 && (
              <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 font-semibold">
                {dashboard.hotLeads.length}
              </span>
            )}
          </div>
          {dashboard.hotLeads?.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">No hot leads right now</p>
          ) : (
            <div className="space-y-2.5">
              {dashboard.hotLeads.slice(0, 5).map((lead: any) => (
                <button
                  key={lead._id}
                  onClick={() => navigate(`/admin/leads/${lead._id}`)}
                  className="w-full flex items-center gap-2.5 text-left hover:bg-muted/60 rounded-lg p-2 transition-colors group"
                >
                  <Flame className="h-3.5 w-3.5 text-red-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate group-hover:text-primary transition-colors">{lead.leadName}</p>
                    <p className="text-[10px] text-muted-foreground truncate">
                      {lead.propertyId?.title ?? '—'}{lead.budget ? ` · ₹${(lead.budget/100000).toFixed(1)}L` : ''}
                    </p>
                  </div>
                </button>
              ))}
              {dashboard.hotLeads.length > 5 && (
                <button onClick={() => navigate('/admin/leads?priority=Hot')} className="text-xs text-primary hover:underline w-full text-center pt-1">
                  +{dashboard.hotLeads.length - 5} more
                </button>
              )}
            </div>
          )}
        </div>

        {/* Today's Follow-ups */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <PhoneCall className="h-4 w-4 text-blue-500" />
            <h2 className="text-sm font-semibold text-foreground">Today's Follow-ups</h2>
            {dashboard.todayFollowUps?.length > 0 && (
              <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 font-semibold">
                {dashboard.todayFollowUps.length}
              </span>
            )}
          </div>
          {dashboard.todayFollowUps?.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">No follow-ups scheduled for today</p>
          ) : (
            <div className="space-y-2.5">
              {dashboard.todayFollowUps.slice(0, 5).map((lead: any) => (
                <button
                  key={lead._id}
                  onClick={() => navigate(`/admin/leads/${lead._id}`)}
                  className="w-full flex items-center gap-2.5 text-left hover:bg-muted/60 rounded-lg p-2 transition-colors group"
                >
                  <span className={`h-2 w-2 rounded-full shrink-0 ${PRIORITY_DOT[lead.priority] ?? 'bg-blue-400'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate group-hover:text-primary transition-colors">{lead.leadName}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(lead.nextFollowUpDate).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      {lead.assignedTo?.name ? ` · ${lead.assignedTo.name}` : ''}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Revenue trend */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Revenue Trend (30 days)</h2>
          {dashboard.revenueByMonth?.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={dashboard.revenueByMonth} margin={{ left: 0, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} />
                <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} />
                <Tooltip content={<ChartTooltip />} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--primary))', r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="crm-empty h-48">
              <p className="text-sm text-muted-foreground">No revenue data available</p>
            </div>
          )}
        </div>

        {/* Leads by status */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Leads by Stage</h2>
          {dashboard.leadsByStatus?.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie
                    data={dashboard.leadsByStatus}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    innerRadius={36}
                  >
                    {dashboard.leadsByStatus.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {dashboard.leadsByStatus.map((item, i) => (
                  <div key={item.status} className="flex items-center gap-2 text-xs">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full flex-shrink-0"
                      style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                    />
                    <span className="text-muted-foreground flex-1 truncate">{item.status}</span>
                    <span className="font-semibold text-foreground">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="crm-empty h-48">
              <p className="text-sm text-muted-foreground">No lead stage data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Top properties */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Top Properties by Leads</h2>
          {dashboard.topProperties?.length > 0 ? (
            <div className="space-y-3">
              {dashboard.topProperties.map(property => (
                <div key={property.title} className="flex items-center gap-3">
                  <span className="flex-1 text-sm text-muted-foreground truncate">{property.title}</span>
                  <div className="flex items-center gap-2 w-32">
                    <div className="flex-1 h-1.5 rounded-full bg-border overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(property.leads / topMax) * 100}%`,
                          background: 'hsl(var(--primary))',
                        }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-foreground w-5 text-right">
                      {property.leads}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="crm-empty h-32">
              <p className="text-sm text-muted-foreground">No property data available</p>
            </div>
          )}
        </div>

        {/* Team overview */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">Team Overview</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-border/50">
              <span className="text-sm text-muted-foreground">Active Employees</span>
              <span className="text-sm font-semibold text-foreground">{dashboard.activeEmployees}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-border/50">
              <span className="text-sm text-muted-foreground">Properties Listed</span>
              <span className="text-sm font-semibold text-foreground">{dashboard.properties}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-border/50">
              <span className="text-sm text-muted-foreground">Deals in Pipeline</span>
              <span className="text-sm font-semibold text-foreground">{dashboard.totalDeals}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-sm text-muted-foreground">Total Leads (30d)</span>
              <span className="text-sm font-semibold text-foreground">{dashboard.totalLeads}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

