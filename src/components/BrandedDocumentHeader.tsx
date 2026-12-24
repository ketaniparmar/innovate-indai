'use client';

import React from 'react';
import { Calendar } from 'lucide-react';
import { BRAND } from '@/lib/brand';

interface BrandedDocumentHeaderProps {
  title: string;
  subtitle: string;
  docRef: string;
  tierLabel: string;
  generatedOn: string;
}

export default function BrandedDocumentHeader({
  title,
  subtitle,
  docRef,
  tierLabel,
  generatedOn,
}: BrandedDocumentHeaderProps) {
  return (
    <div className="bg-[#0A0F1C] text-white p-5 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="bg-white px-3 py-2 rounded-sm shrink-0 shadow-sm">
          <img
            src={BRAND.logoPath}
            alt={BRAND.logoAlt}
            className="h-12 w-auto object-contain block"
          />
        </div>
        <div>
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#00A8A8]">
            {BRAND.name} &bull; {BRAND.tagline.toUpperCase()}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold mt-1 tracking-tight">{title}</h2>
          <p className="text-xs text-slate-300 mt-0.5">{subtitle}</p>
        </div>
      </div>

      <div className="text-left sm:text-right font-mono text-[10px] text-slate-300 space-y-0.5 shrink-0">
        <div className="inline-flex items-center gap-1 text-[#C6A85A] font-bold">
          <Calendar className="w-3 h-3" />
          <span>Date: {generatedOn}</span>
        </div>
        <div>Ref: {docRef}</div>
        <div>{tierLabel}</div>
      </div>
    </div>
  );
}