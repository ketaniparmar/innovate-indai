'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  Swords,
  ClipboardList,
  ShieldCheck,
  Download,
  Building2,
  Loader2,
  CheckCircle2,
  ArrowUpRight,
  Layers,
} from 'lucide-react';

// Core module imports
import MissionControl from './MissionControl';
import FinancialWarRoom from './FinancialWarRoom';
import AIConsultant from './AIConsultant';
import SmartBOQ from './SmartBOQ';

// PDF & Engine imports
import { PDFDownloadLink } from '@react-pdf/renderer';
import { DPRReport } from '@/components/DPRReport';
import { runWarSimulation } from '@/engine/warSimulatorEngine';

const CORPORATE_URL = 'https://www.hospitalprojectconsultancy.com';

const NAV_ITEMS = [
  { id: 'mission_control', label: 'Dashboard', shortLabel: 'Overview', icon: LayoutDashboard },
  { id: 'simulator', label: 'War Room', shortLabel: 'War Room', icon: Swords },
  { id: 'boq', label: 'Smart BOQ', shortLabel: 'BOQ', icon: ClipboardList },
  { id: 'compliance', label: 'NABH Audit', shortLabel: 'NABH', icon: ShieldCheck },
];

const formatCrores = (value) => {
  const num = Number(value);
  if (!num || Number.isNaN(num)) return '—';
  const crores = num / 10000000;
  return `₹${crores.toFixed(crores >= 10 ? 1 : 2)} Cr`;
};

