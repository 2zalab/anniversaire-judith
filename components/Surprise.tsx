"use client";

import Image from "next/image";
import confetti from "canvas-confetti";
import { useCallback, useEffect, useRef, useState } from "react";
import WanderingButton from "./WanderingButton";
import Starfield from "./Starfield";
import { playBirthdaySong } from "./melody";

type Stage = "intro" | "bim" | "reveal";

const PHOTOS = [
  { src: "/images/judith-robe.webp", w: 1448, h: 1086, caption: "Élégance & douceur" },
  { src: "/images/poster-fr.webp", w: 1086, h: 1448, caption: "Une reine en bleu nuit 👑" },
  { src: "/images/judith-eglise.webp", w: 1448, h: 1086, caption: "Un cœur rempli de foi" },
  { src: "/images/judith-tailleur.webp", w: 1086, h: 1448, caption: "La classe, tout simplement" },
  { src: "/images/poster-en.webp", w: 1086, h: 1448, caption: "Happy Birthday Judith !" },
];

const GOLD = ["#f7d774", "#e8b84a", "#fff3c4", "#8b1e3f", "#ffffff"];

function fireworks(duration = 3500) {
  const end = Date.now() + duration;
  const burst = () => {
    confetti({ particleCount: 6, angle: 60, spread: 70, origin: { x: 0, y: 0.75 }, colors: GOLD });
    confetti({ particleCount: 6, angle: 120, spread: 70, origin: { x: 1, y: 0.75 }, colors: GOLD });
    if (Date.now() < end) requestAnimationFrame(burst);
  };
  burst();
}

function bigBang() {
  const opts = { origin: { y: 0.55 }, colors: GOLD, zIndex: 9999 };
  confetti({ ...opts, particleCount: 160, spread: 100, startVelocity: 55, scalar: 1.1 });
  confetti({ ...opts, particleCount: 80, spread: 360, startVelocity: 30, shapes: ["star"], scalar: 1.4 });
}

