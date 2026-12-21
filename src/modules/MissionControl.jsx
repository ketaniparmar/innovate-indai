'use client';

import React, { useState, useMemo } from 'react';
import { Target, DollarSign, Clock, BarChart3, Building2, TrendingUp, Info } from 'lucide-react';

export default function MissionControl({ project }) {
  // ✅ DATA AUDIT: Bind strictly to project store. No hardcoded 100 beds.
  const beds = project?.inputs?.beds || 0;
  const speciality = project?.inputs?.speciality || 'Multispeciality';
  const cityTier = project?.inputs?.cityTier || 'Tier 2';

  // ROI Local State for Real-Time Simulation
  const [roiParams, setRoiParams] = useState({
    avgMargin: 0.22, // 22% EBITDA Margin
    occupancyGoal: 0.70, // 70% Target
    capexPerBed: 5500000 // ₹55 Lakh per bed avg
  });

  // --- ROI ENGINE LOGIC ---
  const calculations = useMemo(() => {
    const totalCapex = beds * roiParams.capexPerBed;
    const annualRevenue = beds * roiParams.occupancyGoal * 18000 * 365; // Based on 18k ARPOB
    const annualEbitda = annualRevenue * roiParams.avgMargin;
    const paybackYears = annualEbitda > 0 ? totalCapex / annualEbitda : 0;

    return {
      totalCapex,
      annualEbitda,
      paybackYears: paybackYears.toFixed(1),
      breakevenProgress: Math.min((1 / paybackYears) * 100, 100).toFixed(0)
    };
  }, [beds, roiParams]);

  const formatCr = (val) => `₹${(val / 10000000).toFixed(2)} Cr`;

  return (
    <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* 1. PROJECT SNAPSHOT HEADER */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SnapshotCard label="Operational Scale" value={`${beds} Beds`} sub={speciality} icon={Building2} />
        <SnapshotCard label="Investment Tier" value={cityTier} sub="Economic Zone" icon={Target} />
        <SnapshotCard label="Est. Total Capex" value={formatCr(calculations.totalCapex)} sub="Project Outlay" icon={DollarSign} color="text-[#D4AF37]" />
        <SnapshotCard label="Payback Window" value={`${calculations.paybackYears} Years`} sub="Est. Breakeven" icon={Clock} color="text-[#00E5FF]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 2. THE INTERACTIVE ROI CALCULATOR */}
        <div className="lg:col-span-2 bg-[#051626]/60 backdrop-blur-xl border border-white/5 rounded-[32px] p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-white font-black uppercase tracking-widest text-sm">Strategic ROI Engine</h3>
              <p className="text-white/30 text-[9px] font-bold uppercase tracking-[0.2em] mt-1">Institutional Yield Modeling</p>
            </div>
            <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/10 flex items-center gap-2">
              <span className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest">Live Projection</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <CalculatorSlider 
                label="Target EBITDA Margin" 
                value={`${(roiParams.avgMargin * 100).toFixed(0)}%`}
                min={0.1} max={0.4} step={0.01} current={roiParams.avgMargin}
                onChange={(v) => setRoiParams({...roiParams, avgMargin: v})}
              />
              <CalculatorSlider 
                label="Stabilized Occupancy" 
                value={`${(roiParams.occupancyGoal * 100).toFixed(0)}%`}
                min={0.4} max={0.9} step={0.05} current={roiParams.occupancyGoal}
                onChange={(v) => setRoiParams({...roiParams, occupancyGoal: v})}
              />
              <CalculatorSlider 
                label="Capex Intensity / Bed" 
                value={`₹${(roiParams.capexPerBed / 100000).toFixed(0)}L`}
                min={3000000} max={10000000} step={100000} current={roiParams.capexPerBed}
                onChange={(v) => setRoiParams({...roiParams, capexPerBed: v})}
              />
            </div>

            <div className="bg-[#010810]/40 rounded-[24px] p-8 border border-white/5 flex flex-col justify-center items-center text-center relative overflow-hidden">
               {/* Visual Background Progress Ring (Simplified CSS version) */}
               <div className="w-32 h-32 rounded-full border-4 border-white/5 flex items-center justify-center mb-6 relative">
                  <div className="absolute inset-0 rounded-full border-4 border-[#D4AF37] border-t-transparent animate-spin-slow" />
                  <span className="text-2xl font-black text-white font-mono">{calculations.breakevenProgress}%</span>
               </div>
               <p className="text-industrial opacity-50 mb-2">Annual Yield Velocity</p>
               <h4 className="text-2xl font-black text-[#10B981] font-mono">{formatCr(calculations.annualEbitda)}</h4>
               <p className="text-[9px] text-white/20 font-bold uppercase tracking-widest mt-2">Projected Annual EBITDA</p>
            </div>
          </div>
        </div>

        {/* 3. FEASIBILITY AUDIT LOG */}
        <div className="bg-[#051626]/40 border border-white/5 rounded-[32px] p-8">
          <h3 className="text-industrial mb-6 opacity-40">Feasibility Checklist</h3>
          <div className="space-y-4">
            <AuditItem label="Land Use (CLU) Verified" status={true} />
            <AuditItem label="NABH Structural Compliance" status={true} />
            <AuditItem label="Fire NOC & AERB Shielding" status={true} />
            <AuditItem label="TPA Empanelment Window" status={false} />
            <div className="mt-8 p-4 bg-blue-500/5 border border-blue-500/20 rounded-2xl flex gap-3">
              <Info size={16} className="text-blue-400 shrink-0" />
              <p className="text-[10px] text-blue-200/60 leading-relaxed font-medium">
                DPR generation will unlock the full clinical workload analysis and department-wise space programming.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function SnapshotCard({ label, value, sub, icon: Icon, color = "text-white" }) {
  return (
    <div className="bg-[#051626]/40 border border-white/5 p-6 rounded-[24px] flex items-center gap-4">
      <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center shrink-0">
        <Icon size={20} className="text-white/20" />
      </div>
      <div>
        <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] mb-1">{label}</p>
        <h4 className={`text-xl font-black ${color} tracking-tight`}>{value}</h4>
        <p className="text-[8px] font-bold text-white/30 uppercase tracking-widest mt-0.5">{sub}</p>
      </div>
    </div>
  );
}

function CalculatorSlider({ label, value, min, max, step, current, onChange }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <label className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">{label}</label>
        <span className="text-xs font-mono text-[#D4AF37] font-black">{value}</span>
      </div>
      <input 
        type="range" min={min} max={max} step={step} value={current}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-[#D4AF37] hover:accent-white transition-all"
      />
    </div>
  );
}

function AuditItem({ label, status }) {
  return (
    <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
      <span className="text-[10px] font-bold text-white/60 uppercase tracking-wide">{label}</span>
      <div className={`w-2 h-2 rounded-full ${status ? 'bg-[#10B981] shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-white/10'}`} />
    </div>
  );
}