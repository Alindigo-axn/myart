import { ArrowLeft } from "lucide-react";
import { useEffect, useState, type ComponentType, type MouseEvent } from "react";
import type { Design } from "./collection";

type Props = { design: Design; Page: ComponentType; onClose: () => void };

/** How long the cover is over the page, as in library.css. */
const CURTAIN = 1350;

export function Viewer({ design, Page, onClose }: Props) {
  const [started, setStarted] = useState(
    () => !design.intro || matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (started) return;
    const wait = window.setTimeout(() => setStarted(true), CURTAIN);
    return () => window.clearTimeout(wait);
  }, [started]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  /* The address belongs to the library here, so links inside a design that
     point at a place on its own page scroll there without changing it. */
  const stay = (e: MouseEvent) => {
    const link = (e.target as Element).closest?.('a[href^="#"]');
    if (!link || e.defaultPrevented) return;
    e.preventDefault();
    const id = link.getAttribute("href")!.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <main onClick={stay} style={started ? undefined : { height: "100svh", background: design.color }}>
        {started && <Page />}
      </main>
      <img className="lib-curtain" src={design.cover} alt="" aria-hidden />
      <button type="button" className="lib-back" onClick={onClose}>
        <ArrowLeft size={18} aria-hidden />
        Коллекция
      </button>
    </>
  );
}
