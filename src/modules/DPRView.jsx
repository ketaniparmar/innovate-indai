'use client'; 

import React, { useState, useEffect, useMemo } from 'react';
import { useHospitalStore } from '../store';
import { useAuth } from '../hooks/useAuth';
import { trackEvent } from '../utils/revenue-engine'; 
import { 
  Building2, Activity, PieChart, Lock, ArrowRight, 
  ShieldCheck, Zap, CheckCircle, AlertTriangle, Clock, 
  PhoneCall, ChevronRight, BarChart3, ShieldAlert
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const formatCurrency = (val) => {
  const num = Number(val || 0);
  return (!isNaN(num) && isFinite(num)) ? (num / 10000000).toFixed(2) : "0.00";
};

function QualifyingLeadModal({ isOpen, onClose, onSuccess }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', stage: '', budget: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      onSuccess(formData);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#010810]/95 backdrop-blur-md p-4">
      <div className="bg-[#051626] border border-[#D4AF37]/40 rounded-[40px] w-full max-w-md overflow-hidden shadow-[0_0_80px_rgba(212,175,55,0.2)] animate-in zoom-in-95 duration-300">
        <div className="bg-gradient-to-r from-[#D4AF37] to-[#B8860B] p-8 text-[#010810] relative">
          <button onClick={onClose} className="absolute top-6 right-6 text-[#010810]/50 hover:text-[#010810]"><Lock size={20}/></button>
          <h3 className="text-3xl font-black uppercase tracking-tighter mb-1">Unlock Master DPR</h3>
          <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Bank-Ready Financial Model</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {step === 1 ? (
            <div className="space-y-4 animate-in slide-in-from-right">
              <div>
                <label className="text-[10px] text-white/40 font-black uppercase tracking-widest mb-2 block">Full Name</label>
                <input required type="text" placeholder="Dr. Ketan Parmar" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-[#010810] border border-white/10 rounded-2xl p-4 text-white focus:border-[#00E5FF] outline-none transition-all" />
              </div>
              <div>
                <label className="text-[10px] text-white/40 font-black uppercase tracking-widest mb-2 block">WhatsApp Number</label>
                <input required type="tel" placeholder="+91 98XXX XXXXX" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-[#010810] border border-white/10 rounded-2xl p-4 text-white focus:border-[#00E5FF] outline-none transition-all" />
              </div>
              <div>
                <label className="text-[10px] text-white/40 font-black uppercase tracking-widest mb-2 block">Work Email</label>
                <input required type="email" placeholder="contact@innovateindia.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-[#010810] border border-white/10 rounded-2xl p-4 text-white focus:border-[#00E5FF] outline-none transition-all" />
              </div>
              <button type="button" onClick={() => setStep(2)} className="w-full bg-[#D4AF37] text-black py-5 rounded-2xl font-black uppercase tracking-widest text-xs mt-4 shadow-lg hover:scale-[1.02] transition-transform">
                Next Phase <ChevronRight size={16} className="inline ml-2"/>
              </button>
            </div>
          ) : (
            <div className="space-y-4 animate-in slide-in-from-right">
              <div>
                <label className="text-[10px] text-white/40 font-black uppercase tracking-widest mb-2 block">Project Stage</label>
                <select required value={formData.stage} onChange={e => setFormData({...formData, stage: e.target.value})} className="w-full bg-[#010810] border border-white/10 rounded-2xl p-4 text-white focus:border-[#00E5FF] outline-none appearance-none cursor-pointer">
                  <option value="">Select Stage...</option>
                  <option value="planning">Idea / Land Acquisition</option>
                  <option value="funding">Seeking Bank Funding</option>
                  <option value="construction">Under Construction</option>
                  <option value="operational">Existing Hospital Upgrade</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-white/40 font-black uppercase tracking-widest mb-2 block">Estimated Budget</label>
                <select required value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})} className="w-full bg-[#010810] border border-white/10 rounded-2xl p-4 text-white focus:border-[#00E5FF] outline-none appearance-none cursor-pointer">
                  <option value="">Select Range...</option>
                  <option value="<5cr">Under ₹5 Cr</option>
                  <option value="5-15cr">₹5 Cr - ₹15 Cr</option>
                  <option value="15-50cr">₹15 Cr - ₹50 Cr</option>
                  <option value=">50cr">Above ₹50 Cr</option>
                </select>
              </div>
              <button type="submit" disabled={isSubmitting} className="w-full bg-[#D4AF37] text-black py-5 rounded-2xl font-black uppercase tracking-widest text-xs mt-4 hover:bg-[#FBC02D] transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)] disabled:opacity-70">
                {isSubmitting ? "Generating Master Model..." : "Unlock Full Financial Model"}
              </button>
              <p className="text-center text-[9px] text-white/30 uppercase tracking-widest pt-2"><ShieldCheck size={10} className="inline mr-1 text-[#00E5FF]"/> Bank-Grade Encryption Active</p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

function BlurGate({ isLocked, triggerLeadModal, children }) {
  if (!isLocked) return <div className="animate-in fade-in duration-500">{children}</div>;

  return (
    <div className="relative group overflow-hidden rounded-[40px] border border-white/5 bg-[#051626] mt-8 shadow-2xl">
      <div className="blur-xl opacity-20 pointer-events-none select-none transition-all duration-700 p-6 md:p-12">
        {children}
      </div>
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-gradient-to-t from-[#010810] via-[#010810]/95 to-transparent p-8 text-center">
        <div className="w-20 h-20 bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-full flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(212,175,55,0.3)]">
          <Lock className="text-[#D4AF37]" size={32} />
        </div>
        <h3 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white mb-4">Proprietary Projections Locked</h3>
        <p className="text-white/50 text-sm font-bold mb-10 max-w-lg leading-relaxed">
          The 10-Year ROI trajectories, NABH-compliant BOQs, and Executive Break-even summaries are restricted. Register your project to generate the final bankable dossier.
        </p>
        
        <button onClick={triggerLeadModal} className="bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black px-12 py-6 rounded-2xl font-black uppercase tracking-widest text-sm hover:scale-110 transition-all shadow-[0_15px_40px_rgba(212,175,55,0.4)] flex items-center gap-3">
          Unlock Master DPR <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}

function UrgencyUpgradeCard() {
  const [timeLeft, setTimeLeft] = useState(86400);

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(p => p > 0 ? p - 1 : 0), 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = String(Math.floor(timeLeft / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((timeLeft % 3600) / 60)).padStart(2, '0');
  const seconds = String(timeLeft % 60).padStart(2, '0');

  return (
    <div className="bg-gradient-to-br from-[#051626] to-[#010810] border border-[#D4AF37]/30 rounded-[40px] p-10 relative overflow-hidden shadow-2xl">
      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-red-600 via-[#D4AF37] to-red-600 shadow-[0_0_15px_rgba(212,175,55,0.5)]"></div>
      <div className="flex flex-col lg:flex-row justify-between items-center gap-10">
        <div className="flex-1">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-red-500/10 text-red-400 text-[10px] font-black uppercase tracking-widest rounded-full mb-5 border border-red-500/20">
            <Clock size={12} className="animate-pulse"/> Flash Offer: 40% Discount
          </div>
          <h3 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-white mb-3">DPR PRO <span className="text-[#D4AF37]">Execution Kit</span></h3>
          <p className="text-white/50 text-sm font-bold mb-8 leading-relaxed max-w-xl">Upgrade to instantly export the fully editable Excel models, NABH SOP templates, and the high-fidelity 50-page Bank Syndication PDF.</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex items-center gap-3 text-xs font-black uppercase tracking-wide text-white/80"><CheckCircle size={18} className="text-[#00E5FF]" /> Unlimited PDF Exports</div>
            <div className="flex items-center gap-3 text-xs font-black uppercase tracking-wide text-white/80"><CheckCircle size={18} className="text-[#00E5FF]" /> Editable Financials (XLS)</div>
            <div className="flex items-center gap-3 text-xs font-black uppercase tracking-wide text-white/80"><CheckCircle size={18} className="text-[#00E5FF]" /> Verified Vendor Lists</div>
            <div className="flex items-center gap-3 text-xs font-black uppercase tracking-wide text-white/80"><CheckCircle size={18} className="text-[#00E5FF]" /> Priority Support</div>
          </div>
        </div>

        <div className="w-full lg:w-80 bg-[#010810] border border-white/5 p-8 rounded-[30px] text-center shadow-inner group transition-all">
          <p className="text-[10px] text-white/30 font-black uppercase tracking-widest mb-2">Total One-Time Value</p>
          <div className="flex items-end justify-center gap-3 mb-6">
            <span className="text-5xl font-black text-[#D4AF37] tracking-tighter">₹2,999</span>
            <span className="text-xl font-bold text-white/20 line-through mb-1.5">₹4,999</span>
          </div>
          <div className="flex justify-center gap-3 text-white font-mono text-xl font-black mb-8">
            <div className="bg-white/5 px-3 py-2 rounded-xl border border-white/5">{hours}h</div>
            <span className="opacity-30 mt-1">:</span>
            <div className="bg-white/5 px-3 py-2 rounded-xl border border-white/5">{minutes}m</div>
            <span className="opacity-30 mt-1">:</span>
            <div className="bg-red-500/10 text-red-500 px-3 py-2 rounded-xl border border-red-500/20">{seconds}s</div>
          </div>
          <button className="w-full py-5 bg-[#00E5FF] text-black rounded-2xl font-black uppercase tracking-widest text-[11px] hover:scale-105 transition-all shadow-[0_0_30px_rgba(0,229,255,0.3)]">
            Upgrade to PRO Now
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DPRView() {
  const { config, clientDetails, engineData } = useHospitalStore();
  const { user, hasAccess } = useAuth();
  
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [localAccess, setLocalAccess] = useState(false);

  // ELITE FALLBACK: Zero-state initialized to prevent crash
  const engine = useMemo(() => engineData || {
    beds: config?.beds || 100,
    areaSqFt: config?.areaSqFt || 85000,
    totalProjectCost: 0, 
    ebitda: 0,
    dscr: 0,
    operatingRatio: 0.55
  }, [engineData, config]);

  useEffect(() => {
    trackEvent(user?.id, 'DPR_PAGE_VIEWED', { beds: engine?.beds, project: clientDetails?.projectName });
  }, [user, engine, clientDetails]);

  const viabilityScore = useMemo(() => {
    let score = 50;
    if ((engine?.dscr || 0) > 1.5) score += 20;
    else if ((engine?.dscr || 0) > 1.2) score += 10;
    if ((1 - (engine?.operatingRatio || 0)) > 0.2) score += 15;
    if ((engine?.beds || 0) >= 50) score += 10;
    return Math.min(score + 5, 98);
  }, [engine]);

  const riskProfile = (engine?.dscr || 0) < 1.2 ? { level: 'High Risk', color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/30', icon: ShieldAlert } 
                    : (engine?.dscr || 0) < 1.5 ? { level: 'Moderate', color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/30', icon: AlertTriangle }
                    : { level: 'Highly Bankable', color: 'text-[#00E5FF]', bg: 'bg-[#00E5FF]/10', border: 'border-[#00E5FF]/30', icon: ShieldCheck };

  const chartData = useMemo(() => {
    let data = [];
    let currentRev = (engine?.ebitda || 0) * 3;
    for (let i = 1; i <= 10; i++) {
      let multiplier = i === 1 ? 0.6 : i === 2 ? 0.85 : Math.pow(1.05, i-2);
      data.push({
        year: `Y${i}`,
        Revenue: Math.round((currentRev * multiplier) / 10000000),
        EBITDA: Math.round(((engine?.ebitda || 0) * multiplier) / 10000000)
      });
    }
    return data;
  }, [engine]);

  const handleLeadCapture = (data) => {
    trackEvent(user?.id, 'LEAD_CAPTURED', { ...data });
    setShowLeadModal(false);
    setLocalAccess(true);
  };

  const handleConsultation = () => {
    window.open(`https://wa.me/919879576332?text=I need a senior consultation for my ${config?.beds || 0}-bed project.`, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 text-white font-sans pb-40 animate-in fade-in duration-700">
      
      <QualifyingLeadModal isOpen={showLeadModal} onClose={() => setShowLeadModal(false)} onSuccess={handleLeadCapture} />

      {/* --- PROGRESS NAV --- */}
      <div className="flex items-center justify-between bg-[#051626] border border-white/5 p-5 rounded-3xl overflow-x-auto gap-4 hide-scrollbar shadow-xl">
        <div className="flex items-center gap-3 text-white/20 text-[10px] font-black uppercase tracking-widest whitespace-nowrap"><CheckCircle size={14} className="text-[#00E5FF]"/> 1. Parameters</div>
        <div className="h-px bg-white/5 flex-1 min-w-[20px]"></div>
        <div className="flex items-center gap-3 text-white/20 text-[10px] font-black uppercase tracking-widest whitespace-nowrap"><CheckCircle size={14} className="text-[#00E5FF]"/> 2. Spatial Engine</div>
        <div className="h-px bg-white/5 flex-1 min-w-[20px]"></div>
        <div className="flex items-center gap-3 text-[#D4AF37] text-[10px] font-black uppercase tracking-widest whitespace-nowrap"><Activity size={14}/> 3. Financial DPR</div>
        <div className="h-px bg-white/5 flex-1 min-w-[20px]"></div>
        <div className="flex items-center gap-3 text-white/20 text-[10px] font-black uppercase tracking-widest whitespace-nowrap"><Zap size={14}/> 4. Execution</div>
      </div>

      {/* --- HERO SECTION --- */}
      <div className="flex flex-col xl:flex-row gap-8 items-stretch">
        <div className="flex-1 bg-gradient-to-br from-[#051626] to-[#010810] border border-white/10 p-10 rounded-[40px] relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 p-8 flex gap-2">
            <span className="bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/20 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-2"><ShieldCheck size={14}/> NABH 6.0 Compliant</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6 leading-tight">
            Master Project <br/><span className="text-[#D4AF37]">Feasibility</span>
          </h1>
          <p className="text-white/40 text-sm font-bold max-w-lg mb-10 leading-relaxed">
            AI-generated Tier-1 financial model for <span className="text-white">{clientDetails?.projectName || `a ${engine?.beds || 0}-Bed Facility`}</span> in <span className="text-[#00E5FF]">Tier-{config?.cityTier || 2} Market</span>.
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="bg-[#010810] border border-white/5 p-6 rounded-3xl">
              <p className="text-[10px] text-white/30 font-black uppercase tracking-widest mb-2">Built-Up Area</p>
              <p className="text-2xl font-black text-white font-mono">{Number(engine?.areaSqFt || 0).toLocaleString()}</p>
              <p className="text-[9px] text-white/20 font-black uppercase tracking-widest mt-1">SQ.FT Total</p>
            </div>
            <div className="bg-[#010810] border border-white/5 p-6 rounded-3xl">
              <p className="text-[10px] text-white/30 font-black uppercase tracking-widest mb-2">Clinical Mix</p>
              <p className="text-2xl font-black text-white font-mono">{engine?.beds || 0}</p>
              <p className="text-[9px] text-white/20 font-black uppercase tracking-widest mt-1">Total Beds</p>
            </div>
            <div className="bg-[#010810] border border-white/5 p-6 rounded-3xl col-span-2">
              <p className="text-[10px] text-white/30 font-black uppercase tracking-widest mb-2">Estimated CAPEX</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black text-[#D4AF37] font-mono">₹{formatCurrency(engine?.totalProjectCost)}</span>
                <span className="text-xs font-black text-[#D4AF37]/50 uppercase tracking-widest">CRORES</span>
              </div>
            </div>
          </div>
        </div>

        {/* --- AI SCORECARD --- */}
        <div className="w-full xl:w-96 shrink-0 bg-[#051626] border border-white/10 p-10 rounded-[40px] flex flex-col justify-center items-center shadow-2xl">
          <p className="text-[10px] text-white/30 font-black uppercase tracking-widest mb-8">AI Viability Analytics</p>
          
          <div className="relative w-48 h-48 mb-10 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90 absolute inset-0">
              <circle cx="96" cy="96" r="80" fill="none" stroke="#010810" strokeWidth="16" />
              <circle cx="96" cy="96" r="80" fill="none" stroke={viabilityScore > 70 ? "#00E5FF" : "#D4AF37"} strokeWidth="16" strokeDasharray="502.6" strokeDashoffset={502.6 - (502.6 * viabilityScore) / 100} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
            </svg>
            <div className="text-center relative z-10">
              <span className="text-6xl font-black text-white font-mono tracking-tighter">{viabilityScore}</span>
              <span className="block text-[10px] text-white/40 font-black uppercase tracking-widest mt-1">Reliability Index</span>
            </div>
          </div>

          <div className={`w-full p-5 rounded-[20px] border flex items-center gap-4 ${riskProfile.bg} ${riskProfile.border}`}>
            <riskProfile.icon className={`${riskProfile.color} shrink-0`} size={32} />
            <div>
              <p className={`text-[10px] font-black uppercase tracking-widest ${riskProfile.color}`}>Rating: {riskProfile.level}</p>
              <p className="text-[9px] text-white/50 font-bold mt-1 uppercase tracking-wider">DSCR Threshold: {(engine?.dscr || 0).toFixed(2)}x</p>
            </div>
          </div>
        </div>
      </div>

      {/* --- BLUR GATE: FINANCIALS & BOQ --- */}
      <BlurGate isLocked={!localAccess && !hasAccess('lead')} triggerLeadModal={() => setShowLeadModal(true)}>
        
        {/* FINANCIAL CHARTS */}
        <div className="bg-[#051626] border border-white/5 rounded-[40px] p-10 mb-8 shadow-xl">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-6">
            <div>
              <h3 className="text-3xl font-black uppercase tracking-tighter text-white">10-Year Projections</h3>
              <p className="text-white/40 text-[10px] font-black tracking-widest uppercase mt-2">Revenue vs EBITDA Yield (INR Crores)</p>
            </div>
            <div className="flex bg-[#010810] p-4 rounded-[20px] border border-white/5 gap-8">
              <div className="text-right">
                <p className="text-[9px] text-white/30 font-black uppercase tracking-widest mb-1">Target Margin</p>
                <p className="text-2xl font-black text-[#00E5FF] font-mono">{(((1 - (engine?.operatingRatio || 0)) * 100) || 0).toFixed(0)}%</p>
              </div>
              <div className="w-px bg-white/10"></div>
              <div className="text-right">
                <p className="text-[9px] text-white/30 font-black uppercase tracking-widest mb-1">Break-Even</p>
                <p className="text-2xl font-black text-white font-mono">3.2Y</p>
              </div>
            </div>
          </div>

          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#00E5FF" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorEbitda" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" vertical={false} />
                <XAxis dataKey="year" stroke="#ffffff30" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff30" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                <Tooltip contentStyle={{ backgroundColor: '#010810', border: '1px solid #ffffff10', borderRadius: '16px', fontSize: '12px', fontWeight: 'bold' }} itemStyle={{ color: '#fff' }} />
                <Area type="monotone" dataKey="Revenue" stroke="#00E5FF" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="EBITDA" stroke="#D4AF37" strokeWidth={4} fillOpacity={1} fill="url(#colorEbitda)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* DETAILED BOQ */}
        <div className="bg-[#051626] border border-white/5 rounded-[40px] p-10 mb-8 shadow-xl">
          <h3 className="text-xl font-black uppercase tracking-widest border-b border-white/5 pb-6 mb-8 text-white flex items-center gap-3">
            <BarChart3 className="text-[#D4AF37]"/> Master BOQ Allocation
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead>
                <tr className="text-[10px] text-white/30 uppercase tracking-widest border-b border-white/5">
                  <th className="pb-4 font-black">Capital Category</th>
                  <th className="pb-4 font-black">Specification Standard</th>
                  <th className="pb-4 font-black text-right">Allocation</th>
                  <th className="pb-4 font-black text-right">Amount (Cr)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                <tr className="hover:bg-white/5 transition-all">
                  <td className="py-6 text-[#D4AF37] font-black flex items-center gap-3 uppercase text-[11px]"><Building2 size={16}/> Civil & Interior</td>
                  <td className="py-6 text-white/50 font-bold">NABH Core & Shell, Vinyl Flooring, Lead Shielding</td>
                  <td className="py-6 text-right text-white/30 font-mono">45%</td>
                  <td className="py-6 text-right text-white font-black font-mono text-base">₹ {(Number(engine?.totalProjectCost || 0) * 0.45 / 10000000).toFixed(2)}</td>
                </tr>
                <tr className="hover:bg-white/5 transition-all">
                  <td className="py-6 text-[#00E5FF] font-black flex items-center gap-3 uppercase text-[11px]"><Activity size={16}/> MEP & Medical Gas</td>
                  <td className="py-6 text-white/50 font-bold">HVAC AHUs (Class 10k), MGPS Manifolds, Fire Systems</td>
                  <td className="py-6 text-right text-white/30 font-mono">15%</td>
                  <td className="py-6 text-right text-white font-black font-mono text-base">₹ {(Number(engine?.totalProjectCost || 0) * 0.15 / 10000000).toFixed(2)}</td>
                </tr>
                <tr className="hover:bg-white/5 transition-all">
                  <td className="py-6 text-emerald-400 font-black flex items-center gap-3 uppercase text-[11px]"><PieChart size={16}/> Medical Equipment</td>
                  <td className="py-6 text-white/50 font-bold">Imaging, Modular OTs, ICU Ventilators, CSSD</td>
                  <td className="py-6 text-right text-white/30 font-mono">40%</td>
                  <td className="py-6 text-right text-white font-black font-mono text-base">₹ {(Number(engine?.totalProjectCost || 0) * 0.40 / 10000000).toFixed(2)}</td>
                </tr>
                <tr className="bg-[#010810]/50">
                  <td colSpan="3" className="py-6 text-right text-[10px] font-black uppercase tracking-[3px] text-white/20">Total Turnkey Project Outlay</td>
                  <td className="py-6 text-right text-2xl font-black text-[#D4AF37] font-mono">₹ {formatCurrency(engine?.totalProjectCost)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <UrgencyUpgradeCard />
          
          <div className="bg-[#051626] border border-white/5 p-10 rounded-[40px] flex flex-col justify-center items-center text-center shadow-xl">
            <div className="w-20 h-20 bg-[#00E5FF]/10 border border-[#00E5FF]/20 rounded-full flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(0,229,255,0.2)]">
              <PhoneCall className="text-[#00E5FF]" size={32} />
            </div>
            <h3 className="text-3xl font-black uppercase tracking-tighter text-white mb-4">Expert Feasibility Call</h3>
            <p className="text-white/50 text-sm font-bold mb-10 max-w-sm leading-relaxed">Book a 30-min clinical strategy session with our senior hospital architects to validate your turnkey budget before bank filing.</p>
            
            <button 
              onClick={handleConsultation}
              className="w-full sm:w-auto bg-[#051626] text-white border border-[#00E5FF]/40 px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-[#00E5FF] hover:text-black transition-all shadow-[0_10px_25px_rgba(0,0,0,0.4)]"
            >
              Request Strategy Session
            </button>
          </div>
        </div>

      </BlurGate>

    </div>
  );
}