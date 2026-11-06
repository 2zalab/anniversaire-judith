"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Props = { onClick: () => void };

/**
 * Un bouton magique qui se balade tranquillement sur l'écran.
 * Il ralentit (et s'arrête) quand on le survole pour qu'on puisse l'attraper.
 */
export default function WanderingButton({ onClick }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const paused = useRef(false);

  const move = useCallback(() => {
    const el = ref.current;
    if (!el || paused.current) return;
    const pad = 16;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const maxX = Math.max(pad, window.innerWidth - w - pad);
    const maxY = Math.max(pad, window.innerHeight - h - pad);
    setPos({
      x: pad + Math.random() * (maxX - pad),
      y: pad + Math.random() * (maxY - pad),
    });
  }, []);

  useEffect(() => {
    // première position : centre-bas de l'écran
    const el = ref.current;
    if (el) {
      setPos({
        x: (window.innerWidth - el.offsetWidth) / 2,
        y: window.innerHeight * 0.68,
      });
    }
    const start = setTimeout(() => setReady(true), 50);
    const id = setInterval(move, 2200);
    window.addEventListener("resize", move);
    return () => {
      clearTimeout(start);
      clearInterval(id);
      window.removeEventListener("resize", move);
    };
  }, [move]);

  return (
    <button
      ref={ref}
      className={`wander-btn ${ready ? "is-ready" : ""}`}
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onClick={onClick}
      aria-label="Clique ici pour voir la surprise"
    >
      <span className="wander-btn__glow" aria-hidden />
      <span className="wander-btn__icon" aria-hidden>🎁</span>
      <span className="wander-btn__label">
        Clique ici pour voir
        <br />
        ta surprise&nbsp;!
      </span>
      <span className="wander-btn__sparkle s1" aria-hidden>✦</span>
      <span className="wander-btn__sparkle s2" aria-hidden>✧</span>
      <span className="wander-btn__sparkle s3" aria-hidden>✦</span>
    </button>
  );
}
