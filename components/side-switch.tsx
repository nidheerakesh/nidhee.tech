"use client";

import { useEffect, useRef } from "react";
import { saveSide, type Side } from "@/lib/side";
import { twirl } from "./twirl";

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Text runs to different heights on each side, so hold the line being read where it is. */
function keepPlace(change: () => void) {
  if (scrollY === 0) return change();
  const top = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
  const anchor = [...document.querySelectorAll("main :is(h1, h2, h3, p, li, dt, dd)")].find((el) => {
    const box = el.getBoundingClientRect();
    return box.height > 0 && box.top >= top;
  });
  const before = anchor?.getBoundingClientRect().top ?? 0;
  change();
  const after = anchor?.getBoundingClientRect().top ?? 0;
  scrollBy({ top: after - before, behavior: "instant" });
}

/**
 * Both labels are in the page and CSS shows the right one, so the button is
 * correct before React loads and when a stored side is restored.
 */
export function SideSwitch() {
  const wanted = useRef<Side | null>(null);
  const cut = useRef<ViewTransition | null>(null);

  // While a cut is running the browser sends every click to <html>, so pass it on to what was clicked.
  useEffect(() => {
    const forward = (event: MouseEvent) => {
      if (!cut.current || event.target !== document.documentElement) return;
      const { clientX: x, clientY: y } = event;
      const hit = [...document.querySelectorAll<HTMLElement | SVGAElement>("a, button")].find((el) => {
        const box = el.getBoundingClientRect();
        return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
      });
      hit?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: x, clientY: y }));
    };
    addEventListener("click", forward);
    return () => removeEventListener("click", forward);
  }, []);

  function flip() {
    const root = document.documentElement;
    // The page updates a moment after a cut starts, so a quick second press
    // has to work from the side last asked for, not the side on screen.
    const current = wanted.current ?? (root.dataset.side as Side);
    const next: Side = current === "dark" ? "sweet" : "dark";
    wanted.current = next;
    saveSide(storage(), next);

    const apply = () => keepPlace(() => {
      root.dataset.side = next;
      dispatchEvent(new Event("sidechange")); // The opening re-measures before the page is held in place.
    });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return apply();
    twirl(next);
    if (!document.startViewTransition) return apply();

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
