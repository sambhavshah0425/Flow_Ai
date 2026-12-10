import React, { useEffect } from 'react';
import Lenis from 'lenis';
import { LandingNavbar } from './components/LandingNavbar';
import { ScrollProgressRail } from './components/ScrollProgressRail';
import { HeroSection } from './components/HeroSection';
import { ProductShowcaseSection } from './components/ProductShowcaseSection';
import { InteractivePreviewSection } from './components/InteractivePreviewSection';
import { ReviewsSection } from './components/ReviewsSection';
import { BenefitsSection } from './components/BenefitsSection';
import { NodeLibrarySection } from './components/NodeLibrarySection';
import { PricingSection } from './components/PricingSection';
import { FaqSection } from './components/FaqSection';
import { FinalCTASection } from './components/FinalCTASection';
import { LandingFooter } from './components/LandingFooter';
import { Relay3DCanvas } from './components/Relay3DCanvas';
import './landing.css';

export const LandingPage = () => {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.25,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
    });

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="lp-root bg-[#0D0D12] text-white min-h-screen relative selection:bg-white selection:text-[#0D0D12]">
      {/* Skip Navigation Accessibility Anchor */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2 focus:bg-white focus:text-[#0D0D12] focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Global Three.js Scroll-Linked Prismatic Robot Canvas */}
      <Relay3DCanvas />

      {/* Segmented Top Navigation Bar + Announcement Strip */}
      <LandingNavbar />

      {/* Right-Edge Vertical Progress Rail & Architectural Menu Overlay */}
      <ScrollProgressRail />

      {/* Vertical Hairline Content Flow */}
      <main id="main-content" className="relative z-20">
        <HeroSection />
        <ProductShowcaseSection />
        <InteractivePreviewSection />
        <ReviewsSection />
        <BenefitsSection />
        <NodeLibrarySection />
        <PricingSection />
        <FaqSection />
        <FinalCTASection />
      </main>

      <LandingFooter />
    </div>
  );
};
