import React, { useState } from 'react';
import { CaretDown } from '@phosphor-icons/react';
import { RevealBlock } from './MotionPrimitives';

const FAQS = [
  {
    q: 'Does FlowForge Relay require paid OpenAI, Anthropic, or cloud API keys?',
    a: 'No. The runtime is 100% cloud-token free. The Local AI node, Qwen Copilot bot, and RAG vector embedding nodes execute through your local Ollama server at $0 per-token cost.'
  },
  {
    q: 'Which local models work out of the box?',
    a: 'The engine defaults to qwen3:1.7b for 8 GB RAM machines and supports flowforge-copilot, flowforge-qwen, or qwen3:4b via backend/.env. PDF embeddings default to qwen3-embedding:0.6b with an automatic offline keyword fallback.'
  },
  {
    q: 'Can Relay run without MongoDB installed?',
    a: 'Yes. If MongoDB is unreachable at 127.0.0.1:27017, the server automatically launches in In-Memory mode so you can build, test, and execute DAGs immediately without database setup.'
  },
  {
    q: 'How are API keys and SMTP passwords stored securely?',
    a: 'All secrets are encrypted with AES-256-GCM using random 12-byte initialization vectors and authentication tags. Plaintext values are injected only into server RAM during active workflow execution.'
  },
  {
    q: 'How does the Kahn DAG engine prevent cyclic infinite loops?',
    a: 'Every workflow is parsed and topologically sorted using Kahn’s algorithm prior to execution. If a loop is detected, it fails immediately with an actionable error. Independent sibling nodes run in parallel.'
  },
  {
    q: 'Can workflows branch based on condition rules and AI reasoning?',
    a: 'Yes. The Condition node evaluates 15 comparison operators (equals, contains, regex, numeric comparisons) and routes execution down true or false handles while automatically skipping untaken branches.'
  }
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="bg-[#050507] py-24 px-4 sm:px-6 border-t border-white/[0.06] text-white"
    >
      <div className="max-w-4xl mx-auto space-y-12">
        <RevealBlock className="text-center max-w-2xl mx-auto space-y-4">
          <p className="text-xs font-mono uppercase tracking-widest text-[#CCFF00]">Knowledge Base</p>
          <h2 id="faq-heading" className="text-3xl sm:text-5xl font-semibold tracking-tight">
            Frequently Asked Questions
          </h2>
        </RevealBlock>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            const panelId = `faq-panel-${idx}`;
            const btnId = `faq-btn-${idx}`;

            return (
              <div
                key={item.q}
                className={`bg-[#0D0D10] border rounded-2xl overflow-hidden transition-colors ${
                  isOpen ? 'border-[#CCFF00]/40' : 'border-white/[0.08] hover:border-white/20'
                }`}
              >
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="w-full text-left p-6 flex items-center justify-between gap-4 transition-colors"
                  >
                    <span className={`text-base font-medium tracking-tight ${isOpen ? 'text-[#CCFF00]' : 'text-white'}`}>
                      {item.q}
                    </span>
                    <CaretDown
                      size={18}
                      weight="bold"
                      aria-hidden="true"
                      className={`text-zinc-500 shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-[#CCFF00]' : ''
                      }`}
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div id={panelId} role="region" aria-labelledby={btnId} className="px-6 pb-6 text-sm text-zinc-400 leading-relaxed">
                    <p>{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
