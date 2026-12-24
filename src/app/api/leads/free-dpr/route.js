import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeMobile(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export async function POST(req) {
  try {
    const body = await req.json();

    const fullName = String(body?.fullName || '').trim();
    const designation = String(body?.designation || '').trim();
    const hospitalName = String(body?.hospitalName || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const mobile = normalizeMobile(body?.mobile);
    const city = String(body?.city || '').trim();
    const state = String(body?.state || '').trim();

    if (fullName.length < 2) {
      return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
    }
    if (!designation) {
      return NextResponse.json({ error: 'Please select or enter your designation.' }, { status: 400 });
    }
    if (hospitalName.length < 2) {
      return NextResponse.json({ error: 'Please enter your hospital or project name.' }, { status: 400 });
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (mobile.length < 10 || mobile.length > 15) {
      return NextResponse.json({ error: 'Please enter a valid 10-digit mobile number.' }, { status: 400 });
    }
    if (!city || !state) {
      return NextResponse.json({ error: 'Please enter project city and state.' }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { error: 'Lead capture service is not configured.' },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey);
    const { data, error } = await supabase
      .from('consultancy_leads')
      .insert({
        full_name: fullName,
        designation,
        hospital_name: hospitalName,
        email,
        mobile,
        city,
        state,
        city_tier: body?.cityTier || null,
        project_mode: body?.projectMode || null,
        speciality: body?.speciality || null,
        beds: Number.isFinite(Number(body?.beds)) ? Number(body.beds) : null,
        project_stage: body?.projectStage || null,
        estimated_capex_inr: Number.isFinite(Number(body?.estimatedCapexInr))
          ? Number(body.estimatedCapexInr)
          : null,
        lead_source: 'free_dpr_popup',
        pipeline_stage: 'free_dpr_generated',
        marketing_consent: Boolean(body?.marketingConsent),
      })
      .select('id')
      .single();

    if (error) {
      console.error('Free DPR lead insert error:', error);
      return NextResponse.json(
        { error: 'Could not save your details. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, leadId: data.id });
  } catch (err) {
    console.error('Free DPR lead API error:', err);
    return NextResponse.json(
      { error: 'Invalid request payload.' },
      { status: 400 }
    );
  }
}