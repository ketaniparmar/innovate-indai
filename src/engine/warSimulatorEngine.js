/**
 * INNOVATE INDAI - FINANCIAL SIMULATION ENGINE
 * Core logic for Institutional-Grade NABH 6.0 Projections
 * Version: 1.0.0 (Production Locked)
 */

export const runWarSimulation = (params) => {
  // 1. EXTRACT PARAMETERS (With safe fallbacks)
  const { 
    beds = 60, 
    totalCapex = 330000000, 
    occupancyRate = 0.60, 
    avgTicketSize = 18000,
    compliance = 'nabh_6' 
  } = params;

  // Prevent divide-by-zero or NaN errors if inputs are missing
  if (!beds || !totalCapex) {
    return {
      metrics: { probability: 0, avgDscr: 0, worstDscr: 0, isBankable: false },
      projections: []
    };
  }

  // 2. BANK LOAN ASSUMPTIONS (Indian Healthcare Standards)
  const debtPercentage = 0.70; // 70% Bank Loan, 30% Promoter Equity
  const loanAmount = totalCapex * debtPercentage;
  const annualInterestRate = 0.105; // 10.5% standard healthcare lending rate
  const termYears = 7; // 7-year principal repayment term

  // Calculate Annual Debt Service (EMI = Principal + Interest)
  const r = annualInterestRate;
  // Standard PMT formula: P * (r * (1+r)^n) / ((1+r)^n - 1)
  // Simplified for annual cash flow modeling:
  const annualDebtService = loanAmount > 0 
    ? (loanAmount * r) / (1 - Math.pow(1 + r, -termYears)) 
    : 0;

  // 3. 10-YEAR PROJECTION LOOP
  const projections = [];
  let dscrArray = [];
  
  let currentOccupancy = occupancyRate;
  let currentTicket = avgTicketSize;

  for (let year = 1; year <= 10; year++) {
    // A. Calculate Gross Revenue
    // Formula: Operational Beds * Daily Occupancy * Average Revenue Per Occupied Bed * 365 Days
    const revenue = beds * currentOccupancy * currentTicket * 365;

    // B. Calculate EBITDA
    // NABH 6.0 Standard Hospitals typically scale margins as operations stabilize
    // Year 1 starts lower (e.g., 15%), capping out around 26% max efficiency
    const ebitdaMargin = Math.min(0.26, 0.15 + (year * 0.02));
    const ebitda = revenue * ebitdaMargin;

    projections.push({
      year: `Year ${year}`,
      revenue: Math.round(revenue),
      ebitda: Math.round(ebitda)
    });

    // C. Calculate DSCR (Debt Service Coverage Ratio)
    // Only calculated during the 7-year loan term
    if (year <= termYears) {
      // DSCR = EBITDA / Annual Debt Service
      const dscr = annualDebtService > 0 ? (ebitda / annualDebtService) : 3.0; // Default to safe if no debt
      dscrArray.push(dscr);
    }

    // D. Apply Year-over-Year Growth Multipliers
    // Occupancy usually plateaus around 85% for a well-run hospital
    currentOccupancy = Math.min(0.85, currentOccupancy + 0.03); 
    // Healthcare inflation/pricing power generally increases ARPOB by ~5% annually
    currentTicket = currentTicket * 1.05; 
  }

  // 4. KPI AGGREGATION
  const avgDscr = dscrArray.length > 0 
    ? dscrArray.reduce((sum, val) => sum + val, 0) / dscrArray.length 
    : 0;
    
  const worstDscr = dscrArray.length > 0 
    ? Math.min(...dscrArray) 
    : 0;

  // Bankability Thresholds
  // Indian banks typically require a minimum DSCR of 1.20x to 1.30x. We use 1.25x as the strict cutoff.
  const isBankable = worstDscr >= 1.25;

  // Safety Probability Scoring (Custom Algorithm)
  // DSCR of 2.0x or higher is considered 99.9% safe. Below 1.0x is 0%.
  let probability = ((avgDscr - 1) / 1.0) * 100;
  if (probability > 99.9) probability = 99.9;
  if (probability < 0.1) probability = 0.1;

  // 5. RETURN PAYLOAD TO UI
  return {
    metrics: {
      probability,
      avgDscr,
      worstDscr,
      isBankable
    },
    projections
  };
};