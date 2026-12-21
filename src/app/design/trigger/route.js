import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const N8N_WEBHOOK = process.env.N8N_WEBHOOK_URL;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error("CRITICAL: Supabase credentials missing in .env.local");
}

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false }
});

const JobSchema = z.object({
  imageBase64: z.string().startsWith('data:image/'),
  zone: z.string().min(2).max(50),
  style: z.string().min(2).max(50),
  context: z.record(z.any()).optional(),
});

// FIX: Stripped TypeScript type annotation (req: Request) -> (req)
export async function POST(req) {
  const traceId = `trc_${uuidv4()}`;
  const idempotencyKey = req.headers.get('idempotency-key');

  try {
    if (!idempotencyKey) return NextResponse.json({ error: 'Idempotency-Key required' }, { status: 400 });

    const authHeader = req.headers.get('authorization');
    if (!authHeader) return NextResponse.json({ error: 'Unauthorized: No Token' }, { status: 401 });
    
    const token = authHeader.split(' ')[1];
    const { data: { user }, error: authErr } = await supabaseAdmin.auth.getUser(token);
    
    if (authErr || !user) return NextResponse.json({ error: 'Unauthorized: Invalid Token' }, { status: 401 });

    const body = await req.json();
    const result = JobSchema.safeParse(body);
    if (!result.success) return NextResponse.json({ error: 'Schema Validation Failed' }, { status: 400 });

    const { imageBase64, zone, style, context } = result.data;

    const matches = imageBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) return NextResponse.json({ error: 'Invalid Image' }, { status: 400 });
    const buffer = Buffer.from(matches[2], 'base64');

    const filePath = `${user.id}/${idempotencyKey}.jpg`;
    const { error: storageError } = await supabaseAdmin.storage
      .from('inputs')
      .upload(filePath, buffer, { contentType: 'image/jpeg', upsert: true });

    if (storageError) throw storageError;

    const { data: { publicUrl } } = supabaseAdmin.storage.from('inputs').getPublicUrl(filePath);

    const { data: rpcData, error: rpcError } = await supabaseAdmin.rpc('create_job_idempotent', {
      p_user_id: user.id, p_idempotency_key: idempotencyKey, p_trace_id: traceId,
      p_zone: zone, p_style: style, p_image_url: publicUrl,
    });

    if (rpcError) return NextResponse.json({ error: rpcError.message }, { status: 400 });

    // FIX: Stripped TypeScript type assertion (as { job_id: string; status: string })
    const { job_id, status } = rpcData;

    if (status === 'QUEUED' && N8N_WEBHOOK) {
      fetch(N8N_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-trace-id': traceId },
        body: JSON.stringify({ job_id, image_url: publicUrl, zone, style, user_id: user.id, context: context || {} }),
      }).catch(e => console.error(`[DISPATCH_ERR] ${traceId}`, e));
    }

    return NextResponse.json({ job_id, status, trace_id: traceId }, { status: 202 });

  // FIX: Stripped TypeScript type annotation (err: any) -> (err)
  } catch (err) {
    console.error(`[FATAL_EXCEPTION] ${traceId}:`, err);
    return NextResponse.json({ error: 'Internal System Error', trace_id: traceId }, { status: 500 });
  }
}