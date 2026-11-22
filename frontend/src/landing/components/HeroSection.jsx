import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Terminal, Sparkle } from '@phosphor-icons/react';
import { RevealBlock } from './MotionPrimitives';
import { RelayHeroVisual } from './RelayHeroVisual';

export function HeroSection() {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative pt-32 pb-16 sm:pb-24 px-4 sm:px-6 bg-[#000000] overflow-hidden text-white"
    >
      {/* Top Background subtle radial lime spotlight */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-[#CCFF00]/10 via-transparent to-transparent blur-[120px] pointer-events-none" 
      />

      <div className="max-w-6xl mx-auto flex flex-col items-center text-center">
        {/* Glow Announcement Pill */}
        <RevealBlock>
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#111114] border border-[#27272A] hover:border-[#CCFF00]/40 transition-colors cursor-pointer mb-8">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#CCFF00] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#CCFF00]" />
            </span>
            <span className="text-xs font-mono font-medium text-zinc-300">
              Relay v2.4 <span className="text-zinc-500">|</span> Local DAG Orchestrator
            </span>
            <ArrowRight size={13} className="text-[#CCFF00]" />
          </div>
        </RevealBlock>

        {/* Display Headline with Dual-Tone Gradient */}
        <RevealBlock delay={0.06}>
          <h1 
            id="hero-heading" 
            className="text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight max-w-4xl leading-[1.08] text-balance"
          >
            Build agentic flows that resolve disputes{' '}
            <span className="bg-gradient-to-r from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">
              without human overhead
            </span>
          </h1>
        </RevealBlock>

        {/* Subtitle */}
        <RevealBlock delay={0.12}>
          <p className="mt-6 text-base sm:text-lg text-zinc-400 max-w-2xl font-normal leading-relaxed text-pretty">
            Run autonomous multi-step pipelines powered by local Qwen LLMs and deterministic DAGs. Free forever from cloud token billing, with built-in AES-256-GCM secret vaults.
          </p>
        </RevealBlock>

        {/* Action Buttons */}
        <RevealBlock delay={0.18}>
          <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-[#CCFF00] hover:shadow-[0_0_25px_rgba(204,255,0,0.35)] transition-all duration-200"
            >
              <span>Launch Local Studio</span>
              <ArrowRight size={16} weight="bold" />
            </Link>
            <a
              href="#preview"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#121215] text-zinc-300 border border-white/10 hover:border-white/20 hover:text-white transition-colors font-medium"
            >
              <Terminal size={16} />
              <span>Watch Live Simulation</span>
            </a>
          </div>
        </RevealBlock>

        {/* 3D Glass Interactive Hero Visual */}
        <RevealBlock delay={0.24} className="w-full">
          <RelayHeroVisual />
        </RevealBlock>
      </div>
    </section>
  );
}
