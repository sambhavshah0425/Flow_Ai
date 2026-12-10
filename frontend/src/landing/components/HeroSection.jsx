import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Quotes } from '@phosphor-icons/react';
import { CornerBracketBox } from './MotionPrimitives';

const PROMPT_QUEUE = [
  'SUMMARIZE A PDF CONTRACT AND EMAIL THE SUMMARY.',
  'FETCH REST API JSON AND BRANCH ON HTTP 200.',
  'INDEX DOCUMENTS WITH LOCAL QWEN EMBEDDINGS.',
  'EXTRACT INVOICE FIELDS INTO STRICT JSON OUTPUT.'
];

const CAPABILITIES = [
  { label: 'DAG ORCHESTRATION', dimmed: false },
  { label: 'LOCAL QWEN 1.7B', dimmed: false },
  { label: 'PDF VECTOR RAG', dimmed: false },
  { label: 'AND MUCH MORE', dimmed: true }
];

export function HeroSection() {
  const [promptIdx, setPromptIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPromptIdx((prev) => (prev + 1) % PROMPT_QUEUE.length);
    }, 3400);
    return () => clearInterval(timer);
  }, []);

  const activePrompt = PROMPT_QUEUE[promptIdx];
  const nextPrompt = PROMPT_QUEUE[(promptIdx + 1) % PROMPT_QUEUE.length];

  return (
    <section
      id="intro"
      aria-labelledby="hero-heading"
      className="relative min-h-screen pt-[88px] lg:pr-20 flex flex-col justify-between border-b border-white/[0.085] overflow-hidden select-none"
    >
      {/* Architectural Vertical Hairline Grid Overlay */}
      <div
        className="pointer-events-none absolute inset-0 lg:right-20 grid grid-cols-1 md:grid-cols-4 z-0"
        aria-hidden="true"
      >
        <div className="border-r border-white/[0.06] h-full hidden md:block" />
        <div className="border-r border-white/[0.06] h-full hidden md:block" />
        <div className="border-r border-white/[0.06] h-full hidden md:block" />
        <div className="h-full" />
      </div>

      {/* Middle Interactive Prompt Marquee + Robot Stage + Right Capabilities */}
      <div className="relative z-20 flex-1 grid grid-cols-1 lg:grid-cols-[1fr_1.35fr_1fr] items-center px-4 sm:px-8 lg:px-10 py-4 gap-6">
        {/* Mid-Left Rotating Prompt Marquee */}
        <div className="space-y-4 max-w-sm">
          <div className="flex items-start gap-3">
            <CornerBracketBox active className="w-8 h-8 flex items-center justify-center bg-[#0D0D12]/80 border border-white/15 shrink-0">
              <Quotes size={14} weight="fill" className="text-white" />
            </CornerBracketBox>
            <div className="flex items-center gap-3 pt-1.5 w-full">
              <span className="h-px w-6 bg-white/25 shrink-0 hidden sm:block" />
              <p className="lp-mono text-[11px] leading-relaxed tracking-[0.08em] text-zinc-100 uppercase transition-opacity duration-500">
                {activePrompt}
              </p>
            </div>
          </div>

          <div className="pl-11 flex items-center gap-3">
            <span className="h-px w-4 bg-white/10 shrink-0 hidden sm:block" />
            <p className="lp-mono text-[10px] leading-relaxed tracking-[0.08em] text-zinc-600 uppercase">
              {nextPrompt}
            </p>
          </div>
        </div>

        {/* Center Open Window for the 3D Robot Standing on Pedestal */}
        <div className="min-h-[250px] sm:min-h-[310px] lg:min-h-[360px] pointer-events-none" aria-hidden="true" />

        {/* Mid-Right Capabilities with Leader Lines */}
        <div className="hidden lg:flex flex-col items-end justify-center space-y-5 pr-2">
          {CAPABILITIES.map((cap) => (
            <div key={cap.label} className="flex items-center gap-3">
              <span className={`w-1 h-1 rounded-full ${cap.dimmed ? 'bg-zinc-700' : 'bg-white/60'}`} />
              <span className="h-px w-14 bg-white/15" />
              <span
                className={`lp-mono text-[11px] tracking-[0.16em] uppercase ${
                  cap.dimmed ? 'text-zinc-600' : 'text-zinc-200'
                }`}
              >
                {cap.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Hero Footer Band: Chamfered Rainbow Title + Subcopy + Scroll Cue */}
      <div className="relative z-20 border-t border-white/[0.085] bg-[#0D0D12]/60 backdrop-blur-[2px] grid grid-cols-1 lg:grid-cols-[1.35fr_1fr_auto] items-stretch">
        {/* Bottom-Left: Chamfered Rainbow-Bordered Headline */}
        <div className="p-5 sm:p-7 lg:px-10 border-b lg:border-b-0 lg:border-r border-white/[0.085] flex flex-col justify-center">
          <p className="lp-mono text-[10px] sm:text-[11px] tracking-[0.24em] text-zinc-300 uppercase mb-2.5">
            UNLEASH THE POWER OF
          </p>
          <h1
            id="hero-heading"
            className="text-3xl sm:text-4xl xl:text-5xl font-light tracking-tight text-white leading-[1.08]"
          >
            <span className="cgpt-chamfer-box mb-1.5">
              <span className="cgpt-chamfer-box-inner">Agentic</span>
            </span>
            <br />
            <span className="cgpt-chamfer-box">
              <span className="cgpt-chamfer-box-inner">Workflow AI</span>
            </span>
          </h1>
        </div>

        {/* Bottom-Center: Subcopy + Quick Launch */}
        <div className="p-5 sm:p-7 lg:px-10 flex flex-col justify-between gap-4 h-full border-b lg:border-b-0 lg:border-r border-white/[0.085]">
          <p className="text-sm sm:text-base font-light text-zinc-300 leading-relaxed max-w-sm">
            Your private local orchestrator for Qwen AI, PDF RAG, REST APIs, and deterministic DAG workflows.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/login"
              className="cgpt-cta-btn px-5 py-2.5 lp-mono text-[11px] tracking-[0.16em] uppercase text-white inline-flex items-center gap-2"
            >
              <span className="text-amber-300">••</span>
              <span>OPEN LOCAL STUDIO</span>
            </Link>
            <a
              href="#preview"
              className="lp-mono text-[11px] tracking-[0.14em] uppercase text-zinc-400 hover:text-white underline underline-offset-4 transition-colors"
            >
              TRY LIVE SIMULATION
            </a>
          </div>
        </div>

        {/* Bottom-Right: Bracketed Scroll Cue Cell */}
        <a
          href="#product"
          aria-label="Scroll to Product showcase"
          className="p-6 sm:p-10 flex lg:flex-col items-center justify-between lg:justify-center gap-3 hover:bg-white/[0.03] transition-colors h-full"
        >
          <CornerBracketBox className="px-3 py-1.5">
            <span className="lp-mono text-[10px] tracking-[0.22em] text-zinc-400 uppercase block">
              SCROLL
            </span>
          </CornerBracketBox>
          <ArrowDown size={22} weight="thin" className="text-zinc-300 animate-bounce" />
        </a>
      </div>
    </section>
  );
}
