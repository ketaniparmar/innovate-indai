'use client';

import React, { useState, useMemo } from 'react';
import { runWarSimulation } from '@/engine/warSimulatorEngine'; // ✅ Using absolute alias for safety
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { ShieldAlert, TrendingUp, DollarSign, Activity } from 'lucide-react';

export default function FinancialWarRoom({ project }) {
  const [params, setParams] = useState({
    occupancyRate: 0.60,
    avgTicketSize: 18000,
    interestRate: 0.105
  });

  const data = useMemo(() => {
    try {
      return runWarSimulation({
        beds: project?.inputs?.beds || 100,
        totalCapex: project?.financial?.totalCapex || 500000000,
        ...params
      });
    } catch (error) {
      console.error("Simulation Engine Error:", error);
      // ✅ FALLBACK MATRIX: Prevents total UI crash if the math engine breaks
      return {
        metrics: { isBankable: false, averageDSCR: 'Error' },
        projections: []
      };
    }
  }, [project, params]);

  const formatCr = (val) => `₹${(val / 10000000).toFixed(2)} Cr`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div className="lg:col-span-1 bg-[#051626] border border-white/5 rounded-3xl p-6 space-y-8">
        <div>
          <h3 className="text-white text-xs font-black uppercase tracking-widest mb-6 flex items-center gap-2">
            <ShieldAlert size={14} className="text-[#D4AF37]" /> Stress Variables
          </h3>
          
          <div className="space-y-6">
            <ControlSlider 
              label="Target Occupancy" value={`${(params.occupancyRate * 100).toFixed(0)}%`}
              min={0.3} max={0.9} step={0.05} current={params.occupancyRate}
              onChange={(v) => setParams(p => ({ ...p, occupancyRate: v }))}
            />
            <ControlSlider 
              label="Avg. Ticket (ARPOB)" value={`₹${params.avgTicketSize.toLocaleString()}`}
              min={10000} max={50000} step={1000} current={params.avgTicketSize}
              onChange={(v) => setParams(p => ({ ...p, avgTicketSize: v }))}
            />
          </div>
        </div>

        <div className="pt-6 border-t border-white/5">
          <p className="text-[10px] text-white/30 uppercase font-black mb-2">Verdict</p>
          <div className={`p-4 rounded-2xl border ${data.metrics.isBankable ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
            <p className="text-xs font-black uppercase">{data.metrics.isBankable ? 'Bankable Project' : 'High Risk Profile'}</p>
            <p className="text-[9px] mt-1 opacity-70">Avg DSCR: {data.metrics.averageDSCR}</p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-3 space-y-6">
        <div className="bg-[#010810] border border-white/5 rounded-3xl p-8">
          <h4 className="text-white font-bold mb-8 flex items-center gap-2">
            <TrendingUp size={18} className="text-[#00E5FF]" /> 10-Year Cash Flow Projection
          </h4>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.projections}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00E5FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="year" stroke="#ffffff20" fontSize={10} tickFormatter={(v) => `Yr ${v}`} />
                <YAxis stroke="#ffffff20" fontSize={10} tickFormatter={(v) => `₹${v/10000000}Cr`} />
                <Tooltip contentStyle={{ backgroundColor: '#051626', border: '1px solid #ffffff10', borderRadius: '12px' }} formatter={(val) => formatCr(val)} />
                <Area type="monotone" dataKey="revenue" stroke="#00E5FF" fillOpacity={1} fill="url(#colorRev)" strokeWidth={3} />
                <Area type="monotone" dataKey="ebitda" stroke="#D4AF37" fillOpacity={0} strokeWidth={2} strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function ControlSlider({ label, value, min, max, step, current, onChange }) {
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <label className="text-[10px] font-bold text-white/50 uppercase tracking-widest">{label}</label>
        <span className="text-xs font-mono text-white font-bold">{value}</span>
      </div>
      <input 
        type="range" min={min} max={max} step={step} value={current}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
      />
    </div>
  );
}