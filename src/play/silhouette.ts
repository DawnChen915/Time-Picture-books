/**
 * Cutting a figure out of a painting by comparing it with the same painting without the figure
 * (Gemini edits keep everything else in place). Used by the feed scene so an animal can shake its
 * head with the blanket showing behind it, not a ghost of itself.
 */
import { ctx2d, makeCanvas } from "./flashlight";
import type { Oval } from "./scenes";

/** Colour difference (0–255, largest channel) above which a pixel belongs to the figure. */
const THRESHOLD = 40;
/** Gaps in the outline narrower than about twice this (pixels) are closed before filling. */
const CLOSE = 5;

/** Grow (or with `shrink`, shrink) the set pixels of mask `m` by `r` in every direction (a square). */
export function grow(m: Uint8Array, w: number, h: number, r: number, shrink = false): Uint8Array {
  const want = shrink ? 0 : 1;
  const pass = (src: Uint8Array, horizontal: boolean) => {
    const out = new Uint8Array(src.length);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let hit = false;
        for (let k = -r; k <= r && !hit; k++) {
          const xx = horizontal ? x + k : x;
          const yy = horizontal ? y : y + k;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          if (src[yy * w + xx] === want) hit = true;
        }
        out[y * w + x] = hit ? want : 1 - want;
      }
    }
    return out;
  };
  return pass(pass(m, true), false);
}

/** The unset pixels of mask `m` that can be reached from its edges without crossing a set one (1), the rest 0. */
export function fromEdges(m: Uint8Array, w: number, h: number): Uint8Array {
  const reached = new Uint8Array(w * h);
  const stack: number[] = [];
  const push = (i: number) => {
    if (!m[i] && !reached[i]) {
      reached[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < w; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    push(y * w);
    push(y * w + w - 1);
  }
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % w;
    if (x > 0) push(i - 1);
    if (x < w - 1) push(i + 1);
    if (i >= w) push(i - w);
    if (i < w * (h - 1)) push(i + w);
  }
  return reached;
}

export interface Silhouette {
  /** The figure alone, transparent elsewhere, at the painting's size. */
  figure: HTMLCanvasElement;
  /** The painting without the figure, only where the figure was (a little wider): paint it first, then move the figure over it. */
  behind: HTMLCanvasElement;
}

/**
 * Cut the figure out of `image`, looking only inside oval `near`'s box: where `image` differs from
 * `empty`, closed up and with its holes filled (a white tummy on a white check still counts).
 */
export function silhouette(image: HTMLImageElement, empty: HTMLImageElement, near: Oval): Silhouette {
  const W = image.naturalWidth;
  const H = image.naturalHeight;
  const x0 = Math.max(0, Math.floor((near.at[0] - near.size[0]) * W));
  const x1 = Math.min(W, Math.ceil((near.at[0] + near.size[0]) * W));
  const y0 = Math.max(0, Math.floor((near.at[1] - near.size[1]) * H));
  const y1 = Math.min(H, Math.ceil((near.at[1] + near.size[1]) * H));
  const w = x1 - x0;
  const h = y1 - y0;

  const read = (src: HTMLImageElement) => {
    const ctx = ctx2d(makeCanvas(w, h));
    ctx.drawImage(src, x0, y0, w, h, 0, 0, w, h);
    return ctx.getImageData(0, 0, w, h);
  };
  const fig = read(image);
  const bg = read(empty);
  const a = fig.data;
  const b = bg.data;

  let m: Uint8Array = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const d = Math.max(Math.abs(a[i * 4] - b[i * 4]), Math.abs(a[i * 4 + 1] - b[i * 4 + 1]), Math.abs(a[i * 4 + 2] - b[i * 4 + 2]));
    m[i] = d > THRESHOLD ? 1 : 0;
  }

  // Close the outline, flood the outside in from the box's edges, and everything not reached is the figure.
  m = grow(m, w, h, CLOSE);
  const outside = fromEdges(m, w, h);
  for (let i = 0; i < w * h; i++) m[i] = outside[i] ? 0 : 1;
  const inner = grow(m, w, h, CLOSE - 1, true);
  const wider = grow(m, w, h, 3);

  const cut = (src: ImageData, mask: Uint8Array) => {
    const out = new ImageData(new Uint8ClampedArray(src.data), w, h);
    for (let i = 0; i < w * h; i++) out.data[i * 4 + 3] = mask[i] ? 255 : 0;
    const c = makeCanvas(W, H);
    ctx2d(c).putImageData(out, x0, y0);
    return c;
  };
  return { figure: cut(fig, inner), behind: cut(bg, wider) };
}
