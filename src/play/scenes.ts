/**
 * Interactive ("play") versions of library books.
 *
 * A book is a list of scenes, each one kind of play. In 《魔法手电筒》 the child's finger is the
 * flashlight:
 * - door:    tap, and the door closes and the room goes dark.
 * - grope:   the room is nearly black; feeling around with a finger finds something.
 * - reveal:  two paintings of one composition, `dark` (the scary shadow) and `lit` (what it really
 *            is). Light on a target slowly turns that part of `dark` into `lit`; when every target
 *            is revealed the whole picture fades to `lit`.
 * - shadows: the light makes hand-shadow animals on the wall; farther light, bigger shadow.
 * - end:     a quiet last picture.
 *
 * In 《阿嚏！》 (for 1–2 year olds) every page is one kind:
 * - tap:     tap the animal's nose, ears, tummy…, and it sneezes, perks up, giggles….
 *
 * In 《雾蒙蒙的窗户》 (2–4) the screen is a fogged-up window:
 * - wipe:    wipe the fog away to find who is outside; they splash, shake, flutter, wave.
 *
 * Positions are fractions of the picture (0–1), so they hold at any screen size. The coordinates
 * below were measured from the paintings. Plans: docs/魔法手电筒-互动版方案.md, docs/阿嚏-分镜.md,
 * docs/雾蒙蒙的窗户-分镜.md
 */
import { getLibraryBook } from "@/library";
import { ACHOO_TEXT, FOGGY_TEXT, HUNGRY_TEXT } from "@/library/stories";
import type { Box } from "./fog";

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
  /** Another once the child has done it, in place of `parentTip`: the part to play off screen. */
  afterTip?: string;
  /** Put the story text at the top when what the child looks for is at the bottom. */
  textAt?: "top";
  /** Move the parent tip from the middle to the right, when what the child looks for is under it. */
  tipAt?: "right";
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

/** What a tap on the right spot sets off. Each is choreographed in tap.ts. */
export type TapReaction = "sneeze" | "ears" | "giggle" | "yawn" | "stomp" | "clap" | "sleep";

export interface TapScene extends SceneBase {
  kind: "tap";
  /**
   * Before and after: two paintings of one composition in which only the animal moves (the
   * action one made by editing the first in Gemini, see docs/阿嚏-分镜.md).
   */
  image: string;
  action: string;
  /** Where to tap: the nose, the two ears…. Hits are counted a little outside, for small fingers. */
  part: Oval[];
  /** The whole animal: a tap elsewhere on it makes `part` glow, to show where to tap. */
  body: Oval;
  /** Where `action` is shown over `image`; the whole picture when left out. */
  swap?: Oval;
  reaction: TapReaction;
  /** Sound words that pop out, one per beat, for the grown-up to read aloud. */
  words: { text: string; at: Vec }[];
  /** Where sparkles, puffs, dust or z's come from. */
  burst: Vec[];
}

/** What a visitor does once wiped clear. Each is choreographed in wipe.ts. */
export type WipeReaction = "splash" | "shake" | "flutter" | "wave" | "rainbow" | "draw";

export interface WipeScene extends SceneBase {
  kind: "wipe";
  /** The view through the clear window. The fog over it is drawn by code (fog.ts). */
  image: string;
  /** The same view with the visitor reacting (a Gemini edit of `image`), shown inside `swap`. */
  action?: string;
  swap?: Oval;
  /** The glass: only this part fogs up; the frame and sill stay as painted. */
  glass: Box;
  /** Who is behind the fog. Without it (rain stopped, free drawing) the whole glass counts. */
  target?: Oval;
  /** Share of `target` (or of the glass) that has to be wiped clear, 0–1. */
  clear: number;
  reaction: WipeReaction;
  /** Rain falling behind the glass. */
  rain?: boolean;
  /** Sound words, one per beat, for the grown-up to read aloud. */
  words: { text: string; at: Vec }[];
  /** Where drops, notes, hearts or sparkles come from. */
  burst: Vec[];
  /** Pattern of the fog; the static book (made by /dev/compose) uses the same. */
  seed?: number;
}

export type FoodId = "carrot" | "bone" | "banana" | "fish" | "bottle";

