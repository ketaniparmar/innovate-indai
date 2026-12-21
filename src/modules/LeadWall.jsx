'use client';

import React, { useState, useMemo } from 'react';
import { useHospitalStore } from '@/lib/store';
import {
  Lock,
  BarChart3,
  Building2,
  ShieldCheck,
  ArrowRight,
  ArrowUpRight,
  Loader2,
  Mail,
  Phone,
  User,
  Layers,
  Timer,
  Landmark,
  Users,
} from 'lucide-react';

const CORPORATE_URL = 'https://www.hospitalprojectconsultancy.com';

const UNLOCKED_MODULES = [
  {
    icon: Layers,
    title: 'Financial War Room & Smart BOQ',
    desc: 'Interactive CapEx modeling across Civil, MEP, MGPS, Modular OTs, and biomedical equipment.',
  },
  {
    icon: ShieldCheck,
    title: 'Chief Systems Auditor & NABH 6.0',
    desc: 'Automated 4-pillar audit scoring, risk matrix, corridor/lift specs, and statutory license tracker.',
  },
  {
    icon: Landmark,
    title: 'Bank Loan Approval Engine',
    desc: '0–100 bankability score, EMI vs. EBITDA survival stress test, and single-bank vs. consortium routing.',
  },
  {
    icon: BarChart3,
    title: 'AI Healthcare Advisory Desk',
    desc: 'Live project context for capacity ramp-up, ARPOB sensitivity, and phased expansion decisions.',
  },
];

const formatCrores = (value) => {
  const num = Number(value);
  if (!num || Number.isNaN(num)) return '—';
  const crores = num / 10000000;
  return `₹${crores.toFixed(crores >= 10 ? 1 : 2)} Cr`;
};

