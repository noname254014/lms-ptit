/**
 * `Drawer` — side-panel overlay (left / right / bottom). Used for mobile
 * filter panels, course curriculum sidebar, and admin sidebar collapse.
 *
 * Same a11y rules as `Modal` (focus trap, scroll lock, Esc to close,
 * `role="dialog"` + `aria-modal`) — a Drawer is just a dialog that slides
 * from an edge instead of fading in centered.
 *
 * Animation: Anime.js v5 via `useMotionPresence` — scrim fades, panel
 * slides in from its edge and back out on close.
 */

import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn.js';
import { useFocusTrap } from '../../hooks/useFocusTrap.js';
import { useScrollLock } from '../../hooks/useScrollLock.js';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';
import { useMotionPresence, overlayIn, drawerIn } from '../../motion/index.js';
import { durations, eases } from '../../motion/motionTokens.js';
import { Icon } from './Icon.jsx';
import { IconButton } from './IconButton.jsx';

const SIDE_CLASSES = {
  left: 'left-0 top-0 h-full w-full max-w-sm border-r',
  right: 'right-0 top-0 h-full w-full max-w-sm border-l',
  bottom: 'left-0 right-0 bottom-0 w-full max-h-[80vh] border-t rounded-t-xl',
};

const drawerMotion = (side) => ({
  duration: durations.panel,
  enterOverlay: overlayIn({ duration: durations.fast }),
  enterPanel: drawerIn(side),
  exitOverlay: { opacity: [1, 0], duration: durations.fast, ease: eases.exit },
  exitPanel: {
    opacity: [1, 0],
    duration: durations.panel,
    ease: eases.exit,
    ...(side === 'bottom' ? { y: [0, '100%'] } : side === 'left' ? { x: [0, '-100%'] } : { x: [0, '100%'] }),
  },
});

export function Drawer({
  open,
  onClose,
  side = 'right',
  title,
  showCloseButton = true,
  closeOnOverlayClick = true,
  className,
  children,
  footer,
}) {
  const titleId = title ? 'drawer-title' : undefined;

  const { mounted, overlayRef, panelRef } = useMotionPresence(open, drawerMotion(side));

  useScrollLock(mounted);
  useFocusTrap(panelRef, mounted);
  useEscapeKey(onClose, mounted);

  if (typeof document === 'undefined' || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-100">
      {/*
        Backdrop is rendered as a presentational <div> (not a <button>)
        on purpose. A second "Close drawer" button on top of the X in
        the header doubled the AT entry list and made the panel read
        as having two close affordances. Closing on overlay click is
        still supported via the click handler — keyboard / screen
        reader users get the same behaviour through Esc + the visible
        X button inside the focus trap.
      */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        onClick={closeOnOverlayClick ? onClose : undefined}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'absolute bg-bg border-border shadow-lg flex flex-col',
          SIDE_CLASSES[side],
          className,
        )}
      >
        {(title || showCloseButton) && (
          <header className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border shrink-0">
            {title ? (
              <h2 id={titleId} className="text-base font-semibold text-text">
                {title}
              </h2>
            ) : (
              <span />
            )}
            {showCloseButton && (
              <IconButton aria-label="Đóng ngăn kéo" onClick={onClose}>
                <Icon name="X" size={18} />
              </IconButton>
            )}
          </header>
        )}
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && (
          <footer className="px-5 py-4 border-t border-border bg-bg-subtle shrink-0">
            {footer}
          </footer>
        )}
      </aside>
    </div>,
    document.body,
  );
}

export default Drawer;
