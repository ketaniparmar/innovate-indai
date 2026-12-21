'use client'; // Mandatory for Next.js App Router when using hooks
import React, { useState } from 'react';
// We simply removed the bad copy-paste block here!
import { Bot, Sparkles, Globe, TrendingUp, CheckCircle, Edit3, Send, AlertCircle } from 'lucide-react';

export default function BlogAutomation() {
  const [activeDraft, setActiveDraft] = useState(null);

  const triggers = [
    { source: "NABH Official Site", trigger: "New 6th Edition Circular Released", intent: "High Traffic SEO" },
    { source: "Ministry of Health", trigger: "PMJAY Cardiology Tariff Revision", intent: "Client Acquisition" },
    { source: "Google Trends", trigger: "Spike in '100 bed hospital cost' searches", intent: "Evergreen ROI" }
  ];

  const drafts = [
    {
      id: 1,
      title: "NABH 6th Edition: The Ultimate Checklist for 50-Bed Hospitals",
      category: "Compliance",
      seoScore: 94,
      status: "Awaiting Approval",
      excerpt: "The newly released NABH 6th Edition mandates strict core elements for small healthcare organizations. Here is how your 50-bed setup can avoid immediate rejection..."
    },
    {
      id: 2,
      title: "How to Maximize Revenue with the New PMJAY Cardiology Clusters",
      category: "Empanelment",
      seoScore: 88,
      status: "Awaiting Approval",
      excerpt: "With the latest tariff revisions by the State Nodal Agency, hospitals mapping their Cath Labs to Cluster 2 can see a 14% margin increase..."
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500 pb-20">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-white/10 pb-6 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-full mb-3">
            <Bot size={12} /> AI Content Engine
          </div>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-white">
            SEO & Blog <span className="text-[#D4AF37]">Automation</span>
          </h2>
          <p className="text-white/50 text-xs font-bold tracking-widest uppercase mt-2">
            Auto-generating compliance insights to dominate Google search
          </p>
        </div>
        <button className="bg-[#D4AF37] text-black px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-transform shadow-[0_0_20px_rgba(212,175,55,0.3)]">
          <Sparkles size={14} /> Force AI Generation
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#051626] border border-white/10 p-6 rounded-3xl flex items-center justify-between">
          <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Organic Traffic (30d)</p>
            <h3 className="text-3xl font-black text-white">12,450</h3>
          </div>
          <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-400"><TrendingUp size={20}/></div>
        </div>
        <div className="bg-[#051626] border border-white/10 p-6 rounded-3xl flex items-center justify-between">
          <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Published Auto-Blogs</p>
            <h3 className="text-3xl font-black text-white">48</h3>
          </div>
          <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-400"><Globe size={20}/></div>
        </div>
        <div className="bg-indigo-500/10 border border-indigo-500/30 p-6 rounded-3xl flex items-center justify-between">
          <div>
            <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest mb-1">Drafts Pending Review</p>
            <h3 className="text-3xl font-black text-indigo-400">02</h3>
          </div>
          <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400"><Edit3 size={20}/></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#051626] border border-white/10 rounded-3xl p-6">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] mb-6 flex items-center gap-2">
              <AlertCircle size={16}/> Live Industry Triggers
            </h3>
            <div className="space-y-4">
              {triggers.map((t, i) => (
                <div key={i} className="p-4 rounded-xl bg-[#010810] border border-white/5 relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#D4AF37]"></div>
                  <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest mb-1">{t.source}</p>
                  <p className="text-sm font-bold text-white leading-snug mb-3">{t.trigger}</p>
                  <span className="text-[8px] bg-white/10 px-2 py-1 rounded text-white/70 uppercase tracking-widest">{t.intent}</span>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-center text-white/40 font-bold mt-4 uppercase tracking-widest">AI sweeps sources every 12 hours</p>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#051626] border border-white/10 rounded-3xl p-8">
            <h3 className="text-white text-sm font-black uppercase tracking-widest mb-6 border-b border-white/10 pb-4 flex items-center gap-2">
              <CheckCircle size={16} className="text-emerald-400" /> Awaiting Human Approval
            </h3>

            <div className="space-y-6">
              {drafts.map((draft) => (
                <div key={draft.id} className="p-6 rounded-2xl bg-[#010810] border border-white/5 hover:border-indigo-500/30 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <span className="px-3 py-1 bg-white/5 text-white/70 text-[9px] font-black uppercase tracking-widest rounded">{draft.category}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">SEO Score:</span>
                      <span className={`text-xs font-black px-2 py-0.5 rounded ${draft.seoScore > 90 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gold-500/20 text-gold-400'}`}>
                        {draft.seoScore}/100
                      </span>
                    </div>
                  </div>
                  
                  <h4 className="text-lg font-black text-white mb-2">{draft.title}</h4>
                  <p className="text-sm text-white/60 leading-relaxed mb-6">{draft.excerpt}</p>
                  
                  <div className="flex gap-3 pt-4 border-t border-white/5">
                    <button className="flex-1 py-3 bg-emerald-500 text-navy-900 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2">
                      <Send size={14}/> Approve & Publish to Website
                    </button>
                    <button className="px-6 py-3 bg-white/5 text-white border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-colors">
                      Edit Draft
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}