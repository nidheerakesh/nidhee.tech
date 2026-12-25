"use client";

import { useEffect } from "react";

/** Lets the header scroll away when enlarged text makes it take up too much of the screen. */
export function HeaderFit() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!header) return;
    const fit = () => {
      const tall = header.offsetHeight > innerHeight * 0.2;
      header.toggleAttribute("data-tall", tall);
      document.documentElement.style.scrollPaddingTop = tall ? "1rem" : `${header.offsetHeight + 16}px`;
    };
    const watch = new ResizeObserver(fit);
    watch.observe(header);
    addEventListener("resize", fit);
    return () => {
      watch.disconnect();
      removeEventListener("resize", fit);
    };
  }, []);
  return null;
}
