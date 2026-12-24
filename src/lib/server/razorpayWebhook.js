import crypto from 'crypto';
import { issueAndEmailPaymentInvoice } from '@/lib/server/invoiceService';

const STALE_LOCK_MS = 5 * 60 * 1000;

export function verifyRazorpaySignature(rawBody, signatureHeader, secret) {
  if (!rawBody || !signatureHeader || !secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(signatureHeader), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function processRazorpayWebhookEvent({
  supabase,
  eventId,
  eventType,
  payload,
}) {
  const { error: upsertErr } = await supabase
    .from('payment_webhook_events')
    .upsert(
      {
        event_id: eventId,
        event_type: eventType,
        payload,
        processing_status: 'pending',
        received_at: new Date().toISOString(),
      },
      { onConflict: 'event_id', ignoreDuplicates: true }
    );
  if (upsertErr) throw upsertErr;

  const { data: existing, error: readErr } = await supabase
    .from('payment_webhook_events')
    .select('event_id, processing_status, attempt_count, locked_at')
    .eq('event_id', eventId)
    .single();
  if (readErr) throw readErr;

  if (!existing || existing.processing_status === 'archived_legacy') {
    return { status: 'archived_legacy', eventId };
  }
  if (existing.processing_status === 'processed') {
    return { status: 'duplicate_processed', eventId };
  }

  const lockExpired =
    existing.processing_status === 'processing' &&
    existing.locked_at &&
    Date.now() - new Date(existing.locked_at).getTime() > STALE_LOCK_MS;

  if (existing.processing_status === 'processing' && !lockExpired) {
    return { status: 'already_in_flight', eventId };
  }

  const { data: claimed, error: claimErr } = await supabase
    .from('payment_webhook_events')
    .update({
      processing_status: 'processing',
      attempt_count: (existing.attempt_count || 0) + 1,
      locked_at: new Date().toISOString(),
      last_error: null,
    })
    .eq('event_id', eventId)
    .in('processing_status', ['pending', 'failed', 'processing'])
    .select('event_id')
    .single();

  if (claimErr || !claimed) {
    return { status: 'claim_skipped', eventId };
  }

  const { data: rpcResult, error: rpcErr } = await supabase.rpc(
    'process_razorpay_webhook_tx',
    {
      p_event_id: eventId,
      p_event_type: eventType,
      p_payload: payload,
    }
  );

  if (rpcErr) {
    await supabase
      .from('payment_webhook_events')
      .update({
        processing_status: 'failed',
        last_error: rpcErr.message || 'RPC execution failed',
      })
      .eq('event_id', eventId);
    throw rpcErr;
  }

  // Issue & email Payment Receipt + GST Tax Invoice after captured payment
  if (eventType === 'payment.captured' && rpcResult?.outcome === 'processed') {
    try {
      const payment = payload?.payload?.payment?.entity;
      const orderId = payment?.order_id;
      const paymentId = payment?.id;

      if (orderId && paymentId) {
        const { data: order } = await supabase
          .from('razorpay_orders')
          .select('purchase_id')
          .eq('razorpay_order_id', orderId)
          .single();

        if (order?.purchase_id) {
          const { data: purchase } = await supabase
            .from('purchases')
            .select('*, pricing_plans(name)')
            .eq('id', order.purchase_id)
            .single();

          if (purchase) {
            await issueAndEmailPaymentInvoice({
              supabase,
              userId: purchase.user_id,
              purchaseId: purchase.id,
              razorpayPaymentId: paymentId,
              razorpayOrderId: orderId,
              planName: purchase.pricing_plans?.name || purchase.plan_id,
              subtotalPaise: purchase.amount_paise,
              discountPaise: purchase.discount_paise,
              gstPaise: purchase.gst_amount_paise,
              totalPaise: purchase.total_amount_paise,
              taxSnapshot: purchase.tax_snapshot || {},
              customer: {
                fullName: payment?.notes?.customer_name || purchase.pricing_snapshot?.customer_name || 'Valued Client',
                hospitalName: payment?.notes?.hospital_name || purchase.pricing_snapshot?.hospital_name || '',
                email: payment?.email || purchase.pricing_snapshot?.customer_email || '',
                mobile: payment?.contact || purchase.pricing_snapshot?.customer_mobile || '',
                city: payment?.notes?.city || '',
                state: payment?.notes?.state || 'Gujarat',
                gstin: payment?.notes?.gstin || '',
              },
            });
          }
        }
      }
    } catch (invErr) {
      console.error('[razorpayWebhook] Invoice/email post-processing error:', invErr);
    }
  }

  return { status: rpcResult?.outcome || 'processed', eventId };
}