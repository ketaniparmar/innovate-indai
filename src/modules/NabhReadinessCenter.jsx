'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useHospitalStore, computeDerivedSnapshot } from '@/lib/store';
import {
  ShieldCheck,
  Search,
  Download,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  FolderCheck,
} from 'lucide-react';

const CHAPTERS = [
  { id: 'AAC', code: 'Ch. 1', title: 'Access, Assessment and Continuity of Care', weight: 10 },
  { id: 'COP', code: 'Ch. 2', title: 'Care of Patients', weight: 12 },
  { id: 'MOM', code: 'Ch. 3', title: 'Management of Medication', weight: 10 },
  { id: 'PRE', code: 'Ch. 4', title: 'Patient Rights and Education', weight: 8 },
  { id: 'HIC', code: 'Ch. 5', title: 'Hospital Infection Control', weight: 12 },
  { id: 'PSQ', code: 'Ch. 6', title: 'Patient Safety and Quality Improvement', weight: 10 },
  { id: 'ROM', code: 'Ch. 7', title: 'Responsibilities of Management', weight: 8 },
  { id: 'FMS', code: 'Ch. 8', title: 'Facility Management and Safety', weight: 12 },
  { id: 'HRM', code: 'Ch. 9', title: 'Human Resource Management', weight: 8 },
  { id: 'IMS', code: 'Ch. 10', title: 'Information Management System', weight: 8 },
];

