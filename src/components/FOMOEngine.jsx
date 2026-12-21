// src/components/FOMOEngine.jsx
import React, { useState, useEffect } from 'react';
import { TrendingDown, AlertCircle, Clock } from 'lucide-react';

export default function FOMOEngine({ totalProjectCost }) {
  // 1. Financial FOMO: Cost of Delay Calculator
  const monthlyRevenueLoss = (totalProjectCost * 0.22) / 12; // Assuming 22% EBITDA
  const constructionInflation = (totalProjectCost * 0.06) / 12; // 6% annual inflation

  // 2. Scarcity FOMO
  const [slotsLeft, setSlotsLeft] = useState(3);

  useEffect(() => {
    // Simulate real-time slot booking
    const timer = setTimeout(() => {
      setSlotsLeft(2);
    }, 45000); // Drops a slot after 45 seconds to create urgency
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-4 animate-in slide-in-from-bottom duration-700 mt-8">
      {/* FINANCIAL FOMO */}
      <div className="bg-red-500/10 border border-red-500/30 p-5 rounded-2xl">
        <h4 className="text-red-400 font-black uppercase tracking-widest text-xs flex items-center gap-2 mb-3">
          <TrendingDown size={16} /> Cost of Delay Analysis
        </h4>
        <p className="text-white/70 text-sm mb-2">If you delay this project by just <strong>3 months</strong>:</p>
        <ul className="text-white font-mono text-sm space-y-2">
          <li className="flex justify-between">
            <span className="text-white/50">Lost Potential Revenue:</span>
            <span className="text-red-400">₹{((monthlyRevenueLoss * 3) / 10000000).toFixed(2)} Cr</span>
          </li>
          <li className="flex justify-between">
            <span className="text-white/50">Capex Inflation (Materials):</span>
            <span className="text-red-400">+ ₹{((constructionInflation * 3) / 10000000).toFixed(2)} Cr</span>
          </li>
        </ul>
      </div>

      {/* SCARCITY FOMO */}
      <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 p-5 rounded-2xl flex items-center justify-between">
        <div>
          <h4 className="text-[#D4AF37] font-black uppercase tracking-widest text-xs flex items-center gap-2 mb-1">
            <AlertCircle size={16} /> Strategy Session Availability
          </h4>
          <p className="text-white/60 text-xs">Expert architect slots for this week.</p>
        </div>
        <div className="text-right">
          <span className="text-3xl font-black text-white">{slotsLeft}</span>
          <span className="block text-[9px] text-white/40 uppercase font-black">Slots Left</span>
        </div>
      </div>
    </div>
  );
}