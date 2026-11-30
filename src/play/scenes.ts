/**
 * Interactive ("play") versions of library books: the child's finger is the flashlight.
 *
 * A book is a list of scenes, each one kind of play:
 * - door:    tap, and the door closes and the room goes dark.
 * - grope:   the room is nearly black; feeling around with a finger finds something.
 * - reveal:  two paintings of one composition, `dark` (the scary shadow) and `lit` (what it really
 *            is). Light on a target slowly turns that part of `dark` into `lit`; when every target
 *            is revealed the whole picture fades to `lit`.
 * - shadows: the light makes hand-shadow animals on the wall; farther light, bigger shadow.
 * - end:     a quiet last picture.
 *
 * Positions are fractions of the picture (0–1), so they hold at any screen size. The coordinates
 * below were measured from the paintings. Plan and research: docs/魔法手电筒-互动版方案.md
 */
import { getLibraryBook } from "@/library";

export type Vec = [number, number];

/** A soft oval on the picture: centre, then half-width and half-height (fractions of the picture). */
export interface Oval {
  at: Vec;
  size: Vec;
}

export type RevealSound = "coat" | "bear" | "cat" | "mom";

interface SceneBase {
  id: string;
  /** Story text before the child acts, and after. */
  text: { before: string; after: string };
  /** One line for the grown-up, shown small at the top. */
  parentTip?: string;
  /** Put the story text at the top when what the child looks for is at the bottom. */
  textAt?: "top";
}

export interface DoorScene extends SceneBase {
  kind: "door";
  image: string;
  /** The open doorway; it goes dark as the door closes. */
  door: Oval;
}

export interface GropeScene extends SceneBase {
  kind: "grope";
  image: string;
  /** What the hand is feeling for. */
  find: Oval;
  /** Where it lights up once found (the flashlight's lens). */
  lens: Vec;
}

export interface RevealScene extends SceneBase {
  kind: "reveal";
  dark: string;
  lit: string;
  /** Where the beam starts: the head of the flashlight in the child's hand in `dark`. */
  source: Vec;
  /** Where the light points when the scene opens. */
  startAim: Vec;
  targets: (Oval & { id: string })[];
  sound: RevealSound;
  /** Glowing eyes in the dark that blink until the light finds them. */
  eyes?: Vec[];
  /** Knock on the door when the scene opens. */
  knock?: boolean;
}

export interface ShadowScene extends SceneBase {
  kind: "shadows";
  /** The room. `patch` paints part of another picture of the same room over it, in the room's light. */
  room: string;
  patch?: { from: string; oval: Oval };
  source: Vec;
  startAim: Vec;
}

export interface EndScene extends SceneBase {
  kind: "end";
  image: string;
  /** The flashlight left on by the pillow; it glows softly. */
  glow: Vec;
}

export type PlayScene = DoorScene | GropeScene | RevealScene | ShadowScene | EndScene;

export interface PlayBook {
  id: string;
  title: string;
  /** Pixel size of every painting in the book (they must all match). */
  picture: Vec;
  dedication: string;
  scenes: PlayScene[];
}

function magicFlashlight(): PlayBook {
  const book = getLibraryBook("magic-flashlight")!;
  const img = (name: string) => `/library/magic-flashlight/${name}.jpg`;
  const text = (page: number) => book.pages[page - 1].text;
  // Wide enough that the monster's claws change too, instead of being left floating.
  const coatRack: Oval = { at: [0.83, 0.37], size: [0.2, 0.37] };

  return {
    id: book.id,
    title: book.title,
    picture: [1024, 572],
    dedication: book.dedication,
    scenes: [
      {
        kind: "door",
        id: "good-night",
        image: img("p01"),
        door: { at: [0.87, 0.45], size: [0.13, 0.5] },
        text: { before: text(1).split("\n")[0], after: text(1) },
        parentTip: "让 TA 点一下门口，跟妈妈说晚安。",
      },
      {
        kind: "grope",
        id: "find-flashlight",
        image: img("p02"),
        find: { at: [0.225, 0.79], size: [0.09, 0.1] },
        lens: [0.293, 0.785],
        textAt: "top",
        text: { before: text(2), after: text(2) },
        parentTip: "黑漆漆的。问问 TA：手电筒藏在哪儿呢？用手指摸一摸。",
      },
      {
        kind: "reveal",
        id: "coat-rack",
        dark: img("p03"),
        lit: img("p04"),
        source: [0.335, 0.565],
        startAim: [0.5, 0.3],
        targets: [{ id: "coat-rack", ...coatRack }],
        sound: "coat",
        text: { before: text(3), after: text(4) },
        parentTip: "先别急着照，问问 TA：你猜墙角站着的是谁？",
      },
      {
        kind: "reveal",
        id: "bear",
        dark: img("p05"),
        lit: img("p06"),
        source: [0.339, 0.568],
        startAim: [0.45, 0.3],
        targets: [{ id: "bear", at: [0.76, 0.36], size: [0.22, 0.38] }],
        sound: "bear",
        text: { before: text(5), after: text(6) },
        parentTip: "问问 TA：窗帘后面圆滚滚的，会是谁呀？",
      },
      {
        kind: "reveal",
        id: "cat",
        dark: img("p07"),
        lit: img("p08"),
        source: [0.397, 0.546],
        startAim: [0.55, 0.72],
        targets: [{ id: "cat", at: [0.79, 0.88], size: [0.17, 0.17] }],
        sound: "cat",
        textAt: "top",
        eyes: [
          [0.77, 0.887],
          [0.818, 0.887],
        ],
        text: { before: text(7), after: text(8) },
        parentTip: "床底下有两只眼睛在眨呢。你猜是谁？",
      },
      {
        kind: "shadows",
        id: "hand-shadows",
        room: img("p03"),
        patch: { from: img("p04"), oval: coatRack },
        source: [0.335, 0.565],
        startAim: [0.62, 0.3],
        text: { before: text(9), after: text(9) },
        parentTip: "照远一点，影子变大了吗？照近一点呢？再按一下，换一只。",
      },
      {
        kind: "reveal",
        id: "door-shadow",
        dark: img("p10"),
        lit: img("p11"),
        source: [0.322, 0.642],
        startAim: [0.42, 0.5],
        targets: [{ id: "mom", at: [0.77, 0.38], size: [0.24, 0.4] }],
        sound: "mom",
        knock: true,
        text: { before: text(10), after: text(11) },
        parentTip: "咚咚咚，是谁来了？照照门口看看。",
      },
      {
        kind: "end",
        id: "sleep",
        image: img("p12"),
        glow: [0.19, 0.81],
        textAt: "top",
        text: { before: text(12), after: text(12) },
        parentTip: "问问 TA：豆豆为什么让手电筒开着呀？",
      },
    ],
  };
}

export const PLAY_BOOKS: PlayBook[] = [magicFlashlight()];

export function getPlayBook(id: string) {
  return PLAY_BOOKS.find((b) => b.id === id);
}

/** Every painting a book uses, for preloading. */
export function sceneImages(scene: PlayScene): string[] {
  switch (scene.kind) {
    case "door":
    case "grope":
    case "end":
      return [scene.image];
    case "reveal":
      return [scene.dark, scene.lit];
    case "shadows":
      return scene.patch ? [scene.room, scene.patch.from] : [scene.room];
  }
}
