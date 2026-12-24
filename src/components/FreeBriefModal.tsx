'use client';

import React from 'react';
import Link from 'next/link';
import {
  X,
  Printer,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Building2,
  Calendar,
} from 'lucide-react';

type Profile = {
  projectName?: string;
  projectMode?: string;
  cityTier?: string;
  speciality?: string;
  city?: string;
  state?: string;
};

type Snapshot = {
  beds: number;
  builtUpAreaSqFt: number;
  totalCapex: number;
  icuBeds?: number;
  otCount?: number;
};

interface FreeBriefModalProps {
  open: boolean;
  onClose: () => void;
  profile: Profile;
  snap: Snapshot;
  onUpgrade: (tierId: 'silver' | 'gold' | 'platinum') => void;
}

const formatCrores = (val: number | string | null | undefined) =>
  `₹${(Number(val ?? 0) / 10000000).toFixed(2)} Cr`;

export default function FreeBriefModal({
  open,
  onClose,
  profile,
  snap,
  onUpgrade,
}: FreeBriefModalProps) {
  if (!open) return null;

  const generatedOn = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const capexLow = snap.totalCapex * 0.9;
  const capexHigh = snap.totalCapex * 1.12;
  const icuBeds = snap.icuBeds ?? Math.max(4, Math.round(snap.beds * 0.2));
  const otCount = snap.otCount ?? Math.max(1, Math.ceil(snap.beds / 35));
  const powerKva = Math.max(150, Math.round(snap.builtUpAreaSqFt * 0.01));
  const waterKld = Math.max(15, Math.round(snap.beds * 0.67));

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 sm:p-6 overflow-y-auto print:static print:bg-white print:p-0">
      {/* PRINT STYLES: hide background app, show only brief */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #innovate-free-brief-sheet,
          #innovate-free-brief-sheet * {
            visibility: visible;
          }
          #innovate-free-brief-sheet {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            box-shadow: none !important;
            border: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div
        id="innovate-free-brief-sheet"
        className="w-full max-w-4xl bg-white text-[#0A0F1C] rounded-sm shadow-2xl border border-slate-200 overflow-hidden my-auto"
      >
        {/* TOP ACTION BAR (hidden on print) */}
        <div className="no-print bg-[#0A0F1C] text-white px-5 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#00A8A8]">
            <Building2 className="w-4 h-4" />
            <span>Free Preliminary Feasibility Brief &bull; Print-Ready PDF</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#00A8A8] text-[#0A0F1C] font-mono text-[11px] font-bold uppercase hover:bg-[#00c2c2]"
            >
              <Printer className="w-3.5 h-3.5" />
              Download Free PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Free Brief preview"
              className="p-1.5 rounded-sm text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* REPORT BODY */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* BRANDED HEADER */}
          <div className="border-b-2 border-[#0A0F1C] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#008080]">
                INNOVATE INDIA &bull; Smart Healthcare Solutions
              </div>
              <h2 className="text-2xl font-bold text-[#0A0F1C] mt-1">
                {profile.projectName || 'Proposed Hospital Project'}
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Preliminary Feasibility Outline &bull; {profile.speciality || 'Multispeciality'} &bull;{' '}
                {profile.cityTier || 'Tier 2 (Emerging)'} &bull;{' '}
                <span className="capitalize">{profile.projectMode || 'greenfield'}</span>
              </p>
            </div>
            <div className="text-left sm:text-right font-mono text-[10px] text-slate-500 space-y-0.5">
              <div className="inline-flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>Generated: {generatedOn}</span>
              </div>
              <div>Tier: FREE BRIEF (Indicative Outline)</div>
              <div>Version: v1.0-prelim</div>
            </div>
          </div>

          {/* KPI SNAPSHOT GRID */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#F4F6F9] border border-slate-200 rounded-sm p-3.5">
              <span className="block font-mono text-[9px] uppercase text-slate-500">
                Proposed Capacity
              </span>
              <span className="block text-lg font-bold text-[#0A0F1C] mt-0.5">
                {snap.beds} Beds
              </span>
              <span className="text-[10px] text-slate-500">
                ~{icuBeds} ICU &bull; ~{otCount} OT
              </span>
            </div>
            <div className="bg-[#F4F6F9] border border-slate-200 rounded-sm p-3.5">
              <span className="block font-mono text-[9px] uppercase text-slate-500">
                Built-up Area Norm
              </span>
              <span className="block text-lg font-bold text-[#0A0F1C] mt-0.5">
                {snap.builtUpAreaSqFt.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-slate-500">sq.ft (indicative)</span>
            </div>
            <div className="bg-[#F4F6F9] border border-slate-200 rounded-sm p-3.5">
              <span className="block font-mono text-[9px] uppercase text-slate-500">
                CapEx Band
              </span>
              <span className="block text-lg font-bold text-[#008080] mt-0.5">
                {formatCrores(capexLow)} &ndash; {formatCrores(capexHigh)}
              </span>
              <span className="text-[10px] text-slate-500">excl. land (benchmark)</span>
            </div>
            <div className="bg-[#F4F6F9] border border-slate-200 rounded-sm p-3.5">
              <span className="block font-mono text-[9px] uppercase text-slate-500">
                Preliminary Utilities
              </span>
              <span className="block text-lg font-bold text-[#0A0F1C] mt-0.5">
                ~{powerKva} kVA
              </span>
              <span className="text-[10px] text-slate-500">~{waterKld} KLD water</span>
            </div>
          </div>

          {/* PRELIMINARY ROADMAP & SCOPE */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="border border-slate-200 rounded-sm p-4 space-y-2.5">
              <h3 className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A0F1C]">
                1. Indicative Department Coverage
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {[
                  '24×7 Emergency, Triage & Observation',
                  `OPD Consultation Suites & Diagnostics (Pathology / Imaging)`,
                  `Inpatient Wards, Private Rooms & ~${icuBeds} Critical Care Beds`,
                  `Surgical Complex (~${otCount} Modular OT) & CSSD`,
                  'Pharmacy, Medical Gas (MGPS) & HVAC/AHU Zones',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00A8A8] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-slate-200 rounded-sm p-4 space-y-2.5">
              <h3 className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A0F1C]">
                2. Basic Statutory &amp; Approval Roadmap
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {[
                  'Local Body Building Plan & Occupancy Approval',
                  'Fire & Life Safety NOC (NBC 2016 Part 4 / State Fire Portal)',
                  'State Pollution Control Board (GPCB / BMW Rules 2016)',
                  'Clinical Establishment / Shop & Establishment Registration',
                  'AERB eLORA Registration (if X-Ray / CT / C-Arm installed)',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A85A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* METHODOLOGY & LIMITATIONS */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-sm p-4 flex items-start gap-2.5 text-[11px] text-amber-950">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Assumptions &amp; Limitations:</strong> This Free Brief uses indicative
              healthcare planning norms based on user-entered profile inputs. It does{' '}
              <strong>not</strong> include detailed architectural drawings, verified line-item BOQ,
              bankable 11-year financial statements (DSCR / IRR / NPV), or NABH accreditation
              certification. Confirm all quantities, GST classifications, and statutory requirements
              with qualified consultants and competent authorities.
            </p>
          </div>

          {/* UPGRADE CTA (hidden on print) */}
          <div className="no-print border-t border-slate-200 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-slate-600">
              <strong className="text-[#0A0F1C]">Need bankable numbers or a detailed BOQ?</strong>{' '}
              Upgrade this exact {snap.beds}-bed project without re-entering data.
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link
                href="/dashboard"
                className="px-3.5 py-2 rounded-sm border border-slate-300 text-slate-700 font-mono text-[10px] font-bold uppercase hover:border-[#0A0F1C]"
              >
                Open Workspace
              </Link>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onUpgrade('silver');
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-sm bg-[#0A0F1C] text-white font-mono text-[10px] font-bold uppercase hover:bg-slate-800"
              >
                Silver DPR
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onUpgrade('gold');
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-sm bg-[#C6A85A] text-[#0A0F1C] font-mono text-[10px] font-bold uppercase hover:bg-[#d8be73]"
              >
                Gold Bank-Ready
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}