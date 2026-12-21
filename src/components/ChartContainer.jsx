'use client';

import React, { useState, useEffect } from 'react';

export default function ChartContainer({ children, height = 400, title }) {
  const [isMounted, setIsMounted] = useState(false);

  // Hydration guard ensures charts only draw after DOM is fully painted
  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <div className="w-full flex flex-col space-y-4">
      {title && (
        <h4 className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em]">
          {title}
        </h4>
      )}
      
      {/* ✅ FIX 1: Explicit minHeight prevents layout collapse */}
      <div 
        style={{ height: `${height}px`, minHeight: `${height}px` }} 
        className="w-full bg-[#010810]/50 border border-white/5 rounded-3xl p-6 relative overflow-hidden group flex flex-col"
      >
        {!isMounted ? (
          <div className="flex-1 flex items-center justify-center bg-[#051626]/20 animate-pulse rounded-xl">
            <div className="w-6 h-6 border-2 border-[#D4AF37]/20 border-t-[#D4AF37] rounded-full animate-spin" />
          </div>
        ) : (
          /* ✅ FIX 2: relative + h-full + w-full wrapper stabilizes the ResizeObserver */
          <div className="relative w-full h-full animate-in fade-in duration-500">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}