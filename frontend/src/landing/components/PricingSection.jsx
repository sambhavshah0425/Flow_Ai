import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Sliders, X } from '@phosphor-icons/react';
import { CornerBracketBox, RevealBlock } from './MotionPrimitives';

export function PricingSection() {
  const [annual, setAnnual] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('Team Studio');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [executions, setExecutions] = useState(25000);

  const cloudCostMonthly = Math.round(executions * 0.018);
  const annualSavings = (cloudCostMonthly * 12).toLocaleString();

  const handleOpenModal = (planName) => {
    setSelectedPlan(planName);
    setSubmitted(false);
    setEmail('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) setSubmitted(true);
  };

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="relative z-20 bg-[#0D0D12]/92 backdrop-blur-sm py-20 sm:py-24 lg:pr-20 border-b border-white/[0.085] text-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-10 space-y-12">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="lp-mono text-[10px] tracking-[0.22em] uppercase text-zinc-400">
              TRANSPARENT INFRASTRUCTURE
            </p>
            <h2 id="pricing-heading" className="text-3xl sm:text-5xl font-light tracking-tight">
              Simple plans for local or scaled teams
            </h2>
          </div>

          <div className="inline-flex border border-white/[0.085] divide-x divide-white/[0.085] self-start">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`px-4 py-2 lp-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                !annual ? 'bg-white text-black font-semibold' : 'bg-[#0D0D12] text-zinc-400 hover:text-white'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`px-4 py-2 lp-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                annual ? 'bg-white text-black font-semibold' : 'bg-[#0D0D12] text-zinc-400 hover:text-white'
              }`}
            >
              Annual (-20%)
            </button>
          </div>
        </RevealBlock>

        {/* Interactive Token Cost Meter */}
        <CornerBracketBox active className="bg-[#0B0B10] border border-white/15 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 border border-white/15 bg-[#0D0D12] flex items-center justify-center text-white">
                <Sliders size={18} />
              </div>
              <div>
                <h3 className="text-sm font-medium text-white">Local Token Savings Calculator</h3>
                <p className="text-xs font-light text-zinc-400">Compare cloud token billing vs local Ollama Qwen execution</p>
              </div>
            </div>
            <div className="text-right">
              <span className="lp-mono text-[10px] text-zinc-500 uppercase block">Est. Annual Cloud Savings</span>
              <span className="lp-mono text-2xl font-medium text-white">${annualSavings}</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex justify-between lp-mono text-[11px] text-zinc-400">
              <span>Runs / Month: <strong className="text-white">{executions.toLocaleString()}</strong></span>
              <span className="text-sky-300">Local Qwen Cost: $0.00</span>
            </div>
            <input
              type="range"
              min="5000"
              max="200000"
              step="5000"
              value={executions}
              onChange={(e) => setExecutions(Number(e.target.value))}
              aria-label="Monthly workflow executions"
              className="w-full h-1.5 bg-zinc-800 appearance-none cursor-pointer accent-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-white/[0.085] border border-white/[0.085]">
            <div className="bg-[#0D0D12] p-4">
              <p className="lp-mono text-[10px] uppercase text-zinc-500">FlowForge Local</p>
              <p className="lp-mono text-base text-white mt-1">$0.00 / mo</p>
            </div>
            <div className="bg-[#0D0D12] p-4">
              <p className="lp-mono text-[10px] uppercase text-zinc-500">Cloud API Equivalent</p>
              <p className="lp-mono text-base text-rose-400 mt-1">${cloudCostMonthly.toLocaleString()} / mo</p>
            </div>
            <div className="bg-[#0D0D12] p-4">
              <p className="lp-mono text-[10px] uppercase text-zinc-500">Data Residency</p>
              <p className="lp-mono text-base text-sky-300 mt-1">100% On-Premise</p>
            </div>
          </div>
        </CornerBracketBox>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* Community */}
          <div className="bg-[#0D0D12] border border-white/10 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="lp-mono text-[10px] tracking-[0.16em] text-zinc-500 uppercase">01 // LOCAL</span>
              <h3 className="text-xl font-normal text-white mt-1">Community</h3>
              <p className="text-xs font-light text-zinc-400 mt-1">Single developer machines &amp; local MIT builds</p>
              <div className="my-6">
                <span className="text-4xl font-light lp-mono text-white">$0</span>
                <span className="lp-mono text-xs text-zinc-500 ml-2">free forever</span>
              </div>
              <ul className="space-y-3 text-xs text-zinc-300 font-light">
                <li className="flex items-center gap-2"><Check size={14} className="text-white" /> Unlimited local DAG runs</li>
                <li className="flex items-center gap-2"><Check size={14} className="text-white" /> Local Qwen 1.7B &amp; Copilot</li>
                <li className="flex items-center gap-2"><Check size={14} className="text-white" /> AES-256-GCM secret vault</li>
                <li className="flex items-center gap-2"><Check size={14} className="text-white" /> MongoDB or In-Memory mode</li>
              </ul>
            </div>
            <Link
              to="/login"
              className="mt-8 w-full block text-center py-2.5 border border-white/20 hover:border-white text-white lp-mono text-[11px] tracking-[0.14em] uppercase transition-colors"
            >
              Launch Free
            </Link>
          </div>

          {/* Team Studio (Prismatic Rainbow Border) */}
          <div className="cgpt-rainbow-border">
            <div className="cgpt-rainbow-border-inner p-6 sm:p-8 flex flex-col justify-between h-full">
              <div>
                <span className="lp-mono text-[10px] tracking-[0.16em] text-sky-300 uppercase">02 // POPULAR</span>
                <h3 className="text-xl font-normal text-white mt-1">Team Studio</h3>
                <p className="text-xs font-light text-zinc-400 mt-1">Teams deploying multi-node automation flows</p>
                <div className="my-6">
                  <span className="text-4xl font-light lp-mono text-white">{annual ? '$39' : '$49'}</span>
                  <span className="lp-mono text-xs text-zinc-500 ml-2">per seat / mo</span>
                </div>
                <ul className="space-y-3 text-xs text-zinc-200 font-light">
                  <li className="flex items-center gap-2"><Check size={14} className="text-sky-300" /> Everything in Community</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-sky-300" /> Shared MongoDB workflow hub</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-sky-300" /> Socket.IO execution rooms</li>
                  <li className="flex items-center gap-2"><Check size={14} className="text-sky-300" /> PDF RAG chunking &amp; search</li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => handleOpenModal('Team Studio')}
                className="cgpt-cta-btn mt-8 w-full py-2.5 lp-mono text-[11px] tracking-[0.14em] uppercase text-white"
              >
                •• Start 14-Day Trial
              </button>
            </div>
          </div>

          {/* Enterprise */}
          <div className="bg-[#0D0D12] border border-white/10 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="lp-mono text-[10px] tracking-[0.16em] text-zinc-500 uppercase">03 // CLUSTER</span>
              <h3 className="text-xl font-normal text-white mt-1">Enterprise</h3>
              <p className="text-xs font-light text-zinc-400 mt-1">Dedicated GPU Ollama &amp; air-gapped VPCs</p>
              <div className="my-6">
                <span className="text-4xl font-light lp-mono text-white">Custom</span>
              </div>
              <ul className="space-y-3 text-xs text-zinc-300 font-light">
                <li className="flex items-center gap-2"><Check size={14} className="text-white" /> Air-gapped cluster deployment</li>
                <li className="flex items-center gap-2"><Check size={14} className="text-white" /> Custom LoRA Qwen fine-tuning</li>
                <li className="flex items-center gap-2"><Check size={14} className="text-white" /> Dedicated SLA &amp; node plugins</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handleOpenModal('Enterprise')}
              className="mt-8 w-full py-2.5 border border-white/20 hover:border-white text-white lp-mono text-[11px] tracking-[0.14em] uppercase transition-colors"
            >
              Contact Sales
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <CornerBracketBox active className="bg-[#0D0D12] border border-white/20 p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between">
              <span className="lp-mono text-[10px] tracking-[0.16em] text-sky-300 uppercase">{selectedPlan}</span>
              <button type="button" onClick={() => setModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X size={16} />
              </button>
            </div>
            <h3 className="text-lg font-normal text-white">Request early access</h3>
            {submitted ? (
              <div className="p-4 border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs">
                Received for <strong>{email}</strong>. You can already launch locally from /login.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-[#08080C] border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-white"
                />
                <button type="submit" className="cgpt-cta-btn w-full py-2.5 lp-mono text-[11px] tracking-[0.14em] uppercase text-white">
                  •• Continue
                </button>
              </form>
            )}
          </CornerBracketBox>
        </div>
      )}
    </section>
  );
}
