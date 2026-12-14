/**
 * `useMotionPresence(open, motion)` — shared enter/exit lifecycle for
 * overlay components (Modal, Drawer, Popover panels).
 *
 * Replaces Framer Motion's `AnimatePresence`:
 *   - `open` false→true  : mount, run `motion.enterPanel` / `enterOverlay`.
 *   - `open` true→false  : run `motion.exitPanel` / `exitOverlay`, then
 *                          unmount on complete (with a safety timeout so a
 *                          stuck animation can never trap the UI).
 *   - reopen during exit : pending exit animations are cancelled and the
 *                          enter animation restarts cleanly.
 *   - reduced motion     : `mounted` mirrors `open` instantly, no anims.
 *
 * `motion` params (Anime.js v5):
 *   { enterPanel, enterOverlay, exitPanel, exitOverlay, duration }
 * Attach the returned refs: `rootRef` (positioning context), `overlayRef`
 * (backdrop), `panelRef` (the dialog surface that receives focus trap).
 */

import { useEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import { useMotionEnabled } from './useMotionPreferences.js';

export function useMotionPresence(open, motion = {}) {
  const [mounted, setMounted] = useState(open);
  const rootRef = useRef(null);
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const motionEnabled = useMotionEnabled();
  const animsRef = useRef([]);

  const cancelAnims = () => {
    for (const a of animsRef.current) a?.cancel?.();
    animsRef.current = [];
  };

  // Track latest motion config without retriggering effects.
  const motionRef = useRef(motion);
  motionRef.current = motion;

  useEffect(() => {
    if (open) {
      setMounted(true);
      return undefined;
    }
    if (!mounted) return undefined;

    cancelAnims();
    const { exitPanel, exitOverlay, duration = 200 } = motionRef.current;

    if (!motionEnabled || (!exitPanel && !exitOverlay)) {
      setMounted(false);
      return undefined;
    }

    let pending = 0;
    const targets = [];
    if (exitPanel && panelRef.current) targets.push([panelRef.current, exitPanel]);
    if (exitOverlay && overlayRef.current) targets.push([overlayRef.current, exitOverlay]);
    if (targets.length === 0) {
      setMounted(false);
      return undefined;
    }

    pending = targets.length;
    const finish = () => setMounted(false);
    const safety = setTimeout(finish, duration + 200);
    for (const [el, params] of targets) {
      const anim = animate(el, { ...params, onComplete: () => { pending -= 1; if (pending <= 0) finish(); } });
      animsRef.current.push(anim);
    }
    return () => clearTimeout(safety);
  }, [open, mounted, motionEnabled]);

  // Enter animation once mounted and open.
  useEffect(() => {
    if (!mounted || !open || !motionEnabled) return;
    cancelAnims();
    const { enterPanel, enterOverlay } = motionRef.current;
    if (enterPanel && panelRef.current) {
      animsRef.current.push(animate(panelRef.current, enterPanel));
    }
    if (enterOverlay && overlayRef.current) {
      animsRef.current.push(animate(overlayRef.current, enterOverlay));
    }
    return cancelAnims;
  }, [mounted, open, motionEnabled]);

  useEffect(() => cancelAnims, []);

  return { mounted, rootRef, overlayRef, panelRef };
}

export default useMotionPresence;