const INITIAL_ITEMS = [
  {
    id: 'AAC-01',
    chapterId: 'AAC',
    ref: 'NABH 6th Ed. Ch. 1 (Ref.)',
    title: 'Triage, admission criteria & continuity handoff SOPs',
    core: true,
    applicability: 'Applicable',
    status: 'Partially Compliant',
    risk: 'High',
    department: 'Emergency & IPD',
    owner: '',
    targetDate: '',
    evidenceRef: '',
    capa: 'Standardize ER-to-ICU transfer checklist & turnaround log.',
    reassessment: 'Pending',
  },
  {
    id: 'COP-01',
    chapterId: 'COP',
    ref: 'NABH 6th Ed. Ch. 2 (Ref.)',
    title: 'High-risk clinical care & ICU/OT monitoring protocols',
    core: true,
    applicability: 'Applicable',
    status: 'Non-Compliant',
    risk: 'Critical',
    department: 'ICU & Modular OT',
    owner: '',
    targetDate: '',
    evidenceRef: '',
    capa: 'Finalize sedation, ventilator & surgical safety sign-off sheets.',
    reassessment: 'Not Started',
  },
  {
    id: 'MOM-01',
    chapterId: 'MOM',
    ref: 'NABH 6th Ed. Ch. 3 (Ref.)',
    title: 'LASA/high-alert storage, cold-chain & expiry alerts',
    core: true,
    applicability: 'Applicable',
    status: 'Partially Compliant',
    risk: 'High',
    department: 'Pharmacy',
    owner: '',
    targetDate: '',
    evidenceRef: '',
    capa: 'Enable batch-expiry audit register & refrigerator temp logs.',
    reassessment: 'Pending',
  },
  {
    id: 'PRE-01',
    chapterId: 'PRE',
    ref: 'NABH 6th Ed. Ch. 4 (Ref.)',
    title: 'Informed consent, tariff transparency & grievance redressal',
    core: false,
    applicability: 'Applicable',
    status: 'Compliant',
    risk: 'Medium',
    department: 'Medical Admin',
    owner: '',
    targetDate: '',
    evidenceRef: 'SOP-PRE-04.pdf',
    capa: '',
    reassessment: 'Verified',
  },
  {
    id: 'HIC-01',
    chapterId: 'HIC',
    ref: 'NABH 6th Ed. Ch. 5 (Ref.)',
    title: 'HICC governance, BMW segregation & antimicrobial stewardship',
    core: true,
    applicability: 'Applicable',
    status: 'Partially Compliant',
    risk: 'Critical',
    department: 'Infection Control',
    owner: '',
    targetDate: '',
    evidenceRef: '',
    capa: 'Align CSSD sterile barrier logs & hand-hygiene audits.',
    reassessment: 'Pending',
  },
  {
    id: 'PSQ-01',
    chapterId: 'PSQ',
    ref: 'NABH 6th Ed. Ch. 6 (Ref.)',
    title: 'KPI tracking, incident reporting & root-cause CAPA loop',
    core: true,
    applicability: 'Applicable',
    status: 'Non-Compliant',
    risk: 'High',
    department: 'Quality Cell',
    owner: '',
    targetDate: '',
    evidenceRef: '',
    capa: 'Configure monthly mortality, HAI & medication-error review.',
    reassessment: 'Not Started',
  },
  {
    id: 'ROM-01',
    chapterId: 'ROM',
    ref: 'NABH 6th Ed. Ch. 7 (Ref.)',
    title: 'Governance charter, statutory licenses & ethics oversight',
    core: false,
    applicability: 'Applicable',
    status: 'Partially Compliant',
    risk: 'High',
    department: 'Board / Trust',
    owner: '',
    targetDate: '',
    evidenceRef: '',
    capa: 'Track CEA, GPCB, AERB & renewal dates in central register.',
    reassessment: 'Pending',
  },
  {
    id: 'FMS-01',
    chapterId: 'FMS',
    ref: 'NABH 6th Ed. Ch. 8 (Ref.)',
    title: 'MGPS manifold safety, biomedical calibration & fire drills',
    core: true,
    applicability: 'Applicable',
    status: 'Non-Compliant',
    risk: 'Critical',
    department: 'Biomedical & Engg.',
    owner: '',
    targetDate: '',
    evidenceRef: '',
    capa: 'Attach PPM certificates, valve maps & mock-drill records.',
    reassessment: 'Not Started',
  },
  {
    id: 'HRM-01',
    chapterId: 'HRM',
    ref: 'NABH 6th Ed. Ch. 9 (Ref.)',
    title: 'Credentialing, privileging, BLS/ACLS & staff health checks',
    core: false,
    applicability: 'Applicable',
    status: 'Partially Compliant',
    risk: 'Medium',
    department: 'HR & Nursing',
    owner: '',
    targetDate: '',
    evidenceRef: '',
    capa: 'Verify registration renewals & occupational vaccination logs.',
    reassessment: 'Pending',
  },
  {
    id: 'IMS-01',
    chapterId: 'IMS',
    ref: 'NABH 6th Ed. Ch. 10 (Ref.)',
    title: 'Medical records retention, access control & ABDM readiness',
    core: false,
    applicability: 'Applicable',
    status: 'Partially Compliant',
    risk: 'Medium',
    department: 'MRD & IT',
    owner: '',
    targetDate: '',
    evidenceRef: '',
    capa: 'Document backup cadence, downtime SOP & consent archiving.',
    reassessment: 'Pending',
  },
];

const STATUS_SCORE = {
  Compliant: 1,
  'Partially Compliant': 0.5,
  'Non-Compliant': 0,
};

const STATUS_BADGE = {
  Compliant: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Partially Compliant': 'bg-amber-50 text-amber-800 border-amber-200',
  'Non-Compliant': 'bg-rose-50 text-rose-800 border-rose-200',
};

