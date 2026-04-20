import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Activity, AlertCircle, Home, IndianRupee, Loader2, TrendingUp, Users } from "lucide-react";
import { analyticsAPI } from "@/lib/api";
import { useCompanyId } from "@/hooks/useCompanyId";
import { memo } from "react";

interface Dashboard {
  totalLeads: number;
  totalDeals: number;
  totalRevenue: number;
  conversionRate: number;
  properties: number;
  activeEmployees: number;
  leadsByStatus: { status: string; count: number }[];
  revenueByMonth: { month: string; revenue: number }[];
  topProperties: { title: string; leads: number }[];
}

const KPICard = memo(
  ({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string | number }) => (
    <div className="rounded-lg border border-border/50 bg-card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-bold text-foreground">{value}</p>
        </div>
        <Icon className="h-12 w-12 text-primary/20" />
      </div>
    </div>
  )
);

KPICard.displayName = "KPICard";

const fetchDashboard = async (companyId: string) => {
  const response = await analyticsAPI.getAdminOverview(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    new Date().toISOString(),
    companyId
  );

  return response.data as Dashboard;
};

export default function AdminDashboard() {
  const companyId = useCompanyId();
  const { data: dashboard, isLoading, error } = useQuery({
    queryKey: ["dashboard", companyId],
    queryFn: () => fetchDashboard(companyId),
  });

  const topPropertyMax = useMemo(
    () => Math.max(...(dashboard?.topProperties.map((property) => property.leads) || [1])),
    [dashboard]
  );

  if (isLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <p className="text-red-600">Failed to load dashboard</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here&apos;s your business overview.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
        <KPICard icon={Users} label="Total Leads" value={dashboard.totalLeads} />
        <KPICard icon={Activity} label="Active Deals" value={dashboard.totalDeals} />
        <KPICard icon={Home} label="Properties" value={dashboard.properties} />
        <KPICard
          icon={IndianRupee}
          label="Revenue"
          value={`₹${(dashboard.totalRevenue / 100000).toFixed(1)}L`}
        />
        <KPICard
          icon={TrendingUp}
          label="Conversion"
          value={`${(dashboard.conversionRate || 0).toFixed(1)}%`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border/50 bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Revenue Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dashboard.revenueByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151" }} />
              <Line type="monotone" dataKey="revenue" stroke="#dc2626" strokeWidth={2} dot={{ fill: "#dc2626" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-lg border border-border/50 bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Leads by Status</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={dashboard.leadsByStatus} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80}>
                {dashboard.leadsByStatus.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={["#dc2626", "#f59e0b", "#10b981", "#3b82f6"][index % 4]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-lg border border-border/50 bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Top Properties</h2>
          <div className="space-y-3">
            {dashboard.topProperties.map((property) => (
              <div key={property.title} className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">{property.title}</span>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-32 rounded-full bg-border">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{
                        width: `${(property.leads / topPropertyMax) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-foreground">{property.leads}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-lg border border-border/50 bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Team Performance</h2>
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Active Employees</span>
                <span className="font-semibold text-foreground">{dashboard.activeEmployees}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-border">
                <div
                  className="h-2 rounded-full bg-green-500"
                  style={{ width: `${Math.min(dashboard.activeEmployees, 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Deal Closure Rate</span>
                <span className="font-semibold text-foreground">-</span>
              </div>
              <div className="h-2 w-full rounded-full bg-border">
                <div className="h-2 rounded-full bg-blue-500" style={{ width: "0%" }} />
              </div>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Lead Quality</span>
                <span className="font-semibold text-foreground">-</span>
              </div>
              <div className="h-2 w-full rounded-full bg-border">
                <div className="h-2 rounded-full bg-purple-500" style={{ width: "0%" }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
