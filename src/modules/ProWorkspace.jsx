'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, Swords, ClipboardList, 
  ShieldCheck, Download, Building2, Zap, Loader2 
} from 'lucide-react';

// ✅ Core module imports
import MissionControl from './MissionControl';
import FinancialWarRoom from './FinancialWarRoom';
import AIConsultant from './AIConsultant';
import SmartBOQ from './SmartBOQ';

// ✅ PDF & Engine Imports
import { PDFDownloadLink } from '@react-pdf/renderer';
import { DPRReport } from '@/components/DPRReport';
import { runWarSimulation } from '@/engine/warSimulatorEngine';

export default function ProWorkspace({ project }) {
  const [activeTab, setActiveTab] = useState('simulator');
  const [isClient, setIsClient] = useState(false); // Hydration guard for PDF

  // ✅ Next.js Hydration Fix: Only mount PDF tools in the browser
  useEffect(() => {
    setIsClient(true);
  }, []);

  // --- NAV CONFIG ---
  const navItems = [
    { id: 'mission_control', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'simulator', label: 'War Room', icon: Swords },
    { id: 'boq', label: 'Smart BOQ', icon: ClipboardList },
    { id: 'compliance', label: 'NABH Audit', icon: ShieldCheck },
  ];

// ✅ BACKGROUND MATH: Calculate the latest metrics specifically for the PDF document
  const pdfMath = useMemo(() => {
    const beds = project?.inputs?.beds || 60;
    const capex = project?.financial?.totalCapex || (beds * 5500000);
    
    // ✅ FIX: Map the local 'capex' variable to the engine's 'totalCapex' parameter
    return runWarSimulation({ 
      beds, 
      totalCapex: capex, 
      compliance: 'nabh_6' 
    });
  }, [project]);

  return (
    // ✅ FRAME LOCK: The parent container is exactly the available height and cannot scroll
    <div className="flex h-full w-full bg-[#051626]/40 border border-white/10 rounded-[40px] overflow-hidden shadow-2xl backdrop-blur-xl transition-all duration-700">
      
      {/* 1. FIXED SIDEBAR (Zero Scroll) */}
      <aside className="w-20 lg:w-64 bg-[#051626] border-r border-white/5 flex flex-col shrink-0">
        <div className="p-8 border-b border-white/5">
          <div className="flex items-center gap-3 text-[#D4AF37]">
            <Building2 size={24} />
            <h2 className="font-black tracking-widest text-sm uppercase hidden lg:block">Innovate OS</h2>
          </div>
        </div>

        <nav className="flex-1 py-6 flex flex-col gap-2 px-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-4 px-4 py-4 rounded-2xl transition-all duration-300 ${
                activeTab === item.id 
                  ? 'bg-[#D4AF37] text-black shadow-lg' 
                  : 'text-white/30 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span className="text-[10px] font-black uppercase tracking-widest hidden lg:block">
                {item.label}
              </span>
            </button>
          ))}
        </nav>
      </aside>

      {/* 2. MAIN VIEWPORT (Command Center) */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#010810]/20 overflow-hidden">
        
        {/* FIXED HEADER (Locked to Top) */}
        <header className="h-24 border-b border-white/5 flex items-center justify-between px-10 bg-[#051626]/60 backdrop-blur-md z-20 shrink-0">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-black text-white tracking-tight uppercase">
                {project?.inputs?.beds || 0} Beds
              </h1>
              {/* Dual Badges for Premium Feel */}
              <span className="px-3 py-1 bg-[#00E5FF]/10 text-[#00E5FF] text-[8px] font-black uppercase rounded-full border border-[#00E5FF]/20">
                {project?.inputs?.speciality || 'Multispeciality'}
              </span>
              <span className="px-3 py-1 bg-[#D4AF37]/10 text-[#D4AF37] text-[8px] font-black uppercase rounded-full border border-[#D4AF37]/20">
                NABH 6.0 STANDARD
              </span>
            </div>
            <p className="text-white/30 text-[9px] font-bold uppercase tracking-[0.2em]">
              Live Analysis Node: {project?.id?.slice(0, 8) || 'DEV-NODE'}
            </p>
          </div>
          
          {/* ✅ THE UPGRADED PDF BUTTON */}
          {isClient ? (
            <PDFDownloadLink
              document={<DPRReport project={project} metrics={pdfMath.metrics} />}
              fileName={`Innovate_DPR_${project?.inputs?.beds || 60}Beds.pdf`}
              className="group bg-[#D4AF37] text-black px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-3 hover:bg-white transition-all shadow-xl active:scale-95"
            >
              {({ loading }) => (
                loading ? (
                  <><Loader2 size={16} className="animate-spin" /> Compiling PDF...</>
                ) : (
                  <><Download size={16} /> Export Bankable DPR</>
                )
              )}
            </PDFDownloadLink>
          ) : (
            <button className="bg-[#D4AF37]/50 text-black/50 px-8 py-3 rounded-2xl font-black text-[10px] uppercase flex items-center gap-3 cursor-not-allowed">
              <Loader2 size={16} className="animate-spin" /> Initializing Engine
            </button>
          )}
        </header>

        {/* 3. DYNAMIC CONTENT SLOT (The ONLY scrollable region) */}
        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar scroll-smooth">
          <div className="max-w-[1400px] mx-auto">
            
            {activeTab === 'mission_control' && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <MissionControl project={project} />
              </div>
            )}
            
            {activeTab === 'simulator' && (
              <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 items-start animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="xl:col-span-3">
                  <FinancialWarRoom project={project} />
                </div>
                <div className="xl:col-span-1 sticky top-0">
                  <AIConsultant project={project} />
                </div>
              </div>
            )}

            {activeTab === 'boq' && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <SmartBOQ project={project} />
              </div>
            )}

            {activeTab === 'compliance' && (
              <div className="h-[400px] flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-[40px] opacity-20 animate-in zoom-in duration-500">
                <ShieldCheck size={48} className="mb-4 text-[#D4AF37]" />
                <p className="font-black uppercase tracking-widest text-[10px]">Compliance Audit Module Offline</p>
                <p className="font-bold text-[8px] tracking-widest mt-2">Awaiting NABH 6.0 Matrix Update</p>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}