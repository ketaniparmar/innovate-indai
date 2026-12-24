import { getTierFeatureKeys, hasFeature } from '@/lib/dprTiers';

export function resolveBedBandMultiplier(beds, config = {}) {
  const count = Math.max(1, Number(beds) || 50);
  const bands = Array.isArray(config.bed_bands) ? config.bed_bands : [];

  for (const band of bands) {
    const min = Number(band.min_beds ?? 1);
    const max = band.max_beds === null || band.max_beds === undefined ? Infinity : Number(band.max_beds);
    if (count >= min && count <= max) {
      return Number(band.multiplier ?? 1);
    }
  }
  return 1;
}

export function calculateServerPricePaise({
  plan,
  beds,
  billingInterval = 'monthly',
  coupon = null,
  gstRatePct = 18,
}) {
  if (!plan || !plan.active) {
    throw new Error('Selected pricing plan is inactive or unavailable.');
  }

  if (plan.pricing_mode === 'quote') {
    return {
      mode: 'quote',
      currency: 'INR',
      amountPaise: null,
      discountPaise: 0,
      gstAmountPaise: 0,
      totalAmountPaise: null,
    };
  }

  if (plan.billing_mode === 'free' || plan.pricing_mode === 'free') {
    return {
      mode: 'free',
      currency: 'INR',
      amountPaise: 0,
      discountPaise: 0,
      gstAmountPaise: 0,
      totalAmountPaise: 0,
    };
  }

  let amountPaise = Number(plan.base_price_paise) || 0;

  if (plan.pricing_mode === 'bed_based') {
    const mult = resolveBedBandMultiplier(beds, plan.config);
    // Round to nearest ₹100 (10,000 paise) for clean commercial checkout
    amountPaise = Math.round((amountPaise * mult) / 10000) * 10000;
  } else if (plan.billing_mode === 'recurring' && billingInterval === 'annual') {
    const annualGross = amountPaise * 12;
    const discountPct = Number(plan.annual_discount_pct) || 0;
    amountPaise = Math.round(annualGross * (1 - discountPct / 100));
  }

  let discountPaise = 0;
  if (coupon?.active && Number(coupon.discount_pct) > 0) {
    discountPaise = Math.round(amountPaise * (Number(coupon.discount_pct) / 100));
  }

  const taxablePaise = Math.max(0, amountPaise - discountPaise);
  const gstAmountPaise = Math.round(taxablePaise * (Number(gstRatePct) / 100));

  return {
    mode: plan.pricing_mode,
    currency: 'INR',
    amountPaise,
    discountPaise,
    gstAmountPaise,
    totalAmountPaise: taxablePaise + gstAmountPaise,
  };
}

export function authorizeFeature({ grant, requiredFeatureKey }) {
  if (typeof requiredFeatureKey !== 'string' || !requiredFeatureKey.trim()) {
    return { allowed: false, tierId: null, reason: 'invalid_feature_key' };
  }

  if (!grant) {
    const allowed = hasFeature('free', requiredFeatureKey);
    return { allowed, tierId: 'free', reason: allowed ? 'ok' : 'upgrade_required' };
  }

  const isExpired = grant.valid_until && new Date(grant.valid_until) <= new Date();
  if (grant.status !== 'active' || isExpired) {
    const allowed = hasFeature('free', requiredFeatureKey);
    return {
      allowed,
      tierId: 'free',
      reason: allowed ? 'ok_fallback_free' : 'grant_expired_or_inactive',
    };
  }

  const allowed = getTierFeatureKeys(grant.tier_id).has(requiredFeatureKey);
  return {
    allowed,
    tierId: grant.tier_id,
    reason: allowed ? 'ok' : 'upgrade_required',
  };
}