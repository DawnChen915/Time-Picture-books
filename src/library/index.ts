/**
 * Ready-made books that need no characters: free to read, no image generation at read time.
 * Geometry books are drawn in SVG (art.tsx); story books use illustrations in public/library/<id>/.
 */
import type { ComponentType } from "react";
import type { StageId } from "@/lib/stages";
import { GEOMETRY_BOOKS } from "./geometry";
import { STORY_BOOKS } from "./stories";
import { TODDLER_BOOKS } from "./toddler";

export interface LibraryBook {
  id: string;
  title: string;
  summary: string;
  stage: StageId;
  ages: [number, number];
  /** Card colour on the catalog. */
  accent: string;
  /** Shown on the last page. Use \n for line breaks. */
  dedication: string;
  cover: ComponentType;
  /**
   * Keep text short and written to be read aloud; \n starts a new line.
   * layout "full": the picture fills the whole page and the text sits over its bottom edge,
   * for the big moments (a 4:3 picture fits best; standard pages use 16:9).
   */
  pages: { text: string; art: ComponentType; layout?: "standard" | "full" }[];
  /** Drawn in SVG (art.tsx): pastel cover with a light title band. */
  drawn?: boolean;
  /** The cover is pale at the bottom (a cream wall): dark title on a light band. Drawn books always are. */
  lightCover?: boolean;
  /** Illustrations not finished yet: hidden from the catalog, still readable at /library/<id>. */
  draft?: boolean;
}

export const LIBRARY: LibraryBook[] = [
  ...TODDLER_BOOKS,
  ...GEOMETRY_BOOKS.map((b) => ({ ...b, drawn: true })),
  ...STORY_BOOKS,
];

/** Books shown on the home page, youngest readers first. */
export const PUBLISHED = LIBRARY.filter((b) => !b.draft).sort((a, b) => a.ages[0] - b.ages[0] || a.ages[1] - b.ages[1]);

export function getLibraryBook(id: string) {
  return LIBRARY.find((b) => b.id === id);
}
