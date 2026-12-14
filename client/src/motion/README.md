# Motion system (Anime.js v5)

Single motion engine for the LMS frontend. Replaces Framer Motion.

## Rules

- **Engine:** `animejs@5.0.1` (exact pin). v5 API only — `animate()`,
  `createTimeline()`, `stagger()`, `createScope()`, `onScroll()`. No legacy
  `anime({ targets })` syntax.
- **Units:** durations are **milliseconds**.
- **Transforms:** use `x`, `y`, `scale`, `rotate`, `opacity`. Prefer
  transform/opacity; colors/borders stay in CSS transitions.
- **Lifecycle:** component animations live inside `useAnimeScope()` which
  wraps `createScope({ root })` and reverts on unmount — StrictMode safe,
  no leaks. One-off DOM animations (e.g. `Reveal`) manage their own
  IntersectionObserver + cleanup.
- **Preference gate:** `useMotionEnabled()` = `preferences.animations &&
  !prefersReducedMotion`. When false, render final state immediately — no
  hidden-until-animated content, no observers.
- **No per-frame React state.** `onUpdate`/`onComplete` only for minimal
  side effects; never analytics per frame.
- **CSS first:** hover/focus rings, color transitions → CSS. Anime.js for
  enter/exit, stagger, scroll reveals, panels.

## Files

| File | Purpose |
|---|---|
| `motionTokens.js` | durations (ms), stagger spacing, easing language |
| `motionPresets.js` | `animate()` param presets (fadeUpIn, panelIn, drawerIn…) |
| `useMotionPreferences.js` | `useMotionEnabled()` — OS + in-app toggle |
| `useAnimeScope.js` | `createScope` React bridge with cleanup |

## Component mapping (Framer Motion → Anime.js)

| Old | New |
|---|---|
| `motion.div initial/animate` | `useAnimeScope` + `animate(el, preset)` |
| `AnimatePresence` exit | Panel enter/exit helpers; exit kept only where lifecycle supports it (Modal/Drawer keep mounted-while-open pattern) |
| `whileInView` | `Reveal` (IntersectionObserver) or `onScroll` for landing |
| `variants` + `staggerChildren` | `staggerChildrenIn()` with `stagger()` |
| `layoutId` (Tabs indicator) | CSS transition on transform, or `animate()` on active change |
| `whileHover/whileTap` | CSS transitions / short `animate()` on pointer events |
