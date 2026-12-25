export const clamp = (n: number) => Math.min(1, Math.max(0, n));

const ZOOM = 22;

/** Where the camera is at each point of the opening dive. `progress` runs from 0 to 1. */
export function camera(progress: number) {
  const p = clamp(progress);
  return {
    scale: ZOOM ** p, // Growing by a steady ratio looks like a steady speed.
    pull: clamp(p * 1.8), // How far the entry point has moved to the middle of the screen.
    text: clamp(1 - p * 4),
    cover: clamp((p - 0.55) / 0.35),
  };
}

/** Bare sponge between two drips, as a share of the picture's width and height. Printed by art/cake.py. */
export const ENTRY = { x: 0.57348, y: 0.33456 };

/** How much tighter each picture is cropped. They share one camera, so each sits exactly inside the last. */
export const SHOTS = [["cake", 1], ["near", 2.5], ["close", 6]] as const;
