'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useHospitalStore } from '@/lib/store';
import {
  ArrowRight,
  ArrowLeft,
  Building2,
  MapPin,
  Activity,
  ChevronRight,
  CheckCircle2,
  Loader2,
  Calculator,
} from 'lucide-react';

const BED_PRESETS = [30, 50, 100, 200, 300];

const CITY_TIERS = [
  {
    value: 'Tier 1 (Metro)',
    desc: 'High land/construction cost index & tertiary tariff benchmarks',
  },
  {
    value: 'Tier 2 (Emerging)',
    desc: 'Balanced CapEx structure & high-growth regional catchment',
  },
  {
    value: 'Tier 3 (Rural)',
    desc: 'Optimized build cost & essential secondary-care utilization',
  },
];

const SPECIALITIES = [
  {
    value: 'Multispeciality',
    desc: 'General medicine, surgery, orthopedics, ICU & emergency core',
  },
  {
    value: 'Mother & Child',
    desc: 'Obstetrics, NICU/PICU, LDR suites & high-turnover pediatrics',
  },
  {
    value: 'Cardiac Centre',
    desc: 'Cath lab, CTVS modular OT, CCU & high-acuity diagnostics',
  },
  {
    value: 'Oncology Care',
    desc: 'Radiation bunker, chemotherapy daycare & surgical oncology',
  },
];

