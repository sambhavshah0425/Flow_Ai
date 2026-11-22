import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FlowArrow, Sparkle } from '@phosphor-icons/react';

const NAV_ITEMS = [
  { id: 'preview', label: 'Simulation' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'how-it-works', label: 'Pipeline' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'faq', label: 'FAQ' }
];

export function LandingNavbar() {
  const [activeId, setActiveId] = useState('preview');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.4] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="fixed top-4 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto w-full md:w-fit bg-[#0A0A0C]/85 backdrop-blur-xl border border-white/10 rounded-2xl p-2 flex items-center justify-between gap-4 shadow-2xl"
      >
        <a
          href="#top"
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-white hover:text-[#CCFF00] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#CCFF00]"
        >
          <span className="w-8 h-8 rounded-lg bg-black border border-white/20 text-[#CCFF00] flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(204,255,0,0.25)]">
            <FlowArrow size={18} weight="bold" aria-hidden="true" />
          </span>
          <div className="flex flex-col text-left">
            <span className="text-xs font-bold tracking-tight text-white flex items-center gap-1.5">
              FlowForge <span className="text-[#CCFF00] font-mono text-[10px] uppercase px-1 rounded bg-[#CCFF00]/10 border border-[#CCFF00]/30">Relay</span>
            </span>
          </div>
        </a>

        <ul className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`block px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-white/10 text-white font-semibold'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="hidden md:inline-flex items-center gap-2 py-1.5 px-3.5 rounded-xl bg-white text-black hover:bg-[#CCFF00] hover:shadow-[0_0_20px_rgba(204,255,0,0.3)] text-xs font-semibold transition-all duration-200"
          >
            <span>Launch Studio</span>
            <ArrowRight size={13} weight="bold" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden w-9 h-9 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center text-white"
          >
            <span className="relative w-4 h-3 flex flex-col justify-between" aria-hidden="true">
              <span
                className={`block h-0.5 w-4 bg-white rounded-full transition-transform duration-300 origin-center ${
                  menuOpen ? 'translate-y-[5px] rotate-45' : ''
                }`}
              />
              <span
                className={`block h-0.5 w-4 bg-white rounded-full transition-opacity duration-200 ${
                  menuOpen ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <span
                className={`block h-0.5 w-4 bg-white rounded-full transition-transform duration-300 origin-center ${
                  menuOpen ? '-translate-y-[5px] -rotate-45' : ''
                }`}
              />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden fixed inset-x-4 top-20 bg-[#0E0E12] border border-white/15 rounded-2xl p-5 shadow-2xl space-y-4 pointer-events-auto">
          <ul className="space-y-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => setMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm text-zinc-300 hover:text-white hover:bg-white/5"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <Link
            to="/login"
            onClick={() => setMenuOpen(false)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#CCFF00] text-black font-semibold text-xs"
          >
            <span>Launch Studio</span>
            <ArrowRight size={14} weight="bold" />
          </Link>
        </div>
      )}
    </header>
  );
}
