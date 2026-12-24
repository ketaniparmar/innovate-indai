import { getTierFeatureKeys } from '@/lib/dprTiers';

export function resolveBedBandMultiplier(beds, config = {}) {
  if (!Number.isSafeInteger(beds) || beds < 1) {
    throw new Error('Valid hospital bed capacity is required.');
  }
  const bands = Array.isArray(config.bed_bands) ? config.bed_bands : [];
  for (const band of bands) {
    const min = Number(band.min_beds);
    const max = band.max_beds === null || band.max_beds === undefined ? Infinity : Number(band.max_beds);
    if (Number.isFinite(min) && beds >= min && beds <= max) {
      const mult = Number(band.multiplier);
      if (!Number.isFinite(mult) || mult <= 0) {
        throw new Error('Invalid bed-band multiplier configuration.');
      }
      return mult;
    }
  }
  throw new Error(`No configured bed band matches ${beds} beds.`);
}

export function calculateServerPricePaise({
  plan,
  beds,
  billingInterval = 'monthly',
  coupon = null,
  taxRule = null, // { code, rateBps, verifiedAt, exempt }
}) {
  if (!plan || !plan.active) {
    throw new Error('Selected pricing plan is inactive or unavailable.');
  }
  if (!taxRule || typeof taxRule.rateBps !== 'number' || taxRule.rateBps < 0) {
    throw new Error('Server-controlled tax classification is required.');
  }

  if (plan.pricing_mode === 'quote') {
    return {
      mode: 'quote',
      currency: 'INR',
      amountPaise: null,
      discountPaise: 0,
      gstAmountPaise: 0,
      totalAmountPaise: null,
      taxSnapshot: taxRule,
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
      taxSnapshot: { ...taxRule, rateBps: 0 },
    };
  }

  let amountPaise;
  if (plan.billing_mode === 'recurring') {
    const intervalPrices = plan.plan_prices_paise || {};
    if (!['monthly', 'quarterly', 'annual'].includes(billingInterval)) {
      throw new Error('Unsupported billing interval.');
    }
    if (intervalPrices[billingInterval] === undefined || intervalPrices[billingInterval] === null) {
      throw new Error(`No configured price for ${billingInterval} billing interval.`);
    }
    amountPaise = Number(intervalPrices[billingInterval]);
  } else if (plan.pricing_mode === 'bed_based') {
    const mult = resolveBedBandMultiplier(beds, plan.config);
    const base = Number(plan.base_price_paise);
    if (!Number.isSafeInteger(base) || base < 0) {
      throw new Error('Invalid plan base_price_paise.');
    }
    amountPaise = Math.round((base * mult) / 10000) * 10000;
  } else {
    amountPaise = Number(plan.base_price_paise);
  }

  if (!Number.isSafeInteger(amountPaise) || amountPaise < 0) {
    throw new Error('Computed amount_paise is invalid.');
  }

  let discountPaise = 0;
  if (coupon?.active && Number(coupon.discount_pct) > 0) {
    discountPaise = Math.min(
      amountPaise,
      Math.round(amountPaise * (Number(coupon.discount_pct) / 100))
    );
  }

  const taxablePaise = amountPaise - discountPaise;
  const gstAmountPaise = taxRule.exempt
    ? 0
    : Math.round((taxablePaise * taxRule.rateBps) / 10000);

  return {
    mode: plan.pricing_mode,
    currency: 'INR',
    billingInterval: plan.billing_mode === 'recurring' ? billingInterval : null,
    razorpayPlanId: plan.razorpay_plan_ids?.[billingInterval] ?? null,
    amountPaise,
    discountPaise,
    gstAmountPaise,
    totalAmountPaise: taxablePaise + gstAmountPaise,
    taxSnapshot: taxRule,
  };
}

/**
 * Evaluates all active grants matching the caller's user/org/project context.
 * Project-scoped grants only apply when grant.project_id === context.projectId.
 */
export function authorizeFeatureMultiGrant({
  grants = [],
  context = {}, // { userId, orgId, projectId, isOrgMember, isAdmin }
  requiredFeatureKey,
  now = new Date(),
}) {
  if (typeof requiredFeatureKey !== 'string' || !requiredFeatureKey.trim()) {
    return { allowed: false, reason: 'invalid_feature_key', matchedGrants: [] };
  }

  const serverKeys = getTierFeatureKeys('free');
  if (serverKeys.has(requiredFeatureKey)) {
    return { allowed: true, reason: 'free_tier', matchedGrants: [] };
  }

  const matchedGrants = [];

  for (const g of grants) {
    if (!g || g.status !== 'active') continue;
    if (g.valid_until && new Date(g.valid_until) <= now) continue;

    const scope = g.scope || 'project';
    const scopeMatches =
      scope === 'personal'
        ? Boolean(context.userId && g.user_id === context.userId)
        : scope === 'organization'
          ? Boolean(context.orgId && g.org_id === context.orgId && (context.isOrgMember || context.isAdmin))
          : scope === 'project'
            ? Boolean(
                context.projectId &&
                  g.project_id === context.projectId &&
                  (g.user_id === context.userId || (g.org_id && g.org_id === context.orgId && context.isOrgMember) || context.isAdmin)
              )
            : false;

    if (!scopeMatches) continue;

    const keys = getTierFeatureKeys(g.tier_id);
    if (keys.has(requiredFeatureKey)) {
      matchedGrants.push(g);
    }
  }

  return {
    allowed: matchedGrants.length > 0,
    reason: matchedGrants.length > 0 ? 'ok' : 'upgrade_required',
    matchedGrants,
  };
}

export function normalizeSubscriptionStatus(providerStatus) {
  switch (String(providerStatus || '').toLowerCase()) {
    case 'created':
      return 'pending';
    case 'authenticated':
      return 'authenticated';
    case 'active':
    case 'resumed':
      return 'active';
    case 'pending':
    case 'halted':
      return 'past_due';
    case 'paused':
      return 'paused';
    case 'cancelled':
    case 'completed':
      return 'cancelled';
    case 'expired':
      return 'expired';
    default:
      return 'past_due';
  }
}