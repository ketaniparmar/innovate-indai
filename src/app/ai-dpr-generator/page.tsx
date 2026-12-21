'use client';

import React from 'react';
import Link from 'next/link';
import AppHeader from '@/components/AppHeader';
import { useHospitalStore, computeDerivedSnapshot } from '@/lib/store';
import {
  FileText,
  CheckCircle2,
  ArrowRight,
  ArrowUpRight,
  AlertTriangle,
  Layers,
  ShieldCheck,
  Briefcase,
} from 'lucide-react';

const CORPORATE_URL = 'https://www.hospitalprojectconsultancy.com';

const PRELIMINARY_ITEMS = [
  'Hospital type, mode (greenfield/brownfield) & proposed bed capacity',
  'City tier & preliminary catchment/market feasibility overview',
  'Initial department & built-up area norms (unverified baseline)',
  'Indicative CapEx range, equipment categories & break-even window',
  'Basic statutory approval roadmap & major project risk flags',
];

const DETAILED_ITEMS = [
  'Executive summary, catchment study & specialty bed mix',
  'Department-wise area statement, adjacency & clinical workflows',
  'MEP, HVAC, MGPS, fire-safety & biomedical equipment schedules',
  'Editable BOQ workbook, CapEx/pre-op contingencies & 5–10 yr model',
  'Funding scenarios, compliance matrix, risk register & Gantt plan',
];

const formatCrores = (val: number | string | null | undefined) =>
  `₹${(Number(val ?? 0) / 10000000).toFixed(2)} Cr`;

