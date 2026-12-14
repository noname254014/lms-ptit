/**
 * `Accordion` — collapsible section list. Supports single-open or
 * multi-open mode (`type="single" | "multiple"`).
 *
 * Used by: course curriculum (sections collapse to lesson lists), FAQ
 * blocks on the landing page, settings groupings.
 *
 * Animation: Anime.js v5 — each panel animates `height` between 0 and
 * its measured content height, then relaxes to `height: auto`. Panels
 * stay mounted during the exit tween, then unmount. Reduced motion
 * mounts/unmounts instantly with no inline height.
 *
 * Accessibility: each header is a real `<button>` with `aria-expanded`
 * and `aria-controls` pointing at its panel id, matching the WAI-ARIA
 * Disclosure pattern (we intentionally do NOT use the deprecated
 * accordion-pattern keyboard shortcuts beyond Tab — most users expect
 * disclosure semantics).
 */

import { useEffect, useId, useRef, useState } from 'react';
import { animate } from 'animejs';
import { cn } from '../../utils/cn.js';
import { useMotionEnabled } from '../../motion/index.js';
import { durations, eases } from '../../motion/motionTokens.js';
import { Icon } from './Icon.jsx';

function AccordionPanel({ id, labelledBy, open, children }) {
  const panelRef = useRef(null);
  const contentRef = useRef(null);
  const [mounted, setMounted] = useState(open);
  const motionEnabled = useMotionEnabled();

  // Open → mount (enter animation runs in the effect below).
  // Close → animate height to 0, then unmount.
  useEffect(() => {
    if (open) {
      setMounted(true);
      return undefined;
    }
    if (!mounted) return undefined;

    const el = panelRef.current;
    if (!motionEnabled || !el) {
      setMounted(false);
      return undefined;
    }

    const from = el.offsetHeight;
    if (from <= 0) {
      setMounted(false);
      return undefined;
    }
    el.style.height = `${from}px`;
    const anim = animate(el, {
      height: [from, 0],
      opacity: [1, 0],
      duration: durations.base,
      ease: eases.exit,
      onComplete: () => setMounted(false),
    });
    return () => anim.cancel();
  }, [open, mounted, motionEnabled]);

  // Enter: expand 0 → measured height, then relax to auto.
  useEffect(() => {
    if (!mounted || !open) return;
    const el = panelRef.current;
    const content = contentRef.current;
    if (!el || !content) return;

    if (!motionEnabled) {
      el.style.height = '';
      el.style.opacity = '';
      return;
    }

    const target = content.offsetHeight;
    el.style.height = '0px';
    el.style.opacity = '0';
    const anim = animate(el, {
      height: [0, target],
      opacity: [0, 1],
      duration: durations.base,
      ease: eases.enter,
      onComplete: () => {
        el.style.height = 'auto';
        el.style.opacity = '';
      },
    });
    return () => anim.cancel();
  }, [mounted, open, motionEnabled]);

  if (!mounted) return null;

  return (
    <div
      ref={panelRef}
      id={id}
      role="region"
      aria-labelledby={labelledBy}
      className="overflow-hidden"
    >
      <div ref={contentRef} className="px-5 pb-4 pt-1 text-sm text-text-muted">
        {children}
      </div>
    </div>
  );
}

export function Accordion({
  items = [],
  type = 'single',
  defaultOpen,
  className,
}) {
  const baseId = useId();
  const [openIds, setOpenIds] = useState(() => {
    if (Array.isArray(defaultOpen)) return new Set(defaultOpen);
    if (defaultOpen != null) return new Set([defaultOpen]);
    return new Set();
  });

  const toggle = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (type === 'single') {
        if (next.has(id)) next.delete(id);
        else {
          next.clear();
          next.add(id);
        }
      } else if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className={cn('divide-y divide-border border border-border rounded-xl overflow-hidden bg-bg-subtle', className)}>
      {items.map((item) => {
        const isOpen = openIds.has(item.id);
        const headerId = `${baseId}-header-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;
        return (
          <div key={item.id}>
            <button
              type="button"
              id={headerId}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(item.id)}
              className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-medium text-text hover:bg-bg-muted transition-colors"
            >
              <span className="flex-1">{item.title}</span>
              {item.meta && (
                <span className="text-xs text-text-muted">{item.meta}</span>
              )}
              <Icon
                name="ChevronDown"
                size={18}
                className={cn(
                  'shrink-0 text-text-muted transition-transform duration-200',
                  isOpen && 'rotate-180',
                )}
              />
            </button>
            <AccordionPanel id={panelId} labelledBy={headerId} open={isOpen}>
              {item.content}
            </AccordionPanel>
          </div>
        );
      })}
    </div>
  );
}

export default Accordion;
