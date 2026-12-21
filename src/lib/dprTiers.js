export const DPR_TIERS = [
  {
    id: 'free',
    inherits: null,
    name: 'Free Brief',
    badge: 'Start Your Hospital Journey',
    priceLabel: '₹0',
    pricing: { mode: 'free', amount: 0, currency: 'INR' },
    chargeable: false,
    tagline: 'Understand your hospital project before investing.',
    deliverables: ['Branded Preliminary Feasibility PDF'],
    includes: [
      'Hospital type and proposed bed capacity',
      'City tier and preliminary market feasibility',
      'Initial specialty and department requirements',
      'Indicative department-wise area norms',
      'Preliminary CapEx investment range',
      'Basic statutory approval roadmap',
      'Initial project assumptions and risk summary',
    ],
    limitations: [
      'Indicative calculations only',
      'No detailed engineering drawings',
      'No verified BOQ or bank-submission model',
    ],
    featureKeys: ['dpr.preliminary', 'feasibility.basic', 'report.pdf.free'],
    cta: 'Generate Free DPR',
  },
  {
    id: 'silver',
    inherits: 'free',
    name: 'Silver DPR',
    badge: 'Professional Planning',
    priceLabel: 'Request Pricing',
    pricing: { mode: 'quote', amount: null, currency: 'INR' },
    chargeable: true,
    tagline: 'Complete preliminary technical, operational and financial planning.',
    deliverables: [
      'Professional DPR PDF',
      'Editable Word Document',
      'Department-wise Area Statement',
      'Preliminary BOQ Summary',
    ],
    includes: [
      'Everything included in Free Brief',
      'Executive summary and project rationale',
      'Specialty-wise and department-wise bed mix',
      'Department-wise area and adjacency planning',
      'Clinical workflow and circulation requirements',
      'Civil, structural and architectural scope outline',
      'Electrical, HVAC, plumbing and MGPS requirements',
      'Fire and life safety infrastructure scope',
      'Medical equipment and furniture schedule',
      'Preliminary construction and infrastructure costs',
      'Initial staffing and operational expenditure',
      'Five-year revenue and operating projections',
      'Preliminary break-even analysis',
      'Statutory approval and implementation roadmap',
      'Project assumptions and risk assessment',
    ],
    limitations: [
      'BOQ summary is not a construction tender BOQ',
      'No lender-validated financial certification',
      'Detailed construction drawings are separate',
    ],
    featureKeys: [
      'dpr.silver.full',
      'planning.department',
      'planning.workflow',
      'engineering.scope',
      'equipment.schedule',
      'financial.basic',
      'boq.summary',
      'report.pdf',
      'report.docx',
    ],
    cta: 'Unlock Silver DPR',
  },
  {
    id: 'gold',
    inherits: 'silver',
    name: 'Gold Bankable',
    badge: 'Investor & Lender Grade',
    priceLabel: 'Request Pricing',
    pricing: { mode: 'quote', amount: null, currency: 'INR' },
    chargeable: true,
    tagline: 'Advanced financial modelling, detailed costing and investment intelligence.',
    deliverables: [
      'Detailed Bank-Oriented DPR PDF',
      'Editable Word DPR',
      'Excel Financial Projection Model',
      'Detailed BOQ Workbook',
      'Funding and Sensitivity Analysis',
    ],
    includes: [
      'Everything included in Silver DPR',
      'Detailed project cost and funding structure',
      'Department-wise detailed BOQ calculations',
      'Item-wise quantities, units and cost estimates',
      'Medical equipment and infrastructure costing',
      'Line-item GST treatment and tax reconciliation',
      'Promoter contribution and loan scenarios',
      'Loan moratorium and amortization schedule',
      'Debt Service Coverage Ratio (DSCR)',
      'Internal Rate of Return (IRR)',
      'Net Present Value (NPV) and payback analysis',
      '11-year financial projections, configurable by project',
      'Projected Profit & Loss Statement',
      'Projected Balance Sheet',
      'Projected Cash Flow Statement',
      'Base, optimistic, downside and severe downside scenarios',
      'Occupancy and revenue sensitivity analysis',
      'Interest rate and operating cost sensitivity',
      'Working capital and debt servicing analysis',
      'Investment risk and mitigation assessment',
    ],
    limitations: [
      'Bank sanction is subject to lender assessment',
      'Projections depend on verified user inputs and assumptions',
      'Tax treatment must be validated for applicable transactions',
    ],
    featureKeys: [
      'dpr.gold.full',
      'financial.advanced',
      'financial.dscr',
      'financial.irr',
      'financial.npv',
      'financial.amortization',
      'financial.sensitivity',
      'financial.balance_sheet',
      'financial.cashflow',
      'boq.detailed',
      'boq.excel',
      'report.xlsx',
    ],
    cta: 'Unlock Gold Bankable DPR',
  },
  {
    id: 'platinum',
    inherits: 'gold',
    name: 'Platinum OS',
    badge: 'Complete Project Intelligence',
    priceLabel: 'Request Pricing',
    pricing: { mode: 'quote', amount: null, currency: 'INR' },
    chargeable: true,
    tagline: 'One integrated workspace for hospital project execution, compliance and management.',
    deliverables: [
      'Everything in Gold Bankable',
      'ProWorkspace Hospital Project OS',
      'NABH Readiness & CAPA Management',
      'Fire & Statutory Compliance Tracker',
      'Project Management Dashboard',
      'Vendor and Procurement Management',
      'Consultancy Review & Handoff',
    ],
    includes: [
      'Everything included in Gold Bankable',
      'NABH Hospital Accreditation Standards 6th Edition',
      '10-chapter readiness management (639 objective / 105 core elements)',
      'Requirement-wise evidence management & CAPA',
      'Internal audit, mock assessment & readiness reports',
      'Jurisdiction-specific Fire & Life Safety tracker',
      'NBC 2016 Part 4 reference mapping',
      'Gujarat Fire Safety approval and renewal workflow',
      'GPCB, biomedical waste & AERB approval tracking',
      'Project milestone, Gantt & task tracking',
      'Vendor quotation, procurement & inspection tracking',
      'Budget versus actual cost monitoring & delay alerts',
      'AI document audit, compliance gaps & multi-project dashboard',
      'Consultant review and project handoff',
    ],
    limitations: [
      'Statutory approvals remain subject to authorities',
      'NABH accreditation requires independent assessment',
      'Professional validation is required for engineering deliverables',
    ],
    featureKeys: [
      'compliance.nabh',
      'compliance.fire',
      'compliance.statutory',
      'compliance.capa',
      'compliance.evidence',
      'compliance.audit',
      'project.workspace',
      'project.gantt',
      'project.procurement',
      'project.vendor',
      'project.inspection',
      'project.budget_tracking',
      'ai.document_audit',
      'ai.risk_intelligence',
      'project.multi_project',
      'consultancy.handoff',
    ],
    cta: 'Explore Platinum OS',
  },
];

