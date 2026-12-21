'use client';

import React, { useEffect, useState } from 'react';
import { Users, CreditCard, Target, BarChart3, Search, Settings2, AlertTriangle } from 'lucide-react';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // Added Error State

  useEffect(() => {
    fetch('/api/admin/dashboard', { headers: { 'x-user-role': 'admin' } })
      .then(res => res.json())
      .then(json => {
        // 1. Explicitly catch API errors
        if (json.error) throw new Error(json.error.message || "Admin access rejected.");
        
        // 2. Validate payload structure
        if (!json.data || !json.data.stats) throw new Error("Invalid payload structure received from API.");
        
        setData(json.data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // SAFE RENDER GATES
  if (loading) {
    return (
      <div className="min-h-screen bg-[#010810] flex items-center justify-center font-mono text-[#D4AF37] text-xs uppercase tracking-widest gap-3">
        <div className="w-4 h-4 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin"></div>
        Initializing Secure Layer...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#010810] flex items-center justify-center p-10">
        <div className="bg-red-500/10 border border-red-500/30 p-8 rounded-3xl text-center max-w-md">
          <AlertTriangle className="text-red-500 mx-auto mb-4" size={32} />
          <h2 className="text-red-500 font-black uppercase tracking-widest mb-2">System Error</h2>
          <p className="text-red-400/80 text-xs">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#010810] p-10 font-sans">
      {/* HEADER */}
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-white text-4xl font-black tracking-tighter uppercase">Innovate India</h1>
          <p className="text-[#D4AF37] font-bold text-[10px] uppercase tracking-[0.3em]">Executive Command Center</p>
        </div>
        <div className="flex gap-4">
          <StatMini label="Revenue" val={`₹${data.stats.totalRevenue.toLocaleString()}`} icon={<CreditCard size={14}/>} />
          <StatMini label="Conversion" val={`${data.stats.conversionRate}%`} icon={<Target size={14}/>} />
        </div>
      </div>

      {/* PROJECT PIPELINE TABLE */}
      <div className="bg-[#051626] rounded-[40px] border border-white/5 overflow-hidden shadow-2xl">
        <div className="p-8 border-b border-white/5 flex justify-between items-center">
          <h3 className="text-white font-bold flex items-center gap-3">
            <BarChart3 className="text-[#00E5FF]" size={20} /> Project Pipeline
          </h3>
        </div>

        <table className="w-full text-left">
          <thead className="bg-[#081b2d] text-[10px] font-black uppercase text-white/40 tracking-widest">
            <tr>
              <th className="p-6">Project / Client</th>
              <th>Stage</th>
              <th>Score</th>
              <th>Inputs</th>
              <th>Status</th>
              <th className="p-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="text-white/80 text-xs">
            {data.projects.map((p) => (
              <tr key={p.id} className="border-t border-white/5 hover:bg-white/[0.02] transition-colors">
                <td className="p-6">
                  <div className="font-bold text-white">{p.inputs?.speciality || 'Hospital Project'}</div>
                  <div className="text-[10px] text-white/30">{p.users?.email || 'Unknown Client'}</div>
                </td>
                <td>
                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${getStageColor(p.crm_stage)}`}>
                    {p.crm_stage || 'NEW'}
                  </span>
                </td>
                <td className="font-mono text-[#D4AF37]">{p.lead_score || 'N/A'}</td>
                <td className="text-[10px] opacity-60">{p.inputs?.beds || 0} Beds</td>
                <td>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${p.status === 'PAID' ? 'bg-green-500' : 'bg-white/20'}`}></div>
                    <span className="uppercase text-[9px] font-bold">{p.status}</span>
                  </div>
                </td>
                <td className="p-6 text-right">
                  <button className="p-3 bg-white/5 hover:bg-[#D4AF37] hover:text-black rounded-xl transition-all">
                    <Settings2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

function StatMini({ label, val, icon }) {
  return (
    <div className="bg-[#051626] border border-white/5 p-4 rounded-2xl min-w-[140px]">
      <div className="flex items-center gap-2 text-white/30 text-[9px] font-black uppercase mb-1">
        {icon} {label}
      </div>
      <div className="text-white font-bold text-xl">{val}</div>
    </div>
  );
}

function getStageColor(stage) {
  switch(stage) {
    case 'PAID': return 'bg-green-500/20 text-green-400';
    case 'QUALIFIED_LEAD': return 'bg-[#00E5FF]/20 text-[#00E5FF]';
    case 'NEW': return 'bg-white/10 text-white/50';
    default: return 'bg-white/5 text-white/30';
  }
}