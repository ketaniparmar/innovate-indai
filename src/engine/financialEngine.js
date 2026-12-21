import { ENGINE_VERSION } from './feasibilityEngine';

// Construction cost per sq.ft (Civil + MEP) based on Tier
const CONST_COST_PER_SQFT = { 1: 3500, 2: 2800, 3: 2200 };

// Base medical equipment cost per bed based on Tier
const EQUIP_COST_PER_BED = { 1: 1800000, 2: 1200000, 3: 800000 };

// Speciality Multipliers (e.g., Oncology requires massive equipment capex)
const SPECIALITY_MULTIPLIERS = {
  'multispeciality': 1.0,
  'cardiology': 1.4,
  'oncology': 1.8,
  'maternity': 0.8
};

export function runFinancials({ beds, cityTier, speciality, totalBuiltUpArea }) {
  if (!totalBuiltUpArea) throw new Error("Financial Engine requires totalBuiltUpArea");

  const specMultiplier = SPECIALITY_MULTIPLIERS[speciality.toLowerCase()] || 1.0;

  // 1. Core Capex Pillars
  const constructionCost = totalBuiltUpArea * CONST_COST_PER_SQFT[cityTier];
  const equipmentCost = beds * EQUIP_COST_PER_BED[cityTier] * specMultiplier;
  
  // 2. Soft Costs (Licensing, Architect Fees, Pre-op)
  const softCosts = constructionCost * 0.08; 

  // 3. Total Project Outlay
  const totalCapex = constructionCost + equipmentCost + softCosts;

  return {
    totalCapex,
    breakdown: {
      constructionCost,
      equipmentCost,
      softCosts
    },
    costPerBed: Math.round(totalCapex / beds),
    engineVersion: ENGINE_VERSION
  };
}