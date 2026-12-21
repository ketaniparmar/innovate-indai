// src/components/BlurGate.jsx
import React from 'react';

export default function BlurGate({ isLocked, overlay, children }) {
  if (!isLocked) {
    return <div className="animate-in fade-in duration-500">{children}</div>;
  }

  return (
    <div className="relative group overflow-hidden rounded-2xl border border-white/5 bg-[#051626]">
      {/* Blurred Content */}
      <div className="blur-[8px] opacity-30 pointer-events-none select-none transition-all duration-700 p-6">
        {children}
      </div>

      {/* Overlay Content */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-gradient-to-t from-[#010810] via-[#010810]/80 to-transparent p-6">
        {overlay}
      </div>
    </div>
  );
}