export default function Surprise() {
  const [stage, setStage] = useState<Stage>("intro");
  const [playing, setPlaying] = useState(false);
  const [blown, setBlown] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const stopSong = useRef<(() => void) | null>(null);

  const startSong = useCallback(() => {
    stopSong.current?.();
    stopSong.current = playBirthdaySong();
    setPlaying(true);
    const t = setTimeout(() => setPlaying(false), 24000);
    return () => clearTimeout(t);
  }, []);

  const toggleSong = () => {
    if (playing) {
      stopSong.current?.();
      stopSong.current = null;
      setPlaying(false);
    } else startSong();
  };

  const open = () => {
    setStage("bim");
    bigBang();
    startSong();
    setTimeout(() => {
      setStage("reveal");
      window.scrollTo({ top: 0 });
      fireworks();
    }, 1600);
  };

  const blowCandles = () => {
    if (blown) return;
    setBlown(true);
    fireworks(2500);
    confetti({ particleCount: 120, spread: 120, origin: { y: 0.7 }, colors: GOLD, shapes: ["star", "circle"] });
  };

  // Révélation au défilement
  useEffect(() => {
    if (stage !== "reveal") return;
    const els = document.querySelectorAll(".reveal-on-scroll");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("is-visible")),
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [stage]);

  // Clavier pour la visionneuse
  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((i) => (i! + 1) % PHOTOS.length);
      if (e.key === "ArrowLeft") setLightbox((i) => (i! - 1 + PHOTOS.length) % PHOTOS.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  useEffect(() => () => stopSong.current?.(), []);

  /* ───────────────────────── INTRO ───────────────────────── */
  if (stage !== "reveal") {
    return (
      <main className="intro">
        <Starfield />
        <div className="intro__content">
          <p className="intro__kicker">7 novembre 2026</p>
          <h1 className="intro__title">
            Judith<span>,</span>
          </h1>
          <p className="intro__text">
            quelqu&apos;un t&apos;a préparé une petite magie…
            <br />
            Attrape le bouton qui se promène&nbsp;✨
          </p>
        </div>
        {stage === "intro" && <WanderingButton onClick={open} />}
        {stage === "bim" && (
          <div className="bim" aria-live="polite">
            <span className="bim__ring" />
            <span className="bim__ring r2" />
            <span className="bim__word">BIM&nbsp;!</span>
          </div>
        )}
      </main>
    );
  }

  /* ───────────────────────── SURPRISE ───────────────────────── */
  return (
    <main className="surprise">
      <Starfield count={50} />

      <button className="music-toggle" onClick={toggleSong} aria-label={playing ? "Couper la musique" : "Jouer la musique"}>
        {playing ? "🔊" : "🎵"}
      </button>

      {/* HERO */}
      <section className="hero">
        <div className="hero__text">
          <span className="hero__crown" aria-hidden>👑</span>
          <p className="hero__script">Joyeux Anniversaire</p>
          <h1 className="hero__name">Judith</h1>
          <div className="hero__date">
            <span aria-hidden>📅</span> Samedi 7 novembre 2026
          </div>
          <p className="hero__sub">
            Aujourd&apos;hui, on célèbre une personne rare, lumineuse et pleine de grâce&nbsp;: <strong>toi</strong>.
          </p>
          <a href="#voeu" className="btn-gold">Lire mon vœu pour toi ↓</a>
        </div>
        <div className="hero__photo">
          <div className="hero__frame">
            <Image src="/images/judith-robe.webp" alt="Judith" width={1448} height={1086} priority sizes="(max-width: 900px) 92vw, 520px" />
          </div>
          <span className="balloon b1" aria-hidden />
          <span className="balloon b2" aria-hidden />
          <span className="balloon b3" aria-hidden />
        </div>
      </section>

      {/* VŒU */}
      <section id="voeu" className="letter reveal-on-scroll">
        <div className="letter__card">
          <div className="letter__seal" aria-hidden>💌</div>
          <h2 className="section-title">Mon vœu pour toi</h2>
          <div className="letter__body">
            <p>Chère Judith,</p>
            <p>
              En ce jour si spécial, je veux prendre un moment pour te dire combien tu comptes. Ta douceur, ton
              élégance, ta foi et ce sourire qui illumine chaque endroit où tu passes font de toi une personne
              vraiment précieuse.
            </p>
            <p>
              Pour cette nouvelle année de vie, je te souhaite <em>une santé de fer</em>, <em>une joie qui déborde</em>,
              <em> la réussite dans tout ce que tu entreprends</em>, et surtout que Dieu te comble de Ses plus belles
              bénédictions. Que tes rêves, tes projets, tes réussites et ton avenir prennent vie, un à un.
            </p>
            <p>
              Merci d&apos;être cette amie si spéciale. Continue de briller, de sourire et d&apos;inspirer tous ceux qui
              ont la chance de te connaître.
            </p>
            <p className="letter__hb">Joyeux anniversaire, Judith&nbsp;! 🎂</p>
          </div>
          <div className="letter__sign">
            <span>Avec toute mon amitié,</span>
            <strong>Touza Isaac</strong>
          </div>
        </div>
      </section>

      {/* GALERIE */}
      <section className="gallery reveal-on-scroll">
        <h2 className="section-title">Rayonnante, toujours</h2>
        <div className="gallery__grid">
          {PHOTOS.map((p, i) => (
            <button
              key={p.src}
              className={`polaroid ${p.w > p.h ? "is-wide" : "is-tall"}`}
              style={{ ["--tilt" as string]: `${[-3, 2, -1.5, 3, -2][i]}deg` }}
              onClick={() => setLightbox(i)}
            >
              <Image src={p.src} alt={p.caption} width={p.w} height={p.h} sizes="(max-width: 700px) 90vw, 400px" />
              <span className="polaroid__caption">{p.caption}</span>
            </button>
          ))}
        </div>
      </section>

      {/* VIDÉO */}
      <section className="video-section reveal-on-scroll">
        <h2 className="section-title">Ta vidéo souvenir</h2>
        <video
          className="video-player"
          src="/video/joyeux-anniversaire-judith.mp4"
          poster="/video/poster.jpg"
          controls
          playsInline
          preload="none"
          onPlay={() => { stopSong.current?.(); stopSong.current = null; setPlaying(false); }}
        />
        <a className="btn-ghost" href="/video/joyeux-anniversaire-judith.mp4" download>Télécharger la vidéo ⬇️</a>
      </section>

      {/* GÂTEAU */}
      <section className="cake-section reveal-on-scroll">
        <h2 className="section-title">Fais un vœu…</h2>
        <p className="cake-hint">{blown ? "Ton vœu est envoyé au ciel ✨" : "…puis clique sur le gâteau pour souffler les bougies"}</p>
        <button className={`cake ${blown ? "is-blown" : ""}`} onClick={blowCandles} aria-label="Souffler les bougies">
          <div className="candles">
            {[0, 1, 2].map((i) => (
              <span key={i} className="candle">
                <span className="flame" />
                <span className="smoke" />
              </span>
            ))}
          </div>
          <div className="tier top"><span className="drip" /></div>
          <div className="tier bottom"><span className="drip" /></div>
          <div className="plate" />
        </button>
        {blown && (
          <button className="btn-ghost" onClick={() => setBlown(false)}>
            Rallumer les bougies 🕯️
          </button>
        )}
      </section>

      <footer className="footer">
        <p className="footer__script">Joyeux anniversaire Judith</p>
        <p>Avec affection — <strong>Touza Isaac</strong> · 7.11.2026</p>
        <button className="btn-ghost" onClick={() => { bigBang(); startSong(); }}>
          Encore de la magie ✨
        </button>
      </footer>

      {lightbox !== null && (
        <div className="lightbox" onClick={() => setLightbox(null)} role="dialog" aria-modal>
          <button className="lightbox__nav prev" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox - 1 + PHOTOS.length) % PHOTOS.length); }} aria-label="Précédente">‹</button>
          <figure onClick={(e) => e.stopPropagation()}>
            <Image src={PHOTOS[lightbox].src} alt={PHOTOS[lightbox].caption} width={PHOTOS[lightbox].w} height={PHOTOS[lightbox].h} sizes="92vw" />
            <figcaption>{PHOTOS[lightbox].caption}</figcaption>
          </figure>
          <button className="lightbox__nav next" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + 1) % PHOTOS.length); }} aria-label="Suivante">›</button>
          <button className="lightbox__close" onClick={() => setLightbox(null)} aria-label="Fermer">×</button>
        </div>
      )}
    </main>
  );
}
