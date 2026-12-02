/**
 * Cutting things drawn on white paper (the foods of 《谁饿啦？》, one Gemini sheet) into separate
 * pictures with transparent backgrounds.
 *
 * The paper is flooded in from the sheet's edges, so white inside an outline (the bone, the milk)
 * stays. Along the rim, pale pixels fade out, so no white halo shows on the blanket. Each thing is a
 * run of columns between white gaps; the sheet must have them in a row, left to right.
 */
import { ctx2d, makeCanvas } from "@/play/flashlight";
import { fromEdges, grow } from "@/play/silhouette";

/** Near-white and nearly grey: paper. */
const isPaper = (lo: number, hi: number) => lo > 225 && hi - lo < 25;
/** Space left around each cut-out, in pixels. */
const PAD = 6;

/** The things on `sheet`, left to right; the `count` widest runs of columns are kept. */
export function cutSheet(sheet: HTMLImageElement, count: number): HTMLCanvasElement[] {
  const w = sheet.naturalWidth;
  const h = sheet.naturalHeight;
  const ctx = ctx2d(makeCanvas(w, h));
  ctx.drawImage(sheet, 0, 0);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;

  const lo = new Uint8Array(w * h);
  const paper = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = d[i * 4];
    const g = d[i * 4 + 1];
    const b = d[i * 4 + 2];
    lo[i] = Math.min(r, g, b);
    paper[i] = isPaper(lo[i], Math.max(r, g, b)) ? 1 : 0;
  }
  // Paper reached from the edges is background; everything else (inked) is part of something.
  const ink = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) ink[i] = paper[i] ? 0 : 1;
  const outside = fromEdges(ink, w, h);
  const rim = grow(outside, w, h, 3);
  for (let i = 0; i < w * h; i++) {
    const a = outside[i] ? 0 : rim[i] ? Math.min(1, Math.max(0, (250 - lo[i]) / 45)) : 1;
    d[i * 4 + 3] = Math.round(a * 255);
  }
  ctx.putImageData(img, 0, 0);

  // Runs of columns with anything in them.
  const filled = (x: number) => {
    let n = 0;
    for (let y = 0; y < h; y++) if (!outside[y * w + x]) n++;
    return n;
  };
  const runs: [number, number][] = [];
  let start = -1;
  for (let x = 0; x <= w; x++) {
    const on = x < w && filled(x) > 3;
    if (on && start < 0) start = x;
    if (!on && start >= 0) {
      runs.push([start, x]);
      start = -1;
    }
  }
  const kept = runs
    .sort((a, b) => b[1] - b[0] - (a[1] - a[0]))
    .slice(0, count)
    .sort((a, b) => a[0] - b[0]);

  return kept.map(([x0, x1]) => {
    let y0 = h;
    let y1 = 0;
    for (let y = 0; y < h; y++) {
      for (let x = x0; x < x1; x++) {
        if (!outside[y * w + x]) {
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y + 1);
          break;
        }
      }
    }
    const bx = Math.max(0, x0 - PAD);
    const by = Math.max(0, y0 - PAD);
    const bw = Math.min(w, x1 + PAD) - bx;
    const bh = Math.min(h, y1 + PAD) - by;
    const c = makeCanvas(bw, bh);
    ctx2d(c).drawImage(ctx.canvas, bx, by, bw, bh, 0, 0, bw, bh);
    return c;
  });
}
