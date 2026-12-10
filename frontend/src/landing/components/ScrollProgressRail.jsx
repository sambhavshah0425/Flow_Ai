import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, X } from '@phosphor-icons/react';

const RAIL_SECTIONS = [
  { id: 'intro', label: 'INTRO' },
  { id: 'product', label: 'PRODUCT' },
  { id: 'preview', label: 'STUDIO' },
  { id: 'reviews', label: 'REVIEWS' },
  { id: 'architecture', label: 'STACK' },
  { id: 'pricing', label: 'PRICING' },
  { id: 'faq', label: 'FAQ' }
];

/**
 * Right-edge vertical section progress rail + MENU overlay trigger,
 * matching ChainGPT's architectural side rail.
 */
export function ScrollProgressRail() {
  const [activeId, setActiveId] = useState('intro');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const sections = RAIL_SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
    if (sections.length === 0) return undefined;

    const onScroll = () => {
      const marker = window.scrollY + window.innerHeight * 0.42;
      let current = RAIL_SECTIONS[0].id;
      for (const sec of sections) {
        if (sec.offsetTop <= marker) {
          current = sec.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const activeItem = RAIL_SECTIONS.find((s) => s.id === activeId) || RAIL_SECTIONS[0];

  return (
    <>
      <aside
        aria-label="Section progress navigation"
        className="hidden lg:flex fixed right-0 top-14 bottom-0 w-20 border-l border-white/[0.085] bg-[#0D0D12]/65 backdrop-blur-sm z-40 flex-col justify-between items-center pt-12 pb-6 select-none"
      >
        {/* Top Active Label inside L-brackets */}
        <div className="relative px-2 py-1">
          <span className="absolute -top-px -left-px w-1.5 h-1.5 border-t border-l border-white/60" />
          <span className="absolute -bottom-px -right-px w-1.5 h-1.5 border-b border-r border-white/60" />
          <span className="lp-mono text-[10px] tracking-[0.2em] text-white/90">
            {activeItem.label}
          </span>
        </div>

        {/* Vertical Progress Dots */}
        <nav className="flex flex-col items-center gap-3.5 my-auto relative">
          <span className="absolute top-1 bottom-1 w-px bg-white/10 -z-10" aria-hidden="true" />
          {RAIL_SECTIONS.map((sec) => {
            const isActive = sec.id === activeId;
            return (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                title={sec.label}
                aria-label={`Jump to ${sec.label}`}
                className="group relative flex items-center justify-center p-1"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-2 h-2 bg-white shadow-[0_0_10px_#fff]'
                      : 'w-1.5 h-1.5 bg-zinc-600 group-hover:bg-zinc-300'
                  }`}
                />
                <span className="pointer-events-none absolute right-7 px-2 py-0.5 bg-[#0D0D12] border border-white/15 lp-mono text-[9px] tracking-[0.16em] text-zinc-200 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {sec.label}
                </span>
              </a>
            );
          })}
        </nav>

        {/* Bottom MENU Trigger Cell */}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="w-full border-t border-white/[0.085] pt-5 flex flex-col items-center gap-2 text-zinc-300 hover:text-white transition-colors"
          aria-label="Open full site navigation menu"
        >
          <span className="flex flex-col gap-1 items-end w-5" aria-hidden="true">
            <span className="h-px w-5 bg-current" />
            <span className="h-px w-3.5 bg-current" />
            <span className="h-px w-4 bg-current" />
          </span>
          <span className="lp-mono text-[9px] tracking-[0.22em] uppercase">MENU</span>
        </button>
      </aside>

      {/* Architectural Fullscreen Grid Menu Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-[70] bg-[#0D0D12]/95 backdrop-blur-xl flex flex-col justify-between p-6 sm:p-12 border border-white/10">
          <div className="flex items-center justify-between border-b border-white/10 pb-6">
            <span className="lp-mono text-xs tracking-[0.22em] uppercase text-zinc-400">
              FLOWFORGE OS // NAVIGATION MATRIX
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="p-2 border border-white/15 text-white hover:border-white transition-colors"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10 border border-white/10 my-auto max-w-5xl w-full mx-auto">
            {RAIL_SECTIONS.map((sec, idx) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={() => setMenuOpen(false)}
                className="bg-[#0D0D12] hover:bg-[#14141C] p-6 sm:p-8 flex items-center justify-between group transition-colors"
              >
                <div>
                  <span className="lp-mono text-[10px] text-zinc-500 block mb-1">
                    0{idx + 1}
                  </span>
                  <span className="text-xl sm:text-2xl font-light text-white group-hover:translate-x-1 transition-transform inline-block">
                    {sec.label}
                  </span>
                </div>
                <ArrowUpRight size={18} className="text-zinc-500 group-hover:text-white transition-colors" />
              </a>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <span className="lp-mono text-[11px] text-zinc-500">
              LOCAL QWEN 1.7B + KAHN DAG + AES-256 VAULT
            </span>
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="cgpt-cta-btn px-6 py-3 lp-mono text-xs tracking-[0.18em] text-white uppercase inline-flex items-center gap-2"
            >
              <span>•• LAUNCH STUDIO</span>
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
