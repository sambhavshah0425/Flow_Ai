import React from 'react';
import { Link } from 'react-router-dom';
import { CornerBracketBox, RevealBlock } from './MotionPrimitives';

export const FinalCTASection = () => {
  return (
    <section
      id="final-cta"
      className="relative z-20 bg-[#0D0D12]/92 backdrop-blur-sm py-20 sm:py-24 lg:pr-20 border-b border-white/[0.085] text-white overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-10">
        <RevealBlock>
          <div className="cgpt-rainbow-border p-[1px]">
            <CornerBracketBox active className="bg-[#0D0D12] p-8 sm:p-14 lg:p-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-8">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-white/50 mb-4">
                    <span className="w-1.5 h-1.5 bg-[#00F0FF]" />
                    Ready For Deployment // FlowForge OS
                  </div>

                  <h2 className="heading-3 text-3xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.035em] text-white leading-[1.04]">
                    Build Autonomous AI Workflows With Complete Local Control.
                  </h2>

                  <p className="mt-5 text-sm sm:text-base text-white/60 max-w-2xl font-light leading-relaxed">
                    Launch the visual Kahn DAG builder, ground answers in PDF Vector RAG, encrypt
                    credentials in AES-256 Vault, and run local Qwen 1.7B with zero cloud lock-in.
                  </p>
                </div>

                <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-4">
                  <Link
                    to="/login"
                    className="cgpt-cta-btn inline-flex items-center justify-center gap-3 px-7 py-4 text-xs font-mono uppercase tracking-[0.2em]"
                  >
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" />
                    </span>
                    LAUNCH STUDIO
                  </Link>

                  <a
                    href="https://github.com/sambhavshah0425/Flow_Ai"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-white/[0.14] text-xs font-mono uppercase tracking-[0.18em] text-white/75 hover:text-white hover:border-white/35 transition-colors"
                  >
                    VIEW SOURCE REPO ↗
                  </a>
                </div>
              </div>
            </CornerBracketBox>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
};
