'use client';



import React, { useState } from 'react';

import { useRouter } from 'next/navigation';

import { useHospitalStore } from '@/lib/store';

import { ArrowRight, Building2, MapPin, Activity, Sparkles, ChevronRight, Loader2 } from 'lucide-react';



export default function FeasibilityWizard({ onComplete }) {

  const router = useRouter();

  const { setTempProject, logEvent } = useHospitalStore();



  const [step, setStep] = useState(1);

  const [isProcessing, setIsProcessing] = useState(false); // ✅ Added AI Loading State

  

  const [formData, setFormData] = useState({

    beds: 50,

    cityTier: 'Tier 2 (Emerging)',

    speciality: 'Multispeciality'

  });



  // --- CORE LOGIC ---

  const handleAnalyze = async () => {

    setIsProcessing(true);

    

    // 1. Save to Global Store

    setTempProject({

      beds: Number(formData.beds),

      cityTier: formData.cityTier,

      speciality: formData.speciality,

    });



    // 2. Telemetry: Track that a user completed the funnel

    logEvent('FEASIBILITY_ENGINE_TRIGGERED', formData);



    // 3. Perceived Value Delay: Simulate AI crunching numbers for 1.2 seconds

    await new Promise(resolve => setTimeout(resolve, 1200));



    // 4. Route Execution

    if (onComplete) {

      onComplete();

    } else {

      router.push('/dashboard');

    }

  };



  const nextStep = () => {

    logEvent(`WIZARD_STEP_${step}_COMPLETED`);

    setStep(prev => Math.min(prev + 1, 3));

  };



  return (

    <div className="max-w-xl mx-auto bg-[#051626]/80 backdrop-blur-xl border border-white/10 rounded-[40px] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-500">

      

      {/* HUD Header */}

      <div className="p-8 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">

        <div>

          <h3 className="text-white font-black uppercase tracking-widest text-xs">Project Intake</h3>

          <p className="text-white/30 text-[9px] font-bold uppercase tracking-[0.2em] mt-1">Feasibility Module v2.0</p>

        </div>

        <div className="flex gap-1">

          {[1, 2, 3].map(i => (

            <div key={i} className={`h-1 w-6 rounded-full transition-all ${step >= i ? 'bg-[#D4AF37]' : 'bg-white/10'}`} />

          ))}

        </div>

      </div>



      <div className="p-10 space-y-10">

        

        {/* STEP 1: CAPACITY */}

        {step === 1 && (

          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">

            <div className="flex items-center gap-4 text-[#D4AF37]">

              <Building2 size={24} />

              <h4 className="text-xl font-black uppercase tracking-tight text-white">Hospital Scale</h4>

            </div>

            <p className="text-white/40 text-xs font-medium leading-relaxed">Define the total bed capacity. This drives the Civil, MEP, and Equipment capex models.</p>

            <div className="relative pt-6">

              <input 

                type="range" min="10" max="500" step="10" 

                value={formData.beds} 

                onChange={(e) => setFormData({...formData, beds: Number(e.target.value)})}

                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"

              />

              <div className="flex justify-between mt-4">

                <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Small Clinic</span>

                <span className="text-4xl font-black text-white font-mono">{formData.beds} <span className="text-sm text-[#D4AF37]">BEDS</span></span>

                <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Tertiary Care</span>

              </div>

            </div>

          </div>

        )}



        {/* STEP 2: LOCATION */}

        {step === 2 && (

          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">

            <div className="flex items-center gap-4 text-[#00E5FF]">

              <MapPin size={24} />

              <h4 className="text-xl font-black uppercase tracking-tight text-white">Geography Tier</h4>

            </div>

            <div className="grid grid-cols-1 gap-3">

              {['Tier 1 (Metro)', 'Tier 2 (Emerging)', 'Tier 3 (Rural)'].map((tier) => (

                <button 

                  key={tier}

                  onClick={() => setFormData({...formData, cityTier: tier})}

                  className={`p-5 rounded-2xl border text-left transition-all flex justify-between items-center ${

                    formData.cityTier === tier 

                      ? 'bg-[#00E5FF]/10 border-[#00E5FF] text-[#00E5FF]' 

                      : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'

                  }`}

                >

                  <span className="font-black uppercase text-[10px] tracking-widest">{tier}</span>

                  {formData.cityTier === tier && <ChevronRight size={16} />}

                </button>

              ))}

            </div>

          </div>

        )}



        {/* STEP 3: CLINICAL FOCUS */}

        {step === 3 && (

          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">

            <div className="flex items-center gap-4 text-[#10B981]">

              <Activity size={24} />

              <h4 className="text-xl font-black uppercase tracking-tight text-white">Clinical Model</h4>

            </div>

            <div className="grid grid-cols-1 gap-3">

              {['Multispeciality', 'Mother & Child', 'Cardiac Centre', 'Oncology Care'].map((spec) => (

                <button 

                  key={spec}

                  onClick={() => setFormData({...formData, speciality: spec})}

                  className={`p-5 rounded-2xl border text-left transition-all flex justify-between items-center ${

                    formData.speciality === spec 

                      ? 'bg-[#10B981]/10 border-[#10B981] text-[#10B981]' 

                      : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'

                  }`}

                >

                  <span className="font-black uppercase text-[10px] tracking-widest">{spec}</span>

                  {formData.speciality === spec && <ChevronRight size={16} />}

                </button>

              ))}

            </div>

          </div>

        )}



        {/* Navigation Buttons */}

        <div className="pt-6 border-t border-white/5 flex gap-4">

          {step > 1 && !isProcessing && (

            <button 

              onClick={() => setStep(s => s - 1)}

              className="flex-1 py-4 rounded-2xl border border-white/10 text-white/40 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all"

            >

              Back

            </button>

          )}

          

          {step < 3 ? (

            <button 

              onClick={nextStep}

              className="flex-[2] py-4 bg-white text-black rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#D4AF37] transition-all"

            >

              Next Strategy <ArrowRight size={16} />

            </button>

          ) : (

            <button 

              onClick={handleAnalyze}

              disabled={isProcessing}

              className={`flex-[2] py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${

                isProcessing 

                  ? 'bg-[#D4AF37]/50 text-black/50 cursor-not-allowed' 

                  : 'bg-[#D4AF37] text-black hover:bg-white shadow-[0_0_30px_rgba(212,175,55,0.3)] animate-pulse'

              }`}

            >

              {isProcessing ? (

                <><Loader2 size={16} className="animate-spin" /> Calibrating Matrix...</>

              ) : (

                <>Run Feasibility AI <Sparkles size={16} /></>

              )}

            </button>

          )}

        </div>

      </div>

    </div>

  );

}