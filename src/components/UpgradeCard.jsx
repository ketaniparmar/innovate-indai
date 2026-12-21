// src/components/UpgradeCard.jsx
import React, { useState } from 'react';
import { Zap, CheckCircle, FileText, ArrowRight } from 'lucide-react';

export default function UpgradeCard({ session, updateSession }) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUpgrade = () => {
    setIsProcessing(true);
    
    // Simulate Inline Razorpay Flow
    setTimeout(() => {
      // On Success: Update user role to PRO
      updateSession({ ...session, role: 'pro' });
      setIsProcessing(false);
    }, 1500);
  };

  return (
    <div className="bg-gradient-to-br from-[#0A2540] to-[#010810] border border-[#D4AF37]/50 p-8 rounded-2xl max-w-md w-full text-center shadow-2xl">
      <div className="w-14 h-14 bg-gradient-to-br from-[#D4AF37] to-[#FBC02D] rounded-full flex items-center justify-center mx-auto mb-4 shadow-[0_0_20px_rgba(212,175,55,0.4)]">
        <Zap className="text-[#010810]" size={24} />
      </div>
      
      <h3 className="text-2xl font-black uppercase tracking-tighter text-white mb-2">
        Upgrade to PRO
      </h3>
      <p className="text-white/60 text-xs font-bold mb-6">
        Unlock executive-level exports to secure bank syndication.
      </p>

      <div className="text-left space-y-3 mb-8 bg-[#051626] p-5 rounded-xl border border-white/5">
        <div className="flex items-center gap-3 text-xs font-bold text-white">
          <CheckCircle size={16} className="text-emerald-400" /> Bank-Ready PDF Export
        </div>
        <div className="flex items-center gap-3 text-xs font-bold text-white">
          <CheckCircle size={16} className="text-emerald-400" /> Detailed Civil & MEP BOQ
        </div>
        <div className="flex items-center gap-3 text-xs font-bold text-white">
          <CheckCircle size={16} className="text-emerald-400" /> Financial Excel Model
        </div>
      </div>

      <button 
        onClick={handleUpgrade}
        disabled={isProcessing}
        className="w-full py-4 bg-gradient-to-r from-[#D4AF37] to-[#8B6508] text-[#010810] rounded-xl font-black uppercase tracking-widest text-xs flex justify-center items-center gap-2 hover:scale-[1.02] transition-transform"
      >
        {isProcessing ? "Processing Payment..." : "Upgrade Now - ₹2,999"} <ArrowRight size={14} />
      </button>
    </div>
  );
}