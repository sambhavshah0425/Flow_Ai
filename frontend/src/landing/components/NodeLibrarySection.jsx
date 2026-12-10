import React, { useState } from 'react';
import {
  Clock,
  Cpu,
  Database,
  DownloadSimple,
  EnvelopeSimple,
  FilePdf,
  GitBranch,
  Globe,
  Lightning,
  LockKey,
  MagnifyingGlass,
  ShieldCheck,
  TextT
} from '@phosphor-icons/react';
import { CornerBracketBox, RevealBlock } from './MotionPrimitives';

const CATEGORIES = [
  { id: 'all', label: 'ALL 10 NODES' },
  { id: 'ai', label: 'AI & RAG' },
  { id: 'logic', label: 'LOGIC & API' },
  { id: 'delivery', label: 'DELIVERY' }
];

const NODES = [
  {
    type: 'text',
    category: 'ai',
    name: 'Text Input',
    output: '{{text_1.text}}',
    icon: TextT,
    desc: 'Supply fixed prompts, instructions, or user questions as a reusable starting point.'
  },
  {
    type: 'pdf',
    category: 'ai',
    name: 'PDF Reader',
    output: '{{pdf_1.text}}',
    icon: FilePdf,
    desc: 'Upload PDF files and extract full plain text and page metadata for downstream nodes.'
  },
  {
    type: 'ollama',
    category: 'ai',
    name: 'Local AI Qwen',
    output: '{{ollama_1.text}}',
    icon: Cpu,
    desc: 'Run local Qwen inference through Ollama for summarizing, classifying, JSON extraction, or Q&A.'
  },
  {
    type: 'embed',
    category: 'ai',
    name: 'Embed & Index',
    output: 'Up to 60 chunks',
    icon: Database,
    desc: 'Split long text into overlapping windows and index vectors locally with nomic-embed-text.'
  },
  {
    type: 'retrieve',
    category: 'ai',
    name: 'Retrieve',
    output: '{{retrieve_1.context}}',
    icon: MagnifyingGlass,
    desc: 'Query indexed vectors and return top-K relevant passages before invoking Qwen.'
  },
  {
    type: 'condition',
    category: 'logic',
    name: 'Condition',
    output: 'true / false handles',
    icon: GitBranch,
    desc: 'Evaluate 15 comparison operators (equals, numeric, contains, regex) to prune inactive paths.'
  },
  {
    type: 'api',
    category: 'logic',
    name: 'REST API',
    output: '{{api_1.data}}',
    icon: Globe,
    desc: 'Execute GET/POST/PUT/PATCH/DELETE requests with JSON headers, bodies, and SSRF guards.'
  },
  {
    type: 'delay',
    category: 'logic',
    name: 'Delay Timer',
    output: 'Async wait',
    icon: Clock,
    desc: 'Pause pipeline branches cleanly between API requests or rate-limited external webhooks.'
  },
  {
    type: 'download',
    category: 'delivery',
    name: 'Download File',
    output: 'Exported artifact',
    icon: DownloadSimple,
    desc: 'Package generated reports or JSON payloads into downloadable TXT, HTML, or raw files.'
  },
  {
    type: 'email',
    category: 'delivery',
    name: 'Send Email',
    output: 'SMTP / Sandbox',
    icon: EnvelopeSimple,
    desc: 'Dispatch emails via Vault-stored SMTP credentials or automatic Ethereal Sandbox previews.'
  }
];

const SECURITY_PROOF = [
  {
    icon: LockKey,
    title: 'AES-256-GCM Vault',
    detail: 'User secrets encrypt with unique 12-byte IVs and auth tags, decrypting in server RAM only during runs.'
  },
  {
    icon: ShieldCheck,
    title: 'SSRF & Route Guards',
    detail: 'Cloud metadata and private IP ranges are checked alongside JWT auth, Helmet headers, and rate limits.'
  },
  {
    icon: Lightning,
    title: 'Deterministic Retries',
    detail: 'Each node supports configurable maxRetries, retryDelayMs, and exponential backoff while preventing cycles.'
  }
];

export function NodeLibrarySection() {
  const [filter, setFilter] = useState('all');

  const visibleNodes = filter === 'all' ? NODES : NODES.filter((node) => node.category === filter);

  return (
    <section
      id="nodes"
      aria-labelledby="nodes-heading"
      className="relative z-20 bg-[#0D0D12]/92 backdrop-blur-sm py-20 sm:py-24 lg:pr-20 border-b border-white/[0.085] text-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-10 space-y-12">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="lp-mono text-[10px] tracking-[0.22em] uppercase text-zinc-400">
              NODE REGISTRY // 10 HANDLERS
            </p>
            <h2 id="nodes-heading" className="text-3xl sm:text-5xl font-light tracking-tight">
              Ten native handlers backed by server code
            </h2>
          </div>

          <div className="flex flex-wrap border border-white/[0.085] divide-x divide-white/[0.085]" role="group" aria-label="Filter node categories">
            {CATEGORIES.map((cat) => {
              const active = filter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  aria-pressed={active}
                  className={`py-2.5 px-3.5 lp-mono text-[10px] tracking-[0.14em] transition-colors ${
                    active ? 'bg-white text-black font-semibold' : 'bg-[#0D0D12] text-zinc-400 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </RevealBlock>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/[0.085] border border-white/[0.085]">
          {visibleNodes.map((node) => {
            const Icon = node.icon;
            return (
              <article
                key={node.type}
                className="bg-[#0D0D12] hover:bg-[#12121A] p-6 flex flex-col justify-between gap-5 transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="w-9 h-9 border border-white/15 bg-[#08080C] text-white flex items-center justify-center shrink-0">
                    <Icon size={18} weight="regular" aria-hidden="true" />
                  </span>
                  <span className="lp-mono text-[10px] text-zinc-400 bg-[#08080C] border border-white/10 px-2 py-0.5">
                    {node.output}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base font-medium text-white">{node.name}</h3>
                  <p className="text-xs font-light text-zinc-400 leading-relaxed">{node.desc}</p>
                </div>
              </article>
            );
          })}
        </div>

        <CornerBracketBox className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/[0.085] border border-white/[0.085]">
          {SECURITY_PROOF.map((proof) => {
            const Icon = proof.icon;
            return (
              <div key={proof.title} className="bg-[#0B0B10] p-6 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <Icon size={18} weight="regular" className="text-white shrink-0" aria-hidden="true" />
                  <h3 className="text-sm font-medium text-white">{proof.title}</h3>
                </div>
                <p className="text-xs font-light text-zinc-400 leading-relaxed">{proof.detail}</p>
              </div>
            );
          })}
        </CornerBracketBox>
      </div>
    </section>
  );
}
