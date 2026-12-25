import { useEffect, useRef, useState } from "react";
import film from "@/designs/film/film.mp4";
import "./intro.css";
import { music } from "./music";

/* The film on arrival. Its last shot is not in the file but done here: red
   shapes fill the window and close into the disc that is really lying in the
   middle of the collection, so the picture leaves the film through the disc. */

/** Second of the film at which the red shapes take over. */
const HANDOVER = 26.7;
/** Seconds from there: filled, start closing, on the disc, gone. */
const FILLED = 0.6;
const CLOSE = 1;
const LANDED = 1.95;
const GONE = 2.3;
/** Angle of the shapes in the disc's own picture, so the two match. */
const PRINTED = 221.9;

const seg = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x: number) => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2);

type Props = { onReveal: () => void; onDone: () => void };

export default function Intro({ onReveal, onDone }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const shapes = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const calls = useRef({ onReveal, onDone });
  calls.current = { onReveal, onDone };

  useEffect(() => {
    const v = video.current!;
    const el = shapes.current!;
    let frame = 0;
    let alive = true;
    let start = -1;
    let revealed = false;

    /* Browsers refuse sound until the page has been touched. Then the film
       starts without it, and the first click, tap or key anywhere brings it. */
    const touches = ["pointerup", "touchend", "keydown"];
    const wake = () => {
      if (!v.muted || start >= 0 || navigator.userActivation?.isActive === false) return;
      v.muted = false;
      void v.play().catch(() => {
        v.muted = true;
        void v.play().catch(() => {});
      });
    };
    for (const e of touches) window.addEventListener(e, wake, { passive: true });
    void music.prepare().catch(() => {});
    v.play().catch(() => {
      if (!alive) return;
      v.muted = true;
      v.play().catch(() => alive && leave());
    });
    const leave = () => {
      calls.current.onReveal();
      calls.current.onDone();
    };
    v.addEventListener("error", leave);

    const run = (now: number) => {
      frame = requestAnimationFrame(run);
      if (start < 0) {
        if (v.currentTime < HANDOVER && !v.ended) return;
        start = now;
        setClosing(true);
      }
      const t = (now - start) / 1000;
      if (!revealed && t >= FILLED) {
        revealed = true;
        v.style.visibility = "hidden";
        el.parentElement!.dataset.open = "";
        // The track goes on by itself from the same second.
        music.play(v.currentTime, () => (v.muted = true));
        calls.current.onReveal();
      }
      const W = innerWidth;
      const H = innerHeight;
      const full = Math.hypot(W, H) * 0.52;
      const disc = document.querySelector(".dcc-slide[data-active] .dcc-disc")?.getBoundingClientRect();
      const idle = document.querySelector(".dcc-slide[data-active] .dcc-idle");
      const m = idle ? new DOMMatrix(getComputedStyle(idle).transform) : null;
      const turn = m ? (Math.atan2(m.b, m.a) * 180) / Math.PI : 0;
      const k = ease(seg(t, CLOSE, LANDED));
      // The box round a disc turned in space is a little larger than the disc.
      const r = t < CLOSE ? ease(seg(t, 0, FILLED)) * full : full + ((disc ? disc.height * 0.465 : full) - full) * k;
      const x = W / 2 + (disc ? disc.left + disc.width / 2 - W / 2 : 0) * k;
      const y = H / 2 + (disc ? disc.top + disc.height / 2 - H / 2 : 0) * k;
      const squeeze = disc ? 1 + (disc.width / disc.height - 1) * k : 1;
      el.style.width = el.style.height = `${2 * r}px`;
      el.style.transform = `translate(${x - r}px, ${y - r}px) scaleX(${squeeze})`;
      el.style.background = `conic-gradient(from ${PRINTED + turn - (1 - k) * 110 + (t < CLOSE ? t * 20 : 20)}deg, #dc121a 0 90deg, #ff3b2f 0 180deg, #b50d14 0 270deg, #ff5a1f 0)`;
      el.style.opacity = String(1 - seg(t, LANDED, GONE));
      if (t >= GONE) {
        cancelAnimationFrame(frame);
        // The last chord of the film rings on for a moment.
        window.setTimeout(() => calls.current.onDone(), 1800);
      }
    };
    frame = requestAnimationFrame(run);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      v.removeEventListener("error", leave);
      for (const e of touches) window.removeEventListener(e, wake);
    };
  }, []);

  return (
    <div className="in" data-closing={closing}>
      <video ref={video} src={film} playsInline preload="auto" aria-label="Ролик: сайт для напитков HEAT собирают из одного запроса" />
      <div className="in-shapes" ref={shapes} aria-hidden="true" />
      {!closing && (
        <div className="in-tools">
          <button type="button" onClick={() => { calls.current.onReveal(); calls.current.onDone(); }}>Пропустить</button>
        </div>
      )}
    </div>
  );
}