export default function LeadWall({ project }) {
  const { syncProjectDB } = useHospitalStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const beds = Number(project?.inputs?.beds) || 100;
  const speciality = project?.inputs?.speciality || 'Multispeciality';
  const cityTier = project?.inputs?.cityTier || 'Tier 2';
  const builtUpArea =
    Number(project?.feasibility?.totalBuiltUpArea) || beds * 650;
  const totalCapex = Number(project?.financial?.totalCapex) || beds * 5500000;

  // Data-driven Cost of Inaction (6-month delay revenue loss + 8% CapEx inflation)
  const baselineMetrics = useMemo(() => {
    const arpob =
      beds <= 49 ? 10000 : beds <= 149 ? 14000 : beds <= 300 ? 20000 : 26000;
    const annualRevenue = beds * 0.68 * arpob * 365 * 1.3;
    const sixMonthRevLoss = (annualRevenue / 12) * 6;
    const capexInflation = totalCapex * 0.08;
    const totalFte = Math.ceil(beds * 3);
    const dailyOpd = Math.ceil(beds * 2.5);

    return {
      sixMonthRevLoss,
      capexInflation,
      totalFte,
      dailyOpd,
    };
  }, [beds, totalCapex]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          projectName: `${beds}-Bed ${speciality} (${cityTier})`,
          beds,
          speciality,
          cityTier,
          totalCapex,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || 'Could not record details.');
      }

      // Unlock ProWorkspace immediately in Zustand store
      if (project && typeof syncProjectDB === 'function') {
        syncProjectDB({
          ...project,
          status: 'PAID',
          lead: {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
          },
        });
      }
    } catch (err) {
      setErrorMsg(
        err?.message || 'Network error while unlocking workspace. Try again.'
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-white text-[#0A0F1C]">
      {/* TOP ENGINEERING PROJECT HEADER */}
      <div className="bg-[#0A0F1C] text-white px-5 sm:px-8 py-6 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#00A8A8]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00A8A8]" />
            <span>Preliminary Feasibility Baseline Ready</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight mt-1.5">
            Hospital Project Intelligence Suite
          </h2>
          <p className="font-mono text-xs text-slate-400 mt-1">
            {beds} Beds &bull; {speciality} &bull; {cityTier}
          </p>
        </div>

        {/* VISIBLE BASELINE METRICS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          <div className="px-3.5 py-2.5 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase tracking-widest text-slate-400">
              Est. CapEx*
            </span>
            <span className="block font-mono text-sm font-bold text-[#C6A85A] mt-0.5">
              {formatCrores(totalCapex)}
            </span>
          </div>
          <div className="px-3.5 py-2.5 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase tracking-widest text-slate-400">
              Built-Up Norm*
            </span>
            <span className="block font-mono text-sm font-bold text-white mt-0.5">
              {builtUpArea.toLocaleString('en-IN')} sq.ft
            </span>
          </div>
          <div className="px-3.5 py-2.5 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase tracking-widest text-slate-400">
              Est. Staff (FTE)
            </span>
            <span className="flex items-center gap-1 font-mono text-sm font-bold text-[#00A8A8] mt-0.5">
              <Users className="w-3.5 h-3.5" />
              {baselineMetrics.totalFte}
            </span>
          </div>
          <div className="px-3.5 py-2.5 rounded-sm bg-slate-900 border border-[#00A8A8]/40">
            <span className="block font-mono text-[9px] uppercase tracking-widest text-[#00A8A8]">
              Est. Daily OPD
            </span>
            <span className="block font-mono text-sm font-bold text-white mt-0.5">
              ~{baselineMetrics.dailyOpd}/day
            </span>
          </div>
        </div>
      </div>

      {/* MAIN 2-COLUMN WORKSPACE */}
      <div className="p-5 sm:p-8 bg-[#F4F6F9]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: UNLOCKED DELIVERABLES & COST OF INACTION CALCULATOR */}
          <div className="lg:col-span-7 space-y-5">
            {/* COST OF INACTION (DATA-DRIVEN URGENCY) */}
            <div className="bg-white border border-amber-300/80 border-l-4 border-l-[#C6A85A] rounded-sm p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700">
                <Timer className="w-3.5 h-3.5" />
                <span>Financial Delay Impact &mdash; 6-Month Execution Lag</span>
              </div>
              <h3 className="text-base font-bold text-[#0A0F1C] mt-1.5">
                Cost of Delaying Your {beds}-Bed Feasibility &amp; Loan File
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Unstructured DPR planning pushes bank sanction and ground-breaking
                back by 6+ months, deferring stabilized revenue while construction
                and MEP material rates compound.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                <div className="p-3.5 rounded-sm bg-[#F4F6F9] border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-500">
                      Deferred Revenue (6 Mos)
                    </span>
                    <span className="block text-[11px] text-slate-600 mt-0.5">
                      Opportunity cost at ~68% occ.
                    </span>
                  </div>
                  <span className="font-mono text-base font-bold text-rose-700">
                    {formatCrores(baselineMetrics.sixMonthRevLoss)}
                  </span>
                </div>
                <div className="p-3.5 rounded-sm bg-[#F4F6F9] border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-500">
                      CapEx Escalation (8% p.a.)
                    </span>
                    <span className="block text-[11px] text-slate-600 mt-0.5">
                      Civil, MEP &amp; OEM price rise
                    </span>
                  </div>
                  <span className="font-mono text-base font-bold text-amber-700">
                    +{formatCrores(baselineMetrics.capexInflation)}
                  </span>
                </div>
              </div>
            </div>

            {/* INCLUDED MODULES */}
            <div className="bg-white border border-slate-200 rounded-sm p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A0F1C]">
                    Included Inside Your Pro Engineering Workspace
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Unlock all 5 interactive modules calibrated to your {beds}-bed{' '}
                    {speciality.toLowerCase()} profile.
                  </p>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#0A0F1C] text-[#C6A85A] font-mono text-[9px] uppercase tracking-widest shrink-0">
                  Instant Access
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

              <p className="text-[10px] text-slate-500 mt-4 leading-relaxed">
                *Preliminary estimates apply standard intake baselines. Exact bankable DPR values depend on land cost, structural FSI, specialty mix, equipment OEM selection, and regional tariffs.
              </p>
            </div>
          </div>

          {/* RIGHT: LEAD CAPTURE & INSTANT UNLOCK FORM */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-slate-200 border-t-4 border-t-[#00A8A8] rounded-sm shadow-md p-6 sm:p-8">
              <div className="flex items-center gap-3.5 mb-6">
                <div className="w-11 h-11 rounded-sm bg-[#0A0F1C] text-[#C6A85A] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0A0F1C] tracking-tight leading-snug">
                    Unlock Full Pro Workspace
                  </h3>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#008080] font-semibold mt-0.5">
                    DSCR, NABH 6.0 Audit &amp; Loan Engine
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="lead-name"
                    className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Promoter / Director Name{' '}
                    <span className="text-[#008080]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="lead-name"
                      type="text"
                      required
                      placeholder="Dr. Rajesh Patel"
                      className="w-full bg-[#F4F6F9] border border-slate-300 rounded-sm pl-10 pr-4 py-3 text-sm text-[#0A0F1C] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#00A8A8] focus:ring-1 focus:ring-[#00A8A8] transition-colors"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>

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
                    WhatsApp Number <span className="text-[#008080]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="lead-phone"
                      type="tel"
                      required
                      placeholder="+91 98XXX XXXXX"
                      className="w-full bg-[#F4F6F9] border border-slate-300 rounded-sm pl-10 pr-4 py-3 text-sm text-[#0A0F1C] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#00A8A8] focus:ring-1 focus:ring-[#00A8A8] transition-colors"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-sm">
                    {errorMsg}
                  </p>
                )}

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
                      <span>Opening Pro Workspace...</span>
                    </>
                  ) : (
                    <>
                      <span>Unlock Interactive Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00A8A8]" />
                  Encrypted Submission
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C6A85A]" />
                  NDA-First Confidentiality
                </span>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 text-center">
                <a
                  href={`${CORPORATE_URL}/contact?intent=red-team-audit`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-slate-600 hover:text-[#008080] transition-colors"
                >
                  <span>Need a custom turnkey DPR? Book Engineering Desk</span>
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