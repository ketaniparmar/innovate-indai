'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AppHeader from '@/components/AppHeader';
import FreeBriefModal from '@/components/FreeBriefModal';
import FreeDprLeadModal, { type FreeDprLeadData } from '@/components/FreeDprLeadModal';
import { useHospitalStore, computeDerivedSnapshot } from '@/lib/store';
import { DPR_TIERS, TURNKEY_CONSULTANCY } from '@/lib/dprTiers';
import {
  FileText,
  CheckCircle2,
  ArrowRight,
  ArrowUpRight,
  AlertTriangle,
  ShieldCheck,
  Briefcase,
  Layers,
  Loader2,
  RefreshCw,
  Tag,
} from 'lucide-react';

const CORPORATE_URL = 'https://www.hospitalprojectconsultancy.com';

const formatCrores = (val: number | string | null | undefined) =>
  `₹${(Number(val ?? 0) / 10000000).toFixed(2)} Cr`;

const formatInrFromPaise = (paise: number | null | undefined) =>
  paise == null
    ? 'Custom Quote'
    : `₹${(paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const TIER_ACCENT: Record<string, string> = {
  free: 'border-t-slate-400',
  silver: 'border-t-[#00A8A8]',
  gold: 'border-t-[#C6A85A]',
  platinum: 'border-t-[#0A0F1C]',
};

type BillingInterval = 'monthly' | 'quarterly' | 'annual';

type QuoteResult = {
  tierId: string;
  name: string;
  billingMode: string;
  pricingMode?: string;
  billingInterval: string;
  beds: number;
  mode: string;
  amountPaise: number | null;
  discountPaise?: number;
  gstAmountPaise: number;
  totalAmountPaise: number | null;
  appliedPromoCode?: string | null;
  discountPct?: number;
  promoStatus?: 'applied' | 'invalid' | null;
  promoMessage?: string | null;
};

export default function AiDprGeneratorPage() {
  const router = useRouter();
  const { profile, dprTier, setDprTier, staleFlags } = useHospitalStore();
  const snap = computeDerivedSnapshot(profile);
  const hasStale = Boolean(
    staleFlags?.boq || staleFlags?.compliance || staleFlags?.funding
  );

  const [billingInterval, setBillingInterval] = useState<BillingInterval>('monthly');
  const [promoInput, setPromoInput] = useState('');
  const [loadingTier, setLoadingTier] = useState<string | null>(null);
  const [quote, setQuote] = useState<QuoteResult | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [leadInfo, setLeadInfo] = useState<FreeDprLeadData | null>(null);
  const [showFreeBrief, setShowFreeBrief] = useState(false);

  const fetchServerQuote = async (
    tierId: string,
    interval: BillingInterval,
    codeOverride?: string
  ) => {
    const codeToUse = (codeOverride !== undefined ? codeOverride : promoInput).trim().toUpperCase();
    setLoadingTier(tierId);
    setQuoteError(null);
    try {
      const res = await fetch('/api/commercial/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tierId,
          beds: snap.beds,
          billingInterval: tierId === 'platinum' ? interval : 'monthly',
          promoCode: codeToUse || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setQuoteError(data?.error || 'Could not load server pricing.');
        setQuote(null);
      } else {
        setQuote(data);
      }
    } catch {
      setQuoteError('Network error while fetching quote. Please try again.');
      setQuote(null);
    } finally {
      setLoadingTier(null);
    }
  };

  const handleSelectTier = async (tierId: string, promoOverride?: string) => {
    setDprTier(tierId);
    setQuoteError(null);

    if (promoOverride !== undefined) {
      setPromoInput(promoOverride);
    }

    if (tierId === 'free') {
      setQuote(null);
      if (leadInfo) {
        setShowFreeBrief(true);
      } else {
        setShowLeadModal(true);
      }
      return;
    }

    await fetchServerQuote(tierId, billingInterval, promoOverride);
  };

  const handleIntervalChange = async (interval: BillingInterval) => {
    setBillingInterval(interval);
    if (dprTier === 'platinum') {
      await fetchServerQuote('platinum', interval);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#0A0F1C] flex flex-col">
      <AppHeader
        projectBadge={
          <div className="flex items-center gap-2 px-3 py-1 rounded-sm bg-slate-900 border border-slate-800 font-mono text-[10px] uppercase tracking-wider text-slate-300">
            <span className="text-[#00A8A8] font-bold">{snap.beds} Beds</span>
            <span className="text-slate-600">&bull;</span>
            <span>{profile.speciality}</span>
            <span className="text-slate-600">&bull;</span>
            <span className="text-[#C6A85A]">{profile.cityTier}</span>
          </div>
        }
      />

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* SHARED PROFILE BANNER */}
        <section className="bg-[#0A0F1C] text-white border border-slate-800 rounded-sm p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#00A8A8]">
              <FileText className="w-3.5 h-3.5" />
              <span>Unified Project Profile &bull; 4-Tier DPR &amp; Project OS</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-2">
              {profile.projectName} &mdash; Select Your Deliverable Scope
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-2 max-w-2xl leading-relaxed">
              Synced from your shared profile ({profile.projectMode}):{' '}
              <strong className="text-white">{snap.beds} Beds</strong> &bull;{' '}
              <strong className="text-[#C6A85A]">{formatCrores(snap.totalCapex)}</strong>{' '}
              indicative CapEx &bull;{' '}
              <strong className="text-white">
                {snap.builtUpAreaSqFt.toLocaleString('en-IN')} sq.ft
              </strong>
              .
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/"
              className="px-4 py-2.5 rounded-sm bg-slate-900 border border-slate-700 text-white font-mono text-[11px] uppercase tracking-wider hover:border-[#00A8A8] transition-colors"
            >
              Edit Profile
            </Link>
            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="px-4 py-2.5 rounded-sm bg-[#00A8A8] text-[#0A0F1C] font-mono font-bold text-[11px] uppercase tracking-wider hover:bg-[#00c2c2] transition-colors"
            >
              Open Workspace
            </button>
          </div>
        </section>

        {hasStale && (
          <div className="bg-amber-50 border border-amber-300 rounded-sm px-4 py-3 flex items-center gap-2.5 text-xs text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              Profile parameters changed after your last review. BOQ, compliance, and funding
              figures are flagged for reconciliation inside{' '}
              <Link href="/dashboard" className="underline font-semibold">
                /dashboard
              </Link>
              .
            </span>
          </div>
        )}

        {/* 4-TIER DPR & PROJECT OS GRID */}
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
          {DPR_TIERS.map((tier) => {
            const isSelected = dprTier === tier.id;
            const isLoading = loadingTier === tier.id;
            const accent = TIER_ACCENT[tier.id] || 'border-t-slate-400';

            return (
              <div
                key={tier.id}
                className={`bg-white rounded-sm border border-t-4 ${accent} p-5 sm:p-6 flex flex-col justify-between shadow-sm transition-shadow ${
                  isSelected ? 'ring-2 ring-[#00A8A8] border-[#00A8A8]' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#008080]">
                      {tier.badge}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-sm font-mono text-[10px] font-bold whitespace-nowrap ${
                        tier.chargeable
                          ? 'bg-[#0A0F1C] text-[#C6A85A]'
                          : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {tier.priceLabel}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-[#0A0F1C] mt-2.5">{tier.name}</h2>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{tier.tagline}</p>

                  {/* PLATINUM BILLING INTERVAL SWITCHER */}
                  {tier.id === 'platinum' && (
                    <div className="mt-3 flex items-center gap-1 bg-[#F4F6F9] p-1 rounded-sm border border-slate-200">
                      {(['monthly', 'quarterly', 'annual'] as BillingInterval[]).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleIntervalChange(opt)}
                          className={`flex-1 py-1 px-1.5 rounded-sm font-mono text-[9px] uppercase font-bold transition-colors ${
                            billingInterval === opt
                              ? 'bg-[#0A0F1C] text-[#00A8A8]'
                              : 'text-slate-600 hover:text-[#0A0F1C]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* DELIVERABLES */}
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-500 mb-2">
                      Key Deliverables
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {tier.deliverables.map((del) => (
                        <span
                          key={del}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#F4F6F9] border border-slate-200 text-[10px] font-medium text-[#0A0F1C]"
                        >
                          <Layers className="w-2.5 h-2.5 text-[#008080]" />
                          {del}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* INCLUDES */}
                  <ul className="mt-4 space-y-2 text-[11px] text-slate-700">
                    {tier.includes.slice(0, 7).map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#00A8A8] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                    {tier.includes.length > 7 && (
                      <li className="font-mono text-[10px] text-slate-500 pl-5">
                        + {tier.includes.length - 7} more included capabilities
                      </li>
                    )}
                  </ul>

                  {/* LIMITATIONS */}
                  {tier.limitations?.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-1">
                      {tier.limitations.map((lim) => (
                        <p key={lim} className="text-[10px] text-slate-500 leading-snug">
                          &bull; {lim}
                        </p>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-200">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleSelectTier(tier.id)}
                    className={`w-full py-2.5 px-4 rounded-sm font-mono text-[11px] font-bold uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60 ${
                      isSelected
                        ? 'bg-[#00A8A8] text-[#0A0F1C]'
                        : tier.id === 'gold'
                          ? 'bg-[#C6A85A] text-[#0A0F1C] hover:bg-[#d8be73]'
                          : 'bg-[#0A0F1C] text-white hover:bg-slate-800'
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Loading Quote...</span>
                      </>
                    ) : (
                      <>
                        <span>{isSelected ? `Proceed: ${tier.name}` : tier.cta}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </section>

        {/* ACTIVE SELECTION / SERVER QUOTE & PROMO BAR */}
        {(quote || quoteError) && (
          <section className="bg-white border-2 border-[#00A8A8] rounded-sm p-5 sm:p-6 space-y-4 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              {quoteError ? (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="text-xs text-rose-700 font-medium flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{quoteError}</span>
                  </div>
                  {dprTier !== 'free' && (
                    <button
                      type="button"
                      onClick={() => fetchServerQuote(dprTier, billingInterval)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-rose-300 bg-rose-50 text-rose-800 font-mono text-[10px] uppercase font-bold"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Retry
                    </button>
                  )}
                </div>
              ) : quote ? (
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[#008080] font-bold">
                    Server-Verified Estimate &bull; {quote.beds} Beds
                  </div>
                  <h3 className="text-lg font-bold text-[#0A0F1C] mt-0.5">
                    {quote.name} &mdash; {formatInrFromPaise(quote.totalAmountPaise)}
                    {quote.amountPaise != null && (
                      <span className="text-xs font-normal text-slate-500 ml-2">
                        (Base: {formatInrFromPaise(quote.amountPaise)}
                        {quote.discountPaise && quote.discountPaise > 0
                          ? ` - Promo ${quote.appliedPromoCode}: ${formatInrFromPaise(quote.discountPaise)}`
                          : ''}{' '}
                        + GST: {formatInrFromPaise(quote.gstAmountPaise)})
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    {quote.billingMode === 'recurring'
                      ? `Recurring ${quote.billingInterval} subscription.`
                      : 'One-time project deliverable.'}{' '}
                    Continue to your workspace or request a formal commercial quotation.
                  </p>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-2.5 shrink-0">
                <Link
                  href="/dashboard"
                  className="px-4 py-2.5 rounded-sm bg-[#0A0F1C] text-white font-mono text-[11px] font-bold uppercase tracking-wider hover:bg-slate-800"
                >
                  Open Workspace
                </Link>
                <a
                  href={`${CORPORATE_URL}/contact?intent=${dprTier}-dpr&beds=${snap.beds}&interval=${billingInterval}${quote?.appliedPromoCode ? `&promo=${quote.appliedPromoCode}` : ''}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-[#C6A85A] text-[#0A0F1C] font-mono text-[11px] font-bold uppercase tracking-wider hover:bg-[#d8be73]"
                >
                  <span>Proceed / Request Quote</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* PROMO CODE INPUT BAR */}
            {dprTier !== 'free' && (
              <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase font-bold text-slate-600">
                    <Tag className="w-3.5 h-3.5 text-[#008080]" />
                    <span>Promo Code:</span>
                  </div>
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="Enter code (e.g. INNOVATE10)"
                    className="px-3 py-1.5 text-xs font-mono uppercase border border-slate-300 rounded-sm focus:outline-none focus:border-[#00A8A8] w-52"
                  />
                  <button
                    type="button"
                    onClick={() => fetchServerQuote(dprTier, billingInterval, promoInput)}
                    disabled={loadingTier === dprTier}
                    className="px-3.5 py-1.5 rounded-sm bg-[#0A0F1C] text-white font-mono text-[10px] font-bold uppercase hover:bg-slate-800 disabled:opacity-60"
                  >
                    Apply Code
                  </button>
                  {quote?.appliedPromoCode && (
                    <button
                      type="button"
                      onClick={() => {
                        setPromoInput('');
                        fetchServerQuote(dprTier, billingInterval, '');
                      }}
                      className="text-[10px] font-mono uppercase text-slate-500 underline hover:text-slate-800"
                    >
                      Remove
                    </button>
                  )}
                </div>

                {quote?.promoMessage && (
                  <span
                    className={`text-xs font-medium ${
                      quote.promoStatus === 'applied' ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {quote.promoMessage}
                  </span>
                )}
              </div>
            )}
          </section>
        )}

        {/* SEPARATE 5TH OFFER: TURNKEY CONSULTANCY */}
        <section className="bg-[#0A0F1C] text-white border border-slate-800 rounded-sm p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C6A85A]">
              <Briefcase className="w-3.5 h-3.5" />
              <span>{TURNKEY_CONSULTANCY.priceLabel} &bull; End-to-End Execution</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              {TURNKEY_CONSULTANCY.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">{TURNKEY_CONSULTANCY.tagline}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-slate-200">
              {TURNKEY_CONSULTANCY.includes.map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A85A] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="shrink-0">
            <a
              href={`${CORPORATE_URL}/contact?intent=turnkey-consultancy`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-sm bg-[#C6A85A] text-[#0A0F1C] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#d8be73] transition-colors"
            >
              <span>{TURNKEY_CONSULTANCY.cta}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* GOVERNANCE DISCLAIMER */}
        <section className="bg-white border border-slate-200 rounded-sm p-5 flex items-start gap-3 text-xs text-slate-600">
          <ShieldCheck className="w-4 h-4 text-[#008080] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Validation Boundary:</strong> Preliminary outputs use benchmarked assumptions
            and do not constitute final architectural drawings, statutory approvals, bank sanction,
            or NABH/fire-safety certification. Pricing for Silver, Gold, and Platinum tiers is
            quoted by bed capacity and scope.
          </p>
        </section>
      </main>

      <FreeDprLeadModal
        open={showLeadModal}
        onClose={() => setShowLeadModal(false)}
        defaultProfile={profile}
        defaultBeds={snap.beds}
        estimatedCapexInr={snap.totalCapex}
        initialLead={leadInfo}
        onSuccess={(lead) => {
          setLeadInfo(lead);
          setShowLeadModal(false);
          setShowFreeBrief(true);
        }}
      />

      <FreeBriefModal
        open={showFreeBrief}
        onClose={() => setShowFreeBrief(false)}
        profile={profile}
        snap={snap}
        leadInfo={leadInfo}
        onUpgrade={(tierId, promoCode) => handleSelectTier(tierId, promoCode)}
      />
    </div>
  );
}