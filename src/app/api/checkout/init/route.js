import { supabase } from '../../../../lib/supabase';
import { Cashfree } from "cashfree-pg";
import { v4 as uuidv4 } from 'uuid';

export async function POST(req) {
  try {
    // 1. BUILD-SAFE CASHFREE INITIALIZATION
    Cashfree.XClientId = process.env.CASHFREE_APP_ID;
    Cashfree.XClientSecret = process.env.CASHFREE_SECRET_KEY;
    Cashfree.XEnvironment = Cashfree.Environment?.PRODUCTION || 'SANDBOX';

    const { project_id } = await req.json();
    if (!project_id) throw new Error("Project ID required");

    // 2. Verify Project State & Get User Details
    const { data: project } = await supabase
      .from('projects')
      .select('status, user_id, users(phone, email)')
      .eq('id', project_id)
      .single();

    if (!project || !project.user_id) throw new Error("Unauthorized");
    if (project.status === 'PAID') return new Response(JSON.stringify({ error: "Already unlocked" }), { status: 400 });

    const idempotency_key = uuidv4();
    const order_id = `INV_${project_id.slice(0,8)}_${Date.now()}`;
    const amount = 14999; // Cashfree uses standard rupees, not paise

    // 3. Create Cashfree Order
    const requestData = {
      order_amount: amount,
      order_currency: "INR",
      order_id: order_id,
      customer_details: {
        customer_id: project.user_id,
        customer_name: "Hospital Promoter",
        customer_email: project.users?.email || "admin@innovateindia.in",
        customer_phone: project.users?.phone || "9999999999"
      },
      order_meta: {
        // We handle fulfillment via webhook, but provide a fallback redirect
        return_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?order_id={order_id}`,
        payment_methods: "cc,dc,nb,upi"
      }
    };

    const response = await Cashfree.PGCreateOrder("2023-08-01", requestData);

    // 4. Log Pending Payment to DB
    await supabase.from('payments').insert([{
      project_id,
      user_id: project.user_id,
      order_id: order_id,
      idempotency_key,
      amount: amount,
      status: 'created',
    }]);

    // Return the crucial Payment Session ID to the frontend
    return new Response(JSON.stringify({
      payment_session_id: response.data.payment_session_id,
      order_id: order_id
    }), { status: 200 });

  } catch (err) {
    console.error('[CASHFREE_INIT_ERROR]:', err);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}