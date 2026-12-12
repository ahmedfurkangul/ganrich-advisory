"use client";
import { useEffect, useRef, useState } from "react";

// Homepage teaser. Server HTML carries only the poster image, so the page stays fast and
// visitors who prefer reduced motion (or have Data Saver on) never download any video.
// Otherwise a small muted 720p loop starts; "Play with sound" swaps in the full 1080p file.
const POSTER = "/media/ganrich-teaser-poster.jpg";
const LOOP = "/media/ganrich-teaser-720-muted.mp4";
const FULL = "/media/ganrich-teaser-1080.mp4";

export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<"poster" | "loop" | "sound">("poster");
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (reduce || conn?.saveData) return;
    const id = window.requestAnimationFrame(() => setMode("loop"));
    return () => window.cancelAnimationFrame(id);
  }, []);

  function withSound() {
    setPaused(false);
    setMode("sound");
  }

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (mode === "sound") {
      v.muted = false;
      v.currentTime = 0;
      v.play().catch(() => setPaused(true));
    }
  }, [mode]);

  function togglePause() {
    const v = ref.current;
    if (!v) return;
    if (v.paused) { v.play().catch(() => {}); setPaused(false); } else { v.pause(); setPaused(true); }
  }

  return (
    <section className="hero-video" aria-label="Ganrich Advisory teaser video">
      <div className="hero-video-frame">
        {mode === "poster" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={POSTER} alt="Ganrich Advisory: a globe with Istanbul marked" width={1920} height={1080} decoding="async" />
        ) : (
          <video
            ref={ref}
            key={mode}
            poster={POSTER}
            preload="metadata"
            playsInline
            autoPlay
            loop
            muted={mode === "loop"}
            controls={mode === "sound"}
            aria-label="Ganrich Advisory teaser, 28 seconds. No spoken words; on-screen text only."
          >
            <source src={mode === "sound" ? FULL : LOOP} type="video/mp4" />
          </video>
        )}
        <div className="hero-video-controls">
          {mode === "loop" && (
            <button type="button" onClick={togglePause} aria-pressed={paused}>{paused ? "Play" : "Pause"}</button>
          )}
          {mode !== "sound" && (
            <button type="button" onClick={withSound}>Play with sound</button>
          )}
        </div>
      </div>
    </section>
  );
}
