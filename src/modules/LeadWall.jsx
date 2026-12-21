'use client';

import React, { useState } from 'react';
import {
  Lock,
  BarChart3,
  Building2,
  FileText,
  ShieldCheck,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  Layers,
} from 'lucide-react';

const CORPORATE_URL = 'https://www.hospitalprojectconsultancy.com';

const UNLOCKED_MODULES = [
  {
    icon: Layers,
    title: 'CapEx Breakdown Engine',
    desc: 'Department-level Civil, MEP, MGPS, and biomedical equipment budget allocations.',
  },
  {
    icon: BarChart3,
    title: '10-Year Cash Flow & DSCR',
    desc: 'Occupancy ramp-up, ARPOB sensitivity, EBITDA margins, and debt-service stress tests.',
  },
  {
    icon: Building2,
    title: 'NABH 6th Edition Zoning',
    desc: 'Built-up sq.ft norms for OPD, IPD, ICU, Modular OTs, diagnostics, and support zones.',
  },
  {
    icon: FileText,
    title: 'Bankable DPR Brief',
    desc: 'Structured feasibility output formatted for promoter review and lender discussions.',
  },
];

const formatCrores = (value) => {
  const num = Number(value);
  if (!num || Number.isNaN(num)) return '—';
  const crores = num / 10000000;
  return `₹${crores.toFixed(crores >= 10 ? 1 : 2)} Cr`;
};

