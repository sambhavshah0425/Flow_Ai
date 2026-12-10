import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CaretLeft, CaretRight } from '@phosphor-icons/react';
import { CornerBracketBox, RevealBlock } from './MotionPrimitives';

const PRODUCT_TABS = [
  {
    num: '01',
    title: 'KAHN DAG ENGINE',
    tag: 'TOPOLOGICAL DISPATCH',
    summary: 'Validates every flow as an acyclic graph before launch and executes independent sibling nodes in parallel via Promise.all.',
    output: '0 cycles · Parallel levels'
  },
  {
    num: '02',
    title: 'LOCAL QWEN 1.7B',
    tag: 'OLLAMA ZERO-BILL AI',
    summary: 'Runs flowforge-copilot and qwen3:1.7b natively on your machine with aligned 2048 KV caching and zero external API fees.',
    output: '4.5s local · $0.00 cost'
  },
  {
    num: '03',
    title: 'PDF VECTOR RAG',
    tag: 'NOMIC EMBED + RETRIEVE',
    summary: 'Extracts multi-page PDF text, indexes overlapping chunks with nomic-embed-text, and grounds answers strictly in retrieved context.',
    output: '{{retrieve_1.context}}'
  },
  {
    num: '04',
    title: 'AES-256 VAULT',
    tag: 'ZERO-KNOWLEDGE RAM',
    summary: 'Encrypts API tokens and SMTP credentials at rest with AES-256-GCM and decrypts them only in server memory during runs.',
    output: '{{secrets.KEY_NAME}}'
  },
  {
    num: '05',
    title: 'REST API & SSRF',
    tag: 'HTTP CLIENT + GUARD',
    summary: 'Executes GET, POST, PUT, PATCH, and DELETE requests with interpolated JSON headers and runtime metadata host blocking.',
    output: '{{api_1.data}}'
  },
  {
    num: '06',
    title: 'CONDITION ROUTER',
    tag: '15 LOGIC OPERATORS',
    summary: 'Branches execution down True (emerald) or False (rose) handles using equals, numeric, contains, or regex comparisons.',
    output: 'true / false handles'
  },
  {
    num: '07',
    title: 'SOCKET.IO STREAM',
    tag: 'REALTIME TELEMETRY',
    summary: 'Streams node transitions, plain-English output cards, token counts, and retry diagnostics directly to the Studio Console.',
    output: 'Live execution room'
  },
  {
    num: '08',
    title: 'EMAIL & SANDBOX',
    tag: 'SMTP + ETHEREAL',
    summary: 'Sends Gmail or custom SMTP mail with Vault secrets, or runs in automatic Sandbox Test Mode with clickable email previews.',
    output: 'Instant previewUrl'
  }
];

