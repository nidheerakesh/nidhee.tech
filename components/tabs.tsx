"use client";

import { useEffect, useRef } from "react";
import type { Section } from "@/content/types";

/** Divider tabs down the edge of the book. The one you are reading sticks out. */
export function Tabs({ sections }: { sections: Section[] }) {
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const links = [...nav.current!.querySelectorAll("a")];
    const pages = links.map((a) => document.querySelector<HTMLElement>(a.hash)!);
    let frame = 0;
    const mark = () => {
      const line = innerHeight * 0.4;
      const cover = document.querySelector(".scene:not([data-ripped])");
      const covered = !!cover && cover.getBoundingClientRect().bottom > innerHeight * 0.6 && scrollY < innerHeight;
      let at = pages.findLastIndex((p) => p.getBoundingClientRect().top <= line);
      // A link's own page counts even when a tall screen cannot scroll it to the top.
      const asked = pages.findIndex((p) => `#${p.id}` === location.hash);
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) at = asked > at ? asked : at;
      nav.current?.toggleAttribute("data-shown", !covered && at >= 0);
      links.forEach((a, i) => (i === at ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    };
    const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(mark); };
    mark();
    for (const event of ["scroll", "resize", "hashchange", "sidechange"]) addEventListener(event, later, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      for (const event of ["scroll", "resize", "hashchange", "sidechange"]) removeEventListener(event, later);
    };
  }, []);
  return (
    <nav className="tabs" aria-label="Pages" ref={nav}>
      {sections.map((s) => <a key={s.id} href={`#${s.id}`}>{s.label}</a>)}
    </nav>
  );
}
