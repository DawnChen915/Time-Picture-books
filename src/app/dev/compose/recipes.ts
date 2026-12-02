/**
 * What /dev/compose makes for each book: every output is drawn from one or more paintings with the
 * same code the interactive version uses, so the static book matches it exactly.
 */
import { ctx2d, makeCanvas } from "@/play/flashlight";
import { drawFog, makeFog, Rain, WipeMask, type Box } from "@/play/fog";
import { layFoods } from "@/play/feed";
import { cutSheet } from "./cutout";
import { getPlayBook, type FeedScene, type FoodId, type WipeScene } from "@/play/scenes";

export interface Output {
  /** Where it is saved, under public/library. */
  path: string;
  /** Paintings it is drawn from (URLs). */
  from: string[];
  /** Draws it at the size of the first painting… */
  draw?(ctx: CanvasRenderingContext2D, images: HTMLImageElement[]): void;
  /** …or makes it at a size of its own. */
  make?(images: HTMLImageElement[]): HTMLCanvasElement;
}

/** The fog layer drawn over the canvas, with `wipe` (if given) cut out of it first. */
function fogOver(ctx: CanvasRenderingContext2D, view: HTMLImageElement, glass: Box, seed: number, wipe?: (mask: WipeMask) => void) {
  const { width: w, height: h } = ctx.canvas;
  const fog = makeFog(view, glass, w, h, seed);
  const mask = new WipeMask(w / h, 640);
  wipe?.(mask);
  drawFog(ctx, fog, mask, makeCanvas(w, h));
}

/** A smiley drawn with a fingertip in the fog, centred at `at`, radius `r` (shares of the width). */
function smiley(mask: WipeMask, at: [number, number], r: number, aspect: number) {
  const line = 0.0105;
  const pt = (a: number, rr: number, dx = 0, dy = 0): [number, number] => [at[0] + dx + Math.cos(a) * rr, at[1] + (dy + Math.sin(a) * rr) * aspect];
  const arc = (from: number, to: number, rr: number, dx = 0, dy = 0) => {
    const n = 40;
    for (let i = 0; i < n; i++) mask.stroke(pt(from + ((to - from) * i) / n, rr, dx, dy), pt(from + ((to - from) * (i + 1)) / n, rr, dx, dy), line);
  };
  arc(0, Math.PI * 2, r);
  mask.dab(...pt(0, 0, -r * 0.35, -r * 0.25), line * 1.6);
  mask.dab(...pt(0, 0, r * 0.35, -r * 0.25), line * 1.6);
  arc(Math.PI * 0.2, Math.PI * 0.8, r * 0.55, 0, r * 0.05);
}

/** Measured on the cover painting (4:3). */
const COVER: { glass: Box; duck: [number, number] } = {
  glass: { x: [0.079, 0.923], y: [0.08, 0.683] },
  duck: [0.34, 0.52],
};