export const TURNKEY_CONSULTANCY = {
  id: 'turnkey',
  name: 'INNOVATE INDIA – Turnkey Consultancy',
  tagline: 'From digital planning to physical execution.',
  priceLabel: 'Custom Engagement',
  includes: [
    'Professional hospital feasibility validation',
    'Detailed architectural and engineering coordination',
    'Medical equipment planning and procurement',
    'MGPS, HVAC and infrastructure consultancy',
    'NABH and statutory readiness consultancy',
    'Project execution supervision and commissioning',
  ],
  cta: 'Request Expert Consultation',
};

const TIER_BY_ID = new Map(DPR_TIERS.map((tier) => [tier.id, tier]));

export function getTierFeatureKeys(tierId) {
  const features = new Set();
  const visited = new Set();

  let currentId = tierId;

  while (currentId) {
    if (visited.has(currentId)) {
      throw new Error(`Circular tier inheritance: ${currentId}`);
    }

    visited.add(currentId);

    const tier = TIER_BY_ID.get(currentId);
    if (!tier) return new Set();

    for (const feature of tier.featureKeys ?? []) {
      features.add(feature);
    }

    currentId = tier.inherits ?? null;
  }

  return features;
}

export function hasFeature(tierId, featureKey) {
  if (
    typeof featureKey !== 'string' ||
    !featureKey.trim() ||
    !TIER_BY_ID.has(tierId)
  ) {
    return false;
  }

  return getTierFeatureKeys(tierId).has(featureKey);
}