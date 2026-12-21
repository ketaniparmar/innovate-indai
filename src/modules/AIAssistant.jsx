'use client'; // Mandatory for Next.js App Router

import React, { useState, useEffect, useRef } from 'react';
import { useHospitalStore } from '../store';
import { useAuth } from '../hooks/useAuth';
import { trackEvent } from '../utils/revenue-engine';
import { 
  Bot, ArrowRight, Lock, Sparkles, Send, MessageSquare, 
  BrainCircuit, ShieldCheck, TrendingUp, Zap, ChevronRight, 
  Loader2, History, Database, Maximize2
} from 'lucide-react';

// ============================================================================
// 1. AI PERSONAS & PROMPT ENGINE
// ============================================================================
const AGENTS = [
  { id: 'strategy', name: 'Strategic Advisor', icon: BrainCircuit, color: '#D4AF37', prompt: 'Analyze ROI and market entry.' },
  { id: 'compliance', name: 'NABH Auditor', icon: ShieldCheck, color: '#00E5FF', prompt: 'Audit clinical layouts and code.' },
  { id: 'finance', name: 'Banker / CFO', icon: TrendingUp, color: '#10B981', prompt: 'Stress test debt and cash flow.' }
];

const SUGGESTED_PROMPTS = [
  "How to increase EBITDA by 15%?",
  "What are the Tier-2 hospital benchmarks?",
  "Is my 500 Sq.Ft/Bed ratio bankable?",
  "Draft an Executive Summary for investors."
];

