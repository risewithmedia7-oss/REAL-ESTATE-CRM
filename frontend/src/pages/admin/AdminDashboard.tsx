import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { 
  ArrowUpRight, 
  TrendingUp, 
  Clock, 
  ChevronRight,
  Target,
  Activity
} from 'lucide-react';
import { analyticsAPI } from '@/lib/api';
import { useCompanyId } from '@/hooks/useCompanyId';
import { useAuth } from '@/components/AuthContext';
import { motion } from 'framer-motion';

export default function AdminDashboard() {
  const companyId = useCompanyId();
  const { admin } = useAuth();

  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['dashboard', companyId],
    queryFn: async () => {
      const res = await analyticsAPI.getAdminOverview(
        new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        new Date().toISOString(),
        companyId,
      );
      return res.data;
    },
  });

  const chartData = useMemo(() => {
    if (!dashboard?.revenueByMonth) return [];
    return dashboard?.revenueByMonth?.map((item: any) => ({
      name: item.month,
      value: item.revenue / 1000000 
    })) || [];
  }, [dashboard]);

  const stats = [
    { label: 'Total Leads', value: dashboard?.totalLeads || 0, trend: '+12%' },
    { label: 'Active Deals', value: dashboard?.totalDeals || 0, trend: '+8%' },
    { label: 'Portfolio', value: dashboard?.properties || 0, trend: '+15%' },
    { label: 'Pipeline Value', value: `₹${((dashboard?.pipelineValue || 0) / 10000000).toFixed(1)}Cr`, trend: '+20%' },
  ];

  if (isLoading) return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Activity className="h-5 w-5 animate-pulse text-[#C9A96E]" />
        <p className="font-body text-[11px] text-[#8A8578] uppercase tracking-[0.2em]">Loading intelligence...</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-12 animate-fade-up">
      {/* ━━ METRIC CARDS ━━ */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.5 }}
            className="metric-card"
          >
            <div className="flex items-start justify-between mb-4">
              <span className="metric-label !mt-0">{stat.label}</span>
              <span className="font-body text-[11px] text-[#C9A96E] flex items-center gap-1">
                {stat.trend} <ArrowUpRight size={10} />
              </span>
            </div>
            <div className="metric-value">{stat.value}</div>
            <div className="w-full h-[1px] bg-[rgba(201,169,110,0.1)] mt-4 relative overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '60%' }}
                transition={{ duration: 1.5, delay: i * 0.2 }}
                className="absolute top-0 left-0 h-full bg-[#C9A96E]" 
              />
            </div>
          </motion.div>
        ))}
      </section>

      {/* ━━ MAIN SPLIT ━━ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-8">
          <div className="mb-6">
            <span className="section-label">Performance</span>
            <h3 className="font-display text-2xl font-400 text-[#1E2235] tracking-[-0.02em]">Revenue analytics</h3>
          </div>
          
          <div className="metric-card p-6">
            <div className="h-[360px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData.length > 0 ? chartData : [
                  { name: 'Jan', value: 30 }, { name: 'Feb', value: 45 }, { name: 'Mar', value: 35 }, 
                  { name: 'Apr', value: 60 }, { name: 'May', value: 50 }, { name: 'Jun', value: 75 }
                ]}>
                  <CartesianGrid strokeDasharray="0" vertical={false} stroke="rgba(201,169,110,0.1)" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#8A8578', fontSize: 11, fontFamily: 'DM Sans' }} 
                    dy={12} 
                  />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '0', 
                      border: '0.5px solid rgba(201,169,110,0.3)', 
                      background: '#FFFFFF',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
                      fontSize: '12px',
                      fontFamily: 'DM Sans',
                      color: '#1E2235'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#C9A96E" 
                    strokeWidth={1.5}
                    fill="#C9A96E"
                    fillOpacity={0.08}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div className="metric-card">
              <span className="metric-label">Total Revenue</span>
              <p className="font-display text-2xl text-[#1E2235] mt-2">Rs {((dashboard?.totalRevenue || 0) / 100000).toFixed(1)}L</p>
            </div>
            <div className="metric-card">
              <span className="metric-label">Conversion Rate</span>
              <p className="font-display text-2xl text-[#1E2235] mt-2">{dashboard?.conversionRate || 0}%</p>
            </div>
          </div>
        </div>

        {/* Priority Leads */}
        <div className="lg:col-span-4">
          <div className="mb-6">
            <span className="section-label">Priority</span>
            <h3 className="font-display text-2xl font-400 text-[#1E2235] tracking-[-0.02em]">Hot leads</h3>
          </div>

          <div className="metric-card p-0 overflow-hidden">
            {dashboard?.hotLeads?.length > 0 ? (
              dashboard.hotLeads.slice(0, 5).map((lead: any, i: number) => (
                <div
                  key={lead._id}
                  className="crm-table-row px-5 py-4 flex items-center justify-between"
                >
                  <div>
                    <p className="font-body text-[13px] font-500 text-[#1E2235]">{lead.leadName}</p>
                    <p className="font-body text-[11px] text-[#8A8578] mt-0.5">{lead.leadStage}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-body text-[10px] text-[#C9A96E] uppercase tracking-[0.1em]">Hot</span>
                    <p className="font-body text-[11px] text-[#8A8578] mt-0.5">Rs {(lead.budget / 100000).toFixed(0)}L</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-16 text-center">
                <Target size={24} strokeWidth={1} className="mx-auto mb-3 text-[#8A8578]" />
                <p className="font-body text-[11px] text-[#8A8578] uppercase tracking-[0.15em]">No hot leads</p>
              </div>
            )}
          </div>

          <button 
            onClick={() => navigate('/admin/leads')}
            className="btn-secondary w-full mt-4 justify-center"
          >
            View Pipeline <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* ━━ FOLLOW-UPS ━━ */}
      <section>
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="section-label">Today</span>
            <h3 className="font-display text-2xl font-400 text-[#1E2235] tracking-[-0.02em]">Pending actions</h3>
          </div>
          <span className="font-body text-[11px] text-[#8A8578] uppercase tracking-[0.15em]">
            {dashboard?.todayFollowUps?.length || 0} Actions
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dashboard?.todayFollowUps && dashboard.todayFollowUps.length > 0 ? (
            dashboard.todayFollowUps.slice(0, 3).map((follow: any) => (
              <div key={follow._id} className="metric-card group cursor-pointer hover:border-[#C9A96E] transition-colors">
                <div className="flex items-center gap-2 mb-4">
                  <Clock size={12} className="text-[#C9A96E]" />
                  <span className="font-body text-[11px] text-[#8A8578]">
                    {new Date(follow.nextFollowUpDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <h4 className="font-display text-lg text-[#1E2235] mb-1 group-hover:text-[#C9A96E] transition-colors">
                  {follow.leadName}
                </h4>
                <p className="font-body text-[11px] text-[#8A8578] mb-6">
                  {follow.propertyId?.title || 'General Portfolio'}
                </p>
                <span className="btn-ghost !text-[12px]">
                  Take action <ArrowUpRight size={12} />
                </span>
              </div>
            ))
          ) : (
            <div className="col-span-3 metric-card py-16 text-center">
              <TrendingUp size={32} strokeWidth={1} className="mx-auto mb-3 text-[#8A8578]" />
              <p className="font-body text-[11px] text-[#8A8578] uppercase tracking-[0.15em]">All clear — no pending actions</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
