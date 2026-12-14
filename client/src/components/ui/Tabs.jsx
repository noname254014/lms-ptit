/**
 * `Tabs` — accessible tab list with arrow-key navigation and an animated
 * underline indicator.
 *
 * The indicator is a single absolutely-positioned span whose `left`/`width`
 * are measured from the active tab button and transitioned with CSS —
 * cheaper and more robust than a JS shared-element animation, and it is
 * automatically neutralised by the `.no-animations` / reduced-motion CSS
 * guards in `index.css`.
 *
 * Usage:
 *   <Tabs value={tab} onChange={setTab} items={[
 *     { id: 'overview', label: 'Tổng quan' },
 *     { id: 'curriculum', label: 'Chương trình' },
 *   ]}>
 *     {tab === 'overview' && <Overview />}
 *     {tab === 'curriculum' && <Curriculum />}
 *   </Tabs>
 *
 * The component renders a proper `role="tablist"` with `role="tab"`
 * children. ←/→ cycle focus between tabs; Home/End jump to first/last.
 */

import { useId, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn.js';

export function Tabs({
  value,
  onChange,
  items = [],
  className,
  fullWidth = false,
  children,
}) {
  const baseId = useId();
  const refs = useRef({});
  const listRef = useRef(null);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  const measure = () => {
    const list = listRef.current;
    const btn = refs.current[value];
    if (!list || !btn) return;
    const listRect = list.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    setIndicator({
      left: btnRect.left - listRect.left,
      width: btnRect.width,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    measure();
    const list = listRef.current;
    if (!list || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, items]);

  const focusTab = (id) => refs.current[id]?.focus();

  const handleKeyDown = (event) => {
    const ids = items.map((it) => it.id);
    const currentIndex = ids.indexOf(value);
    if (currentIndex === -1) return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      const next = ids[(currentIndex + 1) % ids.length];
      onChange?.(next);
      focusTab(next);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const next = ids[(currentIndex - 1 + ids.length) % ids.length];
      onChange?.(next);
      focusTab(next);
    } else if (event.key === 'Home') {
      event.preventDefault();
      onChange?.(ids[0]);
      focusTab(ids[0]);
    } else if (event.key === 'End') {
      event.preventDefault();
      const last = ids[ids.length - 1];
      onChange?.(last);
      focusTab(last);
    }
  };

  return (
    <div className={className}>
      <div
        ref={listRef}
        role="tablist"
        tabIndex={-1}
        aria-orientation="horizontal"
        onKeyDown={handleKeyDown}
        className={cn(
          'relative flex items-center border-b border-border',
          fullWidth ? 'gap-0' : 'gap-1',
        )}
      >
        {items.map((item) => {
          const selected = value === item.id;
          const tabId = `${baseId}-tab-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;
          return (
            <button
              key={item.id}
              ref={(node) => {
                refs.current[item.id] = node;
              }}
              type="button"
              role="tab"
              id={tabId}
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange?.(item.id)}
              className={cn(
                'relative px-4 py-2.5 text-sm font-medium outline-none transition-colors',
                'focus-visible:bg-bg-muted',
                fullWidth && 'flex-1',
                selected
                  ? 'text-text'
                  : 'text-text-muted hover:text-text',
              )}
            >
              {item.label}
            </button>
          );
        })}
        <span
          aria-hidden="true"
          className={cn(
            'absolute -bottom-px h-0.5 bg-primary rounded-full',
            'transition-[left,width] duration-200 ease-out',
            !indicator.ready && 'opacity-0',
          )}
          style={{ left: indicator.left, width: indicator.width }}
        />
      </div>
      {children && (
        <div
          role="tabpanel"
          id={`${baseId}-panel-${value}`}
          aria-labelledby={`${baseId}-tab-${value}`}
          className="pt-4"
        >
          {children}
        </div>
      )}
    </div>
  );
}

export default Tabs;
