'use client';
import NabhReadinessCenter from './NabhReadinessCenter';
import FireStatutoryTracker from './FireStatutoryTracker';
import React, { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  Swords,
  ClipboardList,
  ShieldCheck,
  ShieldAlert,
  Building2,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  Layers,
  Landmark,
  Users,
  Clock,
  Briefcase,
  Wallet,
  FileWarning,
  Activity,
} from 'lucide-react';

// Core module imports
import MissionControl from './MissionControl';
import FinancialWarRoom from './FinancialWarRoom';
import AIConsultant from './AIConsultant';
import SmartBOQ from './SmartBOQ';

const CORPORATE_URL = 'https://www.hospitalprojectconsultancy.com';

const NAV_ITEMS = [
  { id: 'mission_control', label: 'Dashboard', shortLabel: 'Overview', icon: LayoutDashboard },
  { id: 'simulator', label: 'War Room', shortLabel: 'War Room', icon: Swords },
  { id: 'boq', label: 'Smart BOQ', shortLabel: 'BOQ', icon: ClipboardList },
  { id: 'compliance', label: 'NABH & Audit', shortLabel: 'Audit', icon: ShieldCheck },
  { id: 'funding', label: 'Loan Engine', shortLabel: 'Funding', icon: Landmark },
];

const LOAN_INSTRUMENTS = [
  { title: 'Project Finance Loan', desc: 'Greenfield construction & infra. 10–15 yr tenor, 18–36 month moratorium.' },
  { title: 'Medical Equipment Loan', desc: 'CT, MRI, Cath Lab, Modular OT & ICU. 5–7 yr tenor, equipment as collateral.' },
  { title: 'Term Loan (Brownfield)', desc: 'Bed expansion, additional ICU floors, MGPS & NABH upgrades.' },
  { title: 'Working Capital (CC/OD)', desc: 'Staff payroll, pharmacy inventory, consumables & TPA receivable bridge.' },
  { title: 'State Subsidy & Subvention', desc: 'Capital subsidy and interest subvention under applicable state healthcare policies.' },
  { title: 'Equipment Lease / OEM Finance', desc: 'Lower upfront margin via OEM-backed structured financing for high-capex modalities.' },
];

const DPR_14_SECTIONS = [
  '1. Executive Summary',
  '2. Promoter Profile & Governance',
  '3. Catchment & Market Demand',
  '4. Clinical Specialty Mix',
  '5. NABH 6.0 Space & Architecture',
  '6. Medical Equipment BOQ',
  '7. Manpower & FTE Plan',
  '8. Statutory & Regulatory Roadmap',
  '9. CapEx & Means of Finance',
  '10. Revenue, ARPOB & PMJAY Mix',
  '11. 10-Year Financial Model',
  '12. DSCR, IRR & Break-Even',
  '13. SWOT & Sensitivity Risks',
  '14. Subsidies & Tax Incentives',
];

const STATUTORY_LICENSES = [
  { name: 'Fire Department NOC', group: 'Mandatory Pre-Op', status: 'Required' },
  { name: 'Pollution Control (SPCB / GPCB)', group: 'Mandatory Pre-Op', status: 'Required' },
  { name: 'Clinical Establishment Registration', group: 'Mandatory Pre-Op', status: 'Required' },
  { name: 'Bio-Medical Waste (BMW) Auth.', group: 'Mandatory Pre-Op', status: 'Required' },
  { name: 'AERB (X-Ray / CT / Cath Lab)', group: 'Modality License', status: 'Conditional' },
  { name: 'PCPNDT (Ultrasound / Imaging)', group: 'Modality License', status: 'Conditional' },
  { name: 'Pharmacy Drug License (FDA)', group: 'Modality License', status: 'Required' },
  { name: 'Blood Storage / Blood Bank NOC', group: 'Modality License', status: 'Conditional' },
];

const formatCrores = (value) => {
  const num = Number(value);
  if (!num || Number.isNaN(num)) return '—';
  const crores = num / 10000000;
  return `₹${crores.toFixed(crores >= 10 ? 1 : 2)} Cr`;
};

