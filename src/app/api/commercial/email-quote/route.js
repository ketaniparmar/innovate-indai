import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { calculateServerPricePaise } from '@/lib/server/pricingAndEntitlements';
import { buildQuoteEmailHtml, sendBrandedEmail } from '@/lib/server/documentMailer';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      tierId,
      beds = 50,
      billingInterval = 'monthly',
      fullName,
      designation,
      hospitalName,
      email,
      city,
      state,
      speciality,
      projectMode,
    } = body || {};

    if (!email || !tierId) {
      return NextResponse.json({ error: 'Email and tierId are required.' }, { status: 400 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { data: plan, error } = await supabase
      .from('pricing_plans')
      .select('*')
      .eq('id', tierId)
      .single();

    if (error || !plan) {
      return NextResponse.json({ error: 'Pricing plan not found.' }, { status: 404 });
    }

    const taxRule =
      plan.billing_mode === 'free'
        ? { code: 'EXEMPT', rateBps: 0, verifiedAt: '2026-12-24', exempt: true }
        : { code: 'SAC-998314', rateBps: 1800, verifiedAt: '2026-12-24', exempt: false };

    const quote = calculateServerPricePaise({
      plan,
      beds: Number(beds),
      billingInterval,
      taxRule,
    });

    const quoteRef = `II-QT-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
    const html = buildQuoteEmailHtml({
      quoteRef,
      customerName: fullName || 'Project Promoter',
      designation,
      hospitalName: hospitalName || 'Proposed Hospital Project',
      city,
      state,
      beds: Number(beds),
      speciality,
      projectMode,
      tierName: plan.name,
      billingMode: plan.billing_mode,
      billingInterval,
      amountPaise: quote.amountPaise,
      discountPaise: quote.discountPaise,
      gstAmountPaise: quote.gstAmountPaise,
      totalAmountPaise: quote.totalAmountPaise,
    });

    const mailResult = await sendBrandedEmail({
      to: email,
      subject: `INNOVATE INDIA Quotation (${quoteRef}) — ${plan.name} for ${hospitalName || `${beds}-Bed Hospital`}`,
      html,
    });

    return NextResponse.json({ ok: true, quoteRef, quote, emailSent: mailResult.sent });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to email quotation.' },
      { status: 400 }
    );
  }
}