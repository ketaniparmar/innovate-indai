import React, { useState, useEffect } from 'react';
import { useHospitalStore } from '../store';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Lock, Play, FileText, Database, Activity } from 'lucide-react';
import FomoPanel from '../components/FomoPanel';
import UpgradeModal from '../components/UpgradeModal';

// Dummy data for Revenue trend
const revData = [
  { year: 'Y1', revenue: 12 }, { year: 'Y2', revenue: 18 }, { year: 'Y3', revenue: 26 },
  { year: 'Y4', revenue: 35 }, { year: 'Y5', revenue: 42 }
];

export default function Dashboard() {
  const { project, role, logEvent } = useHospitalStore();
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [polling, setPolling] = useState(false);

  // 1. Event Logging
  useEffect(() => {
    logEvent('DASHBOARD_VIEWED', { project_id: project?.id });
  }, [project, logEvent]);

  // 2. Realtime/Polling Fallback to check if webhook upgraded the user
  useEffect(() => {
    let interval;
    if (role === 'LEAD') {
      interval = setInterval(async () => {
        try {
          const res = await fetch(`/api/project/status?id=${project?.id}`);
          const data = await res.json();
          if (data.status === 'PAID') {
            window.location.reload(); // Hard reload to hydrate PRO state cleanly
          }
        } catch (e) { /* Ignore polling errors to prevent UI freeze */ }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [role, project?.id]);

  const handleUpgradeClick = (triggerSource) => {
    logEvent('UPGRADE_CLICKED', { source: triggerSource, project_id: project?.id });
    setIsUpgradeOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#010810] flex font-sans overflow-hidden">
      
      {/* LEFT: Sidebar (Navigation) */}
      <aside className="w-64 bg-[#030d17] border-r border-white/5 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-white/5">
          <h1 className="text-white font-black uppercase tracking-tighter text-xl">Innovate<span className="text-[#00E5FF]">IndAI</span></h1>
        </div>
        <nav className="p-4 space-y-2 flex-1">
          <div className="bg-[#D4AF37]/10 text-[#D4AF37] px-4 py-3 rounded-xl font-bold text-sm flex items-center gap-3">
             <Activity size={18} /> War Room
          </div>
          <div className="text-white/40 px-4 py-3 rounded-xl font-bold text-sm flex items-center gap-3 cursor-not-allowed">
             <Database size={18} /> Smart BOQ <Lock size={12} className="ml-auto" />
          </div>
          <div className="text-white/40 px-4 py-3 rounded-xl font-bold text-sm flex items-center gap-3 cursor-not-allowed">
             <FileText size={18} /> Compliance <Lock size={12} className="ml-auto" />
          </div>
        </nav>
      </aside>

      {/* MIDDLE: Main Panel */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="mb-8 flex justify-between items-end">
          <div>
            <h2 className="text-white text-3xl font-black uppercase tracking-tight">Project Overview</h2>
            <p className="text-white/40 text-xs font-bold tracking-widest uppercase mt-1">ID: {project?.id?.slice(0,8)} | Status: <span className="text-red-400">LEAD</span></p>
          </div>
          <button onClick={() => handleUpgradeClick('header_btn')} className="bg-[#D4AF37] text-black px-6 py-2 rounded-lg font-black uppercase tracking-widest text-xs hover:bg-white transition-all">
            Upgrade to Pro
          </button>
        </header>

        {/* Visible KPIs */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-[#051626] border border-white/5 p-6 rounded-2xl">
            <p className="text-white/40 text-xs uppercase font-bold tracking-widest mb-1">Total Est. Capex</p>
            <p className="text-white text-3xl font-black">₹45.2 <span className="text-lg text-white/60">Cr</span></p>
          </div>
          <div className="bg-[#051626] border border-white/5 p-6 rounded-2xl">
            <p className="text-white/40 text-xs uppercase font-bold tracking-widest mb-1">Built-Up Area</p>
            <p className="text-white text-3xl font-black">85k <span className="text-lg text-white/60">Sq.Ft</span></p>
          </div>
          <div className="bg-[#051626] border border-white/5 p-6 rounded-2xl">
            <p className="text-white/40 text-xs uppercase font-bold tracking-widest mb-1">Est. EBITDA (Y3)</p>
            <p className="text-[#00E5FF] text-3xl font-black">28.4%</p>
          </div>
        </div>

        {/* Chart (Partial Visibility) */}
        <div className="bg-[#051626] border border-white/5 p-6 rounded-2xl mb-8 relative">
          <h3 className="text-white font-bold mb-4">Revenue Trajectory (10-Year Model)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="year" stroke="#ffffff40" tick={{fill: '#ffffff40', fontSize: 12}} />
                <YAxis stroke="#ffffff40" tick={{fill: '#ffffff40', fontSize: 12}} />
                <Tooltip contentStyle={{backgroundColor: '#010810', borderColor: '#D4AF37'}} />
                {/* ONLY ONE LINE VISIBLE */}
                <Line type="monotone" dataKey="revenue" stroke="#00E5FF" strokeWidth={3} dot={{r: 4, fill: '#00E5FF'}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          {/* Locked legend to tease */}
          <div className="absolute top-6 right-6 flex gap-4 text-[10px] font-bold uppercase tracking-widest text-white/30">
            <span className="flex items-center gap-1"><div className="w-2 h-2 bg-[#00E5FF] rounded-full"></div> Revenue</span>
            <span className="flex items-center gap-1"><Lock size={10}/> DSCR Margin</span>
            <span className="flex items-center gap-1"><Lock size={10}/> Debt Service</span>
          </div>
        </div>

        {/* Locked Interactive Tease Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button onClick={() => handleUpgradeClick('card_simulator')} className="group text-left bg-gradient-to-br from-[#051626] to-[#010810] border border-white/5 hover:border-[#D4AF37]/50 p-6 rounded-2xl transition-all relative overflow-hidden">
            <div className="absolute top-4 right-4 text-white/20 group-hover:text-[#D4AF37] transition-colors"><Lock size={20}/></div>
            <Activity className="text-white/40 mb-4" size={24} />
            <h4 className="text-white font-bold text-lg mb-2">War Simulator</h4>
            <p className="text-white/40 text-xs mb-6 leading-relaxed">What happens if occupancy drops to 45% during year 2? Stress test your debt.</p>
            <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-bold uppercase tracking-widest">
              Simulate Occupancy Drop <Play size={12} />
            </div>
          </button>

          <button onClick={() => handleUpgradeClick('card_boq')} className="group text-left bg-gradient-to-br from-[#051626] to-[#010810] border border-white/5 hover:border-[#D4AF37]/50 p-6 rounded-2xl transition-all relative overflow-hidden">
            <div className="absolute top-4 right-4 text-white/20 group-hover:text-[#D4AF37] transition-colors"><Lock size={20}/></div>
            <Database className="text-white/40 mb-4" size={24} />
            <h4 className="text-white font-bold text-lg mb-2">Smart BOQ</h4>
            <p className="text-white/40 text-xs mb-6 leading-relaxed">145 critical medical equipment items identified based on your speciality.</p>
            <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-bold uppercase tracking-widest">
              View Equipment List <Play size={12} />
            </div>
          </button>

          <button onClick={() => handleUpgradeClick('card_dpr')} className="group text-left bg-gradient-to-br from-[#051626] to-[#D4AF37]/10 border border-white/5 hover:border-[#D4AF37] p-6 rounded-2xl transition-all relative overflow-hidden">
            <div className="absolute top-4 right-4 text-[#D4AF37]"><Lock size={20}/></div>
            <FileText className="text-[#D4AF37] mb-4" size={24} />
            <h4 className="text-white font-bold text-lg mb-2">Export DPR</h4>
            <p className="text-white/60 text-xs mb-6 leading-relaxed">Your Bankable Detailed Project Report is fully generated and ready for download.</p>
            <div className="flex items-center gap-2 text-black bg-[#D4AF37] px-4 py-2 w-max rounded-lg text-xs font-black uppercase tracking-widest">
              Download PDF
            </div>
          </button>
        </div>
      </main>

      {/* RIGHT: FOMO Panel */}
      <aside className="w-80 hidden lg:block">
        <FomoPanel project={project} />
      </aside>

      <UpgradeModal 
        isOpen={isUpgradeOpen} 
        onClose={() => setIsUpgradeOpen(false)} 
        projectId={project?.id} 
      />
    </div>
  );
}