export interface FeedScene extends SceneBase {
  kind: "feed";
  /** The hungry animal, nothing on the blanket. */
  image: string;
  /** The same picture with nobody there: the animal is cut out by comparing the two, so it can move. */
  empty?: string;
  /** The same picture with the animal eating (a Gemini edit of `image`), shown inside `swap`. */
  action: string;
  swap?: Oval;
  /** The animal: food dropped anywhere on it is offered; a tap on it makes its tummy rumble. */
  body: Oval;
  /** Where food flies into. */
  mouth: Vec;
  /** Food on the blanket: a cut-out picture, where its centre sits, its width (share of the picture), its tilt in radians. */
  foods: { food: FoodId; src: string; at: Vec; width: number; angle?: number }[];
  /** What it eats; "all" for the bear. */
  wants: FoodId[] | "all";
  /** How many it eats before it is full; 1 when left out. */
  eat?: number;
  /** Sound words for the grown-up to read aloud, popping up at `wordAt`; `full` (嗝！) once it has eaten its fill, beside the mouth. */
  words: { yum: string; no: string; rumble: string; full?: string };
  wordAt: Vec;
}

export type PlayScene = DoorScene | GropeScene | RevealScene | ShadowScene | EndScene | TapScene | WipeScene | FeedScene;

export interface PlayBook {
  id: string;
  title: string;
  /** Shape of the paintings (width, height). Every painting must have this shape; sizes may differ. */
  picture: Vec;
  dedication: string;
  /** One line on the opening screen: how to play. */
  howTo: string;
  /** The button on the last scene; "晚安" when left out. */
  finale?: string;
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
    howTo: "手指按住屏幕移动，手电筒的光就跟着走",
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

function achoo(): PlayBook {
  const book = getLibraryBook("achoo")!;
  const img = (name: string) => `/library/achoo/${name}.jpg`;
  const page = (n: number) => ({
    image: img(`p0${n}`),
    action: img(`p0${n}-act`),
    text: ACHOO_TEXT[n - 1],
  });

  return {
    id: book.id,
    title: book.title,
    picture: [1536, 864],
    dedication: book.dedication,
    howTo: "点一点小动物，看看会怎么样",
    scenes: [
      {
        kind: "tap",
        id: "nose",
        ...page(1),
        part: [{ at: [0.495, 0.375], size: [0.065, 0.095] }],
        body: { at: [0.505, 0.5], size: [0.14, 0.4] },
        swap: { at: [0.49, 0.48], size: [0.25, 0.52] },
        reaction: "sneeze",
        words: [{ text: "阿嚏！", at: [0.24, 0.27] }],
        burst: [[0.43, 0.46]],
        parentTip: "问问 TA：小熊的鼻子在哪儿？",
        afterTip: "你的鼻子在哪儿？摸一摸。",
      },
      {
        kind: "tap",
        id: "ears",
        ...page(2),
        part: [
          { at: [0.39, 0.42], size: [0.06, 0.25] },
          { at: [0.61, 0.4], size: [0.06, 0.24] },
        ],
        body: { at: [0.5, 0.5], size: [0.17, 0.38] },
        swap: { at: [0.5, 0.42], size: [0.22, 0.6] },
        reaction: "ears",
        words: [{ text: "噗！", at: [0.25, 0.14] }],
        burst: [
          [0.41, 0.04],
          [0.58, 0.04],
        ],
        parentTip: "问问 TA：小兔的耳朵在哪儿？",
        afterTip: "揪揪宝宝的小耳朵。",
      },
      {
        kind: "tap",
        id: "tummy",
        ...page(3),
        part: [{ at: [0.5, 0.63], size: [0.1, 0.14] }],
        body: { at: [0.5, 0.5], size: [0.17, 0.37] },
        swap: { at: [0.5, 0.5], size: [0.24, 0.5] },
        reaction: "giggle",
        words: [{ text: "咯咯咯！", at: [0.25, 0.18] }],
        burst: [
          [0.36, 0.42],
          [0.64, 0.42],
        ],
        parentTip: "问问 TA：小鸭的肚子在哪儿？",
        afterTip: "挠挠宝宝的小肚子。",
      },
      {
        kind: "tap",
        id: "mouth",
        ...page(4),
        part: [{ at: [0.5, 0.45], size: [0.11, 0.08] }],
        body: { at: [0.5, 0.55], size: [0.16, 0.34] },
        swap: { at: [0.5, 0.53], size: [0.27, 0.48] },
        reaction: "yawn",
        words: [{ text: "啊——呜", at: [0.22, 0.24] }],
        burst: [[0.5, 0.42]],
        parentTip: "问问 TA：小青蛙的嘴巴在哪儿？",
        afterTip: "大人先打个哈欠，再一起张大嘴巴：啊——呜。",
      },
      {
        kind: "tap",
        id: "feet",
        ...page(5),
        // Both front feet; the gap between them counts too.
        part: [{ at: [0.49, 0.865], size: [0.13, 0.085] }],
        body: { at: [0.49, 0.5], size: [0.19, 0.42] },
        // No `swap`: the whole picture changes, since the blocks and the car jiggle too.
        reaction: "stomp",
        words: [
          { text: "咚！", at: [0.27, 0.6] },
          { text: "咚！", at: [0.72, 0.64] },
          { text: "咚！", at: [0.5, 0.62] },
        ],
        burst: [
          [0.42, 0.93],
          [0.56, 0.93],
        ],
        textAt: "top",
        tipAt: "right",
        parentTip: "问问 TA：大象的脚在哪儿？",
        afterTip: "跺跺宝宝的小脚。",
      },
      {
        kind: "tap",
        id: "paw",
        ...page(6),
        part: [{ at: [0.355, 0.47], size: [0.06, 0.1] }],
        body: { at: [0.52, 0.52], size: [0.17, 0.42] },
        swap: { at: [0.47, 0.45], size: [0.3, 0.5] },
        reaction: "clap",
        words: [{ text: "啪！", at: [0.22, 0.16] }],
        burst: [[0.35, 0.47]],
        parentTip: "问问 TA：小猫的小手在哪儿？",
        afterTip: "和宝宝拍拍手。",
      },
      {
        kind: "tap",
        id: "head",
        ...page(7),
        part: [{ at: [0.49, 0.29], size: [0.09, 0.13] }],
        // Everyone in the bed: a tap on any friend shows where the bear's head is.
        body: { at: [0.5, 0.45], size: [0.38, 0.36] },
        // No `swap`: the whole picture changes, since the lamp dims too.
        reaction: "sleep",
        words: [{ text: "呼——", at: [0.15, 0.14] }],
        burst: [[0.57, 0.2]],
        parentTip: "问问 TA：小熊的头在哪儿？",
        afterTip: "摸摸宝宝的头，说晚安。",
      },
    ],
  };
}

function foggyWindow(): PlayBook {
  const book = getLibraryBook("foggy-window")!;
  const img = (name: string) => `/library/foggy-window/${name}.jpg`;
  // The same window on every page: the glass, inside the white frame and above the sill.
  const glass: Box = { x: [0.079, 0.921], y: [0.108, 0.848], keep: [{ at: [0.14, 0.79], size: [0.055, 0.07] }] };
  const page = (n: number, action = true) => ({
    image: img(`p0${n}`),
    ...(action ? { action: img(`p0${n}-act`) } : {}),
    glass,
    text: FOGGY_TEXT[n - 1],
    seed: n,
  });

  return {
    id: book.id,
    title: book.title,
    picture: [1376, 768],
    dedication: book.dedication,
    howTo: "窗户起雾啦，用手指擦一擦",
    finale: "完",
    scenes: [
      {
        kind: "wipe",
        id: "duck",
        ...page(1),
        target: { at: [0.34, 0.64], size: [0.07, 0.13] },
        swap: { at: [0.36, 0.6], size: [0.17, 0.25] },
        clear: 0.5,
        reaction: "splash",
        rain: true,
        words: [{ text: "啪嗒！", at: [0.16, 0.32] }],
        burst: [[0.35, 0.74]],
        parentTip: "先别急着擦，问问 TA：黄黄的，会是什么？",
        afterTip: "学小鸭子踩水：啪嗒，啪嗒。",
      },
      {
        kind: "wipe",
        id: "puppy",
        ...page(2),
        target: { at: [0.585, 0.68], size: [0.08, 0.14] },
        swap: { at: [0.6, 0.62], size: [0.16, 0.3] },
        clear: 0.5,
        reaction: "shake",
        rain: true,
        words: [{ text: "哗啦啦！", at: [0.36, 0.34] }],
        burst: [[0.585, 0.62]],
        parentTip: "棕棕的、毛茸茸的，猜猜是谁？",
        afterTip: "学小狗甩一甩：摇摇头，抖抖身子。",
      },
      {
        kind: "wipe",
        id: "bird",
        ...page(3),
        target: { at: [0.81, 0.24], size: [0.06, 0.1] },
        swap: { at: [0.81, 0.25], size: [0.11, 0.17] },
        clear: 0.5,
        reaction: "flutter",
        rain: true,
        words: [{ text: "啾啾！", at: [0.5, 0.2] }],
        burst: [[0.81, 0.2]],
        parentTip: "红红的小点点在哪儿？",
        afterTip: "用小手当叶子，盖在头上躲雨。",
      },
      {
        kind: "wipe",
        id: "mum",
        ...page(4),
        // The big blue umbrella and the coat under it.
        target: { at: [0.63, 0.5], size: [0.12, 0.26] },
        swap: { at: [0.64, 0.5], size: [0.16, 0.33] },
        clear: 0.45,
        reaction: "wave",
        rain: true,
        words: [{ text: "妈妈！", at: [0.32, 0.3] }],
        burst: [[0.58, 0.36]],
        parentTip: "越来越近了……会是谁呢？",
        afterTip: "和妈妈挥挥手。",
      },
      {
        kind: "wipe",
        id: "rainbow",
        ...page(5, false),
        clear: 0.6,
        reaction: "rainbow",
        words: [{ text: "哇——", at: [0.5, 0.4] }],
        // Along the rainbow.
        burst: [
          [0.25, 0.42],
          [0.46, 0.17],
          [0.7, 0.24],
        ],
        parentTip: "雨停了，用整只手把窗户擦干净。",
        afterTip: "彩虹在哪儿？指一指。",
      },
      {
        kind: "wipe",
        id: "draw",
        // The rainbow garden again, behind fresh fog: nothing to find, draw anything.
        ...page(5, false),
        text: FOGGY_TEXT[5],
        seed: 6,
        clear: 0.04,
        reaction: "draw",
        words: [],
        burst: [],
        parentTip: "画什么都行，大人也画一个。",
        afterTip: "下次下雨，对着真的窗户哈口气，一起画一画。",
      },
    ],
  };
}

function whoIsHungry(): PlayBook {
  const book = getLibraryBook("who-is-hungry")!;
  const img = (name: string) => `/library/who-is-hungry/${name}.jpg`;
  const food = (id: FoodId) => `/library/who-is-hungry/food-${id}.png`;
  // The blanket is the same on every page; food lies on it to the left and the right of the animal.
  // Each is about 12% of the picture long, lying down (the cut-outs stand upright).
  const LEFT: Vec = [0.24, 0.69];
  const RIGHT: Vec = [0.78, 0.69];
  const lying = {
    carrot: { food: "carrot", src: food("carrot"), width: 0.052, angle: -1.4 },
    bone: { food: "bone", src: food("bone"), width: 0.05, angle: 1.5 },
    banana: { food: "banana", src: food("banana"), width: 0.07, angle: 1.45 },
    fish: { food: "fish", src: food("fish"), width: 0.08, angle: -1.5 },
    bottle: { food: "bottle", src: food("bottle"), width: 0.055, angle: 0 },
  } as const;
  const at = (id: FoodId, where: Vec) => ({ ...lying[id], at: where });
  const page = (n: number) => ({
    image: img(`p0${n}`),
    action: img(`p0${n}-act`),
    empty: img("picnic"),
    text: HUNGRY_TEXT[n - 1],
  });
  const words = { yum: "啊呜！", no: "不要，不要！", rumble: "咕噜咕噜" };
  const wordAt: Vec = [0.24, 0.3];

  return {
    id: book.id,
    title: book.title,
    picture: [1376, 768],
    dedication: book.dedication,
    howTo: "把好吃的拖给小动物",
    scenes: [
      {
        kind: "feed",
        id: "bunny",
        ...page(1),
        foods: [at("carrot", LEFT), at("bone", RIGHT)],
        wants: ["carrot"],
        body: { at: [0.51, 0.5], size: [0.1, 0.24] },
        mouth: [0.5, 0.45],
        swap: { at: [0.5, 0.53], size: [0.15, 0.33] },
        words,
        wordAt,
        parentTip: "问问 TA：小兔爱吃什么？喂给它。",
        afterTip: "你也啊呜一大口！",
      },
      {
        kind: "feed",
        id: "puppy",
        ...page(2),
        foods: [at("banana", LEFT), at("bone", RIGHT)],
        wants: ["bone"],
        body: { at: [0.513, 0.52], size: [0.1, 0.21] },
        mouth: [0.498, 0.46],
        // Down to the wagging tail.
        swap: { at: [0.545, 0.55], size: [0.22, 0.34] },
        words,
        wordAt,
        parentTip: "小狗爱吃什么？",
        afterTip: "摇摇小屁股，学小狗摇尾巴。",
      },
      {
        kind: "feed",
        id: "monkey",
        ...page(3),
        foods: [at("carrot", [0.31, 0.65]), at("fish", [0.2, 0.745]), at("banana", RIGHT)],
        wants: ["banana"],
        body: { at: [0.515, 0.51], size: [0.1, 0.22] },
        mouth: [0.5, 0.46],
        swap: { at: [0.53, 0.53], size: [0.2, 0.34] },
        words,
        wordAt,
        parentTip: "这次有三样，小猴要哪个？",
        afterTip: "假装剥一根香蕉，啊呜。",
      },
      {
        kind: "feed",
        id: "bear",
        ...page(4),
        // The bear is wide: two on the left, tucked beside its foot.
        foods: [at("carrot", [0.24, 0.63]), at("fish", [0.2, 0.74]), at("bone", [0.8, 0.69])],
        wants: "all",
        eat: 3,
        body: { at: [0.5, 0.48], size: [0.15, 0.28] },
        mouth: [0.5, 0.36],
        swap: { at: [0.47, 0.485], size: [0.2, 0.4] },
        words: { ...words, rumble: "咕噜——咕噜——", full: "嗝！" },
        wordAt: [0.2, 0.3],
        parentTip: "大熊要吃哪个呀？",
        afterTip: "大人先打个响响的“嗝”。",
      },
      {
        kind: "feed",
        id: "baby",
        ...page(5),
        // The bottle stands up.
        foods: [at("bottle", [0.24, 0.615]), at("bone", RIGHT)],
        wants: ["bottle"],
        body: { at: [0.505, 0.51], size: [0.09, 0.22] },
        mouth: [0.5, 0.44],
        swap: { at: [0.5, 0.485], size: [0.15, 0.34] },
        words: { ...words, yum: "咕咚！" },
        wordAt,
        parentTip: "宝宝要吃什么？",
        afterTip: "假装喂宝宝一口：啊呜！",
      },
      {
        // Everyone full, lying together at dusk: touch the baby's tummy and they all fall asleep.
        kind: "tap",
        id: "night",
        image: img("p06"),
        action: img("p06-act"),
        text: HUNGRY_TEXT[5],
        part: [{ at: [0.5, 0.64], size: [0.06, 0.09] }],
        // Anyone on the blanket: a tap shows where the baby's tummy is.
        body: { at: [0.47, 0.5], size: [0.3, 0.3] },
        // No `swap`: the sky darkens too.
        reaction: "sleep",
        words: [{ text: "呼——", at: [0.2, 0.3] }],
        burst: [[0.56, 0.42]],
        parentTip: "问问 TA：宝宝的肚子在哪儿？",
        afterTip: "摸摸宝宝的小肚子，说晚安。",
      },
    ],
  };
}

export const PLAY_BOOKS: PlayBook[] = [magicFlashlight(), achoo(), foggyWindow(), whoIsHungry()];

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
    case "tap":
      return [scene.image, scene.action];
    case "wipe":
      return scene.action ? [scene.image, scene.action] : [scene.image];
    case "feed":
      return [scene.image, scene.action, ...(scene.empty ? [scene.empty] : []), ...scene.foods.map((f) => f.src)];
  }
}
