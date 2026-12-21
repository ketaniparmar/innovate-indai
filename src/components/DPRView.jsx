// src/modules/DPRView.jsx
import React, { useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import BlurGate from '../components/BlurGate';
import InlineUnlock from '../components/InlineUnlock';
import UpgradeCard from '../components/UpgradeCard';
import { FileText, Download, Building2, Activity, PieChart } from 'lucide-react';

export default function DPRView({ supabase }) {
  const { session, role, hasAccess, markFreeDPRUsed, updateSession } = useAuth();

  // Mark the free DPR as used once they view this page
  useEffect(() => {
    markFreeDPRUsed();
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8 text-white font-sans">
      
      {/* HEADER (ALWAYS VISIBLE) */}
      <div className="border-b border-white/10 pb-6 flex justify-between items-end">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-full mb-3">
            DPR Generated Successfully
          </div>
          <h1 className="text-4xl font-black uppercase tracking-tighter">
            Feasibility <span className="text-[#D4AF37]">Report</span>
          </h1>
        </div>
        
        {/* PRO GATE: EXPORT BUTTON */}
        {hasAccess('pro') ? (
          <button className="bg-[#D4AF37] text-black px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2">
            <Download size={16} /> Download Full DPR
          </button>
        ) : (
          <button className="bg-white/5 border border-white/10 text-white/50 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest cursor-not-allowed flex items-center gap-2">
            <Lock size={16} /> Export Locked
          </button>
        )}
      </div>

      {/* LAYER 1: FREE VISIBLE SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#051626] border border-white/5 p-6 rounded-2xl">
          <Activity className="text-[#D4AF37] mb-3" size={24} />
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Total Built-Up Area</p>
          <h3 className="text-2xl font-black">85,000 Sq.Ft</h3>
        </div>
        <div className="bg-[#051626] border border-white/5 p-6 rounded-2xl">
          <Building2 className="text-[#D4AF37] mb-3" size={24} />
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Bed Capacity</p>
          <h3 className="text-2xl font-black">100 Beds</h3>
        </div>
        <div className="bg-[#051626] border border-white/5 p-6 rounded-2xl">
          <PieChart className="text-[#D4AF37] mb-3" size={24} />
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Estimated Base CAPEX</p>
          <h3 className="text-2xl font-black">₹32.5 Cr</h3>
        </div>
      </div>

      {/* LAYER 2: LEAD GATE (FINANCIALS) */}
      <BlurGate 
        isLocked={!hasAccess('lead')} 
        overlay={<InlineUnlock updateSession={updateSession} supabase={supabase} />}
      >
        <div className="bg-[#051626] border border-white/5 p-8 rounded-2xl space-y-6">
          <h3 className="text-xl font-black uppercase tracking-widest border-b border-white/5 pb-4">
            10-Year Financial Projections
          </h3>
          <div className="grid grid-cols-2 gap-4">
             <div>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Projected IRR</p>
                <p className="text-3xl font-black text-emerald-400">22.4%</p>
             </div>
             <div>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Break-Even Point</p>
                <p className="text-3xl font-black text-[#D4AF37]">3.8 Years</p>
             </div>
          </div>
          <p className="text-sm text-white/70 leading-relaxed font-medium">
            Based on Tier-2 demographic models, stabilizing at 65% occupancy by Year 2 generates an annual EBITDA of ₹8.4 Cr, resulting in a highly favorable Debt Service Coverage Ratio (DSCR) of 1.8x.
          </p>
        </div>
      </BlurGate>

      {/* LAYER 3: PRO GATE (MASTER BOQ & EXPORT) */}
      <BlurGate 
        isLocked={!hasAccess('pro')} 
        overlay={<UpgradeCard session={session} updateSession={updateSession} />}
      >
        <div className="bg-[#051626] border border-white/5 p-8 rounded-2xl">
          <h3 className="text-xl font-black uppercase tracking-widest border-b border-white/5 pb-4 mb-6">
            Detailed Master BOQ (Civil & MEP)
          </h3>
          
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-[10px] text-gray-400 uppercase tracking-widest border-b border-white/5">
                <th className="pb-3">Category</th>
                <th className="pb-3">Specs</th>
                <th className="pb-3 text-right">Est. Cost (Cr)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-bold">
              <tr>
                <td className="py-4 text-[#D4AF37]">Civil Construction</td>
                <td className="py-4 text-white/70">NABH Standard Shell & Core</td>
                <td className="py-4 text-right">₹ 14.20</td>
              </tr>
              <tr>
                <td className="py-4 text-[#D4AF37]">HVAC & Medical Gas</td>
                <td className="py-4 text-white/70">AHUs, Manifolds, Piping</td>
                <td className="py-4 text-right">₹ 4.80</td>
              </tr>
              <tr>
                <td className="py-4 text-[#D4AF37]">Major Equipment</td>
                <td className="py-4 text-white/70">Cath Lab, MRI, 3x Modular OTs</td>
                <td className="py-4 text-right">₹ 10.50</td>
              </tr>
            </tbody>
          </table>
        </div>
      </BlurGate>

    </div>
  );
}