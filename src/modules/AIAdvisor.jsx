import React, { useState, useEffect, useRef } from "react";
import { useHospitalStore } from "../store";
import { Cpu, Send, Loader2, ShieldAlert } from "lucide-react";

export default function AIAdvisor() {
  const { project } = useHospitalStore();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  // Auto-trigger initial analysis on mount
  useEffect(() => {
    if (project?.id && messages.length === 0) {
      triggerAnalysis();
    }
  }, [project?.id]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const triggerAnalysis = async (userMessage = null) => {
    if (!project?.id) return;
    
    setIsTyping(true);
    if (userMessage) {
      setMessages(prev => [...prev, { role: "user", text: userMessage }]);
      setInput("");
    }

    try {
      const res = await fetch("/api/ai/advisor", {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: project.id,
          userMessage: userMessage,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [...prev, { role: "ai", text: data.reply }]);
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: "ai", text: "⚠️ Secure connection to consulting engine lost. Please try again." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && input.trim()) {
      triggerAnalysis(input);
    }
  };

  return (
    <div className="bg-gradient-to-br from-[#051626] to-[#010810] border border-white/5 rounded-2xl flex flex-col h-[500px] overflow-hidden">
      
      {/* Header */}
      <div className="p-4 border-b border-white/5 flex items-center gap-3 bg-[#010810]">
        <div className="w-8 h-8 rounded-full bg-[#00E5FF]/10 flex items-center justify-center">
          <Cpu className="text-[#00E5FF]" size={16} />
        </div>
        <div>
          <h3 className="text-white font-bold text-sm">AI Financial Strategist</h3>
          <p className="text-[#00E5FF] text-[10px] uppercase tracking-widest font-black">Connected to Project Data</p>
        </div>
      </div>

      {/* Chat Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${
              m.role === "user" 
                ? "bg-[#D4AF37] text-black rounded-tr-sm font-medium" 
                : "bg-white/5 text-white/90 border border-white/5 rounded-tl-sm"
            }`}>
              {m.role === "ai" && <ShieldAlert size={14} className="text-[#D4AF37] mb-2 inline-block mr-2" />}
              {/* Simple render - in production, run this through a Markdown parser for bolding/lists */}
              <div className="whitespace-pre-wrap">{m.text}</div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white/5 border border-white/5 rounded-2xl rounded-tl-sm p-4 flex gap-1">
              <div className="w-2 h-2 bg-[#00E5FF] rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-[#00E5FF] rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
              <div className="w-2 h-2 bg-[#00E5FF] rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-white/5 bg-[#010810]">
        <div className="relative flex items-center">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isTyping}
            placeholder="Ask about your equipment costs or loan risk..."
            className="w-full bg-[#051626] border border-white/10 rounded-xl py-3 pl-4 pr-12 text-white text-sm outline-none focus:border-[#D4AF37]/50 transition-colors disabled:opacity-50"
          />
          <button 
            onClick={() => input.trim() && triggerAnalysis(input)}
            disabled={isTyping || !input.trim()}
            className="absolute right-2 p-2 bg-[#D4AF37] rounded-lg text-black hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}