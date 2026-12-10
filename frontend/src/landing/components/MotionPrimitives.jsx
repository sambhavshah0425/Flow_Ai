import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const BASE_EASE = [0.22, 1, 0.36, 1];

/**
 * Scroll-triggered block reveal: rises smoothly and fades in once.
 */
export function RevealBlock({ children, delay = 0, className = '' }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.65,
        delay,
        ease: BASE_EASE
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Architectural 4-corner L-bracket frame (┌ ┐ └ ┘) matching ChainGPT's UI chrome.
 */
export function CornerBracketBox({ children, className = '', active = false }) {
  const cornerColor = active ? 'border-white/90' : 'border-white/45';
  return (
    <div className={`relative ${className}`}>
      <span className={`pointer-events-none absolute -top-px -left-px w-2 h-2 border-t border-l ${cornerColor}`} aria-hidden="true" />
      <span className={`pointer-events-none absolute -top-px -right-px w-2 h-2 border-t border-r ${cornerColor}`} aria-hidden="true" />
      <span className={`pointer-events-none absolute -bottom-px -left-px w-2 h-2 border-b border-l ${cornerColor}`} aria-hidden="true" />
      <span className={`pointer-events-none absolute -bottom-px -right-px w-2 h-2 border-b border-r ${cornerColor}`} aria-hidden="true" />
      {children}
    </div>
  );
}
