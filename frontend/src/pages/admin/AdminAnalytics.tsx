import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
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
import { 
    Target, TrendingUp, Users, Loader2, AlertCircle, BarChart3, 
    PieChart as PieIcon, Layers, Calendar, ArrowUpRight, 
    Briefcase, Activity, Landmark
} from "lucide-react";
import { queryKeys } from "@/utils/queryConfig";
import { useCompanyId } from "@/hooks/useCompanyId";
import { analyticsAPI } from "@/lib/api";
import { WonderStatCard } from "@/components/WonderCRM";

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

const COLORS = ["#C8742A", "#8A8780", "#BCA88B", "#6F7565", "#D8CDBB", "#EDEAE3"];

export default function AdminAnalytics() {
  const [period, setPeriod] = useState<"month" | "quarter" | "year">("month");
  const companyId = useCompanyId();

  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.analytics.reports({ period, companyId }),
    queryFn: async () => {
      const res = await analyticsAPI.getAnalyticsReports(period, companyId);
      return res.data;
    },
  });

  const analytics = data as AnalyticsData | undefined;

  if (isLoading) return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <Loader2 className="h-10 w-10 animate-spin text-[#111111]" />
        <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-[0.3em]">Processing Intelligence...</p>
      </div>
    </div>
  );

  if (error || !analytics) return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="bg-white border border-[#f3f4f6] p-12 rounded-[32px] text-center space-y-6 max-w-sm shadow-sm">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
        <h3 className="text-xl font-bold text-[#111111] tracking-tight">Intelligence Dropout</h3>
        <p className="text-xs text-[#6b7280] font-medium leading-relaxed uppercase tracking-wider">Failed to synchronize performance metrics from the core registry.</p>
        <button onClick={() => window.location.reload()} className="h-12 px-8 rounded-full bg-[#111111] text-white text-[10px] font-bold uppercase tracking-widest hover:bg-[#2d2d2d] transition-all">Re-establish Link</button>
      </div>
    </div>
  );

  return (
    <div className="space-y-10 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#111111]/5 rounded-full mb-4 border border-[#111111]/5">
            <Activity size={12} className="text-[#111111]" />
            <span className="text-[10px] font-bold text-[#111111] uppercase tracking-wider">Performance Audit</span>
          </div>
          <h1 className="text-4xl font-semibold text-[#111111] tracking-tight mb-2">
            Institutional <span className="text-[#9ca3af] font-medium italic">Intelligence</span>
          </h1>
          <p className="text-sm text-[#6b7280] font-medium uppercase tracking-[0.1em]">
            Real-time metric synthesis for strategic decisioning
          </p>
        </div>
        
        <div className="flex p-1.5 bg-[#f9fafb] border border-[#f3f4f6] rounded-full">
          {(["month", "quarter", "year"] as const).map((value) => (
            <button
              key={value}
              onClick={() => setPeriod(value)}
              className={`h-11 px-8 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${
                period === value 
                  ? "bg-white shadow-md text-[#111111] border border-[#f3f4f6]" 
                  : "text-[#9ca3af] hover:text-[#111111]"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Revenue', value: `Rs ${((analytics.summary?.totalRevenue || 0) / 10000000).toFixed(2)}Cr`, counterTo: (analytics.summary?.totalRevenue || 0) / 10000000, prefix: 'Rs ', suffix: 'Cr', decimals: 2, icon: Landmark },
          { label: 'Avg Deal Size', value: `Rs ${((analytics.summary?.avgDealValue || 0) / 100000).toFixed(1)}L`, counterTo: (analytics.summary?.avgDealValue || 0) / 100000, prefix: 'Rs ', suffix: 'L', decimals: 1, icon: Target },
          { label: 'Conversion Delta', value: `${analytics.summary?.conversionRate || 0}%`, counterTo: analytics.summary?.conversionRate || 0, suffix: '%', decimals: 0, icon: Layers },
          { label: 'Active Personnel', value: analytics.summary?.activeAgents || 0, counterTo: analytics.summary?.activeAgents || 0, icon: Users },
        ].map((stat, i) => (
          <WonderStatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            counterTo={stat.counterTo}
            prefix={stat.prefix}
            suffix={stat.suffix}
            decimals={stat.decimals}
            icon={stat.icon}
            index={i}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Revenue Velocity */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-[#f3f4f6] rounded-[32px] shadow-sm p-10 flex flex-col"
        >
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-xl font-bold text-[#111111] tracking-tight">Revenue Velocity</h3>
              <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-widest mt-1">Capital flow trajectory</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center text-[#111111]">
                <TrendingUp size={18} />
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ded8ce" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8A8780", fontSize: 10, fontWeight: "bold" }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#8A8780", fontSize: 10, fontWeight: "bold" }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#F9F8F3", border: "1px solid #ded8ce", borderRadius: "12px", boxShadow: "0 12px 28px rgba(28, 28, 28, 0.08)" }}
                  itemStyle={{ color: "#1C1C1C", fontWeight: "bold", fontSize: "12px" }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#C8742A" strokeWidth={3} fill="#C8742A" fillOpacity={0.08} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Portfolio Distribution */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-[#f3f4f6] rounded-[32px] shadow-sm p-10 flex flex-col"
        >
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-xl font-bold text-[#111111] tracking-tight">Asset Distribution</h3>
              <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-widest mt-1">Portfolio typology</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-[#f9fafb] border border-[#f3f4f6] flex items-center justify-center text-[#111111]">
                <PieIcon size={18} />
            </div>
          </div>
          <div className="h-[350px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.propertyTypes}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={8}
                  dataKey="count"
                  nameKey="type"
                >
                  {analytics.propertyTypes.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: "#F9F8F3", border: "1px solid #ded8ce", borderRadius: "12px", boxShadow: "0 12px 28px rgba(28, 28, 28, 0.08)" }}
                  itemStyle={{ fontWeight: "bold", fontSize: "12px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Agent Performance Log */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-[#f3f4f6] rounded-[40px] shadow-sm p-12 lg:col-span-2 overflow-hidden relative group"
        >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12">
                <div className="max-w-xs">
                    <div className="w-14 h-14 rounded-2xl bg-[#f9fafb] flex items-center justify-center mb-8 border border-[#f3f4f6] text-[#111111]">
                        <Users size={24} />
                    </div>
                    <h3 className="text-3xl font-bold tracking-tight mb-4 leading-tight text-[#111111]">Advisor Efficiency</h3>
                    <p className="text-sm text-[#6b7280] leading-relaxed font-medium">
                        Institutional revenue aggregation segmented by advisor performance nodes.
                    </p>
                    <div className="mt-12 space-y-6">
                        {analytics.agentPerformance.slice(0, 3).map((agent, i) => (
                            <div key={agent.name} className="flex items-center justify-between group/agent">
                                <div className="flex items-center gap-4">
                                    <div className="text-[10px] font-bold text-[#9ca3af] tracking-widest">0{i+1}</div>
                                    <span className="text-sm font-bold tracking-tight text-[#111111] transition-colors">{agent.name}</span>
                                </div>
                                <span className="text-xs font-bold text-[#6b7280]">Rs {(agent.revenue / 100000).toFixed(0)}L</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex-1 h-[400px] w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.agentPerformance} margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ded8ce" />
                        <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: "#8A8780", fontSize: 10, fontWeight: "bold" }} 
                            dy={10}
                        />
                        <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: "#8A8780", fontSize: 10, fontWeight: "bold" }} 
                        />
                        <Tooltip 
                            cursor={{ fill: 'rgba(200,116,42,0.08)' }}
                            contentStyle={{ backgroundColor: "#F9F8F3", border: "1px solid #ded8ce", borderRadius: "12px", boxShadow: "0 12px 28px rgba(28, 28, 28, 0.08)" }}
                            itemStyle={{ color: "#1C1C1C", fontWeight: "bold" }}
                        />
                        <Bar 
                            dataKey="revenue" 
                            fill="#C8742A" 
                            radius={[8, 8, 0, 0]} 
                            barSize={40}
                            animationDuration={1500}
                        />
                    </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </motion.div>
      </div>

      <section className="space-y-8" data-wm-reveal>
        <div>
          <span className="wm-section-label">Team / Agents</span>
          <h2 className="text-4xl md:text-6xl font-black uppercase mt-4 text-[#111111]">Advisor Notes</h2>
        </div>
        <div className="wm-testimonials">
          {analytics.agentPerformance.slice(0, 3).map((agent, index) => (
            <article className="wm-card wm-testimonial" key={agent.name}>
              <span className="wm-card-number">{String(index + 1).padStart(2, '0')}</span>
              <span className="wm-section-label">{agent.deals} closed deals</span>
              <blockquote>
                "{agent.name} is turning buyer intent into measurable pipeline momentum."
              </blockquote>
              <p className="wm-card-copy">Revenue influenced: Rs {(agent.revenue / 100000).toFixed(0)}L</p>
            </article>
          ))}
        </div>
      </section>

    </div>
  );
}
