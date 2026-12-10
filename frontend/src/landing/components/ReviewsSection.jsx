import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react';
import { CornerBracketBox } from './MotionPrimitives';

const TESTIMONIALS = [
  {
    index: '01',
    name: 'Aarav Mehta',
    role: 'LEAD AI ARCHITECT // FINTECH LABS',
    initials: 'AM',
    quote:
      'Running Qwen locally inside a deterministic Kahn DAG cut our cloud inference spend to zero while keeping audit trails verifiable.',
    detail:
      'Variable interpolation with {{retrieve_1.context}} and strict rag_grounded formatting means every contract brief cites real passages.'
  },
  {
    index: '02',
    name: 'Neha Kulkarni',
    role: 'DEVOPS & SRE LEAD // CLOUDMESH',
    initials: 'NK',
    quote:
      'FlowForge is a vital asset for internal incident automation, turning multi-step webhook triage into seconds.',
    detail:
      'It gives us real-time Socket.IO node telemetry, condition true/false branching, and encrypted Secrets Vault storage out of the box.'
  },
  {
    index: '03',
    name: 'Rohan Deshmukh',
    role: 'SECURITY AUDITOR // AIRGAP SYSTEMS',
    initials: 'RD',
    quote:
      'AES-256-GCM memory-only secret resolution and SSRF runtime guards let our compliance team ship AI pipelines safely on-premise.',
    detail:
      'Nothing leaves our local network—from PDF parsing and nomic-embed-text indexing to Qwen reasoning and SMTP alerts.'
  }
];

export function ReviewsSection() {
  const [activeIdx, setActiveIdx] = useState(0);

  const current = TESTIMONIALS[activeIdx];
  const next = TESTIMONIALS[(activeIdx + 1) % TESTIMONIALS.length];

  const prevSlide = () => setActiveIdx((p) => (p - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  const nextSlide = () => setActiveIdx((p) => (p + 1) % TESTIMONIALS.length);

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative min-h-[660px] lg:pr-20 flex flex-col justify-between border-b border-white/[0.085] overflow-hidden"
    >
      {/* Vertical Hairline Grid */}
      <div
        className="pointer-events-none absolute inset-0 lg:right-20 grid grid-cols-1 lg:grid-cols-[1.15fr_1.05fr_0.9fr] z-0"
        aria-hidden="true"
      >
        <div className="border-r border-white/[0.06] h-full hidden lg:block" />
        <div className="border-r border-white/[0.06] h-full hidden lg:block" />
        <div className="h-full" />
      </div>

      {/* Top Metadata Bar (TSTML 01 + Author Badge + Dimmed Next Peek) */}
      <div className="relative z-20 border-b border-white/[0.085] grid grid-cols-1 lg:grid-cols-[1.15fr_1.05fr_0.9fr] items-stretch bg-[#0D0D12]/65 backdrop-blur-sm">
        <div className="p-6 sm:px-10 py-6 border-b lg:border-b-0 lg:border-r border-white/[0.085] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="lp-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">TSTML</span>
            <CornerBracketBox active className="px-2.5 py-1 border border-white/15">
              <span className="lp-mono text-xs text-white">{current.index}</span>
            </CornerBracketBox>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-zinc-800 border border-white/20 flex items-center justify-center lp-mono text-xs text-white grayscale">
              {current.initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                <span className="text-xs font-medium text-white">{current.name}</span>
              </div>
              <span className="lp-mono text-[10px] tracking-[0.14em] text-zinc-500 uppercase block">
                {current.role}
              </span>
            </div>
          </div>
        </div>

        {/* Center Spacer over Robot */}
        <div className="hidden lg:block border-r border-white/[0.085]" />

        {/* Dimmed Next Reviewer Peek Header */}
        <div className="hidden lg:flex items-center justify-between px-8 py-6 opacity-35">
          <div className="flex items-center gap-2.5">
            <span className="lp-mono text-[10px] tracking-[0.2em] text-zinc-400">TSTML</span>
            <span className="lp-mono text-xs text-zinc-400 border border-white/15 px-2 py-0.5">{next.index}</span>
          </div>
          <span className="text-xs text-zinc-400">{next.name}</span>
        </div>
      </div>

      {/* Main Split Body: Left Quote | Center Robot (" ") | Right Dimmed Peek */}
      <div className="relative z-20 flex-1 grid grid-cols-1 lg:grid-cols-[1.15fr_1.05fr_0.9fr] items-center">
        {/* Left Active Quote Column */}
        <div className="p-6 sm:p-10 space-y-8 bg-[#0D0D12]/55 lg:bg-transparent">
          <h2 id="reviews-heading" className="sr-only">Developer Reviews</h2>
          <blockquote className="text-2xl sm:text-3xl font-light text-white leading-snug tracking-tight">
            &ldquo;{current.quote}&rdquo;
          </blockquote>

          <div className="pl-4 border-l border-white/25 space-y-4">
            <p className="text-xs sm:text-sm font-light text-zinc-400 leading-relaxed">
              {current.detail}
            </p>
            <Link
              to="/login"
              className="inline-block text-xs text-white underline underline-offset-4 hover:text-sky-300 transition-colors"
            >
              Try for yourself (Launch Studio)
            </Link>
          </div>
        </div>

        {/* Center Open Stage for 3D Robot with " " Quote Icon Face */}
        <div className="min-h-[260px] sm:min-h-[340px] pointer-events-none" aria-hidden="true" />

        {/* Right Dimmed Next Card Peek */}
        <div className="hidden lg:block p-8 opacity-25 select-none pointer-events-none">
          <blockquote className="text-xl font-light text-zinc-300 leading-snug">
            &ldquo;{next.quote}&rdquo;
          </blockquote>
        </div>
      </div>

      {/* Bottom Carousel Arrows Bar */}
      <div className="relative z-20 border-t border-white/[0.085] grid grid-cols-1 lg:grid-cols-[1.15fr_1.05fr_0.9fr] bg-[#0D0D12]/65 backdrop-blur-sm">
        <div className="px-6 sm:px-10 py-5 border-r border-white/[0.085] flex items-center justify-between">
          <CornerBracketBox className="inline-flex items-center border border-white/15">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous review"
              className="p-3 text-zinc-400 hover:text-white hover:bg-white/[0.04] border-r border-white/15 transition-colors"
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next review"
              className="p-3 text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-colors"
            >
              <ArrowRight size={16} />
            </button>
          </CornerBracketBox>

          <span className="lp-mono text-[11px] tracking-[0.18em] text-zinc-500">
            {current.index} / 0{TESTIMONIALS.length}
          </span>
        </div>
        <div className="hidden lg:block border-r border-white/[0.085]" />
        <div className="hidden lg:block" />
      </div>
    </section>
  );
}
