"use client";

import { useEffect, useState, type ReactNode } from "react";

/** A toy that keeps you company on the page. Squeeze it and it says something. */
export function Plush({ name, says, side = "", children }: { name: string; says: string; side?: string; children: ReactNode }) {
  const [squeezes, setSqueezes] = useState(0);
  const [talking, setTalking] = useState(false);
  useEffect(() => {
    if (!squeezes) return;
    setTalking(true);
    const quiet = setTimeout(() => setTalking(false), 5000);
    return () => clearTimeout(quiet);
  }, [squeezes]);
  return (
    <div className={`plush ${side}`}>
      <p className="plush-says" role="status">{talking && <span key={squeezes}>{says}</span>}</p>
      <button type="button" aria-label={`Squeeze the ${name}`} onClick={() => setSqueezes((n) => n + 1)}>
        <span key={squeezes} className={squeezes ? "squeezed" : undefined}>{children}</span>
      </button>
    </div>
  );
}
