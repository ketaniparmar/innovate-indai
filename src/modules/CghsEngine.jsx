'use client'; // Mandatory for Next.js App Router when using hooks
import React, { useState } from 'react';
import { useHospitalStore } from '../store';
import { ShieldCheck, MapPin, AlertTriangle, CheckCircle, FileText, TrendingDown, IndianRupee, Award } from 'lucide-react';

export default function CghsEngine() {
  const { config } = useHospitalStore();
  
  const [distance, setDistance] = useState(8);
  const [isNabh, setIsNabh] = useState(false);
  
  const isDistanceCompliant = distance <= 10;

  const tariffs = [
    { id: 'TKR', name: 'Total Knee Replacement', baseRate: 140000, cghsNonNabh: 105000, cghsNabh: 120750 },
    { id: 'CABG', name: 'CABG (Bypass Surgery)', baseRate: 200000, cghsNonNabh: 135000, cghsNabh: 155250 },
    { id: 'CAT', name: 'Cataract (Phaco with IOL)', baseRate: 35000, cghsNonNabh: 24000, cghsNabh: 27600 },
    { id: 'ICU', name: 'ICU Bed Charges (Per Day)', baseRate: 8000, cghsNonNabh: 4500, cghsNabh: 5175 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-20">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-white/10 pb-6 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-full mb-3">
            <ShieldCheck size={12} /> CGHS / ESIC Directorate
          </div>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-white">
            Premium Govt <span className="text-[#D4AF37]">Tariffs</span>
          </h2>
          <p className="text-white/50 text-xs font-bold tracking-widest uppercase mt-2">
            NABH Rate Mapping & Distance Validation
          </p>
        </div>
        <div className="flex gap-3">
          <button className="bg-white/5 border border-white/10 text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-white/10 transition-colors">
            <FileText size={14} /> Download Application
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-1 space-y-6">
          <div className={`p-6 rounded-3xl border transition-colors ${isDistanceCompliant ? 'bg-emerald-500/5 border-emerald-500/30' : 'bg-amber-500/5 border-amber-500/30'}`}>
            <h3 className={`text-xs font-black uppercase tracking-widest mb-4 flex items-center gap-2 ${isDistanceCompliant ? 'text-emerald-400' : 'text-amber-400'}`}>
              <MapPin size={16}/> ESIC Distance Validator
            </h3>
            
            <label className="flex justify-between text-[10px] text-gray-400 font-black uppercase tracking-widest mb-3">
              Distance to Nearest Dispensary
            </label>
            <input 
              type="range" min="1" max="25" step="1" 
              value={distance} 
              onChange={(e) => setDistance(Number(e.target.value))} 
              className={`w-full h-2 rounded-lg appearance-none cursor-pointer mb-4 ${isDistanceCompliant ? 'bg-emerald-500/20 accent-emerald-500' : 'bg-amber-500/20 accent-amber-500'}`} 
            />
            <div className="flex justify-between items-end">
               <span className="text-3xl font-black text-white">{distance} <span className="text-sm text-white/50">km</span></span>
               <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded ${isDistanceCompliant ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                 {isDistanceCompliant ? 'Eligible' : 'Waiver Required'}
               </span>
            </div>
            {!isDistanceCompliant && (
              <p className="text-[10px] text-amber-400/80 font-bold mt-4 leading-relaxed">
                <AlertTriangle size={12} className="inline mr-1 -mt-0.5"/> 
                Hospitals &gt; 10km from an ESIC dispensary require a special geographical waiver from the Regional Director.
              </p>
            )}
          </div>

          <div className={`p-6 rounded-3xl border transition-all cursor-pointer ${isNabh ? 'bg-gold-500/10 border-gold-500/50 shadow-[0_0_20px_rgba(212,175,55,0.15)]' : 'bg-[#051626] border-white/10 hover:border-white/30'}`} onClick={() => setIsNabh(!isNabh)}>
             <div className="flex justify-between items-start mb-4">
                <h3 className={`text-xs font-black uppercase tracking-widest flex items-center gap-2 ${isNabh ? 'text-gold-500' : 'text-white'}`}>
                  <Award size={16}/> NABH Accreditation
                </h3>
                <div className={`w-10 h-6 rounded-full p-1 transition-colors ${isNabh ? 'bg-gold-500' : 'bg-white/10'}`}>
                   <div className={`w-4 h-4 rounded-full bg-white transition-transform ${isNabh ? 'translate-x-4' : 'translate-x-0'}`}></div>
                </div>
             </div>
             <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest leading-relaxed">
               {isNabh 
                 ? "Active. You are eligible for the 15% CGHS Premium Tariff." 
                 : "Not Active. You will be restricted to lower Non-NABH CGHS Tariffs."}
             </p>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#051626] border border-white/10 rounded-3xl overflow-hidden shadow-xl">
            <div className="p-6 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                 <h3 className="text-sm font-black uppercase tracking-widest text-white">CGHS Package Tariff Matrix</h3>
                 <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Live comparison of procedure rates</p>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[#010810] border border-white/10 rounded-lg">
                 <span className="w-2 h-2 rounded-full bg-gold-500"></span>
                 <span className="text-[9px] font-black uppercase tracking-widest text-white/70">15% NABH Premium Applied</span>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#010810]/50 border-b border-white/5 text-[10px] uppercase tracking-widest text-gray-400">
                    <th className="p-5 font-black">Procedure Name</th>
                    <th className="p-5 font-black text-right">Standard Rate</th>
                    <th className="p-5 font-black text-right">Non-NABH CGHS</th>
                    <th className="p-5 font-black text-right text-gold-500">NABH CGHS Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {tariffs.map((t) => {
                    const activeRate = isNabh ? t.cghsNabh : t.cghsNonNabh;
                    
                    return (
                      <tr key={t.id} className="hover:bg-white/5 transition-colors">
                        <td className="p-5">
                          <p className="text-sm font-black text-white">{t.name}</p>
                          <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">CODE: {t.id}</p>
                        </td>
                        <td className="p-5 text-right text-xs font-bold text-white/40 line-through">
                          ₹{t.baseRate.toLocaleString('en-IN')}
                        </td>
                        <td className={`p-5 text-right text-sm font-black ${!isNabh ? 'text-white' : 'text-white/40'}`}>
                          ₹{t.cghsNonNabh.toLocaleString('en-IN')}
                        </td>
                        <td className={`p-5 text-right text-sm font-black flex flex-col items-end justify-center gap-1 ${isNabh ? 'text-gold-500' : 'text-white/20'}`}>
                          <span>₹{t.cghsNabh.toLocaleString('en-IN')}</span>
                          {isNabh && (
                            <span className="text-[9px] bg-gold-500/20 text-gold-400 px-1.5 py-0.5 rounded flex items-center gap-1">
                              +₹{(t.cghsNabh - t.cghsNonNabh).toLocaleString('en-IN')} Profit
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {!isNabh && (
            <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-3xl flex items-start gap-4 animate-in slide-in-from-bottom-4">
               <div className="p-3 bg-red-500/20 text-red-400 rounded-xl shrink-0"><TrendingDown size={20}/></div>
               <div>
                  <h4 className="text-red-400 font-black uppercase tracking-widest text-sm mb-1">Severe Revenue Leakage Detected</h4>
                  <p className="text-xs text-red-200/70 font-bold leading-relaxed mb-3">
                    Operating without NABH accreditation is costing you an average of <strong>₹20,250 per cardiac surgery</strong> in lost CGHS premiums. 
                  </p>
                  <button onClick={() => setIsNabh(true)} className="px-4 py-2 bg-red-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-red-600 transition-colors">
                    Simulate NABH Revenue Impact
                  </button>
               </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}