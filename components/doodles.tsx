/** Drawn by hand, a little crooked on purpose: a soft patch of colour, and a line that does not quite follow it. */
const DOODLES = {
  heart: { fill: "M33 55C18 43 10 33 12 22c2-10 15-12 21-2 5-11 19-9 21 1 2 12-7 22-21 34Z", line: ["M31 53C17 42 8 31 11 20 14 9 27 9 32 20 36 8 51 8 54 19 57 32 45 42 31 53"] },
  star: { fill: "m33 8 7 17 18 2-14 12 5 18-16-10-16 9 4-18L8 26l18-1Z", line: ["m31 7 8 16 18 3-13 13 3 18-17-9-15 9 3-18L6 26l18-2 8-18"] },
  sparkle: { fill: "M32 6c3 17 8 23 25 26-17 3-22 9-25 26-3-17-8-23-25-26 17-3 22-9 25-26Z", line: ["M31 5c2 18 9 24 26 26-17 3-23 9-26 27-2-18-8-24-25-27C23 29 29 23 31 5Z", "M54 8v9M50 12h9"] },
  bow: { fill: "M30 30C20 17 9 16 9 24c0 9-2 19 4 20 7 0 13-6 17-11 5 6 12 12 19 10 6-2 5-12 4-20-1-8-14-5-23 7Z", line: ["M29 29C20 16 8 14 7 23c-1 9-1 19 5 20 7 1 13-6 18-12", "M34 29c9-12 21-15 23-6 1 9 1 18-5 20-7 1-14-6-18-11", "M29 27c4-2 7 0 7 4s-5 6-8 3-2-6 1-7Z", "M30 35c-2 8-6 14-11 20M34 35c3 8 6 13 12 19"] },
  flower: { fill: "M32 22c-4-14 12-16 10-2 12-8 18 8 5 10 11 9-3 18-9 8-3 13-17 9-12-3-14 4-16-12-3-12-10-10 5-17 9-1Z", line: ["M31 21C27 7 43 5 41 19c12-8 18 8 5 10 11 9-3 18-9 8-3 13-17 9-12-3-14 4-16-12-3-12-10-10 5-17 9-1Z", "M34 24c4 0 6 3 5 6s-6 4-8 1 0-7 3-7Z", "M31 45c2 6 1 12-1 16M31 55c4-5 8-6 12-5"] },
  whisk: { fill: "M33 8c14-4 25 8 20 21-3 7-13 11-21 10-4-9-6-26 1-31Z", line: ["M29 38C24 22 28 10 38 8c14-2 21 13 14 23-5 6-14 9-23 7Z", "M29 38C31 26 36 15 41 8M29 38c9-6 17-13 22-22M29 38 8 58", "M12 60 6 55"] },
  boba: { fill: "M16 24h33l-5 33H21Z", line: ["M14 23c12 1 24 0 36-1l-5 35c-8 2-16 2-24 0L15 24", "M35 22 41 5l6-1", "M13 23c5-9 31-10 38-1", "M25 51h.1M32 53h.1M39 51h.1M28 45h.1M36 46h.1"] },
  laptop: { fill: "M13 14h38v28H13Z", line: ["M13 13c13-1 26-1 38 0 1 9 1 19 0 28-13 1-26 1-38 0-1-9-1-19 0-28Z", "m7 50 5-8M51 42l6 8c-17 2-33 2-50 0", "m25 21-6 6 6 6M38 21l6 6-6 6M34 19l-5 16"] },
  bug: { fill: "M32 20c11 0 14 11 13 20-1 10-6 16-13 16s-13-7-13-17 3-19 13-19Z", line: ["M31 19c11-1 15 11 14 20-1 11-6 17-13 17-8 0-13-7-13-17-1-10 3-19 12-20Z", "M24 20c0-9 15-10 16-1M32 20c1 12 0 24 0 35", "M20 31 9 26M19 40H7M21 48l-10 6M45 31l10-6M46 40h11M44 48l10 7M27 12l-5-7M37 12l5-7"] },
  graph: { fill: "M13 41a7 7 0 1 0 1 0ZM33 9a7 7 0 1 0 1 0ZM51 37a7 7 0 1 0 1 0Z", line: ["M12 40c5-1 8 3 7 8s-8 7-12 3 0-11 5-11ZM32 7c5 0 8 4 7 8s-9 6-12 2 0-10 5-10ZM51 36c5 0 7 4 6 8s-8 6-11 2 0-10 5-10Z", "m17 41 12-20M37 19l11 18M20 47l25-3"] },
  braces: { fill: "M12 18c13-6 28-6 41 0 3 9 3 20 0 29-13 5-28 5-41 0-3-9-3-20 0-29Z", line: ["M25 9c-10-1-9 7-9 14 0 5-3 8-8 9 6 1 8 5 8 10 0 7-1 14 9 13", "M40 9c10-1 9 6 9 13 0 6 3 9 8 10-6 1-8 4-8 9 0 7 1 15-9 14", "M27 32h.1M33 32h.1M39 32h.1"] },
  branch: { fill: "M17 8a6 6 0 1 0 1 0ZM17 45a6 6 0 1 0 1 0ZM47 17a6 6 0 1 0 1 0Z", line: ["M17 7c4 0 7 3 6 7s-7 5-10 2 0-9 4-9ZM17 45c4 0 7 3 6 7s-7 5-10 2 0-9 4-9ZM47 16c4 0 7 3 6 7s-7 5-10 2 0-9 4-9Z", "M17 20c1 8 0 16 0 24M46 28c-1 11-14 12-27 15"] },
  atom: { fill: "M32 24a8 8 0 1 0 1 0Z", line: ["M32 27c4-1 6 2 5 5s-6 4-8 1 0-6 3-6Z", "M6 32c1-12 51-13 52 0 1 12-51 13-52 0Z", "M19 10c10-6 36 37 26 44C34 60 8 17 19 10Z", "M45 9c10 7-15 50-26 45C8 47 34 3 45 9Z"] },
  lock: { fill: "M15 29h35v26H15Z", line: ["M14 28c12-1 24-1 36 0 1 9 1 18 0 27-12 1-24 1-36 0-1-9-1-18 0-27Z", "M21 28c-2-14 2-21 11-21s13 7 11 21", "M32 38c4 0 4 5 1 6l1 5h-4l1-5c-3-2-2-6 1-6Z"] },
  key: { fill: "M19 14a13 13 0 1 0 1 0Z", line: ["M19 13c8 0 14 6 13 14S24 40 17 39 5 32 6 25s6-12 13-12Z", "M29 34l24 20M45 47l5-6M51 52l5-6M17 23c3-1 5 2 4 4s-5 2-6 0 0-4 2-4Z"] },
  trophy: { fill: "M18 9h29c1 16-3 28-14 29C21 37 17 25 18 9Z", line: ["M17 8c10-1 20-1 30 0 1 16-3 29-15 30C20 37 16 24 17 8Z", "M17 13C5 11 6 28 20 28M47 13c12-2 11 15-3 15M32 38v12M21 56c1-8 21-8 23 0-7 1-15 1-23 0Z", "m32 14 3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 7-1Z"] },
  cat: { fill: "M13 24 14 9l12 8c4-1 9-1 13 0l12-8 1 16c4 17-7 29-20 29S8 43 13 24Z", line: ["M12 25 13 8l12 9c4-1 9-1 14 0L51 8l1 17c4 17-7 30-20 30S7 43 12 25Z", "M23 31v3M41 31v3M30 39l2 2 3-2M32 41c-1 4-6 5-8 2M32 41c1 4 7 5 9 1", "M15 38 4 36M15 43 5 46M49 38l11-2M49 43l10 3"] },
  plane: { fill: "M7 31 57 9 43 53 28 39Z", line: ["M6 30C23 23 40 16 57 8 52 23 48 38 43 53L27 38 6 30Z", "M57 8 27 38l1 16 7-9"] },
  loop: { fill: "", line: ["M5 48c12 3 25-4 27-16 1-9-10-10-10-1 1 13 21 13 34 1", "m47 29 10 2-4 10"] },
} as const;
export type DoodleName = keyof typeof DOODLES;

export function Doodle({ name, className = "", style }: { name: DoodleName; className?: string; style?: React.CSSProperties }) {
  const { fill, line } = DOODLES[name];
  return (
    <svg className={`doodle ${className}`} viewBox="0 0 64 64" aria-hidden="true" style={style}>
      {fill && <path className="doodle-fill" d={fill} />}
      {line.map((d) => <path key={d} className={d.includes("h.1") ? "doodle-dots" : "doodle-line"} d={d} pathLength={d.includes("h.1") ? undefined : 1} />)}
    </svg>
  );
}

/** [drawing, across %, down %, size in rem, tilt in degrees, colour] */
export type Placed = readonly [DoodleName, number, number, number, number, "pink" | "butter" | "lilac" | "mint"];

export function Doodles({ items, className }: { items: readonly Placed[]; className: string }) {
  return (
    <div className={`doodles ${className}`} aria-hidden="true">
      {items.map(([name, x, y, size, tilt, colour]) => (
        <Doodle key={name + x + y} name={name} className={colour} style={{ left: `${x}%`, top: `${y}%`, width: `${size}rem`, rotate: `${tilt}deg` }} />
      ))}
    </div>
  );
}
