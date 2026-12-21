import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function getAdminStats() {
  const { data: projects, error } = await supabaseAdmin
    .from('projects')
    .select('status, financial, created_at');

  if (error) throw error;

  const totalProjects = projects.length;
  const paidProjects = projects.filter(p => p.status === 'PAID');
  const totalRevenue = paidProjects.reduce((sum, p) => sum + (p.financial?.totalCapex ? 9999 : 0), 0); // Assuming flat 9999 unlock
  
  return {
    totalProjects,
    conversionRate: totalProjects > 0 ? ((paidProjects.length / totalProjects) * 100).toFixed(1) : 0,
    totalRevenue,
    activeLeads: projects.filter(p => p.status === 'GUEST' || p.status === 'LEAD').length
  };
}

export async function updateProjectCRM(projectId, updates) {
  const { data, error } = await supabaseAdmin
    .from('projects')
    .update({
      crm_stage: updates.crmStage,
      lead_score: updates.leadScore,
      updated_at: new Date().toISOString()
    })
    .eq('id', projectId)
    .select()
    .single();

  if (error) throw error;

  await supabaseAdmin.from('project_logs').insert([{
    project_id: projectId,
    event_name: 'ADMIN_CRM_OVERRIDE',
    metadata: { updates }
  }]);

  return data;
}