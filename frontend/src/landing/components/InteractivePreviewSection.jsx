import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  CheckCircle,
  Cpu,
  CreditCard,
  ShieldCheck,
  FilePdf,
  Database,
  MagnifyingGlass,
  Terminal,
  Lightning
} from '@phosphor-icons/react';
import { CornerBracketBox, RevealBlock } from './MotionPrimitives';

const PRESETS = [
  {
    id: 'refund',
    name: 'Dispute Auto-Refund',
    tag: 'FINTECH AUTOMATION',
    desc: 'Captures incoming chargeback webhooks, evaluates store policy, uses local Qwen to judge claim validity, and dispatches an automated refund.',
    nodes: [
      { id: 'n1', label: 'Stripe Webhook', type: 'Trigger', meta: 'Dispute $149.00 USD', icon: CreditCard },
      { id: 'n2', label: 'Policy Check', type: 'Condition', meta: 'Order < 30 days old', icon: ShieldCheck },
      { id: 'n3', label: 'Qwen Local AI', type: 'Reasoning', meta: 'Fraud score 0.02 -> APPROVE', icon: Cpu, isAI: true },
      { id: 'n4', label: 'Stripe Refund', type: 'Action', meta: 'Refund ref #rf_994 issued', icon: CheckCircle }
    ],
    logs: [
      '[00:00:00] Inbound webhook parsed: Stripe dispute charge_88412 ($149.00 USD)',
      '[00:00:24] Kahn DAG level 1: Evaluating policy condition (age < 30d: TRUE)',
      '[00:00:72] Kahn DAG level 2: Dispatching local Qwen 3.0 (prompt: dispute evaluation)',
      '[00:00:84] Qwen decision: "No fraud history; eligible for instant satisfaction refund"',
      '[00:00:98] Kahn DAG level 3: POST to Stripe /v1/refunds succeeded (status 200)',
      '[00:01:12] Workflow completed successfully in 1.12s. Tokens billed: $0.00'
    ]
  },
  {
    id: 'rag',
    name: 'Document Vector RAG',
    tag: 'KNOWLEDGE INTELLIGENCE',
    desc: 'Ingests uploaded PDF documents, splits and indexes semantic chunks, and queries Qwen with strict factual grounding.',
    nodes: [
      { id: 'n1', label: 'PDF Document', type: 'Reader', meta: 'contract_q3.pdf (14 pages)', icon: FilePdf },
      { id: 'n2', label: 'Embed & Index', type: 'Vector Store', meta: '48 chunks indexed', icon: Database },
      { id: 'n3', label: 'Semantic Retrieve', type: 'Search', meta: 'topK: 4 cosine matches', icon: MagnifyingGlass },
      { id: 'n4', label: 'Grounded Answer', type: 'Qwen Local AI', meta: 'Strict context grounding', icon: Cpu, isAI: true }
    ],
    logs: [
      '[00:00:00] Parsing PDF buffer: contract_q3.pdf (14 pages, 28,400 chars)',
      '[00:00:45] Chunking text: 48 passages generated (chunkSize: 900, overlap: 150)',
      '[00:00:89] Cosine similarity search against query: "termination penalty clause"',
      '[00:01:05] Retrieved 4 relevant passages (confidence 0.94)',
      '[00:01:42] Qwen synthesis complete: "30-day notice required with zero penalty fee"',
      '[00:01:54] RAG query completed. All vectors remained local.'
    ]
  },
  {
    id: 'incident',
    name: 'Incident Auto-Remediation',
    tag: 'DEVOPS & SRE',
    desc: 'Pings external endpoints, detects outages, diagnoses the stack trace with Qwen, and dispatches automated alerts.',
    nodes: [
      { id: 'n1', label: 'Endpoint Monitor', type: 'API Health', meta: 'GET https://api.site/ping', icon: Lightning },
      { id: 'n2', label: 'HTTP 200?', type: 'Condition', meta: 'Check response status', icon: ShieldCheck },
      { id: 'n3', label: 'Qwen Diagnostic', type: 'Reasoning', meta: 'Analyze stack trace', icon: Cpu, isAI: true },
      { id: 'n4', label: 'Alert Dispatch', type: 'Action', meta: 'Send on-call notification', icon: CheckCircle }
    ],
    logs: [
      '[00:00:00] Health check probe sent to https://api.site/ping',
      '[00:00:32] Response received: HTTP 500 Internal Server Error',
      '[00:00:48] Condition check: status != 200 (TRUE branch engaged)',
      '[00:00:90] Qwen analyzing server error payload: "Postgres connection pool exhausted"',
      '[00:01:10] Alert payload constructed with severity diagnostics',
      '[00:01:30] Webhook & email alert dispatched. ACK received.'
    ]
  }
];

