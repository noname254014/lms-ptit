/**
 * `MotionProvider` — kept for API compatibility at the app root.
 *
 * The motion engine is now Anime.js v5. There is no global MotionConfig
 * equivalent; instead every animation call site gates on
 * `useMotionEnabled()` (in-app `preferences.animations` toggle +
 * `prefers-reduced-motion` media query). CSS keyframes/transitions are
 * still short-circuited by the `.no-animations` class in `index.css`.
 *
 * This component remains a pass-through so `App.jsx` needs no change.
 */

export function MotionProvider({ children }) {
  return children;
}

export default MotionProvider;
