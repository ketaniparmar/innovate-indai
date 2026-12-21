'use client'; // Mandatory for Next.js App Router when using hooks

import React, { useState, useMemo, useEffect } from 'react';
// Assuming these paths match your actual structure. Adjust if necessary.
import { useHospitalStore } from '../store'; 
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../supabase';
// import { trackEvent } from '../utils/revenue-engine'; // Uncomment if revenue-engine is fully implemented
import { 
  Grid, BrainCircuit, ShieldCheck, Download, Layers, 
  Map, ArrowRight, Lock, FileText, Activity, Zap, 
  Image as ImageIcon, Crosshair, Box, Loader2
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

// ============================================================================
// 1. CONSTANTS & AI WEIGHTS
// ============================================================================
const CLINICAL_SPECIALTIES = [
  { id: 'gen', label: 'General / Multi-Specialty', shift: {} },
  { id: 'trauma', label: 'Trauma & Emergency', shift: { ER: 0.08, ICU: 0.05, IPD: -0.10, OPD: -0.03 } },
  { id: 'cardio', label: 'Cardiology (Cath Labs)', shift: { OT: 0.05, ICU: 0.05, IPD: -0.08, Support: -0.02 } },
  { id: 'maternity', label: 'Maternity & NICU', shift: { IPD: 0.05, OT: -0.02, ICU: 0.02, ER: -0.05 } },
  { id: 'onco', label: 'Oncology (Radiotherapy)', shift: { Diagnostics: 0.10, OPD: 0.05, ER: -0.10, Support: -0.05 } }
];

const BASE_ZONING = {
  IPD: 0.35,          // Inpatient Wards
  OPD: 0.15,          // Outpatient Clinics
  Diagnostics: 0.10,  // Radiology, Pathology
  OT: 0.08,           // Operation Theaters
  ICU: 0.07,          // Critical Care
  ER: 0.05,           // Emergency Room
  Support: 0.20       // Admin, MEP, Circulation, Dietary
};

// Upgraded to a more "Data Terminal" color palette
const ZONE_COLORS = {
  IPD: '#3B82F6', OPD: '#10B981', Diagnostics: '#8B5CF6', 
  OT: '#D4AF37', ICU: '#EF4444', ER: '#EC4899', Support: '#374151'
};

export default function Architect() {
  const { config } = useHospitalStore();
  const { hasAccess } = useAuth();
  const [selectedSpecialties, setSelectedSpecialties] = useState(['gen']);
  const [isCalculating, setIsCalculating] = useState(false); // UX Enhancement

  // --- ANALYTICS ---
  useEffect(() => {
    // trackEvent('ARCHITECT_ENGINE_VIEWED', { beds: config.beds, area: config.areaSqFt });
  }, [config.beds, config.areaSqFt]);

  // ============================================================================
  // 2. EVENT HANDLERS & UX SIMULATION
  // ============================================================================
  const toggleSpecialty = (id) => {
    setIsCalculating(true); // Trigger "Thinking" state
    
    setTimeout(() => {
      setSelectedSpecialties(prev => {
        if (id === 'gen') return ['gen'];
        const newSpecs = prev.includes(id) ? prev.filter(s => s !== id) : [...prev.filter(s => s !== 'gen'), id];
        if (newSpecs.length === 0) return ['gen'];
        return newSpecs;
      });
      // trackEvent('ARCHITECT_SPECIALTY_TOGGLED', { specialty: id });
      setIsCalculating(false);
    }, 600); // 600ms artificial delay to make the AI feel substantial
  };

  const handleExport = (type) => {
    // trackEvent('ARCHITECT_EXPORT_CLICKED', { export_type: type });
    if (!hasAccess('pro')) {
      window.open(`https://wa.me/919879576332?text=I want to upgrade to PRO to export my JSON layout and AI prompts for my ${config.beds}-bed project.`, '_blank');
    } else {
      alert(`Exporting ${type}...`);
    }
  };

  // ============================================================================
  // 3. AI SPATIAL ENGINE LOGIC
  // ============================================================================
  const layoutData = useMemo(() => {
    let currentZoning = { ...BASE_ZONING };
    
    selectedSpecialties.forEach(specId => {
      const specialty = CLINICAL_SPECIALTIES.find(s => s.id === specId);
      if (specialty && specialty.shift) {
        Object.entries(specialty.shift).forEach(([zone, shiftValue]) => {
          currentZoning[zone] += shiftValue;
        });
      }
    });

    const totalWeight = Object.values(currentZoning).reduce((acc, val) => acc + val, 0);
    const normalizedZoning = {};
    Object.keys(currentZoning).forEach(key => {
      normalizedZoning[key] = currentZoning[key] / totalWeight;
    });

    const zones = Object.entries(normalizedZoning).map(([name, ratio]) => ({
      name,
      ratio: ratio,
      sqFt: Math.round(config.areaSqFt * ratio),
      color: ZONE_COLORS[name]
    })).sort((a, b) => b.sqFt - a.sqFt);

    let insight = `Based on NABH guidelines for a ${config.beds}-bed facility, `;
    if (selectedSpecialties.includes('trauma')) insight += `we auto-expanded the ER and ICU footprints by 13% for high-acuity polytrauma influx. `;
    if (selectedSpecialties.includes('onco')) insight += `heavy diagnostic bunker space (Linac/PET-CT) has been provisioned, increasing the diagnostic zone to ${(normalizedZoning.Diagnostics * 100).toFixed(1)}%. `;
    if (config.areaSqFt / config.beds < 450) insight += `Warning: Overall Area-to-Bed ratio is tight. Circulation zones require strict value-engineering.`;

    const prompt = `/imagine prompt: Architectural floor plan blueprint, modern ${config.beds}-bed ${selectedSpecialties.includes('trauma') ? 'trauma ' : ''}hospital, highly detailed zoning diagram. Top-down orthographic view. Distinct color-coded zones: ${zones.slice(0,4).map(z => z.name).join(', ')}. Technical CAD drawing style, clean lines, dark blueprint background, high resolution, 8k --ar 16:9 --v 6.0`;

    return { zones, insight, prompt };
  }, [config.beds, config.areaSqFt, selectedSpecialties]);

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700 pb-32">
      
      {/* ------------------------------------------------------------------------
          HEADER
      ------------------------------------------------------------------------- */}
      <div className="bg-[#051626] border border-white/10 p-8 rounded-[30px] flex flex-col md:flex-row items-center justify-between shadow-2xl gap-6">
        <div>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-white flex items-center gap-3">
            <BrainCircuit className="text-[#00E5FF]" size={36}/> AI Spatial <span className="text-white/50">Architect</span>
          </h2>
          <p className="text-white/60 text-sm font-bold mt-2">
            Dynamic spatial planning engine. Allocating {config.areaSqFt.toLocaleString()} Sq.Ft across {config.beds} beds.
          </p>
        </div>
        <div className="text-right bg-[#010810] p-4 rounded-2xl border border-white/5">
          <p className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest mb-1">Gross Area / Bed</p>
          <p className={`text-3xl font-black ${(config.areaSqFt / config.beds) >= 500 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {Math.round(config.areaSqFt / config.beds)} <span className="text-lg text-white/30">Sq.Ft</span>
          </p>
        </div>
      </div>

      {/* ------------------------------------------------------------------------
          MAIN INTERFACE
      ------------------------------------------------------------------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Inputs & AI Insights */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Specialty Selector */}
          <div className="bg-[#051626] border border-white/5 p-8 rounded-3xl shadow-xl">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-white/50 mb-4 flex items-center gap-2"><Crosshair size={14}/> Define Clinical Mix</h3>
            <div className="flex flex-wrap gap-2">
              {CLINICAL_SPECIALTIES.map(spec => (
                <button
                  key={spec.id}
                  onClick={() => toggleSpecialty(spec.id)}
                  disabled={isCalculating}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                    selectedSpecialties.includes(spec.id) 
                    ? 'bg-[#00E5FF]/10 border-[#00E5FF] text-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.2)]' 
                    : 'bg-[#010810] border-white/10 text-white/40 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {spec.label}
                </button>
              ))}
            </div>
          </div>

          {/* AI Strategy Output */}
          <div className="bg-gradient-to-br from-[#051626] to-[#010810] border border-[#00E5FF]/30 p-6 rounded-3xl relative overflow-hidden transition-all duration-300">
            <div className="absolute top-0 right-0 p-4 opacity-10"><Zap size={80} className="text-[#00E5FF] animate-pulse"/></div>
            <h3 className="text-xs font-black uppercase tracking-widest text-[#00E5FF] mb-3 flex items-center gap-2">
              {isCalculating ? <Loader2 size={14} className="animate-spin" /> : <Activity size={14} />} 
              {isCalculating ? 'Recalculating Matrix...' : 'AI Spatial Strategy'}
            </h3>
            <p className={`text-sm font-bold text-white/80 leading-relaxed relative z-10 transition-opacity duration-300 ${isCalculating ? 'opacity-30' : 'opacity-100'}`}>
              "{layoutData.insight}"
            </p>
          </div>

        </div>

        {/* RIGHT COLUMN: Data Visualization & Export */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className={`bg-[#051626] border border-white/5 p-8 rounded-3xl shadow-xl transition-opacity duration-300 ${isCalculating ? 'opacity-50' : 'opacity-100'}`}>
            <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6 flex items-center gap-2"><Layers size={16} className="text-[#D4AF37]"/> Zoning Matrix Breakdown</h3>
            
            <div className="flex flex-col md:flex-row items-center gap-8">
              {/* Donut Chart */}
              <div className="w-56 h-56 shrink-0 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={layoutData.zones} dataKey="sqFt" innerRadius={70} outerRadius={90} stroke="none" paddingAngle={2}>
                      {layoutData.zones.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      formatter={(value) => `${value.toLocaleString()} Sq.Ft`}
                      contentStyle={{ backgroundColor: '#010810', border: '1px solid #ffffff20', borderRadius: '12px', fontWeight: 'bold' }}
                      itemStyle={{ color: '#fff' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] font-black uppercase text-white/40 tracking-widest">Total</span>
                  <span className="text-xl font-black text-white">{config.areaSqFt >= 100000 ? `${(config.areaSqFt/100000).toFixed(1)}L` : (config.areaSqFt/1000).toFixed(0) + 'K'}</span>
                </div>
              </div>

              {/* Data List */}
              <div className="w-full space-y-3">
                {layoutData.zones.map(zone => (
                  <div key={zone.name} className="flex items-center justify-between text-xs font-bold bg-[#010810] p-3 rounded-xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.5)]" style={{ backgroundColor: zone.color, boxShadow: `0 0 10px ${zone.color}40` }}></div>
                      <span className="text-white/90">{zone.name}</span>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className="text-white/40 font-mono">{(zone.ratio * 100).toFixed(1)}%</span>
                      <span className="text-[#D4AF37] w-20 text-right font-mono">{zone.sqFt.toLocaleString()} sf</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------------------------
              GATED EXPORT & PROMPT GENERATOR
          ------------------------------------------------------------------------- */}
          <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/20 bg-[#010810] p-8">
            <div className={`transition-all duration-700 ${!hasAccess('pro') ? 'blur-[8px] opacity-40 pointer-events-none select-none' : ''}`}>
              <h3 className="text-sm font-black uppercase tracking-widest text-white mb-2 flex items-center gap-2"><ImageIcon size={16} className="text-[#D4AF37]"/> Generated Prompts</h3>
              <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest mb-4">For Midjourney v6 / Stable Diffusion</p>
              
              <div className="bg-[#051626] border border-white/10 p-5 rounded-xl mb-6">
                <code className="text-xs text-[#00E5FF] font-mono leading-relaxed select-all block">{layoutData.prompt}</code>
              </div>

              <div className="flex gap-4">
                <button className="flex-1 py-4 bg-white/5 text-white hover:bg-white/10 transition-colors font-black uppercase text-[10px] tracking-widest rounded-xl flex items-center justify-center gap-2 border border-white/10">
                  <Box size={14}/> Download Layout JSON
                </button>
              </div>
            </div>

            {/* UPSELL OVERLAY */}
            {!hasAccess('pro') && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-t from-[#010810] via-[#010810]/90 to-transparent p-6 text-center">
                <Lock className="text-[#D4AF37] mb-4 drop-shadow-[0_0_15px_rgba(212,175,55,0.5)]" size={40} />
                <h3 className="text-2xl font-black uppercase tracking-tight text-white mb-2">Architectural Toolkit</h3>
                <p className="text-white/60 text-xs font-bold mb-8 max-w-md leading-relaxed">
                  Upgrade to PRO to unlock structured layout JSON files, exact NABH compliance dimensions, and AI-optimized image generation prompts.
                </p>
                <button onClick={() => handleExport('json_prompt')} className="px-8 py-4 bg-gradient-to-r from-[#D4AF37] to-amber-500 text-black font-black uppercase tracking-widest text-[11px] rounded-xl hover:scale-105 transition-transform flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(212,175,55,0.3)]">
                  <Download size={16}/> Upgrade to PRO
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}