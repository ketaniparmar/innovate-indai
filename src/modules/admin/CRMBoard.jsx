import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase'; // Assuming you have a standard Supabase client setup
import { Activity, Phone, FileText, ArrowRight, ShieldAlert, Loader2 } from 'lucide-react';

const STAGES = ['NEW', 'ENGAGED', 'QUALIFIED', 'PAID', 'EXECUTION'];

export default function CRMBoard() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeads();
    // Realtime subscription for instant board updates
    const channel = supabase.channel('admin-crm')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, fetchLeads)
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, []);

  const fetchLeads = async () => {
    const { data } = await supabase
      .from('projects')
      .select('id, inputs, financial_data, crm_stage, lead_score, created_at')
      .order('lead_score', { ascending: false });
    
    if (data) setLeads(data);
    setLoading(false);
  };

  const updateStage = async (id, newStage) => {
    // Optimistic UI update
    setLeads(leads.map(l => l.id === id ? { ...l, crm_stage: newStage } : l));
    
    await supabase.from('projects').update({ crm_stage: newStage }).eq('id', id);
    
    // Log the event
    await supabase.from('project_logs').insert([{
      project_id: id,
      event_name: 'CRM_STAGE_CHANGED',
      metadata: { new_stage: newStage }
    }]);
  };

  if (loading) return <div className="p-10 text-[#D4AF37] flex gap-2"><Loader2 className="animate-spin"/> Syncing CRM...</div>;

  return (
    <div className="h-full bg-[#010810] p-6 overflow-x-auto flex flex-col">
      <header className="mb-6 flex justify-between items-end">
        <div>
          <h2 className="text-white text-2xl font-black uppercase tracking-tight">Mission Control</h2>
          <p className="text-white/40 text-xs font-bold tracking-widest uppercase">Live Pipeline Monitoring</p>
        </div>
      </header>

      <div className="flex gap-6 h-full min-w-max pb-4">
        {STAGES.map(stage => (
          <div key={stage} className="w-80 flex flex-col bg-[#030d17] border border-white/5 rounded-2xl overflow-hidden">
            {/* Column Header */}
            <div className="p-4 border-b border-white/5 flex justify-between items-center bg-[#051626]">
              <h3 className="text-white font-bold text-sm tracking-widest uppercase">{stage}</h3>
              <span className="bg-[#D4AF37]/10 text-[#D4AF37] px-2 py-1 rounded text-xs font-black">
                {leads.filter(l => l.crm_stage === stage).length}
              </span>
            </div>

            {/* Cards */}
            <div className="flex-1 p-3 space-y-3 overflow-y-auto scroll-smooth">
              {leads.filter(l => l.crm_stage === stage).map(lead => (
                <div 
                  key={lead.id} 
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('id', lead.id)}
                  className="bg-[#051626] border border-white/10 hover:border-[#D4AF37]/50 rounded-xl p-4 cursor-grab active:cursor-grabbing transition-colors group relative"
                >
                  {/* Lead Score Badge */}
                  <div className={`absolute top-0 right-0 px-2 py-1 rounded-bl-lg rounded-tr-xl text-[10px] font-black tracking-widest ${
                    lead.lead_score > 70 ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white/40'
                  }`}>
                    {lead.lead_score > 70 ? '🔥 HOT' : 'WARM'}
                  </div>

                  <p className="text-white font-bold text-sm mb-1">{lead.inputs?.beds || 0} Bed Hospital</p>
                  <p className="text-[#00E5FF] text-xs font-mono mb-3">
                    ₹{((lead.financial_data?.totalCapex || 0) / 10000000).toFixed(1)} Cr
                  </p>
                  
                  <div className="flex items-center gap-2 text-white/40 text-[10px] uppercase font-bold tracking-wider mb-4">
                    <Activity size={12}/> Tier {lead.inputs?.cityTier || 'N/A'} • {lead.inputs?.speciality?.slice(0,12) || 'Gen'}...
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-3 border-t border-white/5 opacity-50 group-hover:opacity-100 transition-opacity">
                    <button className="flex-1 bg-white/5 hover:bg-[#D4AF37]/20 hover:text-[#D4AF37] text-white p-2 rounded flex items-center justify-center transition-colors">
                      <Phone size={14} />
                    </button>
                    <button className="flex-1 bg-white/5 hover:bg-[#D4AF37]/20 hover:text-[#D4AF37] text-white p-2 rounded flex items-center justify-center transition-colors">
                      <FileText size={14} />
                    </button>
                    {/* Quick Move Button */}
                    <button 
                      onClick={() => updateStage(lead.id, STAGES[STAGES.indexOf(stage) + 1] || stage)}
                      className="flex-1 bg-white/5 hover:bg-[#D4AF37] hover:text-black text-white p-2 rounded flex items-center justify-center transition-colors"
                    >
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Drop Zone overlay for drag and drop (simplified for brevity) */}
            <div 
              className="h-2"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => updateStage(e.dataTransfer.getData('id'), stage)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}