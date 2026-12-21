'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Loader2, Sparkles, ShieldAlert, Cpu } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function AIConsultant({ project }) {
  const [messages, setMessages] = useState([
    { 
      role: 'ai', 
      content: `### Neural Link Established\nI've analyzed the **${project?.inputs?.beds || 0}-bed** clinical model. The current **${project?.inputs?.speciality || 'Multispeciality'}** configuration shows a sensitivity to occupancy shifts. How shall we optimize?` 
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsTyping(true);

    try {
      const res = await fetch('/api/ai/chat', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: project?.id, message: userMsg })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'ai', content: data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: "Neural Link Interrupted. Please verify system connectivity." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    // ✅ UI AUDIT FIX: Using the same glass-panel look as the War Room
    <div className="flex flex-col h-[650px] bg-[#051626]/60 backdrop-blur-xl border border-white/5 rounded-[32px] overflow-hidden shadow-2xl relative">
      
      {/* 1. HUD HEADER */}
      <div className="p-6 border-b border-white/5 bg-[#081b2d]/40 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#D4AF37] flex items-center justify-center shadow-[0_0_20px_rgba(212,175,55,0.2)]">
            <Cpu size={20} className="text-black" />
          </div>
          <div>
            <h3 className="text-white text-[10px] font-black uppercase tracking-[0.2em]">Innovate IndAI</h3>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-pulse" />
              <span className="text-[8px] text-[#00E5FF] font-black uppercase tracking-widest">Cognitive Core Active</span>
            </div>
          </div>
        </div>
        <ShieldAlert size={16} className="text-white/10" />
      </div>

      {/* 2. LOG STREAM (Messages) */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar scroll-smooth bg-gradient-to-b from-transparent to-[#010810]/20">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
            <div className={`max-w-[85%] p-5 rounded-[24px] text-[11px] leading-relaxed ${
              m.role === 'user' 
                ? 'bg-[#D4AF37] text-black font-bold rounded-tr-none' 
                : 'bg-white/5 text-white/70 border border-white/5 rounded-tl-none font-medium'
            }`}>
              {/* ✅ FIX: Wrap Markdown in a div instead of passing className directly */}
<div className="prose prose-invert prose-p:leading-relaxed prose-headings:text-white prose-headings:font-black prose-headings:uppercase prose-headings:text-[10px] prose-headings:tracking-widest max-w-none">
  <ReactMarkdown>
    {m.content}
  </ReactMarkdown>
</div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
              <Loader2 size={14} className="text-[#D4AF37] animate-spin" />
            </div>
          </div>
        )}
      </div>

      {/* 3. INPUT TERMINAL */}
      <div className="p-6 bg-[#081b2d]/60 border-t border-white/5">
        <div className="relative group">
          <input 
            type="text" 
            value={input} 
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isTyping}
            placeholder="Command the Advisor..."
            className="w-full bg-[#010810]/80 border border-white/10 rounded-2xl py-4 pl-6 pr-14 text-white text-xs placeholder:text-white/20 focus:border-[#D4AF37]/50 focus:ring-1 focus:ring-[#D4AF37]/20 outline-none transition-all disabled:opacity-50"
          />
          <button 
            onClick={handleSend}
            disabled={isTyping || !input.trim()}
            className="absolute right-2 top-2 bottom-2 px-4 bg-[#D4AF37] text-black rounded-xl hover:bg-white transition-all disabled:opacity-10 active:scale-95 flex items-center justify-center"
          >
            <Send size={16} />
          </button>
        </div>
        <p className="text-[8px] text-white/10 font-black uppercase text-center mt-4 tracking-[0.3em]">
          Secure Neural Processing • Innovate India Proprietary
        </p>
      </div>
    </div>
  );
}