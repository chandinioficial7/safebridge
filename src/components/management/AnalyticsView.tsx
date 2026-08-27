import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  PieChart,
  Activity,
  Clock,
  TrendingUp,
  Award,
  ShieldCheck,
  Building2,
  Users,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';

export const AnalyticsView: React.FC = () => {
  const { incidents } = useApp();

  const responseTimeData = [
    { hour: '06:00', avgMins: 5.2, target: 8.0 },
    { hour: '08:00', avgMins: 6.8, target: 8.0 },
    { hour: '10:00', avgMins: 5.9, target: 8.0 },
    { hour: '12:00', avgMins: 7.1, target: 8.0 },
    { hour: '14:00', avgMins: 5.4, target: 8.0 },
    { hour: '16:00', avgMins: 6.4, target: 8.0 },
    { hour: '18:00', avgMins: 6.1, target: 8.0 },
    { hour: '20:00', avgMins: 5.3, target: 8.0 },
  ];

  const categoryDistribution = [
    { category: 'Cardiac / STEMI', count: 42, color: '#ef4444' },
    { category: 'Motor Collision', count: 35, color: '#f59e0b' },
    { category: 'Respiratory / Asthma', count: 28, color: '#0ea5e9' },
    { category: 'Severe Trauma / Bleed', count: 19, color: '#ec4899' },
    { category: 'Stroke (FAST)', count: 14, color: '#8b5cf6' },
    { category: 'Fire / Hazmat', count: 8, color: '#f97316' },
  ];

  return (
    <div id="analytics-view-container" className="space-y-6">
      
      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Average Response Time</span>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">5m 48s</span>
            <span className="text-xs text-emerald-400 font-bold">28% Faster vs Target</span>
          </div>
          <p className="text-[11px] text-slate-500">Benchmark target is under 8 minutes.</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Golden Hour Compliance</span>
            <Award className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">96.4%</span>
            <span className="text-xs text-sky-400 font-bold">+2.1% MoM</span>
          </div>
          <p className="text-[11px] text-slate-500">Arrival to definitive surgical care in &lt;60m.</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Triage Accuracy Index</span>
            <ShieldCheck className="w-4 h-4 text-purple-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">98.8%</span>
            <span className="text-xs text-purple-400 font-bold">Zero Mis-Triages</span>
          </div>
          <p className="text-[11px] text-slate-500">AI Symptom validation paired with CAD.</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Trauma Bed Turnaround</span>
            <Building2 className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">18.2m</span>
            <span className="text-xs text-amber-400 font-bold">-4.5 min</span>
          </div>
          <p className="text-[11px] text-slate-500">Ambulance ER bay handoff turnaround.</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Response Time Trend Area Chart */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">EMS Response Time Across Shifts (Minutes)</h3>
              <p className="text-xs text-slate-400">Live 24-hour CAD response clock</p>
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-800">
              Optimal
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={responseTimeData}>
                <defs>
                  <linearGradient id="timeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="hour" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={[0, 10]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="avgMins" name="Response Time" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#timeGradient)" />
                <Area type="monotone" dataKey="target" name="Target (8 min)" stroke="#ef4444" strokeDasharray="4 4" strokeWidth={1.5} fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution Bar Chart */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Emergency Call Volume by Triage Category</h3>
              <p className="text-xs text-slate-400">30-day regional distribution</p>
            </div>
            <span className="text-xs font-mono text-slate-400">Total: 146 Calls</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryDistribution} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" fontSize={11} />
                <YAxis type="category" dataKey="category" stroke="#94a3b8" fontSize={11} width={130} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                />
                <Bar dataKey="count" name="Incidents" fill="#6366f1" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
