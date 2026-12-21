'use client';

import React, { useState, useEffect } from 'react';
import { useHospitalStore } from '../store';
import { PDFDownloadLink } from '@react-pdf/renderer';
import DPRDocument from '../pdf/DPRDocument';
import { supabase } from '../supabase';
import { 
  Lock, Check, X, Zap, ShieldCheck, Download, 
  TrendingUp, Clock, Users, ArrowRight, Star, AlertCircle
} from "lucide-react";

export default function UpgradeDashboard() {
  const { config, engineData } = useHospitalStore();
  const [isPaid, setIsPaid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3600 * 3); // 3-hour FOMO timer

  // --- FOMO TIMER LOGIC ---
  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(p => p > 0 ? p - 1 : 0), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}h ${m}m ${s}s`;
  };

  const handlePayment = async (planType) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-razorpay-order', {
        body: { amount: planType === 'enterprise' ? 14999 : 4999 }
      });

      if (error) { 
        alert("Payment Gateway Error. Please try again."); 
        setLoading(false); 
        return; 
      }

      const options = {
        key: "YOUR_RAZORPAY_KEY_ID", 
        amount: data.amount,
        currency: data.currency,
        name: "Innovate IndAI",
        description: `${planType.toUpperCase()} Access - ${config.beds} Bed Project`,
        order_id: data.id,
        handler: function (response) {
          setIsPaid(true);
          setLoading(false);
          // Logic to update user record in Supabase
        },
        theme: { color: "#D4AF37" }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const plans = [
    {
      name: "Standard",
      price: "FREE",
      desc: "For initial concept testing.",
      features: ["Basic Financial Simulation", "NABH Baseline Check", "3 AI Assistant Queries", "Single Project Access"],
      cta: "Current Plan",
      featured: false,
      locked: false
    },
    {
      name: "PRO Execution",
      price: "₹4,999",
      oldPrice: "₹15,000",
      desc: "For serious hospital developers.",
      features: [
        "Full 50-Page Bankable DPR", 
        "Editable Financial XLS Models", 
        "Detailed BOQ & Vendor Lists", 
        "Unlimited AI Auditor Access",
        "WhatsApp Support"
      ],
      cta: "Upgrade to PRO",
      featured: true,
      locked: true
    },
    {
      name: "Enterprise",
      price: "₹14,999",
      desc: "For consultants & groups.",
      features: [
        "White-label Reports (Your Logo)", 
        "Multi-Project CRM Dashboard", 
        "Custom Specialty Benchmarks", 
        "Priority Architecture Call",
        "Lead Generation API"
      ],
      cta: "Contact Sales",
      featured: false,
      locked: true
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-32 animate-in fade-in duration-700">
      
      {/* ------------------------------------------------------------------------
          ROI CALCULATOR & HEADER
      ------------------------------------------------------------------------- */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#D4AF37]/10 text-[#D4AF37] text-[10px] font-black uppercase tracking-widest rounded-full border border-[#D4AF37]/20">
          <Clock size={12} className="animate-pulse"/> Limited Founder Offer: {formatTime(timeLeft)}
        </div>
        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-white">
          Invest in <span className="text-[#D4AF37]">Certainty</span>
        </h1>
        <p className="text-white/40 text-sm font-bold max-w-2xl mx-auto leading-relaxed">
          The cost of a planning error in a **{config.beds}-bed** project exceeds **₹50 Lakhs**. 
          Unlock bank-ready intelligence for a fraction of that cost.
        </p>
      </div>

      {/* ------------------------------------------------------------------------
          PRICING GRID
      ------------------------------------------------------------------------- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan, i) => (
          <div 
            key={i} 
            className={`relative p-8 rounded-[40px] border transition-all duration-500 flex flex-col ${
              plan.featured 
              ? 'bg-gradient-to-b from-[#0A2540] to-[#010810] border-[#D4AF37] shadow-[0_0_50px_rgba(212,175,55,0.15)] scale-105 z-10' 
              : 'bg-[#051626] border-white/10 hover:border-white/30'
            }`}
          >
            {plan.featured && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#D4AF37] text-black px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                Most Popular
              </div>
            )}
            
            <div className="mb-8">
              <h3 className={`text-xl font-black uppercase mb-1 ${plan.featured ? 'text-[#D4AF37]' : 'text-white'}`}>{plan.name}</h3>
              <p className="text-white/40 text-xs font-bold">{plan.desc}</p>
            </div>

            <div className="mb-8">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-white font-mono">{plan.price}</span>
                {plan.oldPrice && <span className="text-lg text-white/20 line-through font-bold">{plan.oldPrice}</span>}
              </div>
              <p className="text-[10px] text-white/30 font-black uppercase tracking-widest mt-2">Per Project / One-time</p>
            </div>

            <div className="space-y-4 mb-10 flex-1">
              {plan.features.map((feat, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <Check size={16} className={plan.featured ? 'text-[#D4AF37]' : 'text-emerald-400'} />
                  <span className="text-xs font-bold text-white/70 leading-relaxed">{feat}</span>
                </div>
              ))}
            </div>

            <button 
              onClick={() => plan.locked && handlePayment(plan.name.toLowerCase())}
              disabled={loading || !plan.locked}
              className={`w-full py-5 rounded-2xl font-black uppercase tracking-widest text-[11px] transition-all ${
                plan.featured 
                ? 'bg-[#D4AF37] text-black shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:scale-105' 
                : 'bg-white/5 text-white/40 border border-white/10'
              } disabled:opacity-50`}
            >
              {loading ? "Initializing..." : plan.cta}
            </button>
          </div>
        ))}
      </div>

      {/* ------------------------------------------------------------------------
          SOCIAL PROOF & ROI FOOTER
      ------------------------------------------------------------------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        <div className="bg-[#010810] border border-white/5 p-10 rounded-[40px] flex flex-col justify-center">
          <h3 className="text-2xl font-black uppercase tracking-tighter text-white mb-6 flex items-center gap-3">
            <TrendingUp className="text-[#00E5FF]"/> Expected <span className="text-[#00E5FF]">ROI</span>
          </h3>
          <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
            <p className="text-white/60 text-sm font-medium leading-relaxed italic">
              "By using IndAI, we identified a **12% area over-allocation** in our OT wing, saving us **₹28 Lakhs** in construction alone before we even broke ground."
            </p>
            <div className="mt-6 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37] font-black text-xs">SK</div>
              <div>
                <p className="text-xs font-black text-white uppercase">Nova Lifeline Superspeciality</p>
                <p className="text-[10px] text-white/30 font-bold uppercase">Bardoli Project</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#051626] to-[#010810] border border-white/10 p-10 rounded-[40px] text-center flex flex-col justify-center items-center">
          <Star className="text-[#D4AF37] mb-6 animate-pulse" size={40} />
          <h3 className="text-xl font-black uppercase text-white mb-4">Enterprise Customization</h3>
          <p className="text-white/50 text-xs font-bold mb-8 max-w-sm">
            Need white-labeled reports for your consultancy or custom specialty benchmarks for **Surat/Gujarat** regional healthcare markets?
          </p>
          <button onClick={() => window.open('https://wa.me/919879576332')} className="px-10 py-4 border border-[#00E5FF] text-[#00E5FF] rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-[#00E5FF] hover:text-black transition-all">
            Talk to Founder
          </button>
        </div>
      </div>

    </div>
  );
}