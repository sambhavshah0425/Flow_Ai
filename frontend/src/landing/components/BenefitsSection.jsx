import React from 'react';
import { Cpu, GitBranch, LockKey, TerminalWindow } from '@phosphor-icons/react';
import { CornerBracketBox, RevealBlock } from './MotionPrimitives';

const FEATURES = [
  {
    icon: Cpu,
    tag: '100% LOCAL INFERENCE',
    title: 'Zero Cloud Token Billing',
    metric: '4.5s Local Qwen',
    body: 'Run qwen3:1.7b and flowforge-copilot locally via Ollama with aligned 2048 KV caching. Zero API rate limits, zero cloud bills.'
  },
  {
    icon: GitBranch,
    tag: 'TOPOLOGICAL SCHEDULING',
    title: 'Kahn DAG Cycle Protection',
    metric: 'Parallel Dispatch',
    body: 'Every workflow diagram is verified as a directed acyclic graph before execution. Independent sibling branches execute concurrently.'
  },
  {
    icon: TerminalWindow,
    tag: 'SOCKET.IO PROTOCOL',
    title: 'Sub-Millisecond Execution Telemetry',
    metric: 'Plain-English Cards',
    body: 'Watch live node transitions stream to the Execution Console with clean, readable output cards for every single node type.'
  },
  {
    icon: LockKey,
    tag: 'ZERO-KNOWLEDGE SECURITY',
    title: 'AES-256-GCM Secrets Vault',
    metric: 'RAM-Only Injection',
    body: 'API keys and SMTP credentials remain encrypted at rest in MongoDB and decrypt solely in server memory while runs execute.'
  }
];

export function BenefitsSection() {
  return (
    <section
      id="architecture"
      aria-labelledby="architecture-heading"
      className="relative z-20 bg-[#0D0D12]/92 backdrop-blur-sm py-20 sm:py-24 lg:pr-20 border-b border-white/[0.085] text-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-10 space-y-12">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="lp-mono text-[10px] tracking-[0.22em] uppercase text-zinc-400">
              DETERMINISTIC ARCHITECTURE
            </p>
            <h2 id="architecture-heading" className="text-3xl sm:text-5xl font-light tracking-tight">
              Engineered for air-gapped automation
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-light text-zinc-400 max-w-md leading-relaxed">
            Every visual node on the React Flow canvas maps to a modular Express handler with strict validation, exponential backoff, and secret isolation.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-2 border border-white/[0.085] divide-y md:divide-y-0 md:gap-px bg-white/[0.085]">
          {FEATURES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <RevealBlock key={item.title} delay={idx * 0.06} className="bg-[#0D0D12] hover:bg-[#12121A] transition-colors">
                <CornerBracketBox className="h-full p-6 sm:p-8 flex flex-col justify-between gap-8">
                  <div className="flex items-start justify-between gap-4">
                    <div className="w-10 h-10 border border-white/15 bg-[#08080C] flex items-center justify-center text-white">
                      <Icon size={20} weight="regular" aria-hidden="true" />
                    </div>
                    <span className="lp-mono text-[10px] tracking-[0.14em] uppercase px-2.5 py-1 border border-white/15 text-zinc-300">
                      {item.metric}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <span className="lp-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 block">
                      {item.tag}
                    </span>
                    <h3 className="text-xl font-normal text-white tracking-tight">{item.title}</h3>
                    <p className="text-xs sm:text-sm font-light text-zinc-400 leading-relaxed">{item.body}</p>
                  </div>
                </CornerBracketBox>
              </RevealBlock>
            );
          })}
        </div>
      </div>
    </section>
  );
}
