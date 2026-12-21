import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { 
  Building2, Calculator, ShieldCheck, Zap, 
  Menu, X, LogOut, LayoutDashboard, BrainCircuit, Activity
} from 'lucide-react';

export default function AppLayout({ children, activeTab, setActiveTab }) {
  const { profile, signOut, isAuthenticated } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Mission Control', icon: LayoutDashboard },
    { id: 'estimator', label: 'Financial Simulator', icon: Calculator },
    { id: 'auditor', label: 'NABH Auditor', icon: ShieldCheck },
    { id: 'architect', label: 'AI Spatial Architect', icon: BrainCircuit },
  ];

  const handleNavClick = (id) => {
    setActiveTab(id);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex h-screen bg-[#010810] text-white font-sans selection:bg-[#D4AF37] selection:text-black overflow-hidden">
      
      {/* 📱 MOBILE OVERLAY */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* 🏗️ SIDEBAR */}
      <aside className={`fixed lg:static inset-y-0 left-0 w-64 bg-[#051626] border-r border-white/5 z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        
        {/* Logo Area */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <Building2 className="text-[#D4AF37]" size={24} />
            <div>
              <h1 className="font-black tracking-tighter text-sm uppercase">Innovate India</h1>
              <p className="text-[9px] text-[#D4AF37] tracking-widest uppercase font-bold">Hospital OS</p>
            </div>
          </div>
          <button className="lg:hidden text-white/50 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          <p className="px-2 text-[10px] font-black text-white/30 uppercase tracking-widest mb-4">Core Modules</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                  isActive 
                    ? 'bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 shadow-[0_0_15px_rgba(212,175,55,0.1)]' 
                    : 'text-white/60 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon size={16} className={isActive ? 'text-[#D4AF37]' : 'text-white/40'} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User / Footer Area */}
        {isAuthenticated && (
          <div className="p-4 border-t border-white/5 bg-[#030b14]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#D4AF37] to-amber-200 flex items-center justify-center text-black font-black text-xs">
                  {profile?.full_name?.charAt(0) || 'U'}
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-bold text-white truncate w-24">{profile?.full_name || 'User'}</p>
                  <p className="text-[9px] text-white/50 uppercase tracking-widest">{profile?.is_pro ? 'PRO Plan' : 'Free Plan'}</p>
                </div>
              </div>
              <button onClick={signOut} className="text-white/30 hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-white/5">
                <LogOut size={14} />
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* 🚀 MAIN CONTENT WRAPPER */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* TOP HEADER */}
        <header className="h-20 bg-[#010810]/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-6 z-30 shrink-0 sticky top-0">
          <div className="flex items-center gap-4">
            <button className="lg:hidden text-white/50 hover:text-white" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu size={24} />
            </button>
            {/* Dynamic Breadcrumb */}
            <div className="hidden md:flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
              <span className="text-white/30">System</span>
              <span className="text-white/30">/</span>
              <span className="text-[#D4AF37] flex items-center gap-2">
                <Activity size={12}/> 
                {navItems.find(i => i.id === activeTab)?.label || 'Dashboard'}
              </span>
            </div>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-4">
             {profile && (
               <div className="flex items-center gap-2 bg-[#051626] border border-[#D4AF37]/20 px-4 py-2 rounded-xl shadow-lg">
                 <Zap size={14} className="text-[#D4AF37] animate-pulse" />
                 <span className="text-xs font-black text-white">{profile.credits || 0}</span>
                 <span className="text-[9px] font-bold text-white/50 uppercase tracking-widest">Credits</span>
               </div>
             )}
          </div>
        </header>

        {/* DYNAMIC SCROLLING CONTENT AREA */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 md:p-10 scroll-smooth">
          {children}
        </main>

      </div>
    </div>
  );
}