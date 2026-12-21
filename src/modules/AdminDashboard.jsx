'use client'; // Mandatory for Next.js App Router

import React, { useState, useMemo } from 'react';
import { useHospitalStore } from '../store';
import { 
  Users, Activity, DollarSign, Target, TrendingUp, 
  MapPin, Clock, Globe, ShieldCheck, Zap, 
  BarChart3, PieChart as PieChartIcon, ArrowUpRight, ArrowDownRight,
  Search, Filter, MoreHorizontal, Download, LayoutDashboard
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Cell 
} from 'recharts';

// ============================================================================
// 1. DATA INTELLIGENCE & MOCK ENGINE
// ============================================================================
const formatCr = (val) => `₹${(val).toFixed(2)} Cr`;

export default function AdminDashboard() {
  const [timeframe, setTimeframe] = useState('30d');

  // --- FOUNDER ANALYTICS LOGIC ---
  const stats = useMemo(() => [
    { label: 'Total Projects Analyzed', value: '142', change: '+12%', trend: 'up', icon: BarChart3, color: 'text-[#00E5FF]' },
    { label: 'Gross CAPEX Simulated', value: '₹1,840 Cr', change: '+₹210 Cr', trend: 'up', icon: DollarSign, color: 'text-[#D4AF37]' },
    { label: 'Conversion Rate (Free → Pro)', value: '14.2%', change: '-0.4%', trend: 'down', icon: Target, color: 'text-purple-400' },
    { label: 'Active Lead Value', value: '₹42.5 Cr', change: '+18%', trend: 'up', icon: Zap, color: 'text-emerald-400' }
  ], []);

  const chartData = [
    { month: 'Oct', projects: 12, revenue: 1.2 },
    { month: 'Nov', projects: 18, revenue: 1.8 },
    { month: 'Dec', projects: 15, revenue: 1.5 },
    { month: 'Jan', projects: 22, revenue: 2.4 },
    { month: 'Feb', projects: 31, revenue: 3.1 },
    { month: 'Mar', projects: 42, revenue: 4.5 }
  ];

  const regionalData = [
    { city: 'Surat', count: 48, color: '#D4AF37' },
    { city: 'Vadodara', count: 24, color: '#00E5FF' },
    { city: 'Ankleshwar', count: 18, color: '#10B981' },
    { city: 'Ahmedabad', count: 12, color: '#3B82F6' },
    { city: 'Mumbai', count: 10, color: '#8B5CF6' }
  ];

  const recentActivity = [
    { id: 1, user: "Dr. Rajesh Shah", action: "Unlocked Nova Lifeline DPR", time: "2 mins ago", value: "₹45 Cr" },
    { id: 2, user: "Spinetics Hospital Group", action: "Generated 100-Bed BOQ", time: "14 mins ago", value: "₹22 Cr" },
    { id: 3, user: "Amit Mehra", action: "New Pro Upgrade", time: "1 hour ago", value: "₹2,999" }
  ];

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700 pb-40">
      
      {/* ------------------------------------------------------------------------
          HEADER & TIMEFRAME
      ------------------------------------------------------------------------- */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-[#051626] border border-white/10 p-8 rounded-[40px] shadow-2xl">
        <div>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white flex items-center gap-4">
            <LayoutDashboard className="text-[#D4AF37]" size={40}/> Founder <span className="text-white/50">Terminal</span>
          </h1>
          <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mt-2 flex items-center gap-2">
            <Globe size={12} className="text-[#00E5FF]"/> Global Project Oversight • Innovate India HQ
          </p>
        </div>

        <div className="flex bg-[#010810] p-1.5 rounded-2xl border border-white/5 shadow-inner">
          {['24h', '7d', '30d', 'All'].map((t) => (
            <button 
              key={t} onClick={() => setTimeframe(t)}
              className={`px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${timeframe === t ? 'bg-[#D4AF37] text-black shadow-lg' : 'text-white/30 hover:text-white'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------------------------
          KPI GRID
      ------------------------------------------------------------------------- */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-[#051626] border border-white/5 p-8 rounded-[30px] shadow-xl relative overflow-hidden group hover:border-white/20 transition-all">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>
            <div className="relative z-10 space-y-4">
              <div className="flex justify-between items-start">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/30">{stat.label}</p>
                <div className={`p-2 rounded-xl bg-[#010810] border border-white/5 ${stat.color}`}><stat.icon size={16}/></div>
              </div>
              <div className="flex items-end justify-between">
                <h4 className="text-3xl font-black text-white font-mono tracking-tighter">{stat.value}</h4>
                <div className={`flex items-center gap-1 text-[10px] font-black ${stat.trend === 'up' ? 'text-emerald-400' : 'text-red-400'}`}>
                  {stat.trend === 'up' ? <ArrowUpRight size={12}/> : <ArrowDownRight size={12}/>}
                  {stat.change}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* ------------------------------------------------------------------------
            MAIN GROWTH CHART
        ------------------------------------------------------------------------- */}
        <div className="lg:col-span-8 bg-[#051626] border border-white/5 p-10 rounded-[40px] shadow-2xl">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-xl font-black uppercase tracking-widest text-white">Platform Velocity</h3>
              <p className="text-[10px] text-white/30 font-black uppercase tracking-widest mt-1">Monthly Project Throughput vs GTV Revenue</p>
            </div>
            <button className="p-3 bg-[#010810] border border-white/5 rounded-xl text-white/40 hover:text-white transition-colors"><MoreHorizontal size={20}/></button>
          </div>
          
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorProj" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#00E5FF" stopOpacity={0.3}/><stop offset="95%" stopColor="#00E5FF" stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" vertical={false} />
                <XAxis dataKey="month" stroke="#ffffff30" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff30" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#010810', border: '1px solid #ffffff10', borderRadius: '16px', fontSize: '12px', fontWeight: 'bold' }} itemStyle={{ color: '#fff' }} />
                <Area type="monotone" dataKey="projects" stroke="#00E5FF" strokeWidth={4} fillOpacity={1} fill="url(#colorProj)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ------------------------------------------------------------------------
            REGIONAL DISTRIBUTION
        ------------------------------------------------------------------------- */}
        <div className="lg:col-span-4 bg-[#051626] border border-white/5 p-10 rounded-[40px] shadow-2xl">
          <h3 className="text-xl font-black uppercase tracking-widest text-white mb-8 flex items-center gap-3">
            <MapPin className="text-[#D4AF37]" size={20}/> Regional Heat
          </h3>
          <div className="space-y-6">
            {regionalData.map((data, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-black uppercase tracking-widest text-white/60">{data.city}</span>
                  <span className="text-sm font-black text-white font-mono">{data.count}%</span>
                </div>
                <div className="h-2 w-full bg-[#010810] rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${data.count}%`, backgroundColor: data.color }}></div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 p-6 bg-[#010810]/50 border border-[#D4AF37]/20 rounded-3xl">
            <p className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest mb-2 flex items-center gap-2"><Zap size={12}/> Strategy Insight</p>
            <p className="text-[11px] font-bold text-white/50 leading-relaxed">
              Surat remains the primary volume driver. Focus ad-spend on the Vadodara-Ankleshwar belt to capture the emerging industrial hospital demand.
            </p>
          </div>
        </div>

      </div>

      {/* ------------------------------------------------------------------------
          LIVE FEED & SYSTEM HEALTH
      ------------------------------------------------------------------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Activity Feed */}
        <div className="lg:col-span-7 bg-[#051626] border border-white/5 rounded-[40px] shadow-2xl overflow-hidden">
          <div className="p-8 border-b border-white/5 flex justify-between items-center bg-white/5">
            <h3 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-3"><Clock size={16} className="text-[#00E5FF]"/> Real-time Terminal Stream</h3>
            <button className="text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors">View All Logs</button>
          </div>
          <div className="divide-y divide-white/5">
            {recentActivity.map((log) => (
              <div key={log.id} className="p-8 flex items-center justify-between hover:bg-white/5 transition-all group">
                <div className="flex items-center gap-5">
                  <div className="w-10 h-10 rounded-xl bg-[#010810] border border-white/5 flex items-center justify-center text-white/20 group-hover:border-[#00E5FF]/30 transition-all">
                    <Activity size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-black text-white">{log.user}</p>
                    <p className="text-[10px] text-white/30 font-bold uppercase tracking-tight mt-1">{log.action}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-[#D4AF37] font-mono">{log.value}</p>
                  <p className="text-[9px] text-white/20 font-black uppercase tracking-widest mt-1">{log.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Health */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#051626] border border-white/10 p-10 rounded-[40px] shadow-2xl">
            <h3 className="text-sm font-black uppercase tracking-widest text-white mb-8 flex items-center gap-3"><ShieldCheck size={18} className="text-emerald-400"/> Security & Health</h3>
            <div className="grid grid-cols-2 gap-6">
              <div className="p-6 bg-[#010810] border border-white/5 rounded-3xl">
                <p className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-2">Supabase Sync</p>
                <p className="text-xs font-black text-emerald-400 flex items-center gap-2"><CheckCircle size={12}/> ONLINE</p>
              </div>
              <div className="p-6 bg-[#010810] border border-white/5 rounded-3xl">
                <p className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-2">API Latency</p>
                <p className="text-xs font-black text-white font-mono">24ms</p>
              </div>
              <div className="p-6 bg-[#010810] border border-white/5 rounded-3xl">
                <p className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-2">Auth Instances</p>
                <p className="text-xs font-black text-white font-mono">1.2k Sessions</p>
              </div>
              <div className="p-6 bg-[#010810] border border-white/5 rounded-3xl">
                <p className="text-[9px] text-white/30 uppercase font-black tracking-widest mb-2">n8n Workers</p>
                <p className="text-xs font-black text-[#00E5FF] flex items-center gap-2"><Zap size={12}/> 8 ACTIVE</p>
              </div>
            </div>
          </div>
          
          <button onClick={() => window.open('https://app.n8n.cloud/')} className="w-full py-6 bg-white/5 border border-white/10 hover:border-[#D4AF37]/50 rounded-[30px] flex items-center justify-center gap-3 transition-all group">
            <Zap size={18} className="text-[#D4AF37] group-hover:scale-125 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-[3px] text-white/50 group-hover:text-white">Access Workflow Engine</span>
          </button>
        </div>

      </div>

    </div>
  );
}

function CheckCircle({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}