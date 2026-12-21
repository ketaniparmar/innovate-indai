'use client';

import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Swords, ClipboardList, Download, Building2, Loader2 } from 'lucide-react';
// ✅ Import the PDF tools
import { PDFDownloadLink } from '@react-pdf/renderer';
import { DPRReport } from '@/components/DPRReport';

import MissionControl from './MissionControl';
import FinancialWarRoom from './FinancialWarRoom';
import AIConsultant from './AIConsultant';
import SmartBOQ from './SmartBOQ';
import { runWarSimulation } from '@/engine/warSimulatorEngine';

export default function ProWorkspace({ project }) {
  const [activeTab, setActiveTab] = useState('simulator');
  const [isClient, setIsClient] = useState(false);

  // ✅ Hydration fix: Only render PDF link on the client
  useEffect(() => {
    setIsClient(true);
  }, []);

  const navItems = [
    { id: 'mission_control', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'simulator', label: 'War Room', icon: Swords },
    { id: 'boq', label: 'Smart BOQ', icon: ClipboardList },
  ];

  // We run a quick background sim so the PDF has the latest DSCR numbers
  const pdfMetrics = runWarSimulation({
    beds: project?.inputs?.beds || 60,
    totalCapex: project?.financial?.totalCapex || 330000000,
    compliance: 'nabh_6'
  }).metrics;

  return (
    <div className="flex h-full w-full bg-[#051626]/40 border border-white/10 rounded-[40px] overflow-hidden shadow-2xl backdrop-blur-xl transition-all duration-700">
      
      {/* ... (Keep your existing Aside/Sidebar code here) ... */}
      
      <div className="flex-1 flex flex-col min-w-0 bg-[#010810]/20 overflow-hidden">
        
        {/* HEADER WITH PDF GENERATOR */}
        <header className="h-24 border-b border-white/5 flex items-center justify-between px-10 bg-[#051626]/60 backdrop-blur-md z-20 shrink-0">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black text-white tracking-tight uppercase">{project?.inputs?.beds || 0} Beds</h1>
              <span className="px-3 py-1 bg-[#D4AF37]/10 text-[#D4AF37] text-[8px] font-black uppercase rounded-full border border-[#D4AF37]/20">
                NABH 6.0 STANDARD
              </span>
            </div>
            <p className="text-white/30 text-[9px] font-bold uppercase tracking-[0.2em] mt-1">
              Live Analysis Node: {project?.id?.slice(0, 8)}
            </p>
          </div>
          
          {/* ✅ DYNAMIC PDF DOWNLOAD BUTTON */}
          {isClient ? (
            <PDFDownloadLink
              document={<DPRReport project={project} metrics={pdfMetrics} />}
              fileName={`Innovate_DPR_${project?.inputs?.beds}Beds.pdf`}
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
              <Loader2 size={16} className="animate-spin" /> Engine Warming Up
            </button>
          )}

        </header>

        {/* ... (Keep your existing routing and content code here) ... */}
      </div>
    </div>
  );
}