export default function LeadWall({ project }) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const beds = Number(project?.inputs?.beds) || 100;
  const speciality = project?.inputs?.speciality || 'Multispeciality';
  const cityTier = project?.inputs?.cityTier || 'Tier 2';
  const builtUpArea =
    Number(project?.feasibility?.totalBuiltUpArea) || beds * 650;
  const totalCapex = Number(project?.financial?.totalCapex) || beds * 5500000;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitted(false);

    // Connect your lead-capture / Supabase / Razorpay checkout API here
    await new Promise((resolve) => setTimeout(resolve, 900));

    setIsSubmitting(false);
    setSubmitted(true);
  };

  return (
    <div className="w-full bg-white text-[#0A0F1C]">
      {/* TOP ENGINEERING PROJECT HEADER */}
      <div className="bg-[#0A0F1C] text-white px-5 sm:px-8 py-6 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#00A8A8]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00A8A8]" />
            <span>Preliminary Feasibility Model Generated</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight mt-1.5">
            Project Intelligence Suite
          </h2>
          <p className="font-mono text-xs text-slate-400 mt-1">
            {beds} Beds &bull; {speciality} &bull; {cityTier}
          </p>
        </div>

        {/* VISIBLE BASELINE METRICS (PRE-UNLOCK) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase tracking-widest text-slate-400">
              Indicative CapEx*
            </span>
            <span className="block font-mono text-base font-bold text-[#C6A85A] mt-0.5">
              {formatCrores(totalCapex)}
            </span>
          </div>
          <div className="px-4 py-2.5 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase tracking-widest text-slate-400">
              Est. Built-Up*
            </span>
            <span className="block font-mono text-base font-bold text-white mt-0.5">
              {builtUpArea.toLocaleString('en-IN')} sq.ft
            </span>
          </div>
          <div className="col-span-2 sm:col-span-1 px-4 py-2.5 rounded-sm bg-slate-900 border border-[#00A8A8]/40">
            <span className="block font-mono text-[9px] uppercase tracking-widest text-[#00A8A8]">
              Model Status
            </span>
            <span className="flex items-center gap-1.5 font-mono text-xs font-bold text-white mt-1">
              <Lock className="w-3.5 h-3.5 text-[#C6A85A]" />
              Detailed View Locked
            </span>
          </div>
        </div>
      </div>

      {/* MAIN 2-COLUMN WORKSPACE */}
      <div className="p-5 sm:p-8 bg-[#F4F6F9]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: UNLOCKED DELIVERABLES & SCHEMATIC PREVIEW */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white border border-slate-200 rounded-sm p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A0F1C]">
                    Included Inside Your Full Workspace
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Unlock interactive modeling modules calibrated for your {beds}-bed {speciality.toLowerCase()} scope.
                  </p>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#0A0F1C] text-[#C6A85A] font-mono text-[9px] uppercase tracking-widest shrink-0">
                  4 Modules Ready
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {UNLOCKED_MODULES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="p-4 rounded-sm bg-[#F4F6F9] border border-slate-200/90 flex items-start gap-3"
                    >
                      <div className="w-8 h-8 rounded-sm bg-[#0A0F1C] text-[#00A8A8] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#0A0F1C] uppercase tracking-wide">
                          {item.title}
                        </h4>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* LOCKED SCHEMATIC OUTPUT PREVIEW */}
            <div className="bg-white border border-slate-200 rounded-sm p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Locked Output Preview &mdash; 10-Year Cash Flow &amp; DSCR
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#008080]">
                  <Lock className="w-3 h-3" />
                  Verify Email to View
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="p-3 rounded-sm bg-[#F4F6F9] border border-dashed border-slate-300">
                  <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-400">
                    Proj. DSCR
                  </span>
                  <span className="block font-mono text-sm font-bold text-slate-300 mt-1 select-none">
                    Locked
                  </span>
                </div>
                <div className="p-3 rounded-sm bg-[#F4F6F9] border border-dashed border-slate-300">
                  <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-400">
                    Est. IRR / NPV
                  </span>
                  <span className="block font-mono text-sm font-bold text-slate-300 mt-1 select-none">
                    Locked
                  </span>
                </div>
                <div className="p-3 rounded-sm bg-[#F4F6F9] border border-dashed border-slate-300">
                  <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-400">
                    Payback Window
                  </span>
                  <span className="block font-mono text-sm font-bold text-slate-300 mt-1 select-none">
                    Locked
                  </span>
                </div>
              </div>

              {/* CLEAN STRUCTURAL BAR PLACEHOLDER */}
              <div className="h-28 px-4 pt-4 pb-2 rounded-sm bg-[#F4F6F9] border border-slate-200 flex items-end justify-between gap-2">
                {[28, 38, 46, 56, 63, 70, 76, 82, 88, 94].map((height, idx) => (
                  <div
                    key={idx}
                    className="flex-1 flex flex-col items-center gap-1 h-full justify-end"
                  >
                    <div
                      className="w-full bg-slate-300/70 rounded-t-[2px]"
                      style={{ height: `${height}%` }}
                    />
                    <span className="font-mono text-[8px] text-slate-400">
                      Y{idx + 1}
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-[10px] text-slate-500 mt-3 leading-relaxed">
                *Preliminary baseline figures use standard intake assumptions (650 sq.ft/bed and indicative CapEx multiplier). Actual bankable DPR numbers depend on land cost, structural scope, specialty mix, equipment specification, and local tariff benchmarks.
              </p>
            </div>
          </div>

          {/* RIGHT: LEAD CAPTURE & ACCESS GATE CARD */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-slate-200 border-t-4 border-t-[#00A8A8] rounded-sm shadow-md p-6 sm:p-8">
              <div className="flex items-center gap-3.5 mb-6">
                <div className="w-11 h-11 rounded-sm bg-[#0A0F1C] text-[#C6A85A] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0A0F1C] tracking-tight leading-snug">
                    Unlock Full Metrics
                  </h3>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#008080] font-semibold mt-0.5">
                    ROI, DSCR &amp; CapEx Workspace
                  </p>
                </div>
              </div>

              {submitted ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-sm bg-[#00A8A8]/10 border border-[#00A8A8]/40 text-[#0A0F1C]">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#008080] shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider">
                          Details Recorded Successfully
                        </h4>
                        <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                          Your {beds}-bed {speciality} feasibility brief request for{' '}
                          <strong className="font-mono">{email}</strong> is ready for checkout and workspace activation.
                        </p>
                      </div>
                    </div>
                  </div>

                  <a
                    href={`${CORPORATE_URL}/contact?intent=bankable-dpr`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-5 rounded-sm bg-[#0A0F1C] text-white font-mono font-bold text-xs uppercase tracking-wider hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                  >
                    <span>Speak to Engineering Desk</span>
                    <ArrowUpRight className="w-4 h-4 text-[#C6A85A]" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="w-full py-2.5 px-4 rounded-sm border border-slate-300 text-slate-600 font-mono text-[11px] uppercase tracking-wider hover:border-[#0A0F1C] hover:text-[#0A0F1C] transition-colors"
                  >
                    Update Email or Number
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="lead-email"
                      className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Professional Email <span className="text-[#008080]">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="lead-email"
                        type="email"
                        required
                        placeholder="director@hospitalgroup.com"
                        className="w-full bg-[#F4F6F9] border border-slate-300 rounded-sm pl-10 pr-4 py-3 text-sm text-[#0A0F1C] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#00A8A8] focus:ring-1 focus:ring-[#00A8A8] transition-colors"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="lead-phone"
                      className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      WhatsApp Number{' '}
                      <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="lead-phone"
                        type="tel"
                        placeholder="+91 98XXX XXXXX"
                        className="w-full bg-[#F4F6F9] border border-slate-300 rounded-sm pl-10 pr-4 py-3 text-sm text-[#0A0F1C] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#00A8A8] focus:ring-1 focus:ring-[#00A8A8] transition-colors"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full py-3.5 px-5 rounded-sm font-mono font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 mt-2 ${
                      isSubmitting
                        ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        : 'bg-[#00A8A8] text-[#0A0F1C] hover:bg-[#00c2c2] shadow-sm'
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Securing Project Access...</span>
                      </>
                    ) : (
                      <>
                        <span>Access Financial Dashboard</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              <div className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00A8A8]" />
                  Encrypted Submission
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C6A85A]" />
                  Confidential Data
                </span>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 text-center">
                <a
                  href={`${CORPORATE_URL}/contact?intent=red-team-audit`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-slate-600 hover:text-[#008080] transition-colors"
                >
                  <span>Prefer a custom consultancy briefing? Request Audit</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}