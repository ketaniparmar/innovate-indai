'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  FileText,
  Loader2,
  ShieldCheck,
  ArrowRight,
  Mail,
  Tag,
} from 'lucide-react';
import { BRAND } from '@/lib/brand';

export type FreeDprLeadData = {
  leadId?: string;
  quoteEmailSent?: boolean;
  fullName: string;
  designation: string;
  hospitalName: string;
  email: string;
  mobile: string;
  city: string;
  state: string;
  projectStage: string;
  beds: number;
  speciality: string;
  projectMode: string;
  cityTier: string;
  marketingConsent: boolean;
};

interface FreeDprLeadModalProps {
  open: boolean;
  onClose: () => void;
  defaultProfile: {
    projectName?: string;
    speciality?: string;
    projectMode?: string;
    cityTier?: string;
    city?: string;
    state?: string;
  };
  defaultBeds: number;
  estimatedCapexInr: number;
  initialLead?: FreeDprLeadData | null;
  onSuccess: (lead: FreeDprLeadData) => void;
}

const DESIGNATIONS = [
  'Doctor / Promoter',
  'Hospital Founder / Director',
  'Investor / Partner',
  'Trust / Management Committee',
  'Hospital Administrator / CEO',
  'Architect / Project Engineer',
  'Other',
];

const PROJECT_STAGES = [
  'Concept / Feasibility Stage',
  'Land / Building Identified',
  'Architectural Planning',
  'Under Construction / Fit-out',
  'Existing Hospital Expansion',
];