export function ProductShowcaseSection() {
  const [activeIdx, setActiveIdx] = useState(1); // Start on 02 LOCAL QWEN 1.7B (similar to 06 highlighted)
  const [pageStart, setPageStart] = useState(0);

  const visibleTabs = PRODUCT_TABS.slice(pageStart, pageStart + 4);
  const activeTab = PRODUCT_TABS[activeIdx];

  const shiftWindow = (dir) => {
    setPageStart((prev) => {
      const next = Math.max(0, Math.min(PRODUCT_TABS.length - 4, prev + dir));
      return next;
    });
  };

  return (
    <section
      id="product"
      aria-labelledby="product-heading"
      className="relative min-h-[700px] lg:pr-20 flex flex-col justify-between border-b border-white/[0.085] overflow-hidden"
    >
      {/* Vertical Hairline Grid */}
      <div
        className="pointer-events-none absolute inset-0 lg:right-20 grid grid-cols-1 md:grid-cols-4 z-0"
        aria-hidden="true"
      >
        <div className="border-r border-white/[0.06] h-full hidden md:block" />
        <div className="border-r border-white/[0.06] h-full hidden md:block" />
        <div className="border-r border-white/[0.06] h-full hidden md:block" />
        <div className="h-full" />
      </div>

      {/* Top Numbered Horizontal Tab Bar (01..08) */}
      <div className="relative z-20 border-b border-white/[0.085] bg-[#0D0D12]/80 backdrop-blur-sm">
        <div className="flex items-stretch">
          <button
            type="button"
            onClick={() => shiftWindow(-1)}
            disabled={pageStart === 0}
            aria-label="Previous capabilities"
            className="px-3 sm:px-4 border-r border-white/[0.085] text-zinc-400 hover:text-white disabled:opacity-25 transition-colors"
          >
            <CaretLeft size={14} />
          </button>

          <div className="flex-1 grid grid-cols-2 md:grid-cols-4">
            {visibleTabs.map((tab) => {
              const globalIdx = PRODUCT_TABS.findIndex((t) => t.num === tab.num);
              const isActive = globalIdx === activeIdx;
              return (
                <button
                  key={tab.num}
                  type="button"
                  onClick={() => setActiveIdx(globalIdx)}
                  className={`relative text-left px-4 sm:px-6 py-4 border-r border-white/[0.085] last:border-r-0 transition-colors ${
                    isActive ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                  }`}
                >
                  {isActive && (
                    <CornerBracketBox active className="absolute inset-0 pointer-events-none border border-white/60" />
                  )}
                  <span className={`lp-mono text-[10px] block mb-1 ${isActive ? 'text-white' : 'text-zinc-500'}`}>
                    {tab.num}
                  </span>
                  <span
                    className={`lp-mono text-[11px] tracking-[0.14em] uppercase block truncate ${
                      isActive ? 'text-white font-semibold' : 'text-zinc-500'
                    }`}
                  >
                    {tab.title}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => shiftWindow(1)}
            disabled={pageStart >= PRODUCT_TABS.length - 4}
            aria-label="Next capabilities"
            className="px-3 sm:px-4 border-l border-white/[0.085] text-zinc-400 hover:text-white disabled:opacity-25 transition-colors"
          >
            <CaretRight size={14} />
          </button>
        </div>
      </div>

      {/* Center Bust Stage + Floating Technical Spec Card */}
      <div className="relative z-20 flex-1 grid grid-cols-1 lg:grid-cols-[1fr_1.35fr_1fr] items-center px-4 sm:px-8 lg:px-10 py-8 lg:py-10 gap-6">
        {/* Left: Selected Module Spec Readout */}
        <RevealBlock className="max-w-sm">
          <CornerBracketBox active className="bg-[#0D0D12]/85 backdrop-blur-md border border-white/15 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="lp-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
                MODULE // {activeTab.num}
              </span>
              <span className="lp-mono text-[10px] px-2 py-0.5 border border-white/15 text-zinc-200">
                {activeTab.tag}
              </span>
            </div>
            <h3 className="text-xl font-normal text-white tracking-tight">{activeTab.title}</h3>
            <p className="text-xs sm:text-sm font-light text-zinc-400 leading-relaxed">
              {activeTab.summary}
            </p>
            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="lp-mono text-[11px] text-zinc-300">{activeTab.output}</span>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 lp-mono text-[10px] uppercase tracking-[0.14em] text-white hover:text-sky-300 transition-colors"
              >
                <span>TEST NOW</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </CornerBracketBox>
        </RevealBlock>

        {/* Center Open Window for the Zoomed 3D Robot Bust */}
        <div className="min-h-[280px] sm:min-h-[360px] pointer-events-none" aria-hidden="true" />

        {/* Right: Module Index Quick List */}
        <div className="hidden lg:flex flex-col items-end space-y-2 pr-4">
          {PRODUCT_TABS.map((t, idx) => (
            <button
              key={t.num}
              type="button"
              onClick={() => {
                setActiveIdx(idx);
                if (idx < pageStart) setPageStart(idx);
                if (idx >= pageStart + 4) setPageStart(Math.max(0, idx - 3));
              }}
              className={`lp-mono text-[10px] tracking-[0.16em] uppercase transition-colors ${
                idx === activeIdx ? 'text-white' : 'text-zinc-600 hover:text-zinc-300'
              }`}
            >
              {t.num} · {t.title}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom-Left Editorial Headline */}
      <div className="relative z-20 border-t border-white/[0.085] p-6 sm:p-8 lg:px-10 bg-[#0D0D12]/60 backdrop-blur-[2px] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span className="lp-mono text-sm tracking-[0.35em] text-zinc-500 block mb-2">..</span>
          <h2 id="product-heading" className="text-3xl sm:text-5xl font-light tracking-tight text-white leading-[1.12]">
            <span className="cgpt-chamfer-subtle mb-2">Your Gateway</span>
            <br />
            <span>To Local Agentic AI</span>
          </h2>
        </div>

        <p className="text-xs sm:text-sm font-light text-zinc-400 max-w-md leading-relaxed">
          Select any capability above or scroll through the Studio to watch 10 server-backed node handlers resolve in real time.
        </p>
      </div>
    </section>
  );
}
