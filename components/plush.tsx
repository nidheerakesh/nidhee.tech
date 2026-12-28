"use client";

import { useEffect, useState } from "react";

/** A plush toy that keeps you company down the section. Squeeze it and it says something. */
export function Plush({ name, says }: { name: string; says: string }) {
  const [squeezes, setSqueezes] = useState(0);
  const [talking, setTalking] = useState(false);
  useEffect(() => {
    if (!squeezes) return;
    setTalking(true);
    const quiet = setTimeout(() => setTalking(false), 5000);
    return () => clearTimeout(quiet);
  }, [squeezes]);
  return (
    <div className="plush on-sweet">
      <div className="plush-seat">
        <p className="plush-says" role="status">{talking && <span key={squeezes}>{says}</span>}</p>
        <button type="button" aria-label={`Squeeze the plush ${name}`} onClick={() => setSqueezes((n) => n + 1)}>
          <img key={squeezes} className={squeezes ? "squeezed" : undefined} src={`/cake/plush-${name}.webp`} alt="" width={520} height={520} loading="lazy" decoding="async" />
        </button>
      </div>
    </div>
  );
}
