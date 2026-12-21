'use client'; // Mandatory for Next.js App Router when using hooks
import React, { useState } from 'react';
import { X, Lock, ArrowRight, Smartphone, Mail, Zap, CheckCircle, AlertCircle } from 'lucide-react';

// Validation Logic
const isValidIndianNumber = (num) => {
  const cleanNum = num.replace(/[\s-]/g, '');
  return /^(\+91|0|91)?[6-9]\d{9}$/.test(cleanNum);
};

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export default function AuthModal({ supabase, type = 'lead', targetModule = 'Platform', onClose, onSuccess }) {
  // We now capture BOTH pieces of critical data in one place
  const [email, setEmail] = useState("");
  const [whatsappNum, setWhatsappNum] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const SALES_NUMBER = import.meta.env.VITE_SALES_WHATSAPP || "919879576332";

  // ==========================================
  // 1. MASTER LEAD CAPTURE & N8N ROUTING
  // ==========================================
  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isValidEmail(email)) {
      setError("Please enter a valid professional email address.");
      return;
    }
    if (!isValidIndianNumber(whatsappNum)) {
      setError("Please enter a valid 10-digit Indian WhatsApp number.");
      return;
    }

    setIsSubmitting(true);

    // STEP A: UPSERT LEAD TO SUPABASE (Natively handles Email + Phone now)
    if (supabase) {
      try {
        await supabase.from('leads').upsert(
          [{ 
            email: email,
            phone: whatsappNum.replace(/\D/g, ''), 
            intent_level: `UNLOCKED_${targetModule.toUpperCase()}`,
            updated_at: new Date()
          }],
          { onConflict: 'phone' } // Assumes phone is your unique identifier in DB
        );
      } catch (err) {
        console.warn("DB Offline - Bypassing locally.", err);
      }
    }

    // STEP B: TRIGGER N8N NERVOUS SYSTEM (Perfect Data Structure)
    try {
      await fetch("https://innovateindai.app.n8n.cloud/webhook/new-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email, 
          phone: whatsappNum, 
          keyword: `Master Gate Unlock - ${targetModule}` // Tells n8n exactly what they wanted
        })
      });
      console.log("✅ Master Lead pushed to n8n successfully");
    } catch (err) {
      console.error("❌ n8n Webhook Error:", err);
    }

    // STEP C: GRANT USER ACCESS
    setTimeout(() => {
      setIsSubmitting(false);
      onSuccess({ 
        id: 'lead-' + Date.now(), 
        email: email,
        phone: whatsappNum, 
        role: 'lead' 
      }, 'lead');
    }, 800);
  };

  // ==========================================
  // 2. PRO UPGRADE ROUTING (The Handshake)
  // ==========================================
  const handleUpgradeSubmit = () => {
    setIsSubmitting(true);
    const text = `Hi Ketan, I am reviewing my project on Innovate IndAI and want to upgrade to PRO for the ${targetModule} execution.`;
    const url = `https://wa.me/${SALES_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    
    setTimeout(() => {
      setIsSubmitting(false);
      onClose();
    }, 1000);
  };

  // ==========================================
  // 3. RENDER UNIFIED UI
  // ==========================================
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#010810]/80 backdrop-blur-md" onClick={onClose} />

      <div className="relative w-full max-w-md bg-[#051626] border border-[#D4AF37]/30 rounded-3xl shadow-[0_0_50px_rgba(212,175,55,0.1)] overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        
        <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors z-10">
          <X size={20} />
        </button>

        <div className="p-8 text-center relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-[#D4AF37]/10 blur-3xl rounded-full pointer-events-none" />

          {type === 'lead' ? (
            /* --- UNIFIED LEAD CAPTURE VIEW --- */
            <>
              <div className="mx-auto w-16 h-16 bg-gradient-to-b from-[#D4AF37]/20 to-transparent rounded-full flex items-center justify-center mb-6 border border-[#D4AF37]/20 relative z-10">
                <Lock className="text-[#D4AF37]" size={28} />
              </div>
              
              <h3 className="text-2xl font-black uppercase tracking-tighter text-white mb-2 relative z-10">
                Secure Your Report
              </h3>
              <p className="text-white/60 text-xs font-bold mb-8 relative z-10">
                Where should we send your secure <strong>{targetModule}</strong> PDF and financial breakdowns?
              </p>

              <form onSubmit={handleLeadSubmit} className="space-y-4 relative z-10">
                {/* Email Input */}
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                  <input
                    type="email"
                    placeholder="Professional Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#010810] border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-[#D4AF37] transition-all shadow-inner placeholder:text-white/20"
                  />
                </div>

                {/* Phone Input */}
                <div className="relative">
                  <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                  <input
                    type="tel"
                    placeholder="WhatsApp Number"
                    value={whatsappNum}
                    onChange={(e) => setWhatsappNum(e.target.value)}
                    className="w-full bg-[#010810] border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white text-sm focus:outline-none focus:border-[#D4AF37] transition-all shadow-inner placeholder:text-white/20"
                  />
                </div>

                {error && (
                  <p className="text-red-400 text-[10px] font-bold flex items-center justify-center gap-1">
                    <AlertCircle size={12}/> {error}
                  </p>
                )}

                <button 
                  type="submit" 
                  disabled={isSubmitting} 
                  className="w-full py-4 mt-2 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-[#010810] rounded-xl font-black uppercase tracking-widest text-xs hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:hover:scale-100"
                >
                  {isSubmitting ? "Generating Secure Link..." : "Unlock Full Access"} <ArrowRight size={16} />
                </button>
              </form>
            </>
          ) : (
            /* --- PRO UPGRADE VIEW (Unchanged, already perfect) --- */
            <>
              <div className="mx-auto w-16 h-16 bg-gradient-to-b from-[#D4AF37]/20 to-transparent rounded-full flex items-center justify-center mb-6 border border-[#D4AF37]/20 relative z-10">
                <Zap className="text-[#D4AF37]" size={28} />
              </div>

              <h3 className="text-2xl font-black uppercase tracking-tighter text-white mb-2 relative z-10">
                Consult an Expert
              </h3>
              <p className="text-white/60 text-xs font-bold mb-6 relative z-10">
                Need help executing this project? Upgrade to PRO for Bank-Ready DPRs and Master BOQs.
              </p>
              
              <div className="text-left space-y-3 mb-8 bg-[#010810]/50 p-5 rounded-2xl border border-white/5 relative z-10">
                <div className="flex items-center gap-3 text-xs font-bold text-white/90">
                  <CheckCircle size={16} className="text-emerald-400" /> Bank-Ready PDF Export
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-white/90">
                  <CheckCircle size={16} className="text-emerald-400" /> Detailed Civil & MEP BOQ
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-white/90">
                  <CheckCircle size={16} className="text-emerald-400" /> Direct Turnkey Support
                </div>
              </div>

              <button 
                onClick={handleUpgradeSubmit} 
                disabled={isSubmitting} 
                className="w-full py-4 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-[#010810] rounded-xl font-black uppercase tracking-widest text-xs hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:hover:scale-100 relative z-10"
              >
                {isSubmitting ? "Connecting..." : "Consult on WhatsApp"} <ArrowRight size={16} />
              </button>
            </>
          )}
          
          <p className="text-[9px] text-white/30 font-bold uppercase tracking-widest mt-6 relative z-10">
            Secured by Innovate IndAI Core
          </p>
        </div>
      </div>
    </div>
  );
}