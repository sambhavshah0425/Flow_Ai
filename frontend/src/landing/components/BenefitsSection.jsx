import React, { useState, useRef } from 'react';
import { Cpu, GitBranch, LockKey, TerminalWindow } from '@phosphor-icons/react';
import { RevealBlock } from './MotionPrimitives';

const FEATURES = [
  {
    icon: Cpu,
    tag: '100% LOCAL INFERENCE',
    title: 'Zero Cloud Token Billing',
    metric: '180s Local Ceiling',
    body: 'Run Qwen3 locally via Ollama with automated 30-minute keep-alive caching. Free from API rate limits, surprise invoices, and external telemetry.'
  },
  {
    icon: GitBranch,
    tag: 'TOPOLOGICAL SCHEDULING',
    title: 'Kahn DAG Cycle Protection',
    metric: 'Parallel Level Dispatch',
    body: 'Every workflow diagram is verified as a directed acyclic graph before executing. Independent sibling nodes execute concurrently via Promise.all.'
  },
  {
    icon: TerminalWindow,
    tag: 'SOCKET.IO PROTOCOL',
    title: 'Sub-Millisecond Execution Telemetry',
    metric: 'Live Room Streaming',
    body: 'Watch live node transitions (pending → running → completed) stream directly to your client terminal alongside exact hardware metrics and logs.'
  },
  {
    icon: LockKey,
    tag: 'ZERO-KNOWLEDGE SECURITY',
    title: 'AES-256-GCM Secrets Vault',
    metric: 'Runtime Memory Injection',
    body: 'API keys, database credentials, and SMTP passwords remain cryptographically encrypted at rest. Decrypted only in RAM during active workflow runs.'
  }
];

function Bento3DCard({ item }) {
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef(null);
  const Icon = item.icon;

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    setRotate({ x: -y * 7, y: x * 7 });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
  };

  return (
    <div style={{ perspective: '1000px' }} className="h-full">
      <article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: isHovered
            ? `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) translateZ(10px)`
            : 'rotateX(0deg) rotateY(0deg) translateZ(0px)',
          transformStyle: 'preserve-3d',
          transition: isHovered ? 'transform 0.1s ease-out' : 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="group relative h-full bg-[#0D0D10]/95 backdrop-blur-md border border-white/[0.08] hover:border-[#CCFF00]/40 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6 hover:shadow-[0_0_35px_-8px_rgba(204,255,0,0.22)] overflow-hidden"
      >
        {/* Ambient Lime Spotlight on Hover */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-[#CCFF00]/5 rounded-full blur-2xl group-hover:bg-[#CCFF00]/10 transition-colors pointer-events-none -z-0" />

        <div className="flex items-start justify-between gap-4 relative z-10">
          <div className="w-12 h-12 rounded-xl bg-black/80 border border-white/10 flex items-center justify-center text-[#CCFF00] shadow-inner group-hover:border-[#CCFF00]/40 group-hover:shadow-[0_0_15px_rgba(204,255,0,0.2)] transition-all">
            <Icon size={24} weight="regular" aria-hidden="true" />
          </div>
          <span className="text-[11px] font-mono text-[#CCFF00] bg-[#CCFF00]/10 border border-[#CCFF00]/25 px-3 py-1 rounded-full font-medium">
            {item.metric}
          </span>
        </div>

        <div className="space-y-2.5 relative z-10">
          <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
            {item.tag}
          </span>
          <h3 className="text-xl font-semibold text-white tracking-tight">{item.title}</h3>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-normal">{item.body}</p>
        </div>
      </article>
    </div>
  );
}

export function BenefitsSection() {
  return (
    <section
      id="architecture"
      aria-labelledby="architecture-heading"
      className="bg-[#050507]/90 relative py-24 px-4 sm:px-6 border-t border-white/[0.06] text-white"
    >
      <div className="max-w-6xl mx-auto space-y-16">
        <RevealBlock className="text-center max-w-2xl mx-auto space-y-4">
          <p className="text-xs font-mono uppercase tracking-widest text-[#CCFF00]">
            Deterministic System Architecture
          </p>
          <h2 id="architecture-heading" className="text-3xl sm:text-5xl font-semibold tracking-tight">
            Engineered for resilient, air-gapped automation
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 font-normal leading-relaxed">
            Every visual node on the canvas maps to a sandboxed execution handler with mathematical cycle detection, retry backoffs, and isolated secret resolution.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FEATURES.map((item, idx) => (
            <RevealBlock key={item.title} delay={idx * 0.08}>
              <Bento3DCard item={item} />
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
