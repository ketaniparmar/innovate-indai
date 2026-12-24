import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { calculateServerPricePaise } from '@/lib/server/pricingAndEntitlements';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json();
    const tierId = body?.tierId;
    const beds = Number(body?.beds ?? 100);
    const billingInterval = body?.billingInterval || 'monthly';
    const rawPromo = String(body?.promoCode || '').trim().toUpperCase();

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { error: 'Pricing service not configured' },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey);
    const { data: plan, error } = await supabase
      .from('pricing_plans')
      .select('*')
      .eq('id', tierId)
      .single();

    if (error || !plan) {
      return NextResponse.json({ error: 'Unknown tier' }, { status: 404 });
    }

    // Server-side promo lookup & validation (never trust client discount percentages)
    let coupon = null;
    let promoStatus = null;
    let promoMessage = null;
    let appliedPromoCode = null;
    let discountPct = 0;

    if (rawPromo) {
      const { data: promoRow } = await supabase
        .from('promo_codes')
        .select('*')
        .eq('code', rawPromo)
        .eq('active', true)
        .maybeSingle();

      const now = new Date();
      const notExpired = !promoRow?.expires_at || new Date(promoRow.expires_at) > now;
      const started = !promoRow?.valid_from || new Date(promoRow.valid_from) <= now;
      const withinLimit =
        promoRow?.max_redemptions == null ||
        Number(promoRow.redemption_count || 0) < Number(promoRow.max_redemptions);
      const tierAllowed =
        Array.isArray(promoRow?.applicable_tiers) &&
        promoRow.applicable_tiers.includes(tierId);

      if (promoRow && notExpired && started && withinLimit && tierAllowed) {
        coupon = { active: true, discount_pct: Number(promoRow.discount_pct) };
        appliedPromoCode = promoRow.code;
        discountPct = Number(promoRow.discount_pct);
        promoStatus = 'applied';
        promoMessage = `${promoRow.code} applied (${discountPct}% off).`;
      } else {
        promoStatus = 'invalid';
        promoMessage = `Promo code "${rawPromo}" is invalid, expired, or not applicable to ${plan.name}.`;
      }
    }

    const taxRule =
      plan.billing_mode === 'free'
        ? { code: 'EXEMPT', rateBps: 0, verifiedAt: '2026-12-24', exempt: true }
        : { code: 'SAC-998314', rateBps: 1800, verifiedAt: '2026-12-24', exempt: false };

    const quote = calculateServerPricePaise({
      plan,
      beds,
      billingInterval,
      coupon,
      taxRule,
    });

    return NextResponse.json({
      tierId: plan.id,
      name: plan.name,
      billingMode: plan.billing_mode,
      pricingMode: plan.pricing_mode,
      billingInterval,
      beds,
      appliedPromoCode,
      discountPct,
      promoStatus,
      promoMessage,
      ...quote,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Quote calculation failed' },
      { status: 400 }
    );
  }
}