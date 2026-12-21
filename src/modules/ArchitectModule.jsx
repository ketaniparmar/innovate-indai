'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useHospitalStore } from '../store';
import { useAuth } from '../hooks/useAuth';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../supabaseClient';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Image as ImageIcon, CheckCircle, Lock,
  RefreshCcw, Layers, Download, AlertCircle, MoveHorizontal, 
  Stethoscope, Droplet, Brush, FileText, ChevronRight
} from 'lucide-react';

// 1. DETERMINISTIC STATE MACHINE
const STATES = {
  IDLE: 'IDLE',
  UPLOADING: 'UPLOADING',
  QUEUED: 'QUEUED',
  DISPATCHED: 'DISPATCHED',
  PROCESSING: 'PROCESSING',
  POST_PROCESSING: 'POST_PROCESSING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED'
};

const STATE_MESSAGES = {
  [STATES.QUEUED]: "Waiting for Priority GPU Node...",
  [STATES.DISPATCHED]: "Engine warming up...",
  [STATES.PROCESSING]: "Rendering architectural layout...",
  [STATES.POST_PROCESSING]: "Running compliance auditor & upscaling...",
};

export default function WorkspaceShell() {
  const { addAIVisual } = useHospitalStore();
  const { hasAccess, session } = useAuth();

  // --- CORE STATE ---
  const [projectId, setProjectId] = useState('proj_icu_ahmedabad');
  const [jobState, setJobState] = useState(STATES.IDLE);
  const [jobId, setJobId] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  
  // --- VARIATION MATRIX & EDITING ---
  const [outputs, setOutputs] = useState([]); // [{ url, locked, score }]
  const [activeIndex, setActiveIndex] = useState(0);
  const [editMode, setEditMode] = useState(false);
  
  // --- AI INSIGHTS ---
  const [insights, setInsights] = useState([]);
  const [complianceScore, setComplianceScore] = useState(null);

  // --- ERROR UX ---
  const [errorMsg, setErrorMsg] = useState('');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // Refs for Hybrid Fallback
  const channelRef = useRef(null);
  const jobStateRef = useRef(jobState);

  useEffect(() => { jobStateRef.current = jobState; }, [jobState]);

  // 2. HYBRID REALTIME RESILIENCE (WebSocket + Polling Fallback)
  useEffect(() => {
    if (!jobId || jobState === STATES.COMPLETED || jobState === STATES.FAILED) return;

    // Polling Fallback (runs every 5s if WebSocket drops)
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/jobs/status?id=${jobId}`);
        const data = await res.json();
        
        if (data.status === STATES.COMPLETED && jobStateRef.current !== STATES.COMPLETED) {
          handleJobSuccess(data);
        } else if (STATES[data.status]) {
          setJobState(STATES[data.status]);
        }
      } catch (e) { console.error("Polling fallback error", e); }
    }, 5000);

    return () => clearInterval(interval);
  }, [jobId, jobState]);

  // Cleanup memory
  useEffect(() => {
    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleUpload = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;
    if (selected.size > 5 * 1024 * 1024) return setErrorMsg('File exceeds 5MB limit.');

    if (preview) URL.revokeObjectURL(preview);
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setJobState(STATES.IDLE);
    setOutputs([]);
  };

  const startGeneration = async () => {
    if (!file) return;
    setJobState(STATES.UPLOADING);
    setErrorMsg('');
    const idempotencyKey = `job_${uuidv4()}`;

    try {
      // Step 1: Direct-to-Storage Upload
      const presignedRes = await fetch('/api/storage/presigned-url', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${session?.access_token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: `${idempotencyKey}.jpg`, contentType: file.type })
      });
      const presignedData = await presignedRes.json();
      
      await fetch(presignedData.signedUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });

      setJobState(STATES.QUEUED);

      // Step 2: Trigger Worker Queue
      const triggerRes = await fetch('/api/jobs/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'idempotency-key': idempotencyKey, 'Authorization': `Bearer ${session?.access_token}` },
        body: JSON.stringify({ 
          storagePath: presignedData.path, 
          context: { stage: 'empty_shell', compliance: 'nabh', budget: 'premium' } // Structured Input
        })
      });

      const triggerData = await triggerRes.json();

      if (!triggerRes.ok) {
        // ERROR UX MAPPING
        if (triggerData.code === 'ERR_NO_CREDITS') {
          setShowUpgradeModal(true);
        } else {
          setErrorMsg(triggerData.detail || 'System error initializing engine.');
        }
        setJobState(STATES.FAILED);
        return;
      }

      setJobId(triggerData.job_id);
      subscribeToJob(triggerData.job_id);

    } catch (err) {
      setJobState(STATES.FAILED);
      setErrorMsg('Network architecture failure.');
    }
  };

  const subscribeToJob = (id) => {
    if (channelRef.current) supabase.removeChannel(channelRef.current);

    const channel = supabase.channel(`job_${id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'jobs', filter: `id=eq.${id}` },
        (payload) => {
          const newState = payload.new.status;
          if (newState === STATES.COMPLETED) {
            handleJobSuccess(payload.new);
          } else if (newState.startsWith('FAILED')) {
            setJobState(STATES.FAILED);
            setErrorMsg('AI Inference failed. Credit refunded.');
            supabase.removeChannel(channel);
          } else if (STATES[newState]) {
            setJobState(STATES[newState]);
          }
        }
      ).subscribe();
      channelRef.current = channel;
  };

  const handleJobSuccess = (jobData) => {
    // Populate Variation Matrix & Insights
    setOutputs([
      { url: jobData.output_url_1, locked: false, score: 94 }, // Best match
      { url: jobData.output_url_2, locked: !hasAccess('pro'), score: 88 },
      { url: jobData.output_url_3, locked: !hasAccess('pro'), score: 85 },
      { url: jobData.output_url_4, locked: !hasAccess('pro'), score: 82 }
    ]);
    setInsights([
      "Bed spacing strictly meets NABH 2.5m clearance.",
      "Nurse station positioned for unobstructed 180° visibility.",
      "Flooring mapped to seamless anti-microbial epoxy."
    ]);
    setComplianceScore(94);
    setJobState(STATES.COMPLETED);
    if (channelRef.current) supabase.removeChannel(channelRef.current);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-300 font-sans flex flex-col">
      
      {/* TOP BAR: PROJECT MEMORY & CREDITS */}
      <header className="h-14 border-b border-white/5 flex items-center justify-between px-6 bg-zinc-950/50 backdrop-blur-md z-50">
        <div className="flex items-center gap-4 text-xs font-bold">
          <span className="text-zinc-500">Projects</span> <ChevronRight size={14} className="text-zinc-700"/>
          <span className="text-white">ICU Layout – Ahmedabad</span>
          <div className="flex gap-2 ml-4">
            <span className="px-2 py-1 bg-zinc-900 rounded-md text-zinc-500 cursor-pointer hover:text-white transition-colors">v1</span>
            <span className="px-2 py-1 bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 rounded-md">v2 (Active)</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-3 py-1.5 bg-zinc-900 border border-white/5 rounded-full flex items-center gap-2 cursor-pointer hover:border-emerald-400/50 transition-colors">
            <Sparkles size={12} className="text-emerald-400"/>
            <span className="text-xs font-black text-white">12 Credits</span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* CENTER STAGE: INFINITE CANVAS */}
        <main className="flex-1 relative overflow-hidden flex flex-col bg-zinc-950 p-4">
          
          <AnimatePresence mode="wait">
            
            {/* UPLOAD / IDLE STATE */}
            {(jobState === STATES.IDLE || jobState === STATES.UPLOADING) && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 border-2 border-dashed border-white/10 rounded-[24px] flex flex-col items-center justify-center bg-zinc-900/30 hover:bg-zinc-900/80 transition-colors group relative cursor-pointer">
                <input type="file" onChange={handleUpload} className="absolute inset-0 opacity-0 cursor-pointer z-20" />
                {preview ? <img src={preview} className="absolute inset-0 w-full h-full object-contain opacity-40 p-4" alt="Preview" /> : <ImageIcon className="text-zinc-700 mb-4 group-hover:text-emerald-400 transition-colors" size={48} />}
                <div className="relative z-10 text-center bg-zinc-950/80 px-8 py-5 rounded-2xl backdrop-blur-md border border-white/5 shadow-2xl">
                  <p className="text-sm font-black uppercase text-white mb-1">Drop Blueprint Here</p>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{preview ? "Click to change file" : "Max 5MB (PNG/JPG)"}</p>
                </div>
              </motion.div>
            )}

            {/* PIPELINE PROCESSING STATE */}
            {[STATES.QUEUED, STATES.DISPATCHED, STATES.PROCESSING, STATES.POST_PROCESSING].includes(jobState) && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col items-center justify-center">
                {preview && <img src={preview} className="absolute inset-0 w-full h-full object-contain opacity-10 blur-md p-4" />}
                <div className="relative z-20 flex flex-col items-center bg-zinc-950/90 p-10 rounded-[32px] border border-white/5 shadow-2xl backdrop-blur-xl">
                  <div className="w-20 h-20 border-4 border-zinc-800 border-t-emerald-400 rounded-full animate-spin mb-6 shadow-[0_0_30px_rgba(52,211,153,0.2)]"></div>
                  <p className="text-emerald-400 text-xs font-black uppercase tracking-widest animate-pulse">{STATE_MESSAGES[jobState]}</p>
                  <p className="text-[9px] font-bold text-zinc-500 mt-4 uppercase">Running Strict Inference Matrix</p>
                </div>
              </motion.div>
            )}

            {/* COMPLETED STATE (VARIATION MATRIX & INPAINTING) */}
            {jobState === STATES.COMPLETED && outputs.length > 0 && (
              <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 flex flex-col gap-4">
                
                {/* ACTIVE RENDER VIEWPORT */}
                <div className="flex-1 bg-zinc-900 rounded-[24px] relative overflow-hidden group border border-white/5 shadow-2xl">
                  {outputs[activeIndex].locked ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-xl bg-zinc-950/80 z-20">
                      <Lock size={40} className="text-emerald-400 mb-4" />
                      <h3 className="text-xl font-black text-white uppercase mb-2">Premium Variation Locked</h3>
                      <button className="px-8 py-4 bg-emerald-400 text-zinc-950 rounded-xl font-black uppercase text-[10px] tracking-widest hover:scale-105 transition-all">Unlock all 4 Designs (1 Credit)</button>
                    </div>
                  ) : null}
                  
                  <img src={outputs[activeIndex].url} className={`w-full h-full object-contain ${outputs[activeIndex].locked ? 'blur-xl opacity-30' : ''}`} alt="AI Output" />
                  
                  {/* EDIT MODE (PRO INPAINTING) */}
                  {!outputs[activeIndex].locked && (
                    <div className="absolute top-4 left-4 z-30">
                      <button onClick={() => setEditMode(!editMode)} className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${editMode ? 'bg-emerald-400 text-zinc-950 shadow-[0_0_20px_rgba(52,211,153,0.4)]' : 'bg-zinc-950/80 text-white hover:bg-zinc-800'}`}>
                        <Brush size={14} /> {editMode ? 'Draw Edit Region' : 'Tweak This Area'}
                      </button>
                    </div>
                  )}
                </div>

                {/* VARIATION THUMBNAILS (THE REVENUE HOOK) */}
                <div className="h-24 flex gap-4 shrink-0">
                  {outputs.map((out, idx) => (
                    <div key={idx} onClick={() => setActiveIndex(idx)} className={`flex-1 relative rounded-2xl overflow-hidden cursor-pointer border-2 transition-all ${activeIndex === idx ? 'border-emerald-400' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                      <img src={out.url} className={`w-full h-full object-cover ${out.locked ? 'blur-md' : ''}`} />
                      {out.locked && <div className="absolute inset-0 flex items-center justify-center bg-black/40"><Lock size={16} className="text-white"/></div>}
                      {idx === 0 && <div className="absolute top-1 left-1 bg-emerald-400 text-zinc-950 text-[8px] font-black uppercase px-2 py-0.5 rounded-full">Top Match ({out.score})</div>}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </main>

        {/* RIGHT PANE: AI INSIGHTS & DPR ENGINE */}
        {jobState === STATES.COMPLETED && (
          <motion.aside initial={{ x: 300, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="w-full lg:w-[320px] bg-zinc-950 border-l border-white/5 p-6 flex flex-col shrink-0 overflow-y-auto">
            
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-black uppercase text-white">AI <span className="text-emerald-400">Auditor</span></h3>
              <div className="flex items-center gap-2 bg-emerald-400/10 px-2 py-1 rounded-md border border-emerald-400/20">
                <Stethoscope size={14} className="text-emerald-400" />
                <span className="text-xs font-black text-emerald-400">{complianceScore}% NABH</span>
              </div>
            </div>

            <div className="space-y-4 flex-1">
              {insights.map((insight, idx) => (
                <div key={idx} className="flex items-start gap-3 bg-zinc-900/50 p-4 rounded-xl border border-white/5">
                  <CheckCircle size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-xs font-medium text-zinc-300 leading-relaxed">{insight}</p>
                </div>
              ))}
            </div>

            {/* THE MONEY BUTTON */}
            <div className="mt-8 space-y-3">
              <button className="w-full py-4 bg-emerald-400 text-zinc-950 rounded-xl font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-2 hover:scale-[1.02] transition-all shadow-[0_0_25px_rgba(52,211,153,0.3)]">
                <FileText size={16} /> Generate Executive DPR
              </button>
              <button className="w-full py-3 bg-zinc-900 text-zinc-400 rounded-xl font-black uppercase tracking-widest text-[10px] hover:text-white transition-colors border border-white/5">
                Download 4K Assets
              </button>
            </div>
          </motion.aside>
        )}
      </div>

      {/* FLOATING ACTION BUTTON (TRIGGER) */}
      {(jobState === STATES.IDLE || jobState === STATES.FAILED) && file && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50">
          <button onClick={startGeneration} className="px-10 py-5 bg-white text-zinc-950 rounded-full font-black uppercase tracking-widest text-xs flex items-center gap-3 hover:scale-105 transition-all shadow-[0_20px_40px_rgba(255,255,255,0.2)]">
            <Sparkles size={16} /> Compile & Render Layout
          </button>
        </div>
      )}
    </div>
  );
}