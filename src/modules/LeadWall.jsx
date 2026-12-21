'use client';

import React, { useState } from 'react';
import { Lock, BarChart3, Bot, FileText, ArrowRight, ShieldCheck } from 'lucide-react';

export default function LeadWall({ project }) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // In the next phase, we will connect this to the auth/capture API
    setTimeout(() => {
      alert("Lead Captured! Moving to Payment Gateway...");
      setIsSubmitting(false);
    }, 1000);
  };

  return (
    <div className="relative w-full min-h-[70vh]">
      
      {/* 1. THE BLURRED BACKGROUND (FOMO TEASER) */}
      <div className="absolute inset-0 z-0 opacity-30 blur-[6px] pointer-events-none select-none flex flex-col gap-6 overflow-hidden">
        
        {/* Fake Header */}
        <div className="bg-[#051626] border border-[#D4AF37]/30 rounded-3xl p-8 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-black text-white">Project Intelligence Suite</h2>
            <p className="text-white/50 mt-2">Active Project: {project?.inputs?.beds || 100} Beds • {project?.inputs?.speciality || 'Multispeciality'}</p>
          </div>
          <div className="bg-white text-black px-6 py-3 rounded-lg font-bold">Export Bankable DPR</div>
        </div>

        {/* Fake Widgets Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-[#051626] border border-white/5 rounded-3xl p-6 h-64">
            <h3 className="text-white/50 font-bold mb-4">Stress Variables</h3>
            <div className="space-y-4">
              <div className="h-2 bg-white/10 rounded-full w-full"></div>
              <div className="h-2 bg-white/10 rounded-full w-3/4"></div>
              <div className="h-16 bg-green-500/20 rounded-xl mt-8"></div>
            </div>
          </div>
          
          <div className="bg-[#051626] border border-white/5 rounded-3xl p-6 h-64 lg:col-span-2 flex flex-col">
             <h3 className="text-white/50 font-bold mb-4">10-Year Cash Flow Projection</h3>
             <div className="flex-1 border-b border-l border-white/10 relative">
                {/* Fake Chart Line */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-[#00E5FF]/10 to-transparent"></div>
             </div>
          </div>
        </div>
      </div>

      {/* 2. THE FOREGROUND CAPTURE FORM (GLASSMORPHISM) */}
      <div className="relative z-10 flex flex-col items-center justify-center pt-24 pb-12">
        <div className="bg-[#051626]/90 border border-[#D4AF37]/50 rounded-3xl p-10 max-w-md w-full shadow-[0_0_50px_rgba(212,175,55,0.1)] backdrop-blur-xl animate-in fade-in slide-in-from-bottom-8 duration-700">
          
          <div className="flex justify-center mb-6">
            <div className="bg-[#D4AF37] p-4 rounded-2xl shadow-lg shadow-[#D4AF37]/20">
              <Lock className="text-black" size={32} />
            </div>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Unlock Full Metrics</h2>
            <p className="text-[#D4AF37] text-[10px] uppercase font-bold tracking-[0.2em] mt-2">Bankable ROI & DSCR Models Ready</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input 
                type="email" 
                required
                placeholder="Professional Email" 
                className="w-full bg-[#010810] border border-white/10 rounded-xl px-4 py-4 text-white placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <input 
                type="tel" 
                placeholder="WhatsApp Number (Optional)" 
                className="w-full bg-[#010810] border border-white/10 rounded-xl px-4 py-4 text-white placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] transition-all"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-[#D4AF37] text-black font-black py-4 rounded-xl uppercase tracking-widest hover:bg-white transition-all flex items-center justify-center gap-2 mt-4"
            >
              {isSubmitting ? 'Securing...' : 'Access Financial Dashboard'} <ArrowRight size={18} />
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-4 text-[9px] uppercase tracking-widest font-bold text-white/30">
             <span className="flex items-center gap-1"><ShieldCheck size={12}/> 256-Bit SSL</span>
             <span className="flex items-center gap-1"><ShieldCheck size={12}/> No Spam Policy</span>
          </div>
        </div>
      </div>

    </div>
  );
}