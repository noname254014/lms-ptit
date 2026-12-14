/**
 * `PageTransition` — animated wrapper for the routed `<Outlet />`.
 *
 * Mounted once inside each layout around the router outlet. Anime.js v5
 * implementation: a keyed `Page` component runs a short fade-up entrance
 * on mount. There is intentionally NO exit animation — keeping the old
 * page mounted while animating out adds lifecycle complexity and delays
 * navigation; a clean entrance on the new page reads better and is what
 * the motion spec recommends.
 *
 * Reduced motion: `useMotionEnabled()` false → no animation, content is
 * visible immediately.
 */

import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { animate } from 'animejs';
import { useMotionEnabled } from '../../motion/index.js';
import { durations } from '../../motion/motionTokens.js';

function Page({ children }) {
  const ref = useRef(null);
  const motionEnabled = useMotionEnabled();

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!motionEnabled) return undefined;

    const anim = animate(el, {
      opacity: [0, 1],
      y: [8, 0],
      duration: durations.page,
      ease: 'out(3)',
    });
    return () => anim.cancel();
  }, [motionEnabled]);

  return (
    <div ref={ref} className="min-h-full">
      {children}
    </div>
  );
}

export function PageTransition({ children }) {
  const location = useLocation();
  return <Page key={location.pathname}>{children}</Page>;
}

export default PageTransition;
