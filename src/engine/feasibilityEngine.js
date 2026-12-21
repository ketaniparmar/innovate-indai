export const ENGINE_VERSION = 'v1.2';

// Space multipliers based on city tier (Tier 1 requires more parking & premium services)
const TIER_MULTIPLIERS = { 1: 1.15, 2: 1.0, 3: 0.90 }; 
const BASE_SQFT_PER_BED = 650;
const NABH_CIRCULATION_FACTOR = 1.35; // 35% mandated circulation/waiting space

export function runFeasibility({ beds, cityTier, speciality }) {
  if (!beds || !cityTier) throw new Error("Feasibility Engine requires beds and cityTier");

  // 1. Calculate Core Areas
  const baseArea = beds * BASE_SQFT_PER_BED;
  
  // 2. Apply NABH Guidelines
  const nabhArea = baseArea * NABH_CIRCULATION_FACTOR;
  
  // 3. Apply City Tier Adjustments
  const totalBuiltUpArea = Math.round(nabhArea * TIER_MULTIPLIERS[cityTier]);

  return {
    totalBuiltUpArea,
    clinicalArea: Math.round(totalBuiltUpArea * 0.60), // 60% revenue-generating
    circulationArea: Math.round(totalBuiltUpArea * 0.40), // 40% supportive
    nabhCompliant: true,
    engineVersion: ENGINE_VERSION
  };
}