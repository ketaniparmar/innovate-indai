import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      name = '',
      email = '',
      phone = '',
      projectName = 'Hospital Feasibility Brief',
      beds = 100,
      speciality = 'Multispeciality',
      cityTier = 'Tier 2',
      totalCapex = 0,
    } = body || {};

    if (!email || !String(email).includes('@')) {
      return NextResponse.json(
        { ok: false, error: 'A valid email address is required.' },
        { status: 400 }
      );
    }

    const results = {
      supabase: 'skipped',
      resend: 'skipped',
      telegram: 'skipped',
    };

    // 1. Save Lead to Supabase (lazy server-side init)
    const supabaseUrl =
      process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey) {
      try {
        const supabase = createClient(supabaseUrl, supabaseKey);
        const { error } = await supabase.from('projects').insert([
          {
            project_name: projectName,
            director_email: email,
            client_name: name || 'Promoter',
            client_phone: phone || '',
            beds_count: Number(beds) || 100,
            total_capex: Number(totalCapex) || 0,
            hospital_type: `${speciality} (${cityTier})`,
          },
        ]);
        results.supabase = error ? `error: ${error.message}` : 'saved';
      } catch (err) {
        results.supabase = `error: ${err.message}`;
      }
    }

    // 2. Email Notification via Resend (server-side only)
    const resendKey = process.env.RESEND_API_KEY;
    const notifyTo =
      process.env.LEAD_NOTIFY_EMAIL || 'director@hospitalprojectconsultancy.com';
    const notifyFrom =
      process.env.LEAD_FROM_EMAIL ||
      'Innovate IndAI OS <reports@hospitalprojectconsultancy.com>';

    if (resendKey) {
      try {
        const capexCr = (Number(totalCapex) / 10000000).toFixed(2);
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify({
            from: notifyFrom,
            to: [notifyTo],
            subject: `New Hospital Project OS Lead: ${beds} Beds (${speciality})`,
            html: `
              <h3>New Feasibility Workspace Unlock</h3>
              <p><strong>Name:</strong> ${name || 'Not provided'}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>WhatsApp / Phone:</strong> ${phone || 'Not provided'}</p>
              <p><strong>Project Scope:</strong> ${beds} Beds &bull; ${speciality} &bull; ${cityTier}</p>
              <p><strong>Indicative CapEx:</strong> &#8377;${capexCr} Cr</p>
            `,
          }),
        });
        results.resend = res.ok ? 'sent' : `http_${res.status}`;
      } catch (err) {
        results.resend = `error: ${err.message}`;
      }
    }

    // 3. Instant Telegram Alert (optional — set TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID in Vercel)
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (botToken && chatId) {
      try {
        const capexCr = (Number(totalCapex) / 10000000).toFixed(2);
        const text = [
          '🏥 New Hospital Project OS Lead',
          `Name: ${name || 'Promoter'}`,
          `Email: ${email}`,
          `Phone: ${phone || 'N/A'}`,
          `Scale: ${beds} Beds | ${speciality} | ${cityTier}`,
          `Est. CapEx: ₹${capexCr} Cr`,
        ].join('\n');

        const tgRes = await fetch(
          `https://api.telegram.org/bot${botToken}/sendMessage`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: chatId, text }),
          }
        );
        results.telegram = tgRes.ok ? 'sent' : `http_${tgRes.status}`;
      } catch (err) {
        results.telegram = `error: ${err.message}`;
      }
    }

    return NextResponse.json({ ok: true, results });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error?.message || 'Lead submission failed.' },
      { status: 500 }
    );
  }
}