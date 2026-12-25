"use client";

import { useRef } from "react";
import { saveSide, type Side } from "@/lib/side";

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Both labels are in the page and CSS shows the right one, so the button is
 * correct before React loads and when a stored side is restored.
 */
export function SideSwitch() {
  const wanted = useRef<Side | null>(null);
  const cut = useRef<ViewTransition | null>(null);

  function flip() {
    const root = document.documentElement;
    // The page updates a moment after a cut starts, so a quick second press
    // has to work from the side last asked for, not the side on screen.
    const current = wanted.current ?? (root.dataset.side as Side);
    const next: Side = current === "dark" ? "sweet" : "dark";
    wanted.current = next;
    saveSide(storage(), next);

    const apply = () => { root.dataset.side = next; };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !document.startViewTransition) return apply();

    cut.current?.skipTransition();
    const transition = document.startViewTransition(apply);
    cut.current = transition;
    transition.ready.catch(() => {}); // Rejects when a later press skips this cut.
    transition.finished.finally(() => {
      if (cut.current === transition) cut.current = null;
    });
  }

  return (
    <button type="button" className="switch" data-side-switch onClick={flip}>
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
        <circle cx="10" cy="10" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M16 4 4 16a8.5 8.5 0 0 0 12-12Z" fill="currentColor" />
      </svg>
      <span className="on-sweet"><span className="sr-only">Switch to </span>dark side</span>
      <span className="on-dark"><span className="sr-only">Switch to </span>sweet side</span>
    </button>
  );
}
