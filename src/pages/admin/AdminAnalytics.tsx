import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Target, TrendingUp, Users, Loader2, AlertCircle } from "lucide-react";
import { queryKeys } from "@/utils/queryConfig";

interface AnalyticsData {
  monthlyRevenue: Array<{ month: string; revenue: number }>;
  agentPerformance: Array<{ name: string; deals: number; revenue: number }>;
  propertyTypes: Array<{ type: string; count: number }>;
  conversionFunnel: Array<{ stage: string; count: number }>;
  leadSource: Array<{ source: string; leads: number }>;
  summary?: {
    totalRevenue: number;
    avgDealValue: number;
    conversionRate: number;
    activeAgents: number;
  };
}

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

// Mock analytics API call since analytics endpoint may vary
const fetchAnalytics = async (period: string) => {
  // This would normally call: http://localhost:5000/api/analytics/reports?period=${period}
  // For now, returning mock data structure
  return {
    data: {
      monthlyRevenue: [
        { month: "Jan", revenue: 45000 },
        { month: "Feb", revenue: 52000 },
        { month: "Mar", revenue: 48000 },
        { month: "Apr", revenue: 61000 },
      ],
      agentPerformance: [
        { name: "Agent 1", deals: 8, revenue: 125000 },
        { name: "Agent 2", deals: 6, revenue: 95000 },
        { name: "Agent 3", deals: 10, revenue: 155000 },
      ],
      propertyTypes: [
        { type: "House", count: 24 },
        { type: "Apartment", count: 18 },
        { type: "Land", count: 12 },
        { type: "Commercial", count: 6 },
      ],
      conversionFunnel: [
        { stage: "Leads", count: 400 },
        { stage: "Qualified", count: 280 },
        { stage: "Visited", count: 156 },
        { stage: "Offers", count: 85 },
        { stage: "Closed", count: 60 },
      ],
      leadSource: [
        { source: "Website", leads: 150 },
        { source: "Referral", leads: 120 },
        { source: "Advertising", leads: 95 },
        { source: "Social Media", leads: 75 },
      ],
      summary: {
        totalRevenue: 206000,
        avgDealValue: 3433,
        conversionRate: 15,
        activeAgents: 8,
      },
    },
  };
};

export default function AdminAnalytics() {
  const [period, setPeriod] = useState<"month" | "quarter" | "year">("month");

  const { data, isLoading, error } = useQuery({
    queryKey: ["analytics", { period }],
    queryFn: () => fetchAnalytics(period),
    keepPreviousData: true,
  });

  const analytics = data?.data as AnalyticsData | undefined;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <AlertCircle className="w-8 h-8 text-red-500" />
          <p className="text-red-600">Failed to load analytics</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Advanced Analytics</h1>
          <p className="text-muted-foreground mt-1">Company-wide conversion, revenue, and performance insights</p>
        </div>
        <div className="flex gap-2">
          {(["month", "quarter", "year"] as const).map((value) => (
            <button
              key={value}
              onClick={() => setPeriod(value)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                period === value ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80 text-foreground"
              }`}
            >
              {value.charAt(0).toUpperCase() + value.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Revenue", value: `$${Math.round(analytics.summary?.totalRevenue || 0).toLocaleString()}` },
          { label: "Avg Deal Value", value: `$${Math.round(analytics.summary?.avgDealValue || 0).toLocaleString()}` },
          { label: "Conversion Rate", value: `${analytics.summary?.conversionRate || 0}%` },
          { label: "Active Agents", value: analytics.summary?.activeAgents || analytics.agentPerformance.length },
        ].map((item) => (
          <div key={item.label} className="bg-card rounded-lg p-4 border border-border/50 glass-panel">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p className="text-2xl font-bold text-foreground mt-1">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-card rounded-lg p-6 border border-border/50">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Revenue Trend
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={analytics.monthlyRevenue}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip />
            <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="url(#colorRevenue)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-card rounded-lg p-6 border border-border/50">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Agent Performance
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.agentPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip />
              <Bar dataKey="deals" fill="#3b82f6" />
              <Bar dataKey="revenue" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card rounded-lg p-6 border border-border/50">
          <h3 className="font-semibold text-foreground mb-4">Property Mix</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={analytics.propertyTypes} dataKey="count" nameKey="type" cx="50%" cy="50%" outerRadius={90}>
                {analytics.propertyTypes.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-card rounded-lg p-6 border border-border/50">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Conversion Funnel
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.conversionFunnel} layout="vertical" margin={{ left: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" stroke="#6b7280" />
              <YAxis dataKey="stage" type="category" stroke="#6b7280" />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card rounded-lg p-6 border border-border/50">
          <h3 className="font-semibold text-foreground mb-4">Lead Source</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.leadSource}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="source" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip />
              <Bar dataKey="leads" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}
