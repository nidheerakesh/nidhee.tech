"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** How far a section's layer is out of the cake: 0 off screen, 1 with the section centred. */
export function sectionShift(top: number, height: number, viewport: number): number {
  const distance = Math.abs(top + height / 2 - viewport / 2);
  return Math.max(0, 1 - distance / ((height + viewport) / 2));
}

/** Moves the server-drawn cake as the page scrolls. It never touches the scroll itself. */
export function CakeStage({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cake = stage.current;
    if (!cake) return;
    const layers = [...cake.querySelectorAll<SVGAElement>("a[data-layer]")].flatMap((link) => {
      const id = link.dataset.layer!;
      const section = document.getElementById(id);
      const slab = cake.querySelector<SVGGElement>(`g[data-layer="${id}"]`);
      return section && slab ? [{ link, slab, section }] : [];
    });
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const draw = () => {
      frame = 0;
      // The reading line sits in the upper part of the screen. At the very end of the
      // page it can go no further, so the linked section wins if it is on screen.
      const line = Math.min(innerHeight / 2, 360);
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      const linked = layers.find(({ section }) => `#${section.id}` === location.hash);
      const linkedTop = linked?.section.getBoundingClientRect().top ?? -1;
      const last = atEnd ? (linked && linkedTop >= 0 && linkedTop < innerHeight ? linked : layers.at(-1)) : undefined;
      for (const layer of layers) {
        const { link, slab, section } = layer;
        const { top, bottom, height } = section.getBoundingClientRect();
        const active = last ? layer === last : top <= line && bottom > line;
        const shift = active && !still.matches ? Math.min(1, sectionShift(top, height, innerHeight) * 2) : 0;
        for (const el of [link, slab]) el.style.setProperty("--shift", shift.toFixed(3));
        if (active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
    };
    const queue = () => { frame ||= requestAnimationFrame(draw); };

    draw();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    still.addEventListener("change", queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      still.removeEventListener("change", queue);
    };
  }, []);

  return <div ref={stage} className="stage">{children}</div>;
}
