'use client'; // Mandatory for Next.js App Router

import React, { useState, useMemo } from 'react';
import { useHospitalStore } from '../store';
// import { trackEvent } from '../utils/revenue-engine';
import { 
  Users, Search, Filter, Phone, Mail, User, Clock, 
  CheckCircle, AlertCircle, ChevronRight, TrendingUp, 
  Target, Zap, DollarSign, BarChart3, Briefcase
} from 'lucide-react';

// ============================================================================
// 1. DATA & SCORING UTILS
// ============================================================================
const STAGES = [
  { id: 'new', label: 'New Lead', color: 'text-blue-400', bg: 'bg-blue-400/10' },
  { id: 'qualified', label: 'Qualified', color: 'text-purple-400', bg: 'bg-purple-400/10' },
  { id: 'closed', label: 'Closed / Deal', color: 'text-emerald-400', bg: 'bg-emerald-500/10' }
];

export default function LeadCRM() {
  const [searchTerm, setSearchTerm] = useState("");
  const { config } = useHospitalStore();

  // --- MOCK INTELLIGENCE DATA ---
  const mockLeads = useMemo(() => [
    { 
      id: 1, 
      name: "Dr. Ketan Parmar", 
      project: "Surat Superspeciality", 
      contact: "+91 98795 76332", 
      email: "ketan@innovateindia.com", 
      intent: "Unlocked Master DPR", 
      status: "HOT", 
      beds: 150, 
      budget: "₹45 Cr",
      probability: 92,
      date: "Today, 10:45 AM" 
    },
    { 
      id: 2, 
      name: "Apollo Annex Group", 
      project: "Vadodara Extension", 
      contact: "+91 99887 76655", 
      email: "investments@apollo.com", 
      intent: "Viewed AI Architect", 
      status: "WARM", 
      beds: 50, 
      budget: "₹12 Cr",
      probability: 65,
      date: "Yesterday, 4:20 PM" 
    },
    { 
      id: 3, 
      name: "Greenfield Hospital", 
      project: "Ankleshwar Site", 
      contact: "+91 91234 56789", 
      email: "unknown", 
      intent: "Ran Financial Simulation", 
      status: "COLD", 
      beds: 30, 
      budget: "₹4 Cr",
      probability: 25,
      date: "Mar 25, 2026" 
    }
  ], []);

  const pipelineStats = useMemo(() => {
    return {
      totalLeads: mockLeads.length,
      potentialARR: "₹61.2 Cr",
      conversionRate: "18.5%",
      highIntent: mockLeads.filter(l => l.status === 'HOT').length
    };
  }, [mockLeads]);

  const getStatusColor = (status) => {
    switch(status) {
      case 'HOT': return 'bg-[#D4AF37]/10 text-[#D4AF37] border-[#D4AF37]/30';
      case 'WARM': return 'bg-[#00E5FF]/10 text-[#00E5FF] border-[#00E5FF]/30';
      default: return 'bg-white/5 text-white/40 border-white/10';
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700 pb-32">
      
      {/* ------------------------------------------------------------------------
          PIPELINE OVERVIEW
      ------------------------------------------------------------------------- */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Deal Pipe" value={pipelineStats.totalLeads} icon={Briefcase} color="text-white" />
        <StatCard title="Potential Revenue" value={pipelineStats.potentialARR} icon={DollarSign} color="text-[#D4AF37]" />
        <StatCard title="Avg. Probability" value={pipelineStats.conversionRate} icon={Target} color="text-[#00E5FF]" />
        <StatCard title="High Intent (HOT)" value={pipelineStats.highIntent} icon={Zap} color="text-emerald-400" />
      </div>

      {/* ------------------------------------------------------------------------
          CONTROLS
      ------------------------------------------------------------------------- */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-[#051626] border border-white/5 p-6 rounded-3xl shadow-xl">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
          <input 
            type="text" 
            placeholder="Search deals by doctor, phone, or project..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#010810] border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white text-sm font-bold outline-none focus:border-[#D4AF37]/50 transition-all"
          />
        </div>
        <div className="flex gap-3">
          <button className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white/60 flex items-center gap-2 hover:bg-white/10 transition-all">
            <Filter size={14} /> Filter Pipeline
          </button>
          <button className="px-6 py-4 bg-[#D4AF37] text-black rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:scale-105 transition-all">
            Add Manual Lead
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------------------
          CRM TABLE
      ------------------------------------------------------------------------- */}
      <div className="bg-[#051626] border border-white/10 rounded-[40px] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead>
              <tr className="bg-[#010810]/50 border-b border-white/5 text-[9px] uppercase tracking-[3px] text-white/30">
                <th className="p-8 font-black">Entity Details</th>
                <th className="p-8 font-black">Project Scope</th>
                <th className="p-8 font-black">AI Intent Score</th>
                <th className="p-8 font-black text-center">Status</th>
                <th className="p-8 font-black text-right">Engagement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-bold">
              {mockLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-white/5 transition-all group cursor-pointer">
                  
                  {/* Lead Name */}
                  <td className="p-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#010810] border border-white/5 flex items-center justify-center text-white/40 group-hover:border-[#D4AF37]/30 transition-all">
                        <User size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-white">{lead.name}</p>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest flex items-center gap-1.5 mt-1.5">
                          <Clock size={12}/> {lead.date}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Project Info */}
                  <td className="p-8">
                    <div className="space-y-2">
                      <p className="text-xs text-white/80 font-black uppercase tracking-tight">{lead.project}</p>
                      <p className="text-[10px] text-white/30 font-bold flex items-center gap-2">
                        {lead.beds} Beds • {lead.budget} Est.
                      </p>
                    </div>
                  </td>

                  {/* Intent & AI Score */}
                  <td className="p-8">
                    <div className="flex flex-col gap-2">
                      <p className="text-xs font-black text-[#00E5FF] flex items-center gap-2">
                        {lead.intent.includes('Unlocked') ? <CheckCircle size={14}/> : <AlertCircle size={14} className="text-amber-500"/>}
                        {lead.intent}
                      </p>
                      <div className="w-32 h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-[#D4AF37] to-amber-300 transition-all duration-1000" 
                          style={{ width: `${lead.probability}%` }}
                        />
                      </div>
                      <span className="text-[9px] text-white/30 uppercase font-black tracking-widest">AI Conversion Prob: {lead.probability}%</span>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="p-8 text-center">
                    <span className={`px-4 py-2 text-[9px] font-black uppercase tracking-widest rounded-xl border ${getStatusColor(lead.status)} shadow-sm`}>
                      {lead.status}
                    </span>
                  </td>

                  {/* Action */}
                  <td className="p-8 text-right">
                    <button 
                      onClick={() => window.open(`https://wa.me/${lead.contact.replace(/\D/g, '')}?text=Hi%20${lead.name},%20this%20is%20Innovate%20India.%20I%20saw%20you%20were%20planning%20a%20${lead.beds}-bed%20hospital.`, '_blank')} 
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#010810] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#010810] border border-[#D4AF37]/30 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg"
                    >
                      Instant Connect <ChevronRight size={16} />
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-8 border-t border-white/5 text-center text-[10px] text-white/20 font-black uppercase tracking-[5px] bg-[#010810]/30">
          End of Strategic Pipeline • Live Data Sync Active
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. SUBCOMPONENTS
// ============================================================================
function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="bg-[#051626] border border-white/10 p-6 rounded-3xl relative overflow-hidden group">
      <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex justify-between items-start">
          <p className="text-[9px] font-black uppercase tracking-widest text-white/40">{title}</p>
          <Icon className={`${color} opacity-40`} size={16} />
        </div>
        <h4 className={`text-3xl font-black ${color} font-mono tracking-tighter`}>{value}</h4>
      </div>
    </div>
  );
}