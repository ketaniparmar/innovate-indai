'use client';

import React from 'react';
import Link from 'next/link';
import AppHeader from '@/components/AppHeader';
import {
  FileText,
  CheckCircle2,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calculator,
  ShieldCheck,
} from 'lucide-react';

const CORPORATE_URL = 'https://www.hospitalprojectconsultancy.com';

const DPR_SECTIONS = [
  {
    icon: Building2,
    title: 'Land, Built-Up Area & NABH Zoning',
    desc: 'Departmental sq. ft. allocation for OPD, IPD, ICU, Modular OTs, Diagnostics, and Utilities.',
  },
  {
    icon: Calculator,
    title: 'CapEx, OpEx & 5-Year DSCR Model',
    desc: 'Civil, MEP, MGPS, and biomedical equipment budgets with debt-service coverage ratios.',
  },
  {
    icon: ShieldCheck,
    title: 'Bankable Underwriting Summary',
    desc: 'Structured for nationalized banks, NBFC healthcare lenders, and institutional investors.',
  },
];

export default function AiDprGeneratorPage() {
  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#0A0F1C] flex flex-col">
      <AppHeader />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white border border-slate-200 rounded-sm shadow-sm p-6 sm:p-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#0A0F1C] text-[#00A8A8] font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
            <FileText className="w-3.5 h-3.5" />
            <span>AI DPR Engine &mdash; Bankable Feasibility Brief</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#0A0F1C] tracking-tight mt-4">
            Generate Your Hospital Detailed Project Report (DPR)
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
            Start with the 2-minute feasibility intake to lock your bed count, city tier,
            and clinical mix, then open your Project Dashboard to review financial projections
            and export your DPR brief.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">
            {DPR_SECTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-5 rounded-sm bg-[#F4F6F9] border border-slate-200"
                >
                  <div className="w-9 h-9 rounded-sm bg-[#0A0F1C] text-[#C6A85A] flex items-center justify-center mb-3">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#0A0F1C]">
                    {item.title}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[#0A0F1C] text-white text-xs font-mono font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors"
            >
              <span>Start Feasibility Intake</span>
              <ArrowRight className="w-4 h-4 text-[#00A8A8]" />
            </Link>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-white border border-slate-300 text-[#0A0F1C] text-xs font-mono font-bold uppercase tracking-wider hover:border-[#00A8A8] transition-colors"
            >
              <span>Open Active Dashboard</span>
            </Link>

            <a
              href={`${CORPORATE_URL}/contact?intent=bankable-dpr`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[#00A8A8] text-[#0A0F1C] text-xs font-mono font-bold uppercase tracking-wider hover:bg-[#00c2c2] transition-colors ml-auto"
            >
              <span>Commission Full Bankable DPR</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#00A8A8]" />
              NABH 6th Edition Aligned
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A85A]" />
              Turnkey CapEx &amp; MGPS Ready
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}