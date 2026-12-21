'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useHospitalStore, computeDerivedSnapshot } from '@/lib/store';
import {
  Flame,
  ShieldCheck,
  Search,
  Download,
  RotateCcw,
  CalendarClock,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

const STATUS_STYLE = {
  Approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'In Review': 'bg-sky-50 text-sky-800 border-sky-200',
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  'Renewal Due': 'bg-rose-50 text-rose-800 border-rose-200',
};

const FIRE_SYSTEM_CHECKS = [
  'Fire extinguishers & CO2/clean-agent panels',
  'Addressable fire alarm & smoke/heat detection',
  'Sprinkler risers, hydrants & jockey/electric pumps',
  'Fire-rated doors, pressurization & escape signage',
  'Smoke management & DG emergency power changeover',
  'MGPS shut-off valves & cylinder bank safety',
  'Horizontal/vertical patient evacuation & mock drills',
];

function buildInitialRecords(beds, floors, speciality, projectMode) {
  const isHighRise = Number(floors) >= 4 || Number(beds) >= 100;
  const hasImaging =
    speciality === 'Multispeciality' ||
    speciality === 'Cardiac Centre' ||
    speciality === 'Oncology Care';
  const hasBloodBank = Number(beds) >= 100 || speciality === 'Oncology Care';

  return [
    {
      id: 'GJ-FIRE-PLAN',
      area: 'Gujarat Fire Safety',
      title: 'Fire Safety Plan Approval (Pre-Construction / Fit-Out)',
      authority: 'Gujarat Fire Safety Portal / Chief Fire Officer',
      applicable: projectMode === 'greenfield' ? 'Applicable' : 'Review Required',
      docs: 'Sanctioned layout, hydrant/sprinkler schematics, NBC 2016 compliance note',
      renewalDate: '',
      inspectionCadence: '6-Monthly Internal + Mock Drills',
      status: 'Pending',
      notes: 'Verify building height & occupancy classification before filing.',
    },
    {
      id: 'GJ-FIRE-NOC',
      area: 'Gujarat Fire Safety',
      title: 'Fire Safety Certificate (FSC) & Renewal Cycle',
      authority: 'State / Municipal Fire Authority (Gujarat)',
      applicable: 'Applicable',
      docs: 'Completion certificate, pump test logs, mock-drill register',
      renewalDate: '',
      inspectionCadence: 'Periodic Renewal + 6-Monthly Audit',
      status: 'Pending',
      notes: isHighRise
        ? 'High-rise / 100+ bed flag: confirm refuge areas & dual staircases.'
        : 'Confirm applicable FSC validity window with local authority.',
    },
    {
      id: 'NBC-2016',
      area: 'NBC 2016 & MoHFW 2026',
      title: 'Healthcare Fire & Life Safety Engineering Alignment',
      authority: 'Internal / Fire Consultant (NBC 2016 & 2026 Guidelines)',
      applicable: 'Applicable',
      docs: 'Compartmentation matrix, egress travel distance, MGPS isolation map',
      renewalDate: '',
      inspectionCadence: 'Pre-Commissioning & Annual',
      status: 'In Review',
      notes: 'Cross-check corridor widths, lift lobbies & evacuation chairs.',
    },
    {
      id: 'GPCB-BMW',
      area: 'GPCB & Biomedical Waste',
      title: 'CCA / CTE & BMW Authorization + Manifest Tracking',
      authority: 'Gujarat Pollution Control Board (GPCB)',
      applicable: 'Applicable',
      docs: 'CBWTF agreement, ETP/STP details, color-coded segregation SOP',
      renewalDate: '',
      inspectionCadence: 'Annual / Validity-Linked',
      status: 'Pending',
      notes: 'Link barcoded bag/manifest logs with infection control team.',
    },
    {
      id: 'CEA-REG',
      area: 'Clinical Establishment',
      title: 'Clinical Establishment Registration / State Act Filing',
      authority: 'District / State Health Authority',
      applicable: 'Applicable',
      docs: 'Bed-wise staffing matrix, qualified RMO/specialist roster, NOCs',
      renewalDate: '',
      inspectionCadence: 'Per State Act Cycle',
      status: 'Pending',
      notes: 'Align bed count with sanctioned FSI and specialty scope.',
    },
    {
      id: 'MGPS-SAFETY',
      area: 'Medical Gas (MGPS)',
      title: 'Oxygen / Vacuum Manifold Safety & Pressure Testing',
      authority: 'PESO (if bulk LMO) / Biomedical Engineering',
      applicable: 'Applicable',
      docs: 'Hydro/pneumatic test certificates, alarm panel wiring, zone maps',
      renewalDate: '',
      inspectionCadence: 'Quarterly Pressure & Alarm Check',
      status: 'In Review',
      notes: 'Required for ICU, HDU, OT, emergency & dialysis bays.',
    },
    {
      id: 'AERB-RAD',
      area: 'AERB Radiation',
      title: 'X-Ray / C-Arm / CT / Cath-Lab / Radiotherapy Approval',
      authority: 'Atomic Energy Regulatory Board (e-LORA)',
      applicable: hasImaging ? 'Applicable' : 'Not Applicable',
      docs: 'Shielding layout, TLD badges, RSO appointment, QA reports',
      renewalDate: '',
      inspectionCadence: 'QA & License Validity Cycle',
      status: 'Pending',
      notes: 'Toggle Not Applicable if facility has zero ionizing equipment.',
    },
    {
      id: 'PCPNDT-USG',
      area: 'PCPNDT',
      title: 'Ultrasound / Antenatal Imaging Registration',
      authority: 'Appropriate Authority (District / Municipal)',
      applicable:
        speciality === 'Mother & Child' || hasImaging
          ? 'Applicable'
          : 'Not Applicable',
      docs: 'Form F registers, radiologist credentials, machine serials',
      renewalDate: '',
      inspectionCadence: '5-Year / State Renewal',
      status: 'Pending',
      notes: 'Mandatory prior to operating USG machines.',
    },
    {
      id: 'PHARM-FDA',
      area: 'Pharmacy / Drug Licence',
      title: 'Hospital Pharmacy & Retail Drug Licence',
      authority: 'Food & Drug Control Administration (FDCA Gujarat)',
      applicable: 'Applicable',
      docs: 'Registered pharmacist cert., cold-chain logs, plan layout',
      renewalDate: '',
      inspectionCadence: '5-Year / Retention Fee',
      status: 'Pending',
      notes: 'Separate storage rules for narcotics/schedule-H drugs if stocked.',
    },
    {
      id: 'LIFT-ELEC',
      area: 'Lift & Electrical Safety',
      title: 'Stretcher Lift Licence & HT/LT Electrical Inspector NOC',
      authority: 'Chief Electrical Inspector / Lift Inspectorate',
      applicable: 'Applicable',
      docs: 'Load test certs., earthing resistance, DG synchronization logs',
      renewalDate: '',
      inspectionCadence: 'Annual / Statutory Inspection',
      status: 'Pending',
      notes: 'Verify stretcher/bed-lift clear cabin dimensions.',
    },
    {
      id: 'ACCESS-DIV',
      area: 'Accessibility (RPwD)',
      title: 'Divyangjan-Friendly Ramps, Tactile Paths & Toilets',
      authority: 'Municipal Plan Scrutiny / Accessibility Audit',
      applicable: 'Applicable',
      docs: 'Ramp gradient specs, wheelchair turning radius, signage',
      renewalDate: '',
      inspectionCadence: 'Pre-Occupancy Check',
      status: 'In Review',
      notes: 'Matches universal design requirements for OPD & diagnostics.',
    },
    {
      id: 'BLOOD-BANK',
      area: 'Blood Bank / Storage',
      title: 'Blood Centre / Storage Unit Licence',
      authority: 'CDSCO / State FDA',
      applicable: hasBloodBank ? 'Applicable' : 'Not Applicable',
      docs: 'Component lab specs, temp-mapped refrigerators, MO/tech roster',
      renewalDate: '',
      inspectionCadence: 'Renewal Cycle',
      status: 'Pending',
      notes: 'Applicable for larger tertiary or oncology centres.',
    },
  ];
}

function getDaysRemaining(dateStr) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function FireStatutoryTracker({ project }) {
  const { profile, markModulesReconciled } = useHospitalStore();
  const snap = computeDerivedSnapshot(profile);
  const floors = Number(profile?.floors) || 4;
  const projectMode = profile?.projectMode || 'greenfield';

  const storageKey = `innovate-fire-stat-${project?.id || profile?.projectName || 'default'}`;

  const [records, setRecords] = useState(() =>
    buildInitialRecords(snap.beds, floors, profile.speciality, projectMode)
  );
  const [fireChecks, setFireChecks] = useState(() =>
    FIRE_SYSTEM_CHECKS.reduce((acc, label) => ({ ...acc, [label]: false }), {})
  );
  const [areaFilter, setAreaFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.records) && parsed.records.length > 0) {
          setRecords(parsed.records);
        }
        if (parsed?.fireChecks && typeof parsed.fireChecks === 'object') {
          setFireChecks((prev) => ({ ...prev, ...parsed.fireChecks }));
        }
      }
    } catch {
      // Ignore malformed storage entries
    } finally {
      setHydrated(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({ records, fireChecks })
      );
    } catch {
      // Ignore quota errors
    }
  }, [records, fireChecks, storageKey, hydrated]);

  const updateRecord = (id, patch) => {
    setRecords((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const areas = useMemo(
    () => ['ALL', ...Array.from(new Set(records.map((r) => r.area)))],
    [records]
  );

  const summary = useMemo(() => {
    const active = records.filter((r) => r.applicable !== 'Not Applicable');
    const approved = active.filter((r) => r.status === 'Approved').length;
    const dueSoon = active.filter((r) => {
      const days = getDaysRemaining(r.renewalDate);
      return r.status === 'Renewal Due' || (days !== null && days <= 45);
    }).length;
    const fireDone = Object.values(fireChecks).filter(Boolean).length;
    return {
      totalActive: active.length,
      approved,
      dueSoon,
      fireDone,
      fireTotal: FIRE_SYSTEM_CHECKS.length,
    };
  }, [records, fireChecks]);

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((row) => {
      if (areaFilter !== 'ALL' && row.area !== areaFilter) return false;
      if (!q) return true;
      return (
        row.id.toLowerCase().includes(q) ||
        row.title.toLowerCase().includes(q) ||
        row.authority.toLowerCase().includes(q) ||
        row.area.toLowerCase().includes(q)
      );
    });
  }, [records, areaFilter, query]);

  const exportCsv = () => {
    const headers = [
      'ID',
      'Area',
      'Requirement',
      'Authority',
      'Applicability',
      'Status',
      'RenewalDate',
      'InspectionCadence',
      'RequiredDocs',
      'Notes',
    ];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [
      headers.join(','),
      ...records.map((r) =>
        [
          r.id,
          r.area,
          r.title,
          r.authority,
          r.applicable,
          r.status,
          r.renewalDate,
          r.inspectionCadence,
          r.docs,
          r.notes,
        ]
          .map(esc)
          .join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Gujarat-Fire-Statutory-${snap.beds}Beds.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 text-[#0A0F1C]">
      {/* HEADER */}
      <div className="bg-[#0A0F1C] text-white border border-slate-800 rounded-sm p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C6A85A]">
            <Flame className="w-4 h-4" />
            <span>Gujarat Fire &amp; Life Safety + Statutory Tracker</span>
          </div>
          <h3 className="text-xl font-bold tracking-tight mt-1">
            {profile.city || 'Gujarat'} &bull; {snap.beds} Beds &bull; {floors} Floors ({projectMode})
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Aligned to NBC 2016, MoHFW 2026 healthcare fire guidance, and Gujarat approval/renewal workflows.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="px-3.5 py-2.5 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase text-slate-400">Approved</span>
            <span className="font-mono text-lg font-bold text-emerald-400">
              {summary.approved}/{summary.totalActive}
            </span>
          </div>
          <div className="px-3.5 py-2.5 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase text-slate-400">Renewal / Due</span>
            <span className="font-mono text-lg font-bold text-rose-400">
              {summary.dueSoon}
            </span>
          </div>
          <div className="px-3.5 py-2.5 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase text-slate-400">Fire Systems</span>
            <span className="font-mono text-lg font-bold text-[#00A8A8]">
              {summary.fireDone}/{summary.fireTotal}
            </span>
          </div>
        </div>
      </div>

      {/* FIRE & LIFE SAFETY ENGINEERING CHECKLIST */}
      <div className="bg-white border border-slate-200 rounded-sm p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#0A0F1C] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#00A8A8]" />
            Hospital Fire &amp; Life Safety Readiness Checks
          </h4>
          <span className="font-mono text-[10px] uppercase text-slate-500">
            Includes mock drills, MGPS shut-offs &amp; evacuation
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {FIRE_SYSTEM_CHECKS.map((label) => {
            const checked = Boolean(fireChecks[label]);
            return (
              <label
                key={label}
                className={`p-3 rounded-sm border text-xs flex items-start gap-2.5 cursor-pointer transition-colors ${
                  checked
                    ? 'bg-[#00A8A8]/10 border-[#00A8A8] text-[#0A0F1C] font-medium'
                    : 'bg-[#F4F6F9] border-slate-200 text-slate-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) =>
                    setFireChecks((prev) => ({ ...prev, [label]: e.target.checked }))
                  }
                  className="mt-0.5 accent-[#00A8A8]"
                />
                <span>{label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white border border-slate-200 rounded-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search NOC, authority, scope..."
              className="w-full pl-8 pr-3 py-2 text-xs bg-[#F4F6F9] border border-slate-300 rounded-sm focus:bg-white focus:outline-none focus:border-[#00A8A8]"
            />
          </div>
          <select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            aria-label="Filter by statutory domain"
            className="px-3 py-2 text-xs bg-[#F4F6F9] border border-slate-300 rounded-sm"
          >
            {areas.map((a) => (
              <option key={a} value={a}>
                {a === 'ALL' ? 'All Statutory Domains' : a}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {typeof markModulesReconciled === 'function' && (
            <button
              type="button"
              onClick={markModulesReconciled}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-mono uppercase bg-[#00A8A8]/15 text-[#006d6d] border border-[#00A8A8]/40 rounded-sm font-bold"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Reconcile Profile
            </button>
          )}
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-mono uppercase bg-[#0A0F1C] text-white rounded-sm font-bold"
          >
            <Download className="w-3.5 h-3.5 text-[#C6A85A]" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => {
              const fresh = buildInitialRecords(
                snap.beds,
                floors,
                profile.speciality,
                projectMode
              );
              setRecords(fresh);
              setFireChecks(
                FIRE_SYSTEM_CHECKS.reduce((acc, label) => ({ ...acc, [label]: false }), {})
              );
              window.localStorage.removeItem(storageKey);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-mono uppercase border border-slate-300 text-slate-600 rounded-sm hover:border-[#0A0F1C]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* STATUTORY APPROVALS TABLE */}
      <div className="bg-white border border-slate-200 rounded-sm overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse min-w-[920px]">
          <thead>
            <tr className="bg-[#F4F6F9] border-b border-slate-200 font-mono text-[10px] uppercase tracking-wider text-slate-600">
              <th className="py-3 px-3.5">Domain / ID</th>
              <th className="py-3 px-3.5">Approval &amp; Authority</th>
              <th className="py-3 px-3.5">Applicability</th>
              <th className="py-3 px-3.5">Status</th>
              <th className="py-3 px-3.5">Renewal / Expiry</th>
              <th className="py-3 px-3.5">Docs &amp; Cadence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredRecords.map((row) => {
              const days = getDaysRemaining(row.renewalDate);
              return (
                <tr key={row.id} className="align-top hover:bg-slate-50/70">
                  <td className="py-3.5 px-3.5 font-mono whitespace-nowrap">
                    <div className="font-bold text-[#0A0F1C]">{row.id}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{row.area}</div>
                  </td>
                  <td className="py-3.5 px-3.5 max-w-[260px]">
                    <div className="font-semibold text-[#0A0F1C]">{row.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{row.authority}</div>
                    <div className="text-[11px] text-slate-600 mt-1">{row.notes}</div>
                  </td>
                  <td className="py-3.5 px-3.5">
                    <select
                      value={row.applicable}
                      onChange={(e) =>
                        updateRecord(row.id, { applicable: e.target.value })
                      }
                      className="px-2 py-1.5 bg-[#F4F6F9] border border-slate-300 rounded-sm text-[11px]"
                    >
                      <option value="Applicable">Applicable</option>
                      <option value="Review Required">Review Required</option>
                      <option value="Not Applicable">Not Applicable</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-3.5">
                    <select
                      value={row.status}
                      disabled={row.applicable === 'Not Applicable'}
                      onChange={(e) => updateRecord(row.id, { status: e.target.value })}
                      className={`px-2 py-1.5 border rounded-sm text-[11px] font-semibold ${
                        STATUS_STYLE[row.status] || 'bg-white border-slate-300'
                      }`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Review">In Review</option>
                      <option value="Approved">Approved</option>
                      <option value="Renewal Due">Renewal Due</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-3.5 space-y-1">
                    <input
                      type="date"
                      value={row.renewalDate}
                      onChange={(e) =>
                        updateRecord(row.id, { renewalDate: e.target.value })
                      }
                      className="px-2 py-1 bg-[#F4F6F9] border border-slate-300 rounded-sm text-[11px] font-mono"
                    />
                    {days !== null && (
                      <div
                        className={`flex items-center gap-1 font-mono text-[10px] ${
                          days <= 45 ? 'text-rose-700 font-bold' : 'text-slate-500'
                        }`}
                      >
                        <CalendarClock className="w-3 h-3" />
                        <span>{days < 0 ? `${Math.abs(days)}d overdue` : `${days}d left`}</span>
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-3.5 max-w-[230px]">
                    <div className="text-[11px] text-slate-700">{row.docs}</div>
                    <div className="font-mono text-[10px] text-[#008080] mt-1">
                      {row.inspectionCadence}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* DISCLAIMER */}
      <div className="bg-white border border-slate-200 rounded-sm p-4 flex items-start gap-2.5 text-[11px] text-slate-600">
        <AlertTriangle className="w-4 h-4 text-[#C6A85A] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Regulatory Note:</strong> Applicability flags are preliminary rules-based guides and do not substitute for official Gujarat Fire Safety portal determination, municipal/GDCR scrutiny, AERB/CDSCO licensing, or legal review.
        </p>
      </div>
    </div>
  );
}