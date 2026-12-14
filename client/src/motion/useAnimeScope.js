/**
 * `useAnimeScope(setup, deps)` — React lifecycle bridge for Anime.js v5.
 *
 * Creates a `createScope({ root })` bound to the returned `rootRef`, runs
 * `setup(scope)` once per effect, and calls `scope.revert()` on cleanup —
 * so animations, scroll observers, draggables and splitText instances are
 * always torn down on unmount or dep change (React StrictMode safe).
 *
 * `setup` is only invoked while `useMotionEnabled()` is true; when motion
 * is disabled the scope is never created, so no observers/listeners leak.
 * When the preference flips mid-session the effect re-runs and the UI is
 * left in its final state (setup must render final-state-friendly markup).
 *
 * Usage:
 *   const { rootRef } = useAnimeScope(() => {
 *     animate('[data-motion="item"]', { opacity: [0, 1], y: [12, 0], delay: stagger(45) });
 *   }, []);
 *   return <section ref={rootRef}>…</section>;
 */

import { useEffect, useRef } from 'react';
import { createScope } from 'animejs';
import { useMotionEnabled } from './useMotionPreferences.js';

export function useAnimeScope(setup, deps = []) {
  const rootRef = useRef(null);
  const motionEnabled = useMotionEnabled();
  const setupRef = useRef(setup);
  setupRef.current = setup;

  useEffect(() => {
    if (!motionEnabled || !rootRef.current) return undefined;
    const scope = createScope({ root: rootRef.current });
    scope.add(() => setupRef.current(scope));
    return () => scope.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motionEnabled, ...deps]);

  return { rootRef, motionEnabled };
}

export default useAnimeScope;
