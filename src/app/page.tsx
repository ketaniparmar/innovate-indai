'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import AppHeader from '@/components/AppHeader';
import FeasibilityWizard from '@/modules/FeasibilityWizard';
import { ShieldCheck, Layers, Building2, CheckCircle2 } from 'lucide-react';

const CORPORATE_URL = 'https://www.hospitalprojectconsultancy.com';

const BENCHMARKS = [
  {
    icon: ShieldCheck,
    title: 'NABH 6th Edition Spatial Norms',
    desc: 'Built-up area per bed, ICU/OT zoning ratios, and clinical adjacency checks.',
  },
  {
    icon: Layers,
    title: 'Bankable CapEx & DSCR Modeling',
    desc: 'Civil, MEP, MGPS, and biomedical equipment budgeting calibrated by city tier.',
  },
  {
    icon: Building2,
    title: 'Greenfield & Brownfield Ready',
    desc: 'Structured outputs ready for promoters, bank underwriters, and turnkey execution.',
  },
];

export default function LandingPage() {
  const router = useRouter();

  const handleWizardComplete = () => {
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#0A0F1C] flex flex-col selection:bg-[#00A8A8] selection:text-white">
      <AppHeader />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-white border border-slate-200 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#006666] shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00A8A8]" />
              <span>THINK. PLAN. ENGINEER. BUILD.</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#0A0F1C] tracking-tight leading-[1.15]">
              Engineer Your Hospital Project with{' '}
              <span className="text-[#008080]">Mathematical Certainty.</span>
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-xl">
              Configure your bed capacity, city tier, and clinical scope to generate
              institutional-grade CapEx estimates, DSCR stress tests, and NABH
              compliance benchmarks in under two minutes.
            </p>

            <div className="pt-2 space-y-3">
              {BENCHMARKS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 p-3.5 rounded-sm bg-white border border-slate-200/90"
                  >
                    <div className="w-8 h-8 rounded-sm bg-[#0A0F1C] text-[#00A8A8] flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-wider text-[#0A0F1C]">
                        {item.title}
                      </h2>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#00A8A8]" />
                10 to 500+ Bed Projects
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A85A]" />
                18+ Years Consultancy Data
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-lg">
              <FeasibilityWizard onComplete={handleWizardComplete} />
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full border-t border-slate-200 bg-white py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            &copy; {new Date().getFullYear()} INNOVATE INDIA &mdash; Healthcare Infrastructure &amp; Hospital Project Consultancy
          </span>
          <a
            href={`${CORPORATE_URL}/contact`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] uppercase tracking-wider text-[#0A0F1C] hover:text-[#00A8A8] transition-colors"
          >
            Need a Turnkey Bankable DPR? Contact Engineering Desk &rarr;
          </a>
        </div>
      </footer>
    </div>
  );
}