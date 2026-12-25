import { useEffect, useRef } from "react";
import film from "./film.mp4";
import "./page.css";

/** The film itself. It ends by leaving through the disc, so then the page does
    too. Its source is the page in /film at the root of the project. */
export default function Film() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    // On a direct link nobody has touched the page yet, and sound is refused.
    v.play().catch(() => {
      v.muted = true;
      v.play().catch(() => {});
    });
  }, []);
  return (
    <div className="film-page">
      <video ref={video} src={film} controls onEnded={() => { location.hash = ""; }} playsInline preload="auto" aria-label="Ролик: сайт для напитков HEAT собирают из одного запроса" />
    </div>
  );
}
