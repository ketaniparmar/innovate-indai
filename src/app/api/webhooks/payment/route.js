import { supabase } from '../../../../lib/supabase';
import crypto from 'crypto';

export async function POST(req) {
  try {
    const bodyText = await req.text();
    
    // Cashfree specific headers
    const signature = req.headers.get("x-webhook-signature");
    const timestamp = req.headers.get("x-webhook-timestamp");

    // 1. Cryptographic Verification (Cashfree Logic)
    const dataToVerify = timestamp + bodyText;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.CASHFREE_SECRET_KEY)
      .update(dataToVerify)
      .digest('base64');

    if (signature !== expectedSignature) {
      console.error("🔴 INVALID CASHFREE SIGNATURE");
      return new Response("Unauthorized", { status: 400 });
    }

    const event = JSON.parse(bodyText);

    // 2. Process Successful Payment
    if (event.type === "PAYMENT_SUCCESS_WEBHOOK") {
      const order_id = event.data.order.order_id;
      const payment_id = event.data.payment.cf_payment_id;

      // 3. Fetch Pending Payment from DB
      const { data: paymentRecord } = await supabase
        .from("payments")
        .select("project_id, user_id, status")
        .eq("order_id", order_id)
        .single();

      if (!paymentRecord) return new Response("Order not found", { status: 404 });
      if (paymentRecord.status === "paid") return new Response("Already processed", { status: 200 });

      // 4. Database Transaction (Update Payment, User, and Project)
      await supabase.from("payments")
        .update({ status: "paid", payment_id: payment_id.toString() })
        .eq("order_id", order_id);

      await supabase.from("users").update({ role: "PRO" }).eq("id", paymentRecord.user_id);
      await supabase.from("projects").update({ status: 'PAID', crm_stage: 'PAID' }).eq("id", paymentRecord.project_id);

      // 5. Ping n8n for "Payment Success" WhatsApp flow
      if (process.env.N8N_WEBHOOK_URL) {
        fetch(process.env.N8N_WEBHOOK_URL, {
          method: "POST",
          body: JSON.stringify({ 
            event: "PAYMENT_SUCCESS", 
            project_id: paymentRecord.project_id, 
            user_id: paymentRecord.user_id 
          }),
        }).catch(e => console.error("n8n Trigger Failed", e));
      }
    }

    return new Response("Webhook OK", { status: 200 });
  } catch (err) {
    console.error('[CASHFREE_WEBHOOK_ERROR]:', err);
    return new Response("Webhook Failed", { status: 500 });
  }
}