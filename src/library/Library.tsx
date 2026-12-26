import { ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import DiscCascadeCarousel, { type DiscCascadeItem } from "@/components/ui/disc-cascade-carousel";
import type { Design } from "./collection";

type Props = {
  designs: Design[];
  /** The disc in the middle. */
  selected: string | null;
  failed: boolean;
  onSelect: (id: string) => void;
  onOpen: (id: string) => void;
};

/** The line needs this many discs to run round without a gap, so a shorter
    collection goes round more than once. */
const LINE = 7;

export function Library({ designs, selected, failed, onSelect, onOpen }: Props) {
  const discs = useMemo(
    () => Array.from({ length: Math.ceil(LINE / designs.length) }, () => designs).flat(),
    [designs],
  );
  const items = useMemo<DiscCascadeItem[]>(
    () =>
      discs.map((d) => ({
        title: d.title,
        src: d.cover,
        ink: d.ink,
        halo: d.color,
        fine: "",
        credits: [
          { label: "Вид", value: d.kind },
          { label: "Внутри", value: d.tags },
        ],
      })),
    [discs],
  );
  // A design can be on the line twice, so the place is kept, not the design.
  // It starts on a copy in the middle, with discs waiting on both sides.
  const [index, setIndex] = useState(() => {
    const own = Math.max(0, designs.findIndex((d) => d.id === selected));
    return own + designs.length * Math.floor(discs.length / designs.length / 2);
  });
  const current = discs[index];
  const go = useCallback(
    (i: number) => {
      const place = (i + discs.length) % discs.length;
      setIndex(place);
      onSelect(discs[place].id);
    },
    [discs, onSelect],
  );

  // Fetch the page while its disc is being looked at, so it opens at once.
  useEffect(() => {
    current.load().catch(() => {});
  }, [current]);

  // The arrows work before anything on the page has been touched.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step || e.defaultPrevented || (e.target as Element).closest?.(".dcc-root")) return;
      e.preventDefault();
      go(index + step);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [index, go]);

  return (
    <main>
      <DiscCascadeCarousel
        items={items}
        unique={designs.length}
        index={index}
        defaultIndex={index}
        onIndexChange={go}
        onSelect={() => onOpen(current.id)}
        loop
        wheelY
        discSize="clamp(200px, min(50svh, 58vw), 480px)"
        brand="Коллекция"
        indexLabel="Все дизайны"
        hint=""
        background="radial-gradient(120% 90% at 50% 40%, #1d1d21, #0b0b0d)"
        color="#ecebe7"
        serif='"Oranienbaum", "Times New Roman", serif'
        sans='"Golos Text Variable", system-ui, sans-serif'
        display='"Oswald Variable", Impact, sans-serif'
        ariaLabel="Коллекция дизайнов"
        className="lib"
        footer={
          <>
            <p className="dcc-sr">{current.text}</p>
            {failed && <p className="lib-text" role="alert">Не загрузилось. Проверьте интернет и нажмите ещё раз.</p>}
            <button type="button" className="lib-open" onClick={() => onOpen(current.id)}>
              Открыть
              <ArrowUpRight size={20} aria-hidden />
            </button>
          </>
        }
      />
      <a className="lib-by" href="https://t.me/aimaxn" target="_blank" rel="noopener">
        автор дизайнов
        <span>@aimaxn в telegram</span>
      </a>
    </main>
  );
}
