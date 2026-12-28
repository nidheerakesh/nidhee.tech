import localFont from "next/font/local";

export const display = localFont({
  src: "../node_modules/@fontsource/bodoni-moda/files/bodoni-moda-latin-600-italic.woff2",
  weight: "600",
  style: "italic",
  variable: "--face-bodoni",
  fallback: ["Didot", "Georgia", "serif"],
});

export const body = localFont({
  src: [
    { path: "../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2", weight: "400" },
    { path: "../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--face-sans",
  fallback: ["system-ui", "sans-serif"],
});

export const mono = localFont({
  src: [
    { path: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2", weight: "400" },
    { path: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--face-mono",
  preload: false,
  fallback: ["ui-monospace", "monospace"],
});

export const brush = localFont({
  src: "../node_modules/@fontsource/caveat-brush/files/caveat-brush-latin-400-normal.woff2",
  weight: "400",
  variable: "--face-brush",
  fallback: ["cursive"],
});

export const hand = localFont({
  src: "../node_modules/@fontsource/patrick-hand/files/patrick-hand-latin-400-normal.woff2",
  weight: "400",
  variable: "--face-hand",
  fallback: ["cursive"],
});
