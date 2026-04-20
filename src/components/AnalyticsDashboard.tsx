import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, TrendingUp, Users, DollarSign, CheckCircle } from 'lucide-react';
import axios from 'axios';

const AnalyticsDashboard = ({ companyId }) => {
  // Fetch analytics data
  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ['analytics', companyId],
    queryFn: async () => {
      const res = await axios.get(`/api/analytics?companyId=${companyId}`);
      return res.data.data;
    },
  });

  // Calculate metrics
  const metrics = useMemo(() => {
    if (!analyticsData) return null;

    const totalDeals = analyticsData.deals?.length || 0;
    const closedDeals = analyticsData.deals?.filter(d => d.stage === 'closed').length || 0;
    const closedValue = analyticsData.deals
      ?.filter(d => d.stage === 'closed')
      .reduce((sum, d) => sum + (d.value || 0), 0) || 0;
    const conversionRate = totalDeals > 0 ? ((closedDeals / totalDeals) * 100).toFixed(1) : 0;

    const employeePerformance = (analyticsData.deals || [])
      .reduce((acc, deal) => {
        const emp = deal.assignedTo?.name || 'Unassigned';
        const found = acc.find(e => e.name === emp);
        if (found) {
          found.deals += 1;
          found.revenue += deal.value || 0;
        } else {
          acc.push({
            name: emp,
            deals: 1,
            revenue: deal.value || 0,
          });
        }
        return acc;
      }, [])
      .sort((a, b) => b.deals - a.deals)
      .slice(0, 5);

    const dealsByStage = [
      {
        name: 'Lead',
        value: analyticsData.deals?.filter(d => d.stage === 'lead').length || 0,
      },
      {
        name: 'Negotiation',
        value: analyticsData.deals?.filter(d => d.stage === 'negotiation').length || 0,
      },
      {
        name: 'Offer',
        value: analyticsData.deals?.filter(d => d.stage === 'offer').length || 0,
      },
      {
        name: 'Inspection',
        value: analyticsData.deals?.filter(d => d.stage === 'inspection').length || 0,
      },
      {
        name: 'Closed',
        value: analyticsData.deals?.filter(d => d.stage === 'closed').length || 0,
      },
    ];

    const monthlyRevenue = (analyticsData.monthlyData || []).map(m => ({
      month: m.month,
      revenue: m.revenue || 0,
      deals: m.dealsCount || 0,
    }));

    return {
      totalDeals,
      closedDeals,
      closedValue,
      conversionRate,
      employeePerformance,
      dealsByStage,
      monthlyRevenue,
    };
  }, [analyticsData]);

  if (isLoading || !metrics) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-6 pb-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <DollarSign className="w-4 h-4 text-green-600" />
              Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              ${(metrics.closedValue / 1000).toFixed(0)}K
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {metrics.closedDeals} deals closed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              Active Deals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics.totalDeals}</div>
            <p className="text-xs text-gray-500 mt-1">
              {metrics.conversionRate}% conversion rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Closed Deals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics.closedDeals}</div>
            <p className="text-xs text-gray-500 mt-1">
              {((metrics.closedDeals / metrics.totalDeals) * 100).toFixed(0)}% of pipeline
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Users className="w-4 h-4 text-purple-600" />
              Top Performer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold truncate">
              {metrics.employeePerformance[0]?.name || 'N/A'}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {metrics.employeePerformance[0]?.deals || 0} deals
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={metrics.monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  name="Revenue"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Deal Distribution by Stage */}
        <Card>
          <CardHeader>
            <CardTitle>Deals by Stage</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={metrics.dealsByStage}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {metrics.dealsByStage.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Employees */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Top Performing Employees</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={metrics.employeePerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="deals" fill="#3b82f6" name="Deals Count" />
                <Bar
                  yAxisId="right"
                  dataKey="revenue"
                  fill="#10b981"
                  name="Revenue"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