export default function AiDprGeneratorPage() {
  const { profile, dprTier, setDprTier, staleFlags } = useHospitalStore();
  const snap = computeDerivedSnapshot(profile);
  const hasStale = staleFlags?.boq || staleFlags?.compliance || staleFlags?.funding;

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#0A0F1C] flex flex-col">
      <AppHeader
        projectBadge={
          <div className="flex items-center gap-2 px-3 py-1 rounded-sm bg-slate-900 border border-slate-800 font-mono text-[10px] uppercase tracking-wider text-slate-300">
            <span className="text-[#00A8A8] font-bold">{snap.beds} Beds</span>
            <span className="text-slate-600">&bull;</span>
            <span>{profile.speciality}</span>
            <span className="text-slate-600">&bull;</span>
            <span className="text-[#C6A85A]">{profile.cityTier.split(' ')[0]} {profile.cityTier.split(' ')[1]}</span>
          </div>
        }
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {/* SHARED PROFILE BANNER */}
        <section className="bg-[#0A0F1C] text-white border border-slate-800 rounded-sm p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#00A8A8]">
              <FileText className="w-3.5 h-3.5" />
              <span>Unified Project Profile &bull; DPR Scope Comparison</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight mt-2">
              Preliminary Feasibility DPR vs. Professional Detailed DPR
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-2 max-w-2xl leading-relaxed">
              Synced from your shared profile:{' '}
              <strong className="text-white">{profile.projectName}</strong> ({profile.projectMode}) &bull;{' '}
              <strong className="text-[#C6A85A]">{formatCrores(snap.totalCapex)}</strong> indicative CapEx &bull;{' '}
              <strong className="text-white">{snap.builtUpAreaSqFt.toLocaleString('en-IN')} sq.ft</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/"
              className="px-4 py-2.5 rounded-sm bg-slate-900 border border-slate-700 text-white font-mono text-[11px] uppercase tracking-wider hover:border-[#00A8A8] transition-colors"
            >
              Edit Shared Profile
            </Link>
            <Link
              href="/dashboard"
              className="px-4 py-2.5 rounded-sm bg-[#00A8A8] text-[#0A0F1C] font-mono font-bold text-[11px] uppercase tracking-wider hover:bg-[#00c2c2] transition-colors"
            >
              Open Workspace
            </Link>
          </div>
        </section>

        {hasStale && (
          <div className="bg-amber-50 border border-amber-300 rounded-sm px-4 py-3 flex items-center gap-2.5 text-xs text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              Profile parameters changed after your last review. BOQ, compliance, and funding figures are flagged for reconciliation inside{' '}
              <Link href="/dashboard" className="underline font-semibold">
                /dashboard
              </Link>
              .
            </span>
          </div>
        )}

        {/* TWO-TIER COMPARISON */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* FREE: PRELIMINARY FEASIBILITY DPR */}
          <div
            className={`bg-white rounded-sm border p-6 sm:p-8 flex flex-col justify-between shadow-sm ${
              dprTier === 'preliminary'
                ? 'border-[#00A8A8] ring-1 ring-[#00A8A8]'
                : 'border-slate-200'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#008080]">
                  Lead Generator &bull; ₹0
                </span>
                <span className="px-2.5 py-0.5 rounded-sm bg-[#F4F6F9] border border-slate-200 font-mono text-[10px] uppercase text-slate-600">
                  Illustrative Baseline
                </span>
              </div>
              <h2 className="text-2xl font-bold text-[#0A0F1C] mt-2">
                Preliminary Feasibility DPR
              </h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Demonstrates viability, indicative budget bands, and early risk flags for doctors, trusts, and first-time promoters.
              </p>

              <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                {PRELIMINARY_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#00A8A8] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 space-y-3">
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Your preliminary report is ready. Unlock the complete professional DPR for detailed planning, engineering, and financial analysis.
              </p>
              <button
                type="button"
                onClick={() => setDprTier('preliminary')}
                className="w-full py-3 px-4 rounded-sm bg-[#0A0F1C] text-white font-mono text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Select Preliminary Scope</span>
                <ArrowRight className="w-4 h-4 text-[#00A8A8]" />
              </button>
            </div>
          </div>

          {/* PAID: PROFESSIONAL DETAILED DPR */}
          <div
            className={`bg-white rounded-sm border-t-4 border-t-[#C6A85A] border p-6 sm:p-8 flex flex-col justify-between shadow-sm ${
              dprTier === 'detailed'
                ? 'border-[#C6A85A] ring-1 ring-[#C6A85A]'
                : 'border-slate-200'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#9a7b2c]">
                  Revenue Deliverable &bull; Bank &amp; Investor Grade
                </span>
                <span className="px-2.5 py-0.5 rounded-sm bg-[#0A0F1C] text-[#C6A85A] font-mono text-[10px] uppercase">
                  Editable Suite
                </span>
              </div>
              <h2 className="text-2xl font-bold text-[#0A0F1C] mt-2">
                Professional Detailed DPR
              </h2>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Structured for promoters, lenders, and boards: PDF, editable Word report, Excel financial model, and BOQ workbook.
              </p>

              <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                {DETAILED_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Layers className="w-4 h-4 text-[#C6A85A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 space-y-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDprTier('detailed')}
                  className="flex-1 py-3 px-4 rounded-sm bg-[#C6A85A] text-[#0A0F1C] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#d8be73] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Select Detailed DPR</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={`${CORPORATE_URL}/contact?intent=consultant-dpr`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 px-4 rounded-sm border border-slate-300 text-[#0A0F1C] font-mono text-xs font-bold uppercase tracking-wider hover:border-[#0A0F1C] transition-colors inline-flex items-center gap-1.5"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Consultancy</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* GOVERNANCE DISCLAIMER */}
        <section className="bg-white border border-slate-200 rounded-sm p-5 flex items-start gap-3 text-xs text-slate-600">
          <ShieldCheck className="w-4 h-4 text-[#008080] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Validation Boundary:</strong> Preliminary Feasibility DPR outputs use benchmarked assumptions and do not constitute final architectural drawings, statutory approvals, or NABH/fire-safety certification. Site surveys, OEM quotations, and consultant sign-off are required prior to execution.
          </p>
        </section>
      </main>
    </div>
  );
}