export default function NabhReadinessCenter({ project }) {
  const { profile, markModulesReconciled } = useHospitalStore();
  const snap = computeDerivedSnapshot(profile);
  const storageKey = `innovate-nabh-6th-${project?.id || profile?.projectName || 'default'}`;

  const [items, setItems] = useState(INITIAL_ITEMS);
  const [selectedChapter, setSelectedChapter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(parsed);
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
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items, storageKey, hydrated]);

  const updateItem = (id, patch) => {
    setItems((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const chapterMetrics = useMemo(() => {
    return CHAPTERS.map((ch) => {
      const rows = items.filter(
        (r) => r.chapterId === ch.id && r.applicability === 'Applicable'
      );
      const total = rows.length;
      const scoreSum = rows.reduce((acc, r) => acc + (STATUS_SCORE[r.status] ?? 0), 0);
      const pct = total > 0 ? Math.round((scoreSum / total) * 100) : 100;
      const openGaps = rows.filter((r) => r.status !== 'Compliant').length;
      const missingEvidence = rows.filter((r) => !r.evidenceRef.trim()).length;
      return { ...ch, total, pct, openGaps, missingEvidence };
    });
  }, [items]);

  const summary = useMemo(() => {
    const applicable = items.filter((r) => r.applicability === 'Applicable');
    const totalScore = applicable.reduce(
      (acc, r) => acc + (STATUS_SCORE[r.status] ?? 0),
      0
    );
    const readinessPct =
      applicable.length > 0 ? Math.round((totalScore / applicable.length) * 100) : 100;
    const openGaps = applicable.filter((r) => r.status !== 'Compliant').length;
    const criticalOpen = applicable.filter(
      (r) => r.status !== 'Compliant' && r.risk === 'Critical'
    ).length;
    const evidenceCount = applicable.filter((r) => r.evidenceRef.trim().length > 0).length;
    return {
      readinessPct,
      openGaps,
      criticalOpen,
      evidenceCount,
      applicableCount: applicable.length,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((row) => {
      if (selectedChapter !== 'ALL' && row.chapterId !== selectedChapter) return false;
      if (statusFilter !== 'ALL' && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.id.toLowerCase().includes(q) ||
        row.title.toLowerCase().includes(q) ||
        row.department.toLowerCase().includes(q) ||
        row.owner.toLowerCase().includes(q)
      );
    });
  }, [items, selectedChapter, statusFilter, query]);

  const exportCsv = () => {
    const headers = [
      'ID',
      'Chapter',
      'Reference',
      'Requirement',
      'Core',
      'Applicability',
      'Status',
      'Risk',
      'Department',
      'Owner',
      'TargetDate',
      'EvidenceRef',
      'CAPA',
      'Reassessment',
    ];
    const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [
      headers.join(','),
      ...items.map((r) =>
        [
          r.id,
          r.chapterId,
          r.ref,
          r.title,
          r.core ? 'Core' : 'Standard',
          r.applicability,
          r.status,
          r.risk,
          r.department,
          r.owner,
          r.targetDate,
          r.evidenceRef,
          r.capa,
          r.reassessment,
        ]
          .map(escape)
          .join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NABH-6th-Readiness-${snap.beds}Beds.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 text-[#0A0F1C]">
      {/* TOP KPI STRIP */}
      <div className="bg-[#0A0F1C] text-white border border-slate-800 rounded-sm p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#00A8A8]">
            <ShieldCheck className="w-4 h-4" />
            <span>NABH 6th Edition Readiness Centre (Eff. 1 Jan 2025)</span>
          </div>
          <h3 className="text-xl font-bold tracking-tight mt-1">
            {profile.projectName} &bull; {snap.beds} Beds ({profile.speciality})
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            10-chapter workflow mapping, evidence tracking, owner assignment, and CAPA closure.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          <div className="px-3.5 py-2.5 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase text-slate-400">Readiness</span>
            <span className="font-mono text-lg font-bold text-[#00A8A8]">
              {summary.readinessPct}%
            </span>
          </div>
          <div className="px-3.5 py-2.5 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase text-slate-400">Open Gaps</span>
            <span className="font-mono text-lg font-bold text-[#C6A85A]">
              {summary.openGaps}
            </span>
          </div>
          <div className="px-3.5 py-2.5 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase text-slate-400">Critical Risk</span>
            <span className="font-mono text-lg font-bold text-rose-400">
              {summary.criticalOpen}
            </span>
          </div>
          <div className="px-3.5 py-2.5 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase text-slate-400">Evidence</span>
            <span className="font-mono text-lg font-bold text-emerald-400">
              {summary.evidenceCount}/{summary.applicableCount}
            </span>
          </div>
        </div>
      </div>

      {/* CHAPTER READINESS GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {chapterMetrics.map((ch) => {
          const active = selectedChapter === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setSelectedChapter(active ? 'ALL' : ch.id)}
              className={`p-3.5 rounded-sm border text-left transition-colors ${
                active
                  ? 'bg-[#0A0F1C] text-white border-[#00A8A8]'
                  : 'bg-white text-[#0A0F1C] border-slate-200 hover:border-[#00A8A8]'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className={active ? 'text-[#00A8A8]' : 'text-slate-500'}>
                  {ch.code} &bull; {ch.id}
                </span>
                <span className="font-bold">{ch.pct}%</span>
              </div>
              <div className="text-xs font-semibold mt-1 line-clamp-2">{ch.title}</div>
              <div className="w-full h-1.5 bg-slate-200/70 rounded-sm overflow-hidden mt-2.5">
                <div className="h-full bg-[#00A8A8]" style={{ width: `${ch.pct}%` }} />
              </div>
            </button>
          );
        })}
      </div>

      {/* FILTER & ACTION TOOLBAR */}
      <div className="bg-white border border-slate-200 rounded-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[210px] flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID, department, owner..."
              className="w-full pl-8 pr-3 py-2 text-xs bg-[#F4F6F9] border border-slate-300 rounded-sm focus:bg-white focus:outline-none focus:border-[#00A8A8]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by compliance status"
            className="px-3 py-2 text-xs bg-[#F4F6F9] border border-slate-300 rounded-sm"
          >
            <option value="ALL">All Statuses</option>
            <option value="Compliant">Compliant</option>
            <option value="Partially Compliant">Partially Compliant</option>
            <option value="Non-Compliant">Non-Compliant</option>
          </select>

          {selectedChapter !== 'ALL' && (
            <button
              type="button"
              onClick={() => setSelectedChapter('ALL')}
              className="px-3 py-2 text-[11px] font-mono uppercase bg-slate-100 border border-slate-300 rounded-sm"
            >
              Clear {selectedChapter}
            </button>
          )}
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
              setItems(INITIAL_ITEMS);
              window.localStorage.removeItem(storageKey);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-mono uppercase border border-slate-300 text-slate-600 rounded-sm hover:border-[#0A0F1C]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* INTERACTIVE ASSESSMENT & CAPA TABLE */}
      <div className="bg-white border border-slate-200 rounded-sm overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse min-w-[980px]">
          <thead>
            <tr className="bg-[#F4F6F9] border-b border-slate-200 font-mono text-[10px] uppercase tracking-wider text-slate-600">
              <th className="py-3 px-3.5">ID / Ref</th>
              <th className="py-3 px-3.5">Requirement &amp; Dept</th>
              <th className="py-3 px-3.5">Applicability</th>
              <th className="py-3 px-3.5">Status</th>
              <th className="py-3 px-3.5">Owner &amp; Target</th>
              <th className="py-3 px-3.5">Evidence Ref</th>
              <th className="py-3 px-3.5">CAPA &amp; Reassessment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredItems.map((row) => (
              <tr key={row.id} className="align-top hover:bg-slate-50/70">
                <td className="py-3.5 px-3.5 font-mono whitespace-nowrap">
                  <div className="font-bold text-[#0A0F1C]">{row.id}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{row.ref}</div>
                  {row.core && (
                    <span className="inline-block mt-1 px-1.5 py-0.5 text-[9px] font-bold uppercase bg-[#C6A85A]/20 text-[#7c611c] rounded-sm">
                      Core Ref
                    </span>
                  )}
                </td>
                <td className="py-3.5 px-3.5 max-w-[240px]">
                  <div className="font-semibold text-[#0A0F1C] leading-snug">{row.title}</div>
                  <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5">
                    <ClipboardList className="w-3 h-3 text-[#008080]" />
                    <span>{row.department}</span>
                    <span className="text-slate-300">&bull;</span>
                    <span className="font-mono text-[10px]">{row.risk} Risk</span>
                  </div>
                </td>
                <td className="py-3.5 px-3.5">
                  <select
                    value={row.applicability}
                    onChange={(e) => updateItem(row.id, { applicability: e.target.value })}
                    className="px-2 py-1.5 bg-[#F4F6F9] border border-slate-300 rounded-sm text-[11px]"
                  >
                    <option value="Applicable">Applicable</option>
                    <option value="Not Applicable">Not Applicable</option>
                  </select>
                </td>
                <td className="py-3.5 px-3.5">
                  <select
                    value={row.status}
                    disabled={row.applicability !== 'Applicable'}
                    onChange={(e) => updateItem(row.id, { status: e.target.value })}
                    className={`px-2 py-1.5 border rounded-sm text-[11px] font-semibold ${
                      STATUS_BADGE[row.status] || 'bg-white border-slate-300'
                    }`}
                  >
                    <option value="Compliant">Compliant</option>
                    <option value="Partially Compliant">Partially Compliant</option>
                    <option value="Non-Compliant">Non-Compliant</option>
                  </select>
                </td>
                <td className="py-3.5 px-3.5 space-y-1.5">
                  <input
                    type="text"
                    value={row.owner}
                    onChange={(e) => updateItem(row.id, { owner: e.target.value })}
                    placeholder="Responsible person"
                    className="w-36 px-2 py-1 bg-[#F4F6F9] border border-slate-300 rounded-sm text-[11px]"
                  />
                  <input
                    type="date"
                    value={row.targetDate}
                    onChange={(e) => updateItem(row.id, { targetDate: e.target.value })}
                    className="w-36 px-2 py-1 bg-[#F4F6F9] border border-slate-300 rounded-sm text-[11px] font-mono block"
                  />
                </td>
                <td className="py-3.5 px-3.5">
                  <div className="flex items-center gap-1.5">
                    <FolderCheck className="w-3.5 h-3.5 text-[#008080] shrink-0" />
                    <input
                      type="text"
                      value={row.evidenceRef}
                      onChange={(e) => updateItem(row.id, { evidenceRef: e.target.value })}
                      placeholder="Policy / photo ref"
                      className="w-36 px-2 py-1 bg-[#F4F6F9] border border-slate-300 rounded-sm text-[11px]"
                    />
                  </div>
                </td>
                <td className="py-3.5 px-3.5 space-y-1.5 min-w-[210px]">
                  <input
                    type="text"
                    value={row.capa}
                    onChange={(e) => updateItem(row.id, { capa: e.target.value })}
                    placeholder="Corrective / preventive action"
                    className="w-full px-2 py-1 bg-[#F4F6F9] border border-slate-300 rounded-sm text-[11px]"
                  />
                  <select
                    value={row.reassessment}
                    onChange={(e) => updateItem(row.id, { reassessment: e.target.value })}
                    className="w-full px-2 py-1 bg-white border border-slate-300 rounded-sm text-[11px]"
                  >
                    <option value="Not Started">Reassessment: Not Started</option>
                    <option value="Pending">Reassessment: Pending</option>
                    <option value="Verified">Reassessment: Verified</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* GOVERNANCE NOTICE */}
      <div className="bg-white border border-slate-200 rounded-sm p-4 flex items-start gap-2.5 text-[11px] text-slate-600">
        <AlertTriangle className="w-4 h-4 text-[#C6A85A] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Governance Notice:</strong> Readiness scores are internal project-management indicators and do not constitute NABH accreditation or statutory approval. Official NABH 6th Edition standards publication rights require written permission from NABH; store only your internal mappings, evidence references, and audit notes.
        </p>
      </div>
    </div>
  );
}