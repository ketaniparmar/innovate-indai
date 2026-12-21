import { apiSuccess, apiError } from '../../../../lib/api-utils';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function POST(request) {
  try {
    const { data: queue, error: qError } = await supabaseAdmin
      .from('automation_queue')
      .select('*')
      .eq('status', 'PENDING')
      .limit(5);

    if (qError) throw qError;
    if (!queue || queue.length === 0) return apiSuccess({ processed: 0 });

    const n8nResponse = await fetch(process.env.N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.N8N_KEY },
      body: JSON.stringify({ events: queue })
    });

    if (!n8nResponse.ok) throw new Error("n8n Dispatch Failed");

    const ids = queue.map(q => q.id);
    await supabaseAdmin
      .from('automation_queue')
      .update({ status: 'PROCESSED', processed_at: new Date().toISOString() })
      .in('id', ids);

    return apiSuccess({ processed: queue.length });

  } catch (err) {
    console.error('[AUTOMATION_DISPATCH_ERROR]:', err);
    return apiError("DISPATCH_FAILED", err.message, 500);
  }
}