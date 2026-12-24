export const BRAND_CONFIG = {
  companyName: 'INNOVATE INDIA',
  tagline: 'Smart Healthcare Solutions',
  website: 'https://www.hospitalprojectconsultancy.com',
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://innovate-indai.vercel.app',
  logoPath: '/images/innovate-india-logo.png',
  address: 'Soham Arcade, Near Bagban Circle, Pal, Surat, Gujarat, India',
  gstin: process.env.COMPANY_GSTIN || 'Available on Final Tax Invoice',
  fromEmail:
    process.env.MAIL_FROM || 'INNOVATE INDIA <noreply@hospitalprojectconsultancy.com>',
  adminEmail: process.env.ADMIN_NOTIFICATION_EMAIL || '',
};

export function getAbsoluteLogoUrl() {
  return `${BRAND_CONFIG.appUrl.replace(/\/$/, '')}${BRAND_CONFIG.logoPath}`;
}

export function formatInrFromPaise(paise) {
  if (paise == null || Number.isNaN(Number(paise))) return 'Custom Quote';
  return `₹${(Number(paise) / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function emailHeaderBlock(docLabel, docNumber, dateStr) {
  const logoUrl = getAbsoluteLogoUrl();
  return `
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#0A0F1C;color:#ffffff;border-radius:4px 4px 0 0;">
      <tr>
        <td style="padding:18px 24px;vertical-align:middle;">
          <table cellpadding="0" cellspacing="0" role="presentation" style="background-color:#ffffff;border-radius:4px;">
            <tr>
              <td style="padding:8px 12px;">
                <img
                  src="${logoUrl}"
                  alt="INNOVATE INDIA — Smart Healthcare Solutions"
                  height="48"
                  style="display:block;height:48px;width:auto;max-width:220px;border:0;outline:none;text-decoration:none;"
                />
              </td>
            </tr>
          </table>
        </td>
        <td style="padding:18px 24px;text-align:right;vertical-align:middle;font-family:'Segoe UI',Arial,sans-serif;">
          <div style="font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#00A8A8;font-weight:bold;">
            ${escapeHtml(docLabel)}
          </div>
          <div style="font-size:15px;font-weight:bold;color:#C6A85A;margin-top:4px;">
            ${escapeHtml(docNumber)}
          </div>
          <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">
            Date: ${escapeHtml(dateStr)}
          </div>
        </td>
      </tr>
    </table>
  `;
}

function emailFooterBlock() {
  const logoUrl = getAbsoluteLogoUrl();
  return `
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#F4F6F9;border-top:1px solid #e2e8f0;border-radius:0 0 4px 4px;">
      <tr>
        <td style="padding:14px 24px;vertical-align:middle;font-size:11px;color:#64748b;font-family:'Segoe UI',Arial,sans-serif;">
          <strong style="color:#0A0F1C;">${BRAND_CONFIG.companyName} &mdash; ${BRAND_CONFIG.tagline}</strong><br/>
          ${BRAND_CONFIG.address}<br/>
          <a href="${BRAND_CONFIG.website}" style="color:#008080;text-decoration:none;">${BRAND_CONFIG.website}</a>
        </td>
        <td style="padding:14px 24px;text-align:right;vertical-align:middle;">
          <img
            src="${logoUrl}"
            alt="INNOVATE INDIA"
            height="28"
            style="display:inline-block;height:28px;width:auto;border:0;"
          />
        </td>
      </tr>
    </table>
  `;
}

export function buildQuoteEmailHtml({
  quoteRef,
  customerName,
  designation,
  hospitalName,
  city,
  state,
  beds,
  speciality,
  projectMode,
  tierName,
  billingMode,
  billingInterval,
  amountPaise,
  discountPaise = 0,
  gstAmountPaise = 0,
  totalAmountPaise,
  promoCode = 'INNOVATE10',
  validDays = 15,
}) {
  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const taxablePaise = Math.max(0, (amountPaise || 0) - (discountPaise || 0));

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
</head>
<body style="margin:0;padding:24px;background-color:#F4F6F9;font-family:'Segoe UI',Arial,sans-serif;color:#0A0F1C;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:680px;margin:0 auto;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:4px;">
    <tr><td>${emailHeaderBlock('Commercial Quotation', quoteRef, today)}</td></tr>
    <tr>
      <td style="padding:24px;">
        <p style="margin:0 0 12px;font-size:14px;">Dear <strong>${escapeHtml(customerName)}</strong>${designation ? ` (${escapeHtml(designation)})` : ''},</p>
        <p style="margin:0 0 18px;font-size:13px;line-height:1.6;color:#334155;">
          Thank you for planning <strong>${escapeHtml(hospitalName)}</strong> with <strong>INNOVATE INDIA</strong>.
          Below is your commercial quotation summary based on your submitted project parameters.
        </p>

        <table width="100%" cellpadding="8" cellspacing="0" style="border-collapse:collapse;font-size:12px;margin-bottom:18px;background-color:#F4F6F9;border:1px solid #e2e8f0;">
          <tr>
            <td><strong>Hospital / Project:</strong> ${escapeHtml(hospitalName)}</td>
            <td><strong>Location:</strong> ${escapeHtml(city || '-')}, ${escapeHtml(state || '-')}</td>
          </tr>
          <tr>
            <td><strong>Capacity:</strong> ${escapeHtml(beds)} Beds</td>
            <td><strong>Speciality / Mode:</strong> ${escapeHtml(speciality || 'Multispeciality')} (${escapeHtml(projectMode || 'Greenfield')})</td>
          </tr>
        </table>

        <table width="100%" cellpadding="10" cellspacing="0" style="border-collapse:collapse;font-size:13px;border:1px solid #e2e8f0;">
          <thead>
            <tr style="background-color:#0A0F1C;color:#ffffff;text-align:left;font-size:11px;text-transform:uppercase;">
              <th>Deliverable Package</th>
              <th>Billing</th>
              <th style="text-align:right;">Amount (INR)</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td><strong>${escapeHtml(tierName)}</strong></td>
              <td>${billingMode === 'recurring' ? `Recurring (${escapeHtml(billingInterval || 'monthly')})` : 'One-Time Project Fee'}</td>
              <td style="text-align:right;">${formatInrFromPaise(amountPaise)}</td>
            </tr>
            ${discountPaise > 0 ? `
            <tr style="border-bottom:1px solid #e2e8f0;color:#047857;">
              <td colspan="2">Promotional Discount</td>
              <td style="text-align:right;">- ${formatInrFromPaise(discountPaise)}</td>
            </tr>` : ''}
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td colspan="2">Taxable Value</td>
              <td style="text-align:right;">${formatInrFromPaise(taxablePaise)}</td>
            </tr>
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td colspan="2">GST (SAC 998314 &bull; 18%)</td>
              <td style="text-align:right;">${formatInrFromPaise(gstAmountPaise)}</td>
            </tr>
            <tr style="background-color:#F4F6F9;font-weight:bold;font-size:14px;">
              <td colspan="2">Total Payable</td>
              <td style="text-align:right;color:#008080;">${formatInrFromPaise(totalAmountPaise)}</td>
            </tr>
          </tbody>
        </table>

        ${promoCode ? `
        <div style="margin-top:16px;padding:12px 14px;background-color:#0A0F1C;color:#ffffff;border-left:4px solid #C6A85A;border-radius:3px;font-size:12px;">
          <strong style="color:#C6A85A;">10% OFF UPGRADE PRIVILEGE:</strong>
          Use promo code <strong style="color:#00A8A8;letter-spacing:1px;">${escapeHtml(promoCode)}</strong> on your next Silver DPR, Gold Bank-Ready DPR, or Platinum OS upgrade within ${validDays} days.
        </div>` : ''}

        <p style="margin:18px 0 8px;font-size:12px;color:#475569;line-height:1.6;">
          &bull; Quotation valid for <strong>${validDays} days</strong> from issue date.<br/>
          &bull; For turnkey hospital consultancy, architectural zoning, MGPS, HVAC, or NABH accreditation support, reply directly to this email.
        </p>

        <div style="margin-top:20px;">
          <a href="${BRAND_CONFIG.appUrl}/ai-dpr-generator"
             style="display:inline-block;background-color:#00A8A8;color:#0A0F1C;text-decoration:none;font-weight:bold;font-size:12px;padding:11px 20px;border-radius:3px;text-transform:uppercase;">
            Open Your Project Workspace
          </a>
        </div>
      </td>
    </tr>
    <tr><td>${emailFooterBlock()}</td></tr>
  </table>
</body>
</html>`;
}

