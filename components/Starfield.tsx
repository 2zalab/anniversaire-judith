"use client";

import { useEffect, useState } from "react";

type Star = { left: number; top: number; size: number; delay: number; dur: number };

/** Étoiles scintillantes + paillettes dorées qui tombent doucement. */
export default function Starfield({ count = 70 }: { count?: number }) {
  const [stars, setStars] = useState<Star[]>([]);
  const [flakes, setFlakes] = useState<Star[]>([]);

  useEffect(() => {
    const r = Math.random;
    setStars(
      Array.from({ length: count }, () => ({
        left: r() * 100, top: r() * 100, size: 1 + r() * 2.5, delay: r() * 4, dur: 2 + r() * 3,
      }))
    );
    setFlakes(
      Array.from({ length: 24 }, () => ({
        left: r() * 100, top: 0, size: 4 + r() * 6, delay: r() * 12, dur: 9 + r() * 10,
      }))
    );
  }, [count]);

  return (
    <div className="starfield" aria-hidden>
      {stars.map((s, i) => (
        <span
          key={`s${i}`}
          className="star"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s` }}
        />
      ))}
      {flakes.map((s, i) => (
        <span
          key={`f${i}`}
          className="flake"
          style={{ left: `${s.left}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s` }}
        />
      ))}
    </div>
  );
}
