/**
 * `useMotionEnabled()` — single source of truth for whether decorative
 * motion should run.
 *
 * Motion is enabled only when BOTH are true:
 *   1. `preferences.animations` (in-app toggle from PreferencesContext)
 *   2. NOT `prefers-reduced-motion: reduce` (OS/browser, via existing hook)
 *
 * Anime.js sets styles via JS, so the `.no-animations` CSS guard alone is
 * not enough — every animation call site must check this hook.
 */

import { usePreferences } from '../context/usePreferences.js';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.js';

export function useMotionEnabled() {
  const { preferences } = usePreferences();
  const prefersReducedMotion = usePrefersReducedMotion();
  return Boolean(preferences?.animations) && !prefersReducedMotion;
}

export default useMotionEnabled;
