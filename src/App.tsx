import { Suspense, lazy, useCallback, useEffect, useState, type ComponentType } from "react";
import { flushSync } from "react-dom";
import { COLLECTION, type Design } from "./library/collection";
import { Library } from "./library/Library";
import { Viewer } from "./library/Viewer";

const Intro = lazy(() => import("./library/Intro"));

type Opened = { design: Design; Page: ComponentType };

/** The disc in the middle on arrival. */
const FIRST = "heat-drinks";

const fromHash = () => COLLECTION.find((d) => d.id === location.hash.slice(1));

/** Runs a change as a view transition where the browser has them. */
const change = (update: () => void) => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.startViewTransition) update();
  else document.startViewTransition(() => flushSync(update));
};

export default function App() {
  const [opened, setOpened] = useState<Opened | null>(null);
  const [selected, setSelected] = useState<string | null>(fromHash()?.id ?? FIRST);
  const [failed, setFailed] = useState(false);
  // The film plays on arrival at the collection, not on a link to one design.
  const [film, setFilm] = useState(
    () => !location.hash && !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  // Under the film the collection stands ready, but out of reach.
  const [covered, setCovered] = useState(film);

  // The address decides what is shown, so Back and shared links work.
  useEffect(() => {
    let turn = 0;
    const follow = async () => {
      const mine = ++turn;
      const design = fromHash();
      if (!design) {
        change(() => setOpened(null));
        return;
      }
      setSelected(design.id);
      setFilm(false);
      setCovered(false);
      setFailed(false);
      try {
        const { default: Page } = await design.load();
        if (mine !== turn) return;
        change(() => {
          setOpened({ design, Page });
          window.scrollTo(0, 0);
        });
      } catch {
        if (mine === turn) setFailed(true);
      }
    };
    if (location.hash) void follow();
    window.addEventListener("hashchange", follow);
    return () => {
      turn += 1;
      window.removeEventListener("hashchange", follow);
    };
  }, []);

  useEffect(() => {
    document.title = opened ? `${opened.design.title} | Коллекция дизайнов` : "Коллекция дизайнов";
  }, [opened]);

  const close = useCallback(() => {
    location.hash = "";
  }, []);

  if (opened) return <Viewer key={opened.design.id} {...opened} onClose={close} />;
  return (
    <>
      <div inert={covered}>
    <Library
      designs={COLLECTION}
      selected={selected}
      failed={failed}
      onSelect={setSelected}
      onOpen={(id) => {
        // Asking again after a failed load: the address is already right.
        if (location.hash === `#${id}`) window.dispatchEvent(new HashChangeEvent("hashchange"));
        else location.hash = id;
      }}
    />
      </div>
      {film && (
        <Suspense fallback={<div className="lib-wait" />}>
          <Intro onReveal={() => setCovered(false)} onDone={() => setFilm(false)} />
        </Suspense>
      )}
    </>
  );
}
