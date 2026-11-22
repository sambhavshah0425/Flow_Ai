import React, { useEffect } from 'react';
import Lenis from 'lenis';
import { LandingNavbar } from './components/LandingNavbar';
import { HeroSection } from './components/HeroSection';
import { RelayMarquee } from './components/RelayMarquee';
import { InteractivePreviewSection } from './components/InteractivePreviewSection';
import { BenefitsSection } from './components/BenefitsSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { PricingSection } from './components/PricingSection';
import { FaqSection } from './components/FaqSection';
import { FinalCTASection } from './components/FinalCTASection';
import { LandingFooter } from './components/LandingFooter';
import { Relay3DCanvas } from './components/Relay3DCanvas';
import { ContinuousLightStream } from './components/ContinuousLightStream';
import './landing.css';

/**
 * Public marketing landing page mounted at "/".
 * Implements GetLayers AI's 'Relay' Template:
 * - Stark obsidian black & electric lime (#CCFF00) aesthetic
 * - Continuous stream of light running the full length of the site linked to mouse scroll
 * - Realtime WebGL 3D Canvas with scroll-reactive particle constellation and wireframe geometries
 * - Silky smooth inertial scrolling via Lenis with velocity-based CSS variables
 * - 3D Perspective tilting and folding glass window with live dispute simulation flow & parallax depth badges
 * - 99% Autonomous Resolution Lime Ring Counter widget
 * - Realtime interactive workflow execution playground with presets
 * - Bento-grid deterministic architecture (Kahn DAG, AES-256 Vault, Socket.IO, Local Qwen)
 * - Self-contained under .lp-root so studio routes remain strictly isolated
 */
export function LandingPage() {
  useEffect(() => {
    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Initialize Lenis smooth scroll engine
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.1,
      touchMultiplier: 1.8,
    });

    const rootEl = document.querySelector('.lp-root');

    lenis.on('scroll', ({ scroll, velocity, progress }) => {
      if (rootEl) {
        rootEl.style.setProperty('--scroll-y', `${scroll}px`);
        rootEl.style.setProperty('--scroll-velocity', `${velocity}`);
        rootEl.style.setProperty('--scroll-progress', `${progress}`);
      }
    });

    let animationFrameId;

    function raf(time) {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    }

    animationFrameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animationFrameId);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="lp-root relative min-h-screen bg-[#000000] text-white selection:bg-[#CCFF00] selection:text-black overflow-x-hidden">
      {/* 3D WebGL Background Layer (Scroll & Parallax Reactive) */}
      <Relay3DCanvas />

      {/* Signature Relay Continuous Electric Lime Light Stream */}
      <ContinuousLightStream />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2 focus:bg-[#CCFF00] focus:text-black focus:rounded-lg text-xs font-bold"
      >
        Skip to content
      </a>

      <LandingNavbar />

      <main id="main-content" className="relative z-10">
        <HeroSection />
        <RelayMarquee />
        <InteractivePreviewSection />
        <BenefitsSection />
        <HowItWorksSection />
        <PricingSection />
        <FaqSection />
        <FinalCTASection />
      </main>

      <LandingFooter />
    </div>
  );
}

export default LandingPage;
