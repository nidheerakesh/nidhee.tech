"use client";

import { SideText } from "./side-text";
import { reel } from "@/lib/reel";
import type { Side } from "@/lib/side";

const TURN_MS = 1300;

let running = 0;
const front = () => (document.documentElement.dataset.side === "dark" ? 1 : 0);

/** Loads the turning cake ahead of the first twirl. */
export function loadTwirl() {
  void reel("turn")?.load(front());
}

/** Half a turn: the cake's other side comes round to the front. Returns false if the cake is not in view or not ready. */
export function twirl(to: Side): boolean {
  const cake = document.querySelector<HTMLElement>(".cake-shot");
  const stage = cake?.querySelector<HTMLCanvasElement>(".cake-turn");
  const box = cake?.getBoundingClientRect();
  const turn = reel("turn");
  loadTwirl();
  if (!cake || !stage || !box || box.bottom < 0 || cake.closest("[data-diving]") || !turn?.ready) return false;

  cancelAnimationFrame(running);
  // A press part-way through a turn carries on from the angle the cake is at.
  let at = Number(cake.dataset.turning ?? (to === "dark" ? 0 : 1));
  const from = at;
  const goal = to === "dark" ? 1 : 0;
  const length = TURN_MS * Math.max(0.35, Math.abs(goal - from));
  const start = performance.now();
  const show = () => {
    const picture = turn.at(at)?.picture;
    if (picture) {
      // Setting the size also wipes the last picture.
      stage.width = picture.width;
      stage.height = picture.height;
      stage.getContext("2d")?.drawImage(picture, 0, 0);
    }
    cake.dataset.turning = String(at);
    // The doll spins on the spot with it, and has changed her outfit by the time she faces us again.
    const spin = Math.min(1, Math.max(0, (at - 0.2) / 0.6));
    cake.dataset.doll = spin < 0.5 ? "sweet" : "dark";
    cake.style.setProperty("--spin", Math.max(0.12, Math.abs(Math.cos(Math.PI * spin))).toFixed(3));
    cake.style.setProperty("--hop", Math.sin(Math.PI * spin).toFixed(3));
  };
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - start) / length));
    at = from + (goal - from) * t; // The wind-up, the turn and the settle are in the pictures.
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
      <SideText sweet="Twirl the cake" dark="./twirl --sweet" plain="Twirl the cake to its other side" />
    </button>
  );
}
