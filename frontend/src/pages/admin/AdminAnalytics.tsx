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
import { WonderStatCard, WonderCounter } from "@/components/WonderCRM";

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
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 pt-8 pb-4">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-[#C9A96E]/10 rounded-full mb-6 border border-[#C9A96E]/20">
            <Activity size={14} className="text-[#C9A96E] animate-pulse" />
            <span className="text-[10px] font-bold text-[#C9A96E] uppercase tracking-[0.2em]">Institutional Engine</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-display text-[#1E2235] tracking-tight mb-4 leading-[1.05]">
            Portfolio <span className="text-[#8A8578] font-light italic">Intelligence</span>
          </h1>
          <p className="text-base text-[#8A8578] font-body leading-relaxed max-w-xl">
            Synthesizing real-time capital trajectories and advisor performance nodes into a singular strategic dashboard.
          </p>
        </div>
        
        <div className="period-toggle-premium self-start lg:self-end">
          {(["month", "quarter", "year"] as const).map((value) => (
            <button
              key={value}
              onClick={() => setPeriod(value)}
              className={`period-btn ${period === value ? "active" : ""}`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Total Revenue', value: `Rs ${((analytics.summary?.totalRevenue || 0) / 10000000).toFixed(2)}Cr`, counterTo: (analytics.summary?.totalRevenue || 0) / 10000000, prefix: 'Rs ', suffix: 'Cr', decimals: 2, icon: Landmark },
          { label: 'Avg Deal Size', value: `Rs ${((analytics.summary?.avgDealValue || 0) / 100000).toFixed(1)}L`, counterTo: (analytics.summary?.avgDealValue || 0) / 100000, prefix: 'Rs ', suffix: 'L', decimals: 1, icon: Target },
          { label: 'Conversion Delta', value: `${analytics.summary?.conversionRate || 0}%`, counterTo: analytics.summary?.conversionRate || 0, suffix: '%', decimals: 0, icon: Activity },
          { label: 'Active Personnel', value: analytics.summary?.activeAgents || 0, counterTo: analytics.summary?.activeAgents || 0, icon: Users },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="metric-node-premium"
          >
             <div className="flex items-center justify-between mb-8">
                <div className="w-12 h-12 rounded-2xl bg-[#F5F0E8] border border-[rgba(201,169,110,0.15)] flex items-center justify-center text-[#C9A96E]">
                   <stat.icon size={22} strokeWidth={1.5} />
                </div>
                <span className="text-[10px] font-bold text-[#8A8578] uppercase tracking-[0.3em]">0{i+1}</span>
             </div>
             <p className="text-[11px] font-bold text-[#8A8578] uppercase tracking-[0.2em] mb-2">{stat.label}</p>
             <div className="text-4xl font-display text-[#1E2235]">
                <WonderCounter
                  value={stat.value}
                  to={stat.counterTo}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  decimals={stat.decimals}
                />
             </div>
             <div className="mt-6 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-[9px] font-bold text-[#8A8578] uppercase tracking-widest">Active Metric Pool</span>
             </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Revenue Velocity */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-10 flex flex-col"
        >
          <div className="flex items-center justify-between mb-12">
            <div>
              <h3 className="text-2xl font-display text-[#1E2235] tracking-tight">Revenue Velocity</h3>
              <p className="text-[10px] text-[#8A8578] font-bold uppercase tracking-[0.2em] mt-1">Capital trajectory audit</p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-white border border-[rgba(201,169,110,0.15)] shadow-sm flex items-center justify-center text-[#C9A96E]">
                <TrendingUp size={22} strokeWidth={1.5} />
            </div>
          </div>
          <div className="h-[380px] w-full pr-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.monthlyRevenue}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C9A96E" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#C9A96E" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="rgba(201,169,110,0.1)" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: "#8A8578", fontSize: 11, fontWeight: "500" }} 
                  dy={15} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: "#8A8578", fontSize: 11, fontWeight: "500" }} 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#FFFFFF", border: "1px solid rgba(201,169,110,0.2)", borderRadius: "16px", boxShadow: "0 15px 35px rgba(30, 34, 53, 0.08)", padding: "12px 16px" }}
                  itemStyle={{ color: "#1E2235", fontWeight: "bold", fontSize: "13px" }}
                  cursor={{ stroke: '#C9A96E', strokeWidth: 1 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#C9A96E" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Portfolio Distribution */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-10 flex flex-col"
        >
          <div className="flex items-center justify-between mb-12">
            <div>
              <h3 className="text-2xl font-display text-[#1E2235] tracking-tight">Portfolio Density</h3>
              <p className="text-[10px] text-[#8A8578] font-bold uppercase tracking-[0.2em] mt-1">Asset typology audit</p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-white border border-[rgba(201,169,110,0.15)] shadow-sm flex items-center justify-center text-[#C9A96E]">
                <PieIcon size={22} strokeWidth={1.5} />
            </div>
          </div>
          <div className="h-[380px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.propertyTypes}
                  cx="50%"
                  cy="50%"
                  innerRadius={100}
                  outerRadius={140}
                  paddingAngle={10}
                  dataKey="count"
                  nameKey="type"
                >
                  {analytics.propertyTypes.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: "#FFFFFF", border: "1px solid rgba(201,169,110,0.2)", borderRadius: "16px", boxShadow: "0 15px 35px rgba(30, 34, 53, 0.08)" }}
                  itemStyle={{ fontWeight: "bold", fontSize: "13px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Agent Performance Log */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-12 lg:col-span-2 overflow-hidden relative group"
        >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16">
                <div className="max-w-xs">
                    <div className="w-16 h-16 rounded-2xl bg-[#F5F0E8] flex items-center justify-center mb-10 border border-[rgba(201,169,110,0.15)] text-[#C9A96E]">
                        <Users size={28} strokeWidth={1.5} />
                    </div>
                    <h3 className="text-3xl font-display tracking-tight mb-4 leading-tight text-[#1E2235]">Advisor Efficiency</h3>
                    <p className="text-sm text-[#8A8578] leading-relaxed font-body">
                        Institutional revenue aggregation segmented by strategic advisor performance nodes.
                    </p>
                    <div className="mt-12 space-y-8">
                        {analytics.agentPerformance.slice(0, 3).map((agent, i) => (
                            <div key={agent.name} className="flex items-center justify-between group/agent">
                                <div className="flex items-center gap-4">
                                    <div className="text-[10px] font-bold text-[#C9A96E] tracking-[0.3em]">0{i+1}</div>
                                    <span className="text-sm font-bold tracking-tight text-[#1E2235] uppercase">{agent.name}</span>
                                </div>
                                <span className="text-xs font-bold text-[#8A8578] font-mono tracking-tighter">Rs {(agent.revenue / 100000).toFixed(0)}L</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex-1 h-[450px] w-full min-w-0 pr-4">
                    <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.agentPerformance} margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="rgba(201,169,110,0.1)" />
                        <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: "#8A8578", fontSize: 11, fontWeight: "500" }} 
                            dy={15}
                        />
                        <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: "#8A8578", fontSize: 11, fontWeight: "500" }} 
                        />
                        <Tooltip 
                            cursor={{ fill: 'rgba(201,169,110,0.05)' }}
                            contentStyle={{ backgroundColor: "#FFFFFF", border: "1px solid rgba(201,169,110,0.2)", borderRadius: "16px", boxShadow: "0 15px 35px rgba(30, 34, 53, 0.08)" }}
                            itemStyle={{ color: "#1E2235", fontWeight: "bold" }}
                        />
                        <Bar 
                            dataKey="revenue" 
                            fill="#C9A96E" 
                            radius={[12, 12, 0, 0]} 
                            barSize={48}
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
