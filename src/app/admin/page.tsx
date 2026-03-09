'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import { getMockGrievances, getMockImpactStats, getMockRiskClusters } from '@/lib/mock-data';
import { Grievance, ImpactStats, RiskCluster } from '@/lib/types';
import {
  CATEGORY_LABELS, CATEGORY_ICONS, STATUS_LABELS, STATUS_COLORS,
  SEVERITY_COLORS, DEPARTMENT_LABELS
} from '@/lib/constants';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, Area, AreaChart
} from 'recharts';
import {
  Shield, AlertTriangle, CheckCircle, Clock, TrendingUp,
  BarChart3, Activity, Users, MapPin, Zap, Bell,
  ChevronRight, Eye, Filter, Download, RefreshCw, AlertCircle
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

// Mock analytics data
const WEEKLY_DATA = [
  { day: 'Mon', submitted: 34, resolved: 28, pending: 6 },
  { day: 'Tue', submitted: 42, resolved: 35, pending: 7 },
  { day: 'Wed', submitted: 28, resolved: 24, pending: 4 },
  { day: 'Thu', submitted: 55, resolved: 40, pending: 15 },
  { day: 'Fri', submitted: 47, resolved: 38, pending: 9 },
  { day: 'Sat', submitted: 23, resolved: 19, pending: 4 },
  { day: 'Sun', submitted: 18, resolved: 15, pending: 3 },
];

const CATEGORY_DISTRIBUTION = [
  { name: 'Pothole', value: 32, color: '#1a56db' },
  { name: 'Sewage', value: 18, color: '#0e9f6e' },
  { name: 'Garbage', value: 15, color: '#f59e0b' },
  { name: 'Electricity', value: 13, color: '#7e3af2' },
  { name: 'Water', value: 11, color: '#06b6d4' },
  { name: 'Other', value: 11, color: '#94a3b8' },
];

const DEPT_PERFORMANCE = [
  { dept: 'PWD', slaRate: 78, avgHrs: 52, total: 456 },
  { dept: 'Water Board', slaRate: 91, avgHrs: 32, total: 289 },
  { dept: 'Electricity', slaRate: 85, avgHrs: 28, total: 312 },
  { dept: 'Sanitation', slaRate: 72, avgHrs: 68, total: 198 },
  { dept: 'Municipal', slaRate: 65, avgHrs: 96, total: 167 },
];

const RISK_COLORS = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#22c55e' };

export default function AdminDashboard() {
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [stats, setStats] = useState<ImpactStats | null>(null);
  const [clusters, setClusters] = useState<RiskCluster[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'complaints' | 'analytics' | 'prediction'>('overview');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    setGrievances(getMockGrievances());
    setStats(getMockImpactStats());
    setClusters(getMockRiskClusters());
  }, []);

  const filteredGrievances = grievances.filter((g) => {
    const statusMatch = statusFilter === 'ALL' || g.status === statusFilter;
    const sevMatch = severityFilter === 'ALL' || g.severityLevel === severityFilter;
    return statusMatch && sevMatch;
  });

  const handleRefresh = () => {
    setLastRefresh(new Date());
    setGrievances(getMockGrievances());
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'complaints', label: 'Complaints', icon: AlertTriangle },
    { id: 'analytics', label: 'Analytics', icon: Activity },
    { id: 'prediction', label: 'Predictive AI', icon: Zap },
  ] as const;

  return (
    <div className="min-h-screen bg-[#f0f4f8]">
      <Navbar impactStats={stats ?? undefined} />

      <div className="max-w-[1400px] mx-auto px-4 py-8">
        {/* Admin Header */}
        <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">Admin Command Centre</h1>
            </div>
            <p className="text-slate-500 text-sm ml-13">
              Last refreshed: {format(lastRefresh, 'h:mm:ss a')} •{' '}
              <button onClick={handleRefresh} className="text-blue-600 hover:underline inline-flex items-center gap-1">
                <RefreshCw className="w-3 h-3" /> Refresh
              </button>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="btn-secondary text-sm py-2.5">
              <Download className="w-4 h-4" /> Export CSV
            </button>
            <button className="btn-primary text-sm py-2.5">
              <Bell className="w-4 h-4" /> Notifications
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex gap-1 bg-white rounded-2xl p-1.5 border border-slate-200 mb-8 overflow-x-auto shadow-sm w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* =================== TAB: OVERVIEW =================== */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-6 animate-fade-in">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  icon: CheckCircle, value: stats.resolvedLast24h, label: 'Resolved Today',
                  color: 'text-emerald-600', bg: 'bg-emerald-50', trend: '+12%', trendUp: true,
                },
                {
                  icon: Clock, value: stats.pendingTotal.toLocaleString(), label: 'Total Pending',
                  color: 'text-amber-600', bg: 'bg-amber-50', trend: '-3%', trendUp: false,
                },
                {
                  icon: TrendingUp, value: stats.resolvedTotal.toLocaleString(), label: 'Total Resolved',
                  color: 'text-blue-600', bg: 'bg-blue-50', trend: '+8%', trendUp: true,
                },
                {
                  icon: Activity, value: `${stats.avgResolutionHours}h`, label: 'Avg. Resolution',
                  color: 'text-purple-600', bg: 'bg-purple-50', trend: '-5%', trendUp: true,
                },
              ].map((kpi, i) => (
                <div key={i} className="stat-card">
                  <div className="flex justify-between items-start mb-3">
                    <div className={`w-11 h-11 ${kpi.bg} rounded-xl flex items-center justify-center`}>
                      <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                      kpi.trendUp ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {kpi.trend}
                    </span>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900 mb-1">{kpi.value}</div>
                  <div className="text-sm font-medium text-slate-500">{kpi.label}</div>
                </div>
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Weekly Trend */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 mb-5">📈 Weekly Issue Trends</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={WEEKLY_DATA}>
                    <defs>
                      <linearGradient id="colorSubmitted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1a56db" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#1a56db" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0e9f6e" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#0e9f6e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                    />
                    <Legend />
                    <Area type="monotone" dataKey="submitted" name="Submitted" stroke="#1a56db" fill="url(#colorSubmitted)" strokeWidth={2} />
                    <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#0e9f6e" fill="url(#colorResolved)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Category Pie */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 mb-5">🥧 Issue Categories</h3>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={CATEGORY_DISTRIBUTION} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                      {CATEGORY_DISTRIBUTION.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => `${val}%`} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 mt-2">
                  {CATEGORY_DISTRIBUTION.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="text-slate-600">{item.name}</span>
                      </div>
                      <span className="font-semibold text-slate-900">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Department Performance */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-5">🏛️ Department SLA Performance</h3>
              <div className="space-y-4">
                {DEPT_PERFORMANCE.map((dept) => (
                  <div key={dept.dept} className="flex items-center gap-4">
                    <div className="w-32 text-xs font-semibold text-slate-700 flex-shrink-0">{dept.dept}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs text-slate-500">{dept.total} issues</span>
                        <span className={`text-xs font-bold ${dept.slaRate >= 85 ? 'text-emerald-600' : dept.slaRate >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
                          {dept.slaRate}% SLA Met
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${dept.slaRate >= 85 ? 'bg-emerald-500' : dept.slaRate >= 70 ? 'bg-amber-500' : 'bg-red-500'}`}
                          style={{ width: `${dept.slaRate}%` }}
                        />
                      </div>
                    </div>
                    <div className="w-20 text-xs text-slate-500 flex-shrink-0 text-right">
                      Avg: {dept.avgHrs}h
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =================== TAB: COMPLAINTS =================== */}
        {activeTab === 'complaints' && (
          <div className="space-y-5 animate-fade-in">
            {/* Filters */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <span className="text-sm font-semibold text-slate-600">Filters:</span>
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="form-input w-auto px-4 py-2 text-sm"
                  aria-label="Filter by status"
                >
                  <option value="ALL">All Statuses</option>
                  {Object.entries(STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  className="form-input w-auto px-4 py-2 text-sm"
                  aria-label="Filter by severity"
                >
                  <option value="ALL">All Severities</option>
                  {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <span className="text-sm text-slate-500 ml-auto">
                  Showing <strong>{filteredGrievances.length}</strong> complaints
                </span>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      {['Ticket #', 'Category', 'Title', 'Severity', 'Status', 'Location', 'Filed', 'Action'].map((h) => (
                        <th key={h} className="text-left px-5 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredGrievances.map((g, i) => (
                      <tr key={g.id} className={`border-b border-slate-50 hover:bg-slate-50 transition-colors ${i % 2 === 0 ? '' : 'bg-slate-50/30'}`}>
                        <td className="px-5 py-4">
                          <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-lg">
                            {g.ticketNumber}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="flex items-center gap-1.5 text-sm">
                            <span>{CATEGORY_ICONS[g.category]}</span>
                            <span className="text-xs text-slate-600 hidden lg:block">{CATEGORY_LABELS[g.category]}</span>
                          </span>
                        </td>
                        <td className="px-5 py-4 max-w-[220px]">
                          <p className="text-sm font-medium text-slate-900 truncate">{g.title}</p>
                          <p className="text-xs text-slate-400 truncate">{g.address}</p>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className="px-2.5 py-1 rounded-full text-xs font-bold text-white whitespace-nowrap"
                            style={{ backgroundColor: SEVERITY_COLORS[g.severityLevel] }}
                          >
                            {g.severityLevel}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className="px-2.5 py-1 rounded-full text-xs font-bold text-white whitespace-nowrap"
                            style={{ backgroundColor: STATUS_COLORS[g.status] }}
                          >
                            {STATUS_LABELS[g.status]}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="flex items-center gap-1 text-xs text-slate-500">
                            <MapPin className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate max-w-[120px]">{g.ward ?? g.district ?? '—'}</span>
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-500 whitespace-nowrap">
                          {formatDistanceToNow(new Date(g.createdAt))} ago
                        </td>
                        <td className="px-5 py-4">
                          <button
                            onClick={() => { window.location.href = `/track?ticket=${g.ticketNumber}`; }}
                            className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =================== TAB: ANALYTICS =================== */}
        {activeTab === 'analytics' && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Bar Chart */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 mb-5">📊 Daily Issue Volume (This Week)</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={WEEKLY_DATA} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                    <Legend />
                    <Bar dataKey="submitted" name="Submitted" fill="#1a56db" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="resolved" name="Resolved" fill="#0e9f6e" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Resolution Rate */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 mb-5">⚡ Resolution Rate by Dept.</h3>
                <div className="space-y-5">
                  {DEPT_PERFORMANCE.map((d) => (
                    <div key={d.dept}>
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-sm font-semibold text-slate-700">{d.dept}</span>
                        <span className="text-sm font-bold text-slate-900">{d.slaRate}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full ${d.slaRate >= 85 ? 'bg-emerald-500' : d.slaRate >= 70 ? 'bg-amber-500' : 'bg-red-500'}`}
                          style={{ width: `${d.slaRate}%`, transition: 'width 1s ease' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Category Trend */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-5">📋 Category Distribution</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={CATEGORY_DISTRIBUTION} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} width={80} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {CATEGORY_DISTRIBUTION.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* =================== TAB: PREDICTIVE AI =================== */}
        {activeTab === 'prediction' && (
          <div className="space-y-6 animate-fade-in">
            {/* Prediction Banner */}
            <div className="bg-gradient-to-r from-violet-900 to-blue-900 rounded-2xl p-6 text-white">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-violet-500/30 rounded-xl flex items-center justify-center">
                  <Zap className="w-5 h-5 text-yellow-300" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Predictive Risk Intelligence</h2>
                  <p className="text-violet-200 text-sm">Powered by Gemini AI — Analyzing historical patterns to predict future hotspots</p>
                </div>
                <span className="ml-auto px-3 py-1.5 bg-yellow-400/20 border border-yellow-400/30 text-yellow-300 text-xs font-bold rounded-full">
                  🔒 Admin Only
                </span>
              </div>
            </div>

            {/* Risk Clusters */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-2">🗺️ High-Risk Clusters Detected</h3>
              <p className="text-sm text-slate-500 mb-5">
                These zones have patterns indicating high probability of recurring civic issues.
                Proactive response recommended.
              </p>

              <div className="space-y-4">
                {clusters.map((cluster) => {
                  const risk = cluster.riskScore >= 0.8 ? 'HIGH' : cluster.riskScore >= 0.6 ? 'MEDIUM' : 'LOW';
                  return (
                    <div
                      key={cluster.id}
                      className="flex items-start gap-5 p-5 rounded-2xl border-2 border-slate-100 hover:border-violet-200 transition-all"
                    >
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                        style={{ backgroundColor: `${RISK_COLORS[risk]}20` }}
                      >
                        {CATEGORY_ICONS[cluster.category]}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h4 className="font-bold text-slate-900">{cluster.label}</h4>
                          <span
                            className="px-2.5 py-0.5 rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: RISK_COLORS[risk] }}
                          >
                            {risk} RISK
                          </span>
                          <span className="text-xs text-slate-400">
                            {cluster.category.replace('_', ' ')}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-slate-500 mb-3">
                          <span className="flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            {cluster.issueCount} issues in zone
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {cluster.radius}m radius
                          </span>
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-slate-500">Risk Probability</span>
                            <span className="font-bold" style={{ color: RISK_COLORS[risk] }}>
                              {Math.round(cluster.riskScore * 100)}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2">
                            <div
                              className="h-2 rounded-full"
                              style={{
                                width: `${cluster.riskScore * 100}%`,
                                backgroundColor: RISK_COLORS[risk],
                                transition: 'width 1.5s ease',
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      <button className="btn-secondary text-xs py-2 px-4 flex-shrink-0">
                        Preemptive Action <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Prediction Metrics */}
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { icon: '🎯', label: 'Model Accuracy', value: '87.3%', desc: 'Based on 6-month training data' },
                { icon: '🔮', label: 'Predictions Made', value: '1,247', desc: 'This quarter' },
                { icon: '⚡', label: 'Issues Prevented', value: '342', desc: 'Proactive maintenance done' },
              ].map((m, i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 text-center shadow-sm">
                  <div className="text-4xl mb-3">{m.icon}</div>
                  <div className="text-3xl font-extrabold text-slate-900 mb-1">{m.value}</div>
                  <div className="text-sm font-semibold text-slate-700 mb-1">{m.label}</div>
                  <div className="text-xs text-slate-400">{m.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
