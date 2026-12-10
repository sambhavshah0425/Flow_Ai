import React, { useState } from 'react';
import { Plus, Minus } from '@phosphor-icons/react';
import { CornerBracketBox, RevealBlock } from './MotionPrimitives';

const FAQS = [
  {
    question: 'What models and embedding engines does FlowForge OS support?',
    answer:
      'FlowForge OS connects directly to Ollama on localhost:11434. Local Qwen 1.7B powers workflow generation, Copilot chat, and AI Transform nodes, while PDF Vector RAG supports nomic-embed-text and qwen3-embedding:0.6b with an automatic offline lexical fallback when Ollama embeddings are unavailable.',
  },
  {
    question: 'Is there any external cloud dependency or mandatory API key?',
    answer:
      'No. FlowForge OS runs 100% locally against your MongoDB instance and Ollama daemon. External REST APIs, webhooks, and SMTP credentials are optional and encrypted per workspace with AES-256-GCM inside the Secrets Vault.',
  },
  {
    question: 'How does the Kahn DAG workflow runner execute nodes?',
    answer:
      'Every visual graph is compiled into a cycle-free Directed Acyclic Graph via Kahn topological sorting. Downstream nodes resolve mustache variables such as {{api_1.data}} or {{ollama_1.response}} deterministically, with exponential retry backoff and sandboxed execution logs.',
  },
  {
    question: 'Can I preview email nodes without configuring real SMTP secrets?',
    answer:
      'Yes. Enabling Sandbox Test Mode on any Email node routes dispatches to an Ethereal test inbox and returns a clickable preview URL right inside the execution inspector—no SMTP_HOST or SMTP_PASS secrets required.',
  },
  {
    question: 'Does the new landing redesign alter the Studio workflow builder?',
    answer:
      'Not at all. All landing styles and the interactive Three.js robot canvas are strictly scoped under .lp-root. Signing in routes directly to your existing React Flow studio canvas, Secrets Vault, and Qwen Copilot.',
  },
];

export const FaqSection = () => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faq"
      className="relative z-20 bg-[#0D0D12]/92 backdrop-blur-sm py-20 sm:py-24 lg:pr-20 border-b border-white/[0.085] text-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-10">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 pb-8 border-b border-white/[0.085]">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-white/45 mb-3">
              <span className="w-1.5 h-1.5 bg-[#00F0FF]" />
              Knowledge Base // FAQ
            </span>
            <h2 className="heading-3 text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-white">
              System Architecture Answers
            </h2>
          </div>
          <p className="text-sm text-white/55 max-w-md font-light leading-relaxed">
            Technical details on local Qwen inference, Kahn DAG compilation, vector PDF indexing,
            and AES-256 secret isolation.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 gap-px bg-white/[0.085] border border-white/[0.085]">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question} className="bg-[#0D0D12]">
                <CornerBracketBox active={isOpen} className="p-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="w-full text-left px-6 py-6 flex items-center justify-between gap-6 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-center gap-5 min-w-0">
                      <span className="font-mono text-xs text-white/35 shrink-0">
                        0{idx + 1}
                      </span>
                      <span className="text-base sm:text-lg font-medium text-white tracking-[-0.01em]">
                        {item.question}
                      </span>
                    </div>
                    <span
                      className={`w-8 h-8 border flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? 'border-white/40 bg-white/10 text-white'
                          : 'border-white/[0.12] text-white/55'
                      }`}
                    >
                      {isOpen ? <Minus size={14} weight="bold" /> : <Plus size={14} weight="bold" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-1 pl-16 sm:pl-[68px] border-t border-white/[0.06]">
                      <p className="text-sm sm:text-[15px] text-white/65 leading-relaxed max-w-3xl font-light">
                        {item.answer}
                      </p>
                    </div>
                  )}
                </CornerBracketBox>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
