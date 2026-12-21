'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  ExternalLink,
  ArrowUpRight,
  Calculator,
  LayoutDashboard,
  FileText,
} from 'lucide-react';

const CORPORATE_URL = 'https://www.hospitalprojectconsultancy.com';

const NAV_LINKS = [
  { href: '/', label: 'Feasibility Intake', icon: Calculator },
  { href: '/dashboard', label: 'Project Dashboard', icon: LayoutDashboard },
  { href: '/ai-dpr-generator', label: 'AI DPR Engine', icon: FileText },
];

export function BrandLogo() {
  return (
    <Link href="/" className="flex items-center gap-3 group shrink-0">
      <div className="w-10 h-10 rounded-sm bg-[#0F172A] border border-[#C6A85A]/40 flex items-center justify-center shadow-inner group-hover:border-[#00A8A8] transition-colors">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect
            x="2.5"
            y="2.5"
            width="19"
            height="19"
            rx="2"
            stroke="#C6A85A"
            strokeWidth="1.5"
          />
          <path
            d="M12 6.5V17.5M6.5 12H17.5"
            stroke="#00A8A8"
            strokeWidth="2.4"
            strokeLinecap="square"
          />
          <rect x="10.5" y="10.5" width="3" height="3" fill="#0A0F1C" />
        </svg>
      </div>

      <div className="flex flex-col">
        <span className="text-sm font-bold tracking-[0.14em] uppercase text-white leading-none">
          INNOVATE <span className="text-[#C6A85A]">INDIA</span>
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#00A8A8] mt-1.5 leading-none">
          Hospital Project OS
        </span>
      </div>
    </Link>
  );
}

export default function AppHeader({
  projectBadge,
}: {
  projectBadge?: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="w-full bg-[#0A0F1C] text-white border-b border-slate-800/90 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <BrandLogo />
          {projectBadge && (
            <>
              <span className="hidden xl:inline-block h-5 w-px bg-slate-800" />
              <div className="hidden xl:flex items-center">{projectBadge}</div>
            </>
          )}
        </div>

        <nav
          aria-label="Primary Workspace Navigation"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-sm text-xs font-mono uppercase tracking-wider transition-colors ${
                  isActive
                    ? 'bg-[#00A8A8]/15 text-[#00A8A8] border border-[#00A8A8]/35 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <a
            href={CORPORATE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-slate-700 text-[11px] font-mono uppercase tracking-wider text-slate-300 hover:border-[#C6A85A] hover:text-white transition-colors"
          >
            <span>Corporate</span>
            <ExternalLink className="w-3 h-3 text-[#C6A85A]" />
          </a>
          <a
            href={`${CORPORATE_URL}/contact?intent=red-team-audit`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#00A8A8] text-[#0A0F1C] text-[11px] font-mono font-bold uppercase tracking-wider hover:bg-[#00c2c2] transition-colors"
          >
            <span>Consultancy Desk</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-sm text-slate-300 hover:text-white hover:bg-slate-800"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0A0F1C] px-4 py-4 space-y-2">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-sm text-xs font-mono uppercase tracking-wider ${
                  isActive
                    ? 'bg-[#00A8A8]/15 text-[#00A8A8] border border-[#00A8A8]/35 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <div className="pt-3 mt-3 border-t border-slate-800 flex flex-col gap-2">
            <a
              href={CORPORATE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm border border-slate-700 text-xs font-mono uppercase tracking-wider text-slate-300"
            >
              <span>Corporate Site</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#C6A85A]" />
            </a>
            <a
              href={`${CORPORATE_URL}/contact?intent=red-team-audit`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm bg-[#00A8A8] text-[#0A0F1C] text-xs font-mono font-bold uppercase tracking-wider"
            >
              <span>Consultancy Desk</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}