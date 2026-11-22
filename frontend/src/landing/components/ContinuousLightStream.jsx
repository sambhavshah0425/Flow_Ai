import React from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';

/**
 * ContinuousLightStream: The signature GetLayers Relay continuous light conduit.
 * Runs the full length of the landing page, tracing a glowing electric lime (#CCFF00)
 * stream of light that moves in direct response to the user's mouse scroll.
 */
export function ContinuousLightStream() {
  const { scrollYProgress } = useScroll();

  // Smooth scroll spring for silky fluid movement
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 20,
    restDelta: 0.001
  });

  // Calculate stream position down the vertical track
  const streamTop = useTransform(smoothProgress, [0, 1], ['0%', '98%']);
  const beamLength = useTransform(smoothProgress, [0, 0.5, 1], ['120px', '220px', '140px']);
  const glowOpacity = useTransform(smoothProgress, [0, 0.05, 0.95, 1], [0.3, 1, 1, 0.4]);

  return (
    <div 
      className="hidden xl:block fixed left-6 top-0 bottom-0 w-8 pointer-events-none z-20"
      aria-hidden="true"
    >
      {/* Background Track Rail */}
      <div className="absolute left-1/2 top-0 bottom-0 w-[1px] -translate-x-1/2 bg-white/[0.07]" />

      {/* Subtle pulsing background trace */}
      <div className="absolute left-1/2 top-0 bottom-0 w-[1px] -translate-x-1/2 bg-gradient-to-b from-[#CCFF00]/0 via-[#CCFF00]/20 to-[#CCFF00]/0" />

      {/* Active Glowing Light Head traveling with mouse scroll */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          top: streamTop,
          height: beamLength,
          opacity: glowOpacity,
        }}
      >
        {/* Core Electric Lime Beam */}
        <div 
          className="w-[2px] h-full mx-auto bg-gradient-to-b from-transparent via-[#CCFF00] to-transparent rounded-full"
          style={{
            boxShadow: '0 0 16px 2px #CCFF00, 0 0 32px 6px rgba(204, 255, 0, 0.4)',
          }}
        />

        {/* Leading Luminous Photon Node */}
        <div className="w-2.5 h-2.5 rounded-full bg-white border border-[#CCFF00] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_12px_#CCFF00]" />
      </motion.div>

      {/* Milestone Relay Junction Anchors */}
      {[0.08, 0.28, 0.48, 0.68, 0.88].map((pos, idx) => (
        <div
          key={idx}
          className="absolute left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white/20 border border-white/40"
          style={{ top: `${pos * 100}%` }}
        />
      ))}
    </div>
  );
}
