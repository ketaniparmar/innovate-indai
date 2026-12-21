import { z } from 'zod';

// 1. FEASIBILITY INIT (Guest Entry)
export const feasibilityInitSchema = z.object({
  beds: z.number().int().min(10).max(1000),
  cityTier: z.number().int().min(1).max(3),
  speciality: z.string().min(2),
  engineVersion: z.string().default('v1.2') // Must match current math engine
});

// 2. LEAD CAPTURE (Auth Wall)
export const authCaptureSchema = z.object({
  projectId: z.string().uuid(),
  email: z.string().email(),
  // E.164 standard phone validation. Optional initially, critical for WA later.
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Invalid international phone format").optional() 
});

// 3. REVENUE ENGINE (Checkout Init)
// Using 'as const' to ensure TypeScript strictly infers the tuple for Zod enums
const planTypes = ['pro', 'enterprise'] as const;
export const checkoutInitSchema = z.object({
  projectId: z.string().uuid(),
  idempotencyKey: z.string().uuid(), 
  planType: z.enum(planTypes)
});

// 4. CRM STAGE TRANSITION (Internal Safety)
const crmStages = ['NEW', 'ENGAGED', 'QUALIFIED_LEAD', 'PAID', 'EXECUTION', 'UPSELL'] as const;
export const crmUpdateSchema = z.object({
  projectId: z.string().uuid(),
  newStage: z.enum(crmStages),
  note: z.string().optional()
});

// 5. AUTOMATION DISPATCH (Internal Event Queueing)
export const automationDispatchSchema = z.object({
  projectId: z.string().uuid(),
  eventType: z.string(),
  // THE FIX: Explicitly passing Key (string) and Value (any) to satisfy Zod's 2-3 argument rule
  payload: z.record(z.string(), z.any()) 
});