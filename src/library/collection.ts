import type { ComponentType } from "react";

export type DesignMeta = {
  /** Place in the row of discs. */
  order: number;
  title: string;
  /** One or two sentences, read out by screen readers but not shown. */
  text: string;
  tags: string[];
  /** Picture on the disc, cropped to a circle around its middle: a URL or an imported file. */
  cover: string;
  /** What it is, in a word or two. */
  kind: string;
  /** Lettering on the disc is set in `ink` with an outline in `color`. */
  color: string;
  ink: string;
  /** The page opens with an animation of its own: it starts only once the
      cover is gone, on `color`. */
  intro?: boolean;
};

type Page = { default: ComponentType };
export type Design = DesignMeta & { id: string; load: () => Promise<Page> };

/* Every folder in src/designs is one design: meta.ts describes the disc,
   index.tsx is the page inside. A new folder joins the row by itself. */
const metas = import.meta.glob<{ default: DesignMeta }>("../designs/*/meta.ts", { eager: true });
const pages = import.meta.glob<Page>("../designs/*/index.tsx");

export const COLLECTION: Design[] = Object.entries(metas)
  .map(([path, meta]) => ({
    ...meta.default,
    id: path.split("/").at(-2)!,
    load: pages[path.replace("meta.ts", "index.tsx")],
  }))
  .sort((a, b) => a.order - b.order);