export function buildPaymentReceiptAndInvoiceHtml({
  invoiceNumber,
  receiptNumber,
  issuedAt,
  customerName,
  hospitalName,
  customerEmail,
  customerMobile,
  customerGstin,
  city,
  state,
  planName,
  sacCode = '998314',
  razorpayPaymentId,
  razorpayOrderId,
  subtotalPaise,
  discountPaise = 0,
  gstPaise = 0,
  totalPaise,
}) {
  const dateStr = new Date(issuedAt || Date.now()).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const taxablePaise = Math.max(0, (subtotalPaise || 0) - (discountPaise || 0));
  const isGujarat = String(state || '').toLowerCase().includes('gujarat');
  const halfGst = Math.round((gstPaise || 0) / 2);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
</head>
<body style="margin:0;padding:24px;background-color:#F4F6F9;font-family:'Segoe UI',Arial,sans-serif;color:#0A0F1C;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:720px;margin:0 auto;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:4px;">
    <tr><td>${emailHeaderBlock('Payment Receipt & Tax Invoice', invoiceNumber, dateStr)}</td></tr>
    <tr>
      <td style="padding:24px;">
        <div style="background-color:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;padding:10px 14px;font-size:12px;border-radius:3px;margin-bottom:18px;">
          <strong>PAYMENT RECEIVED &bull; Receipt No: ${escapeHtml(receiptNumber)}</strong><br/>
          Razorpay Payment ID: <code>${escapeHtml(razorpayPaymentId || '-')}</code> &bull; Order ID: <code>${escapeHtml(razorpayOrderId || '-')}</code>
        </div>

        <table width="100%" cellpadding="8" cellspacing="0" style="font-size:12px;margin-bottom:18px;border:1px solid #e2e8f0;border-collapse:collapse;">
          <tr>
            <td width="50%" style="vertical-align:top;border-right:1px solid #e2e8f0;">
              <div style="font-size:10px;text-transform:uppercase;color:#64748b;font-weight:bold;">Supplier Details</div>
              <div style="margin-top:4px;font-weight:bold;">${BRAND_CONFIG.companyName}</div>
              <div>${BRAND_CONFIG.address}</div>
              <div>GSTIN: ${escapeHtml(BRAND_CONFIG.gstin)}</div>
              <div>State: Gujarat (Code 24)</div>
            </td>
            <td width="50%" style="vertical-align:top;">
              <div style="font-size:10px;text-transform:uppercase;color:#64748b;font-weight:bold;">Billed To</div>
              <div style="margin-top:4px;font-weight:bold;">${escapeHtml(hospitalName || customerName)}</div>
              <div>Attn: ${escapeHtml(customerName)}</div>
              <div>${escapeHtml(city || '-')}, ${escapeHtml(state || '-')}</div>
              <div>${escapeHtml(customerEmail || '-')} ${customerMobile ? `• +91 ${escapeHtml(customerMobile)}` : ''}</div>
              ${customerGstin ? `<div>Customer GSTIN: ${escapeHtml(customerGstin)}</div>` : ''}
            </td>
          </tr>
        </table>

        <table width="100%" cellpadding="10" cellspacing="0" style="border-collapse:collapse;font-size:13px;border:1px solid #e2e8f0;">
          <thead>
            <tr style="background-color:#0A0F1C;color:#ffffff;text-align:left;font-size:11px;text-transform:uppercase;">
              <th>Description of Service</th>
              <th>SAC</th>
              <th style="text-align:right;">Amount (INR)</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td><strong>${escapeHtml(planName)}</strong><br/><span style="font-size:11px;color:#64748b;">Hospital Project Intelligence &amp; Consultancy Platform</span></td>
              <td>${escapeHtml(sacCode)}</td>
              <td style="text-align:right;">${formatInrFromPaise(subtotalPaise)}</td>
            </tr>
            ${discountPaise > 0 ? `
            <tr style="border-bottom:1px solid #e2e8f0;color:#047857;">
              <td colspan="2">Discount</td>
              <td style="text-align:right;">- ${formatInrFromPaise(discountPaise)}</td>
            </tr>` : ''}
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td colspan="2">Taxable Value</td>
              <td style="text-align:right;">${formatInrFromPaise(taxablePaise)}</td>
            </tr>
            ${isGujarat ? `
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td colspan="2">CGST (9%)</td>
              <td style="text-align:right;">${formatInrFromPaise(halfGst)}</td>
            </tr>
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td colspan="2">SGST (9%)</td>
              <td style="text-align:right;">${formatInrFromPaise(gstPaise - halfGst)}</td>
            </tr>` : `
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td colspan="2">IGST (18%)</td>
              <td style="text-align:right;">${formatInrFromPaise(gstPaise)}</td>
            </tr>`}
            <tr style="background-color:#F4F6F9;font-weight:bold;font-size:14px;">
              <td colspan="2">Total Paid (INR)</td>
              <td style="text-align:right;color:#008080;">${formatInrFromPaise(totalPaise)}</td>
            </tr>
          </tbody>
        </table>

        <p style="margin:16px 0 0;font-size:11px;color:#64748b;line-height:1.5;">
          This is a computer-generated Payment Receipt &amp; Tax Invoice issued by ${BRAND_CONFIG.companyName}.
          Your paid workspace access has been activated automatically.
        </p>
      </td>
    </tr>
    <tr><td>${emailFooterBlock()}</td></tr>
  </table>
</body>
</html>`;
}

export async function sendBrandedEmail({ to, subject, html, replyTo }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn('[documentMailer] RESEND_API_KEY not configured; email skipped:', { to, subject });
    return { sent: false, reason: 'missing_api_key' };
  }

  const bcc = BRAND_CONFIG.adminEmail ? [BRAND_CONFIG.adminEmail] : undefined;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: BRAND_CONFIG.fromEmail,
      to: Array.isArray(to) ? to : [to],
      bcc,
      reply_to: replyTo || BRAND_CONFIG.adminEmail || undefined,
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('[documentMailer] Email send failed:', errText);
    return { sent: false, reason: errText };
  }

  const data = await res.json();
  return { sent: true, id: data?.id };
}