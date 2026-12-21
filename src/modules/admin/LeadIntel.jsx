import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { BrainCircuit, AlertTriangle, Play, ChevronRight } from 'lucide-react';

export default function LeadIntel({ projectId }) {
  const [intel, setIntel] = useState(null);

  useEffect(() => {
    if (projectId) analyzeLead();
  }, [projectId]);

  const analyzeLead = async () => {
    // Fetch recent behavior logs
    const { data: logs } = await supabase
      .from('project_logs')
      .select('event_name, metadata, created_at')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(10);
      
    // Fetch core project data for context
    const { data: project } = await supabase
      .from('projects')
      .select('inputs, financial_data, lead_score')
      .eq('id', projectId)
      .single();

    if (!logs || !project) return;

    // --- SCORING & INSIGHT ENGINE ---
    const simCount = logs.filter(l => l.event_name === 'SIMULATION_RUN').length;
    const checkoutClicks = logs.filter(l => l.event_name === 'CHECKOUT_INITIALIZED').length;
    
    let insights = [];
    let script = "";
    
    if (simCount > 2) insights.push(`Ran ${simCount} risk simulations. Highly engaged in financial modeling.`);
    if (checkoutClicks > 0) insights.push(`Attempted checkout but abandoned. Needs push.`);
    
    const dscr = project.financial_data?.dscr || 1.5;
    if (dscr < 1.2) {
      insights.push(`⚠️ DSCR is critically low (${dscr.toFixed(2)}). High risk of loan rejection.`);
      script = `Doctor, I saw your ${project.inputs?.beds}-bed project model. Your DSCR is currently too low for bank approval. We can optimize the BOQ to fix this. Do you have 5 minutes?`;
    } else {
      script = `Doctor, your ${project.inputs?.beds}-bed model is looking highly bankable. I wanted to see if you needed help generating the final DPR for the bank submission?`;
    }

    setIntel({ score: project.lead_score, insights, script });
  };

  if (!intel) return null;

  return (
    <div className="bg-gradient-to-br from-[#051626] to-[#010810] border border-[#D4AF37]/30 p-6 rounded-2xl relative overflow-hidden">
      <BrainCircuit className="absolute top-4 right-4 text-[#D4AF37]/10" size={64} />
      
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <h3 className="text-[#D4AF37] font-black uppercase tracking-widest text-sm">AI Sales Intelligence</h3>
        <span className={`px-2 py-1 rounded text-[10px] font-black ${intel.score > 70 ? 'bg-red-500/20 text-red-400' : 'bg-[#D4AF37]/20 text-[#D4AF37]'}`}>
          SCORE: {intel.score}
        </span>
      </div>

      <div className="space-y-4 relative z-10">
        <div className="bg-white/5 p-4 rounded-xl">
          <p className="text-white/40 text-[10px] uppercase font-bold tracking-widest mb-2 flex items-center gap-2">
            <AlertTriangle size={12}/> Behavioral Insights
          </p>
          <ul className="text-white/80 text-sm space-y-2">
            {intel.insights.map((insight, i) => (
              <li key={i} className="flex items-start gap-2">
                <ChevronRight size={14} className="text-[#00E5FF] mt-0.5 shrink-0" /> {insight}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 p-4 rounded-xl">
           <p className="text-[#D4AF37] text-[10px] uppercase font-bold tracking-widest mb-2 flex items-center gap-2">
            <Play size={12}/> Recommended Call Script
          </p>
          <p className="text-white font-medium text-sm italic">"{intel.script}"</p>
        </div>
      </div>
    </div>
  );
}