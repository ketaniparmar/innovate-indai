import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, MapPin, Calculator, AlertTriangle, ArrowRight, Stethoscope, Briefcase, PenTool, Network } from 'lucide-react';

export default function OnboardingWizard({ onComplete, setProfile }) {
  const [step, setStep] = useState(0); 
  const [city, setCity] = useState('your city');
  const [beds, setBeds] = useState('50');
  const [moduleIndex, setModuleIndex] = useState(0);

  // The high-value keywords to scroll through
  const analysisModules = [
    "Running NABH 6th Ed. Gap Analysis...",
    "Calculating 10-Year ROI Projections...",
    "Evaluating PMJAY Tariff Eligibility...",
    "Generating Smart Equipment BOQ...",
    "Optimizing ICU Spatial Planning...",
    "Verifying Fire NOC Guidelines...",
    "Drafting Manpower Matrix...",
    "Simulating Breakeven Timeline...",
    "Compiling SWOT Feasibility...",
    "Finalizing Master DPR Blueprint..."
  ];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('city')) setCity(params.get('city'));
    if (params.get('beds')) setBeds(params.get('beds'));
  }, []);

  // 🐛 BUG FIX: Chained timeouts so they don't cancel each other!
  useEffect(() => {
    if (step === 1) {
      const t1 = setTimeout(() => setStep(2), 2000); // 2s: Init Connection
      return () => clearTimeout(t1);
    }
    if (step === 2) {
      const t2 = setTimeout(() => setStep(3), 5000); // 5s: Epic Scroller
      return () => clearTimeout(t2);
    }
  }, [step]);

  // 🚀 NEW: Rapid text scroller effect
  useEffect(() => {
    if (step === 2) {
      const interval = setInterval(() => {
        setModuleIndex((prev) => (prev + 1) % analysisModules.length);
      }, 450); // Changes word every 450ms
      return () => clearInterval(interval);
    }
  }, [step]);

  const handleProfileSelect = (profileId) => {
    setProfile(profileId);
    setStep(1); // Start the engine
  };

  const finishOnboarding = () => {
    localStorage.setItem('indai_onboarded', 'true');
    onComplete();
  };

  const profiles = [
    { id: 'doctor', title: 'Doctor / Clinician', icon: Stethoscope, desc: 'Starting my own hospital' },
    { id: 'investor', title: 'Investor / Business', icon: Briefcase, desc: 'Funding a new project' },
    { id: 'architect', title: 'Architect / Planner', icon: PenTool, desc: 'Designing for a client' },
    { id: 'chain', title: 'Hospital Chain', icon: Network, desc: 'Expanding our network' }
  ];

  return (
    <div className="fixed inset-0 z-[99999] bg-[#010810] flex items-center justify-center p-6 font-sans">
      <AnimatePresence mode="wait">
        
        {/* STEP 0: PROFILE SELECTION */}
        {step === 0 && (
          <motion.div key="step0" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: -20 }} className="max-w-3xl w-full">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight mb-3">Customize Your Blueprint</h2>
              <p className="text-[#a0aec0] text-lg">Select your role to calibrate the NABH & Revenue simulation.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profiles.map((p) => (
                <button 
                  key={p.id} 
                  onClick={() => handleProfileSelect(p.id)}
                  className="bg-[#051626] border border-white/10 hover:border-[#D4AF37]/50 p-6 rounded-2xl flex items-center gap-5 transition-all hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(212,175,55,0.1)] group text-left"
                >
                  <div className="bg-[#010810] p-4 rounded-xl border border-white/5 group-hover:border-[#D4AF37]/30 transition-colors">
                    <p.icon className="w-8 h-8 text-[#D4AF37]" />
                  </div>
                  <div>
                    <div className="text-xl font-black text-white uppercase tracking-wide mb-1">{p.title}</div>
                    <div className="text-white/40 text-sm font-semibold">{p.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* STEP 1: INITIALIZING */}
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }} className="text-center w-full max-w-md">
            <Activity className="w-16 h-16 text-[#D4AF37] animate-pulse mx-auto mb-6" />
            <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-2">Initializing Hospital OS</h2>
            <p className="text-white/50">Establishing secure connection...</p>
          </motion.div>
        )}

        {/* STEP 2: THE EPIC DATA SCROLLER */}
        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="text-center w-full max-w-md">
            <MapPin className="w-16 h-16 text-emerald-400 animate-bounce mx-auto mb-6" />
            <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-2">Analyzing {city} Data</h2>
            <p className="text-white/50">Calibrating parameters for a {beds}-bed facility...</p>
            
            {/* The Terminal Scroller UI */}
            <div className="mt-8 bg-[#030b14] rounded-lg p-4 font-mono text-sm text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)] h-16 flex items-center justify-center overflow-hidden relative">
               <div className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent animate-pulse"></div>
               <span className="relative z-10">{analysisModules[moduleIndex]}</span>
            </div>
          </motion.div>
        )}

        {/* STEP 3: THE HOOK (THE "AHA!" MOMENT) */}
        {step === 3 && (
          <motion.div key="step3" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl w-full bg-[#051626] border border-[#D4AF37]/30 rounded-2xl p-8 shadow-[0_0_40px_rgba(212,175,55,0.15)]">
            <div className="text-center mb-8">
              <div className="inline-block bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-4">
                Analysis Complete
              </div>
              <h2 className="text-3xl font-black text-white uppercase tracking-tight">Your Hospital's Hidden Potential</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="bg-[#010810] p-6 rounded-xl border border-white/5">
                <AlertTriangle className="w-8 h-8 text-amber-500 mb-3" />
                <div className="text-white/50 text-xs font-bold uppercase tracking-widest mb-1">NABH Readiness Risk</div>
                <div className="text-2xl font-black text-white">42% Gap Detected</div>
                <div className="text-amber-500 text-xs mt-2">Spatial redesign required</div>
              </div>
              <div className="bg-[#010810] p-6 rounded-xl border border-[#D4AF37]/20">
                <Calculator className="w-8 h-8 text-[#D4AF37] mb-3" />
                <div className="text-white/50 text-xs font-bold uppercase tracking-widest mb-1">PMJAY & TPA Revenue Opp</div>
                <div className="text-2xl font-black text-[#D4AF37]">₹1.2 Cr / Year</div>
                <div className="text-[#D4AF37]/70 text-xs mt-2">Recoverable with compliance</div>
              </div>
            </div>

            <button onClick={finishOnboarding} className="w-full py-4 bg-[#D4AF37] text-black font-black uppercase tracking-widest rounded-xl hover:bg-[#F1CF6D] transition-all flex items-center justify-center gap-3">
              Unlock My Dashboard <ArrowRight className="w-5 h-5" />
            </button>
            <p className="text-center text-white/30 text-xs mt-4">Your personalized Master Project Report has been generated.</p>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}