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
const HIRED = ["$ sudo hire nidhi", "checking python ......... ok", "checking graphs ......... ok", "checking caffeine ....... low", "", "Access granted. Next step, say hi:", profile.email];

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** `what` picks the pictures on the page to rain copies of. */
function rain(what: string) {
  if (still() || document.querySelector(".toy-rain")) return;
  const sky = document.createElement("div");
  sky.className = "toy-rain";
  sky.setAttribute("aria-hidden", "true");
  const toys = [...document.querySelectorAll(what)].filter((toy) => toy.getClientRects().length);
  for (let i = 0; i < 26; i++) {
    const drop = document.createElement("span");
    drop.append(toys[i % toys.length]!.cloneNode(true));
    drop.style.cssText = `left:${(i * 37) % 97}%;width:${2.5 + (i % 4) * 0.8}rem;animation-delay:${((i * 7) % 26) * 0.06}s;--turn:${(i % 2 ? 1 : -1) * (120 + i * 9)}deg`;
    sky.append(drop);
  }
  document.body.append(sky);
  setTimeout(() => sky.remove(), 4500);
}

/** Small surprises for people who poke around. Nothing here is needed to read the page. */
export function EasterEggs() {
  const [hiring, setHiring] = useState(false);

  useEffect(() => {
    if (document.documentElement.dataset.side === "sweet") console.log(`%c${CAKE}`, "color:#d6457f;font-weight:bold");
    console.log(`Hello, fellow developer. You found the back of the page.\nThe code: https://github.com/nidheerakesh/nidhee.tech\nSay hi: ${profile.email}\nTry typing "cake" on the light side. On the dark one, "bug" or "sudo hire nidhi".`);

    let typed = "";
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setHiring(false);
      if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
      if ((event.target as HTMLElement).closest?.("input, textarea, [contenteditable]")) return;
      typed = (typed + event.key.toLowerCase()).slice(-16);
      const dark = document.documentElement.dataset.side === "dark";
      if (typed.endsWith(dark ? "bug" : "cake")) rain(dark ? ".entry:first-child .sticker" : ".shelf .art");
      if (dark && typed.endsWith("sudo hire nidhi")) setHiring(true);
      // The spaces in "sudo hire nidhi" should not also scroll the page.
      if (dark && /sudo (hire )?$/.test(typed) && !(event.target as HTMLElement).closest?.("a, button")) event.preventDefault();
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
    if (!hiring) return;
    const done = setTimeout(() => setHiring(false), 12000);
    return () => clearTimeout(done);
  }, [hiring]);

  if (!hiring) return null;
  return (
    <div className="hired on-dark" role="status">
      <button type="button" onClick={() => setHiring(false)} aria-label="Close this note">x</button>
      <pre>{HIRED.map((line, i) => <span key={i} style={{ animationDelay: `${i * 0.45}s` }}>{line}{"\n"}</span>)}</pre>
    </div>
  );
}
