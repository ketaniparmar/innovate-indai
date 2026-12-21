'use client';

import React, { useState, useMemo } from 'react';
import { useHospitalStore } from '@/lib/store';
import { 
  Download, HardHat, Zap, Syringe, Layers, 
  ArrowUpRight, FileSpreadsheet, Sparkles, CheckCircle2, AlertCircle
} from 'lucide-react';

// ✅ Premium Numeric Formatting
const formatCr = (val) => `₹${(val / 10000000).toFixed(2)} Cr`;
const formatNum = (val) => new Intl.NumberFormat('en-IN').format(Math.round(val));

export default function SmartBOQ() {
  const { project, logEvent } = useHospitalStore();
  const [quality, setQuality] = useState("nabh"); 

  // ✅ AUDIT FIX: No more hardcoded 100 beds. Strict reactivity to Store.
  const beds = project?.inputs?.beds || 0;
  const areaSqFt = project?.feasibility?.totalBuiltUpArea || (beds * 650);
  const baseCost = project?.financial?.totalCapex || (beds * 5500000);

  const boqIntel = useMemo(() => {
    if (!beds) return null;

    const qMult = quality === 'premium' ? 1.25 : quality === 'nabh' ? 1.10 : 1.0;
    const adjustedTotal = baseCost * qMult;

    const categories = [
      { 
        id: 'civil', 
        name: 'Civil & Interior', 
        icon: HardHat, 
        color: '#D4AF37', 
        total: adjustedTotal * 0.45,
        items: [
          { desc: 'Structural Shell & RCC', qty: areaSqFt, unit: 'sqft', rate: 1200 * qMult, status: 'Normal' },
          { desc: 'Medical Grade Vinyl Flooring', qty: Math.round(areaSqFt * 0.7), unit: 'sqft', rate: 180 * qMult, status: 'Below Avg', ve: 'Switching to local premium brands saves ₹18L' },
          { desc: 'Lead Shielding (Radiology)', qty: 1, unit: 'LS', rate: 1500000, status: 'High', priceAlert: 'high' }
        ]
      },
      { 
        id: 'mep', 
        name: 'MEP & Electrical', 
        icon: Zap, 
        color: '#00E5FF', 
        total: adjustedTotal * 0.15,
        items: [
          { desc: 'HVAC AHU Units (Class 10k)', qty: Math.ceil(beds / 20), unit: 'Nos', rate: 850000 * qMult, status: 'Normal' },
          { desc: 'Medical Gas Pipeline (MGPS)', qty: beds, unit: 'Points', rate: 25000 * qMult, status: 'Normal' },
          { desc: 'Transformer & DG Backup', qty: 1, unit: 'Set', rate: 4500000 * qMult, status: 'Market Match' }
        ]
      },
      { 
        id: 'equip', 
        name: 'Medical Equipment', 
        icon: Syringe, 
        color: '#10B981', 
        total: adjustedTotal * 0.40,
        items: [
          { desc: 'ICU Ventilators (High-End)', qty: Math.ceil(beds * 0.15), unit: 'Nos', rate: 1200000 * qMult, status: 'Normal' },
          { desc: 'Modular OT Integration', qty: Math.ceil(beds / 35), unit: 'Nos', rate: 4500000 * qMult, status: 'High', priceAlert: 'high' },
          { desc: 'Patient Monitors (7 Para)', qty: beds, unit: 'Nos', rate: 85000 * qMult, status: 'Below Avg', priceAlert: 'low' }
        ]
      }
    ];

    return { categories, adjustedTotal, veSavings: adjustedTotal * 0.08 };
  }, [beds, areaSqFt, baseCost, quality]);

  if (!beds) return <BOQEmptyState />;

  return (
    <div className="flex flex-col gap-8 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* 1. MASTER KPI RIBBON */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#051626] border border-white/10 p-8 rounded-[32px] flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <h2 className="text-white text-3xl font-black uppercase tracking-tight">Cost <span className="text-[#D4AF37]">Intelligence</span></h2>
            <p className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em] mt-2 flex items-center gap-2">
              <Sparkles size={12} className="text-[#D4AF37]" /> Active Analysis for {beds} Beds
            </p>
          </div>
          <div className="flex gap-8 items-center border-l border-white/5 pl-8">
            <div className="text-right">
              <p className="text-[9px] text-white/30 font-black uppercase tracking-widest mb-1">Total BOQ</p>
              <p className="text-2xl font-black text-white font-mono">{formatCr(boqIntel.adjustedTotal)}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] text-[#10B981] font-black uppercase tracking-widest mb-1">AI Savings</p>
              <p className="text-2xl font-black text-[#10B981] font-mono">{formatCr(boqIntel.veSavings)}</p>
            </div>
          </div>
        </div>

        <button onClick={() => logEvent('BOQ_EXPORT')} className="bg-[#D4AF37] hover:bg-white text-black rounded-[32px] p-8 flex flex-col items-center justify-center gap-2 transition-all group active:scale-95">
          <FileSpreadsheet size={32} className="group-hover:rotate-12 transition-transform" />
          <span className="font-black uppercase text-xs tracking-widest">Export Master BOQ</span>
        </button>
      </div>

      {/* 2. QUALITY CONTROL SWITCHER */}
      <div className="bg-[#051626] border border-white/5 p-2 rounded-2xl flex w-full lg:w-max">
        {['standard', 'nabh', 'premium'].map((lvl) => (
          <button 
            key={lvl}
            onClick={() => setQuality(lvl)}
            className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all ${
              quality === lvl ? 'bg-[#D4AF37] text-black shadow-lg' : 'text-white/30 hover:text-white/60'
            }`}
          >
            {lvl === 'nabh' ? 'NABH 6th Ed' : lvl}
          </button>
        ))}
      </div>

      {/* 3. CATEGORY TABLES */}
      <div className="space-y-8">
        {boqIntel.categories.map((cat) => (
          <div key={cat.id} className="bg-[#051626]/50 border border-white/5 rounded-[32px] overflow-hidden">
            <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#010810] flex items-center justify-center border border-white/5">
                  <cat.icon size={20} style={{ color: cat.color }} />
                </div>
                <h3 className="text-white font-black uppercase tracking-widest text-sm">{cat.name}</h3>
              </div>
              <p className="text-white font-mono font-black text-lg">{formatCr(cat.total)}</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-[9px] uppercase tracking-widest text-white/20 bg-[#010810]/30 font-black">
                    <th className="px-8 py-4">Item Specification</th>
                    <th className="px-8 py-4">Unit Config</th>
                    <th className="px-8 py-4 text-right">Market Rate</th>
                    <th className="px-8 py-4 text-center">AI Benchmark</th>
                    <th className="px-8 py-4 text-right">Total Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.03]">
                  {cat.items.map((item, idx) => (
                    <React.Fragment key={idx}>
                      <tr className="hover:bg-white/[0.02] transition-colors group">
                        <td className="px-8 py-5">
                          <p className="text-white/80 font-bold text-xs">{item.desc}</p>
                          {item.ve && (
                            <div className="flex items-center gap-1.5 mt-1.5">
                              <Zap size={10} className="text-[#00E5FF]" />
                              <span className="text-[8px] text-[#00E5FF] font-black uppercase tracking-widest">VE Opportunity</span>
                            </div>
                          )}
                        </td>
                        <td className="px-8 py-5 text-white/40 font-mono text-[10px]">{item.qty} {item.unit}</td>
                        <td className="px-8 py-5 text-right font-mono text-[10px] text-white/60">₹{formatNum(item.rate)}</td>
                        <td className="px-8 py-5 text-center">
                          {item.priceAlert === 'high' ? (
                            <span className="px-2 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-md text-[8px] font-black uppercase">Inflation Alert</span>
                          ) : (
                            <CheckCircle2 size={14} className="text-[#10B981] mx-auto opacity-40" />
                          )}
                        </td>
                        <td className="px-8 py-5 text-right font-black text-white font-mono text-xs">₹{formatNum(item.rate * item.qty)}</td>
                      </tr>
                      {item.ve && (
                        <tr className="bg-[#00E5FF]/5 border-l-4 border-[#00E5FF]">
                          <td colSpan="5" className="px-8 py-3">
                            <p className="text-[9px] text-[#00E5FF] font-black uppercase tracking-wide">
                              AI Suggestion: {item.ve}
                            </p>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BOQEmptyState() {
  return (
    <div className="h-[400px] w-full bg-[#051626] rounded-[40px] border border-dashed border-white/10 flex flex-col items-center justify-center text-center p-12">
      <AlertCircle className="text-[#D4AF37] mb-4 opacity-20" size={48} />
      <h3 className="text-white font-black uppercase tracking-widest">Awaiting Project Data</h3>
      <p className="text-white/30 text-xs mt-2 max-w-xs">Please complete the Feasibility Wizard to generate your intelligent Bill of Quantities.</p>
    </div>
  );
}