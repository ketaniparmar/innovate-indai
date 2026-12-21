import { supabase } from '../../../../lib/supabase';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';

const schema = z.object({
  beds: z.number().min(10).max(1000),
  cityTier: z.enum(['1', '2', '3']),
  speciality: z.string().min(3),
});

export async function POST(req) {
  try {
    const body = await req.json();
    const parsed = schema.parse(body);

    const projectId = uuidv4();

    const { error } = await supabase
      .from('projects')
      .insert([{
        id: projectId,
        status: 'GUEST',
        crm_stage: 'NEW',
        inputs: parsed,
      }]);

    if (error) throw error;

    // Log the event silently
    await supabase.from('project_logs').insert([{
      project_id: projectId,
      event_name: 'FEASIBILITY_STARTED',
      metadata: { source: 'organic' }
    }]);

    return new Response(JSON.stringify({ projectId, success: true }), { status: 201 });

  } catch (err) {
    console.error('[API_INIT_ERROR]:', err);
    return new Response(JSON.stringify({ error: err.message || "Invalid input parameters" }), { status: 400 });
  }
}