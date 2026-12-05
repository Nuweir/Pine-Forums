import type { Transition, Variants } from 'motion/react';

/**
 * macOS / iOS 26 Desktop-Calibrated Apple Spring Physics
 *
 * Tuned for crisp, zero-wobble desktop responsiveness (locked 60/120fps):
 * - smooth: critically damped (0 overshoot) — panels, AI summary, repositioning
 * - snappy: ultra-taut (~4% settle) — Liquid Glass sliding lenses (sidebar, segmented tabs)
 * - bouncy: responsive tactile micro-interaction — upvote, toolbar taps
 * - sheet: macOS sheet & popover settle — crisp, fast, never sluggish
 */
export const APPLE_SPRINGS: Record<'smooth' | 'snappy' | 'bouncy' | 'sheet', Transition> = {
  smooth: { type: 'spring', stiffness: 420, damping: 38, mass: 0.9 },
  snappy: { type: 'spring', stiffness: 540, damping: 38, mass: 0.8 },
  bouncy: { type: 'spring', stiffness: 580, damping: 28, mass: 0.72 },
  sheet: { type: 'spring', stiffness: 400, damping: 35, mass: 0.88 },
};

/**
 * Fast, crisp backdrop fade synchronized with macOS sheet enter/exit.
 */
export const APPLE_BACKDROP_TRANSITION: Transition = {
  duration: 0.16,
  ease: [0.22, 1, 0.36, 1],
};

/**
 * Apple's exponential-decay momentum projection (WWDC 2018 Designing Fluid Interfaces).
 */
export function projectMomentum(initialVelocityPxPerSec: number, decelerationRate = 0.998): number {
  return ((initialVelocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Origin-aware macOS popover variants (taut enter, fast zero-lag exit).
 */
export const APPLE_POPOVER_VARIANTS: Variants = {
  initial: { opacity: 0, scale: 0.96, y: -4 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: APPLE_SPRINGS.sheet,
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: -2,
    transition: { duration: 0.11, ease: [0.32, 0.72, 0, 1] },
  },
};

/**
 * macOS Liquid Glass sheet dialog variants (taut enter, crisp exit).
 */
export const APPLE_SHEET_VARIANTS: Variants = {
  initial: { opacity: 0, scale: 0.96, y: 10 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: APPLE_SPRINGS.sheet,
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 6,
    transition: { duration: 0.13, ease: [0.32, 0.72, 0, 1] },
  },
};
