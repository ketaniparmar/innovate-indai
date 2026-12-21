import { supabase } from '../../../../lib/supabase';
import { z } from 'zod';

const schema = z.object({
  project_id: z.string().uuid(),
  email: z.string().email(),
  phone: z.string().min(10).max(15),
});

export async function POST(req) {
  try {
    const body = await req.json();
    const { project_id, email, phone } = schema.parse(body);

    // 1. Secure Upsert (Update if phone exists, otherwise insert)
    const { data: user, error: userError } = await supabase
      .from('users')
      .upsert([{ email, phone, role: 'LEAD' }], { onConflict: 'phone' })
      .select()
      .single();

    if (userError) throw userError;

    // 2. Associate Project with User and upgrade status
    const { error: projectError } = await supabase
      .from('projects')
      .update({
        user_id: user.id,
        status: 'LEAD',
        crm_stage: 'ENGAGED',
      })
      .eq('id', project_id);

    if (projectError) throw projectError;

    // 3. Trigger WhatsApp Automation Async (Fire & Forget)
    if (process.env.N8N_WEBHOOK_URL) {
      fetch(process.env.N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'LEAD_CAPTURED', project_id, email, phone }),
      }).catch(e => console.error("n8n Trigger Failed:", e));
    }

    return new Response(JSON.stringify({ success: true, role: 'LEAD' }), { status: 200 });

  } catch (err) {
    console.error('[API_CAPTURE_ERROR]:', err);
    return new Response(JSON.stringify({ error: "Failed to secure lead data" }), { status: 400 });
  }
}