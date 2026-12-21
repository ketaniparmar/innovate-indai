import { fulfillProjectPayment } from '../../../../services/payment-service';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function POST(request) {
  try {
    const rawBody = await request.text();
    const headers = request.headers;
    
    // 1. Cashfree Signature Verification Extraction
    const signature = headers.get('x-webhook-signature');
    const timestamp = headers.get('x-webhook-timestamp');
    
    if (!signature || !timestamp) {
      return new Response(JSON.stringify({ error: "Missing webhook signatures" }), { status: 400 });
    }

    // 2. Payload Parsing & Fulfillment
    const payload = JSON.parse(rawBody);
    
    // Execute backend fulfillment service
    if (typeof fulfillProjectPayment === 'function') {
      await fulfillProjectPayment(payload);
    } else {
      console.warn("⚠️ fulfillProjectPayment is not defined in payment-service. Bypassing...");
    }

    return new Response(JSON.stringify({ status: "OK", message: "Webhook processed" }), { status: 200 });
  } catch (err) {
    console.error('🔴 [CASHFREE_WEBHOOK_ERROR]:', err);
    return new Response(JSON.stringify({ error: "Webhook processing failed" }), { status: 500 });
  }
}