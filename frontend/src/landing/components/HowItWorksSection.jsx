import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChatCircleDots, GitFork, Play } from '@phosphor-icons/react';
import { RevealBlock } from './MotionPrimitives';

const STEPS = [
  {
    step: '01',
    icon: ChatCircleDots,
    title: 'Prompt Copilot or Place Nodes',
    body: 'Ask the Qwen Copilot bot to compose complete pipelines, load an intelligent preset, or drag from 10 native node types on the canvas.'
  },
  {
    step: '02',
    icon: GitFork,
    title: 'Bind Variables & AES-256 Vault',
    body: 'Pass data between nodes with clean {{node_id.field}} template interpolation. Secrets resolve securely in RAM only during active executions.'
  },
  {
    step: '03',
    icon: Play,
    title: 'Verify Kahn DAG & Stream Live',
    body: 'Kahn topological sort detects cycles before execution. Watch level-by-level parallel execution and live WebSocket logs in real time.'
  }
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-heading"
      className="bg-[#050507] py-24 px-4 sm:px-6 border-t border-white/[0.06] text-white"
    >
      <div className="max-w-6xl mx-auto space-y-16">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-widest text-[#CCFF00]">Autonomous Pipeline</p>
            <h2 id="how-heading" className="text-3xl sm:text-5xl font-semibold tracking-tight">
              Three steps from prompt to live execution
            </h2>
          </div>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#121217] border border-white/10 hover:border-[#CCFF00]/40 text-white hover:text-[#CCFF00] text-xs font-semibold transition-all w-fit"
          >
            <span>Open Studio</span>
            <ArrowRight size={14} weight="bold" />
          </Link>
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <RevealBlock key={item.step} delay={idx * 0.08}>
                <article className="h-full bg-[#0D0D10] border border-white/[0.08] hover:border-[#CCFF00]/30 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-8 transition-colors">
                  <div className="flex items-center justify-between gap-4">
                    <div className="w-10 h-10 rounded-xl bg-black border border-white/10 text-[#CCFF00] flex items-center justify-center shrink-0">
                      <Icon size={20} weight="regular" aria-hidden="true" />
                    </div>
                    <span className="text-2xl font-mono font-bold text-zinc-600">{item.step}</span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-white tracking-tight">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-normal">{item.body}</p>
                  </div>
                </article>
              </RevealBlock>
            );
          })}
        </div>
      </div>
    </section>
  );
}
