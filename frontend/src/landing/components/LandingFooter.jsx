import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, GithubLogo, ArrowUpRight } from '@phosphor-icons/react';

export const LandingFooter = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-20 bg-[#0D0D12] py-16 lg:pr-20 text-white border-t border-white/[0.085]">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/[0.085]">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-lg cgpt-rainbow-border p-[1.5px]">
                <div className="w-full h-full rounded-[6px] bg-[#0D0D12] flex items-center justify-center">
                  <Eye size={18} weight="bold" className="text-white" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-semibold tracking-tight text-white text-sm leading-none">
                  FlowForge OS
                </span>
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/45 mt-1">
                  Local Qwen Studio
                </span>
              </div>
            </Link>

            <p className="mt-5 text-sm text-white/50 max-w-sm font-light leading-relaxed">
              Deterministic visual automation powered by Kahn DAG execution, local Qwen 1.7B
              inference, PDF Vector RAG, and an AES-256 encrypted secrets vault.
            </p>
          </div>

          <div className="md:col-span-2">
            <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-white/40 mb-4">
              Sections
            </div>
            <ul className="space-y-2.5 text-sm text-white/65">
              <li>
                <a href="#product" className="hover:text-white transition-colors">
                  Modules
                </a>
              </li>
              <li>
                <a href="#preview" className="hover:text-white transition-colors">
                  Studio Preview
                </a>
              </li>
              <li>
                <a href="#architecture" className="hover:text-white transition-colors">
                  Architecture
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-white transition-colors">
                  Editions
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-white/40 mb-4">
              Platform
            </div>
            <ul className="space-y-2.5 text-sm text-white/65">
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Launch Studio
                </Link>
              </li>
              <li>
                <a href="#nodes" className="hover:text-white transition-colors">
                  Native Nodes
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  Architecture FAQ
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/sambhavshah0425/Flow_Ai"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                >
                  <GithubLogo size={14} />
                  GitHub
                  <ArrowUpRight size={12} />
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-white/40 mb-4">
              Runtime Status
            </div>
            <div className="border border-white/[0.085] bg-white/[0.02] p-4">
              <div className="flex items-center gap-2.5 text-xs font-mono text-white/80">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                ALL NODES OPERATIONAL
              </div>
              <div className="mt-2 text-[11px] font-mono text-white/45">
                Ollama + Kahn DAG + Vault Ready
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono text-white/40">
          <span>© {year} FlowForge OS. Local-First AI Automation.</span>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
