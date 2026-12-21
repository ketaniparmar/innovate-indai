import React from 'react';
import { useHospitalStore } from '../store';

export default function ProjectDashboard({ handleTabClick, triggerGate, selectedProfileId }) {
  // Grab exactly what you need from the new global store:
  const { config, setConfig, clientDetails, setClientDetails, engineData, isCalculating } = useHospitalStore();
  
  // ... the rest of your component stays exactly the same
}
import { AlertOctagon, PlusCircle, Activity, Stethoscope, AlertTriangle } from 'lucide-react';

export default function PSQTracker() {
  const incidents = [
    { id: 'INC-992', type: 'Medication Error', severity: 'Near Miss', desc: 'Wrong dosage of Insulin drawn, caught during double-check.', dept: 'ICU', date: 'Today' },
    { id: 'INC-991', type: 'Patient Fall', severity: 'Adverse Event', desc: 'Patient slipped in bathroom, sustained minor bruising.', dept: 'Ward 3', date: 'Yesterday' },
    { id: 'INC-990', type: 'Surgical Complication', severity: 'Sentinel Event', desc: 'Retained sponge post-surgery.', dept: 'Operation Theatre', date: 'Mar 15' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-white/10 pb-6 gap-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-white flex items-center gap-3">
            <AlertOctagon className="text-red-400" size={36} /> Incident <span className="text-red-400">Tracker</span>
          </h2>
          <p className="text-white/50 text-xs font-bold tracking-widest uppercase mt-2">
            Non-punitive logging and Root Cause Analysis (RCA)
          </p>
        </div>
        <button className="bg-red-500 text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-red-600 transition-colors shadow-[0_0_20px_rgba(239,68,68,0.3)]">
          <PlusCircle size={14} /> Report Incident
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {incidents.map((inc) => (
          <div key={inc.id} className={`p-6 rounded-3xl border relative overflow-hidden ${inc.severity === 'Sentinel Event' ? 'bg-red-500/10 border-red-500/30' : inc.severity === 'Adverse Event' ? 'bg-amber-500/5 border-amber-500/20' : 'bg-[#051626] border-white/10'}`}>
            <div className="flex justify-between items-start mb-4">
              <span className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest ${inc.severity === 'Sentinel Event' ? 'bg-red-500 text-white' : inc.severity === 'Adverse Event' ? 'bg-amber-500 text-black' : 'bg-blue-500/20 text-blue-400'}`}>
                {inc.severity}
              </span>
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{inc.date}</span>
            </div>
            <h4 className="text-lg font-black text-white mb-2">{inc.type}</h4>
            <p className="text-xs text-white/70 font-bold leading-relaxed mb-6">{inc.desc}</p>
            <div className="flex justify-between items-center border-t border-white/5 pt-4">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{inc.dept}</span>
              {inc.severity === 'Sentinel Event' ? (
                 <button className="text-[10px] text-red-400 font-black uppercase tracking-widest flex items-center gap-1 hover:text-red-300"><AlertTriangle size={12}/> View RCA</button>
              ) : (
                 <button className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest hover:text-white">Review</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}