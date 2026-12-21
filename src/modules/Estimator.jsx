// src/modules/HospitalWizard.jsx
import React, { useState } from 'react';
import { useHospitalStore } from '../store';
import { calculateNABHArea } from '../utils/nabh-engine';
import { ArrowRight, Building2, Activity, MapPin } from 'lucide-react';

export default function HospitalWizard({ onComplete }) {
  const [step, setStep] = useState(1);
  const { config, setConfig } = useHospitalStore();

  const handleNext = () => {
    if (step === 2) {
      // Calculate NABH area dynamically before proceeding
      const nabhData = calculateNABHArea(config.beds, config.speciality, config.cityTier);
      setConfig({ areaSqFt: nabhData.totalAreaSqFt });
      onComplete(); // Triggers the transition to the DPR View / Results
    } else {
      setStep(step + 1);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-[#051626] border border-white/10 p-10 rounded-[40px] shadow-2xl">
      <div className="flex items-center gap-4 mb-10">
        <div className={`h-2 flex-1 rounded-full ${step >= 1 ? 'bg-[#00E5FF]' : 'bg-white/10'}`} />
        <div className={`h-2 flex-1 rounded-full ${step >= 2 ? 'bg-[#00E5FF]' : 'bg-white/10'}`} />
      </div>

      {step === 1 && (
        <div className="animate-in fade-in slide-in-from-right">
          <h2 className="text-3xl font-black text-white uppercase mb-2">Project Location</h2>
          <p className="text-white/50 mb-8">Where are you planning to build?</p>
          
          <div className="space-y-4">
            <label className="block p-4 border border-white/10 rounded-2xl cursor-pointer hover:border-[#00E5FF] transition-colors has-[:checked]:bg-[#00E5FF]/10 has-[:checked]:border-[#00E5FF]">
              <input type="radio" name="tier" className="hidden" checked={config.cityTier === 1} onChange={() => setConfig({ cityTier: 1 })} />
              <div className="flex items-center gap-3">
                <MapPin className="text-[#00E5FF]" />
                <div>
                  <h4 className="text-white font-bold">Tier 1 City / Metro</h4>
                  <p className="text-xs text-white/40">High density, vertical construction</p>
                </div>
              </div>
            </label>
            {/* Add Tier 2 and Tier 3 labels similarly... */}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="animate-in fade-in slide-in-from-right">
          <h2 className="text-3xl font-black text-white uppercase mb-2">Clinical Mix</h2>
          <p className="text-white/50 mb-8">Define your hospital's capacity and focus.</p>

          <div className="space-y-8">
            <div>
              <label className="text-xs font-black uppercase text-white/50 mb-4 block">Speciality</label>
              <select 
                className="w-full bg-[#010810] border border-white/10 p-4 rounded-xl text-white outline-none focus:border-[#D4AF37]"
                value={config.speciality}
                onChange={(e) => setConfig({ speciality: e.target.value })}
              >
                <option value="multispeciality">Multi-Speciality</option>
                <option value="superspeciality">Super-Speciality</option>
                <option value="maternity">Mother & Child (Boutique)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between items-end mb-4">
                <label className="text-xs font-black uppercase text-white/50">Bed Capacity</label>
                <span className="text-[#D4AF37] font-black text-xl">{config.beds}</span>
              </div>
              <input 
                type="range" min="20" max="500" step="10" 
                value={config.beds} onChange={(e) => setConfig({ beds: parseInt(e.target.value) })}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
              />
            </div>
          </div>
        </div>
      )}

      <button 
        onClick={handleNext}
        className="w-full mt-10 bg-white text-black py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
      >
        {step === 2 ? 'Generate AI Master Plan' : 'Continue to Clinical Mix'} <ArrowRight size={16} />
      </button>
    </div>
  );
}