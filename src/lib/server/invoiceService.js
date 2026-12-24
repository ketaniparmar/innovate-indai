import {
  buildPaymentReceiptAndInvoiceHtml,
  sendBrandedEmail,
} from '@/lib/server/documentMailer';

export async function issueAndEmailPaymentInvoice({
  supabase,
  userId,
  purchaseId = null,
  subscriptionId = null,
  razorpayPaymentId,
  razorpayOrderId = null,
  planName,
  subtotalPaise,
  discountPaise = 0,
  gstPaise = 0,
  totalPaise,
  taxSnapshot = {},
  customer = {},
}) {
  if (!razorpayPaymentId) return null;

  // Idempotency: return existing invoice if already issued for this payment
  const { data: existing } = await supabase
    .from('invoices')
    .select('*')
    .eq('razorpay_payment_id', razorpayPaymentId)
    .maybeSingle();

  let invoice = existing;

  if (!invoice) {
    const { data: nums, error: seqErr } = await supabase.rpc('next_invoice_numbers');
    if (seqErr) throw seqErr;
    const pair = Array.isArray(nums) ? nums[0] : nums;

    const { data: inserted, error: insErr } = await supabase
      .from('invoices')
      .insert({
        invoice_number: pair.invoice_no,
        receipt_number: pair.receipt_no,
        user_id: userId,
        purchase_id: purchaseId,
        subscription_id: subscriptionId,
        razorpay_payment_id: razorpayPaymentId,
        razorpay_order_id: razorpayOrderId,
        plan_name: planName,
        sac_code: taxSnapshot?.code?.replace(/^SAC-/, '') || '998314',
        currency: 'INR',
        subtotal_paise: subtotalPaise,
        discount_paise: discountPaise,
        gst_paise: gstPaise,
        total_paise: totalPaise,
        tax_snapshot: taxSnapshot,
        customer_snapshot: customer,
      })
      .select('*')
      .single();

    if (insErr) throw insErr;
    invoice = inserted;
  }

  // Email once if customer email is present and not already emailed
  if (customer?.email && !invoice.emailed_at) {
    const html = buildPaymentReceiptAndInvoiceHtml({
      invoiceNumber: invoice.invoice_number,
      receiptNumber: invoice.receipt_number,
      issuedAt: invoice.issued_at,
      customerName: customer.fullName || 'Valued Client',
      hospitalName: customer.hospitalName || '',
      customerEmail: customer.email,
      customerMobile: customer.mobile || '',
      customerGstin: customer.gstin || '',
      city: customer.city || '',
      state: customer.state || '',
      planName: invoice.plan_name,
      sacCode: invoice.sac_code,
      razorpayPaymentId: invoice.razorpay_payment_id,
      razorpayOrderId: invoice.razorpay_order_id,
      subtotalPaise: invoice.subtotal_paise,
      discountPaise: invoice.discount_paise,
      gstPaise: invoice.gst_paise,
      totalPaise: invoice.total_paise,
    });

    const mail = await sendBrandedEmail({
      to: customer.email,
      subject: `Payment Receipt & Tax Invoice (${invoice.invoice_number}) — INNOVATE INDIA`,
      html,
    });

    if (mail.sent) {
      await supabase
        .from('invoices')
        .update({ emailed_at: new Date().toISOString() })
        .eq('id', invoice.id);
    }
  }

  return invoice;
}