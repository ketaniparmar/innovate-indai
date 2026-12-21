'use client';

import React, { useState, useMemo } from 'react';
import { runWarSimulation } from '@/engine/warSimulatorEngine';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Zap, BadgeCheck } from 'lucide-react';
import ChartContainer from '@/components/ChartContainer';

export default function FinancialWarRoom({ project }) {
  // 1. STATE CONFIGURATION
  const [params, setParams] = useState({
    occupancyRate: 0.60,
    avgTicketSize: 18000
  });

  // 2. MATH ENGINE MEMOIZATION
  const data = useMemo(() => {
    // Extract safely from global store, with 60-bed fallback just in case
    const beds = project?.inputs?.beds || 60;
    const capex = project?.financial?.totalCapex || (beds * 5500000);

    return runWarSimulation({
      beds,
      totalCapex: capex,
      occupancyRate: params.occupancyRate,
      avgTicketSize: params.avgTicketSize,
      compliance: 'nabh_6' // ✅ HARD-LOCKED TO NABH 6TH EDITION
    });
  }, [project, params]);

  const formatCr = (val) => `₹${(val / 10000000).toFixed(2)} Cr`;

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700">
      
      {/* ========================================================== */}
      {/* KPI STRIP                                                  */}
      {/* ========================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KPICard 
          label="Safety Probability" 
          value={`${data.metrics?.probability?.toFixed(1) || 0}%`} 
          status={data.metrics?.isBankable} 
          sub="NABH 6.0 Institutional Grade" 
        />
        <KPICard 
          label="Average DSCR" 
          value={data.metrics?.avgDscr?.toFixed(2) || '0.00'} 
          sub="Debt Coverage Ratio" 
        />
        <KPICard 
          label="Stress Threshold" 
          value={data.metrics?.worstDscr?.toFixed(2) || '0.00'} 
          highlight 
          sub="99% Confidence Interval" 
        />
      </div>

      {/* ========================================================== */}
      {/* ENGINE DASHBOARD                                           */}
      {/* ========================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* CONTROLS (LEFT PANEL) */}
        <aside className="lg:col-span-1 bg-[#051626]/80 border border-white/5 rounded-[32px] p-8 space-y-10 shadow-2xl">
          <p className="text-white/30 text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
            <Zap size={14} className="text-[#D4AF37]" /> Stress Variables
          </p>
          
          <div className="space-y-8">
            <ControlSlider 
              label="Occupancy" 
              value={`${(params.occupancyRate * 100).toFixed(0)}%`} 
              min={0.3} max={0.9} step={0.05} 
              current={params.occupancyRate} 
              onChange={(v) => setParams(p => ({ ...p, occupancyRate: v }))} 
            />
            <ControlSlider 
              label="Ticket (ARPOB)" 
              value={`₹${params.avgTicketSize.toLocaleString()}`} 
              min={5000} max={50000} step={1000} 
              current={params.avgTicketSize} 
              onChange={(v) => setParams(p => ({ ...p, avgTicketSize: v }))} 
            />
            
            <div className="pt-6 border-t border-white/5">
              <p className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-4">Accreditation Active</p>
              <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 p-4 rounded-2xl flex items-center gap-3">
                <BadgeCheck className="text-[#D4AF37]" size={20} />
                <span className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest">NABH 6th Edition</span>
              </div>
            </div>
          </div>
        </aside>

        {/* RECHARTS DATA VISUALIZATION (RIGHT PANEL) */}
        <main className="lg:col-span-3">
          <ChartContainer height={520} title="10-Year NABH Strategic Cash Flow">
            {/* ✅ FIX: width="99%" stops the annoying ResizeObserver terminal bug */}
            <ResponsiveContainer width="99%" height="100%">
              <AreaChart data={data.projections || []} margin={{ top: 20, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00E5FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="year" stroke="#ffffff20" fontSize={10} tickLine={false} />
                <YAxis stroke="#ffffff20" fontSize={10} tickLine={false} tickFormatter={(v) => `₹${(v/10000000).toFixed(1)}Cr`} />
                
                <Tooltip 
                  contentStyle={{ backgroundColor: '#051626', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px' }} 
                  itemStyle={{ color: '#ffffff', fontWeight: 'bold', fontSize: '12px' }}
                  formatter={(val) => formatCr(val)} 
                />
                
                <Area type="monotone" dataKey="revenue" stroke="#00E5FF" fillOpacity={1} fill="url(#colorRev)" strokeWidth={3} />
                <Area type="monotone" dataKey="ebitda" stroke="#D4AF37" fillOpacity={0} strokeWidth={2} strokeDasharray="8 8" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </main>

      </div>
    </div>
  );
}

// --- MICRO-COMPONENTS ---

function KPICard({ label, value, status, highlight, sub }) {
  return (
    <div className={`p-8 rounded-[32px] border ${highlight ? 'bg-gradient-to-br from-[#D4AF37]/10 to-transparent border-[#D4AF37]/30' : 'bg-[#051626]/60 border-white/5'} relative overflow-hidden group hover:border-white/10 transition-all`}>
       {status === false && <div className="absolute top-0 left-0 w-1.5 h-full bg-red-500 animate-pulse" />}
       <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-3 ${highlight ? 'text-[#D4AF37]' : 'text-white/40'}`}>{label}</p>
       <h3 className={`text-5xl font-black font-mono tracking-tighter ${highlight ? 'text-[#D4AF37]' : status === false ? 'text-red-400' : 'text-white'}`}>{value}</h3>
       <p className="text-[9px] text-white/20 font-bold uppercase mt-3 tracking-widest">{sub}</p>
    </div>
  );
}

function ControlSlider({ label, value, min, max, step, current, onChange }) {
  return (
    <div className="space-y-4">
      {/* ✅ FIX: Added gap-4 and specialized styling to separate the label and value */}
      <div className="flex justify-between items-center gap-4 text-[10px] font-black uppercase tracking-widest">
        <span className="text-white/40">{label}</span>
        <span className="text-[#D4AF37] font-mono bg-[#D4AF37]/10 px-2 py-1 rounded-md border border-[#D4AF37]/20">
          {value}
        </span>
      </div>
      <input 
        type="range" min={min} max={max} step={step} value={current} 
        onChange={(e) => onChange(parseFloat(e.target.value))} 
        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#D4AF37] hover:accent-white transition-all" 
      />
    </div>
  );
}