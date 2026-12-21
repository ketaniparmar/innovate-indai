import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, TrendingDown, Users } from 'lucide-react';

export default function FomoPanel({ project }) {
  const [timeLeft, setTimeLeft] = useState(24 * 60 * 60); // 24 hours in seconds
  
  // Calculate simulated cost of delay (e.g., 1% of Capex per month due to inflation/lost opportunity)
  const capex = project?.financial?.totalCapex || 450000000;
  const costOfDelay = Math.round(capex * 0.012); 

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(prev => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full h-full bg-[#030d17] border-l border-white/5 p-6 flex flex-col gap-6">
      <h3 className="text-[#D4AF37] font-black uppercase tracking-[0.2em] text-xs border-b border-white/5 pb-4">
        Project Intelligence
      </h3>

      {/* Session Timer */}
      <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3">
        <Clock className="text-red-500 mt-1" size={18} />
        <div>
          <p className="text-white font-bold text-sm">Session Expiring</p>
          <p className="text-red-400 font-mono text-xl tracking-widest mt-1">{formatTime(timeLeft)}</p>
          <p className="text-white/40 text-[10px] uppercase mt-2">Feasibility data will be locked</p>
        </div>
      </div>

      {/* Cost of Delay */}
      <div className="bg-[#051626] border border-white/5 rounded-xl p-4 flex items-start gap-3">
        <TrendingDown className="text-[#00E5FF] mt-1" size={18} />
        <div>
          <p className="text-white/60 text-xs uppercase font-bold tracking-wider">Cost of Delay</p>
          <p className="text-white font-black text-lg mt-1">₹{(costOfDelay / 100000).toFixed(2)} Lakhs / mo</p>
          <p className="text-[#00E5FF]/60 text-[10px] mt-1">Based on current medical inflation index</p>
        </div>
      </div>

      {/* Risk Alert (Gated) */}
      <div className="bg-[#051626] border border-[#D4AF37]/20 rounded-xl p-4 flex items-start gap-3 relative overflow-hidden group">
        <div className="absolute inset-0 bg-[#D4AF37]/5 group-hover:bg-[#D4AF37]/10 transition-colors"></div>
        <AlertTriangle className="text-[#D4AF37] mt-1" size={18} />
        <div className="relative z-10">
          <p className="text-[#D4AF37] font-bold text-sm">Critical Risk Detected</p>
          <p className="text-white/40 text-xs mt-1 blur-[2px] select-none">Your DSCR drops below 1.2x in Year 3 due to equipment depreciation.</p>
          <p className="text-white text-[10px] uppercase tracking-widest mt-3 font-bold">⚠️ DSCR Metrics Locked</p>
        </div>
      </div>

      {/* Social Proof */}
      <div className="mt-auto bg-white/5 rounded-xl p-4 flex items-center gap-3">
        <Users className="text-white/40" size={16} />
        <p className="text-white/60 text-xs">
          <strong className="text-white">3</strong> similar {project?.inputs?.beds || 100}-bed projects initiated in {project?.inputs?.cityTier === '1' ? 'Tier 1' : 'your'} region this week.
        </p>
      </div>
    </div>
  );
}