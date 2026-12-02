/**
 * Fog on a window, for 《雾蒙蒙的窗户》 (docs/雾蒙蒙的窗户-分镜.md). Gemini paints only the clear view;
 * the fog, the rain and the drops are drawn here, so every page fogs up the same way, and the static
 * book (made by /dev/compose) shows exactly what the interactive one starts with.
 *
 * Plain Canvas 2D and no `ctx.filter` (Safari lacks it): the blur is the picture shrunk and grown
 * back in steps. Randomness is seeded, so the same page always gets the same fog.
 */
import { ctx2d, makeCanvas, type Source } from "./flashlight";

/** A rectangle as shares of the picture: from x[0] to x[1], y[0] to y[1]. */
export interface Box {
  x: [number, number];
  y: [number, number];
  /** Things in the room in front of the glass (a pot plant on the sill): they never fog up. */
  keep?: { at: [number, number]; size: [number, number] }[];
}

/** A small fast seeded random number generator (mulberry32), 0–1. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `src` blurred by shrinking it to 1/`factor` in halving steps and growing it back. */
function blurred(src: Source, w: number, h: number, factor: number) {
  let cur: Source = src;
  let cw = w;
  let ch = h;
  const steps: HTMLCanvasElement[] = [];
  while (cw / 2 >= w / factor) {
    cw = Math.max(1, Math.round(cw / 2));
    ch = Math.max(1, Math.round(ch / 2));
    const c = makeCanvas(cw, ch);
    const x = ctx2d(c);
    x.imageSmoothingQuality = "high";
    x.drawImage(cur, 0, 0, cw, ch);
    steps.push(c);
    cur = c;
  }
  for (let i = steps.length - 2; i >= -1; i--) {
    const tw = i >= 0 ? steps[i].width : w;
    const th = i >= 0 ? steps[i].height : h;
    const c = makeCanvas(tw, th);
    const x = ctx2d(c);
    x.imageSmoothingQuality = "high";
    x.drawImage(cur, 0, 0, tw, th);
    cur = c;
  }
  return cur as HTMLCanvasElement;
}

/**
 * The fog layer for a picture `w`×`h`: the view blurred and washed pale, with fine condensation and
 * a few bigger beads. Transparent outside the glass, so the frame and sill stay as painted.
 * Through it you can still make out colours and rough shapes: a yellow blob, a brown one.
 */