export default function ProWorkspace({ project }) {
  const [activeTab, setActiveTab] = useState('simulator');
  const [isClient, setIsClient] = useState(false);

  // Hydration guard: only mount @react-pdf/renderer in the browser
  useEffect(() => {
    setIsClient(true);
  }, []);

  const beds = Number(project?.inputs?.beds) || 60;
  const speciality = project?.inputs?.speciality || 'Multispeciality';
  const cityTier = project?.inputs?.cityTier || 'Tier 2';
  const totalCapex = Number(project?.financial?.totalCapex) || beds * 5500000;
  const builtUpArea =
    Number(project?.feasibility?.totalBuiltUpArea) || beds * 650;

  // Background simulation math for the downloadable DPR PDF
  const pdfMath = useMemo(() => {
    const simBeds = Number(project?.inputs?.beds) || 60;
    const capex = Number(project?.financial?.totalCapex) || simBeds * 5500000;

    return runWarSimulation({
      beds: simBeds,
      totalCapex: capex,
      compliance: 'nabh_6',
    });
  }, [project]);

  const nabhBenchmarks = useMemo(() => {
    const icuBeds = Math.max(4, Math.round(beds * 0.2));
    const modularOts = Math.max(1, Math.ceil(beds / 35));
    return [
      {
        code: 'FMS-01',
        title: 'Gross Built-Up Allocation',
        target: `${builtUpArea.toLocaleString('en-IN')} sq.ft`,
        note: 'Benchmarked at 650 sq.ft/bed baseline across clinical, support & circulation zones.',
      },
      {
        code: 'COP-04',
        title: 'Critical Care (ICU / HDU) Ratio',
        target: `${icuBeds} Critical Beds`,
        note: 'Recommended ~20% acute bed allocation with 120–150 sq.ft clear area per ICU bed.',
      },
      {
        code: 'HIC-02',
        title: 'Modular Operation Theater Suite',
        target: `${modularOts} Modular OT${modularOts > 1 ? 's' : ''}`,
        note: 'ISO Class 5/6 laminar airflow zoning, HEPA filtration & sterile/dirty corridor separation.',
      },
      {
        code: 'MGPS-06',
        title: 'Medical Gas Pipeline & Redundancy',
        target: 'HTM 02-01 / NFPA 99',
        note: 'Dual manifold O2, Vacuum, Medical Air, AGSS & zone valve isolation per clinical floor.',
      },
    ];
  }, [beds, builtUpArea]);

  return (
    <div className="flex flex-col md:flex-row w-full min-h-[760px] bg-white text-[#0A0F1C] overflow-hidden">
      {/* 1. DESKTOP ENGINEERING SIDEBAR */}
      <aside className="hidden md:flex md:w-20 lg:w-64 bg-[#0A0F1C] text-white border-r border-slate-800 flex-col shrink-0">
        <div className="px-5 py-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-slate-900 border border-[#C6A85A]/40 text-[#C6A85A] flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="hidden lg:block min-w-0">
            <h2 className="font-bold tracking-[0.16em] text-xs uppercase text-white leading-none">
              Innovate OS
            </h2>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#00A8A8] mt-1.5 leading-none">
              Pro Workspace
            </p>
          </div>
        </div>

        <nav
          aria-label="Workspace Modules"
          className="flex-1 py-5 flex flex-col gap-1.5 px-3"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                title={item.label}
                className={`flex items-center justify-center lg:justify-start gap-3 px-3.5 py-3 rounded-sm transition-colors border text-left ${
                  isActive
                    ? 'bg-[#00A8A8]/15 text-[#00A8A8] border-[#00A8A8]/40 font-bold'
                    : 'text-slate-400 border-transparent hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="font-mono text-[11px] uppercase tracking-wider hidden lg:block truncate">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* SIDEBAR NODE METADATA */}
        <div className="hidden lg:block p-4 border-t border-slate-800 bg-slate-900/50">
          <div className="font-mono text-[9px] uppercase tracking-widest text-slate-500">
            Active Project Spec
          </div>
          <div className="font-mono text-xs font-bold text-white mt-1">
            {beds} Beds &bull; {cityTier}
          </div>
          <div className="font-mono text-[10px] text-[#C6A85A] mt-0.5">
            Est. CapEx: {formatCrores(totalCapex)}
          </div>
          <a
            href={`${CORPORATE_URL}/contact?intent=red-team-audit`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm border border-slate-700 text-[10px] font-mono uppercase tracking-wider text-slate-300 hover:border-[#C6A85A] hover:text-white transition-colors"
          >
            <span>Engineering Desk</span>
            <ArrowUpRight className="w-3 h-3 text-[#C6A85A]" />
          </a>
        </div>
      </aside>

      {/* 2. MAIN WORKSPACE COLUMN */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#F4F6F9]">
        {/* COMMAND HEADER */}
        <header className="bg-[#0A0F1C] text-white border-b border-slate-800 px-5 sm:px-8 py-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {beds} Beds
              </h1>
              <span className="px-2.5 py-1 rounded-sm bg-[#00A8A8]/15 text-[#00A8A8] border border-[#00A8A8]/35 font-mono text-[10px] font-semibold uppercase tracking-wider">
                {speciality}
              </span>
              <span className="px-2.5 py-1 rounded-sm bg-[#C6A85A]/15 text-[#C6A85A] border border-[#C6A85A]/35 font-mono text-[10px] font-semibold uppercase tracking-wider">
                NABH 6.0 Standard
              </span>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 mt-1.5">
              Live Analysis Node: {project?.id?.slice(0, 8) || 'DEV-NODE'} &bull;{' '}
              {builtUpArea.toLocaleString('en-IN')} sq.ft &bull;{' '}
              {formatCrores(totalCapex)}
            </p>
          </div>

          {/* PDF EXPORT CTA */}
          <div className="shrink-0">
            {isClient ? (
              <PDFDownloadLink
                document={
                  <DPRReport project={project} metrics={pdfMath?.metrics} />
                }
                fileName={`Innovate_DPR_${beds}Beds.pdf`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-[#C6A85A] text-[#0A0F1C] font-mono font-bold text-[11px] uppercase tracking-wider hover:bg-[#d8be73] transition-colors shadow-sm w-full sm:w-auto"
              >
                {({ loading }) =>
                  loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Compiling DPR PDF...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Export Bankable DPR</span>
                    </>
                  )
                }
              </PDFDownloadLink>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-slate-800 text-slate-400 font-mono font-bold text-[11px] uppercase tracking-wider cursor-not-allowed w-full sm:w-auto"
              >
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Initializing PDF Engine</span>
              </button>
            )}
          </div>
        </header>

        {/* MOBILE TAB BAR */}
        <div className="md:hidden bg-white border-b border-slate-200 px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-sm font-mono text-[10px] uppercase tracking-wider shrink-0 transition-colors border ${
                  isActive
                    ? 'bg-[#0A0F1C] text-[#00A8A8] border-[#0A0F1C] font-bold'
                    : 'bg-[#F4F6F9] text-slate-600 border-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* 3. DYNAMIC WORKSPACE VIEWPORT */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-[1400px] mx-auto">
            {activeTab === 'mission_control' && (
              <div className="bg-[#0F172A] text-white border border-slate-800 rounded-sm p-4 sm:p-6 shadow-sm">
                <MissionControl project={project} />
              </div>
            )}

            {activeTab === 'simulator' && (
              <div className="bg-[#0F172A] text-white border border-slate-800 rounded-sm p-4 sm:p-6 shadow-sm">
                <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
                  <div className="xl:col-span-3 min-w-0">
                    <FinancialWarRoom project={project} />
                  </div>
                  <div className="xl:col-span-1 xl:sticky xl:top-4 min-w-0">
                    <AIConsultant project={project} />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'boq' && (
              <div className="bg-[#0F172A] text-white border border-slate-800 rounded-sm p-4 sm:p-6 shadow-sm">
                <SmartBOQ project={project} />
              </div>
            )}

            {activeTab === 'compliance' && (
              <div className="space-y-5">
                <div className="bg-white border border-slate-200 rounded-sm p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-sm bg-[#0A0F1C] text-[#C6A85A] flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#008080]">
                          NABH 6th Edition Baseline Matrix
                        </span>
                        <h3 className="text-lg font-bold text-[#0A0F1C] tracking-tight mt-0.5">
                          Spatial &amp; Engineering Compliance Targets ({beds} Beds)
                        </h3>
                      </div>
                    </div>

                    <a
                      href={`${CORPORATE_URL}/contact?intent=nabh-audit`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-[#0A0F1C] text-white font-mono text-[11px] font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors shrink-0"
                    >
                      <span>Book Architectural Audit</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#00A8A8]" />
                    </a>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                    {nabhBenchmarks.map((item) => (
                      <div
                        key={item.code}
                        className="p-4 rounded-sm bg-[#F4F6F9] border border-slate-200 flex flex-col justify-between"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#008080]">
                            {item.code}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#0A0F1C] bg-white px-2.5 py-0.5 rounded-sm border border-slate-200">
                            <Layers className="w-3 h-3 text-[#C6A85A]" />
                            {item.target}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-[#0A0F1C] mt-2.5">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {item.note}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00A8A8]" />
                      Auto-scaled to {beds}-bed {speciality} configuration
                    </span>
                    <span>Full CAD zoning audit available via Engineering Desk</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}