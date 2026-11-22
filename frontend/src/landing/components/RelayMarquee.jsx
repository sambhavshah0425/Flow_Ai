import React from 'react';
import { Cpu, Terminal, ShieldCheck, Database, GitBranch, Cloud } from '@phosphor-icons/react';

const INTEGRATIONS = [
  { name: 'Ollama Qwen', tag: 'Local LLM' },
  { name: 'Stripe API', tag: 'Disputes & Refunds' },
  { name: 'PostgreSQL', tag: 'Data Lake' },
  { name: 'MongoDB', tag: 'Execution Store' },
  { name: 'Docker', tag: 'Local Sandbox' },
  { name: 'Socket.IO', tag: 'Realtime Telemetry' },
  { name: 'Linear', tag: 'Issue Tracker' },
  { name: 'GitHub', tag: 'Webhook Trigger' },
  { name: 'AES-256 Vault', tag: 'Zero-Knowledge Secrets' }
];

export function RelayMarquee() {
  return (
    <div className="w-full py-10 border-y border-white/[0.06] bg-[#050507] overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 mb-4 text-center">
        <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-500">
          Native integrations across the autonomous execution stack
        </p>
      </div>

      <div className="relative flex overflow-x-hidden">
        <div className="flex shrink-0 items-center justify-around gap-6 py-2 animate-marquee">
          {INTEGRATIONS.concat(INTEGRATIONS).map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#0D0D10] border border-white/[0.08] hover:border-[#CCFF00]/40 transition-colors whitespace-nowrap shadow-sm"
            >
              <div className="w-2 h-2 rounded-full bg-[#CCFF00]" />
              <span className="text-xs font-semibold text-white tracking-tight">{item.name}</span>
              <span className="text-[10px] font-mono text-zinc-500 px-1.5 py-0.5 rounded bg-white/[0.04]">
                {item.tag}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