function foggyWindow(): Output[] {
  const book = getPlayBook("foggy-window")!;
  const scenes = book.scenes as WipeScene[];
  const name = (n: number) => `foggy-window/s${String(n).padStart(2, "0")}.jpg`;
  const out: Output[] = [];

  scenes.slice(0, 5).forEach((s, i) => {
    // The foggy page, as the scene opens…
    out.push({
      path: name(i * 2 + 1),
      from: [s.image],
      draw: (ctx, [view]) => {
        ctx.drawImage(view, 0, 0, ctx.canvas.width, ctx.canvas.height);
        fogOver(ctx, view, s.glass, s.seed ?? 1);
      },
    });
    // …and the clear one, with the visitor reacting and the rain still falling.
    out.push({
      path: name(i * 2 + 2),
      from: [s.action ?? s.image],
      draw: (ctx, [view]) => {
        const { width: w, height: h } = ctx.canvas;
        ctx.drawImage(view, 0, 0, w, h);
        if (s.rain) new Rain().draw(ctx, s.glass, w, h, 3.3);
      },
    });
  });

  // The last page: fog again, with a smiley drawn in it, over the tree where the lines show up best.
  const last = scenes[5];
  out.push({
    path: name(11),
    from: [last.image],
    draw: (ctx, [view]) => {
      const { width: w, height: h } = ctx.canvas;
      ctx.drawImage(view, 0, 0, w, h);
      fogOver(ctx, view, last.glass, last.seed ?? 6, (mask) => smiley(mask, [0.66, 0.36], 0.085, w / h));
    },
  });

  // The cover: the window fogged up, wiped clear where the duck is looking in.
  out.push({
    path: "foggy-window/cover.jpg",
    from: ["/library/foggy-window/cover-clear.jpg"],
    draw: (ctx, [view]) => {
      ctx.drawImage(view, 0, 0, ctx.canvas.width, ctx.canvas.height);
      fogOver(ctx, view, COVER.glass, 9, (mask) => {
        const [cx, cy] = COVER.duck;
        const aspect = view.naturalWidth / view.naturalHeight;
        // A round patch scrubbed in circles, the way a small hand wipes, and drips running down below.
        let prev: [number, number] = [cx, cy];
        for (let a = 0; a <= Math.PI * 5; a += 0.15) {
          const r = 0.015 + (0.1 * a) / (Math.PI * 5);
          const next: [number, number] = [cx + Math.cos(a) * r, cy + Math.sin(a) * r * aspect * 0.9];
          mask.stroke(prev, next, 0.04);
          prev = next;
        }
        for (const dx of [-0.08, 0.02, 0.1]) mask.stroke([cx + dx, cy + 0.13], [cx + dx, COVER.glass.y[1] - 0.01 - Math.abs(dx) * 0.2], 0.004);
      });
    },
  });
  return out;
}

function whoIsHungry(): Output[] {
  const book = getPlayBook("who-is-hungry")!;
  const feeds = book.scenes.filter((s): s is FeedScene => s.kind === "feed");
  const name = (n: number) => `who-is-hungry/s${String(n).padStart(2, "0")}.jpg`;
  const eats = (s: FeedScene, id: FoodId) => s.wants === "all" || s.wants.includes(id);

  // The food cut-outs, from one sheet with the five in a row on white.
  const sheet = "/library/who-is-hungry/food.jpg";
  const order: FoodId[] = ["carrot", "bone", "banana", "fish", "bottle"];
  const out: Output[] = order.map((id, k) => ({
    path: `who-is-hungry/food-${id}.png`,
    from: [sheet],
    make: ([image]) => cutSheet(image, order.length)[k],
  }));

  feeds.forEach((s, i) => {
    const sprites = s.foods.map((f) => f.src);
    /** The painting, with the food that `shows` keeps laid on the blanket exactly as the scene opens. */
    const page = (shows: (id: FoodId) => boolean): Output["draw"] => {
      return (ctx, [view, ...pictures]) => {
        ctx.drawImage(view, 0, 0, ctx.canvas.width, ctx.canvas.height);
        const laid = s.foods.map((f, j) => ({ image: pictures[j], at: f.at, width: f.width, angle: f.angle ?? 0, id: f.food }));
        layFoods(ctx, laid.filter((f) => shows(f.id)));
      };
    };
    // "Who is hungry?", the food laid out…
    out.push({ path: name(i * 2 + 1), from: [s.image, ...sprites], draw: page(() => true) });
    // …and eating it, with what it didn't want still lying there.
    out.push({ path: name(i * 2 + 2), from: [s.action, ...sprites], draw: page((id) => !eats(s, id)) });
  });

  // The last page: everyone asleep.
  const last = book.scenes[book.scenes.length - 1];
  if (last.kind === "tap") {
    out.push({ path: name(11), from: [last.action], draw: (ctx, [view]) => ctx.drawImage(view, 0, 0, ctx.canvas.width, ctx.canvas.height) });
  }
  return out;
}

export const RECIPES: Record<string, () => Output[]> = {
  "foggy-window": foggyWindow,
  "who-is-hungry": whoIsHungry,
};

/** Make one output: at the size of its first painting, unless it has a size of its own. */
export function render(output: Output, images: HTMLImageElement[]) {
  if (output.make) return output.make(images);
  const c = makeCanvas(images[0].naturalWidth, images[0].naturalHeight);
  output.draw?.(ctx2d(c), images);
  return c;
}
