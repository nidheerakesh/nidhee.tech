"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content/profile";

const CAKE = String.raw`
        i  i  i
      __|__|__|__
     {~ ~ ~ ~ ~ ~}
   __{___________}__
  {~ ~ ~ ~ ~ ~ ~ ~ ~}
  {                 }
  {_________________}
`;
const BAKED = ["$ sudo bake", "preheating to 180 C ... ok", "mixing 6 layers ....... ok", "piping icing ........... ok", CAKE, "Done. Serves one recruiter."];

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function rain() {
  if (still() || document.querySelector(".berry-rain")) return;
  const sky = document.createElement("div");
  sky.className = "berry-rain";
  sky.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 26; i++) {
    const berry = new Image(420, 420);
    berry.src = `/cake/${i % 3 ? "raspberry" : "blackberry"}.webp`;
    berry.style.cssText = `left:${(i * 37) % 97}%;width:${2 + (i % 4) * 0.7}rem;animation-delay:${((i * 7) % 26) * 0.06}s;--turn:${(i % 2 ? 1 : -1) * (200 + i * 14)}deg`;
    sky.append(berry);
  }
  document.body.append(sky);
  setTimeout(() => sky.remove(), 4500);
}

/** Small surprises for people who poke around. Nothing here is needed to read the page. */
export function EasterEggs() {
  const [baking, setBaking] = useState(false);

  useEffect(() => {
    console.log(`%c${CAKE}`, "color:#d6457f;font-weight:bold");
    console.log(`Hello, fellow developer. You found the kitchen.\nThe code: https://github.com/nidheerakesh/nidhee.tech\nSay hi: ${profile.email}\nTry typing "cake" on the light side, or "sudo bake" on the dark one.`);

    let typed = "";
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setBaking(false);
      if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
      if ((event.target as HTMLElement).closest?.("input, textarea, [contenteditable]")) return;
      typed = (typed + event.key.toLowerCase()).slice(-9);
      const dark = document.documentElement.dataset.side === "dark";
      if (!dark && typed.endsWith("cake")) rain();
      if (dark && typed === "sudo bake") setBaking(true);
      // The space in "sudo bake" should not also scroll the page.
      if (dark && typed.endsWith("sudo ") && !(event.target as HTMLElement).closest?.("a, button")) event.preventDefault();
    };

    const doll = document.querySelector<HTMLElement>(".doll");
    let pokes = 0;
    const poke = () => {
      if (++pokes % 5 || still()) return;
      doll?.classList.add("dizzy");
    };
    const steady = (event: AnimationEvent) => { if (event.animationName === "dizzy") doll?.classList.remove("dizzy"); };
    addEventListener("keydown", key);
    doll?.addEventListener("click", poke);
    doll?.addEventListener("animationend", steady);
    return () => {
      removeEventListener("keydown", key);
      doll?.removeEventListener("click", poke);
      doll?.removeEventListener("animationend", steady);
    };
  }, []);

  useEffect(() => {
    if (!baking) return;
    const done = setTimeout(() => setBaking(false), 12000);
    return () => clearTimeout(done);
  }, [baking]);

  if (!baking) return null;
  return (
    <div className="oven on-dark" role="status">
      <button type="button" onClick={() => setBaking(false)} aria-label="Close the oven">x</button>
      <pre>{BAKED.map((line, i) => <span key={line} style={{ animationDelay: `${i * 0.45}s` }}>{line}{"\n"}</span>)}</pre>
    </div>
  );
}
