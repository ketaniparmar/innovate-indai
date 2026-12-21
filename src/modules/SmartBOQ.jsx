'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useHospitalStore, computeDerivedSnapshot } from '@/lib/store';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  RefreshCw,
  Search,
  Layers,
  ShieldCheck,
} from 'lucide-react';

const CATEGORIES = [
  'ALL',
  'Civil',
  'Finishing',
  'Electrical',
  'HVAC',
  'MGPS',
  'Fire Fighting',
  'Plumbing',
  'IT & ELV',
  'Medical Equipment',
  'Furniture',
  'Other',
];

const STATUS_BADGE = {
  Draft: 'bg-slate-100 text-slate-700 border-slate-300',
  Quoted: 'bg-sky-50 text-sky-800 border-sky-200',
  Approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

const TIER_RATE_FACTOR = {
  'Tier 1 (Metro)': 1.18,
  'Tier 2 (Emerging)': 1.0,
  'Tier 3 (Rural)': 0.88,
};

function buildBoqLines(snap, profile) {
  const beds = snap.beds;
  const area = snap.builtUpAreaSqFt;
  const factor = TIER_RATE_FACTOR[profile?.cityTier] || 1.0;
  const modeFactor = profile?.projectMode === 'brownfield' ? 0.72 : 1.0;
  const refDate = '2026-Q4 Benchmark';

  const icuCount = Math.max(4, Math.round(beds * 0.2));
  const otCount = Math.max(1, Math.ceil(beds / 35));

  const raw = [
    {
      code: 'BOQ-CIV-01',
      category: 'Civil',
      spec: 'Excavation, RCC structure & slab works',
      unit: 'sq.ft',
      qty: area,
      baseRate: 1350 * factor * modeFactor,
      source: 'CPWD / Gujarat Benchmark',
      gstPct: 18,
      installPct: 0,
      vendorQuote: '',
      status: 'Draft',
    },
    {
      code: 'BOQ-FIN-01',
      category: 'Finishing',
      spec: 'Anti-skid vinyl/epoxy flooring, cleanroom panels & ceilings',
      unit: 'sq.ft',
      qty: Math.round(area * 0.85),
      baseRate: 420 * factor,
      source: 'Turnkey Interior Index',
      gstPct: 18,
      installPct: 8,
      vendorQuote: '',
      status: 'Draft',
    },
    {
      code: 'BOQ-ELC-01',
      category: 'Electrical',
      spec: 'HT/LT panels, UPS, DG synchronization & earthing',
      unit: 'LS',
      qty: 1,
      baseRate: area * 340 * factor,
      source: 'MEP Schedule Estimate',
      gstPct: 18,
      installPct: 10,
      vendorQuote: '',
      status: 'Draft',
    },
    {
      code: 'BOQ-HVC-01',
      category: 'HVAC',
      spec: 'AHUs, HEPA filtration, ducting & OT/ICU pressurization',
      unit: 'TR',
      qty: Math.max(25, Math.ceil(area / 450)),
      baseRate: 58000 * factor,
      source: 'HVAC OEM Benchmark',
      gstPct: 18,
      installPct: 12,
      vendorQuote: '',
      status: 'Draft',
    },
    {
      code: 'BOQ-MGS-01',
      category: 'MGPS',
      spec: 'O2, Vacuum, Medical Air, AGSS & manifold alarms',
      unit: 'Beds',
      qty: beds,
      baseRate: 110000 * factor,
      source: 'HTM 02-01 / NFPA 99 Ref.',
      gstPct: 18,
      installPct: 12,
      vendorQuote: '',
      status: 'Draft',
    },
    {
      code: 'BOQ-FIR-01',
      category: 'Fire Fighting',
      spec: 'Hydrants, sprinklers, fire pumps, detection & exit signage',
      unit: 'sq.ft',
      qty: area,
      baseRate: 165 * factor,
      source: 'NBC 2016 / Gujarat Ref.',
      gstPct: 18,
      installPct: 10,
      vendorQuote: '',
      status: 'Draft',
    },
    {
      code: 'BOQ-PLM-01',
      category: 'Plumbing',
      spec: 'Water supply, drainage, ETP/STP & RO feed lines',
      unit: 'sq.ft',
      qty: area,
      baseRate: 190 * factor,
      source: 'MEP Schedule Estimate',
      gstPct: 18,
      installPct: 8,
      vendorQuote: '',
      status: 'Draft',
    },
    {
      code: 'BOQ-ELV-01',
      category: 'IT & ELV',
      spec: 'Structured cabling, CCTV, nurse call & access control',
      unit: 'Beds',
      qty: beds,
      baseRate: 65000 * factor,
      source: 'Hospital IT Benchmark',
      gstPct: 18,
      installPct: 10,
      vendorQuote: '',
      status: 'Draft',
    },
    {
      code: 'BOQ-MED-01',
      category: 'Medical Equipment',
      spec: `ICU beds/monitors (${icuCount} ICU), OT pendants (${otCount} OT) & imaging`,
      unit: 'Beds',
      qty: beds,
      baseRate: 1850000 * factor,
      source: 'Biomedical OEM Matrix',
      gstPct: 12,
      installPct: 6,
      vendorQuote: '',
      status: 'Draft',
    },
    {
      code: 'BOQ-FRN-01',
      category: 'Furniture',
      spec: 'Ward beds, nursing stations, OPD & admin furniture',
      unit: 'Beds',
      qty: beds,
      baseRate: 145000 * factor,
      source: 'Institutional Catalog',
      gstPct: 18,
      installPct: 5,
      vendorQuote: '',
      status: 'Draft',
    },
    {
      code: 'BOQ-OTH-01',
      category: 'Other',
      spec: 'Stretcher lifts, external signage, compound & site works',
      unit: 'LS',
      qty: 1,
      baseRate: area * 120 * factor,
      source: 'Site Allowance Model',
      gstPct: 18,
      installPct: 5,
      vendorQuote: '',
      status: 'Draft',
    },
  ];

  return raw.map((row) => {
    const rate = Math.round(row.baseRate);
    const subtotal = rate * row.qty;
    const installCost = Math.round(subtotal * (row.installPct / 100));
    const gstAmount = Math.round((subtotal + installCost) * (row.gstPct / 100));
    const total = subtotal + installCost + gstAmount;
    return {
      ...row,
      rate,
      refDate,
      subtotal,
      installCost,
      gstAmount,
      total,
    };
  });
}

const formatInrShort = (val) => {
  const n = Number(val || 0);
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
};

export default function SmartBOQ({ project }) {
  const { profile, staleFlags, markModulesReconciled } = useHospitalStore();
  const snap = computeDerivedSnapshot(profile);
  const isStale = Boolean(staleFlags?.boq);

  const storageKey = `innovate-smart-boq-${project?.id || profile?.projectName || 'default'}`;

  const [lines, setLines] = useState(() => buildBoqLines(snap, profile));
  const [category, setCategory] = useState('ALL');
  const [query, setQuery] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLines(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(lines));
    } catch {
      // Ignore quota errors
    }
  }, [lines, storageKey, hydrated]);

  const reconcileToProfile = () => {
    const fresh = buildBoqLines(snap, profile);
    setLines(fresh);
    if (typeof markModulesReconciled === 'function') {
      markModulesReconciled();
    }
  };

  const updateLine = (code, patch) => {
    setLines((prev) =>
      prev.map((row) => {
        if (row.code !== code) return row;
        const next = { ...row, ...patch };
        const qty = Math.max(0, Number(next.qty) || 0);
        const rate = Math.max(0, Number(next.rate) || 0);
        const installPct = Math.max(0, Number(next.installPct) || 0);
        const gstPct = Math.max(0, Number(next.gstPct) || 0);
        const subtotal = qty * rate;
        const installCost = Math.round(subtotal * (installPct / 100));
        const gstAmount = Math.round((subtotal + installCost) * (gstPct / 100));
        return {
          ...next,
          qty,
          rate,
          subtotal,
          installCost,
          gstAmount,
          total: subtotal + installCost + gstAmount,
        };
      })
    );
  };

  const totals = useMemo(() => {
    const subtotal = lines.reduce((s, r) => s + (r.subtotal || 0), 0);
    const install = lines.reduce((s, r) => s + (r.installCost || 0), 0);
    const gst = lines.reduce((s, r) => s + (r.gstAmount || 0), 0);
    const grandTotal = lines.reduce((s, r) => s + (r.total || 0), 0);
    const approvedCount = lines.filter((r) => r.status === 'Approved').length;
    return { subtotal, install, gst, grandTotal, approvedCount };
  }, [lines]);

  const visibleLines = useMemo(() => {
    const q = query.trim().toLowerCase();
    return lines.filter((r) => {
      if (category !== 'ALL' && r.category !== category) return false;
      if (!q) return true;
      return (
        r.code.toLowerCase().includes(q) ||
        r.spec.toLowerCase().includes(q) ||
        r.source.toLowerCase().includes(q) ||
        r.vendorQuote.toLowerCase().includes(q)
      );
    });
  }, [lines, category, query]);

  const exportCsv = () => {
    const headers = [
      'Code',
      'Category',
      'Spec',
      'Unit',
      'Qty',
      'RateINR',
      'RateSource',
      'RefDate',
      'InstallINR',
      'GSTINR',
      'TotalINR',
      'VendorQuote',
      'Status',
    ];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [
      headers.join(','),
      ...lines.map((r) =>
        [
          r.code,
          r.category,
          r.spec,
          r.unit,
          r.qty,
          r.rate,
          r.source,
          r.refDate,
          r.installCost,
          r.gstAmount,
          r.total,
          r.vendorQuote,
          r.status,
        ]
          .map(esc)
          .join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SmartBOQ-${snap.beds}Beds.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 text-[#0A0F1C]">
      {/* STALE RECONCILIATION BANNER */}
      {isStale && (
        <div className="bg-amber-50 border border-amber-300 rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong>BOQ Stale Flag Active:</strong> Project profile changed ({snap.beds} beds,{' '}
              {profile.speciality}, {profile.cityTier}). Reconcile line quantities and regional rates before tender review.
            </div>
          </div>
          <button
            type="button"
            onClick={reconcileToProfile}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#0A0F1C] text-white font-mono text-[11px] font-bold uppercase tracking-wider shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#00A8A8]" />
            Reconcile BOQ
          </button>
        </div>
      )}

      {/* SUMMARY BAR */}
      <div className="bg-[#0A0F1C] text-white border border-slate-800 rounded-sm p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#00A8A8]">
            <Layers className="w-4 h-4" />
            <span>Smart BOQ &bull; Engineering Costing Engine</span>
          </div>
          <h3 className="text-xl font-bold mt-1">
            {profile.projectName} &bull; {snap.builtUpAreaSqFt.toLocaleString('en-IN')} sq.ft
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Includes base rates, installation allowance, GST, vendor quote notes, and approval states.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          <div className="px-3.5 py-2 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase text-slate-400">Subtotal</span>
            <span className="font-mono text-sm font-bold text-white">
              {formatInrShort(totals.subtotal)}
            </span>
          </div>
          <div className="px-3.5 py-2 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase text-slate-400">Install + GST</span>
            <span className="font-mono text-sm font-bold text-[#00A8A8]">
              {formatInrShort(totals.install + totals.gst)}
            </span>
          </div>
          <div className="px-3.5 py-2 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase text-slate-400">Grand Total</span>
            <span className="font-mono text-sm font-bold text-[#C6A85A]">
              {formatInrShort(totals.grandTotal)}
            </span>
          </div>
          <div className="px-3.5 py-2 rounded-sm bg-slate-900 border border-slate-800">
            <span className="block font-mono text-[9px] uppercase text-slate-400">Approved</span>
            <span className="font-mono text-sm font-bold text-emerald-400">
              {totals.approvedCount}/{lines.length}
            </span>
          </div>
        </div>
      </div>

      {/* FILTER & EXPORT CONTROLS */}
      <div className="bg-white border border-slate-200 rounded-sm p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[200px] max-w-xs flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search code, spec, vendor..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F4F6F9] border border-slate-300 rounded-sm focus:bg-white focus:outline-none focus:border-[#00A8A8]"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter BOQ category"
            className="px-3 py-1.5 text-xs bg-[#F4F6F9] border border-slate-300 rounded-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? 'All Categories' : c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reconcileToProfile}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-slate-300 bg-white text-slate-700 font-mono text-[11px] uppercase hover:border-[#0A0F1C]"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#008080]" />
            Sync Profile
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#0A0F1C] text-white font-mono text-[11px] font-bold uppercase"
          >
            <Download className="w-3.5 h-3.5 text-[#C6A85A]" />
            Export CSV
          </button>
        </div>
      </div>

      {/* BOQ LINE ITEMS TABLE */}
      <div className="bg-white border border-slate-200 rounded-sm overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse min-w-[980px]">
          <thead>
            <tr className="bg-[#F4F6F9] border-b border-slate-200 font-mono text-[10px] uppercase tracking-wider text-slate-600">
              <th className="py-3 px-3">Code / Scope</th>
              <th className="py-3 px-3">Qty &amp; Unit</th>
              <th className="py-3 px-3">Rate (₹) &amp; Source</th>
              <th className="py-3 px-3">Install + GST</th>
              <th className="py-3 px-3">Vendor Quote</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {visibleLines.map((row) => (
              <tr key={row.code} className="align-top hover:bg-slate-50/70">
                <td className="py-3 px-3 max-w-[250px]">
                  <div className="font-mono font-bold text-[#0A0F1C]">
                    {row.code} &bull; <span className="text-[#008080]">{row.category}</span>
                  </div>
                  <div className="text-slate-700 mt-0.5 leading-snug">{row.spec}</div>
                </td>
                <td className="py-3 px-3 font-mono whitespace-nowrap">
                  <input
                    type="number"
                    min="0"
                    value={row.qty}
                    onChange={(e) => updateLine(row.code, { qty: Number(e.target.value) })}
                    className="w-24 px-2 py-1 bg-[#F4F6F9] border border-slate-300 rounded-sm text-xs"
                  />
                  <span className="ml-1.5 text-slate-500">{row.unit}</span>
                </td>
                <td className="py-3 px-3">
                  <input
                    type="number"
                    min="0"
                    value={row.rate}
                    onChange={(e) => updateLine(row.code, { rate: Number(e.target.value) })}
                    className="w-28 px-2 py-1 bg-[#F4F6F9] border border-slate-300 rounded-sm text-xs font-mono"
                  />
                  <div className="text-[10px] text-slate-500 mt-1">
                    {row.source} ({row.refDate})
                  </div>
                </td>
                <td className="py-3 px-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                  <div>+{formatInrShort(row.installCost + row.gstAmount)}</div>
                  <div className="text-[10px] text-slate-400">
                    {row.installPct}% inst. / {row.gstPct}% GST
                  </div>
                </td>
                <td className="py-3 px-3">
                  <input
                    type="text"
                    value={row.vendorQuote}
                    onChange={(e) => updateLine(row.code, { vendorQuote: e.target.value })}
                    placeholder="Vendor / quote ref"
                    className="w-36 px-2 py-1 bg-[#F4F6F9] border border-slate-300 rounded-sm text-[11px]"
                  />
                </td>
                <td className="py-3 px-3">
                  <select
                    value={row.status}
                    onChange={(e) => updateLine(row.code, { status: e.target.value })}
                    className={`px-2 py-1 border rounded-sm text-[11px] font-semibold ${
                      STATUS_BADGE[row.status] || 'bg-white border-slate-300'
                    }`}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Quoted">Quoted</option>
                    <option value="Approved">Approved</option>
                  </select>
                </td>
                <td className="py-3 px-3 text-right font-mono font-bold text-[#0A0F1C] whitespace-nowrap">
                  {formatInrShort(row.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* DISCLAIMER */}
      <div className="bg-white border border-slate-200 rounded-sm p-3.5 flex items-start gap-2 text-[11px] text-slate-600">
        <ShieldCheck className="w-4 h-4 text-[#008080] shrink-0 mt-0.5" />
        <span>
          AI-generated quantities and benchmark rates are indicative planning estimates—not verified site measurements or binding OEM quotations.
        </span>
      </div>
    </div>
  );
}