import React from 'react';
import { Link } from 'react-router-dom';
import { FlowArrow, GithubLogo } from '@phosphor-icons/react';

const PRODUCT_LINKS = [
  { label: 'Simulation', href: '#preview' },
  { label: 'Architecture', href: '#architecture' },
  { label: 'Pipeline', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' }
];

export function LandingFooter() {
  return (
    <footer className="bg-[#000000] py-16 px-4 sm:px-6 border-t border-white/[0.06] text-white">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-md">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-black border border-white/20 text-[#CCFF00] flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(204,255,0,0.25)]">
                <FlowArrow size={18} weight="bold" aria-hidden="true" />
              </span>
              <span className="text-base font-bold text-white tracking-tight">
                FlowForge <span className="text-[#CCFF00] font-mono text-xs uppercase px-1.5 py-0.5 rounded bg-[#CCFF00]/10 border border-[#CCFF00]/30">Relay</span>
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-normal leading-relaxed">
              Autonomous DAG workflow orchestration and reasoning pipelines powered locally by Qwen through Ollama.
            </p>
          </div>

          {/* Status Beacon */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#0D0D10] border border-white/10 w-fit">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#CCFF00] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#CCFF00]" />
            </span>
            <span className="text-[11px] font-mono text-zinc-300">
              All systems operational :: local engine ready
            </span>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5">
            {PRODUCT_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-xs text-zinc-400 hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
            <Link
              to="/login"
              className="text-xs text-zinc-400 hover:text-white transition-colors"
            >
              Sign in
            </Link>
          </nav>
        </div>

        <div className="pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-zinc-500 font-mono">
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/privacy" className="hover:text-zinc-300 transition-colors">
              Privacy Policy
            </Link>
            <span>·</span>
            <Link to="/terms" className="hover:text-zinc-300 transition-colors">
              Terms of Service
            </Link>
            <span>·</span>
            <span>MIT License</span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="https://github.com/sambhavshah0425/Flow_Ai"
              target="_blank"
              rel="noreferrer"
              aria-label="FlowForge OS GitHub repository"
              className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
            >
              <GithubLogo size={16} />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
