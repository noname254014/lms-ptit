/**
 * Central motion tokens for the Anime.js v5 motion system.
 *
 * All durations are MILLISECONDS (Anime.js v5 unit). Do not mix with
 * seconds — that was a Framer Motion convention.
 *
 * Rules (docs/ANIMEJS_EXPERT_IMPLEMENTATION_PROMPT.md §D.2):
 *  - Business interactions stay ≤ 280ms so nothing blocks the user.
 *  - No long decorative sequences on task-heavy pages (quiz, lesson).
 */

export const durations = {
  instant: 100, // pressed state, tiny feedback
  fast: 160, // icon, toggle, small menu
  base: 240, // button, tab, input feedback, card
  panel: 300, // drawer, large popover, modal
  page: 340, // page entrance, layout section
  editorial: 560, // hero intro only — never for tasks
};

export const staggerTight = 24; // very small groups (icons)
export const staggerNormal = 45; // cards / small grids
export const staggerWide = 70; // sparse public groups

/**
 * Easing language — keep curves consistent across the app.
 * Anime.js v5 accepts named eases like 'out(3)' or cubic-bezier().
 */
export const eases = {
  enter: 'out(3)', // entrances: decisive, fast settle
  exit: 'in(2)', // exits: accelerate away
  standard: 'inOut(2)', // layout / shared-element moves
  smooth: 'out(2)',
};