export default function FeasibilityWizard({ onComplete }) {
  const router = useRouter();
  const { setTempProject, logEvent } = useHospitalStore();

  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  const [formData, setFormData] = useState({
    beds: 50,
    cityTier: 'Tier 2 (Emerging)',
    speciality: 'Multispeciality',
  });

  const handleAnalyze = async () => {
    setIsProcessing(true);

    setTempProject({
      beds: Number(formData.beds),
      cityTier: formData.cityTier,
      speciality: formData.speciality,
    });

    if (typeof logEvent === 'function') {
      logEvent('FEASIBILITY_ENGINE_TRIGGERED', formData);
    }

    await new Promise((resolve) => setTimeout(resolve, 1200));

    if (onComplete) {
      onComplete();
    } else {
      router.push('/dashboard');
    }
  };

  const nextStep = () => {
    if (typeof logEvent === 'function') {
      logEvent(`WIZARD_STEP_${step}_COMPLETED`);
    }
    setStep((prev) => Math.min(prev + 1, 3));
  };

  const estimatedSqFt = (Number(formData.beds) * 650).toLocaleString('en-IN');

  return (
    <div className="w-full max-w-xl mx-auto bg-white border border-slate-200 rounded-sm overflow-hidden shadow-md">
      {/* TOP ENGINEERING HEADER */}
      <div className="px-6 py-5 bg-[#0A0F1C] border-b border-slate-800 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-white font-bold uppercase tracking-[0.16em] text-xs">
            Project Intake
          </h3>
          <p className="font-mono text-[#00A8A8] text-[10px] uppercase tracking-[0.2em] mt-1">
            Feasibility Module v2.0 &bull; Step {step} of 3
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-1.5 w-7 rounded-sm transition-all ${
                step === i
                  ? 'bg-[#00A8A8]'
                  : step > i
                    ? 'bg-[#C6A85A]'
                    : 'bg-slate-700'
              }`}
            />
          ))}
        </div>
      </div>

      {/* LIVE PARAMETER STRIP */}
      <div className="px-6 py-2.5 bg-[#F4F6F9] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-slate-600">
        <span>
          Scale: <strong className="text-[#0A0F1C]">{formData.beds} Beds</strong>
        </span>
        <span className="text-slate-300">|</span>
        <span>
          Tier: <strong className="text-[#0A0F1C]">{formData.cityTier.split(' ')[0]} {formData.cityTier.split(' ')[1]}</strong>
        </span>
        <span className="text-slate-300">|</span>
        <span className="truncate max-w-[140px]">
          Scope: <strong className="text-[#008080]">{formData.speciality}</strong>
        </span>
      </div>

      {/* WIZARD BODY */}
      <div className="p-6 sm:p-8 space-y-7">
        {/* STEP 1: CAPACITY */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-sm bg-[#0A0F1C] text-[#C6A85A] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-lg font-bold tracking-tight text-[#0A0F1C]">
                  Hospital Bed Scale
                </h4>
                <p className="text-slate-600 text-xs leading-relaxed mt-0.5">
                  Define total bed capacity. This drives Civil, MEP, MGPS, and
                  biomedical equipment CapEx projections.
                </p>
              </div>
            </div>

            {/* LIVE NUMERIC DISPLAY */}
            <div className="p-5 rounded-sm bg-[#F4F6F9] border border-slate-200 flex items-end justify-between gap-4">
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  Target Capacity
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-4xl font-bold font-mono text-[#0A0F1C] tracking-tight">
                    {formData.beds}
                  </span>
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#008080]">
                    Beds
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="block font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  Est. Built-Up Norm
                </span>
                <span className="block mt-1 font-mono text-sm font-bold text-[#0A0F1C]">
                  ~{estimatedSqFt} sq.ft
                </span>
              </div>
            </div>

            {/* SLIDER */}
            <div className="pt-1">
              <input
                type="range"
                min="10"
                max="500"
                step="10"
                value={formData.beds}
                onChange={(e) =>
                  setFormData({ ...formData, beds: Number(e.target.value) })
                }
                aria-label="Hospital bed capacity"
                className="w-full h-2 bg-slate-200 rounded-sm appearance-none cursor-pointer accent-[#00A8A8]"
              />
              <div className="flex justify-between mt-2 font-mono text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                <span>10 Beds (Clinic)</span>
                <span>250 Beds</span>
                <span>500 Beds (Tertiary)</span>
              </div>
            </div>

            {/* QUICK PRESET BUTTONS */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 mr-1">
                Quick Select:
              </span>
              {BED_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setFormData({ ...formData, beds: preset })}
                  className={`px-3 py-1.5 rounded-sm font-mono text-[11px] font-semibold transition-colors border ${
                    formData.beds === preset
                      ? 'bg-[#0A0F1C] text-white border-[#0A0F1C]'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-[#00A8A8] hover:text-[#0A0F1C]'
                  }`}
                >
                  {preset} Beds
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: LOCATION */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-sm bg-[#0A0F1C] text-[#00A8A8] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-lg font-bold tracking-tight text-[#0A0F1C]">
                  Geography &amp; City Tier
                </h4>
                <p className="text-slate-600 text-xs leading-relaxed mt-0.5">
                  Calibrates construction rate per sq.ft, staffing costs, and
                  ARPOB revenue assumptions.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {CITY_TIERS.map((tier) => {
                const isSelected = formData.cityTier === tier.value;
                return (
                  <button
                    key={tier.value}
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, cityTier: tier.value })
                    }
                    className={`p-4 rounded-sm border text-left transition-all flex items-center justify-between gap-4 ${
                      isSelected
                        ? 'bg-[#00A8A8]/10 border-[#00A8A8] ring-1 ring-[#00A8A8]'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-[#F4F6F9]'
                    }`}
                  >
                    <div>
                      <span
                        className={`block font-mono font-bold uppercase text-xs tracking-wider ${
                          isSelected ? 'text-[#0A0F1C]' : 'text-slate-700'
                        }`}
                      >
                        {tier.value}
                      </span>
                      <span className="block text-xs text-slate-500 mt-0.5">
                        {tier.desc}
                      </span>
                    </div>
                    {isSelected ? (
                      <CheckCircle2 className="w-5 h-5 text-[#00A8A8] shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: CLINICAL FOCUS */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-sm bg-[#0A0F1C] text-[#00A8A8] flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-lg font-bold tracking-tight text-[#0A0F1C]">
                  Clinical Care Model
                </h4>
                <p className="text-slate-600 text-xs leading-relaxed mt-0.5">
                  Sets biomedical equipment intensity, ICU/OT mix, and clinical
                  revenue profile.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {SPECIALITIES.map((spec) => {
                const isSelected = formData.speciality === spec.value;
                return (
                  <button
                    key={spec.value}
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, speciality: spec.value })
                    }
                    className={`p-4 rounded-sm border text-left transition-all flex items-center justify-between gap-4 ${
                      isSelected
                        ? 'bg-[#00A8A8]/10 border-[#00A8A8] ring-1 ring-[#00A8A8]'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-[#F4F6F9]'
                    }`}
                  >
                    <div>
                      <span
                        className={`block font-mono font-bold uppercase text-xs tracking-wider ${
                          isSelected ? 'text-[#0A0F1C]' : 'text-slate-700'
                        }`}
                      >
                        {spec.value}
                      </span>
                      <span className="block text-xs text-slate-500 mt-0.5">
                        {spec.desc}
                      </span>
                    </div>
                    {isSelected ? (
                      <CheckCircle2 className="w-5 h-5 text-[#00A8A8] shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* NAVIGATION BUTTONS */}
        <div className="pt-5 border-t border-slate-200 flex items-center gap-3">
          {step > 1 && !isProcessing && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="px-5 py-3.5 rounded-sm border border-slate-300 bg-white text-slate-700 font-mono text-xs font-bold uppercase tracking-wider hover:border-[#0A0F1C] hover:text-[#0A0F1C] transition-colors inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={nextStep}
              className="flex-1 py-3.5 px-5 bg-[#0A0F1C] text-white rounded-sm font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
            >
              <span>Next Strategy</span>
              <ArrowRight className="w-4 h-4 text-[#00A8A8]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isProcessing}
              className={`flex-1 py-3.5 px-5 rounded-sm font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-colors ${
                isProcessing
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-[#00A8A8] text-[#0A0F1C] hover:bg-[#00c2c2] shadow-sm'
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Calibrating Feasibility Matrix...</span>
                </>
              ) : (
                <>
                  <Calculator className="w-4 h-4" />
                  <span>Calculate Feasibility</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}