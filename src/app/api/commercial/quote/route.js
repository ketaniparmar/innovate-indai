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

    // Server-controlled tax classification lookup (do not trust client-supplied rates)
    const taxRule =
      plan.billing_mode === 'free'
        ? { code: 'EXEMPT', rateBps: 0, verifiedAt: '2026-12-24', exempt: true }
        : { code: 'SAC-998314', rateBps: 1800, verifiedAt: '2026-12-24', exempt: false };

    const quote = calculateServerPricePaise({
      plan,
      beds,
      billingInterval,
      taxRule,
    });

    return NextResponse.json({
      tierId: plan.id,
      name: plan.name,
      billingMode: plan.billing_mode,
      pricingMode: plan.pricing_mode,
      billingInterval,
      beds,
      ...quote,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Quote calculation failed' },
      { status: 400 }
    );
  }
}