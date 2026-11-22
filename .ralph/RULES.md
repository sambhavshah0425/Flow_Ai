# Ralph Loop Rules & Operational Signs

1. **Strict Component Isolation**: All landing styles and 3D canvases must stay inside `.lp-root` / `src/landing/` so studio routes (`/builder`, `/dashboard`) remain unaffected.
2. **Smooth Momentum Physics**: All 3D scroll transforms must use spring interpolation (`stiffness: 120, damping: 20`) or Lenis frame delta to eliminate mouse wheel stepping.
3. **Hardware Acceleration**: Use `transform: translate3d(...)`, `preserve-3d`, and `will-change: transform` on 3D moving cards to ensure smooth 60fps rendering without GPU layout thrashing.
4. **No External Network Dependencies**: WebGL shaders and Three.js canvases must use self-generated canvas textures and geometry; no remote 3D models or unpinned CDNs.
5. **Phosphor Icon Names**: Only import verified icons from `@phosphor-icons/react` (e.g. `ArrowCounterClockwise`, not `RotateCcw`).
