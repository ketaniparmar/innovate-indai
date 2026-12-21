import React, { useState } from 'react';
import { ShieldCheck, Check, X, Loader2 } from 'lucide-react';
import { load } from '@cashfreepayments/cashfree-js';

export default function UpgradeModal({ isOpen, onClose, projectId }) {
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleCheckout = async () => {
    setIsProcessing(true);
    try {
      // 1. Optional Telemetry: Log the paywall trigger for CRM analytics
      fetch('/api/automation/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_type: 'PAYWALL_TRIGGERED', project_id: projectId })
      }).catch(() => {}); // Fire and forget, don't block payment

      // 2. Initialize Checkout on the Backend to get the Session ID
      const res = await fetch('/api/checkout/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: projectId })
      });
      
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "Failed to initialize payment");
      if (!data.payment_session_id) throw new Error("No payment session ID returned");
      
      // 3. Load Cashfree SDK dynamically
      const cashfree = await load({
        mode: "sandbox", // ⚠️ CRITICAL: Change to "production" before live launch
      });

      // 4. Trigger the Cashfree Checkout Modal overlay
      let checkoutOptions = {
        paymentSessionId: data.payment_session_id,
        redirectTarget: "_modal", // Ensures they don't leave your dashboard
      };

      await cashfree.checkout(checkoutOptions);
      
      // Note: We do NOT unlock the UI here. The system waits for the 
      // Supabase Realtime subscription in Dashboard.jsx to detect the 
      // webhook success and change the user's role to PRO.

    } catch (error) {
      console.error("[CHECKOUT_TRIGGER_ERROR]:", error);
      alert("Secure gateway connection failed. Please check your connection and try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#010810]/80 backdrop-blur-md">
      <div className="bg-[#051626] border border-[#D4AF37]/30 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative">
        
        <button 
          onClick={onClose} 
          disabled={isProcessing}
          className="absolute top-4 right-4 text-white/40 hover:text-white disabled:opacity-50 transition-colors"
        >
          <X size={24} />
        </button>
        
        {/* Header Section */}
        <div className="p-8 text-center border-b border-white/5 bg-gradient-to-b from-[#D4AF37]/10 to-transparent">
          <ShieldCheck className="text-[#D4AF37] mx-auto mb-4" size={48} />
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">Unlock Hospital OS Pro</h2>
          <p className="text-white/60 text-sm mt-2">Secure your bankable DPR and unlock the War Simulator.</p>
        </div>

        {/* Pricing & Features Section */}
        <div className="p-8">
          <div className="flex items-end justify-center gap-2 mb-8">
            <span className="text-4xl font-black text-white">₹14,999</span>
            <span className="text-white/40 text-sm mb-1 uppercase font-bold tracking-widest">+ GST</span>
          </div>

          <div className="space-y-4 mb-8">
            {[
              'Bank-Ready Detailed Project Report (PDF)',
              'Interactive War Simulator (DSCR & ROI)',
              'Smart BOQ (145+ Equipment Breakdown)',
              'AI Architect Zoning Guidelines'
            ].map((feat, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="bg-green-500/20 p-1 rounded-full">
                  <Check size={14} className="text-green-500" />
                </div>
                <span className="text-white/80 text-sm font-medium">{feat}</span>
              </div>
            ))}
          </div>

          {/* Action Button */}
          <button 
            onClick={handleCheckout}
            disabled={isProcessing}
            className="w-full bg-[#D4AF37] text-black font-black py-4 rounded-xl uppercase tracking-widest hover:bg-white transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:hover:bg-[#D4AF37]"
          >
            {isProcessing ? (
              <><Loader2 className="animate-spin" size={20} /> Securing Gateway...</>
            ) : (
              'Complete Upgrade'
            )}
          </button>
          
          <div className="text-center mt-4">
             <span className="text-white/30 text-[10px] uppercase font-bold tracking-widest">
               100% Secured by Cashfree Payments
             </span>
          </div>
        </div>
      </div>
    </div>
  );
}