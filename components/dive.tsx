"use client";

import { useEffect } from "react";
import { loadTwirl } from "./twirl";
import { camera, clamp, ENTRY, filmBox } from "@/lib/dive";
import { reel, type Reel } from "@/lib/reel";

const DEPTH_MM = 240;
const EASE_MS = 90;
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
    const film = $<HTMLCanvasElement>(".scene-film");
    const cake = $<HTMLElement>(".cake-shot");
    const gauge = $<HTMLElement>(".gauge");
    const berry = $<HTMLElement>(".gauge-berry");
    const depth = $<HTMLElement>(".gauge-depth");
    if (!scene || !frame || !world || !text || !cover || !film || !cake || !gauge || !berry || !depth) return;

    const slabs = [...document.querySelectorAll<HTMLElement>(".slab")].map((slab) => ({
      slab,
      link: gauge.querySelector<HTMLAnchorElement>(`a[href="#${slab.id}"]`)!,
      drifting: [...slab.querySelectorAll<HTMLElement>("[data-drift]")].map((el) => ({ el, rate: Number(el.dataset.drift) })),
    }));
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let entry = { x: 0, y: 0 };
    let middle = { x: 0, y: 0 };
    let start = { x: 0, y: 0, width: 1, height: 1 };
    let screen = start;
    let queued = 0;
    let slicing: Reel | undefined;
    let shown = 0; // Where the camera is. It glides after the scroll position, so a mouse wheel's steps do not show.
    let last = 0;
    let painted = "";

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
      start = { x: shot.left - box.left, y: shot.top - box.top, width: shot.width, height: shot.height };
      screen = { x: 0, y: 0, width: box.width, height: box.height };
      draw();
    };

    /** The knife, the slice coming out and the way in, painted over the whole opening. */
    const paint = (dive: number) => {
      const now = slicing?.at(dive);
      const brush = film.getContext("2d");
      if (!now || !brush) return;
      const to = filmBox(dive, start, screen, now.picture.width / now.picture.height);
      const drawn = [now.index, to.x, to.y, to.height, screen.width, screen.height].map(Math.round).join();
      if (drawn === painted) return;
      painted = drawn;
      // No sharper than the picture itself: extra pixels would only cost time.
      const sharp = Math.max(1, Math.min(devicePixelRatio, 2, Math.ceil((now.picture.height / to.height) * 4) / 4));
      const width = Math.round(screen.width * sharp), height = Math.round(screen.height * sharp);
      if (film.width !== width || film.height !== height) Object.assign(film, { width, height });
      else brush.clearRect(0, 0, width, height);
      brush.drawImage(now.picture, to.x * sharp, to.y * sharp, to.width * sharp, to.height * sharp);
      film.dataset.frame = String(now.index);
    };

    const draw = () => {
      queued = 0;
      // The first layer slides up over the end of the dive, so that stretch is not part of it.
      const room = scene.offsetHeight - frame.offsetHeight + parseFloat(getComputedStyle(scene).marginBottom) + innerHeight * 0.1;
      const at = scene.getBoundingClientRect().top;
      const top = parseFloat(getComputedStyle(frame).top) || 0;
      const target = still.matches || getComputedStyle(frame).position !== "sticky" ? 0 : clamp((Math.min(top, at + scrollY) - at) / room);
      // Only change between the filmed and the plain dive where they look the same.
      if (target === 0 || target === 1) frame.toggleAttribute("data-filming", target > 0 && !!slicing?.ready);
      else if (shown === 0 && slicing?.ready) frame.setAttribute("data-filming", "");
      const filming = frame.hasAttribute("data-filming");
      const now = performance.now();
      const near = filming && Math.abs(target - shown) > 0.0005 && at + scene.offsetHeight > 0;
      shown = near ? shown + (target - shown) * (1 - Math.exp(-Math.min(50, now - last) / EASE_MS)) : target;
      last = now;
      if (near) queue();
      const dive = shown;
      const { scale, pull, text: legible, cover: covered } = camera(dive);
      const x = entry.x + (middle.x - entry.x) * pull - entry.x * scale;
      const y = entry.y + (middle.y - entry.y) * pull - entry.y * scale;
      world.style.transform = dive && !filming ? `translate(${x}px, ${y}px) scale(${scale})` : "";
      world.style.setProperty("--labels", String(clamp(1 - dive * 6)));
      text.style.opacity = dive ? String(legible) : "";
      text.style.transform = dive ? `translateX(${(legible - 1) * 80}px)` : "";
      frame.toggleAttribute("data-diving", dive > 0.2);
      cover.style.opacity = String(filming ? 0 : covered);
      if (filming) paint(dive);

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
    const openFilm = () => {
      if (still.matches) return;
      const next = reel(`slice-${document.documentElement.dataset.side === "dark" ? "dark" : "sweet"}`);
      if (next === slicing) return;
      if (slicing) slicing.onframe = undefined;
      frame.removeAttribute("data-filming");
      slicing = next;
      painted = "";
      if (!next) return;
      next.onframe = () => { if (frame.hasAttribute("data-filming")) queue(); };
      void next.load(shown).then(() => queue());
    };
    const turned = () => { openFilm(); measure(); };
    const warm = setTimeout(() => {
      const other = document.documentElement.dataset.side === "dark" ? "sweet" : "dark";
      const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      if (saving) return;
      openFilm();
      loadTwirl();
      for (const name of PICTURES) new Image().src = `/cake/${name}-${other}.webp`;
    }, 600);

    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(document.documentElement);
    watch.observe(text);
    frame.addEventListener("focusin", surface);
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", measure);
    addEventListener("sidechange", turned);
    still.addEventListener("change", measure);
    return () => {
      clearTimeout(warm);
      removeEventListener("load", closeUps);
      cancelAnimationFrame(queued);
      watch.disconnect();
      frame.removeEventListener("focusin", surface);
      removeEventListener("scroll", queue);
      removeEventListener("resize", measure);
      removeEventListener("sidechange", turned);
      still.removeEventListener("change", measure);
    };
  }, []);
  return null;
}
