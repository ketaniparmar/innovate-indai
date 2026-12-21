import { apiSuccess, apiError } from '../../../../lib/api-utils';
import { getAdminStats } from '../../../../services/admin-service';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function GET(request) {
  try {
    // 1. ROLE CHECK: Ensure requester is an Admin
    const userRole = request.headers.get('x-user-role'); 
    if (userRole !== 'admin') return apiError("FORBIDDEN", "Admin access only", 403);

    // 2. Fetch Projects + User Info
    const { data: projects, error: pError } = await supabaseAdmin
      .from('projects')
      .select('*, users(email, phone)')
      .order('created_at', { ascending: false });

    if (pError) throw pError;

    // 3. Fetch Aggregate Stats
    const stats = await getAdminStats();

    return apiSuccess({ stats, projects });
  } catch (err) {
    return apiError("ADMIN_QUERY_FAILED", err.message, 500);
  }
}