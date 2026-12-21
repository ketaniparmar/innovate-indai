// src/components/InlineUnlock.jsx
import React, { useState } from 'react';
import { Smartphone, Lock, ArrowRight, ShieldCheck } from 'lucide-react';

export default function InlineUnlock({ updateSession, supabase }) {
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (!phone) return;
    setIsSubmitting(true);

    try {
      // 1. Save to Supabase (Fire and Forget)
      if (supabase) {
        await supabase.from('leads').upsert(
          [{ phone, intent_level: 'DPR_UNLOCK', updated_at: new Date() }],
          { onConflict: 'phone' }
        );
      }
    } catch (error) {
      console.warn("Offline capture fallback");
    }

    // 2. Update Role Locally
    setTimeout(() => {
      updateSession({
        id: 'lead-' + Date.now(),
        phone: phone,
        role: 'lead'
      });
      setIsSubmitting(false);
    }, 800);
  };

  return (
    <div className="bg-[#0A2540] border border-[#D4AF37]/30 p-8 rounded-2xl max-w-md w-full text-center shadow-[0_0_40px_rgba(212,175,55,0.1)] transform transition-transform hover:scale-[1.01]">
      <div className="w-12 h-12 bg-[#D4AF37]/10 rounded-full flex items-center justify-center mx-auto mb-4">
        <Lock className="text-[#D4AF37]" size={20} />
      </div>
      
      <h4 className="text-xl font-black uppercase tracking-tighter text-white mb-2">
        Your DPR is 70% Ready
      </h4>
      <p className="text-white/60 text-xs font-bold mb-6">
        Enter your WhatsApp number to instantly unlock the 10-Year Financial Projections and ROI Analysis.
      </p>

      <form onSubmit={handleUnlock} className="space-y-3">
        <div className="relative text-left">
          <Smartphone className="absolute left-4 top-3.5 text-white/30" size={18} />
          <input 
            type="tel" 
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 XXXXX XXXXX" 
            className="w-full bg-[#010810] border border-white/20 rounded-xl py-3 pl-12 pr-4 text-white text-sm outline-none focus:border-[#D4AF37]" 
          />
        </div>
        
        <button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full py-4 bg-[#D4AF37] text-[#010810] rounded-xl font-black uppercase tracking-widest text-xs flex justify-center items-center gap-2 hover:bg-[#FBC02D] transition-colors"
        >
          {isSubmitting ? "Unlocking..." : "Unlock Full Access"} <ArrowRight size={14} />
        </button>
      </form>

      <div className="mt-4 flex items-center justify-center gap-2 text-[9px] text-emerald-400 font-bold uppercase tracking-widest">
        <ShieldCheck size={12} /> No Spam. Only Project Updates.
      </div>
    </div>
  );
}