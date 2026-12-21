import React, { useEffect } from 'react';
import { trackEvent } from '../utils/revenue-engine';
import { useAuth } from '../hooks/useAuth';
import { CheckCircle2, Lock, ArrowRight } from 'lucide-react';

export default function ProjectTracker() {
  const { hasAccess } = useAuth();

  useEffect(() => { trackEvent('PROJECT_TRACKER_VIEWED'); }, []);

  const handleProUpgrade = () => {
    trackEvent('TRACKER_UPGRADE_CLICKED');
    window.open('https://wa.me/919879576332?text=I need Turnkey Execution Support.');
  };

  return (
    <div className="space-y-8 pb-20">
      <h2 className="text-3xl font-black uppercase text-white">Execution <span className="text-[#D4AF37]">Roadmap</span></h2>
      
      <div className="bg-[#051626] border border-white/10 rounded-[30px] p-8">
        <div className="flex items-start gap-4 mb-8">
          <CheckCircle2 className="text-emerald-400" size={24} />
          <div><h4 className="text-white font-black uppercase">Phase 1: DPR & Feasibility</h4><p className="text-xs text-white/50">Completed</p></div>
        </div>
        
        <div className={`flex items-start gap-4 p-6 rounded-2xl border ${hasAccess('pro') ? 'border-[#D4AF37]/50 bg-[#D4AF37]/5' : 'border-white/5 bg-[#010810]'}`}>
          {hasAccess('pro') ? <CheckCircle2 className="text-emerald-400" /> : <Lock className="text-white/20" />}
          <div>
            <h4 className="text-white font-black uppercase mb-2">Phase 2: Architectural Blueprints & BOQ</h4>
            {!hasAccess('pro') && (
              <button onClick={handleProUpgrade} className="mt-4 px-6 py-3 bg-[#D4AF37] text-black font-black uppercase tracking-widest text-[10px] rounded-lg">
                Unlock Execution Support <ArrowRight className="inline" size={12}/>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}