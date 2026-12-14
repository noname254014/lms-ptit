/**
 * `Reveal` — scroll-triggered fade-up wrapper for landing-page sections.
 *
 * Anime.js v5 implementation: a single IntersectionObserver fires one
 * `animate()` per element the first time it enters the viewport
 * (`rootMargin` offset so the reveal starts slightly early). With
 * `once: false` the observer stays alive and re-arms the animation.
 *
 * Reduced motion / in-app "Reduce animations": `useMotionEnabled()` is
 * false → the element renders in its final state and no observer is
 * created, so content is never stuck hidden.
 *
 * Usage:
 *   <Reveal as="section" delay={100}>...</Reveal>
 *   <Reveal y={32} once={false}>...</Reveal>
 */

import { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { useMotionEnabled } from '../../motion/index.js';

export function Reveal({
  as = 'div',
  children,
  delay = 0,
  duration = 320,
  y = 16,
  once = true,
  margin = '-80px',
  className,
  ...rest
}) {
  const ref = useRef(null);
  const motionEnabled = useMotionEnabled();

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (!motionEnabled) {
      el.style.opacity = '';
      el.style.transform = '';
      return undefined;
    }

    let revealed = false;
    let anim = null;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (revealed && once) continue;
          revealed = true;
          anim = animate(el, {
            opacity: [0, 1],
            y: [y, 0],
            duration,
            delay,
            ease: 'out(3)',
          });
          if (once) io.disconnect();
        }
      },
      { rootMargin: margin },
    );

    // Start hidden only while motion is enabled, so reduced-motion users
    // (and no-JS) always see final content.
    el.style.opacity = '0';
    el.style.transform = `translateY(${y}px)`;
    io.observe(el);

    return () => {
      io.disconnect();
      anim?.cancel();
      el.style.opacity = '';
      el.style.transform = '';
    };
  }, [motionEnabled, delay, duration, y, once, margin]);

  const Tag = as;
  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  );
}

export default Reveal;
