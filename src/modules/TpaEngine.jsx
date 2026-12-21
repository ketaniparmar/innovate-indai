import React, { useState } from 'react';
import { useHospitalStore } from '../store';

export default function ProjectDashboard({ handleTabClick, triggerGate, selectedProfileId }) {
  // Grab exactly what you need from the new global store:
  const { config, setConfig, clientDetails, setClientDetails, engineData, isCalculating } = useHospitalStore();
  
  // ... the rest of your component stays exactly the same
}
import { Activity, IndianRupee, ShieldAlert, Clock, CheckCircle, AlertTriangle, FileText, TrendingUp, RefreshCw } from 'lucide-react';

export default function TpaEngine() {
  const [activeTab, setActiveTab] = useState('overview'); // overview, denials, empanelment

  // Mock Data: TPA Empanelment Status
  const tpaList = [
    { name: "Medi Assist TPA", status: "Active", volume: "High", margin: "+22%" },
    { name: "Star Health", status: "Active", volume: "Very High", margin: "+18%" },
    { name: "HDFC Ergo", status: "In Process", volume: "Medium", margin: "Pending Tariff" },
    { name: "Vidal Health", status: "Action Required", volume: "Low", margin: "--" },
  ];

  // Mock Data: AI Claim Denial Analytics
  const deniedClaims = [
    { id: "CLM-8821", patient: "Rajesh Kumar", tpa: "Star Health", amount: 145000, reason: "Missing Implant Invoice", risk: "Recoverable", action: "Upload Supplier Bill" },
    { id: "CLM-8804", patient: "Anita Desai", tpa: "Medi Assist", amount: 85000, reason: "LOS (Length of Stay) Exceeded package limit", risk: "High Risk", action: "Attach Doctor Justification Note" },
    { id: "CLM-8799", patient: "Mehul Shah", tpa: "Care Health", amount: 45000, reason: "Tariff Mismatch (Billed > Agreed Rate)", risk: "Revenue Loss", action: "Auto-Correct to Tariff Matrix" }
  ];

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-20">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-white/10 pb-6 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-500/10 text-purple-400 text-[10px] font-black uppercase tracking-widest rounded-full mb-3">
            <Activity size={12} /> Corporate Desk & Insurance
          </div>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-white">
            TPA & <span className="text-[#D4AF37]">Pre-Auth Engine</span>
          </h2>
          <p className="text-white/50 text-xs font-bold tracking-widest uppercase mt-2">
            Claim Rejection Analytics & Margin Optimization
          </p>
        </div>
        <div className="flex gap-3 bg-[#010810] p-1.5 rounded-xl border border-white/10">
          <button onClick={() => setActiveTab('overview')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'overview' ? 'bg-[#D4AF37] text-black' : 'text-white/50 hover:text-white'}`}>Pipeline</button>
          <button onClick={() => setActiveTab('denials')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'denials' ? 'bg-red-500 text-white' : 'text-white/50 hover:text-white'}`}>Denial AI</button>
        </div>
      </div>

      {/* TOP PIPELINE KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-[#051626] border border-white/10 p-6 rounded-3xl relative overflow-hidden">
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
            <Clock size={12} className="text-amber-400"/> Pending Pre-Auths
          </p>
          <h3 className="text-4xl font-black text-white mt-2">24</h3>
          <p className="text-[10px] text-white/40 font-bold mt-2 uppercase tracking-widest">Avg TAT: 4.2 Hours</p>
        </div>

        <div className="bg-[#051626] border border-white/10 p-6 rounded-3xl relative overflow-hidden">
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
            <CheckCircle size={12} className="text-emerald-400"/> Approvals (Today)
          </p>
          <h3 className="text-4xl font-black text-emerald-400 mt-2">18</h3>
          <p className="text-[10px] text-emerald-400/50 font-bold mt-2 uppercase tracking-widest">₹14.5L Value Approved</p>
        </div>

        <div className="bg-red-500/10 border border-red-500/30 p-6 rounded-3xl relative overflow-hidden shadow-[0_0_20px_rgba(239,68,68,0.05)]">
          <p className="text-[10px] text-red-400 font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
            <ShieldAlert size={12}/> Denied / Queries
          </p>
          <h3 className="text-4xl font-black text-red-400 mt-2">03</h3>
          <p className="text-[10px] text-red-400/70 font-bold mt-2 uppercase tracking-widest">Requires Immediate Action</p>
        </div>

        <div className="bg-gradient-to-br from-[#D4AF37] to-[#8B6508] p-6 rounded-3xl relative overflow-hidden text-navy-900 shadow-[0_0_30px_rgba(212,175,55,0.2)]">
          <p className="text-[10px] font-black uppercase tracking-widest mb-1 flex items-center gap-2 opacity-80">
            <IndianRupee size={12}/> Month-to-Date Settled
          </p>
          <h3 className="text-3xl font-black mt-2">₹1.42 Cr</h3>
          <p className="text-[10px] font-black mt-2 uppercase tracking-widest flex items-center gap-1 opacity-80">
            <TrendingUp size={12}/> +12% vs Last Month
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT/CENTER: CLAIM DENIAL AI ENGINE */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#051626] border border-white/10 rounded-3xl p-8 shadow-xl">
            <div className="flex justify-between items-end mb-6 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-white text-sm font-black uppercase tracking-widest flex items-center gap-2">
                  <ShieldAlert className="text-red-400" size={16}/> Claim Denial Recovery AI
                </h3>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">System auto-flags reasons for rejection to prevent revenue loss.</p>
              </div>
              <span className="text-xs font-black text-red-400 bg-red-500/10 px-3 py-1 rounded-lg">₹2.75L At Risk</span>
            </div>
            
            <div className="space-y-4">
              {deniedClaims.map((claim, idx) => (
                <div key={idx} className="bg-[#010810] border border-white/5 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-white/20 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest">{claim.id}</span>
                      <span className="text-[10px] font-bold text-white/50">{claim.tpa}</span>
                      <span className={`px-2 py-0.5 text-[8px] font-black uppercase tracking-widest rounded bg-red-500/20 text-red-400`}>
                        {claim.risk}
                      </span>
                    </div>
                    <p className="text-sm text-white font-bold mb-1">{claim.patient} <span className="text-white/40 font-medium">| ₹{claim.amount.toLocaleString('en-IN')}</span></p>
                    <p className="text-xs text-red-400/80 font-bold flex items-center gap-1"><AlertTriangle size={12}/> Reason: {claim.reason}</p>
                  </div>
                  <div className="text-left md:text-right shrink-0 bg-blue-500/10 border border-blue-500/20 p-3 rounded-xl">
                    <p className="text-[9px] text-blue-400 font-black uppercase tracking-widest mb-1 flex items-center gap-1"><RefreshCw size={10}/> AI Suggested Fix</p>
                    <p className="text-xs text-white font-bold">{claim.action}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: TPA EMPANELMENT STATUS */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#051626] border border-white/10 rounded-3xl p-8">
            <h3 className="text-white text-sm font-black uppercase tracking-widest mb-6 border-b border-white/10 pb-4 flex items-center gap-2">
              <FileText size={16} className="text-[#D4AF37]" /> Active TPA Network
            </h3>

            <div className="space-y-4">
              {tpaList.map((tpa, idx) => (
                <div key={idx} className={`p-4 rounded-2xl border ${tpa.status === 'Active' ? 'bg-emerald-500/5 border-emerald-500/20' : tpa.status === 'Action Required' ? 'bg-red-500/5 border-red-500/20' : 'bg-amber-500/5 border-amber-500/20'}`}>
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-xs font-black text-white uppercase tracking-widest">{tpa.name}</p>
                    {tpa.status === 'Active' ? <CheckCircle size={14} className="text-emerald-400"/> : tpa.status === 'Action Required' ? <AlertTriangle size={14} className="text-red-400"/> : <Clock size={14} className="text-amber-400"/>}
                  </div>
                  <div className="flex justify-between items-end mt-3 pt-3 border-t border-white/5">
                    <div>
                      <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest">Volume</p>
                      <p className="text-[10px] font-bold text-white/70">{tpa.volume}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest">Avg Margin</p>
                      <p className={`text-[10px] font-bold ${tpa.margin.includes('+') ? 'text-emerald-400' : 'text-amber-400'}`}>{tpa.margin}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button className="w-full mt-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors">
              + Onboard New TPA
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}