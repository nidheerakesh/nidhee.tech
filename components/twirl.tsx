"use client";

import { SideText } from "./side-text";
import type { Side } from "@/lib/side";

const FRAMES = 28;
const COLUMNS = 7;
export const TURN_MS = 1200;
export const TURN_SHEET = "/cake/turn.webp";

let running = 0;
let sheet: HTMLImageElement | undefined;

/** Loads the pictures of the turning cake ahead of the first twirl. */
export function loadTwirl() {
  if (sheet) return;
  sheet = new Image();
  sheet.src = TURN_SHEET;
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Half a turn: the cake's other side comes round to the front. Returns false if the cake is not in view or not ready. */
export function twirl(to: Side): boolean {
  const cake = document.querySelector<HTMLElement>(".cake-shot");
  const stage = cake?.querySelector<HTMLElement>(".cake-turn");
  const box = cake?.getBoundingClientRect();
  loadTwirl();
  if (!cake || !stage || !box || box.bottom < 0 || cake.closest("[data-diving]") || !sheet?.complete || !sheet.naturalWidth) return false;

  cancelAnimationFrame(running);
  // A press part-way through a turn carries on from the angle the cake is at.
  let at = Number(cake.dataset.turning ?? (to === "dark" ? 0 : 1));
  const from = at;
  const goal = to === "dark" ? 1 : 0;
  const length = TURN_MS * Math.max(0.35, Math.abs(goal - from));
  const start = performance.now();
  const show = () => {
    const frame = Math.round(at * (FRAMES - 1));
    stage.style.backgroundPosition = `${((frame % COLUMNS) / (COLUMNS - 1)) * 100}% ${(Math.floor(frame / COLUMNS) / (FRAMES / COLUMNS - 1)) * 100}%`;
    cake.dataset.turning = String(at);
  };
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - start) / length));
    at = from + (goal - from) * ease(t);
    show();
    if (t < 1) running = requestAnimationFrame(step);
    else delete cake.dataset.turning;
  };
  show();
  running = requestAnimationFrame(step);
  return true;
}

/** Says why there is a cake, and turns it. */
export function TwirlButton() {
  return (
    <button type="button" className="twirl" onPointerEnter={loadTwirl} onFocus={loadTwirl} onClick={() => document.querySelector<HTMLButtonElement>("[data-side-switch]")?.click()}>
      <SideText sweet="Twirl the cake" dark="./twirl --back" plain="Twirl the cake to its other side" />
    </button>
  );
}
