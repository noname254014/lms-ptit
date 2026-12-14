/**
 * Shared Anime.js v5 parameter presets.
 *
 * Each helper returns a params object for `animate()` / `createTimeline()`.
 * Prefer these over hand-rolled inline params so motion stays coherent.
 * All values assume `motionEnabled === true`; callers must gate on
 * `useMotionEnabled()` before invoking.
 */

import { durations, eases, staggerNormal } from './motionTokens.js';
import { stagger } from 'animejs';

/** Fade + small rise — the default "enter" for content blocks. */
export const fadeUpIn = (overrides = {}) => ({
  opacity: [0, 1],
  y: [12, 0],
  duration: durations.base,
  ease: eases.enter,
  ...overrides,
});

/** Page-level entrance — slightly softer than block enter. */
export const pageIn = (overrides = {}) => ({
  opacity: [0, 1],
  y: [8, 0],
  duration: durations.page,
  ease: eases.enter,
  ...overrides,
});

/** Modal/drawer panel enter. */
export const panelIn = (overrides = {}) => ({
  opacity: [0, 1],
  scale: [0.97, 1],
  y: [8, 0],
  duration: durations.panel,
  ease: eases.enter,
  ...overrides,
});

/** Overlay fade (modal backdrop, drawer scrim). */
export const overlayIn = (overrides = {}) => ({
  opacity: [0, 1],
  duration: durations.fast,
  ease: eases.enter,
  ...overrides,
});

/** Drawer panel slide — direction via `axis`: 'right' | 'left' | 'bottom'. */
export const drawerIn = (axis = 'right', overrides = {}) => {
  const offset = axis === 'bottom' ? { y: ['100%', 0] } : axis === 'left' ? { x: ['-100%', 0] } : { x: ['100%', 0] };
  return {
    opacity: [0, 1],
    duration: durations.panel,
    ease: eases.enter,
    ...offset,
    ...overrides,
  };
};

/** Staggered children enter inside a container (cards, grids). */
export const staggerChildrenIn = (selector, overrides = {}) => ({
  targets: selector,
  opacity: [0, 1],
  y: [12, 0],
  duration: durations.base,
  ease: eases.enter,
  delay: stagger(staggerNormal, { from: 'first' }),
  ...overrides,
});

/** Gentle hover lift for cards — apply on pointerenter, revert on leave. */
export const hoverLift = { y: -2, duration: durations.base, ease: eases.enter };
export const hoverLiftReset = { y: 0, duration: durations.base, ease: eases.enter };

/** Press feedback — scale ~0.98, very short. */
export const pressScale = { scale: 0.98, duration: durations.instant, ease: eases.enter };
export const pressScaleReset = { scale: 1, duration: durations.instant, ease: eases.enter };
