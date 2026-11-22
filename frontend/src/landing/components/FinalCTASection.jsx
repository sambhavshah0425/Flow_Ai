import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Sparkle } from '@phosphor-icons/react';
import { RevealBlock } from './MotionPrimitives';

export function FinalCTASection() {
  return (
    <section
      id="final-cta"
      aria-labelledby="final-cta-heading"
      className="bg-[#000000] py-24 px-4 sm:px-6 relative overflow-hidden text-white"
    >
      {/* Background radial lime glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#CCFF00]/10 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <RevealBlock>
          <div className="bg-[#0D0D10]/90 border border-white/10 rounded-3xl p-8 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-2xl">
            <div className="space-y-4 max-w-2xl">
              <span className="text-xs font-mono uppercase tracking-widest text-[#CCFF00]">
                Instant Local Deployment
              </span>
              <h2 id="final-cta-heading" className="text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-tight">
                Deploy your first autonomous workflow in under 2 minutes
              </h2>
              <p className="text-sm sm:text-base text-zinc-400 font-normal leading-relaxed">
                Launch the studio locally under the MIT license. Connect Ollama for private Qwen execution, or test graphs right away in zero-setup In-Memory mode.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <span className="inline-flex items-center gap-2 text-xs text-zinc-300">
                  <CheckCircle size={15} weight="fill" className="text-[#CCFF00]" aria-hidden="true" />
                  <span>No credit card required</span>
                </span>
                <span className="inline-flex items-center gap-2 text-xs text-zinc-300">
                  <CheckCircle size={15} weight="fill" className="text-[#CCFF00]" aria-hidden="true" />
                  <span>Zero external AI keys</span>
                </span>
                <span className="inline-flex items-center gap-2 text-xs text-zinc-300">
                  <CheckCircle size={15} weight="fill" className="text-[#CCFF00]" aria-hidden="true" />
                  <span>MIT licensed codebase</span>
                </span>
              </div>
            </div>

            <div className="shrink-0">
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white text-black hover:bg-[#CCFF00] hover:shadow-[0_0_25px_rgba(204,255,0,0.35)] text-sm font-bold transition-all duration-200"
              >
                <span>Launch Studio</span>
                <ArrowRight size={16} weight="bold" />
              </Link>
            </div>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