const INDIAN_STATES = [
  'Gujarat',
  'Maharashtra',
  'Rajasthan',
  'Madhya Pradesh',
  'Karnataka',
  'Tamil Nadu',
  'Telangana',
  'Delhi NCR',
  'Uttar Pradesh',
  'West Bengal',
  'Punjab',
  'Haryana',
  'Kerala',
  'Other',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formatCrores = (val: number) =>
  `₹${(Number(val || 0) / 10000000).toFixed(2)} Cr`;

function normalizeMobile(raw: string) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export default function FreeDprLeadModal({
  open,
  onClose,
  defaultProfile,
  defaultBeds,
  estimatedCapexInr,
  initialLead,
  onSuccess,
}: FreeDprLeadModalProps) {
  const [fullName, setFullName] = useState(initialLead?.fullName || '');
  const [designation, setDesignation] = useState(
    initialLead?.designation && DESIGNATIONS.includes(initialLead.designation)
      ? initialLead.designation
      : DESIGNATIONS[0]
  );
  const [customDesignation, setCustomDesignation] = useState(
    initialLead?.designation && !DESIGNATIONS.includes(initialLead.designation)
      ? initialLead.designation
      : ''
  );
  const [hospitalName, setHospitalName] = useState(
    initialLead?.hospitalName || defaultProfile.projectName || ''
  );
  const [email, setEmail] = useState(initialLead?.email || '');
  const [mobile, setMobile] = useState(initialLead?.mobile || '');
  const [city, setCity] = useState(initialLead?.city || defaultProfile.city || '');
  const [state, setState] = useState(
    initialLead?.state || defaultProfile.state || 'Gujarat'
  );
  const [projectStage, setProjectStage] = useState(
    initialLead?.projectStage || PROJECT_STAGES[0]
  );
  const [marketingConsent, setMarketingConsent] = useState(
    initialLead?.marketingConsent ?? false
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync defaults only when modal transitions to open (never overwrites active typing)
  useEffect(() => {
    if (!open) return;
    setError(null);
    setHospitalName((prev) =>
      prev.trim() ? prev : initialLead?.hospitalName || defaultProfile.projectName || ''
    );
    setCity((prev) =>
      prev.trim() ? prev : initialLead?.city || defaultProfile.city || ''
    );
  }, [open, initialLead, defaultProfile.projectName, defaultProfile.city]);

  // Close on Escape key when not submitting
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    const finalDesignation =
      designation === 'Other' ? customDesignation.trim() : designation;
    const trimmedHospital = hospitalName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const cleanMobile = normalizeMobile(mobile);
    const trimmedCity = city.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!finalDesignation) {
      setError('Please enter your designation.');
      return;
    }
    if (trimmedHospital.length < 2) {
      setError('Please enter your hospital or project name.');
      return;
    }
    if (!EMAIL_RE.test(trimmedEmail)) {
      setError('Please enter a valid email address so we can send your quotation.');
      return;
    }
    if (cleanMobile.length < 10 || cleanMobile.length > 15) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (trimmedCity.length < 2) {
      setError('Please enter your project city.');
      return;
    }

    setSubmitting(true);

    const payload: FreeDprLeadData = {
      fullName: trimmedName,
      designation: finalDesignation,
      hospitalName: trimmedHospital,
      email: trimmedEmail,
      mobile: cleanMobile,
      city: trimmedCity,
      state,
      projectStage,
      beds: defaultBeds,
      speciality: defaultProfile.speciality || 'Multispeciality',
      projectMode: defaultProfile.projectMode || 'greenfield',
      cityTier: defaultProfile.cityTier || 'Tier 2 (Emerging)',
      marketingConsent,
    };

    try {
      const res = await fetch('/api/leads/free-dpr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          estimatedCapexInr,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Please check all required fields.');
        return;
      }

      onSuccess({
        ...payload,
        leadId: data.leadId,
        quoteEmailSent: Boolean(data.quoteEmailSent),
      });
    } catch {
      setError('Network error while submitting details. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-white text-[#0A0F1C] rounded-sm shadow-2xl border border-slate-200 overflow-hidden my-auto">
        {/* BRANDED HEADER WITH OFFICIAL LOGO */}
        <div className="bg-[#0A0F1C] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-4 border-b border-slate-800">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="bg-white px-2.5 py-1.5 rounded-sm shrink-0 shadow-sm">
              <img
                src={BRAND.logoPath}
                alt={BRAND.logoAlt}
                className="h-9 w-auto object-contain block"
              />
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#00A8A8]">
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span>Free Preliminary Feasibility Brief</span>
              </div>
              <h2 className="text-base sm:text-lg font-bold mt-0.5 leading-snug">
                Enter Project &amp; Promoter Details to Generate PDF
              </h2>
            </div>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close form"
            className="p-1.5 rounded-sm text-slate-300 hover:bg-slate-800 hover:text-white shrink-0 disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* SYNCED PROJECT SUMMARY STRIP */}
        <div className="bg-[#F4F6F9] border-b border-slate-200 px-6 py-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase text-slate-600">
          <span>
            Capacity: <strong className="text-[#0A0F1C]">{defaultBeds} Beds</strong>
          </span>
          <span className="text-slate-300">&bull;</span>
          <span>
            Speciality:{' '}
            <strong className="text-[#0A0F1C]">
              {defaultProfile.speciality || 'Multispeciality'}
            </strong>
          </span>
          <span className="text-slate-300">&bull;</span>
          <span>
            Mode:{' '}
            <strong className="text-[#0A0F1C]">
              {defaultProfile.projectMode || 'Greenfield'}
            </strong>
          </span>
          {estimatedCapexInr > 0 && (
            <>
              <span className="text-slate-300">&bull;</span>
              <span>
                Est. CapEx:{' '}
                <strong className="text-[#008080]">
                  {formatCrores(estimatedCapexInr)}
                </strong>
              </span>
            </>
          )}
        </div>

        {/* WHAT YOU GET STRIP */}
        <div className="bg-emerald-50/70 border-b border-emerald-200/80 px-6 py-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-emerald-950">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Mail className="w-3.5 h-3.5 text-[#008080] shrink-0" />
            Instant 3-Page Branded PDF + Emailed Commercial Quote
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#0A0F1C] bg-[#C6A85A]/25 border border-[#C6A85A]/50 px-2 py-0.5 rounded-sm">
            <Tag className="w-3 h-3 text-[#8a6f28]" />
            Includes 10% OFF Code: INNOVATE10
          </span>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs px-3.5 py-2.5 rounded-sm font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase font-bold text-slate-600 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Dr. Rajesh Patel"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-sm focus:outline-none focus:border-[#00A8A8]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase font-bold text-slate-600 mb-1">
                Designation *
              </label>
              <select
                required
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-sm bg-white focus:outline-none focus:border-[#00A8A8]"
              >
                {DESIGNATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {designation === 'Other' && (
              <div className="sm:col-span-2">
                <label className="block font-mono text-[10px] uppercase font-bold text-slate-600 mb-1">
                  Specify Designation *
                </label>
                <input
                  type="text"
                  required
                  value={customDesignation}
                  onChange={(e) => setCustomDesignation(e.target.value)}
                  placeholder="e.g., Medical Superintendent, Managing Trustee"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-sm focus:outline-none focus:border-[#00A8A8]"
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="block font-mono text-[10px] uppercase font-bold text-slate-600 mb-1">
                Hospital / Project Name *
              </label>
              <input
                type="text"
                required
                autoComplete="organization"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                placeholder="e.g., Sunrise Multispeciality Hospital"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-sm focus:outline-none focus:border-[#00A8A8]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase font-bold text-slate-600 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@hospital.com"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-sm focus:outline-none focus:border-[#00A8A8]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase font-bold text-slate-600 mb-1">
                Mobile Number (WhatsApp / Call) *
              </label>
              <input
                type="tel"
                required
                autoComplete="tel"
                inputMode="numeric"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="98XXXXXXXX"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-sm focus:outline-none focus:border-[#00A8A8]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase font-bold text-slate-600 mb-1">
                Project City *
              </label>
              <input
                type="text"
                required
                autoComplete="address-level2"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., Surat, Vadodara, Nashik"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-sm focus:outline-none focus:border-[#00A8A8]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase font-bold text-slate-600 mb-1">
                State *
              </label>
              <select
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-sm bg-white focus:outline-none focus:border-[#00A8A8]"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-mono text-[10px] uppercase font-bold text-slate-600 mb-1">
                Current Project Stage *
              </label>
              <select
                required
                value={projectStage}
                onChange={(e) => setProjectStage(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-sm bg-white focus:outline-none focus:border-[#00A8A8]"
              >
                {PROJECT_STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* CONSENT CHECKBOX */}
          <label className="flex items-start gap-2.5 text-[11px] text-slate-600 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={marketingConsent}
              onChange={(e) => setMarketingConsent(e.target.checked)}
              className="mt-0.5 accent-[#00A8A8]"
            />
            <span>
              I agree to receive project planning insights and consultancy follow-ups from{' '}
              {BRAND.name} via email or WhatsApp (optional).
            </span>
          </label>

          {/* PRIVACY NOTE & SUBMIT */}
          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 text-[10px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-[#008080] shrink-0" />
              <span>Your project details stay confidential and personalize your PDF.</span>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-[#00A8A8] text-[#0A0F1C] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#00c2c2] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Preparing Brief...</span>
                </>
              ) : (
                <>
                  <span>Generate Free DPR PDF</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}