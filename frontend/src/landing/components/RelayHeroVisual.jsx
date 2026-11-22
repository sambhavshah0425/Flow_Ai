import React, { useState, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';
import { 
  CheckCircle, 
  Cpu, 
  CreditCard, 
  ShieldCheck, 
  Sparkle,
  LockKey,
  Lightning,
  ArrowsClockwise,
  Play
} from '@phosphor-icons/react';

export function RelayHeroVisual() {
  const containerRef = useRef(null);
  const [activeStep, setActiveStep] = useState(2); // Local Qwen active by default
  const [isSimulating, setIsSimulating] = useState(false);

  // 1. Mouse physics using spring damping
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 140, damping: 22 };
  const smoothMouseX = useSpring(mouseX, springConfig);
  const smoothMouseY = useSpring(mouseY, springConfig);

  // 2. Scroll-driven 3D transformations
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start']
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001
  });

  // 3D folding plate transforms as user scrolls
  const scrollRotateX = useTransform(smoothScroll, [0, 0.38, 0.68, 1], [20, 0, -12, -26]);
  const scrollScale = useTransform(smoothScroll, [0, 0.38, 0.68, 1], [0.92, 1, 0.98, 0.88]);
  const scrollTranslateZ = useTransform(smoothScroll, [0, 0.38, 0.68, 1], [-60, 0, -30, -90]);
  const scrollOpacity = useTransform(smoothScroll, [0, 0.15, 0.85, 1], [0.5, 1, 1, 0.35]);
  const shineX = useTransform(smoothScroll, [0, 1], ['-120%', '220%']);

  // Combined rotation: scroll angle + cursor tilt
  const rotateX = useTransform([scrollRotateX, smoothMouseY], ([sX, mY]) => sX + mY * 10);
  const rotateY = useTransform(smoothMouseX, (mX) => mX * 12);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const normalizedX = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const normalizedY = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    mouseX.set(normalizedX);
    mouseY.set(-normalizedY);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const triggerSimulation = () => {
    if (isSimulating) return;
    setIsSimulating(true);
    setActiveStep(0);
    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step > 3) {
        clearInterval(interval);
        setIsSimulating(false);
        setActiveStep(3);
      } else {
        setActiveStep(step);
      }
    }, 650);
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full max-w-5xl mx-auto my-10 py-6 px-2 sm:px-4 select-none"
      style={{ perspective: '1500px' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Background Lime Ambient Spotlight (Expands on focus) */}
      <motion.div 
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[650px] h-[360px] bg-[#CCFF00]/12 blur-[150px] rounded-full pointer-events-none -z-10" 
        style={{
          scale: scrollScale,
        }}
      />

      {/* 3D Floating Pill 1 (Top-Right: Qwen Local Latency) */}
      <motion.div 
        className="hidden lg:flex items-center gap-2 absolute -top-4 right-8 z-30 px-4 py-2 rounded-full bg-[#121216]/95 backdrop-blur-xl border border-[#CCFF00]/40 shadow-[0_12px_30px_rgba(204,255,0,0.2)] text-xs font-mono"
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          translateZ: '70px',
        }}
      >
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#CCFF00] opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#CCFF00]" />
        </span>
        <span className="text-zinc-300">Local Qwen 2.5:</span>
        <span className="text-[#CCFF00] font-bold">142ms ($0 cost)</span>
      </motion.div>

      {/* 3D Floating Pill 2 (Bottom-Left: AES-256 Vault) */}
      <motion.div 
        className="hidden lg:flex items-center gap-2 absolute -bottom-4 left-8 z-30 px-4 py-2 rounded-full bg-[#121216]/95 backdrop-blur-xl border border-white/15 shadow-[0_12px_30px_rgba(0,0,0,0.8)] text-xs font-mono"
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          translateZ: '55px',
        }}
      >
        <LockKey size={14} className="text-[#CCFF00]" weight="fill" />
        <span className="text-zinc-300">AES-256-GCM Vault:</span>
        <span className="text-white font-medium">Memory-Only Decryption</span>
      </motion.div>

      {/* Main 3D Tilting & Folding Glass Plate */}
      <motion.div 
        className="relative bg-[#0A0A0C]/90 backdrop-blur-2xl border border-white/15 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95),0_0_50px_-15px_rgba(204,255,0,0.12)] overflow-hidden"
        style={{
          rotateX,
          rotateY,
          scale: scrollScale,
          z: scrollTranslateZ,
          opacity: scrollOpacity,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
      >
        {/* Dynamic Specular Sheen Sweep on Scroll */}
        <motion.div 
          className="absolute inset-0 pointer-events-none bg-gradient-to-r from-transparent via-white/[0.05] to-transparent -skew-x-12"
          style={{
            x: shineX,
          }}
        />

        {/* Top Window Bar */}
        <div 
          className="flex items-center justify-between border-b border-white/[0.08] pb-4 mb-6 relative z-10"
          style={{ transform: 'translateZ(20px)' }}
        >
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500/40 border border-red-500/60" />
            <div className="w-3 h-3 rounded-full bg-amber-500/40 border border-amber-500/60" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/40 border border-emerald-500/60" />
            <span className="ml-3 text-xs font-mono text-zinc-400">
              relay_engine :: refund_dispute_handler.flow
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={triggerSimulation}
              disabled={isSimulating}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-mono text-white transition-colors border border-white/10 disabled:opacity-50"
            >
              <Play size={12} weight="fill" className="text-[#CCFF00]" />
              <span>{isSimulating ? 'Simulating...' : 'Re-run Dispute'}</span>
            </button>
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#CCFF00] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#CCFF00]" />
              </span>
              <span className="text-xs font-mono text-[#CCFF00] font-medium tracking-wide">
                3D SCROLL PLATE
              </span>
            </div>
          </div>
        </div>

        {/* Workflow Diagram Grid with 3D Depth Layers */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative z-10">
          
          {/* Animated Connecting SVG Light Stream (Desktop only) */}
          <div className="hidden md:block absolute top-[44px] left-[10%] right-[10%] h-[2px] pointer-events-none -z-0 overflow-hidden">
            <div className="w-full h-full bg-zinc-800" />
            <div 
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-transparent via-[#CCFF00] to-transparent w-56 animate-light-stream"
              style={{
                boxShadow: '0 0 16px #CCFF00'
              }}
            />
          </div>

          {/* Node 1: Inbound Webhook */}
          <div 
            className={`rounded-xl p-4 flex flex-col justify-between shadow-lg relative z-10 transition-all duration-300 ${
              activeStep >= 0 
                ? 'bg-[#121215] border border-white/20' 
                : 'bg-[#0E0E11] border border-white/5 opacity-60'
            }`}
            style={{ transform: activeStep >= 0 ? 'translateZ(25px)' : 'translateZ(0px)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-8 h-8 rounded-lg bg-zinc-800/80 border border-white/10 flex items-center justify-center text-white">
                <CreditCard size={18} weight="fill" />
              </div>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                Webhook 01
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Dispute Received</p>
              <p className="text-[11px] font-mono text-zinc-400 mt-1">Stripe: $149.00 USD</p>
            </div>
            <div className="mt-4 pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-zinc-500">
              <span>status</span>
              <span className="text-[#CCFF00]">captured</span>
            </div>
          </div>

          {/* Node 2: Policy Validation */}
          <div 
            className={`rounded-xl p-4 flex flex-col justify-between shadow-lg relative z-10 transition-all duration-300 ${
              activeStep >= 1 
                ? 'bg-[#121215] border border-emerald-500/40' 
                : 'bg-[#0E0E11] border border-white/5 opacity-60'
            }`}
            style={{ transform: activeStep >= 1 ? 'translateZ(30px)' : 'translateZ(0px)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-950/60 border border-emerald-800/40 flex items-center justify-center text-emerald-400">
                <ShieldCheck size={18} weight="fill" />
              </div>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/40">
                Rule Passed
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Policy Check</p>
              <p className="text-[11px] font-mono text-zinc-400 mt-1">Age &lt; 30d &amp; 0 chargebacks</p>
            </div>
            <div className="mt-4 pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-zinc-500">
              <span>dag_check</span>
              <span className="text-emerald-400 font-mono">100% Kahn valid</span>
            </div>
          </div>

          {/* Node 3: Local Qwen AI Agent (Elevated in 3D Space) */}
          <div 
            className={`rounded-xl p-4 flex flex-col justify-between relative z-10 transition-all duration-300 ${
              activeStep >= 2
                ? 'bg-[#15171C] border-2 border-[#CCFF00] shadow-[0_0_30px_rgba(204,255,0,0.3)]'
                : 'bg-[#0E0E11] border border-white/5 opacity-60'
            }`}
            style={{ transform: activeStep >= 2 ? 'translateZ(45px)' : 'translateZ(0px)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#CCFF00]/15 border border-[#CCFF00]/40 flex items-center justify-center text-[#CCFF00]">
                <Cpu size={18} weight="fill" />
              </div>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#CCFF00]/20 text-[#CCFF00] font-bold">
                Qwen Local AI
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Reasoning Agent</p>
              <p className="text-[11px] font-mono text-[#CCFF00]/90 mt-1">"Claim valid: auto-refund"</p>
            </div>
            <div className="mt-4 pt-2 border-t border-[#CCFF00]/20 flex items-center justify-between text-[10px] font-mono text-zinc-400">
              <span>latency</span>
              <span className="text-white font-bold">142ms ($0 cost)</span>
            </div>
          </div>

          {/* Node 4: Action Dispatcher */}
          <div 
            className={`rounded-xl p-4 flex flex-col justify-between shadow-lg relative z-10 transition-all duration-300 ${
              activeStep >= 3 
                ? 'bg-[#121215] border border-emerald-500/40' 
                : 'bg-[#0E0E11] border border-white/5 opacity-60'
            }`}
            style={{ transform: activeStep >= 3 ? 'translateZ(30px)' : 'translateZ(0px)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <CheckCircle size={18} weight="fill" />
              </div>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                Dispatched
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Refund &amp; Slack Notify</p>
              <p className="text-[11px] font-mono text-zinc-400 mt-1">Stripe refund ref: #rf_994</p>
            </div>
            <div className="mt-4 pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-zinc-500">
              <span>resolved</span>
              <span className="text-emerald-400">1.84s total</span>
            </div>
          </div>

        </div>

        {/* Bottom Floating Stats Panel with 3D Elevation */}
        <div 
          className="mt-6 pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4 relative z-10"
          style={{ transform: 'translateZ(25px)' }}
        >
          <div className="flex items-center gap-4">
            {/* The Signature Lime Ring Counter */}
            <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="3" className="text-zinc-800" fill="transparent" />
                <circle 
                  cx="24" 
                  cy="24" 
                  r="18" 
                  stroke="currentColor" 
                  strokeWidth="3" 
                  className="text-[#CCFF00]" 
                  fill="transparent"
                  strokeDasharray="113"
                  strokeDashoffset="11" /* 90% fill */
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-[10px] font-mono font-bold text-white">99%</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Autonomous Resolution Rate</p>
              <p className="text-[11px] text-zinc-400">4,812 dispute executions resolved with 0 human intervention</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-zinc-400 bg-black/60 px-3 py-1.5 rounded-lg border border-white/10">
              Tokens: <strong className="text-white">0 cloud bills</strong>
            </span>
            <span className="text-xs font-mono text-zinc-400 bg-black/60 px-3 py-1.5 rounded-lg border border-white/10">
              Engine: <strong className="text-[#CCFF00]">Ollama + AES Vault</strong>
            </span>
          </div>
        </div>

      </motion.div>
    </div>
  );
}
