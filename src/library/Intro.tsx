import { useEffect, useRef, useState } from "react";
import film from "./film.mp4";
import "./intro.css";
import { vapour } from "./vapour";

/* The film on arrival. Its last picture turns into vapour, and the collection
   is already standing underneath. */

/** Second of the film at which the picture starts to go: a downbeat. */
const HANDOVER = 28.6;
/** Seconds until nothing is left. The sound of the file fades as long. */
const GONE = 2.2;

type Props = { onReveal: () => void; onDone: () => void };

export default function Intro({ onReveal, onDone }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const mist = useRef<HTMLCanvasElement>(null);
  const [closing, setClosing] = useState(false);
  const calls = useRef({ onReveal, onDone });
  calls.current = { onReveal, onDone };

  useEffect(() => {
    const v = video.current!;
    const root = v.parentElement!;
    const mistOf = vapour(mist.current!);
    let frame = 0;
    let alive = true;
    let start = -1;
    let steam = false;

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
        // The same picture is drawn before the film is hidden, so nothing blinks.
        steam = mistOf?.take(v) ?? false;
        if (steam) {
          mistOf!.draw(0, 0);
          v.style.visibility = "hidden";
        }
        else root.style.background = getComputedStyle(root).backgroundColor;
        root.dataset.open = "";
        calls.current.onReveal();
      }
      const t = (now - start) / 1000;
      const p = Math.min(1, t / GONE);
      if (steam) mistOf!.draw(p, t);
      else {
        // Without WebGL the whole picture melts away at once.
        root.style.opacity = String((1 - p) ** 1.5);
        v.style.filter = `blur(${p * 24}px)`;
      }
      if (p >= 1) {
        cancelAnimationFrame(frame);
        calls.current.onDone();
      }
    };
    frame = requestAnimationFrame(run);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      mistOf?.end();
      v.removeEventListener("error", leave);
      for (const e of touches) window.removeEventListener(e, wake);
    };
  }, []);

  return (
    <div className="in" data-closing={closing}>
      <video ref={video} src={film} playsInline preload="auto" aria-label="Ролик: сайт для напитков HEAT собирают из одного запроса" />
      <canvas className="in-mist" ref={mist} aria-hidden="true" />
      {!closing && (
        <div className="in-tools">
          <button type="button" onClick={() => { calls.current.onReveal(); calls.current.onDone(); }}>Пропустить</button>
        </div>
      )}
    </div>
  );
}
