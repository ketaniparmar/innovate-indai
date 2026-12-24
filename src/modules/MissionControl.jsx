'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useHospitalStore, computeDerivedSnapshot } from '@/lib/store';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Flame,
  Layers,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

const CORPORATE_URL = 'https://www.hospitalprojectconsultancy.com';

const NABH_STATUS_SCORE = {
  Compliant: 1,
  'Partially Compliant': 0.5,
  'Non-Compliant': 0,
};

const formatCrores = (value) => {
  const num = Number(value);
  if (!num || Number.isNaN(num)) return '—';
  const crores = num / 10000000;
  return `₹${crores.toFixed(crores >= 10 ? 1 : 2)} Cr`;
};

function getDaysRemaining(dateStr) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function MissionControl({ project, onNavigateTab }) {
  const { profile, dprTier, staleFlags, markModulesReconciled } = useHospitalStore();
  const snap = computeDerivedSnapshot(profile);

  const nabhKey = `innovate-nabh-6th-${project?.id || profile?.projectName || 'default'}`;
  const fireKey = `innovate-fire-stat-${project?.id || profile?.projectName || 'default'}`;
  const boqKey = `innovate-smart-boq-${project?.id || profile?.projectName || 'default'}`;

  const [telemetry, setTelemetry] = useState({
    nabhPct: null,
    nabhGaps: null,
    nabhCritical: null,
    fireApproved: null,
    fireActive: null,
    fireDueSoon: null,
    boqTotal: null,
    boqApproved: null,
    boqCount: null,
  });

  useEffect(() => {
    try {
      const next = {
        nabhPct: null,
        nabhGaps: null,
        nabhCritical: null,
        fireApproved: null,
        fireActive: null,
        fireDueSoon: null,
        boqTotal: null,
        boqApproved: null,
        boqCount: null,
      };

      const rawNabh = window.localStorage.getItem(nabhKey);
      if (rawNabh) {
        const rows = JSON.parse(rawNabh);
        if (Array.isArray(rows) && rows.length > 0) {
          const applicable = rows.filter((r) => r.applicability === 'Applicable');
          const sum = applicable.reduce(
            (acc, r) => acc + (NABH_STATUS_SCORE[r.status] ?? 0),
            0
          );
          next.nabhPct =
            applicable.length > 0 ? Math.round((sum / applicable.length) * 100) : 100;
          next.nabhGaps = applicable.filter((r) => r.status !== 'Compliant').length;
          next.nabhCritical = applicable.filter(
            (r) => r.status !== 'Compliant' && r.risk === 'Critical'
          ).length;
        }
      }

      const rawFire = window.localStorage.getItem(fireKey);
      if (rawFire) {
        const parsed = JSON.parse(rawFire);
        if (Array.isArray(parsed?.records) && parsed.records.length > 0) {
          const active = parsed.records.filter((r) => r.applicable !== 'Not Applicable');
          next.fireActive = active.length;
          next.fireApproved = active.filter((r) => r.status === 'Approved').length;
          next.fireDueSoon = active.filter((r) => {
            const d = getDaysRemaining(r.renewalDate);
            return r.status === 'Renewal Due' || (d !== null && d <= 45);
          }).length;
        }
      }

      const rawBoq = window.localStorage.getItem(boqKey);
      if (rawBoq) {
        const lines = JSON.parse(rawBoq);
        if (Array.isArray(lines) && lines.length > 0) {
          next.boqCount = lines.length;
          next.boqTotal = lines.reduce((s, r) => s + (Number(r.total) || 0), 0);
          next.boqApproved = lines.filter((r) => r.status === 'Approved').length;
        }
      }

      setTelemetry(next);
    } catch {
      // Ignore malformed storage entries
    }
  }, [nabhKey, fireKey, boqKey, staleFlags]);

  const alerts = useMemo(() => {
    const list = [];
    if (staleFlags?.boq || staleFlags?.compliance || staleFlags?.funding) {
      list.push({
        severity: 'Warning',
        title: 'Profile changed since last module review',
        detail: 'Reconcile Smart BOQ, NABH 6.0 Readiness, and Loan underwriting before finalizing.',
        tab: 'boq',
      });
    }
    if (snap.nabhAreaGapSqFt > 0) {
      list.push({
        severity: 'High',
        title: `Built-up area is ${snap.nabhAreaGapSqFt.toLocaleString('en-IN')} sq.ft below norm`,
        detail: `Current ${snap.sqFtPerBed} sq.ft/bed vs. recommended baseline for ${profile.speciality}.`,
        tab: 'compliance',
      });
    }
    if ((telemetry.nabhCritical ?? 0) > 0) {
      list.push({
        severity: 'High',
        title: `${telemetry.nabhCritical} critical NABH 6.0 CAPA item(s) open`,
        detail: 'Assign owners, evidence references, and target closure dates in NABH Readiness.',
        tab: 'compliance',
      });
    }
    if ((telemetry.fireDueSoon ?? 0) > 0) {
      list.push({
        severity: 'Warning',
        title: `${telemetry.fireDueSoon} Gujarat Fire / Statutory renewal(s) due or within 45 days`,
        detail: 'Verify inspection logs and renewal dates in the Fire & Statutory tracker.',
        tab: 'compliance',
      });
    }
    if (list.length === 0) {
      list.push({
        severity: 'Info',
        title: 'Baseline profile synced across modules',
        detail: 'No open stale flags or critical area deficits detected in local snapshot.',
        tab: 'simulator',
      });
    }
    return list;
  }, [staleFlags, snap, profile.speciality, telemetry]);

  const jumpTo = (tabId) => {
    if (typeof onNavigateTab === 'function') {
      onNavigateTab(tabId);
    }
  };

  return (
    <div className="space-y-6 text-[#0A0F1C]">
      {/* PROJECT PROFILE HEADER */}
      <div className="bg-[#0A0F1C] text-white border border-slate-800 rounded-sm p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#00A8A8]">
            <Building2 className="w-4 h-4" />
            <span>Hospital Project Dashboard &bull; {dprTier === 'detailed' ? 'Detailed DPR Scope' : 'Preliminary DPR Scope'}</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight mt-1">
            {profile.projectName}
          </h3>
          <p className="font-mono text-xs text-slate-400 mt-1">
            {profile.city || 'Gujarat'} ({profile.cityTier}) &bull; {snap.beds} Beds &bull;{' '}
            {profile.speciality} &bull; {profile.projectMode}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {(staleFlags?.boq || staleFlags?.compliance || staleFlags?.funding) &&
            typeof markModulesReconciled === 'function' && (
              <button
                type="button"
                onClick={markModulesReconciled}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#00A8A8]/15 text-[#00A8A8] border border-[#00A8A8]/40 font-mono text-[11px] font-bold uppercase"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Clear Stale Flags
              </button>
            )}
          <Link
            href="/ai-dpr-generator"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-slate-900 border border-slate-700 text-white font-mono text-[11px] uppercase hover:border-[#C6A85A]"
          >
            <span>DPR Scope</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#C6A85A]" />
          </Link>
          <a
            href={`${CORPORATE_URL}/contact?intent=turnkey-consultancy`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#C6A85A] text-[#0A0F1C] font-mono text-[11px] font-bold uppercase"
          >
            <span>Consultancy Desk</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* LIVE KPI TILES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase text-slate-500">
            <span>Project Budget (CapEx)</span>
            <Layers className="w-4 h-4 text-[#C6A85A]" />
          </div>
          <div className="font-mono text-2xl font-bold text-[#0A0F1C] mt-2">
            {telemetry.boqTotal ? formatCrores(telemetry.boqTotal) : formatCrores(snap.totalCapex)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {telemetry.boqTotal
              ? `BOQ (${telemetry.boqApproved ?? 0}/${telemetry.boqCount ?? 0} approved)`
              : `Built-up: ${snap.builtUpAreaSqFt.toLocaleString('en-IN')} sq.ft`}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase text-slate-500">
            <span>NABH 6.0 Readiness</span>
            <ShieldCheck className="w-4 h-4 text-[#00A8A8]" />
          </div>
          <div className="font-mono text-2xl font-bold text-[#008080] mt-2">
            {telemetry.nabhPct !== null ? `${telemetry.nabhPct}%` : 'Baseline'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {telemetry.nabhGaps !== null
              ? `${telemetry.nabhGaps} open gap(s) • ${telemetry.nabhCritical ?? 0} critical`
              : 'Open NABH & Audit to log CAPA'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase text-slate-500">
            <span>Fire &amp; Statutory NOCs</span>
            <Flame className="w-4 h-4 text-amber-600" />
          </div>
          <div className="font-mono text-2xl font-bold text-[#0A0F1C] mt-2">
            {telemetry.fireActive !== null
              ? `${telemetry.fireApproved ?? 0}/${telemetry.fireActive}`
              : 'Pending'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {telemetry.fireDueSoon !== null
              ? `${telemetry.fireDueSoon} renewal/due alert(s)`
              : 'Gujarat Fire & NBC 2016 tracker'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-sm p-4 shadow-sm">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase text-slate-500">
            <span>Capacity &amp; Staffing</span>
            <Activity className="w-4 h-4 text-[#0A0F1C]" />
          </div>
          <div className="font-mono text-2xl font-bold text-[#0A0F1C] mt-2">
            {snap.totalFte} FTE
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            ~{snap.dailyOpd} OPD/day &bull; {profile.floors || 4} floors
          </div>
        </div>
      </div>

      {/* INTELLIGENCE ALERTS & QUICK NAVIGATION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-sm p-5 shadow-sm space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#0A0F1C] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#C6A85A]" />
            Project Intelligence &amp; Action Queue
          </h4>
          {alerts.map((alert, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-sm bg-[#F4F6F9] border border-slate-200 flex items-start justify-between gap-3"
            >
              <div>
                <div className="text-xs font-bold text-[#0A0F1C]">{alert.title}</div>
                <div className="text-[11px] text-slate-600 mt-0.5">{alert.detail}</div>
              </div>
              <button
                type="button"
                onClick={() => jumpTo(alert.tab)}
                className="px-2.5 py-1 rounded-sm bg-white border border-slate-300 font-mono text-[10px] uppercase font-bold text-[#0A0F1C] hover:border-[#00A8A8] shrink-0"
              >
                Open
              </button>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-sm p-5 shadow-sm space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#0A0F1C] flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#00A8A8]" />
            Execution Workstreams
          </h4>
          {[
            { id: 'simulator', label: 'Financial War Room & DSCR Stress Test' },
            { id: 'boq', label: 'Smart BOQ & Rate Reconciliation' },
            { id: 'compliance', label: 'NABH 6.0 Readiness & Gujarat Fire NOCs' },
            { id: 'funding', label: 'Bank Loan Approval & Capital Stack' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => jumpTo(item.id)}
              className="w-full p-3 rounded-sm bg-[#F4F6F9] border border-slate-200 hover:border-[#00A8A8] text-left flex items-center justify-between text-xs font-semibold text-[#0A0F1C] transition-colors"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#008080]" />
                {item.label}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}