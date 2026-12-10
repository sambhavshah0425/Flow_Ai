import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CaretDown, X } from '@phosphor-icons/react';

const NAV_ITEMS = [
  { id: 'product', label: 'Solutions', hasMenu: true },
  { id: 'preview', label: 'Live Studio' },
  { id: 'architecture', label: 'Architecture', hasMenu: true },
  { id: 'reviews', label: 'Reviews' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'faq', label: 'FAQ' }
];

export function LandingNavbar() {
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#0D0D12]/90 backdrop-blur-md">
      {/* Slim Top Announcement Bar */}
      {showAnnouncement && (
        <div className="h-8 px-4 sm:px-6 border-b border-white/[0.085] flex items-center justify-between text-[11px] bg-[#0B0B10]">
          <a
            href="#preview"
            className="flex items-center gap-2 text-zinc-300 hover:text-white transition-colors truncate"
          >
            <span className="lp-mono uppercase tracking-[0.14em] text-[10px] text-white font-semibold">
              NEW:
            </span>
            <span className="truncate">
              FlowForge V2.4 Is Live — Local Qwen3 Copilot, 10 Native DAG Nodes &amp; Sandbox Email
            </span>
            <ArrowUpRight size={12} className="shrink-0 text-zinc-400" />
          </a>

          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Dismiss announcement"
            className="text-zinc-500 hover:text-white p-1 transition-colors shrink-0"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Segmented Architectural Grid Header */}
      <nav
        aria-label="Primary navigation"
        className="h-14 border-b border-white/[0.085] grid grid-cols-[auto_1fr_auto] items-stretch"
      >
        {/* Left: Rainbow-Bordered Bot Icon + FlowForge Wordmark */}
        <a
          href="#intro"
          className="px-4 sm:px-6 border-r border-white/[0.085] flex items-center gap-3 hover:bg-white/[0.02] transition-colors"
        >
          <span className="cgpt-rainbow-border rounded-lg w-7 h-7 flex items-center justify-center shrink-0">
            <span className="cgpt-rainbow-border-inner rounded-[7px] flex items-center justify-center">
              <span className="flex items-center gap-1" aria-hidden="true">
                <span className="w-1 h-2 bg-white rounded-full" />
                <span className="w-1 h-2 bg-white rounded-full" />
              </span>
            </span>
          </span>
          <span className="text-sm font-medium tracking-tight text-white">
            FlowForge
          </span>
        </a>

        {/* Center Links */}
        <div className="hidden lg:flex items-center justify-between px-6">
          <ul className="flex items-center gap-6">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="inline-flex items-center gap-1 text-xs text-zinc-300 hover:text-white transition-colors"
                >
                  <span>{item.label}</span>
                  {item.hasMenu && <CaretDown size={10} className="text-zinc-500" />}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center h-full border-l border-white/[0.085] pl-6">
            <a
              href="#nodes"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white transition-colors"
            >
              <span>Node Registry</span>
              <ArrowUpRight size={12} className="text-zinc-400" />
            </a>
          </div>
        </div>

        {/* Spacer on mobile */}
        <div className="lg:hidden" />

        {/* Right: Segmented CTA Cell */}
        <div className="border-l border-white/[0.085] px-3 sm:px-5 flex items-center gap-2">
          <Link
            to="/login"
            className="cgpt-cta-btn px-4 py-2 lp-mono text-[10px] sm:text-[11px] tracking-[0.16em] uppercase text-white inline-flex items-center gap-2"
          >
            <span className="text-[9px] text-amber-300" aria-hidden="true">••</span>
            <span>LAUNCH STUDIO</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle mobile menu"
            className="lg:hidden p-2 border border-white/15 text-zinc-300 hover:text-white"
          >
            {mobileOpen ? <X size={16} /> : <span className="lp-mono text-[10px]">MENU</span>}
          </button>
        </div>
      </nav>

      {/* Mobile Nav Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0D0D12] border-b border-white/10 p-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 text-xs text-zinc-300 hover:text-white border border-transparent hover:border-white/10"
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