export function InteractivePreviewSection() {
  const [activePreset, setActivePreset] = useState(PRESETS[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(3);
  const [logIndex, setLogIndex] = useState(PRESETS[0].logs.length);
  const timerRef = useRef(null);

  useEffect(() => () => clearInterval(timerRef.current), []);

  const runSimulation = () => {
    if (isRunning) return;
    clearInterval(timerRef.current);
    setIsRunning(true);
    setActiveStep(0);
    setLogIndex(1);

    timerRef.current = setInterval(() => {
      setActiveStep((prev) => {
        if (prev >= activePreset.nodes.length - 1) {
          clearInterval(timerRef.current);
          setIsRunning(false);
          return activePreset.nodes.length - 1;
        }
        return prev + 1;
      });
      setLogIndex((prev) => Math.min(prev + 1, activePreset.logs.length));
    }, 650);
  };

  const handleSelectPreset = (preset) => {
    clearInterval(timerRef.current);
    setActivePreset(preset);
    setActiveStep(preset.nodes.length - 1);
    setLogIndex(preset.logs.length);
    setIsRunning(false);
  };

  return (
    <section
      id="preview"
      aria-labelledby="preview-heading"
      className="relative z-20 bg-[#0D0D12]/90 backdrop-blur-sm py-20 sm:py-24 lg:pr-20 border-b border-white/[0.085] text-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-10 space-y-12">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="lp-mono text-[10px] tracking-[0.22em] uppercase text-zinc-400">
              INTERACTIVE EXECUTION STUDIO
            </p>
            <h2 id="preview-heading" className="text-3xl sm:text-5xl font-light tracking-tight">
              Test live workflow DAGs in real time
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-light text-zinc-400 max-w-md leading-relaxed">
            Select a preset and trigger a simulated run to watch level-by-level topological dispatch and telemetry logs.
          </p>
        </RevealBlock>

        {/* Preset Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 border border-white/[0.085] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.085]">
          {PRESETS.map((preset) => {
            const isSelected = activePreset.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`relative text-left p-4 transition-colors ${
                  isSelected ? 'bg-white/[0.05]' : 'bg-[#0D0D12] hover:bg-white/[0.02]'
                }`}
              >
                {isSelected && (
                  <CornerBracketBox active className="absolute inset-0 pointer-events-none border border-white/60" />
                )}
                <span className="lp-mono text-[10px] tracking-[0.14em] text-zinc-500 block mb-1">
                  {preset.tag}
                </span>
                <span className={`text-sm font-medium ${isSelected ? 'text-white' : 'text-zinc-400'}`}>
                  {preset.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Studio Shell Card */}
        <CornerBracketBox active className="bg-[#0B0B10]/95 border border-white/15 p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.085]">
            <div>
              <h3 className="text-lg font-normal text-white tracking-tight">{activePreset.name}</h3>
              <p className="text-xs font-light text-zinc-400 mt-1 max-w-xl">{activePreset.desc}</p>
            </div>

            <button
              type="button"
              onClick={runSimulation}
              disabled={isRunning}
              className="cgpt-cta-btn px-5 py-2.5 lp-mono text-[11px] tracking-[0.16em] uppercase text-white inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Play size={13} weight="fill" />
              <span>{isRunning ? 'EXECUTING DAG...' : 'RUN SIMULATION'}</span>
            </button>
          </div>

          {/* Visual Node Diagram */}
          <div className="relative py-2">
            <div className="hidden md:block absolute top-[46px] left-[10%] right-[10%] h-px bg-white/10 -z-0">
              <div
                className="h-full bg-gradient-to-r from-indigo-400 via-sky-400 to-pink-400 transition-all duration-500"
                style={{ width: `${(activeStep / (activePreset.nodes.length - 1)) * 100}%` }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative z-10">
              {activePreset.nodes.map((node, idx) => {
                const Icon = node.icon;
                const isCurrent = activeStep === idx && isRunning;
                const isDone = activeStep >= idx;

                return (
                  <div
                    key={node.id}
                    className={`${
                      node.isAI && isDone ? 'cgpt-rainbow-border' : 'border border-white/10'
                    } transition-all duration-300`}
                  >
                    <div
                      className={`h-full p-4 flex flex-col justify-between gap-4 ${
                        isDone ? 'bg-[#121219]' : 'bg-[#0D0D12] opacity-55'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-8 h-8 border border-white/15 bg-[#0D0D12] flex items-center justify-center text-white">
                          <Icon size={16} weight="regular" />
                        </div>
                        <span
                          className={`lp-mono text-[9px] tracking-[0.14em] px-2 py-0.5 border ${
                            isCurrent
                              ? 'border-amber-400/50 text-amber-300 animate-pulse'
                              : isDone
                                ? 'border-emerald-400/40 text-emerald-300'
                                : 'border-white/10 text-zinc-500'
                          }`}
                        >
                          {isCurrent ? 'RUNNING' : isDone ? 'DONE' : 'PENDING'}
                        </span>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-white">{node.label}</p>
                        <p className="lp-mono text-[10px] text-zinc-400 mt-1">{node.meta}</p>
                      </div>

                      <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between lp-mono text-[10px] text-zinc-500">
                        <span>LEVEL 0{idx}</span>
                        <span className={isDone ? 'text-white' : 'text-zinc-600'}>
                          {isDone ? 'passed' : 'idle'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Terminal Logs View */}
          <div className="bg-[#08080C] border border-white/[0.085] p-4 lp-mono text-xs">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-white/[0.06] text-zinc-500 text-[10px] tracking-[0.14em] uppercase">
              <div className="flex items-center gap-2">
                <Terminal size={13} className="text-sky-400" />
                <span>Realtime Kahn Execution Output</span>
              </div>
              <span>
                {activeStep + 1}/{activePreset.nodes.length} nodes scheduled
              </span>
            </div>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-2">
              {activePreset.logs.slice(0, logIndex).map((log, i) => (
                <p key={i} className="text-zinc-400 text-[11px] leading-relaxed">
                  <span className="text-zinc-600 mr-2">&gt;</span>
                  <span className={log.includes('Qwen') ? 'text-white' : log.includes('completed') || log.includes('succeeded') ? 'text-emerald-300' : ''}>
                    {log}
                  </span>
                </p>
              ))}
            </div>
          </div>
        </CornerBracketBox>
      </div>
    </section>
  );
}
