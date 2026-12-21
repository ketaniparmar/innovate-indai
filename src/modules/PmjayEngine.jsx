import React, { useState } from 'react';
import { useHospitalStore } from '../store';

export default function ProjectDashboard({ handleTabClick, triggerGate, selectedProfileId }) {
  // Grab exactly what you need from the new global store:
  const { config, setConfig, clientDetails, setClientDetails, engineData, isCalculating } = useHospitalStore();
  
  // ... the rest of your component stays exactly the same
}
import { Landmark, CheckCircle, AlertTriangle, FileText, Upload, Plus, Activity, Clock } from 'lucide-react';

export default function PmjayEngine({ config }) {
  const [activeCluster, setActiveCluster] = useState('Cluster 2: Cardiology');
  
  // Gujarat MA / PMJAY 25% Bed Reservation Logic
  const totalBeds = config?.beds || 50;
  const reservedBedsRequired = Math.ceil(totalBeds * 0.25);
  const [reservedBedsActual, setReservedBedsActual] = useState(reservedBedsRequired);
  
  const isBedCompliant = reservedBedsActual >= reservedBedsRequired;

  const clusters = [
    "Cluster 1: Burns & Plastic Surgery",
    "Cluster 2: Cardiology",
    "Cluster 6: Neurology / Neurosurgery",
    "Cluster 8: Poly-Trauma",
    "Cluster 9: Medical Oncology"
  ];

  const documents = [
    { id: 1, name: "Hospital Registration Certificate (Form C)", status: "Verified", date: "2026-01-15" },
    { id: 2, name: "Fire Safety NOC (Valid)", status: "Expiring Soon", date: "2026-04-30" },
    { id: 3, name: "Gujarat Pollution Control Board (GPCB) Cert.", status: "Verified", date: "2026-11-10" },
    { id: 4, name: "Specialist Degree Certificates (For Active Cluster)", status: "Pending", date: "--" },
    { id: 5, name: "Signed State Nodal Agency (SNA) MOU", status: "Not Started", date: "--" }
  ];

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-20">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-white/10 pb-6 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-full mb-3">
            <Landmark size={12} /> State Nodal Agency (SNA) Linked
          </div>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-white">
            PMJAY & MA <span className="text-[#D4AF37]">Empanelment</span>
          </h2>
          <p className="text-white/50 text-xs font-bold tracking-widest uppercase mt-2">
            Gujarat Cluster Mapping & Compliance Tracker
          </p>
        </div>
        <div className="flex gap-3">
          <button className="bg-[#D4AF37] text-black px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-transform shadow-[0_0_20px_rgba(212,175,55,0.3)]">
            <FileText size={14} /> Generate MOU
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COL: BED RESERVATION & CLUSTERS */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* 25% Bed Rule Tracker */}
          <div className={`p-6 rounded-3xl border transition-colors ${isBedCompliant ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.1)]'}`}>
            <h3 className={`text-xs font-black uppercase tracking-widest mb-4 flex items-center gap-2 ${isBedCompliant ? 'text-emerald-400' : 'text-red-400'}`}>
              {isBedCompliant ? <CheckCircle size={16}/> : <AlertTriangle size={16}/>} 
              Mandatory Bed Reservation (25%)
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm font-bold text-white">
                <span>Total Hospital Beds</span>
                <span>{totalBeds}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold text-white/70">
                <span>Required for PMJAY</span>
                <span>{reservedBedsRequired} Beds</span>
              </div>
              <div className="pt-4 border-t border-white/10">
                <label className="flex justify-between text-[10px] text-gray-400 font-black uppercase tracking-widest mb-3">
                  Allocated Scheme Beds
                </label>
                <input 
                  type="range" min="0" max={totalBeds} step="1" 
                  value={reservedBedsActual} 
                  onChange={(e) => setReservedBedsActual(Number(e.target.value))} 
                  className={`w-full h-2 rounded-lg appearance-none cursor-pointer ${isBedCompliant ? 'bg-emerald-500/20 accent-emerald-500' : 'bg-red-500/20 accent-red-500'}`} 
                />
                <div className="text-center mt-3 text-2xl font-black text-white">{reservedBedsActual}</div>
              </div>
            </div>
          </div>

          {/* Cluster Selection */}
          <div className="bg-[#051626] border border-white/10 rounded-3xl p-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] mb-4 flex items-center gap-2">
              <Activity size={16}/> Medical Clusters
            </h3>
            <div className="space-y-2">
              {clusters.map(cluster => (
                <button 
                  key={cluster}
                  onClick={() => setActiveCluster(cluster)}
                  className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all ${activeCluster === cluster ? 'bg-[#D4AF37] text-black shadow-md' : 'bg-white/5 text-white/60 hover:bg-white/10'}`}
                >
                  {cluster}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COL: DOCUMENTATION & WORKFLOW */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Active Cluster Warning */}
          <div className="bg-blue-500/10 border border-blue-500/20 p-6 rounded-3xl flex items-start gap-4">
             <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl shrink-0"><Activity size={20}/></div>
             <div>
                <h4 className="text-blue-400 font-black uppercase tracking-widest text-sm mb-1">{activeCluster} Active</h4>
                <p className="text-xs text-blue-200/70 font-bold leading-relaxed">
                  Based on Gujarat MA guidelines, this cluster requires mandatory submission of specialist degree certificates (DM/MCh) and confirmation of in-house high-end diagnostics (Cath Lab/CT/MRI) linked to the facility.
                </p>
             </div>
          </div>

          {/* Document Checklist */}
          <div className="bg-[#051626] border border-white/10 rounded-3xl overflow-hidden shadow-xl">
             <div className="p-6 border-b border-white/5 flex justify-between items-center">
                <h3 className="text-sm font-black uppercase tracking-widest text-white">Empanelment Dossier</h3>
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">3 of 5 Uploaded</span>
             </div>
             <table className="w-full text-left border-collapse">
              <tbody className="divide-y divide-white/5">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-5">
                      <p className="text-sm font-black text-white">{doc.name}</p>
                      <p className={`text-[10px] font-bold uppercase tracking-widest mt-1 flex items-center gap-1 ${doc.status === 'Verified' ? 'text-emerald-400' : doc.status === 'Expiring Soon' ? 'text-amber-400' : 'text-red-400'}`}>
                        {doc.status === 'Verified' ? <CheckCircle size={10}/> : doc.status === 'Expiring Soon' ? <Clock size={10}/> : <AlertTriangle size={10}/>} {doc.status}
                      </p>
                    </td>
                    <td className="p-5 text-right">
                       {doc.status === 'Verified' || doc.status === 'Expiring Soon' ? (
                          <span className="text-xs font-bold text-white/50">Exp: {doc.date}</span>
                       ) : (
                          <button className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[10px] font-black uppercase tracking-widest text-white transition-colors inline-flex items-center gap-2">
                             <Upload size={12}/> Upload
                          </button>
                       )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </div>
  );
}