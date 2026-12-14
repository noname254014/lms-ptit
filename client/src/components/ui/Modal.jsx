/**
 * `Modal` — accessible dialog rendered into a document-level portal.
 *
 * Hard requirements (WAI-ARIA Modal Dialog Pattern):
 *   1. `role="dialog"` + `aria-modal="true"`.
 *   2. Focus trap inside the dialog while open (`useFocusTrap`).
 *   3. Body scroll locked while open (`useScrollLock`).
 *   4. `Esc` closes the dialog (`useEscapeKey`).
 *   5. Backdrop click closes (configurable via `closeOnOverlayClick`).
 *   6. Title is exposed via `aria-labelledby`.
 *
 * Animation: Anime.js v5 via `useMotionPresence` — overlay fades, panel
 * scales/rises in and out. Reduced motion unmounts instantly.
 *
 * Sizing: `size` prop maps to a max-width, defaulting to `md` (good for
 * confirmation flows). Use `lg`/`xl` for forms.
 */

import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn.js';
import { useFocusTrap } from '../../hooks/useFocusTrap.js';
import { useScrollLock } from '../../hooks/useScrollLock.js';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';
import { useMotionPresence, overlayIn, panelIn } from '../../motion/index.js';
import { durations, eases } from '../../motion/motionTokens.js';
import { Icon } from './Icon.jsx';
import { IconButton } from './IconButton.jsx';

const SIZE_CLASSES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-[95vw] max-h-[95vh]',
};

const MODAL_MOTION = {
  duration: durations.panel,
  enterOverlay: overlayIn({ duration: durations.fast }),
  enterPanel: panelIn(),
  exitOverlay: { opacity: [1, 0], duration: durations.fast, ease: eases.exit },
  exitPanel: { opacity: [1, 0], scale: [1, 0.97], y: [0, 8], duration: durations.panel, ease: eases.exit },
};

export function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  closeOnOverlayClick = true,
  showCloseButton = true,
  initialFocusRef,
  className,
  footer,
  children,
}) {
  const titleId = title ? 'modal-title' : undefined;
  const descId = description ? 'modal-desc' : undefined;

  const { mounted, overlayRef, panelRef } = useMotionPresence(open, MODAL_MOTION);

  useScrollLock(mounted);
  useFocusTrap(panelRef, mounted);
  useEscapeKey(onClose, mounted);

  if (typeof document === 'undefined' || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={closeOnOverlayClick ? onClose : undefined}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
        className={cn(
          'relative w-full bg-bg border border-border rounded-xl shadow-lg',
          'flex flex-col max-h-[90vh] overflow-hidden',
          SIZE_CLASSES[size],
          className,
        )}
      >
        {(title || showCloseButton) && (
          <header className="flex items-start justify-between gap-4 px-6 pt-5 pb-3 border-b border-border">
            <div className="flex-1 min-w-0">
              {title && (
                <h2
                  id={titleId}
                  className="text-lg font-semibold text-text"
                >
                  {title}
                </h2>
              )}
              {description && (
                <p
                  id={descId}
                  className="text-sm text-text-muted mt-0.5"
                >
                  {description}
                </p>
              )}
            </div>
            {showCloseButton && (
              <IconButton
                aria-label="Đóng hộp thoại"
                onClick={onClose}
                ref={initialFocusRef}
              >
                <Icon name="X" size={18} />
              </IconButton>
            )}
          </header>
        )}
        <div className="flex-1 overflow-y-auto px-6 py-4">{children}</div>
        {footer && (
          <footer className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border bg-bg-subtle">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default Modal;
