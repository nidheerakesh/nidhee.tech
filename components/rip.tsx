"use client";

import { useEffect } from "react";
import { FIBRE, SHADOW, kept, lift, strip } from "@/lib/tear";

/** Scrolling tears the cover page off and shows the first page under it. Without this the cover simply scrolls away. */
export function Rip() {
  useEffect(() => {
    const scene = document.querySelector<HTMLElement>(".scene");
    const cover = scene?.querySelector<HTMLElement>(".cover");
    const [shade, fibre] = scene?.querySelectorAll<HTMLElement>(".edge") ?? [];
    const under = document.getElementById("projects");
    if (!scene || !cover || !shade || !fibre || !under) return;
    let frame = 0;

    const distance = () => parseFloat(getComputedStyle(scene, "::after").height) || 0;
    const measure = () => {
      const header = document.querySelector<HTMLElement>(".site-header:not([data-tall])")?.offsetHeight ?? 0;
      // A cover taller than the screen scrolls to its end before it starts to tear.
      scene.style.setProperty("--stick", `${Math.min(header, innerHeight - cover.offsetHeight)}px`);
      draw();
    };
    const start = () => scene.offsetTop - parseFloat(getComputedStyle(cover.parentElement!).top);

    function draw() {
      cancelAnimationFrame(frame);
      const far = distance();
      const t = far ? Math.min(1, Math.max(0, (scrollY - start()) / (far * 0.92))) : 0;
      const parts = [cover!, shade!, fibre!];
      scene!.toggleAttribute("data-ripping", t > 0 && t < 1);
      scene!.toggleAttribute("data-ripped", t === 1);
      if (t === 0 || t === 1) return parts.forEach((el) => { el.style.clipPath = ""; el.style.transform = ""; });
      const w = cover!.offsetWidth, h = cover!.offsetHeight, move = lift(w, t);
      cover!.style.clipPath = kept(w, h, t);
      shade!.style.clipPath = strip(w, h, t, 0, SHADOW);
      fibre!.style.clipPath = strip(w, h, t, -1, FIBRE);
      for (const el of parts) el.style.transform = move;
    }
    const scroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };

    // Tabbing to something under the cover, or back onto it, moves the page to where it can be seen.
    const focus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (!distance() || !target.matches(":focus-visible")) return;
      if (cover.contains(target) && scrollY > start()) scrollTo({ top: 0, behavior: "instant" });
      if (under.contains(target) && scrollY < start() + distance() * 0.92) scrollTo({ top: start() + distance(), behavior: "instant" });
    };

    const watch = new ResizeObserver(measure);
    watch.observe(cover);
    addEventListener("resize", measure);
    addEventListener("sidechange", measure);
    addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("focusin", focus);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      removeEventListener("resize", measure);
      removeEventListener("sidechange", measure);
      removeEventListener("scroll", scroll);
      document.removeEventListener("focusin", focus);
    };
  }, []);
  return null;
}

/** Another way to tear the page to its other side, beside the line about the cake. */
export function TearButton({ children }: { children: React.ReactNode }) {
  return <button type="button" className="tear" onClick={() => document.querySelector<HTMLButtonElement>("[data-side-switch]")?.click()}>{children}</button>;
}
