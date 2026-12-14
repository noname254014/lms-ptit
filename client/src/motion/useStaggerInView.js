/**
 * `useStaggerInView(rootRef, options)` — IntersectionObserver-driven
 * staggered entrance for lists/grids (replaces Framer Motion
 * `whileInView` + `variants` + `staggerChildren`).
 *
 * On first intersection, every element matching `selector` inside
 * `rootRef` animates `opacity 0→1` + `translateY` with `stagger()`.
 * Elements are pre-hidden only while motion is enabled, so reduced-motion
 * users always see final content.
 *
 * Pass `deps` (e.g. the fetched data array) so the observer re-arms when
 * async content lands after mount.
 */

import { useEffect } from 'react';
import { animate, stagger } from 'animejs';
import { useMotionEnabled } from './useMotionPreferences.js';
import { durations, staggerNormal } from './motionTokens.js';

export function useStaggerInView(
  rootRef,
  {
    selector = '[data-reveal]',
    once = true,
    margin = '-60px',
    y = 14,
    distance = staggerNormal,
    duration = durations.base,
    deps = [],
  } = {},
) {
  const motionEnabled = useMotionEnabled();

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !motionEnabled) return undefined;

    const items = Array.from(root.querySelectorAll(selector));
    if (items.length === 0) return undefined;

    for (const el of items) {
      el.style.opacity = '0';
      el.style.transform = `translateY(${y}px)`;
    }

    let anim = null;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          anim = animate(items, {
            opacity: [0, 1],
            y: [y, 0],
            duration,
            delay: stagger(distance, { from: 'first' }),
            ease: 'out(3)',
          });
          if (once) io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(root);

    return () => {
      io.disconnect();
      anim?.cancel();
      for (const el of items) {
        el.style.opacity = '';
        el.style.transform = '';
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motionEnabled, once, margin, y, distance, duration, selector, ...deps]);
}

export default useStaggerInView;
