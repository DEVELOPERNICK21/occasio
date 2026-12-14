/**
 * The two entrance games of the pre-wedding invitations, kept free of the browser so they can be
 * tested: pressing the henna until it is deep, and playing the dhol.
 */

/** How long a finger has to stay on the hands to take the henna from fresh to deep. */
export const HOLD_MS = 1600;
/** A press shorter than this is a tap, and is worth a good step of its own. */
export const TAP_MS = 220;
export const TAP_STEP = 0.34;
export const BEATS_TO_OPEN = 3;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** The depth after the finger has stayed down for `ms` more. */
export function held(depth: number, ms: number): number {
  return clamp(depth + Math.max(0, ms) / HOLD_MS);
}

/** The depth once the finger lifts: three quick taps get there too, so nobody is left holding. */
export function released(depth: number, pressedMs: number): number {
  return pressedMs < TAP_MS ? clamp(depth + TAP_STEP) : depth;
}

/** The first letter of a name, whole even when it is written outside the basic plane. */
export function initialOf(name: string): string {
  return Array.from(name.trim())[0]?.toUpperCase() ?? '';
}
