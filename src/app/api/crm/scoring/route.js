import { supabase } from '@/lib/supabase'; // ✅ Use the safe centralized client

export async function POST(req) {
  try {
    // 1. Fetch leads that haven't converted
    const { data: leads, error: fetchError } = await supabase
      .from('projects')
      .select('id, updated_at, status')
      .eq('status', 'LEAD');

    if (fetchError) throw fetchError;

    const now = new Date();
    let processedCount = 0;
    
    for (const lead of leads) {
      const lastUpdate = new Date(lead.updated_at);
      const hoursInactive = (now - lastUpdate) / (1000 * 60 * 60);

      // 2. Time Decay Logic (Reduce score if inactive)
      if (hoursInactive > 24) {
        // Decrease score via RPC call
        await supabase.rpc('decrement_lead_score', { 
          p_project_id: lead.id, 
          decrement_val: 5 
        });
        
        // 3. Trigger Inactivity WhatsApp Nudge via n8n
        // Only trigger exactly at the 24-hour mark to avoid spamming
        if (hoursInactive >= 24 && hoursInactive < 25) { 
           if (process.env.N8N_WEBHOOK_URL) {
             fetch(process.env.N8N_WEBHOOK_URL, {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({ event: 'NO_ACTIVITY_24H', project_id: lead.id })
             }).catch(() => {}); // Silent fail for background tasks
           }
        }
        processedCount++;
      }
    }

    return new Response(JSON.stringify({ 
      success: true, 
      processed: processedCount 
    }), { status: 200 });

  } catch (err) {
    console.error("CRM Scoring Error:", err);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}