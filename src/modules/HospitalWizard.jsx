// src/modules/HospitalWizard.jsx
import React, { useState } from 'react';
import { MapPin, ArrowRight, Activity, Building2 } from 'lucide-react';

export default function HospitalWizard({ onComplete }) {
  const [step, setStep] = useState(1);
  const [config, setConfig] = useState({
    cityTier: 2,
    speciality: 'multispeciality',
    beds: 100
  });

  const handleNext = () => {
    if (step === 2) {
      // Pass the final config up to the main app component
      onComplete(config);
    } else {
      setStep(step + 1);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-[#051626] border border-white/10 p-10 rounded-[40px] shadow-2xl mt-12">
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
              <input type="radio" name="tier" className="hidden" checked={config.cityTier === 1} onChange={() => setConfig({ ...config, cityTier: 1 })} />
              <div className="flex items-center gap-3">
                <MapPin className="text-[#00E5FF]" />
                <div>
                  <h4 className="text-white font-bold">Tier 1 City / Metro</h4>
                  <p className="text-xs text-white/40">High density, vertical construction</p>
                </div>
              </div>
            </label>
            <label className="block p-4 border border-white/10 rounded-2xl cursor-pointer hover:border-[#00E5FF] transition-colors has-[:checked]:bg-[#00E5FF]/10 has-[:checked]:border-[#00E5FF]">
              <input type="radio" name="tier" className="hidden" checked={config.cityTier === 2} onChange={() => setConfig({ ...config, cityTier: 2 })} />
              <div className="flex items-center gap-3">
                <MapPin className="text-[#00E5FF]" />
                <div>
                  <h4 className="text-white font-bold">Tier 2 City / Urban</h4>
                  <p className="text-xs text-white/40">Standard horizontal/vertical mix</p>
                </div>
              </div>
            </label>
            <label className="block p-4 border border-white/10 rounded-2xl cursor-pointer hover:border-[#00E5FF] transition-colors has-[:checked]:bg-[#00E5FF]/10 has-[:checked]:border-[#00E5FF]">
              <input type="radio" name="tier" className="hidden" checked={config.cityTier === 3} onChange={() => setConfig({ ...config, cityTier: 3 })} />
              <div className="flex items-center gap-3">
                <MapPin className="text-[#00E5FF]" />
                <div>
                  <h4 className="text-white font-bold">Tier 3 / Semi-Urban</h4>
                  <p className="text-xs text-white/40">Horizontal campus style</p>
                </div>
              </div>
            </label>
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
                onChange={(e) => setConfig({ ...config, speciality: e.target.value })}
              >
                <option value="multispeciality">Multi-Speciality</option>
                <option value="superspeciality">Super-Speciality</option>
                <option value="maternity">Mother & Child (Boutique)</option>
                <option value="cardiac">Cardiac Care</option>
                <option value="oncology">Oncology Center</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between items-end mb-4">
                <label className="text-xs font-black uppercase text-white/50">Bed Capacity</label>
                <span className="text-[#D4AF37] font-black text-xl">{config.beds}</span>
              </div>
              <input 
                type="range" min="20" max="500" step="10" 
                value={config.beds} onChange={(e) => setConfig({ ...config, beds: parseInt(e.target.value) })}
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