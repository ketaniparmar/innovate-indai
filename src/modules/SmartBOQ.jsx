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
  Plus,
  Trash2,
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

function calcRow(row) {
  const qty = Math.max(0, Number(row.qty) || 0);
  const rate = Math.max(0, Number(row.rate) || 0);
  const installPct = Math.max(0, Number(row.installPct) || 0);
  const gstPct = row.gstPct === 0 || row.gstPct === 5 || row.gstPct === 18 ? row.gstPct : 18;
  const subtotal = Math.round(qty * rate);
  const installCost = Math.round(subtotal * (installPct / 100));
  const gstAmount = Math.round((subtotal + installCost) * (gstPct / 100));
  const total = subtotal + installCost + gstAmount;
  return {
    ...row,
    qty,
    rate,
    installPct,
    gstPct,
    subtotal,
    installCost,
    gstAmount,
    total,
  };
}

function buildDetailedBoqLines(snap, profile) {
  const beds = Math.max(10, Number(snap?.beds) || 100);
  const area = Math.max(10000, Number(snap?.builtUpAreaSqFt) || beds * 650);
  const factor = TIER_RATE_FACTOR[profile?.cityTier] || 1.0;
  const modeFactor = profile?.projectMode === 'brownfield' ? 0.72 : 1.0;
  const refDate = '2026-Q4 Benchmark';

  const icuBeds = Math.max(4, Math.round(beds * 0.2));
  const otCount = Math.max(1, Math.ceil(beds / 35));
  const dialysisBays = Math.max(2, Math.round(beds * 0.06));
  const wardBeds = Math.max(6, beds - icuBeds);
  const monitorsCount = icuBeds + otCount * 2 + Math.max(4, Math.round(beds * 0.15));

  const raw = [
    // CIVIL
    {
      code: 'BOQ-CIV-01',
      category: 'Civil',
      spec: 'Site clearing, excavation, soil treatment & RCC foundation',
      unit: 'sq.ft',
      qty: area,
      rate: Math.round(480 * factor * modeFactor),
      source: 'CPWD / Gujarat Civil Index',
      gstPct: 18,
      installPct: 0,
    },
    {
      code: 'BOQ-CIV-02',
      category: 'Civil',
      spec: 'RCC superstructure, AAC/brick masonry, plaster & waterproofing',
      unit: 'sq.ft',
      qty: area,
      rate: Math.round(920 * factor * modeFactor),
      source: 'CPWD / Gujarat Civil Index',
      gstPct: 18,
      installPct: 0,
    },
    // FINISHING
    {
      code: 'BOQ-FIN-01',
      category: 'Finishing',
      spec: 'Conductive/anti-static vinyl flooring for OT, ICU & imaging',
      unit: 'sq.ft',
      qty: Math.round(area * 0.35),
      rate: Math.round(290 * factor),
      source: 'Turnkey Interior Index',
      gstPct: 18,
      installPct: 8,
    },
    {
      code: 'BOQ-FIN-02',
      category: 'Finishing',
      spec: 'Vitrified/ceramic tiles, cleanroom wall panels, ceilings & paint',
      unit: 'sq.ft',
      qty: Math.round(area * 0.85),
      rate: Math.round(240 * factor),
      source: 'Turnkey Interior Index',
      gstPct: 18,
      installPct: 6,
    },
    // MEP - ELECTRICAL
    {
      code: 'BOQ-ELC-01',
      category: 'Electrical',
      spec: 'HT/LT switchgear, MDB/SMDB panels, cabling & earthing grid',
      unit: 'LS',
      qty: 1,
      rate: Math.round(area * 240 * factor),
      source: 'MEP Schedule Estimate',
      gstPct: 18,
      installPct: 10,
    },
    {
      code: 'BOQ-ELC-02',
      category: 'Electrical',
      spec: 'Online UPS banks (ICU/OT/IT) & acoustic DG set with AMF',
      unit: 'Beds',
      qty: beds,
      rate: Math.round(135000 * factor),
      source: 'Power Backup Norm',
      gstPct: 18,
      installPct: 10,
    },
    // MEP - HVAC
    {
      code: 'BOQ-HVC-01',
      category: 'HVAC',
      spec: 'Modular AHUs, HEPA 0.3um filtration, GI ducting & laminar OT',
      unit: 'TR',
      qty: Math.max(25, Math.ceil(area / 450)),
      rate: Math.round(62000 * factor),
      source: 'HVAC OEM Benchmark',
      gstPct: 18,
      installPct: 12,
    },
    // MEP - MGPS
    {
      code: 'BOQ-MGS-01',
      category: 'MGPS',
      spec: 'Central O2 manifold, vacuum plant, medical air & AGSS outlets',
      unit: 'Beds',
      qty: beds,
      rate: Math.round(115000 * factor),
      source: 'HTM 02-01 / NFPA 99 Ref.',
      gstPct: 18,
      installPct: 12,
    },
    // MEP - FIRE FIGHTING
    {
      code: 'BOQ-FIR-01',
      category: 'Fire Fighting',
      spec: 'Hydrants, sprinklers, jockey/electric pumps, FAS & fire doors',
      unit: 'sq.ft',
      qty: area,
      rate: Math.round(175 * factor),
      source: 'NBC 2016 / Gujarat Ref.',
      gstPct: 18,
      installPct: 10,
    },
    // MEP - PLUMBING
    {
      code: 'BOQ-PLM-01',
      category: 'Plumbing',
      spec: 'Potable water, hot-water loop, drainage, RO & ETP/STP plant',
      unit: 'sq.ft',
      qty: area,
      rate: Math.round(195 * factor),
      source: 'MEP Schedule Estimate',
      gstPct: 18,
      installPct: 8,
    },
    // MEP - IT & ELV
    {
      code: 'BOQ-ELV-01',
      category: 'IT & ELV',
      spec: 'Structured LAN/fiber, CCTV, nurse-call system, PA & access control',
      unit: 'Beds',
      qty: beds,
      rate: Math.round(68000 * factor),
      source: 'Hospital IT Benchmark',
      gstPct: 18,
      installPct: 10,
    },
    // MEDICAL EQUIPMENT (5% GST default)
    {
      code: 'BOQ-MED-01',
      category: 'Medical Equipment',
      spec: 'ICU ventilators (invasive/non-invasive)',
      unit: 'Units',
      qty: Math.max(2, Math.round(icuBeds * 0.75)),
      rate: Math.round(1150000 * factor),
      source: 'Biomedical OEM Matrix',
      gstPct: 5,
      installPct: 5,
    },
    {
      code: 'BOQ-MED-02',
      category: 'Medical Equipment',
      spec: 'Multi-para patient monitors (ICU, OT, recovery & ER)',
      unit: 'Units',
      qty: monitorsCount,
      rate: Math.round(220000 * factor),
      source: 'Biomedical OEM Matrix',
      gstPct: 5,
      installPct: 5,
    },
    {
      code: 'BOQ-MED-03',
      category: 'Medical Equipment',
      spec: 'Anesthesia workstations with AGSS & vaporizers',
      unit: 'Units',
      qty: otCount,
      rate: Math.round(1850000 * factor),
      source: 'Biomedical OEM Matrix',
      gstPct: 5,
      installPct: 5,
    },
    {
      code: 'BOQ-MED-04',
      category: 'Medical Equipment',
      spec: 'Motorized OT tables & dual-dome LED surgical lights',
      unit: 'Sets',
      qty: otCount,
      rate: Math.round(2400000 * factor),
      source: 'Biomedical OEM Matrix',
      gstPct: 5,
      installPct: 6,
    },
    {
      code: 'BOQ-MED-05',
      category: 'Medical Equipment',
      spec: 'Defibrillators with AED/pacing & emergency crash carts',
      unit: 'Sets',
      qty: Math.max(2, Math.ceil(beds / 25)),
      rate: Math.round(420000 * factor),
      source: 'Biomedical OEM Matrix',
      gstPct: 5,
      installPct: 4,
    },
    {
      code: 'BOQ-MED-06',
      category: 'Medical Equipment',
      spec: 'Syringe & infusion pump banks',
      unit: 'Units',
      qty: Math.max(8, icuBeds * 3),
      rate: Math.round(55000 * factor),
      source: 'Biomedical OEM Matrix',
      gstPct: 5,
      installPct: 3,
    },
    {
      code: 'BOQ-MED-07',
      category: 'Medical Equipment',
      spec: 'Digital X-Ray / Mobile C-Arm & Color Doppler USG',
      unit: 'Sets',
      qty: Math.max(1, Math.ceil(beds / 75)),
      rate: Math.round(6800000 * factor),
      source: 'Imaging OEM Matrix',
      gstPct: 5,
      installPct: 6,
    },
    {
      code: 'BOQ-MED-08',
      category: 'Medical Equipment',
      spec: 'Hemodialysis machines & RO water treatment (if renal bay)',
      unit: 'Units',
      qty: dialysisBays,
      rate: Math.round(750000 * factor),
      source: 'Renal OEM Matrix',
      gstPct: 5,
      installPct: 5,
    },
    {
      code: 'BOQ-MED-09',
      category: 'Medical Equipment',
      spec: 'CSSD autoclave, ETO sterilizer & ultrasonic washer',
      unit: 'Sets',
      qty: Math.max(1, Math.ceil(beds / 120)),
      rate: Math.round(2800000 * factor),
      source: 'CSSD OEM Matrix',
      gstPct: 5,
      installPct: 6,
    },
    // FURNITURE (18% GST)
    {
      code: 'BOQ-FRN-01',
      category: 'Furniture',
      spec: 'Motorized / 5-function ICU beds',
      unit: 'Beds',
      qty: icuBeds,
      rate: Math.round(145000 * factor),
      source: 'Institutional Catalog',
      gstPct: 18,
      installPct: 4,
    },
    {
      code: 'BOQ-FRN-02',
      category: 'Furniture',
      spec: 'IPD hospital beds, bedside lockers & overbed tables',
      unit: 'Beds',
      qty: wardBeds,
      rate: Math.round(48000 * factor),
      source: 'Institutional Catalog',
      gstPct: 18,
      installPct: 4,
    },
    {
      code: 'BOQ-FRN-03',
      category: 'Furniture',
      spec: 'Nursing stations, OPD exam couches, reception & pharmacy racks',
      unit: 'LS',
      qty: 1,
      rate: Math.round(beds * 85000 * factor),
      source: 'Institutional Catalog',
      gstPct: 18,
      installPct: 5,
    },
    // OTHER
    {
      code: 'BOQ-OTH-01',
      category: 'Other',
      spec: 'Stretcher / bed lifts (1.5m x 2.0m NABH-compatible)',
      unit: 'Units',
      qty: Math.max(1, Math.ceil(beds / 65)),
      rate: Math.round(4200000 * factor),
      source: 'Vertical Transport Quote',
      gstPct: 18,
      installPct: 10,
    },
    {
      code: 'BOQ-OTH-02',
      category: 'Other',
      spec: 'Wayfinding signage, boundary wall, gates & landscaping',
      unit: 'LS',
      qty: 1,
      rate: Math.round(area * 110 * factor),
      source: 'Site Allowance Model',
      gstPct: 18,
      installPct: 5,
    },
  ];

  return raw.map((row) =>
    calcRow({
      ...row,
      refDate,
      vendorQuote: '',
      status: 'Draft',
    })
  );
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

  const storageKey = `innovate-smart-boq-v2-${project?.id || profile?.projectName || 'default'}`;

  const [lines, setLines] = useState(() => buildDetailedBoqLines(snap, profile));
  const [category, setCategory] = useState('ALL');
  const [query, setQuery] = useState('');
  const [hydrated, setHydrated] = useState(false);

  // Quick custom equipment / line-item entry
  const [newItem, setNewItem] = useState({
    category: 'Medical Equipment',
    spec: '',
    unit: 'Units',
    qty: 1,
    rate: 500000,
    gstPct: 5,
    installPct: 5,
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLines(parsed.map(calcRow));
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
    const fresh = buildDetailedBoqLines(snap, profile);
    setLines(fresh);
    if (typeof markModulesReconciled === 'function') {
      markModulesReconciled();
    }
  };

  const updateLine = (code, patch) => {
    setLines((prev) =>
      prev.map((row) => (row.code === code ? calcRow({ ...row, ...patch }) : row))
    );
  };

  const addCustomLine = (e) => {
    e.preventDefault();
    if (!newItem.spec.trim()) return;
    const prefix = newItem.category
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 3)
      .toUpperCase();
    const code = `BOQ-${prefix || 'CUS'}-${String(lines.length + 1).padStart(2, '0')}`;
    const created = calcRow({
      code,
      category: newItem.category,
      spec: newItem.spec.trim(),
      unit: newItem.unit || 'Units',
      qty: Number(newItem.qty) || 1,
      rate: Number(newItem.rate) || 0,
      source: 'Manual Promoter / OEM Entry',
      refDate: 'Custom Input',
      gstPct: Number(newItem.gstPct) === 5 ? 5 : Number(newItem.gstPct) === 0 ? 0 : 18,
      installPct: Number(newItem.installPct) || 0,
      vendorQuote: '',
      status: 'Draft',
    });
    setLines((prev) => [created, ...prev]);
    setNewItem((prev) => ({ ...prev, spec: '', qty: 1 }));
  };

  const removeLine = (code) => {
    setLines((prev) => prev.filter((r) => r.code !== code));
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
        (r.vendorQuote || '').toLowerCase().includes(q)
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
      'GSTPct',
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
          r.gstPct,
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
    a.download = `SmartBOQ-Detailed-${snap.beds}Beds.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 text-[#0A0F1C]">
      {isStale && (
        <div className="bg-amber-50 border border-amber-300 rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong>BOQ Stale Flag Active:</strong> Profile changed ({snap.beds} beds,{' '}
              {profile.speciality}, {profile.cityTier}). Reconcile line quantities and 5%/18% GST rates.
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
            <span>Smart BOQ &bull; Civil, MEP &amp; Equipment Schedule (5% / 18% GST)</span>
          </div>
          <h3 className="text-xl font-bold mt-1">
            {profile.projectName} &bull; {snap.builtUpAreaSqFt.toLocaleString('en-IN')} sq.ft
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Enter custom equipment quantities directly in the table or add new BOQ line items below.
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

      {/* ADD CUSTOM EQUIPMENT / BOQ ITEM */}
      <form
        onSubmit={addCustomLine}
        className="bg-white border border-slate-200 rounded-sm p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-end shadow-sm"
      >
        <div className="lg:col-span-2">
          <label className="block font-mono text-[9px] uppercase text-slate-500 mb-1">
            Category
          </label>
          <select
            value={newItem.category}
            onChange={(e) => {
              const cat = e.target.value;
              setNewItem((p) => ({
                ...p,
                category: cat,
                gstPct: cat === 'Medical Equipment' ? 5 : 18,
              }));
            }}
            className="w-full px-2.5 py-1.5 text-xs bg-[#F4F6F9] border border-slate-300 rounded-sm"
          >
            {CATEGORIES.filter((c) => c !== 'ALL').map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="lg:col-span-3">
          <label className="block font-mono text-[9px] uppercase text-slate-500 mb-1">
            Equipment / Scope Spec
          </label>
          <input
            type="text"
            value={newItem.spec}
            onChange={(e) => setNewItem((p) => ({ ...p, spec: e.target.value }))}
            placeholder="e.g. 128-slice CT scanner / C-arm"
            className="w-full px-2.5 py-1.5 text-xs bg-[#F4F6F9] border border-slate-300 rounded-sm"
          />
        </div>
        <div className="lg:col-span-1">
          <label className="block font-mono text-[9px] uppercase text-slate-500 mb-1">
            Qty
          </label>
          <input
            type="number"
            min="1"
            value={newItem.qty}
            onChange={(e) => setNewItem((p) => ({ ...p, qty: Number(e.target.value) }))}
            className="w-full px-2 py-1.5 text-xs font-mono bg-[#F4F6F9] border border-slate-300 rounded-sm"
          />
        </div>
        <div className="lg:col-span-2">
          <label className="block font-mono text-[9px] uppercase text-slate-500 mb-1">
            Rate (₹)
          </label>
          <input
            type="number"
            min="0"
            value={newItem.rate}
            onChange={(e) => setNewItem((p) => ({ ...p, rate: Number(e.target.value) }))}
            className="w-full px-2 py-1.5 text-xs font-mono bg-[#F4F6F9] border border-slate-300 rounded-sm"
          />
        </div>
        <div className="lg:col-span-2">
          <label className="block font-mono text-[9px] uppercase text-slate-500 mb-1">
            GST Slab
          </label>
          <select
            value={newItem.gstPct}
            onChange={(e) => setNewItem((p) => ({ ...p, gstPct: Number(e.target.value) }))}
            className="w-full px-2 py-1.5 text-xs font-mono bg-[#F4F6F9] border border-slate-300 rounded-sm"
          >
            <option value={5}>5% GST</option>
            <option value={18}>18% GST</option>
            <option value={0}>0% Exempt</option>
          </select>
        </div>
        <div className="lg:col-span-2">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#00A8A8] text-[#0A0F1C] font-mono text-xs font-bold uppercase"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Line
          </button>
        </div>
      </form>

      {/* FILTER & EXPORT CONTROLS */}
      <div className="bg-white border border-slate-200 rounded-sm p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[200px] max-w-xs flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search code, equipment, vendor..."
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
        <table className="w-full text-left border-collapse min-w-[1040px]">
          <thead>
            <tr className="bg-[#F4F6F9] border-b border-slate-200 font-mono text-[10px] uppercase tracking-wider text-slate-600">
              <th className="py-3 px-3">Code / Scope</th>
              <th className="py-3 px-3">Qty &amp; Unit</th>
              <th className="py-3 px-3">Rate (₹) &amp; Source</th>
              <th className="py-3 px-3">Install + GST</th>
              <th className="py-3 px-3">Vendor Quote</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 text-right">Total</th>
              <th className="py-3 px-2 text-center">Del</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {visibleLines.map((row) => (
              <tr key={row.code} className="align-top hover:bg-slate-50/70">
                <td className="py-3 px-3 max-w-[260px]">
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
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-[10px] text-slate-400">{row.installPct}% /</span>
                    <select
                      aria-label={`GST slab for ${row.code}`}
                      value={row.gstPct}
                      onChange={(e) =>
                        updateLine(row.code, { gstPct: Number(e.target.value) })
                      }
                      className="px-1.5 py-0.5 bg-[#F4F6F9] border border-slate-300 rounded-sm text-[10px] text-[#0A0F1C]"
                    >
                      <option value={5}>5% GST</option>
                      <option value={18}>18% GST</option>
                      <option value={0}>0% Exempt</option>
                    </select>
                  </div>
                </td>
                <td className="py-3 px-3">
                  <input
                    type="text"
                    value={row.vendorQuote || ''}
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
                <td className="py-3 px-2 text-center">
                  <button
                    type="button"
                    onClick={() => removeLine(row.code)}
                    aria-label={`Remove ${row.code}`}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-sm"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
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
          Indicative planning BOQ only—confirm exact HSN/SAC GST classification, site measurements, and OEM installation terms before tender award.
        </span>
      </div>
    </div>
  );
}