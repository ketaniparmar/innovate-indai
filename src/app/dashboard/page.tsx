'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AppHeader from '@/components/AppHeader';
import LeadWall from '@/modules/LeadWall';
import ProWorkspace from '@/modules/ProWorkspace';
import { useHospitalStore } from '@/lib/store';
import { Loader2, RotateCcw } from 'lucide-react';

export default function MasterDashboard() {
  const { project, tempProject, syncProjectDB } = useHospitalStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const initApp = async () => {
      if (!project && isMounted) {
        if (tempProject?.beds) {
          syncProjectDB({
            id: `proj-${Date.now()}`,
            status: 'LEAD',
            inputs: {
              beds: tempProject.beds,
              speciality: tempProject.speciality,
              cityTier: tempProject.cityTier,
            },
            financial: { totalCapex: tempProject.beds * 5500000 },
            feasibility: { totalBuiltUpArea: tempProject.beds * 650 },
          });
        } else {
          syncProjectDB({
            id: 'dev-session',
            status: 'LEAD',
            inputs: {
              beds: 100,
              speciality: 'Multispeciality',
              cityTier: 'Tier 2',
            },
            financial: { totalCapex: 500000000 },
            feasibility: { totalBuiltUpArea: 65000 },
          });
        }
      }

      const timer = setTimeout(() => {
        if (isMounted) setIsLoading(false);
      }, 300);

      return () => clearTimeout(timer);
    };

    initApp();
    return () => {
      isMounted = false;
    };
  }, [project, tempProject, syncProjectDB]);

  const toggleProjectStatus = (status: 'LEAD' | 'PAID') => {
    if (project) syncProjectDB({ ...project, status });
  };

  if (isLoading) return <DashboardLoader />;

  const beds = project?.inputs?.beds ?? 100;
  const speciality = project?.inputs?.speciality ?? 'Multispeciality';
  const cityTier = project?.inputs?.cityTier ?? 'Tier 2';

  return (
    <div className="min-h-screen w-full bg-[#F4F6F9] text-[#0A0F1C] flex flex-col">
      <AppHeader
        projectBadge={
          <div className="flex items-center gap-2 px-3 py-1 rounded-sm bg-slate-900 border border-slate-800 font-mono text-[10px] uppercase tracking-wider text-slate-300">
            <span className="text-[#00A8A8] font-bold">{beds} Beds</span>
            <span className="text-slate-600">&bull;</span>
            <span>{speciality}</span>
            <span className="text-slate-600">&bull;</span>
            <span className="text-[#C6A85A]">{cityTier}</span>
          </div>
        }
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        <div className="mb-4 flex items-center justify-between">
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Active Model:{' '}
            <span className="font-semibold text-[#0A0F1C]">
              {beds} Beds &bull; {speciality} &bull; {cityTier}
            </span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white border border-slate-300 text-[11px] font-mono uppercase tracking-wider text-[#0A0F1C] hover:border-[#00A8A8] transition-colors"
          >
            <RotateCcw className="w-3 h-3 text-[#00A8A8]" />
            <span>Edit Inputs</span>
          </Link>
        </div>

        <div className="w-full bg-white border border-slate-200 rounded-sm shadow-sm overflow-hidden">
          {project?.status === 'PAID' ? (
            <ProWorkspace project={project} />
          ) : (
            <LeadWall project={project} />
          )}
        </div>
      </main>

      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 bg-[#0A0F1C]/95 border border-slate-700 rounded-sm px-5 py-2.5 flex items-center gap-5 shadow-xl backdrop-blur-md z-50">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00A8A8] animate-pulse" />
            <span className="font-mono text-[10px] font-bold text-slate-300 uppercase tracking-widest">
              Dev Sandbox
            </span>
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={() => toggleProjectStatus('LEAD')}
              className={`px-3 py-1.5 rounded-sm font-mono text-[10px] font-bold uppercase transition-colors ${
                project?.status === 'LEAD'
                  ? 'bg-white text-[#0A0F1C]'
                  : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              LEAD
            </button>
            <button
              onClick={() => toggleProjectStatus('PAID')}
              className={`px-3 py-1.5 rounded-sm font-mono text-[10px] font-bold uppercase transition-colors ${
                project?.status === 'PAID'
                  ? 'bg-[#C6A85A] text-[#0A0F1C]'
                  : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              PRO
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function DashboardLoader() {
  return (
    <div className="min-h-screen w-full bg-[#F4F6F9] flex flex-col items-center justify-center gap-3">
      <Loader2 className="text-[#00A8A8] animate-spin w-9 h-9" />
      <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-slate-500">
        Calibrating Hospital Project OS...
      </p>
    </div>
  );
}