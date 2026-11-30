/**
 * Interactive ("play") versions of library books: the child's finger is the flashlight.
 *
 * A scene pairs two paintings of the same composition: `dark` (the scary shadow) and `lit`
 * (what it really is). Light on a target slowly turns that part of `dark` into `lit`; once every
 * target is revealed the whole picture fades to `lit`. Positions are fractions of the picture
 * (0–1), so they hold at any screen size.
 *
 * Plan and research: docs/魔法手电筒-互动版方案.md
 */
import { getLibraryBook } from "@/library";

export interface FlashlightTarget {
  id: string;
  /** Centre of the shadow, as a fraction of the picture's width and height. */
  at: [number, number];
  /** Half-width and half-height of the soft oval that changes from shadow to the real thing. */
  size: [number, number];
}

export interface FlashlightScene {
  id: string;
  dark: string;
  lit: string;
  /** Pixel size of both paintings (they must match). */
  picture: [number, number];
  /** Where the beam starts: the head of the flashlight in the child's hand in `dark`. */
  source: [number, number];
  /** Where the light points when it is first switched on. */
  startAim: [number, number];
  targets: FlashlightTarget[];
  text: { before: string; after: string };
  /** One line for the grown-up, shown small at the top. */
  parentTip?: string;
}

export interface PlayBook {
  id: string;
  title: string;
  scenes: FlashlightScene[];
}

function magicFlashlight(): PlayBook {
  const book = getLibraryBook("magic-flashlight")!;
  const img = (name: string) => `/library/magic-flashlight/${name}.jpg`;
  return {
    id: book.id,
    title: book.title,
    scenes: [
      {
        // p03 → p04. Measured from the paintings: the monster's dark pixels centre on (0.87, 0.40),
        // its arms reach from x≈0.67 to the right edge and y≈0.10–0.63; the flashlight head is at (0.33, 0.57).
        // The oval is wide enough that the claws change too, instead of being left floating.
        id: "coat-rack",
        dark: img("p03"),
        lit: img("p04"),
        picture: [1024, 572],
        source: [0.335, 0.565],
        startAim: [0.6, 0.42],
        targets: [{ id: "coat-rack", at: [0.83, 0.37], size: [0.2, 0.37] }],
        text: { before: book.pages[2].text, after: book.pages[3].text },
        parentTip: "先别急着照，问问 TA：你猜墙角站着的是谁？",
      },
    ],
  };
}

export const PLAY_BOOKS: PlayBook[] = [magicFlashlight()];

export function getPlayBook(id: string) {
  return PLAY_BOOKS.find((b) => b.id === id);
}
