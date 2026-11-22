import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Check, Sparkle, ArrowRight, X, Sliders, Lightning, ShieldCheck } from '@phosphor-icons/react';
import { RevealBlock } from './MotionPrimitives';

export function PricingSection() {
  const [annual, setAnnual] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('Team Studio');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Relay Signature Draggable Pricing Meter State
  const [executions, setExecutions] = useState(25000);

  // Calculate live cloud token bill comparison (e.g. $0.015 per multi-step workflow)
  const cloudCostMonthly = Math.round((executions * 0.018));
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
      className="py-24 px-4 sm:px-6 bg-[#000000]/95 border-t border-white/[0.06] text-white relative"
    >
      <div className="max-w-6xl mx-auto space-y-16">
        <RevealBlock className="text-center max-w-2xl mx-auto space-y-4">
          <p className="text-xs font-mono uppercase tracking-widest text-[#CCFF00]">
            Transparent Infrastructure
          </p>
          <h2 id="pricing-heading" className="text-3xl sm:text-5xl font-semibold tracking-tight">
            Simple plans for local or scaled operations
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 font-normal leading-relaxed">
            Run free forever on your local machine with Ollama, or deploy multi-seat teams with managed MongoDB and execution history.
          </p>
          
          {/* Annual/Monthly Toggle */}
          <div className="pt-4 flex justify-center">
            <div className="inline-flex items-center p-1 rounded-xl bg-[#111114] border border-white/10">
              <button
                onClick={() => setAnnual(false)}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  !annual ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Monthly billing
              </button>
              <button
                onClick={() => setAnnual(true)}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                  annual ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span>Annual billing</span>
                <span className="px-1.5 py-0.5 rounded-full bg-[#CCFF00] text-black text-[10px] font-bold">20% off</span>
              </button>
            </div>
          </div>
        </RevealBlock>

        {/* Relay Signature Draggable Volume & Cost Meter */}
        <RevealBlock delay={0.05}>
          <div className="bg-[#0C0C0F] border border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-8 max-w-4xl mx-auto shadow-[0_0_40px_-15px_rgba(204,255,0,0.15)] relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#CCFF00]/10 border border-[#CCFF00]/30 flex items-center justify-center text-[#CCFF00]">
                  <Sliders size={20} weight="bold" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-semibold text-white">Interactive Token Cost Meter</h3>
                  <p className="text-xs text-zinc-400">Drag slider to simulate cloud LLM invoice savings with local Qwen</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono text-zinc-400 uppercase">Est. Annual Cloud Savings</span>
                <p className="text-xl sm:text-2xl font-bold font-mono text-[#CCFF00]">${annualSavings}</p>
              </div>
            </div>

            {/* Slider Track */}
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-mono text-zinc-400">
                <span>Runs / Month: <strong className="text-white font-bold">{executions.toLocaleString()}</strong></span>
                <span className="text-[#CCFF00]">Local Qwen Cost: $0.00</span>
              </div>
              <input
                type="range"
                min="5000"
                max="200000"
                step="5000"
                value={executions}
                onChange={(e) => setExecutions(Number(e.target.value))}
                className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[#CCFF00]"
              />
              <div className="flex justify-between text-[11px] font-mono text-zinc-500">
                <span>5,000 runs</span>
                <span>50,000 runs</span>
                <span>100,000 runs</span>
                <span>200,000+ runs</span>
              </div>
            </div>

            {/* Metric Comparison Badges */}
            <div className="mt-6 pt-5 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-4 text-center sm:text-left">
              <div className="p-3 rounded-xl bg-black/50 border border-white/5">
                <p className="text-[10px] font-mono uppercase text-zinc-500">FlowForge Local</p>
                <p className="text-base font-bold font-mono text-[#CCFF00] mt-0.5">$0.00 / mo</p>
                <p className="text-[10px] text-zinc-400 mt-0.5">Air-gapped on Ollama</p>
              </div>
              <div className="p-3 rounded-xl bg-black/50 border border-white/5">
                <p className="text-[10px] font-mono uppercase text-zinc-500">Cloud API Equivalent</p>
                <p className="text-base font-bold font-mono text-red-400 mt-0.5">${cloudCostMonthly.toLocaleString()} / mo</p>
                <p className="text-[10px] text-zinc-400 mt-0.5">Token consumption fees</p>
              </div>
              <div className="p-3 rounded-xl bg-black/50 border border-[#CCFF00]/20">
                <p className="text-[10px] font-mono uppercase text-[#CCFF00]">Net Privacy &amp; Speed</p>
                <p className="text-base font-bold font-mono text-white mt-0.5">100% On-Premise</p>
                <p className="text-[10px] text-zinc-400 mt-0.5">Zero data retention risks</p>
              </div>
            </div>
          </div>
        </RevealBlock>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          
          {/* Plan 1: Free / Community */}
          <RevealBlock delay={0.06} className="h-full">
            <div className="bg-[#0D0D10] border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between h-full hover:border-white/20 transition-colors">
              <div>
                <h3 className="text-lg font-medium text-white">Community</h3>
                <p className="text-xs text-zinc-400 mt-1">For single developer machines &amp; local experiments</p>
                <div className="mt-6 mb-6">
                  <span className="text-4xl font-bold font-mono">$0</span>
                  <span className="text-xs text-zinc-500 ml-2">free forever</span>
                </div>
                <ul className="space-y-3 text-xs text-zinc-300">
                  <li className="flex items-center gap-2.5">
                    <Check size={14} className="text-[#CCFF00]" weight="bold" />
                    <span>Unlimited local DAG executions</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={14} className="text-[#CCFF00]" weight="bold" />
                    <span>Local Qwen 1.7B integration via Ollama</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={14} className="text-[#CCFF00]" weight="bold" />
                    <span>AES-256-GCM secret storage</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={14} className="text-[#CCFF00]" weight="bold" />
                    <span>In-Memory mode with zero setup</span>
                  </li>
                </ul>
              </div>
              <Link 
                to="/login" 
                className="mt-8 w-full block text-center py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold transition-colors"
              >
                Get Started Free
              </Link>
            </div>
          </RevealBlock>

          {/* Plan 2: Pro (Relay Signature Lime Highlighted Card) */}
          <RevealBlock delay={0.12} className="h-full">
            <div className="bg-[#121217] border-2 border-[#CCFF00] rounded-2xl p-6 sm:p-8 flex flex-col justify-between h-full relative shadow-[0_0_40px_-10px_rgba(204,255,0,0.25)]">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#CCFF00] text-black text-[10px] font-bold uppercase tracking-wider">
                Most Popular
              </div>
              <div>
                <h3 className="text-lg font-medium text-white flex items-center justify-between">
                  <span>Team Studio</span>
                  <Sparkle size={18} className="text-[#CCFF00]" weight="fill" />
                </h3>
                <p className="text-xs text-zinc-400 mt-1">For teams deploying automated resolution workflows</p>
                <div className="mt-6 mb-6">
                  <span className="text-4xl font-bold font-mono text-white">
                    {annual ? '$39' : '$49'}
                  </span>
                  <span className="text-xs text-zinc-500 ml-2">per seat / month</span>
                </div>
                <ul className="space-y-3 text-xs text-zinc-200">
                  <li className="flex items-center gap-2.5">
                    <Check size={14} className="text-[#CCFF00]" weight="bold" />
                    <span>Everything in Community</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={14} className="text-[#CCFF00]" weight="bold" />
                    <span>Multi-agent Kahn DAG topological verification</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={14} className="text-[#CCFF00]" weight="bold" />
                    <span>Real-time WebSocket telemetry room</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={14} className="text-[#CCFF00]" weight="bold" />
                    <span>PDF Document RAG chunking &amp; search</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={14} className="text-[#CCFF00]" weight="bold" />
                    <span>Shared team secrets &amp; MongoDB storage</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => handleOpenModal('Team Studio')}
                className="mt-8 w-full block text-center py-2.5 rounded-xl bg-[#CCFF00] hover:bg-[#b8e600] text-black font-bold text-xs shadow-md transition-all"
              >
                Start 14-Day Free Trial
              </button>
            </div>
          </RevealBlock>

          {/* Plan 3: Enterprise */}
          <RevealBlock delay={0.18} className="h-full">
            <div className="bg-[#0D0D10] border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between h-full hover:border-white/20 transition-colors">
              <div>
                <h3 className="text-lg font-medium text-white">Enterprise</h3>
                <p className="text-xs text-zinc-400 mt-1">Air-gapped on-premise orchestration clusters</p>
                <div className="mt-6 mb-6">
                  <span className="text-4xl font-bold font-mono">Custom</span>
                  <span className="text-xs text-zinc-500 ml-2">dedicated support</span>
                </div>
                <ul className="space-y-3 text-xs text-zinc-300">
                  <li className="flex items-center gap-2.5">
                    <Check size={14} className="text-[#CCFF00]" weight="bold" />
                    <span>Air-gapped cluster deployment</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={14} className="text-[#CCFF00]" weight="bold" />
                    <span>Custom Ollama Qwen GPU clusters</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={14} className="text-[#CCFF00]" weight="bold" />
                    <span>Dedicated SLA &amp; Security Audits</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check size={14} className="text-[#CCFF00]" weight="bold" />
                    <span>Custom node plugin engineering</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => handleOpenModal('Enterprise')}
                className="mt-8 w-full block text-center py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold transition-colors"
              >
                Contact Sales
              </button>
            </div>
          </RevealBlock>

        </div>
      </div>

      {/* Access Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#121217] border border-white/15 rounded-2xl p-6 max-w-md w-full shadow-2xl relative space-y-4">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X size={18} />
            </button>
            <div>
              <span className="text-[10px] font-mono uppercase text-[#CCFF00] font-bold">{selectedPlan}</span>
              <h3 className="text-lg font-semibold text-white mt-1">Get instant trial access</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Enter your work email to receive your workspace invite and CLI credentials.
              </p>
            </div>

            {submitted ? (
              <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-800/40 text-emerald-300 text-xs">
                Thanks! An activation link has been sent to <strong>{email}</strong>.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-[#09090C] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#CCFF00]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#CCFF00] hover:bg-[#b8e600] text-black font-bold text-xs transition-colors"
                >
                  Continue to Workspace
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
