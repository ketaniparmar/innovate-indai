import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function fulfillProjectPayment({ projectId, paymentId, amount }) {
  try {
    // 1. Update Project Status & CRM Stage
    const { data: project, error: pError } = await supabaseAdmin
      .from('projects')
      .update({
        status: 'PAID',
        crm_stage: 'PAID',
        lead_score: 100,
        last_active: new Date().toISOString()
      })
      .eq('id', projectId)
      .select('id, user_id, inputs')
      .single();

    if (pError) throw pError;

    // 2. Escalate User Role
    await supabaseAdmin
      .from('users')
      .update({ role: 'pro' })
      .eq('id', project.user_id);

    // 3. Log Telemetry
    await supabaseAdmin.from('project_logs').insert([{
      project_id: projectId,
      user_id: project.user_id,
      event_name: 'PAYMENT_SUCCESS',
      metadata: { payment_id: paymentId, amount, gateway: 'cashfree' }
    }]);

    // 4. Trigger Automation Queue (WhatsApp via n8n)
    await supabaseAdmin.from('automation_queue').insert([{
      project_id: projectId,
      event_type: 'PAYMENT_SUCCESS',
      payload: { 
        amount, 
        speciality: project.inputs?.speciality || 'Hospital Project',
        payment_id: paymentId
      }
    }]);

    // 5. Close the Job
    await supabaseAdmin
      .from('jobs')
      .update({ status: 'READY' })
      .eq('project_id', projectId)
      .eq('job_type', 'PAYMENT_PROCESSING');

    return { success: true };
  } catch (err) {
    console.error('[FULFILLMENT_ERROR]', err);
    return { success: false, error: err.message };
  }
}