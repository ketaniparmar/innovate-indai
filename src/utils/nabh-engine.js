// src/utils/nabh-engine.js

export const calculateNABHArea = (beds, speciality, tier) => {
  // Base sq.ft per bed requirements (Indian Standards)
  const baseAreaPerBed = {
    general: 450,
    maternity: 500,
    cardiac: 650,
    oncology: 650,
    multispeciality: 600,
    superspeciality: 750
  };

  let areaPerBed = baseAreaPerBed[speciality] || 600;

  // NABH 6.0 Compliance Multipliers
  // NABH requires wider corridors (2.4m), specific CSSD zoning, isolation rooms, etc.
  const nabhMultiplier = 1.18; // Adds 18% space for compliance

  // Tier adjustments (Tier 1 usually builds vertically with more non-clinical premium space)
  const tierMultiplier = tier === 1 ? 1.05 : 1.0;

  const totalCalculatedArea = Math.round(beds * areaPerBed * nabhMultiplier * tierMultiplier);

  return {
    totalAreaSqFt: totalCalculatedArea,
    areaPerBed: Math.round(totalCalculatedArea / beds),
    isNABHCompliant: true,
    breakdown: {
      clinical: Math.round(totalCalculatedArea * 0.60),
      circulation: Math.round(totalCalculatedArea * 0.25), // NABH strict requirement
      services: Math.round(totalCalculatedArea * 0.15)
    }
  };
};

export const calculateFinancials = (beds, areaSqFt, cityTier) => {
  const buildRates = { 1: 3800, 2: 3100, 3: 2400 }; // ₹/sqft
  const equipRates = { 1: 45e5, 2: 25e5, 3: 15e5 }; // ₹/bed

  const civilCost = (areaSqFt || 0) * (buildRates[cityTier] || 3100);
  const medicalCost = (beds || 0) * (equipRates[cityTier] || 25e5);
  const total = (civilCost + medicalCost) * 1.15; // +15% Soft Costs

  return {
    totalProjectCost: total,
    civilCost,
    equipmentCost: medicalCost,
    ebitda: total * 0.22,
    dscr: Number(((total * 0.22) / (total * 0.7 * 0.12)).toFixed(2))
  };
};