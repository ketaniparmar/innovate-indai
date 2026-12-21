import { Cashfree } from "cashfree-pg";
import { apiSuccess, apiError } from '../../../../lib/api-utils';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase outside to keep it warm
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

export async function POST(request) {
  try {
    // 1. BUILD-SAFE SDK INITIALIZATION
    // We initialize inside the handler to prevent the 'PRODUCTION' reading error during npm run build
    Cashfree.XClientId = process.env.CASHFREE_APP_ID;
    Cashfree.XClientSecret = process.env.CASHFREE_SECRET_KEY;
    
    // Safety check: Fallback to 'SANDBOX' if the SDK object is missing during build
    const env = Cashfree.Environment?.PRODUCTION || 'SANDBOX';
    Cashfree.XEnvironment = env;

    const body = await request.json();
    const { projectId, amount, customerName, customerEmail, customerPhone } = body;

    if (!projectId) return apiError("INVALID_INPUT", "Project ID missing", 400);

    // 2. CREATE CASHFREE ORDER
    const expiryDate = new Date();
    expiryDate.setMinutes(expiryDate.getMinutes() + 30);

    const requestData = {
      order_amount: amount || 9999,
      order_currency: "INR",
      order_id: `INV_${projectId.slice(0,8)}_${Date.now()}`,
      customer_details: {
        customer_id: projectId,
        customer_name: customerName || "Ketan Parmar",
        customer_email: customerEmail || "admin@innovateindia.com",
        customer_phone: customerPhone || "9999999999"
      },
      order_meta: {
        return_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?order_id={order_id}`,
        payment_methods: "cc,dc,nb,upi"
      },
      order_expiry_time: expiryDate.toISOString()
    };

    const response = await Cashfree.PGCreateOrder("2023-08-01", requestData);
    
    return apiSuccess(response.data);

  } catch (err) {
    console.error('🔴 [CASHFREE_BUILD_SAFE_ERROR]:', err);
    return apiError("CHECKOUT_FAILED", err.message || "Failed to initialize payment", 500);
  }
}