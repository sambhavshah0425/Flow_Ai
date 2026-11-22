import React, { useState, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Play,
  ArrowCounterClockwise,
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
import { RevealBlock } from './MotionPrimitives';

const PRESETS = [
  {
    id: 'refund',
    name: 'Dispute Auto-Refund',
    tag: 'Fintech Automation',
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
    tag: 'Knowledge Intelligence',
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
    tag: 'DevOps & SRE',
    desc: 'Pings external endpoints, detects outages, diagnoses the stack trace with Qwen, and dispatches automated Slack notifications.',
    nodes: [
      { id: 'n1', label: 'Endpoint Monitor', type: 'API Health', meta: 'GET https://api.site/ping', icon: Lightning },
      { id: 'n2', label: 'HTTP 200?', type: 'Condition', meta: 'Check response status', icon: ShieldCheck },
      { id: 'n3', label: 'Qwen Diagnostic', type: 'Reasoning', meta: 'Analyze stack trace', icon: Cpu, isAI: true },
      { id: 'n4', label: 'Slack Alert', type: 'Action', meta: 'Send on-call emergency notification', icon: CheckCircle }
    ],
    logs: [
      '[00:00:00] Health check probe sent to https://api.site/ping',
      '[00:00:32] Response received: HTTP 500 Internal Server Error',
      '[00:00:48] Condition check: status != 200 (TRUE branch engaged)',
      '[00:00:90] Qwen analyzing server error payload: "Postgres connection pool exhausted"',
      '[00:01:10] Slack payload constructed with high-urgency severity tag',
      '[00:01:30] Webhook dispatched to #oncall-alerts. Alert ACK received.'
    ]
  }
];

export function InteractivePreviewSection() {
  const [activePreset, setActivePreset] = useState(PRESETS[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(3); // All complete initially
  const [logIndex, setLogIndex] = useState(PRESETS[0].logs.length);

  const cardRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start']
  });

  const rotateX = useTransform(scrollYProgress, [0, 0.4, 0.8, 1], [10, 0, -4, -10]);
  const scale = useTransform(scrollYProgress, [0, 0.4, 0.8, 1], [0.95, 1, 0.99, 0.94]);

  const runSimulation = () => {
    if (isRunning) return;
    setIsRunning(true);
    setActiveStep(0);
    setLogIndex(1);

    const stepInterval = setInterval(() => {
      setActiveStep((prev) => {
        if (prev >= activePreset.nodes.length - 1) {
          clearInterval(stepInterval);
          setIsRunning(false);
          return activePreset.nodes.length - 1;
        }
        return prev + 1;
      });
      setLogIndex((prev) => Math.min(prev + 1, activePreset.logs.length));
    }, 700);
  };

  const handleSelectPreset = (preset) => {
    setActivePreset(preset);
    setActiveStep(preset.nodes.length - 1);
    setLogIndex(preset.logs.length);
    setIsRunning(false);
  };

  return (
    <section
      id="preview"
      aria-labelledby="preview-heading"
      className="bg-[#000000]/90 relative py-24 px-4 sm:px-6 text-white border-t border-white/[0.06]"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        <RevealBlock className="text-center max-w-2xl mx-auto space-y-4">
          <p className="text-xs font-mono uppercase tracking-widest text-[#CCFF00]">
            Interactive Execution Studio
          </p>
          <h2 id="preview-heading" className="text-3xl sm:text-5xl font-semibold tracking-tight">
            Test live workflow DAGs in real time
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 font-normal leading-relaxed">
            Select an autonomous preset below and trigger a simulated run to watch level-by-level dependency resolution and sub-millisecond execution logs.
          </p>
        </RevealBlock>

        {/* Preset Tabs */}
        <RevealBlock delay={0.06} className="flex flex-wrap items-center justify-center gap-3">
          {PRESETS.map((preset) => {
            const isSelected = activePreset.id === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => handleSelectPreset(preset)}
                className={`flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-medium transition-all duration-200 border ${isSelected
                    ? 'bg-[#15171C] border-[#CCFF00] text-white shadow-[0_0_20px_-5px_rgba(204,255,0,0.3)]'
                    : 'bg-[#0D0D10] border-white/10 text-zinc-400 hover:text-white hover:border-white/20'
                  }`}
              >
                <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-[#CCFF00]' : 'bg-zinc-600'}`} />
                <span>{preset.name}</span>
                <span className="text-[10px] font-mono text-zinc-500 hidden sm:inline">({preset.tag})</span>
              </button>
            );
          })}
        </RevealBlock>

        {/* Studio Shell Card with 3D Scroll Tilt */}
        <div ref={cardRef} style={{ perspective: '1200px' }}>
          <motion.div
            style={{ rotateX, scale, transformStyle: 'preserve-3d' }}
            className="bg-[#0D0D10]/95 backdrop-blur-xl border border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden"
          >
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold text-white tracking-tight">{activePreset.name}</h3>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#CCFF00]/10 text-[#CCFF00] border border-[#CCFF00]/30 font-bold">
                    {activePreset.tag}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1 max-w-xl">{activePreset.desc}</p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={runSimulation}
                  disabled={isRunning}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#CCFF00] hover:bg-[#b8e600] text-black font-semibold text-xs shadow-[0_0_20px_rgba(204,255,0,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Play size={14} weight="bold" />
                  <span>{isRunning ? 'Executing DAG...' : 'Run Simulation'}</span>
                </button>
              </div>
            </div>

            {/* Visual Node Diagram */}
            <div className="py-8 relative">
              {/* Connecting line */}
              <div className="hidden md:block absolute top-[68px] left-[10%] right-[10%] h-[2px] bg-zinc-800 -z-0">
                <div
                  className="h-full bg-[#CCFF00] transition-all duration-500"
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
                      className={`p-4 rounded-xl border transition-all duration-300 flex flex-col justify-between gap-4 ${node.isAI
                          ? isDone
                            ? 'bg-[#15171C] border-[#CCFF00] shadow-[0_0_25px_-5px_rgba(204,255,0,0.3)]'
                            : 'bg-[#121215] border-white/10'
                          : isDone
                            ? 'bg-[#121215] border-white/20'
                            : 'bg-[#0A0A0C] border-white/5 opacity-60'
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${node.isAI ? 'bg-[#CCFF00]/15 text-[#CCFF00]' : 'bg-zinc-800 text-white'
                          }`}>
                          <Icon size={18} weight="fill" />
                        </div>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${isCurrent
                            ? 'bg-amber-500/20 text-amber-300 animate-pulse'
                            : isDone
                              ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/40'
                              : 'bg-zinc-800 text-zinc-500'
                          }`}>
                          {isCurrent ? 'RUNNING' : isDone ? 'COMPLETED' : 'PENDING'}
                        </span>
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-white">{node.label}</p>
                        <p className="text-[11px] font-mono text-zinc-400 mt-1">{node.meta}</p>
                      </div>

                      <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-zinc-500">
                        <span>Level {idx}</span>
                        <span className={isDone ? 'text-[#CCFF00]' : 'text-zinc-600'}>
                          {isDone ? 'passed' : 'idle'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Terminal Logs View */}
            <div className="bg-[#050507] border border-white/[0.08] rounded-xl p-4 font-mono text-xs">
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-white/[0.06] text-zinc-500 text-[11px]">
                <div className="flex items-center gap-2">
                  <Terminal size={14} className="text-[#CCFF00]" />
                  <span>Realtime Kahn Execution Output</span>
                </div>
                <span>
                  {activeStep + 1}/{activePreset.nodes.length} nodes scheduled
                </span>
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-2 scrollbar-thin">
                {activePreset.logs.slice(0, logIndex).map((log, i) => (
                  <p key={i} className="text-zinc-400 text-[11px] leading-relaxed">
                    <span className="text-zinc-600 mr-2">&gt;</span>
                    {log.includes('Qwen') ? (
                      <span className="text-[#CCFF00]">{log}</span>
                    ) : log.includes('succeeded') || log.includes('passed') || log.includes('completed') ? (
                      <span className="text-emerald-400">{log}</span>
                    ) : (
                      log
                    )}
                  </p>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
