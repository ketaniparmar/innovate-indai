'use client'; // Mandatory for Next.js

import React, { useState, useMemo, useEffect } from 'react';
import { useHospitalStore } from '../store';
import { useAuth } from '../hooks/useAuth';
// import { trackEvent } from '../utils/revenue-engine'; // Fix: Commented out missing utility
import { 
  ShieldCheck, AlertTriangle, CheckCircle, Lock, Download, 
  BrainCircuit, Layout, Activity, FileText, ChevronRight, Zap, PhoneCall
} from 'lucide-react';

// ============================================================================
// 1. COMPLIANCE ENGINE LOGIC & CONSTANTS
// ============================================================================
const NABH_THRESHOLDS = {
  MIN_SQFT_PER_BED: 500, // Minimal benchmark for standard multi-specialty
  MIN_ICU_RATIO: 0.15,   // 15% of total beds should be critical care
  BEDS_PER_OT: 35        // 1 Major OT per 35 beds
};

export default function NABHAuditor({ triggerGate }) {
  const { config, isUnlocked } = useHospitalStore();
  const { hasAccess } = useAuth();
  
  // Interactive Simulator State
  const [icuBeds, setIcuBeds] = useState(Math.floor(config.beds * 0.10)); // Default to failing (10%)
  const [otCount, setOtCount] = useState(Math.max(1, Math.floor(config.beds / 50))); // Default to failing (1 per 50)

  // --- ANALYTICS ---
  useEffect(() => {
    // trackEvent('NABH_ENGINE_VIEWED', { beds: config.beds, area: config.areaSqFt });
  }, [config.beds, config.areaSqFt]);

  // ============================================================================
  // 2. REAL-TIME AI COMPLIANCE CALCULATION
  // ============================================================================
  const compliance = useMemo(() => {
    let score = 100;
    const violations = [];
    const suggestions = [];
    const checklist = [];

    // 1. Spatial Compliance (Area per bed)
    const sqFtPerBed = config.areaSqFt / config.beds;
    if (sqFtPerBed < NABH_THRESHOLDS.MIN_SQFT_PER_BED) {
      score -= 25;
      const deficit = (NABH_THRESHOLDS.MIN_SQFT_PER_BED * config.beds) - config.areaSqFt;
      violations.push({
        type: 'Spatial',
        severity: 'High',
        clause: 'FMS.1 (Facility Management)',
        text: `Inadequate built-up area. Current: ${sqFtPerBed.toFixed(0)} Sq.Ft/Bed. Minimum required: 500 Sq.Ft/Bed.`
      });
      suggestions.push(`Increase total area by ${deficit.toLocaleString('en-IN')} Sq.Ft OR reduce capacity to ${Math.floor(config.areaSqFt / NABH_THRESHOLDS.MIN_SQFT_PER_BED)} beds.`);
      checklist.push({ status: 'fail', item: 'Minimum Spatial Allocation', clause: 'FMS.1a' });
    } else {
      checklist.push({ status: 'pass', item: 'Minimum Spatial Allocation', clause: 'FMS.1a' });
    }

    // 2. Critical Care Compliance (ICU Ratio)
    const icuRatio = icuBeds / config.beds;
    if (icuRatio < NABH_THRESHOLDS.MIN_ICU_RATIO) {
      score -= 15;
      const required = Math.ceil(config.beds * NABH_THRESHOLDS.MIN_ICU_RATIO);
      violations.push({
        type: 'Clinical',
        severity: 'Medium',
        clause: 'AAC.2 (Care of Patients)',
        text: `Insufficient Critical Care beds. Current: ${icuBeds} beds (${(icuRatio*100).toFixed(0)}%). Required: 15%.`
      });
      suggestions.push(`Convert ${required - icuBeds} ward beds into fully equipped ICU/HDU beds to meet critical care norms.`);
      checklist.push({ status: 'fail', item: 'Critical Care Capacity', clause: 'AAC.2c' });
    } else {
      checklist.push({ status: 'pass', item: 'Critical Care Capacity', clause: 'AAC.2c' });
    }

    // 3. Surgical Compliance (OT Ratio)
    const bedsPerOt = config.beds / otCount;
    if (bedsPerOt > NABH_THRESHOLDS.BEDS_PER_OT) {
      score -= 20;
      const required = Math.ceil(config.beds / NABH_THRESHOLDS.BEDS_PER_OT);
      violations.push({
        type: 'Surgical',
        severity: 'High',
        clause: 'COP.4 (Surgical Services)',
        text: `Overburdened Operation Theaters. Ratio is 1 OT per ${bedsPerOt.toFixed(0)} beds. Recommended: 1 per 35 beds.`
      });
      suggestions.push(`Add ${required - otCount} Major Operation Theater(s) with Class 10,000 AHU compliance.`);
      checklist.push({ status: 'fail', item: 'Surgical Workload Ratio', clause: 'COP.4b' });
    } else {
      checklist.push({ status: 'pass', item: 'Surgical Workload Ratio', clause: 'COP.4b' });
    }

    return { score: Math.max(0, score), violations, suggestions, checklist };
  }, [config.beds, config.areaSqFt, icuBeds, otCount]);

  // ============================================================================
  // 3. ACTIONS
  // ============================================================================
  const handleDownloadReport = () => {
    // trackEvent('NABH_REPORT_DOWNLOAD_ATTEMPTED', { score: compliance.score });
    if (!hasAccess('pro')) {
      window.open(`https://wa.me/919879576332?text=I want to upgrade to PRO to download my detailed NABH Audit Report for ${config.beds} beds.`, '_blank');
    } else {
      alert("Downloading PDF Report...");
    }
  };

  const handleConsultation = () => {
    // trackEvent('NABH_CONSULTATION_CLICKED', { violations: compliance.violations.length });
    window.open(`https://wa.me/919879576332?text=I need help fixing my NABH compliance gaps for my ${config.beds}-bed project.`, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700 pb-32">
      
      {/* HEADER & SCORECARD */}
      <div className="bg-[#051626] border border-white/10 p-8 rounded-[30px] flex flex-col md:flex-row items-center gap-8 shadow-2xl">
        
        {/* Score Ring */}
        <div className="relative w-40 h-40 shrink-0 flex items-center justify-center bg-[#010810] rounded-full shadow-inner border border-white/5">
          <svg className="w-full h-full -rotate-90 drop-shadow-[0_0_15px_rgba(0,229,255,0.2)]">
            <circle cx="80" cy="80" r="70" fill="none" stroke="#051626" strokeWidth="12" />
            <circle 
              cx="80" cy="80" r="70" fill="none" 
              stroke={compliance.score >= 80 ? "#00E5FF" : compliance.score >= 50 ? "#D4AF37" : "#EF4444"} 
              strokeWidth="12" 
              strokeDasharray="439.8" 
              strokeDashoffset={439.8 - (439.8 * compliance.score / 100)} 
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute text-center flex flex-col items-center">
            <div className="flex items-start">
              <span className="text-4xl font-black text-white font-mono tracking-tighter">{compliance.score}</span>
              <span className="text-sm font-bold text-white/40 mt-1">%</span>
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest text-white/30 mt-1">Audit Score</span>
          </div>
        </div>

        <div className="flex-1 text-center md:text-left">
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-white flex items-center justify-center md:justify-start gap-3">
            <ShieldCheck className="text-[#00E5FF]" size={36}/> AI Compliance <span className="text-white/50">Engine</span>
          </h2>
          <p className="text-white/60 text-sm font-bold mt-3 max-w-2xl leading-relaxed">
            Simulating strict NABH 6th Edition structural compliance against your <span className="text-[#D4AF37]">{config.beds}-bed</span> architectural and clinical parameters. Adjust the clinical mix below to auto-resolve code violations.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT: INTERACTIVE SIMULATOR */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#051626] border border-white/5 p-8 rounded-3xl shadow-xl">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-white/50 mb-8 flex items-center gap-2"><Layout size={14}/> Clinical Mix Simulator</h3>
            
            <div className="space-y-8">
              <div>
                <label className="flex justify-between items-center text-xs font-bold text-white mb-4">
                  <span>Critical Care (ICU/HDU) Beds</span>
                  <span className="text-[#00E5FF] border border-[#00E5FF]/30 bg-[#010810] px-3 py-1.5 rounded-lg font-mono">{icuBeds} Beds</span>
                </label>
                <input 
                  type="range" min="0" max={config.beds} step="1" value={icuBeds} 
                  onChange={(e) => { setIcuBeds(Number(e.target.value)); /* trackEvent('NABH_SIMULATOR_ADJUSTED', { param: 'icu' }); */ }} 
                  className="w-full accent-[#00E5FF]" 
                />
              </div>

              <div>
                <label className="flex justify-between items-center text-xs font-bold text-white mb-4">
                  <span>Major Operation Theaters</span>
                  <span className="text-[#D4AF37] border border-[#D4AF37]/30 bg-[#010810] px-3 py-1.5 rounded-lg font-mono">{otCount} OTs</span>
                </label>
                <input 
                  type="range" min="1" max="10" step="1" value={otCount} 
                  onChange={(e) => { setOtCount(Number(e.target.value)); /* trackEvent('NABH_SIMULATOR_ADJUSTED', { param: 'ot' }); */ }} 
                  className="w-full accent-[#D4AF37]" 
                />
              </div>
            </div>
          </div>

          {/* AI SUGGESTIONS PANEL */}
          <div className="bg-gradient-to-br from-[#051626] to-[#010810] border border-[#D4AF37]/30 p-8 rounded-3xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5"><BrainCircuit size={80} className="text-[#D4AF37]"/></div>
            <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] mb-5 flex items-center gap-2 relative z-10"><BrainCircuit size={14}/> AI Remediation Advisory</h3>
            
            {compliance.suggestions.length === 0 ? (
              <div className="bg-[#00E5FF]/10 border border-[#00E5FF]/20 p-4 rounded-xl flex items-start gap-3 relative z-10">
                <CheckCircle className="text-[#00E5FF] shrink-0 mt-0.5" size={16}/>
                <p className="text-[#00E5FF] text-xs font-bold leading-relaxed">System optimal. Your clinical configuration meets all baseline NABH volumetric requirements.</p>
              </div>
            ) : (
              <ul className="space-y-4 relative z-10">
                {compliance.suggestions.map((sug, idx) => (
                  <li key={idx} className="flex gap-4 text-xs font-bold text-white/80 leading-relaxed bg-[#010810] p-4 rounded-xl border border-white/5">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-[#D4AF37]/10 text-[#D4AF37] flex items-center justify-center text-[10px] border border-[#D4AF37]/20 mt-0.5">{idx+1}</span>
                    {sug}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* RIGHT: VIOLATIONS & GATED CHECKLIST */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="bg-[#051626] border border-white/5 p-8 rounded-3xl shadow-xl">
            <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6 flex items-center gap-2"><Activity size={16} className="text-red-400"/> Detected Code Violations</h3>
            
            {compliance.violations.length === 0 ? (
              <div className="p-6 border border-[#00E5FF]/20 bg-[#00E5FF]/5 rounded-2xl flex items-center gap-4">
                <ShieldCheck className="text-[#00E5FF]" size={28} />
                <span className="text-[#00E5FF] font-bold text-sm">No structural violations detected in your current parameters. Ready for detailed blueprinting.</span>
              </div>
            ) : (
              <div className="space-y-4">
                {compliance.violations.map((v, idx) => (
                  <div key={idx} className={`p-5 rounded-2xl border ${v.severity === 'High' ? 'bg-red-500/5 border-red-500/20' : 'bg-[#D4AF37]/5 border-[#D4AF37]/20'}`}>
                    <div className="flex justify-between items-start mb-3">
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md ${v.severity === 'High' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20'}`}>{v.type} Alert</span>
                      {!isUnlocked ? <Lock size={12} className="text-white/20" /> : <span className="text-[10px] text-white/30 font-mono tracking-widest bg-[#010810] px-2 py-1 rounded">{v.clause}</span>}
                    </div>
                    <p className={`text-sm font-bold ${v.severity === 'High' ? 'text-red-300' : 'text-[#D4AF37]'}`}>{v.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* THE PREMIUM UPSELL GATE */}
          <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-[#010810] p-8 shadow-2xl">
            <div className={`transition-all duration-700 ${!hasAccess('pro') ? 'blur-[6px] opacity-30 pointer-events-none select-none' : ''}`}>
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6">Clause-by-Clause Checklist</h3>
              <div className="space-y-3">
                {compliance.checklist.map((c, i) => (
                  <div key={i} className="flex items-center justify-between p-4 border border-white/5 rounded-xl bg-[#051626]">
                    <div className="flex items-center gap-3">
                      {c.status === 'pass' ? <CheckCircle size={16} className="text-[#00E5FF]"/> : <AlertTriangle size={16} className="text-red-400"/>}
                      <span className="text-xs font-bold text-white/90">{c.item}</span>
                    </div>
                    <span className="text-[10px] font-mono text-white/40 bg-[#010810] px-2 py-1 rounded border border-white/5">{c.clause}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* UPSELL OVERLAY */}
            {!hasAccess('pro') && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-t from-[#010810] via-[#010810]/95 to-transparent p-6 text-center">
                <Lock className="text-[#D4AF37] mb-4 drop-shadow-[0_0_15px_rgba(212,175,55,0.5)]" size={40} />
                <h3 className="text-2xl font-black uppercase tracking-tight text-white mb-3">Enterprise Audit Report</h3>
                <p className="text-white/60 text-xs font-bold mb-8 max-w-md leading-relaxed">Upgrade to PRO to download the exact NABH clause mapping, layout flow diagrams, and compliance BOQ documentation.</p>
                
                <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                  <button onClick={handleDownloadReport} className="px-6 py-4 bg-gradient-to-r from-[#D4AF37] to-amber-500 text-black font-black uppercase tracking-widest text-[10px] rounded-xl hover:scale-105 transition-transform flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(212,175,55,0.3)]">
                    <Download size={14}/> Upgrade & Download
                  </button>
                  <button onClick={handleConsultation} className="px-6 py-4 bg-[#051626] text-white border border-white/10 font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-white/5 transition-colors flex items-center justify-center gap-2">
                    <PhoneCall size={14} className="text-[#00E5FF]"/> Talk to Architect
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}