export default function AIAssistant({ triggerGate }) {
  const { config, engineData } = useHospitalStore();
  const { hasAccess } = useAuth();
  const [activeAgent, setActiveAgent] = useState(AGENTS[0]);
  const [chat, setChat] = useState([]);
  const [isThinking, setIsThinking] = useState(false);
  const [thinkingSteps, setThinkingSteps] = useState([]);
  const [queryCount, setQueryCount] = useState(0);
  const chatEndRef = useRef(null);

  // --- IDENTITY & ANALYTICS ---
  useEffect(() => { 
    trackEvent('AI_CO_PILOT_INITIALIZED', { beds: config.beds }); 
  }, [config.beds]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat, isThinking]);

  // --- MULTI-STEP REASONING ENGINE (SIMULATED) ---
  const handleAction = async (input) => {
    if (!input) return;

    // 1. PAYWALL GATE (After 3 free insights)
    if (queryCount >= 3 && !hasAccess('lead')) {
      trackEvent('AI_MONETIZATION_HIT', { query: input });
      triggerGate('lead', 'intelligence');
      return;
    }

    setChat(prev => [...prev, { role: 'user', text: input }]);
    setIsThinking(true);
    setThinkingSteps([]);
    setQueryCount(prev => prev + 1);

    // Simulated Multi-Step Reasoning for "Bloomberg" feel
    const steps = [
      `Connecting to Innovate India ${config.cityTier > 1 ? 'Tier-2' : 'Tier-1'} Market Data...`,
      `Injecting ${config.beds}-bed project context into ${activeAgent.id} engine...`,
      `Cross-referencing NABH 6.0 spatial compliance...`,
      `Calculating EBITDA sensitivity at ${engineData?.operatingRatio * 100}% margin...`
    ];

    for (const step of steps) {
      await new Promise(res => setTimeout(res, 800));
      setThinkingSteps(prev => [...prev, step]);
    }

    // AI Insight Generation (Context-Aware)
    const response = `Based on your ${config.beds}-bed configuration and an estimated CAPEX of ₹${(engineData?.totalProjectCost / 10000000).toFixed(2)} Cr, my primary recommendation is to prioritize ICU bed concentration. In Tier-${config.cityTier} markets, a 5% increase in high-acuity capacity typically yields a 14-month faster break-even period. Your current DSCR is ${engineData?.dscr?.toFixed(2)}x—which is bankable, but increasing your Equity to 40% would unlock lower interest rates from PSU banks.`;

    setChat(prev => [...prev, { role: 'ai', text: response, agent: activeAgent.name }]);
    setIsThinking(false);
    trackEvent('AI_INSIGHT_GENERATED', { agent: activeAgent.id });
  };

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 pb-32 animate-in fade-in duration-700">
      
      {/* ------------------------------------------------------------------------
          LEFT: AGENT SELECTOR & CONTEXT
      ------------------------------------------------------------------------- */}
      <aside className="lg:col-span-4 space-y-6">
        <div className="bg-[#051626] border border-white/10 p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-[#D4AF37]/10 blur-3xl"></div>
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-[#D4AF37]/10 rounded-2xl border border-[#D4AF37]/30">
              <Bot className="text-[#D4AF37]" size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white uppercase tracking-tighter leading-none">Indai <span className="text-[#D4AF37]">Co-Pilot</span></h2>
              <p className="text-[9px] font-black uppercase tracking-widest text-white/40 mt-1">Multi-Agent Intelligence OS</p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-4 ml-1">Active Intelligence Agents</p>
            {AGENTS.map((agent) => (
              <button 
                key={agent.id} 
                onClick={() => setActiveAgent(agent)}
                className={`w-full p-4 rounded-2xl border transition-all flex items-center gap-4 text-left ${activeAgent.id === agent.id ? 'bg-white/5 border-white/20 shadow-lg translate-x-2' : 'border-transparent opacity-40 hover:opacity-100 hover:bg-white/5'}`}
              >
                <div className="p-2 rounded-xl bg-[#010810]" style={{ color: agent.color }}>
                  <agent.icon size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase text-white">{agent.name}</h4>
                  <p className="text-[9px] font-bold text-white/40 uppercase tracking-tighter mt-0.5">{agent.prompt}</p>
                </div>
                {activeAgent.id === agent.id && <Zap size={14} className="ml-auto text-[#00E5FF] animate-pulse" />}
              </button>
            ))}
          </div>
        </div>

        {/* Live Context Card */}
        <div className="bg-[#010810] border border-white/5 p-6 rounded-3xl">
          <div className="flex items-center gap-2 mb-4">
            <Database size={14} className="text-[#00E5FF]" />
            <h3 className="text-[10px] font-black uppercase tracking-widest text-white/50">Current Project Context</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between text-[11px] font-bold"><span className="text-white/30 uppercase">Capacity</span> <span className="text-white font-mono">{config.beds} Beds</span></div>
            <div className="flex justify-between text-[11px] font-bold"><span className="text-white/30 uppercase">Build Out</span> <span className="text-white font-mono">{config.areaSqFt.toLocaleString()} sf</span></div>
            <div className="flex justify-between text-[11px] font-bold"><span className="text-white/30 uppercase">Est. Outlay</span> <span className="text-[#D4AF37] font-mono">₹{(engineData?.totalProjectCost/10000000).toFixed(2)} Cr</span></div>
          </div>
        </div>
      </aside>

      {/* ------------------------------------------------------------------------
          RIGHT: CHAT INTERFACE
      ------------------------------------------------------------------------- */}
      <main className="lg:col-span-8 bg-[#051626] border border-white/10 rounded-[40px] shadow-2xl flex flex-col h-[700px] relative overflow-hidden">
        
        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth hide-scrollbar">
          {chat.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
              <Sparkles className="text-[#D4AF37] w-12 h-12 animate-pulse" />
              <div className="space-y-2">
                <h3 className="text-xl font-black uppercase text-white">How can {activeAgent.name} assist today?</h3>
                <p className="text-white/40 text-xs font-bold max-w-xs mx-auto">Ask complex questions about your hospital's financial viability or design compliance.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md px-4">
                {SUGGESTED_PROMPTS.map((p, idx) => (
                  <button key={idx} onClick={() => handleAction(p)} className="p-4 bg-[#010810] border border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white hover:border-[#00E5FF]/50 transition-all text-left flex items-center justify-between group">
                    {p} <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {chat.map((msg, i) => (
            <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              {msg.role === 'ai' && <p className="text-[9px] font-black uppercase tracking-widest text-[#00E5FF] mb-2 flex items-center gap-2"><Maximize2 size={10}/> {msg.agent} Analysis</p>}
              <div className={`max-w-[85%] p-6 rounded-3xl text-sm font-bold leading-relaxed ${msg.role === 'user' ? 'bg-[#D4AF37] text-black' : 'bg-[#010810] text-white/80 border border-white/5'}`}>
                {msg.text}
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="flex flex-col items-start animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center gap-3 text-[#00E5FF] text-[10px] font-black uppercase tracking-widest mb-4">
                <Loader2 className="animate-spin" size={14} /> Agent Reasoning...
              </div>
              <div className="space-y-2 ml-1 border-l border-white/10 pl-6">
                {thinkingSteps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[10px] text-white/30 font-bold uppercase tracking-wider animate-in fade-in slide-in-from-left-2">
                    <Database size={10} className="text-[#D4AF37]" /> {step}
                  </div>
                ))}
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-8 bg-[#010810]/50 border-t border-white/5">
          <div className="relative">
            <input 
              onKeyDown={(e) => e.key === 'Enter' && handleAction(e.target.value)}
              placeholder={`Ask the ${activeAgent.name}...`} 
              className="w-full bg-[#010810] border border-white/10 rounded-2xl p-5 pr-16 text-white text-sm font-bold outline-none focus:border-[#D4AF37] transition-all placeholder:text-white/20" 
            />
            <button className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-[#D4AF37] text-black rounded-xl hover:scale-110 transition-transform">
              <Send size={18} />
            </button>
          </div>
          <div className="flex justify-between items-center mt-4 px-1">
            <p className="text-[9px] font-black uppercase tracking-widest text-white/20 flex items-center gap-2">
              <Lock size={10} /> Data protected via Indai Secure Enclave
            </p>
            <p className="text-[9px] font-black uppercase tracking-widest text-[#D4AF37] bg-[#D4AF37]/5 px-2 py-0.5 rounded border border-[#D4AF37]/20">
              {queryCount} / 3 Free Insights Used
            </p>
          </div>
        </div>

        {/* PRO GATE OVERLAY */}
        {queryCount >= 3 && !hasAccess('pro') && (
          <div className="absolute inset-0 z-30 bg-[#010810]/90 backdrop-blur-sm flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-500">
            <div className="w-20 h-20 bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-full flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(212,175,55,0.2)]">
              <History className="text-[#D4AF37]" size={36} />
            </div>
            <h3 className="text-3xl font-black uppercase tracking-tighter text-white mb-4">Cognitive Limit Reached</h3>
            <p className="text-white/50 text-sm font-bold max-w-md mb-10 leading-relaxed">
              Your free trial of Indai Multi-Agent reasoning has concluded. Upgrade to **Indai PRO** for unlimited consultancy, deep-dive NABH audits, and executive investor summaries.
            </p>
            <button className="bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black px-12 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-110 transition-transform shadow-[0_0_30px_rgba(212,175,55,0.4)] flex items-center gap-3">
              Unlock Enterprise Co-Pilot <ArrowRight size={18} />
            </button>
            <button onClick={() => window.open('https://wa.me/919879576332?text=I need to upgrade to PRO.')} className="mt-8 text-[10px] font-black uppercase tracking-[3px] text-white/30 hover:text-[#D4AF37] transition-colors">
              Talk to Human Consultant
            </button>
          </div>
        )}
      </main>
    </div>
  );
}