export default function ProWorkspace({ project }) {
  const [activeTab, setActiveTab] = useState('simulator');

  const beds = Number(project?.inputs?.beds) || 100;
  const speciality = project?.inputs?.speciality || 'Multispeciality';
  const cityTier = project?.inputs?.cityTier || 'Tier 2';
  const totalCapex = Number(project?.financial?.totalCapex) || beds * 5500000;
  const defaultArea =
    Number(project?.feasibility?.totalBuiltUpArea) || beds * 950;

  // Interactive Stress-Test Controls shared by Audit & Loan Engine tabs
  const [stressArea, setStressArea] = useState(defaultArea);
  const [year1Occ, setYear1Occ] = useState(55);
  const [promoterEquityPct, setPromoterEquityPct] = useState(30);
  const [interestRate, setInterestRate] = useState(9.25);
  const [arpob, setArpob] = useState(beds <= 49 ? 10000 : beds <= 149 ? 15000 : 21000);

  // Live Financial, Bankability & Chief Systems Audit Engine
  const intelligence = useMemo(() => {
    const minNormSqFtPerBed =
      beds <= 49 ? 765 : beds <= 149 ? 935 : beds <= 300 ? 1190 : 1445;
    const sqFtPerBed = stressArea / Math.max(1, beds);
    const nabhSpacePass = sqFtPerBed >= minNormSqFtPerBed;
    const areaShortfall = nabhSpacePass
      ? 0
      : Math.ceil(beds * minNormSqFtPerBed - stressArea);

    const operatingRatio = beds <= 49 ? 0.72 : beds <= 149 ? 0.68 : 0.64;
    const annualRevenue = beds * (year1Occ / 100) * arpob * 365 * 1.3;
    const annualEbitda = annualRevenue * (1 - operatingRatio);

    const equityAmount = totalCapex * (promoterEquityPct / 100);
    const loanAmount = Math.max(0, totalCapex - equityAmount);

    // 10-year standard amortization EMI calculation
    const monthlyRate = interestRate / 100 / 12;
    const totalMonths = 120;
    const monthlyEmi =
      loanAmount > 0
        ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
          (Math.pow(1 + monthlyRate, totalMonths) - 1)
        : 0;
    const annualEmi = monthlyEmi * 12;

    const dscr = annualEmi > 0 ? annualEbitda / annualEmi : 9.99;
    const year1NetCashflow = annualEbitda - annualEmi;

    // 0-100 Bank Loan Approval Score (2026 Indian hospital lending norms)
    let loanScore = 20;
    if (promoterEquityPct >= 30) loanScore += 25;
    else if (promoterEquityPct >= 25) loanScore += 18;
    else loanScore += 6;

    if (dscr >= 1.4) loanScore += 35;
    else if (dscr >= 1.25) loanScore += 26;
    else if (dscr >= 1.05) loanScore += 12;

    if (year1NetCashflow > 0) loanScore += 12;
    if (nabhSpacePass) loanScore += 8;
    loanScore = Math.min(98, Math.max(15, Math.round(loanScore)));

    // 4-Pillar Chief Systems Auditor Scores
    const feasibilityScore = Math.max(
      40,
      Math.min(96, Math.round(100 - Math.abs(55 - year1Occ) * 0.9))
    );
    const planningScore = nabhSpacePass ? 94 : Math.max(48, Math.round((sqFtPerBed / minNormSqFtPerBed) * 90));
    const financialScore = dscr >= 1.35 ? 93 : dscr >= 1.25 ? 82 : dscr >= 1.0 ? 64 : 42;
    const nabhScore = nabhSpacePass ? 92 : 58;
    const overallAuditScore = Math.round(
      (feasibilityScore + planningScore + financialScore + nabhScore) / 4
    );

    const risks = [];
    if (year1Occ > 70) {
      risks.push({
        severity: 'High',
        title: 'Aggressive Year 1 Occupancy Assumption',
        note: `Modeling ${year1Occ}% Year 1 occupancy exceeds typical greenfield ramp-up (40%–60%) and triggers credit-committee pushback.`,
      });
    }
    if (!nabhSpacePass) {
      risks.push({
        severity: 'High',
        title: 'NABH 6th Edition Built-Up Space Deficit',
        note: `Current layout provides ${Math.round(sqFtPerBed)} sq.ft/bed against ~${minNormSqFtPerBed} sq.ft/bed benchmark. Add ~${areaShortfall.toLocaleString('en-IN')} sq.ft or phase beds.`,
      });
    }
    if (dscr < 1.25) {
      risks.push({
        severity: 'High',
        title: 'DSCR Below Bank Minimum (1.25x)',
        note: `Year 1 DSCR is ${dscr.toFixed(2)}x. Raise promoter equity, optimize CapEx, or structure an 18–24 month moratorium.`,
      });
    }
    if (promoterEquityPct < 25) {
      risks.push({
        severity: 'Medium',
        title: 'Promoter Equity Below 25% Norm',
        note: 'Healthcare lenders typically require 25%–35% promoter skin-in-the-game for greenfield project finance.',
      });
    }
    if (year1NetCashflow < 0) {
      risks.push({
        severity: 'High',
        title: 'Year 1 Post-EMI Cash Deficit',
        note: `Projected Year 1 shortfall of ${formatCrores(Math.abs(year1NetCashflow))}. Working capital buffer or longer moratorium is required.`,
      });
    }
    if (risks.length === 0) {
      risks.push({
        severity: 'Low',
        title: 'Structurally Bankable Profile',
        note: 'Spatial norms, promoter equity, and debt-service coverage align with lender underwriting thresholds.',
      });
    }

    const icuBeds = Math.max(4, Math.round(beds * 0.2));
    const modularOts = Math.max(1, Math.ceil(beds / 35));
    const nursingFte = Math.ceil(beds * 1.5);
    const doctorsFte = Math.ceil(beds * 0.2);
    const paramedicalFte = Math.ceil(beds * 0.5);
    const adminFte = Math.ceil(beds * 0.8);

    const syndicationRoute =
      loanAmount >= 500000000
        ? 'Multi-Bank Lead Consortium (₹50 Cr+)'
        : 'Single-Bank Institutional Placement (≤₹40 Cr)';

    return {
      minNormSqFtPerBed,
      sqFtPerBed,
      nabhSpacePass,
      areaShortfall,
      annualRevenue,
      annualEbitda,
      equityAmount,
      loanAmount,
      annualEmi,
      dscr,
      year1NetCashflow,
      loanScore,
      feasibilityScore,
      planningScore,
      financialScore,
      nabhScore,
      overallAuditScore,
      risks,
      icuBeds,
      modularOts,
      nursingFte,
      doctorsFte,
      paramedicalFte,
      adminFte,
      totalFte: nursingFte + doctorsFte + paramedicalFte + adminFte,
      syndicationRoute,
    };
  }, [beds, totalCapex, stressArea, year1Occ, promoterEquityPct, interestRate, arpob]);

  return (
    <div className="flex flex-col md:flex-row w-full min-h-[780px] bg-white text-[#0A0F1C] overflow-hidden">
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
        {/* COMMAND HEADER (TELEMETRY READOUTS — NO EXPORT BUTTON) */}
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
              Node: {project?.id?.slice(0, 8) || 'DEV-NODE'} &bull; {cityTier} &bull;{' '}
              Est. Staff: {intelligence.totalFte} FTE
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="px-3.5 py-2 rounded-sm bg-slate-900 border border-slate-800">
              <span className="block font-mono text-[9px] uppercase tracking-widest text-slate-400">
                Est. CapEx
              </span>
              <span className="block font-mono text-sm font-bold text-[#C6A85A] mt-0.5">
                {formatCrores(totalCapex)}
              </span>
            </div>
            <div className="px-3.5 py-2 rounded-sm bg-slate-900 border border-slate-800">
              <span className="block font-mono text-[9px] uppercase tracking-widest text-slate-400">
                Audit Score
              </span>
              <span
                className={`block font-mono text-sm font-bold mt-0.5 ${
                  intelligence.overallAuditScore >= 75
                    ? 'text-emerald-400'
                    : 'text-amber-400'
                }`}
              >
                {intelligence.overallAuditScore}/100
              </span>
            </div>
            <div className="px-3.5 py-2 rounded-sm bg-slate-900 border border-slate-800">
              <span className="block font-mono text-[9px] uppercase tracking-widest text-slate-400">
                Bank Score
              </span>
              <span
                className={`block font-mono text-sm font-bold mt-0.5 ${
                  intelligence.loanScore >= 70
                    ? 'text-[#00A8A8]'
                    : 'text-amber-400'
                }`}
              >
                {intelligence.loanScore}/100
              </span>
            </div>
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

            {/* TAB 4: CHIEF SYSTEMS AUDITOR & NABH 6TH EDITION MATRIX */}
            {activeTab === 'compliance' && (
              <div className="space-y-6">
                {/* CHIEF SYSTEMS AUDITOR SCORE BANNER */}
                <div className="bg-[#0A0F1C] text-white border border-slate-800 rounded-sm p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-16 h-16 rounded-sm border flex flex-col items-center justify-center shrink-0 ${
                        intelligence.overallAuditScore >= 75
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                          : 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                      }`}
                    >
                      <span className="font-mono text-2xl font-bold leading-none">
                        {intelligence.overallAuditScore}
                      </span>
                      <span className="font-mono text-[9px] uppercase tracking-widest mt-1 opacity-80">
                        / 100
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C6A85A]">
                        Chief Systems Auditor &bull; NABH 6th Edition
                      </span>
                      <h3 className="text-lg sm:text-xl font-bold tracking-tight mt-1">
                        End-to-End Feasibility, Spatial &amp; Compliance Audit
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                        Adjust built-up area below to verify NABH 6th Edition area norms
                        (effective Jan 2025) and inspect automated clinical, financial, and
                        statutory risk flags before commissioning final CAD drawings.
                      </p>
                    </div>
                  </div>

                  <a
                    href={`${CORPORATE_URL}/contact?intent=nabh-audit`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-[#00A8A8] text-[#0A0F1C] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#00c2c2] transition-colors shrink-0"
                  >
                    <span>Book Red-Team Audit</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>

                {/* 4-PILLAR SCORECARD */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Feasibility Realism', score: intelligence.feasibilityScore },
                    { label: 'Spatial & Zoning', score: intelligence.planningScore },
                    { label: 'Financial Strength', score: intelligence.financialScore },
                    { label: 'NABH 6.0 Readiness', score: intelligence.nabhScore },
                  ].map((pillar) => (
                    <div
                      key={pillar.label}
                      className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm"
                    >
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        {pillar.label}
                      </span>
                      <div className="mt-2 flex items-baseline justify-between">
                        <span
                          className={`font-mono text-2xl font-bold ${
                            pillar.score >= 80
                              ? 'text-emerald-700'
                              : pillar.score >= 60
                                ? 'text-amber-600'
                                : 'text-rose-700'
                          }`}
                        >
                          {pillar.score}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-sm overflow-hidden mt-3">
                        <div
                          className={`h-full ${
                            pillar.score >= 80
                              ? 'bg-emerald-600'
                              : pillar.score >= 60
                                ? 'bg-amber-500'
                                : 'bg-rose-600'
                          }`}
                          style={{ width: `${pillar.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* INTERACTIVE BUILT-UP AREA COMPLIANCE CHECKER */}
                <div className="bg-white border border-slate-200 rounded-sm p-5 sm:p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#0A0F1C]">
                        Built-Up Area Stress Check ({beds} Beds)
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Current allocation:{' '}
                        <strong className="font-mono text-[#0A0F1C]">
                          {Math.round(intelligence.sqFtPerBed)} sq.ft/bed
                        </strong>{' '}
                        &bull; Recommended minimum:{' '}
                        <strong className="font-mono text-[#008080]">
                          {intelligence.minNormSqFtPerBed} sq.ft/bed
                        </strong>
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-sm font-mono text-[10px] font-bold uppercase tracking-wider ${
                        intelligence.nabhSpacePass
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {intelligence.nabhSpacePass ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Space Compliant
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3.5 h-3.5" />
                          Deficit: {intelligence.areaShortfall.toLocaleString('en-IN')} sq.ft
                        </>
                      )}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={Math.max(15000, beds * 450)}
                    max={Math.max(120000, beds * 1800)}
                    step={2500}
                    value={stressArea}
                    onChange={(e) => setStressArea(Number(e.target.value))}
                    aria-label="Built-up area sq.ft"
                    className="w-full h-2 bg-slate-200 rounded-sm appearance-none cursor-pointer accent-[#00A8A8]"
                  />
                  <div className="flex justify-between font-mono text-[10px] text-slate-500 mt-2">
                    <span>Compact</span>
                    <span className="font-bold text-[#0A0F1C]">
                      {stressArea.toLocaleString('en-IN')} sq.ft Total Built-Up
                    </span>
                    <span>Tertiary / Teaching</span>
                  </div>
                </div>

                {/* RISK IDENTIFICATION MATRIX */}
                <div className="bg-white border border-slate-200 rounded-sm overflow-hidden shadow-sm">
                  <div className="px-5 py-4 bg-[#0A0F1C] text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-[#C6A85A]" />
                      <h4 className="font-mono text-xs font-bold uppercase tracking-wider">
                        Risk Identification Matrix
                      </h4>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      {intelligence.risks.length} Flag{intelligence.risks.length > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#F4F6F9] border-b border-slate-200 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                          <th className="py-3 px-4">Severity</th>
                          <th className="py-3 px-4">Identified Risk</th>
                          <th className="py-3 px-4">Auditor Guidance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {intelligence.risks.map((risk, idx) => (
                          <tr key={idx}>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-sm font-mono text-[10px] font-bold uppercase tracking-wider ${
                                  risk.severity === 'High'
                                    ? 'bg-rose-100 text-rose-800'
                                    : risk.severity === 'Medium'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {risk.severity}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-bold text-[#0A0F1C]">
                              {risk.title}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600 leading-relaxed">
                              {risk.note}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* NABH 6TH EDITION INFRASTRUCTURE & STAFFING SPECS */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="bg-white border border-slate-200 rounded-sm p-5 sm:p-6 shadow-sm">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0A0F1C] flex items-center gap-2 mb-4">
                      <Layers className="w-4 h-4 text-[#00A8A8]" />
                      Core NABH 6th Edition Engineering Specs
                    </h4>
                    <div className="space-y-2.5 text-xs">
                      {[
                        {
                          title: 'Stretcher Lifts & Vertical Flow',
                          spec: 'Min. 1.5m × 2.0m (15-passenger) dedicated patient + service lift separation.',
                        },
                        {
                          title: 'Clinical Corridors & Fire Ramps',
                          spec: 'Min. 2.4m (8 ft) clinical corridors; 1:12 gradient ramp & 2m fire stairs.',
                        },
                        {
                          title: 'Modular OTs, ICU & Isolation HVAC',
                          spec: `${intelligence.modularOts} Modular OT(s) with 0.3μm HEPA + positive pressure; negative-pressure isolation room.`,
                        },
                        {
                          title: 'MGPS & Digital Health (ABDM/EMR)',
                          spec: 'HTM 02-01 / NFPA 99 manifold redundancy + ABDM-ready EMR & antimicrobial stewardship logs.',
                        },
                      ].map((row) => (
                        <div
                          key={row.title}
                          className="p-3.5 rounded-sm bg-[#F4F6F9] border border-slate-200"
                        >
                          <div className="font-bold text-[#0A0F1C]">{row.title}</div>
                          <div className="text-slate-600 mt-0.5 leading-relaxed">
                            {row.spec}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-sm p-5 sm:p-6 shadow-sm flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#0A0F1C] flex items-center gap-2 mb-4">
                        <Users className="w-4 h-4 text-[#C6A85A]" />
                        Compulsory Roles &amp; Statutory License Matrix
                      </h4>

                      <div className="grid grid-cols-2 gap-2.5 mb-4">
                        <div className="p-3 rounded-sm bg-[#F4F6F9] border border-slate-200">
                          <span className="block font-mono text-[9px] uppercase text-slate-500">
                            Nursing Corps (1:1 ICU)
                          </span>
                          <span className="block font-mono text-base font-bold text-[#0A0F1C] mt-0.5">
                            {intelligence.nursingFte} FTE
                          </span>
                        </div>
                        <div className="p-3 rounded-sm bg-[#F4F6F9] border border-slate-200">
                          <span className="block font-mono text-[9px] uppercase text-slate-500">
                            Doctors &amp; Specialists
                          </span>
                          <span className="block font-mono text-base font-bold text-[#0A0F1C] mt-0.5">
                            {intelligence.doctorsFte} FTE
                          </span>
                        </div>
                        <div className="p-3 rounded-sm bg-[#F4F6F9] border border-slate-200">
                          <span className="block font-mono text-[9px] uppercase text-slate-500">
                            Paramedical &amp; Techs
                          </span>
                          <span className="block font-mono text-base font-bold text-[#0A0F1C] mt-0.5">
                            {intelligence.paramedicalFte} FTE
                          </span>
                        </div>
                        <div className="p-3 rounded-sm bg-[#F4F6F9] border border-slate-200">
                          <span className="block font-mono text-[9px] uppercase text-slate-500">
                            QMR / ICO / FMS / Admin
                          </span>
                          <span className="block font-mono text-base font-bold text-[#0A0F1C] mt-0.5">
                            {intelligence.adminFte} FTE
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {STATUTORY_LICENSES.map((lic) => (
                          <div
                            key={lic.name}
                            className="px-3 py-2 rounded-sm bg-[#F4F6F9] border border-slate-200 flex items-center justify-between gap-2 text-[11px]"
                          >
                            <span className="font-semibold text-[#0A0F1C] truncate">
                              {lic.name}
                            </span>
                            <span
                              className={`font-mono text-[9px] uppercase font-bold shrink-0 ${
                                lic.status === 'Required'
                                  ? 'text-[#008080]'
                                  : 'text-amber-700'
                              }`}
                            >
                              {lic.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: BANK LOAN APPROVAL & FUNDING ENGINE */}
            {activeTab === 'funding' && (
              <div className="space-y-6">
                {/* YEAR 1 SURVIVAL ALERT */}
                <div
                  className={`p-5 sm:p-6 rounded-sm border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm ${
                    intelligence.year1NetCashflow >= 0
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-rose-50 border-rose-200 text-rose-950'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    {intelligence.year1NetCashflow >= 0 ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <FileWarning className="w-6 h-6 text-rose-700 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wider">
                        {intelligence.year1NetCashflow >= 0
                          ? 'Year 1 Debt-Service Viable — Positive Cash Surplus'
                          : 'Survival Warning — Year 1 EMI Exceeds Operating EBITDA'}
                      </h3>
                      <p className="text-xs mt-1 leading-relaxed opacity-90">
                        {intelligence.year1NetCashflow >= 0
                          ? `Projected Year 1 EBITDA (${formatCrores(intelligence.annualEbitda)}) covers estimated annual EMI (${formatCrores(intelligence.annualEmi)}) with a surplus of ${formatCrores(intelligence.year1NetCashflow)} and ${intelligence.dscr.toFixed(2)}x DSCR.`
                          : `Year 1 EBITDA (${formatCrores(intelligence.annualEbitda)}) falls short of annual EMI (${formatCrores(intelligence.annualEmi)}) by ${formatCrores(Math.abs(intelligence.year1NetCashflow))}. Increase promoter equity, negotiate an 18–24 month moratorium, or phase beds.`}
                      </p>
                    </div>
                  </div>

                  <div className="text-left md:text-right shrink-0">
                    <span className="block font-mono text-[10px] uppercase tracking-widest opacity-70">
                      Approval Probability
                    </span>
                    <span className="font-mono text-3xl font-bold">
                      {intelligence.loanScore}%
                    </span>
                  </div>
                </div>

                {/* INTERACTIVE STRESS-TEST CONTROLS + CAPITAL STACK */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 bg-white border border-slate-200 rounded-sm p-5 sm:p-6 shadow-sm space-y-5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0A0F1C] flex items-center gap-2">
                      <Activity className="w-4 h-4 text-[#00A8A8]" />
                      Underwriting Stress Controls
                    </h4>

                    <div>
                      <div className="flex justify-between font-mono text-[11px] mb-1.5">
                        <span className="text-slate-600 uppercase">Promoter Equity</span>
                        <span className="font-bold text-[#0A0F1C]">{promoterEquityPct}%</span>
                      </div>
                      <input
                        type="range"
                        min="15"
                        max="60"
                        step="5"
                        value={promoterEquityPct}
                        onChange={(e) => setPromoterEquityPct(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-sm appearance-none cursor-pointer accent-[#00A8A8]"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between font-mono text-[11px] mb-1.5">
                        <span className="text-slate-600 uppercase">Year 1 Occupancy</span>
                        <span className="font-bold text-[#0A0F1C]">{year1Occ}%</span>
                      </div>
                      <input
                        type="range"
                        min="30"
                        max="85"
                        step="5"
                        value={year1Occ}
                        onChange={(e) => setYear1Occ(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-sm appearance-none cursor-pointer accent-[#00A8A8]"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between font-mono text-[11px] mb-1.5">
                        <span className="text-slate-600 uppercase">ARPOB (₹ / Occupied Bed)</span>
                        <span className="font-bold text-[#0A0F1C]">
                          ₹{arpob.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="7000"
                        max="35000"
                        step="1000"
                        value={arpob}
                        onChange={(e) => setArpob(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-sm appearance-none cursor-pointer accent-[#00A8A8]"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between font-mono text-[11px] mb-1.5">
                        <span className="text-slate-600 uppercase">Interest Rate (p.a.)</span>
                        <span className="font-bold text-[#0A0F1C]">{interestRate.toFixed(2)}%</span>
                      </div>
                      <input
                        type="range"
                        min="8.25"
                        max="12"
                        step="0.25"
                        value={interestRate}
                        onChange={(e) => setInterestRate(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-sm appearance-none cursor-pointer accent-[#C6A85A]"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                      <div className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm">
                        <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-500">
                          Bank Debt ({100 - promoterEquityPct}%)
                        </span>
                        <span className="block font-mono text-lg font-bold text-[#0A0F1C] mt-1">
                          {formatCrores(intelligence.loanAmount)}
                        </span>
                      </div>
                      <div className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm">
                        <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-500">
                          Equity ({promoterEquityPct}%)
                        </span>
                        <span className="block font-mono text-lg font-bold text-[#008080] mt-1">
                          {formatCrores(intelligence.equityAmount)}
                        </span>
                      </div>
                      <div className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm">
                        <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-500">
                          Est. Annual EMI
                        </span>
                        <span className="block font-mono text-lg font-bold text-[#0A0F1C] mt-1">
                          {formatCrores(intelligence.annualEmi)}
                        </span>
                      </div>
                      <div className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm">
                        <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-500">
                          Year 1 DSCR
                        </span>
                        <span
                          className={`block font-mono text-lg font-bold mt-1 ${
                            intelligence.dscr >= 1.25
                              ? 'text-emerald-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {intelligence.dscr.toFixed(2)}x
                        </span>
                      </div>
                    </div>

                    {/* SYNDICATION ROUTING CARD */}
                    <div className="bg-[#0A0F1C] text-white border border-slate-800 rounded-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C6A85A]">
                          Recommended Underwriting Route
                        </span>
                        <h4 className="text-base font-bold mt-1">
                          {intelligence.syndicationRoute}
                        </h4>
                        <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-[#00A8A8]" />
                          Standard construction &amp; ramp-up moratorium: 18–24 months (up to 36 months for large greenfield).
                        </p>
                      </div>
                      <a
                        href={`${CORPORATE_URL}/contact?intent=loan-syndication`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-sm bg-[#C6A85A] text-[#0A0F1C] font-mono text-[11px] font-bold uppercase tracking-wider hover:bg-[#d8be73] transition-colors shrink-0"
                      >
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>Syndication Desk</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* 14 MANDATORY BANKABLE DPR SECTIONS */}
                <div className="bg-white border border-slate-200 rounded-sm p-5 sm:p-6 shadow-sm">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0A0F1C] mb-1">
                    14 Mandatory Sections of a Bankable Hospital DPR
                  </h4>
                  <p className="text-xs text-slate-500 mb-4">
                    Credit committees expect complete linkage across clinical scope, NABH space programming, BOQ, and DSCR projections.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {DPR_14_SECTIONS.map((sec) => (
                      <div
                        key={sec}
                        className="px-3 py-2.5 rounded-sm bg-[#F4F6F9] border border-slate-200 flex items-center gap-2 text-xs font-medium text-[#0A0F1C]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#00A8A8] shrink-0" />
                        <span>{sec}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* HOSPITAL FINANCING INSTRUMENTS */}
                <div className="bg-white border border-slate-200 rounded-sm p-5 sm:p-6 shadow-sm">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0A0F1C] flex items-center gap-2 mb-4">
                    <Wallet className="w-4 h-4 text-[#C6A85A]" />
                    Healthcare Debt &amp; Capital Instruments
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {LOAN_INSTRUMENTS.map((loan) => (
                      <div
                        key={loan.title}
                        className="p-4 rounded-sm bg-[#F4F6F9] border border-slate-200"
                      >
                        <h5 className="text-xs font-bold uppercase tracking-wide text-[#0A0F1C]">
                          {loan.title}
                        </h5>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          {loan.desc}
                        </p>
                      </div>
                    ))}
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