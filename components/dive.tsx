"use client";

import { useEffect } from "react";
import { loadTwirl } from "./twirl";
import { camera, clamp, ENTRY } from "@/lib/dive";

const DEPTH_MM = 240;
const PICTURES = ["cake", "near", "close", "sponge-a", "sponge-b", "seam", "gauge", "foot"];

/**
 * Drives everything that follows the scroll: the opening dive, the drifting crumbs and the mini cake.
 * It reads the scroll position and never changes it. Without it the page is complete, just still.
 */
export function Dive() {
  useEffect(() => {
    const $ = <T extends Element>(selector: string) => document.querySelector<T>(selector);
    const scene = $<HTMLElement>(".scene");
    const frame = $<HTMLElement>(".scene-frame");
    const world = $<HTMLElement>(".scene-cake");
    const text = $<HTMLElement>(".hero");
    const cover = $<HTMLElement>(".scene-cover");
    const cake = $<HTMLElement>(".cake-shot");
    const gauge = $<HTMLElement>(".gauge");
    const berry = $<HTMLElement>(".gauge-berry");
    const depth = $<HTMLElement>(".gauge-depth");
    if (!scene || !frame || !world || !text || !cover || !cake || !gauge || !berry || !depth) return;

    const slabs = [...document.querySelectorAll<HTMLElement>(".slab")].map((slab) => ({
      slab,
      link: gauge.querySelector<HTMLAnchorElement>(`a[href="#${slab.id}"]`)!,
      drifting: [...slab.querySelectorAll<HTMLElement>("[data-drift]")].map((el) => ({ el, rate: Number(el.dataset.drift) })),
    }));
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let entry = { x: 0, y: 0 };
    let middle = { x: 0, y: 0 };
    let queued = 0;

    const measure = () => {
      world.style.transform = "";
      // Enlarged text can outgrow one screen. Then the opening scrolls normally instead.
      scene.removeAttribute("data-flat");
      if (text.scrollHeight > frame.clientHeight || frame.scrollHeight > frame.clientHeight + 40) scene.setAttribute("data-flat", "");
      const box = frame.getBoundingClientRect();
      const shot = cake.getBoundingClientRect();
      const from = world.getBoundingClientRect();
      entry = { x: shot.left + shot.width * ENTRY.x - from.left, y: shot.top + shot.height * ENTRY.y - from.top };
      middle = { x: box.left + box.width / 2 - from.left, y: box.top + box.height / 2 - from.top };
      draw();
    };

    const draw = () => {
      queued = 0;
      // The first layer slides up over the end of the dive, so that stretch is not part of it.
      const room = scene.offsetHeight - frame.offsetHeight + parseFloat(getComputedStyle(scene).marginBottom) + innerHeight * 0.1;
      const at = scene.getBoundingClientRect().top;
      const top = parseFloat(getComputedStyle(frame).top) || 0;
      const dive = still.matches || getComputedStyle(frame).position !== "sticky" ? 0 : clamp((Math.min(top, at + scrollY) - at) / room);
      const { scale, pull, text: shown, cover: covered } = camera(dive);
      const x = entry.x + (middle.x - entry.x) * pull - entry.x * scale;
      const y = entry.y + (middle.y - entry.y) * pull - entry.y * scale;
      world.style.transform = dive ? `translate(${x}px, ${y}px) scale(${scale})` : "";
      world.style.setProperty("--labels", String(clamp(1 - dive * 6)));
      text.style.opacity = dive ? String(shown) : "";
      text.style.transform = dive ? `translateX(${(shown - 1) * 80}px)` : "";
      frame.toggleAttribute("data-diving", dive > 0.2);
      cover.style.opacity = String(covered);

      const line = Math.min(innerHeight / 2, 360);
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      const boxes = slabs.map(({ slab }) => slab.getBoundingClientRect());
      const linked = slabs.findIndex(({ slab }, i) => `#${slab.id}` === location.hash && boxes[i]!.top >= 0 && boxes[i]!.top < innerHeight);
      let active = boxes.findIndex((box) => box.top <= line && box.bottom > line);
      // At the very end the page can go no further, so a linked section still on screen wins.
      if (atEnd) active = linked >= 0 ? linked : slabs.length - 1;

      slabs.forEach(({ link, drifting }, i) => {
        if (i === active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
        const box = boxes[i]!;
        if (still.matches || box.bottom < 0 || box.top > innerHeight) return;
        for (const { el, rate } of drifting) el.style.transform = `translateY(${(box.top * rate).toFixed(1)}px)`;
      });

      // The berry sinks by section, so it always sits in the layer being read.
      const inside = active < 0 ? 0 : clamp((line - boxes[active]!.top) / boxes[active]!.height);
      const sunk = active < 0 ? 0 : (active + (atEnd ? 1 : inside)) / slabs.length;
      berry.style.transform = still.matches && active >= 0 ? `translateY(${(active + 0.5) * 44}px)` : `translateY(${(sunk * slabs.length * 44).toFixed(1)}px)`;
      depth.textContent = `${String(Math.round(sunk * DEPTH_MM)).padStart(3, "0")} mm`;
      gauge.toggleAttribute("data-shown", active >= 0);
    };
    // Tabbing back to something the dive has hidden returns to the top, where it can be seen.
    const surface = () => { if (frame.hasAttribute("data-diving")) requestAnimationFrame(() => scrollTo({ top: 0, behavior: "instant" })); };
    const queue = () => { queued ||= requestAnimationFrame(draw); };

    // Fetch the other side's pictures once the page is idle, so switching has nothing to wait for.
    const closeUps = () => {
      for (const img of document.querySelectorAll<HTMLImageElement>("img[data-src]")) {
        img.src = img.dataset.src!;
        delete img.dataset.src;
      }
    };
    if (document.readyState === "complete") closeUps();
    else addEventListener("load", closeUps, { once: true });
    const warm = setTimeout(() => {
      const other = document.documentElement.dataset.side === "dark" ? "sweet" : "dark";
      const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      if (saving) return;
      loadTwirl();
      for (const name of PICTURES) new Image().src = `/cake/${name}-${other}.webp`;
    }, 1500);

    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(document.documentElement);
    watch.observe(text);
    frame.addEventListener("focusin", surface);
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", measure);
    addEventListener("sidechange", measure);
    still.addEventListener("change", measure);
    return () => {
      clearTimeout(warm);
      removeEventListener("load", closeUps);
      cancelAnimationFrame(queued);
      watch.disconnect();
      frame.removeEventListener("focusin", surface);
      removeEventListener("scroll", queue);
      removeEventListener("resize", measure);
      removeEventListener("sidechange", measure);
      still.removeEventListener("change", measure);
    };
  }, []);
  return null;
}
