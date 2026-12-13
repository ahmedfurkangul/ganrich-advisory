"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// Homepage teaser: a small, quiet video window beside the hero text (see .teaser-* in globals.css).
// - Server HTML carries only the poster image, so the page stays light. Visitors who prefer reduced
//   motion or have Data Saver on never download any video; the poster stays and is still clickable.
// - Otherwise a muted 720p loop is mounted only once the card scrolls into view (metadata preload).
// - Click or Enter opens a native modal dialog with the 1080p version, with sound and controls.
//   The dialog provides the focus trap, Esc to close and focus return to the card.
const POSTER = "/media/ganrich-teaser-poster.jpg";
const LOOP = "/media/ganrich-teaser-720-muted.mp4";
const FULL = "/media/ganrich-teaser-1080.mp4";
const CLOSING_LINE = "Your EU buyer is asking. Decide what to give, when and at what cost.";

export function HeroVideo() {
  const card = useRef<HTMLButtonElement>(null);
  const loop = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [motionOk, setMotionOk] = useState(false);
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);

  // Decide on the client whether autoplay is appropriate.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const update = () => setMotionOk(!reduce.matches && !conn?.saveData);
    update();
    reduce.addEventListener("change", update);
    return () => reduce.removeEventListener("change", update);
  }, []);

  // Mount (and play) the loop only while the card is on screen.
  useEffect(() => {
    const el = card.current;
    if (!el || !motionOk) { setVisible(false); return; }
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [motionOk]);

  // Pause the loop behind the open dialog.
  useEffect(() => {
    const v = loop.current;
    if (!v) return;
    if (open) v.pause(); else v.play().catch(() => {});
  }, [open, visible, motionOk]);

  function onPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    const el = card.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
    el.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
  }

  function onTimeUpdate() {
    const v = loop.current;
    if (v && bar.current && v.duration) bar.current.style.transform = "scaleX(" + (v.currentTime / v.duration).toFixed(4) + ")";
  }

  const close = useCallback(() => {
    setOpen(false);
    card.current?.focus();
  }, []);

  return (
    <div className="teaser">
      <button
        ref={card}
        type="button"
        className="teaser-card"
        aria-haspopup="dialog"
        aria-label="Watch the 28-second Ganrich Advisory teaser with sound. Opens a video player."
        onClick={() => setOpen(true)}
        onPointerMove={onPointerMove}
      >
        <span className="teaser-media" aria-hidden="true">
          {motionOk && visible ? (
            <video
              ref={loop}
              poster={POSTER}
              preload="metadata"
              playsInline
              autoPlay
              loop
              muted
              tabIndex={-1}
              onTimeUpdate={onTimeUpdate}
            >
              <source src={LOOP} type="video/mp4" />
            </video>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={POSTER} alt="" width={1920} height={1080} loading="lazy" decoding="async" />
          )}
          <span className="teaser-progress"><span ref={bar} /></span>
          <span className="teaser-play"><svg viewBox="0 0 24 24" width="14" height="14" focusable="false"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg></span>
        </span>
        <span className="teaser-label" aria-hidden="true">
          <span className="teaser-label-rest">Watch · 0:28</span>
          <span className="teaser-label-hover">Watch with sound · 0:28</span>
        </span>
      </button>
      {open && <TeaserDialog onClose={close} />}
    </div>
  );
}

function TeaserDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const prevOverflow = document.body.style.overflow;
    const prevPadding = document.body.style.paddingRight;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (gap > 0) document.body.style.paddingRight = gap + "px";
    if (!d.open) d.showModal();
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPadding;
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="teaser-dialog"
      aria-label="Ganrich Advisory teaser, 28 seconds. No spoken words; on-screen text only."
      onClose={onClose}
      onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
    >
      <div className="teaser-dialog-box">
        <button type="button" className="teaser-close" onClick={() => dialog.current?.close()} aria-label="Close video">
          <svg viewBox="0 0 24 24" width="16" height="16" focusable="false"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" /></svg>
        </button>
        <video poster={POSTER} preload="auto" playsInline controls autoPlay>
          <source src={FULL} type="video/mp4" />
        </video>
        <p>{CLOSING_LINE}</p>
      </div>
    </dialog>
  );
}
