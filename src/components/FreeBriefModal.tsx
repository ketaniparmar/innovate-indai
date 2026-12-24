'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  X,
  Printer,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Building2,
  AlertTriangle,
  Tag,
  Copy,
  Check,
} from 'lucide-react';
import BrandedDocumentHeader from '@/components/BrandedDocumentHeader';
import type { FreeDprLeadData } from '@/components/FreeDprLeadModal';

export const NEXT_UPGRADE_PROMO_CODE = 'INNOVATE10';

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
  leadInfo?: FreeDprLeadData | null;
  onUpgrade: (tierId: 'silver' | 'gold' | 'platinum', promoCode?: string) => void;
}

const formatCrores = (val: number | string | null | undefined) =>
  `INR ${(Number(val ?? 0) / 10000000).toFixed(2)} Cr`;

const formatNum = (val: number) => Math.round(val).toLocaleString('en-IN');

export default function FreeBriefModal({
  open,
  onClose,
  profile,
  snap,
  leadInfo,
  onUpgrade,
}: FreeBriefModalProps) {
  const [copiedPromo, setCopiedPromo] = useState(false);

  if (!open) return null;

  const beds = Math.max(10, Number(snap.beds) || 50);
  const builtUpSqFt = Math.max(5000, Number(snap.builtUpAreaSqFt) || beds * 650);
  const builtUpSqM = Math.round(builtUpSqFt / 10.7639);
  const sqFtPerBed = Math.round(builtUpSqFt / beds);
  const minPlotSqFtAt15Fsi = Math.round(builtUpSqFt / 1.5);
  const totalCapex = Math.max(0, Number(snap.totalCapex) || 0);

  const capexLow = totalCapex * 0.9;
  const capexHigh = totalCapex * 1.12;
  const capexPerBedLow = capexLow / beds;
  const capexPerBedHigh = capexHigh / beds;

  const icuBeds = snap.icuBeds ?? Math.max(4, Math.round(beds * 0.14));
  const hduBeds = Math.max(2, Math.round(beds * 0.08));
  const isolationBeds = Math.max(2, Math.round(beds * 0.04));
  const privateBeds = Math.max(2, Math.round(beds * 0.14));
  const semiPrivateBeds = Math.max(4, Math.round(beds * 0.18));
  const allocated = icuBeds + hduBeds + isolationBeds + privateBeds + semiPrivateBeds;
  const generalWardBeds = Math.max(0, beds - allocated);

  const otCount = snap.otCount ?? Math.max(1, Math.ceil(beds / 35));
  const opdRooms = Math.max(4, Math.ceil(beds / 8));
  const powerKva = Math.max(150, Math.round(builtUpSqFt * 0.01));
  const waterKld = Math.max(15, Math.round(beds * 0.67));
  const stpKld = Math.max(15, Math.round(waterKld * 0.85));

  const now = new Date();
  const generatedOn = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const promoValidUntil = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000).toLocaleDateString(
    'en-IN',
    { day: '2-digit', month: 'short', year: 'numeric' }
  );

  const reportRef = `II-FB-${beds}B-${now.getFullYear()}`;
  const hospitalTitle =
    leadInfo?.hospitalName || profile.projectName || 'Proposed Hospital Project';
  const cityTier = leadInfo?.cityTier || profile.cityTier || 'Tier 2 (Emerging)';
  const speciality = leadInfo?.speciality || profile.speciality || 'Multispeciality';
  const projectMode = leadInfo?.projectMode || profile.projectMode || 'greenfield';

  const bedMixRows = [
    {
      category: 'General Wards (Male / Female / Specialty Bays)',
      beds: generalWardBeds,
      note: '4–6 bed bays; ~2.4–2.5 m centre-to-centre spacing',
    },
    {
      category: 'Semi-Private Rooms (Twin Sharing)',
      beds: semiPrivateBeds,
      note: 'Primary category for insured & TPA patients',
    },
    {
      category: 'Private & Deluxe Single Rooms',
      beds: privateBeds,
      note: 'Higher ARPOB yield; attached washroom + attendant seating',
    },
    {
      category: 'Adult ICU (Medical / Surgical Critical Care)',
      beds: icuBeds,
      note: 'ISCCM norm: ~125–150 sq.ft/bed + central nursing station',
    },
    {
      category: 'HDU / Step-Down Critical Care',
      beds: hduBeds,
      note: 'Decongests ICU beds and improves ALOS efficiency',
    },
    {
      category: 'NICU / PICU / Negative-Pressure Isolation',
      beds: isolationBeds,
      note: 'Infection control & specialty backup capacity',
    },
  ];

  const areaRows = [
    {
      dept: 'Inpatient Wards & Patient Rooms',
      pct: 32,
      note: 'General, semi-private, private rooms + nursing stations',
    },
    {
      dept: 'Critical Care (ICU, HDU, Isolation)',
      pct: 9,
      note: 'Adjacent to OT & emergency lift core; HEPA filtration',
    },
    {
      dept: `OT Complex (${otCount} Modular OTs) & CSSD`,
      pct: 9,
      note: 'Clean/dirty zoning; pre-op, recovery & sterile supply',
    },
    {
      dept: 'Emergency, Triage & Observation',
      pct: 5,
      note: 'Ground floor ambulance bay; direct access to imaging',
    },
    {
      dept: `OPD Suites (${opdRooms} Rooms) & Reception`,
      pct: 9,
      note: 'Consultation, billing, pharmacy & waiting lounges',
    },
    {
      dept: 'Diagnostics (Pathology, X-Ray, USG / CT)',
      pct: 7,
      note: 'AERB radiation shielding where imaging is planned',
    },
    {
      dept: 'Support Services (Stores, Dietary, Laundry, BMW)',
      pct: 11,
      note: 'Service lift segregation; dedicated BMW room',
    },
    {
      dept: 'Engineering & Utilities (MGPS, HVAC/AHU, Electrical)',
      pct: 7,
      note: 'Manifold, vacuum, compressed air, DG, transformer, STP',
    },
    {
      dept: 'Administration, Medical Records & Staff Areas',
      pct: 11,
      note: 'MRD, admin offices, doctors lounge, change rooms',
    },
  ];

  const capexHeads = [
    {
      head: 'Civil, Structural & Hospital-Grade Finishes',
      pct: 33,
      basis: 'Anti-bacterial flooring, 3.6–4.2 m slab height, acoustic walls',
    },
    {
      head: 'MEP, HVAC/AHU, MGPS, Fire & Lifts',
      pct: 23,
      basis: 'OT/ICU cleanroom HVAC, central gas pipeline, NBC fire systems',
    },
    {
      head: 'Medical Equipment & Diagnostics (Indicative)',
      pct: 28,
      basis: 'ICU monitors, ventilators, OT lights/tables, lab & imaging',
    },
    {
      head: 'Hospital Furniture, IT, HIS & ELV Systems',
      pct: 8,
      basis: 'Fowler/ICU beds, nurse call, CCTV, networking, HIS software',
    },
    {
      head: 'Pre-Operative, Licensing, Design & Contingency',
      pct: 8,
      basis: 'Statutory fees, consultancy, trial commissioning & 5% buffer',
    },
  ];

  const marketOutlook = cityTier.toLowerCase().includes('tier 1')
    ? {
        demand:
          'High insured & corporate payer density with strong tertiary referral demand, balanced by higher land, staffing, and patient acquisition costs.',
        payerMix: '50–60% Private Insurance / TPA • 25–35% Cash • 10–15% Corporate/Govt Schemes',
        occupancy: 'Year 1: 40–50% ramp-up • Year 3 Stabilized: 70–78%',
      }
    : cityTier.toLowerCase().includes('tier 3')
      ? {
          demand:
            'Underserved secondary/tertiary specialist demand with lower real-estate overhead; high dependence on trust, referral network, and scheme empanelment.',
          payerMix: '40–50% Cash • 30–40% PM-JAY / State Schemes • 15–20% Insurance/TPA',
          occupancy: 'Year 1: 45–55% ramp-up • Year 3 Stabilized: 72–80%',
        }
      : {
          demand:
            'Strong growth corridor driven by rising health insurance penetration and patients seeking metro-grade specialist care locally without long-distance travel.',
          payerMix: '35–45% Insurance / TPA • 35–45% Cash • 15–20% PM-JAY / ESIC / Corporate',
          occupancy: 'Year 1: 45–55% ramp-up • Year 3 Stabilized: 72–80%',
        };

  const handleCopyPromo = async () => {
    try {
      await navigator.clipboard.writeText(NEXT_UPGRADE_PROMO_CODE);
      setCopiedPromo(true);
      setTimeout(() => setCopiedPromo(false), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  const handlePrint = () => {
    const content = document.getElementById('innovate-free-brief-printable');
    if (!content) {
      window.print();
      return;
    }

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      window.print();
      return;
    }

    const styleTags = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
      .map((el) => el.outerHTML)
      .join('\n');

    const safeTitle = hospitalTitle.replace(/</g, '&lt;').replace(/>/g, '&gt;');

    doc.open();
    doc.write(`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <base href="${window.location.origin}/" />
    <title>${safeTitle} - INNOVATE INDIA Free Brief</title>${styleTags}
    <style>
      @page { size: A4 portrait; margin: 10mm; }
      html, body {
        margin: 0 !important;
        padding: 0 !important;
        height: auto !important;
        background: #ffffff !important;
        color: #0A0F1C !important;
        font-family: 'Segoe UI', system-ui, -apple-system, Roboto, Arial, sans-serif !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      .no-print { display: none !important; }
      .print-page-break { break-before: page; page-break-before: always; }
      .avoid-break { break-inside: avoid; page-break-inside: avoid; }
    </style>
  </head>
  <body>
    <div style="width:100%;max-width:100%;background:#ffffff;">${content.innerHTML}</div>
  </body>
</html>`);
    doc.close();

    let printed = false;
    const triggerPrint = () => {
      if (printed) return;
      printed = true;
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1500);
    };

    const imgs = Array.from(doc.images || []);
    if (imgs.length === 0 || imgs.every((img) => img.complete)) {
      setTimeout(triggerPrint, 300);
    } else {
      let loaded = 0;
      const done = () => {
        loaded += 1;
        if (loaded >= imgs.length) setTimeout(triggerPrint, 250);
      };
      imgs.forEach((img) => {
        if (img.complete) done();
        else {
          img.onload = done;
          img.onerror = done;
        }
      });
      setTimeout(triggerPrint, 1800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/75 p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-5xl bg-white text-[#0A0F1C] rounded-sm shadow-2xl border border-slate-200 overflow-hidden my-2">
        {/* TOP MODAL BAR (not printed) */}
        <div className="no-print sticky top-0 z-10 bg-[#0A0F1C] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#00A8A8]">
            <Building2 className="w-4 h-4" />
            <span>Free Preliminary Feasibility Brief &bull; Branded 3-Page A4 PDF</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-sm bg-[#00A8A8] text-[#0A0F1C] font-mono text-[11px] font-bold uppercase hover:bg-[#00c2c2]"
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

        {/* PRINTABLE REPORT BODY */}
        <div id="innovate-free-brief-printable" className="p-6 sm:p-8 space-y-6 text-[#0A0F1C]">
          {/* ==================== PAGE 1 ==================== */}
          <div className="space-y-5">
            {/* OFFICIAL LOGO HEADER */}
            <BrandedDocumentHeader
              title={hospitalTitle}
              subtitle={`Preliminary Feasibility Brief • ${speciality} • ${cityTier} •${projectMode}`}
              docRef={reportRef}
              tierLabel="Tier: FREE BRIEF (v1.2-prelim)"
              generatedOn={generatedOn}
            />

            {/* PERSONALIZED PREPARED-FOR STRIP */}
            {leadInfo && (
              <div className="bg-[#F4F6F9] border border-slate-200 rounded-sm px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-700 avoid-break">
                <div>
                  <span className="font-mono text-[9px] uppercase text-slate-500 mr-1.5">
                    Prepared For:
                  </span>
                  <strong className="text-[#0A0F1C]">{leadInfo.fullName}</strong> (
                  {leadInfo.designation}) &bull; {leadInfo.city}, {leadInfo.state}
                </div>
                <div className="font-mono text-[10px] text-slate-600">
                  {leadInfo.email} &bull; +91 {leadInfo.mobile} &bull; {leadInfo.projectStage}
                </div>
              </div>
            )}

            {/* 1. EXECUTIVE SNAPSHOT KPIs */}
            <div>
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#008080] mb-2.5">
                1. Executive Project Profile &amp; Sizing Snapshot
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#F4F6F9] border border-slate-200 rounded-sm p-3.5">
                  <span className="block font-mono text-[9px] uppercase text-slate-500">
                    Proposed Capacity
                  </span>
                  <span className="block text-lg font-bold text-[#0A0F1C] mt-0.5">
                    {beds} Beds
                  </span>
                  <span className="text-[10px] text-slate-600">
                    {icuBeds} ICU &bull; {hduBeds} HDU &bull; {otCount} OT
                  </span>
                </div>
                <div className="bg-[#F4F6F9] border border-slate-200 rounded-sm p-3.5">
                  <span className="block font-mono text-[9px] uppercase text-slate-500">
                    Built-Up Area Norm
                  </span>
                  <span className="block text-lg font-bold text-[#0A0F1C] mt-0.5">
                    {formatNum(builtUpSqFt)} sq.ft
                  </span>
                  <span className="text-[10px] text-slate-600">
                    ~{formatNum(builtUpSqM)} sq.m ({sqFtPerBed} sq.ft/bed)
                  </span>
                </div>
                <div className="bg-[#F4F6F9] border border-slate-200 rounded-sm p-3.5">
                  <span className="block font-mono text-[9px] uppercase text-slate-500">
                    Indicative CapEx Band
                  </span>
                  <span className="block text-base font-bold text-[#008080] mt-0.5">
                    {formatCrores(capexLow)} &ndash; {formatCrores(capexHigh)}
                  </span>
                  <span className="text-[10px] text-slate-600">
                    {formatCrores(capexPerBedLow)}&ndash;{formatCrores(capexPerBedHigh)} / bed
                    (excl. land)
                  </span>
                </div>
                <div className="bg-[#F4F6F9] border border-slate-200 rounded-sm p-3.5">
                  <span className="block font-mono text-[9px] uppercase text-slate-500">
                    Utilities &amp; Plot Basis
                  </span>
                  <span className="block text-base font-bold text-[#0A0F1C] mt-0.5">
                    ~{powerKva} kVA &bull; {waterKld} KLD
                  </span>
                  <span className="text-[10px] text-slate-600">
                    STP ~{stpKld} KLD &bull; Plot ~{formatNum(minPlotSqFtAt15Fsi)} sq.ft @ 1.5 FSI
                  </span>
                </div>
              </div>
            </div>

            {/* 2. PRELIMINARY MARKET & POSITIONING FEASIBILITY */}
            <div className="border border-slate-200 rounded-sm p-4 space-y-2.5 avoid-break">
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#008080]">
                2. Preliminary Market Feasibility &amp; Positioning ({cityTier})
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">{marketOutlook.demand}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
                <div className="bg-[#F4F6F9] p-3 rounded-sm border border-slate-200">
                  <span className="block font-mono text-[9px] uppercase font-bold text-slate-500">
                    Indicative Payer Mix Benchmark
                  </span>
                  <span className="block text-slate-800 font-medium mt-1">
                    {marketOutlook.payerMix}
                  </span>
                </div>
                <div className="bg-[#F4F6F9] p-3 rounded-sm border border-slate-200">
                  <span className="block font-mono text-[9px] uppercase font-bold text-slate-500">
                    Target Occupancy Ramp-Up
                  </span>
                  <span className="block text-slate-800 font-medium mt-1">
                    {marketOutlook.occupancy}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. INDICATIVE BED MIX TABLE */}
            <div className="border border-slate-200 rounded-sm overflow-hidden avoid-break">
              <div className="bg-[#F4F6F9] px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0A0F1C]">
                  3. Indicative Bed-Mix Distribution ({beds} Beds)
                </h3>
                <span className="font-mono text-[9px] uppercase text-slate-500">
                  Excl. Emergency &amp; Daycare Trolleys
                </span>
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-white font-mono text-[10px] uppercase text-slate-500">
                    <th className="py-2 px-4">Bed Category</th>
                    <th className="py-2 px-3 text-right">Beds</th>
                    <th className="py-2 px-3 text-right">Share</th>
                    <th className="py-2 px-4">Clinical Planning Basis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bedMixRows.map((row) => (
                    <tr key={row.category}>
                      <td className="py-2 px-4 font-medium text-[#0A0F1C]">{row.category}</td>
                      <td className="py-2 px-3 text-right font-mono font-bold">{row.beds}</td>
                      <td className="py-2 px-3 text-right font-mono text-slate-600">
                        {Math.round((row.beds / beds) * 100)}%
                      </td>
                      <td className="py-2 px-4 text-slate-600 text-[11px]">{row.note}</td>
                    </tr>
                  ))}
                  <tr className="bg-[#F4F6F9] font-bold">
                    <td className="py-2 px-4">Total Planned Census Beds</td>
                    <td className="py-2 px-3 text-right font-mono">{beds}</td>
                    <td className="py-2 px-3 text-right font-mono">100%</td>
                    <td className="py-2 px-4 text-[11px] text-slate-600">
                      Recommended to finalize bed mix before architectural schematic drawings
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* ==================== PAGE 2 ==================== */}
          <div className="print-page-break space-y-5 pt-2">
            {/* 4. DEPARTMENT-WISE INDICATIVE AREA NORMS */}
            <div className="border border-slate-200 rounded-sm overflow-hidden avoid-break">
              <div className="bg-[#0A0F1C] text-white px-4 py-2.5 flex items-center justify-between">
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider">
                  4. Indicative Department-Wise Area Statement
                </h3>
                <span className="font-mono text-[10px] text-[#00A8A8]">
                  Total: {formatNum(builtUpSqFt)} sq.ft (~{formatNum(builtUpSqM)} sq.m)
                </span>
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F4F6F9] font-mono text-[10px] uppercase text-slate-500">
                    <th className="py-2 px-4">Functional Department</th>
                    <th className="py-2 px-3 text-right">Share</th>
                    <th className="py-2 px-3 text-right">Est. Sq.Ft</th>
                    <th className="py-2 px-3 text-right">Est. Sq.M</th>
                    <th className="py-2 px-4">Planning &amp; Adjacency Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {areaRows.map((row) => {
                    const sqft = Math.round((builtUpSqFt * row.pct) / 100);
                    const sqm = Math.round(sqft / 10.7639);
                    return (
                      <tr key={row.dept}>
                        <td className="py-2 px-4 font-medium text-[#0A0F1C]">{row.dept}</td>
                        <td className="py-2 px-3 text-right font-mono text-slate-600">{row.pct}%</td>
                        <td className="py-2 px-3 text-right font-mono font-semibold">
                          {formatNum(sqft)}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-slate-600">
                          {formatNum(sqm)}
                        </td>
                        <td className="py-2 px-4 text-[11px] text-slate-600">{row.note}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="bg-[#F4F6F9] px-4 py-2 text-[10px] text-slate-600 border-t border-slate-200">
                Planning Reference: Indian Public Health Standards (IPHS) recommend ~700–915 sq.ft/bed
                for full-service hospitals; keep patient corridors 2.4–3.0 m wide and floor-to-floor
                height 3.6–4.2 m for HVAC/MGPS routing. Buildings &ge;15 m trigger NBC high-rise fire norms.
              </div>
            </div>

            {/* 5. PRELIMINARY CAPEX INVESTMENT RANGE */}
            <div className="border border-slate-200 rounded-sm overflow-hidden avoid-break">
              <div className="bg-[#0A0F1C] text-white px-4 py-2.5 flex items-center justify-between">
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider">
                  5. Preliminary CapEx Investment Range (Excl. Land)
                </h3>
                <span className="font-mono text-[10px] text-[#C6A85A]">
                  {formatCrores(capexLow)} &ndash; {formatCrores(capexHigh)}
                </span>
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F4F6F9] font-mono text-[10px] uppercase text-slate-500">
                    <th className="py-2 px-4">CapEx Head</th>
                    <th className="py-2 px-3 text-right">Norm %</th>
                    <th className="py-2 px-3 text-right">Indicative Band</th>
                    <th className="py-2 px-4">Scope Outline</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {capexHeads.map((item) => (
                    <tr key={item.head}>
                      <td className="py-2 px-4 font-medium text-[#0A0F1C]">{item.head}</td>
                      <td className="py-2 px-3 text-right font-mono text-slate-600">{item.pct}%</td>
                      <td className="py-2 px-3 text-right font-mono font-semibold text-[#008080] whitespace-nowrap">
                        {formatCrores((capexLow * item.pct) / 100)} &ndash;{' '}
                        {formatCrores((capexHigh * item.pct) / 100)}
                      </td>
                      <td className="py-2 px-4 text-[11px] text-slate-600">{item.basis}</td>
                    </tr>
                  ))}
                  <tr className="bg-[#F4F6F9] font-bold">
                    <td className="py-2.5 px-4">Total Indicative Project Cost (Excl. Land)</td>
                    <td className="py-2.5 px-3 text-right font-mono">100%</td>
                    <td className="py-2.5 px-3 text-right font-mono text-[#0A0F1C] whitespace-nowrap">
                      {formatCrores(capexLow)} &ndash; {formatCrores(capexHigh)}
                    </td>
                    <td className="py-2.5 px-4 text-[11px] text-slate-600">
                      Item-wise BOQ, GST slabs &amp; 11-yr DSCR/IRR unlocked in Silver / Gold DPR
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* ==================== PAGE 3 ==================== */}
          <div className="print-page-break space-y-5 pt-2">
            {/* 6. PHASED STATUTORY APPROVAL ROADMAP */}
            <div className="border border-slate-200 rounded-sm p-4 space-y-3 avoid-break">
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#008080]">
                6. Basic Statutory &amp; Regulatory Approval Roadmap
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="bg-[#F4F6F9] border border-slate-200 rounded-sm p-3.5 space-y-1.5">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#0A0F1C]">
                    Phase A: Pre-Construction
                  </div>
                  <ul className="space-y-1 text-[11px] text-slate-700">
                    <li>&bull; Land Title / NA &amp; Hospital Zoning Check</li>
                    <li>&bull; Local Body Building Plan &amp; FSI Sanction</li>
                    <li>&bull; Provisional Fire Safety Plan Approval (FSPA / NBC Part 4)</li>
                    <li>&bull; State Pollution Board Consent to Establish (CTE)</li>
                  </ul>
                </div>
                <div className="bg-[#F4F6F9] border border-slate-200 rounded-sm p-3.5 space-y-1.5">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#0A0F1C]">
                    Phase B: Construction &amp; MEP
                  </div>
                  <ul className="space-y-1 text-[11px] text-slate-700">
                    <li>&bull; AERB eLORA Layout Approval (X-Ray / CT / C-Arm)</li>
                    <li>&bull; Lift Inspector License &amp; Electrical Inspector (HT/DG)</li>
                    <li>&bull; PESO / Medical Oxygen Storage Compliance (if LMO)</li>
                    <li>&bull; STP / ETP Installation per SPCB Norms</li>
                  </ul>
                </div>
                <div className="bg-[#F4F6F9] border border-slate-200 rounded-sm p-3.5 space-y-1.5">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#0A0F1C]">
                    Phase C: Pre-Commissioning
                  </div>
                  <ul className="space-y-1 text-[11px] text-slate-700">
                    <li>&bull; Building Occupancy Certificate (BU / OC)</li>
                    <li>&bull; Final Fire Safety Certificate (FSCA) &amp; Mock Drill</li>
                    <li>&bull; Clinical Establishment &amp; BMW Authorization (CBWTF)</li>
                    <li>&bull; Retail Pharmacy License, PCPNDT (if USG) &amp; NABH Readiness</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* 7. KEY PROJECT ASSUMPTIONS & INITIAL RISK SUMMARY */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 avoid-break">
              <div className="border border-slate-200 rounded-sm p-4 space-y-2">
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A0F1C]">
                  7A. Core Planning Assumptions
                </h3>
                <ul className="space-y-1.5 text-[11px] text-slate-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00A8A8] shrink-0 mt-0.5" />
                    <span>
                      CapEx band excludes land purchase, stamp duty, and high-end oncology/robotic
                      systems.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00A8A8] shrink-0 mt-0.5" />
                    <span>
                      Area allocations assume an efficient rectangular footprint with &le;30–35%
                      internal circulation.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00A8A8] shrink-0 mt-0.5" />
                    <span>
                      Implementation timeline estimated at 18–24 months (Greenfield) or 8–12 months
                      (Brownfield fit-out).
                    </span>
                  </li>
                </ul>
              </div>

              <div className="border border-slate-200 rounded-sm p-4 space-y-2">
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A0F1C]">
                  7B. Preliminary Project Risk Watchlist
                </h3>
                <ul className="space-y-1.5 text-[11px] text-slate-700">
                  <li className="flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>High-Rise Fire Trigger:</strong> Exceeding 15 m building height adds
                      strict fire shaft, refuge &amp; sprinkler obligations.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Equipment &amp; MEP Drift:</strong> Unverified BOQs commonly overrun
                      hospital budgets by 15–25%.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Working Capital Gap:</strong> TPA/PM-JAY receivables (60–120 days)
                      require dedicated working capital reserves.
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            {/* 8. UPGRADE COMPARISON MATRIX */}
            <div className="border border-slate-200 rounded-sm overflow-hidden avoid-break">
              <div className="bg-[#F4F6F9] px-4 py-2 border-b border-slate-200">
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A0F1C]">
                  8. Next Step: Upgrade Path for This {beds}-Bed Project
                </h3>
              </div>
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-slate-200 font-mono text-[9px] uppercase text-slate-500">
                    <th className="py-2 px-3">Deliverable / Capability</th>
                    <th className="py-2 px-3 text-center">Free Brief</th>
                    <th className="py-2 px-3 text-center">Silver DPR</th>
                    <th className="py-2 px-3 text-center">Gold Bank-Ready</th>
                    <th className="py-2 px-3 text-center">Platinum OS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-1.5 px-3 font-medium">
                      Preliminary Feasibility, Bed Mix &amp; Area Norms
                    </td>
                    <td className="py-1.5 px-3 text-center text-emerald-700 font-bold">Included</td>
                    <td className="py-1.5 px-3 text-center">Included</td>
                    <td className="py-1.5 px-3 text-center">Included</td>
                    <td className="py-1.5 px-3 text-center">Included</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-medium">
                      Editable DOCX DPR, Adjacency &amp; Preliminary BOQ
                    </td>
                    <td className="py-1.5 px-3 text-center text-slate-400">&mdash;</td>
                    <td className="py-1.5 px-3 text-center text-[#008080] font-bold">Included</td>
                    <td className="py-1.5 px-3 text-center">Included</td>
                    <td className="py-1.5 px-3 text-center">Included</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-medium">
                      11-Year P&amp;L/Cashflow/DSCR/IRR/NPV Excel + Line-Item BOQ
                    </td>
                    <td className="py-1.5 px-3 text-center text-slate-400">&mdash;</td>
                    <td className="py-1.5 px-3 text-center text-slate-400">&mdash;</td>
                    <td className="py-1.5 px-3 text-center text-[#C6A85A] font-bold">Included</td>
                    <td className="py-1.5 px-3 text-center">Included</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-medium">
                      NABH 6th Ed. Readiness, Fire Tracker, Gantt &amp; Vendor OS
                    </td>
                    <td className="py-1.5 px-3 text-center text-slate-400">&mdash;</td>
                    <td className="py-1.5 px-3 text-center text-slate-400">&mdash;</td>
                    <td className="py-1.5 px-3 text-center text-slate-400">&mdash;</td>
                    <td className="py-1.5 px-3 text-center text-[#0A0F1C] font-bold">Included</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* PROMO CODE VOUCHER (10% OFF SILVER / GOLD / PLATINUM — ALSO PRINTS IN PDF) */}
            <div className="bg-[#0A0F1C] text-white border-l-4 border-[#C6A85A] rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 avoid-break">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#C6A85A]">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Exclusive Promoter Upgrade Privilege &bull; 10% OFF</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Apply promo code{' '}
                  <strong className="font-mono text-[#00A8A8] tracking-wider">
                    {NEXT_UPGRADE_PROMO_CODE}
                  </strong>{' '}
                  on your next upgrade to <strong>Silver DPR</strong>,{' '}
                  <strong>Gold Bank-Ready DPR</strong>, or <strong>Platinum OS</strong> for an
                  instant <strong>10% discount</strong>. Valid through {promoValidUntil}.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="px-3.5 py-2 rounded-sm border border-dashed border-[#C6A85A] bg-slate-900 font-mono text-sm font-bold tracking-widest text-[#C6A85A]">
                  {NEXT_UPGRADE_PROMO_CODE}
                </div>
                <button
                  type="button"
                  onClick={handleCopyPromo}
                  className="no-print inline-flex items-center gap-1 px-3 py-2 rounded-sm bg-[#00A8A8] text-[#0A0F1C] font-mono text-[10px] font-bold uppercase hover:bg-[#00c2c2]"
                >
                  {copiedPromo ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* METHODOLOGY & LEGAL DISCLAIMER */}
            <div className="bg-amber-50/80 border border-amber-200 rounded-sm p-3.5 flex items-start gap-2.5 text-[10px] text-amber-950 avoid-break">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Methodology &amp; Limitations:</strong> Generated automatically by INNOVATE
                INDIA Hospital Project OS on {generatedOn} (Ref: {reportRef}) from user-supplied
                parameters and benchmarked Indian healthcare planning norms. This document is an
                indicative feasibility outline only—not a bank-sanction certificate, architectural
                drawing set, construction tender BOQ, or statutory/NABH compliance guarantee. Verify
                site FSI, tax slabs, and regulatory requirements with qualified hospital consultants
                and competent authorities. Contact: www.hospitalprojectconsultancy.com.
              </p>
            </div>
          </div>

          {/* BOTTOM ACTION BAR (hidden on print) */}
          <div className="no-print border-t border-slate-200 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-slate-600">
              <strong className="text-[#0A0F1C]">
                Apply {NEXT_UPGRADE_PROMO_CODE} (10% Off) directly:
              </strong>{' '}
              Upgrade this {beds}-bed profile without re-entering data.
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
                  onUpgrade('silver', NEXT_UPGRADE_PROMO_CODE);
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-sm bg-[#0A0F1C] text-white font-mono text-[10px] font-bold uppercase hover:bg-slate-800"
              >
                Silver (10% Off)
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onUpgrade('gold', NEXT_UPGRADE_PROMO_CODE);
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-sm bg-[#C6A85A] text-[#0A0F1C] font-mono text-[10px] font-bold uppercase hover:bg-[#d8be73]"
              >
                Gold (10% Off)
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onUpgrade('platinum', NEXT_UPGRADE_PROMO_CODE);
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-sm bg-[#00A8A8] text-[#0A0F1C] font-mono text-[10px] font-bold uppercase hover:bg-[#00c2c2]"
              >
                Platinum OS (10% Off)
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}