export function makeFog(view: Source, glass: Box, w: number, h: number, seed = 7) {
  const fog = makeCanvas(w, h);
  const ctx = ctx2d(fog);
  const gx = glass.x[0] * w;
  const gy = glass.y[0] * h;
  const gw = (glass.x[1] - glass.x[0]) * w;
  const gh = (glass.y[1] - glass.y[0]) * h;
  ctx.save();
  ctx.beginPath();
  ctx.rect(gx, gy, gw, gh);
  ctx.clip();

  ctx.drawImage(blurred(view, w, h, 24), 0, 0, w, h);
  // Pale wash, a little thicker at the bottom where condensation gathers.
  const wash = ctx.createLinearGradient(0, gy, 0, gy + gh);
  wash.addColorStop(0, "rgba(232, 238, 243, 0.48)");
  wash.addColorStop(1, "rgba(238, 242, 246, 0.62)");
  ctx.fillStyle = wash;
  ctx.fillRect(gx, gy, gw, gh);

  // Fine condensation: thousands of tiny specks.
  const rnd = seeded(seed);
  const unit = w / 1000;
  ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
  for (let i = 0; i < 5000; i++) {
    const r = unit * (0.4 + rnd() * 0.9);
    ctx.beginPath();
    ctx.arc(gx + rnd() * gw, gy + rnd() * gh, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bigger beads: a darker rim below, a bright glint above, like water on glass.
  for (let i = 0; i < 140; i++) bead(ctx, gx + rnd() * gw, gy + rnd() * gh, unit * (2 + rnd() * rnd() * 7));
  ctx.restore();

  ctx.globalCompositeOperation = "destination-out";
  for (const k of glass.keep ?? []) {
    ctx.beginPath();
    ctx.ellipse(k.at[0] * w, k.at[1] * h, k.size[0] * w, k.size[1] * h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
  return fog;
}

/** One water bead on glass at (x, y) with radius r, in canvas pixels. */
export function bead(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, "rgba(255, 255, 255, 0.85)");
  g.addColorStop(0.35, "rgba(240, 246, 250, 0.35)");
  g.addColorStop(0.8, "rgba(150, 165, 180, 0.25)");
  g.addColorStop(1, "rgba(110, 125, 140, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.08, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** One rain streak, as shares of the glass. */
interface Streak {
  x: number;
  y: number;
  length: number;
  speed: number;
}

/** Rain falling behind the glass: thin slanted streaks that loop forever. */
export class Rain {
  private readonly streaks: Streak[];

  constructor(count = 70, seed = 11) {
    const rnd = seeded(seed);
    this.streaks = Array.from({ length: count }, () => ({
      x: rnd(),
      y: rnd(),
      length: 0.04 + rnd() * 0.05,
      speed: 0.9 + rnd() * 0.6,
    }));
  }

  /** Draw the rain as it is `time` seconds in, inside `glass`. */
  draw(ctx: CanvasRenderingContext2D, glass: Box, w: number, h: number, time: number) {
    const gx = glass.x[0] * w;
    const gy = glass.y[0] * h;
    const gw = (glass.x[1] - glass.x[0]) * w;
    const gh = (glass.y[1] - glass.y[0]) * h;
    ctx.save();
    ctx.beginPath();
    ctx.rect(gx, gy, gw, gh);
    ctx.clip();
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(1, w * 0.0016);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    for (const s of this.streaks) {
      const y = (((s.y + time * s.speed * 0.55) % 1) + 1) % 1;
      const x = (((s.x - y * 0.06) % 1) + 1) % 1;
      const x0 = gx + x * gw;
      const y0 = gy + y * gh * 1.1 - gh * 0.05;
      const len = s.length * gh;
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 - len * 0.12, y0 + len);
    }
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Where the fog has been wiped away. Kept at a low resolution (wiping is soft, and the share
 * that is clear has to be measured often), and grown to the picture size when drawn.
 */
export class WipeMask {
  readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;

  /** `aspect` is the picture's width over its height. */
  constructor(aspect: number, width = 320) {
    this.width = width;
    this.height = Math.round(width / aspect);
    this.canvas = makeCanvas(this.width, this.height);
    this.ctx = ctx2d(this.canvas);
  }

  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  /** Wipe a soft round spot at (x, y) (shares of the picture), radius `r` (share of the width). */
  dab(x: number, y: number, r: number, strength = 1) {
    const { ctx, width, height } = this;
    const cx = x * width;
    const cy = y * height;
    const rr = r * width;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr);
    g.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
    g.addColorStop(0.6, `rgba(0, 0, 0, ${0.9 * strength})`);
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.fill();
  }

  /** Wipe along a stroke from a to b, dab by dab so a fast swipe leaves no gaps. */
  stroke(a: [number, number], b: [number, number], r: number) {
    const aspect = this.width / this.height;
    const dist = Math.hypot(b[0] - a[0], (b[1] - a[1]) / aspect);
    const n = Math.max(1, Math.ceil(dist / (r * 0.35)));
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      this.dab(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r);
    }
  }

  /** Clear a little more of the oval `o` (its middle first), by `strength` (0–1). */
  melt(o: { at: [number, number]; size: [number, number] }, strength: number) {
    const { ctx, width, height } = this;
    ctx.save();
    ctx.translate(o.at[0] * width, o.at[1] * height);
    ctx.scale(o.size[0] * width, o.size[1] * height);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.15);
    g.addColorStop(0, `rgba(0, 0, 0, ${Math.min(1, strength)})`);
    g.addColorStop(0.75, `rgba(0, 0, 0, ${Math.min(1, strength)})`);
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Share of the area inside an oval (centre and half-sizes as shares of the picture) or a box
   * that is wiped clear, 0–1.
   */
  share(area: { at: [number, number]; size: [number, number] } | Box) {
    const { width, height } = this;
    const data = this.ctx.getImageData(0, 0, width, height).data;
    let total = 0;
    let clear = 0;
    const isBox = "x" in area;
    const x0 = Math.floor((isBox ? area.x[0] : area.at[0] - area.size[0]) * width);
    const x1 = Math.ceil((isBox ? area.x[1] : area.at[0] + area.size[0]) * width);
    const y0 = Math.floor((isBox ? area.y[0] : area.at[1] - area.size[1]) * height);
    const y1 = Math.ceil((isBox ? area.y[1] : area.at[1] + area.size[1]) * height);
    for (let y = Math.max(0, y0); y < Math.min(height, y1); y += 2) {
      for (let x = Math.max(0, x0); x < Math.min(width, x1); x += 2) {
        if (!isBox) {
          const dx = (x / width - area.at[0]) / area.size[0];
          const dy = (y / height - area.at[1]) / area.size[1];
          if (dx * dx + dy * dy > 1) continue;
        }
        total++;
        if (data[(y * width + x) * 4 + 3] > 140) clear++;
      }
    }
    return total ? clear / total : 0;
  }
}

/** Draw `fog` over whatever is on `ctx`, except where `mask` says it has been wiped. */
export function drawFog(ctx: CanvasRenderingContext2D, fog: HTMLCanvasElement, mask: WipeMask, scratch: HTMLCanvasElement) {
  const { width: w, height: h } = ctx.canvas;
  const s = ctx2d(scratch);
  s.globalCompositeOperation = "source-over";
  s.clearRect(0, 0, w, h);
  s.drawImage(fog, 0, 0, w, h);
  s.globalCompositeOperation = "destination-out";
  s.imageSmoothingQuality = "high";
  s.drawImage(mask.canvas, 0, 0, w, h);
  s.globalCompositeOperation = "source-over";
  ctx.drawImage(scratch, 0, 0);
}
