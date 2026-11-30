/**
 * Draws the scenes of an interactive book on a canvas, one SceneView per scene kind (see
 * scenes.ts). Plain Canvas 2D, no libraries.
 *
 * The flashlight, used by the reveal and shadow scenes, is drawn in layers every frame:
 * 1. the painting, dimmed to night;
 * 2. what the beam shows (the painting brightened and warmed, plus whatever the scene adds,
 *    such as a shadow turning into a coat rack or a hand-shadow rabbit), cut to the beam's shape;
 * 3. warm glow along the beam, around the spot and on the flashlight head.
 */
import { ANIMALS, drawAnimal } from "./shadows";
import type { DoorScene, EndScene, GropeScene, Oval, PlayScene, RevealScene, ShadowScene, Vec } from "./scenes";
import { playClick, playDoor, playKnock, playPop, playReveal, playWhoosh } from "./sounds";

export interface LightParams {
  /** Spot radius as a share of the picture width. */
  radius: number;
  /** Seconds of steady light on a shadow before it has turned into the real thing. */
  revealSeconds: number;
  /** How much darker than the painting the unlit room is (0 = as painted, 1 = black). */
  dim: number;
}

export const DEFAULT_PARAMS: LightParams = { radius: 0.11, revealSeconds: 1.8, dim: 0.45 };

export interface SceneEvents {
  /** The child has done what the scene asks: show the rest of the text and the way on. */
  onDone?(): void;
}

export type Images = Map<string, HTMLImageElement>;

/** Seconds without a touch before a soft breathing dot hints where to look. */
const HINT_AFTER = 5;
/** Seconds for the whole picture to fade to `lit` after the last reveal. */
const FADE_SECONDS = 0.9;
/**
 * The paintings are 1024 px wide, so drawing wider than this adds no detail, only work per frame.
 * Keeps older tablets smooth.
 */
const MAX_BACKING_WIDTH = 1600;
/** The colour of night: what the dark overlay is made of. */
const NIGHT = "4, 8, 24";

// ——————————————————— helpers ———————————————————

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function ctx2d(c: HTMLCanvasElement) {
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("这个浏览器不支持 Canvas 2D");
  return ctx;
}

type Source = HTMLImageElement | HTMLCanvasElement;

function sizeOf(src: Source): Vec {
  return src instanceof HTMLImageElement ? [src.naturalWidth, src.naturalHeight] : [src.width, src.height];
}

/** Run `fn` over every pixel of a copy of `src`. */
function mapPixels(src: Source, fn: (p: Uint8ClampedArray, i: number) => void) {
  const [w, h] = sizeOf(src);
  const c = makeCanvas(w, h);
  const ctx = ctx2d(c);
  ctx.drawImage(src, 0, 0);
  const data = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < data.data.length; i += 4) fn(data.data, i);
  ctx.putImageData(data, 0, 0);
  return c;
}

/** The painting as the beam shows it: lifted shadows (gamma 0.5) and a warm tint. */
function warmed(src: Source) {
  const lift = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++) lift[v] = 255 * Math.pow(v / 255, 0.5);
  return mapPixels(src, (p, i) => {
    p[i] = Math.min(255, lift[p[i]] * 1.15 + 10);
    p[i + 1] = Math.min(255, lift[p[i + 1]] * 1.04 + 4);
    p[i + 2] = lift[p[i + 2]] * 0.75;
  });
}

/**
 * `src` in the light of `like`: two paintings of one room, say a lit one and a dark one. Block by
 * block, the ratio of their average colours says how much darker (and bluer) `like` is there; that
 * ratio, smoothed, is applied to every pixel of `src`. So `src` keeps what it shows (the coat rack)
 * but loses its own lighting (the painted beam), and a piece of it patched into `like` blends in.
 * Near-black pixels of `like` (a shadow monster) are left out of the averages.
 */
function relit(src: Source, like: Source) {
  const [w, h] = sizeOf(src);
  const pixels = (s: Source) => {
    const ctx = ctx2d(makeCanvas(w, h));
    ctx.drawImage(s, 0, 0, w, h);
    return ctx.getImageData(0, 0, w, h);
  };
  const out = pixels(src);
  const b = out.data;
  const a = pixels(like).data;

  // 1. Each block's colour sums in both paintings.
  const CELL = 24;
  const gw = Math.ceil(w / CELL);
  const gh = Math.ceil(h / CELL);
  const sa = new Float32Array(gw * gh * 3);
  const sb = new Float32Array(gw * gh * 3);
  const count = new Float32Array(gw * gh);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2] < 40) continue;
      const g = Math.floor(y / CELL) * gw + Math.floor(x / CELL);
      count[g]++;
      for (let c = 0; c < 3; c++) {
        sa[g * 3 + c] += a[i + c];
        sb[g * 3 + c] += b[i + c];
      }
    }
  }

  // 2. Their ratio. Blocks that are mostly shadow borrow from their neighbours, then all are smoothed.
  let gain = new Float32Array(gw * gh * 3);
  const known = new Uint8Array(gw * gh);
  for (let g = 0; g < gw * gh; g++) {
    if (count[g] < CELL * CELL * 0.25) continue;
    known[g] = 1;
    for (let c = 0; c < 3; c++) gain[g * 3 + c] = Math.min(2.5, Math.max(0.15, (sa[g * 3 + c] + 1) / (sb[g * 3 + c] + 1)));
  }
  const around = (gx: number, gy: number, fn: (g: number) => void) => {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const x = gx + dx;
        const y = gy + dy;
        if (x >= 0 && y >= 0 && x < gw && y < gh) fn(y * gw + x);
      }
    }
  };
  while (known.includes(0) && known.includes(1)) {
    const next = known.slice();
    for (let g = 0; g < gw * gh; g++) {
      if (known[g]) continue;
      let n = 0;
      const sum = [0, 0, 0];
      around(g % gw, Math.floor(g / gw), (k) => {
        if (!known[k]) return;
        n++;
        for (let c = 0; c < 3; c++) sum[c] += gain[k * 3 + c];
      });
      if (!n) continue;
      for (let c = 0; c < 3; c++) gain[g * 3 + c] = sum[c] / n;
      next[g] = 1;
    }
    known.set(next);
  }
  for (let pass = 0; pass < 2; pass++) {
    const smooth = new Float32Array(gain.length);
    for (let g = 0; g < gw * gh; g++) {
      let n = 0;
      around(g % gw, Math.floor(g / gw), (k) => {
        n++;
        for (let c = 0; c < 3; c++) smooth[g * 3 + c] += gain[k * 3 + c];
      });
      for (let c = 0; c < 3; c++) smooth[g * 3 + c] /= n;
    }
    gain = smooth;
  }

  // 3. Every pixel of `src` times the ratio, interpolated between block centres.
  for (let y = 0; y < h; y++) {
    const fy = Math.min(gh - 1, Math.max(0, (y + 0.5) / CELL - 0.5));
    const y0 = Math.floor(fy);
    const y1 = Math.min(gh - 1, y0 + 1);
    const ty = fy - y0;
    for (let x = 0; x < w; x++) {
      const fx = Math.min(gw - 1, Math.max(0, (x + 0.5) / CELL - 0.5));
      const x0 = Math.floor(fx);
      const x1 = Math.min(gw - 1, x0 + 1);
      const tx = fx - x0;
      const i = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) {
        const top = gain[(y0 * gw + x0) * 3 + c] * (1 - tx) + gain[(y0 * gw + x1) * 3 + c] * tx;
        const bottom = gain[(y1 * gw + x0) * 3 + c] * (1 - tx) + gain[(y1 * gw + x1) * 3 + c] * tx;
        b[i + c] = b[i + c] * (top * (1 - ty) + bottom * ty);
      }
    }
  }
  const c = makeCanvas(w, h);
  ctx2d(c).putImageData(out, 0, 0);
  return c;
}

/** Paint a soft-edged oval (fully on out to 82% of its radius) with the current fill. */
function fillOval(ctx: CanvasRenderingContext2D, o: Oval, w: number, h: number, rgb: string, alpha: number) {
  ctx.save();
  ctx.translate(o.at[0] * w, o.at[1] * h);
  ctx.scale(o.size[0] * w, o.size[1] * h);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
  g.addColorStop(0.82, `rgba(${rgb}, ${alpha})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

/** `src` inside a soft-edged oval, transparent elsewhere, at its own size. */
function cutToOval(src: Source, o: Oval) {
  const [w, h] = sizeOf(src);
  const c = makeCanvas(w, h);
  const ctx = ctx2d(c);
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = "destination-in";
  fillOval(ctx, o, w, h, "0, 0, 0", 1);
  return c;
}

const smoothstep = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** Overshoots a little before settling, for things popping into view. */
const easeOutBack = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);

/**
 * How much of the spot (centre `p`, radius `r` as a share of the width) lies on oval `o`:
 * 1 near the middle, falling to 0 just past the rim.
 */
function overlap(p: Vec, o: Oval, r: number, aspect: number) {
  const ox = (p[0] - o.at[0]) / (o.size[0] + r * 0.4);
  const oy = (p[1] - o.at[1]) / (o.size[1] + r * 0.4 * aspect);
  return clamp01((1 - Math.hypot(ox, oy)) * 2.5);
}

/**
 * The beam: a wedge from the flashlight head S to the spot P of radius R, drawn as several stacked
 * wedges, each narrower than the last, so the edges fade out instead of being cut sharp.
 * `nearAlpha` and `farAlpha` are per layer, at the flashlight end and the spot end.
 */
function fillBeam(ctx: CanvasRenderingContext2D, S: Vec, P: Vec, R: number, w: number, rgb: string, nearAlpha: number, farAlpha: number) {
  const len = Math.hypot(P[0] - S[0], P[1] - S[1]);
  if (len < R * 0.6) return;
  const [nx, ny] = [-(P[1] - S[1]) / len, (P[0] - S[0]) / len];
  const near = 0.012 * w;
  const far = R * 0.85;
  const g = ctx.createLinearGradient(S[0], S[1], P[0], P[1]);
  g.addColorStop(0, `rgba(${rgb}, ${nearAlpha})`);
  g.addColorStop(1, `rgba(${rgb}, ${farAlpha})`);
  ctx.fillStyle = g;
  for (const f of [1, 0.8, 0.6, 0.4, 0.2]) {
    ctx.beginPath();
    ctx.moveTo(S[0] + nx * near * f, S[1] + ny * near * f);
    ctx.lineTo(P[0] + nx * far * f, P[1] + ny * far * f);
    ctx.lineTo(P[0] - nx * far * f, P[1] - ny * far * f);
    ctx.lineTo(S[0] - nx * near * f, S[1] - ny * near * f);
    ctx.closePath();
    ctx.fill();
  }
}

/** A soft radial glow added on top (`lighter`), e.g. a lens, a spot, glowing eyes. */
function glow(ctx: CanvasRenderingContext2D, at: Vec, r: number, rgb: string, alpha: number) {
  if (r <= 0 || alpha <= 0) return;
  const g = ctx.createRadialGradient(at[0], at[1], 0, at[0], at[1], r);
  g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g;
  ctx.fillRect(at[0] - r, at[1] - r, r * 2, r * 2);
  ctx.restore();
}

/**
 * The light itself. Callers paint what the light shows into `begin()`'s canvas, then
 * `composite()` cuts it to the beam and spot and lays it, with its glow, over the dark room.
 */
class Light {
  readonly paint = makeCanvas(1, 1);
  readonly mask = makeCanvas(1, 1);

  begin(w: number, h: number) {
    const p = ctx2d(this.paint);
    p.globalCompositeOperation = "source-over";
    p.globalAlpha = 1;
    p.clearRect(0, 0, w, h);
    return p;
  }

  /** `S` null: no beam, just a spot (a hand feeling in the dark). */
  composite(ctx: CanvasRenderingContext2D, w: number, h: number, S: Vec | null, P: Vec, R: number, opts: { warm: boolean; opacity?: number }) {
    const m = ctx2d(this.mask);
    m.clearRect(0, 0, w, h);
    // Five beam layers of 0.07 / 0.15 add up to about 0.3 at the flashlight and 0.55 at the spot.
    if (S) fillBeam(m, S, P, R, w, "0, 0, 0", 0.07, 0.15);
    const spot = m.createRadialGradient(P[0], P[1], 0, P[0], P[1], R);
    spot.addColorStop(0, "rgba(0,0,0,1)");
    spot.addColorStop(0.55, "rgba(0,0,0,0.95)");
    spot.addColorStop(1, "rgba(0,0,0,0)");
    m.fillStyle = spot;
    m.beginPath();
    m.arc(P[0], P[1], R, 0, Math.PI * 2);
    m.fill();

    const p = ctx2d(this.paint);
    p.globalCompositeOperation = "destination-in";
    p.drawImage(this.mask, 0, 0);
    p.globalCompositeOperation = "source-over";
    ctx.globalAlpha = opts.opacity ?? 1;
    ctx.drawImage(this.paint, 0, 0);
    ctx.globalAlpha = 1;

    if (!opts.warm) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    if (S) fillBeam(ctx, S, P, R, w, "255, 190, 110", 0.02, 0.045);
    ctx.restore();
    glow(ctx, P, R * 1.25, "255, 200, 120", 0.28);
    if (S) glow(ctx, S, 0.03 * w, "255, 235, 190", 0.75);
  }
}

// ——————————————————— the scene base ———————————————————

export abstract class SceneView {
  protected readonly ctx: CanvasRenderingContext2D;
  protected w = 1;
  protected h = 1;
  protected clock = 0;
  protected idle = 0;
  protected dirty = true;
  protected aim: Vec = [0.5, 0.5];
  protected spot: Vec = [0.5, 0.5];
  /** A finger on the screen, or a mouse over the picture. */
  protected feeling = false;
  /** The child has moved the light at least once; nothing changes by itself before that. */
  protected moved = false;
  protected done = false;

  constructor(
    protected readonly canvas: HTMLCanvasElement,
    protected params: LightParams,
    protected readonly events: SceneEvents,
  ) {
    this.ctx = ctx2d(canvas);
  }

  /** Match the canvas to its on-screen size. */
  resize(cssWidth: number, cssHeight: number, dpr: number) {
    const scale = Math.min(dpr, MAX_BACKING_WIDTH / Math.max(1, cssWidth));
    const w = Math.max(1, Math.round(cssWidth * scale));
    const h = Math.max(1, Math.round(cssHeight * scale));
    if (w === this.w && h === this.h) return;
    this.w = w;
    this.h = h;
    for (const c of [this.canvas, ...this.layers()]) {
      c.width = w;
      c.height = h;
    }
    this.dirty = true;
  }

  /** The scene is on screen and the reader has started: play its opening sound, if any. */
  enter() {}

  /** The finger (or mouse) is at x, y (fractions of the picture). */
  move(x: number, y: number, feeling: boolean) {
    this.aim = [clamp01(x), clamp01(y)];
    this.feeling = feeling;
    this.moved = true;
    this.idle = 0;
    this.dirty = true;
  }

  /** A new touch or click at x, y. */
  press(x: number, y: number) {
    this.move(x, y, true);
    this.onPress();
  }

  /** The finger has left the screen. */
  release() {
    this.feeling = false;
    this.dirty = true;
  }

  setParams(params: LightParams) {
    this.params = params;
    this.dirty = true;
  }

  /** Play the scene again from the start. */
  reset() {
    this.done = false;
    this.moved = false;
    this.idle = 0;
    this.onReset();
    this.dirty = true;
  }

  /** Reveal progress, 0–1 (for the tuning panel). */
  get progress(): number {
    return this.done ? 1 : 0;
  }

  /** Advance `dt` seconds; redraws only when something changed. */
  tick(dt: number) {
    this.clock += dt;
    this.idle += dt;
    // The spot glides after the finger instead of jumping, so it feels like a real beam.
    const dx = this.aim[0] - this.spot[0];
    const dy = this.aim[1] - this.spot[1];
    if (Math.abs(dx) + Math.abs(dy) > 0.0005) {
      const k = 1 - Math.exp(-dt * 10);
      this.spot = [this.spot[0] + dx * k, this.spot[1] + dy * k];
      this.dirty = true;
    }
    this.update(dt);
    if (this.dirty) {
      this.dirty = false;
      this.draw();
    }
  }

  protected layers(): HTMLCanvasElement[] {
    return [];
  }
  protected onPress() {}
  protected onReset() {}
  protected abstract update(dt: number): void;
  protected abstract draw(): void;

  protected finish() {
    if (this.done) return;
    this.done = true;
    this.events.onDone?.();
  }

  /** Nobody has touched for a while and the scene still waits for the child. */
  protected get hinting() {
    return !this.done && this.idle > HINT_AFTER;
  }

  protected px(p: Vec): Vec {
    return [p[0] * this.w, p[1] * this.h];
  }

  protected cover(src: Source) {
    this.ctx.globalCompositeOperation = "source-over";
    this.ctx.globalAlpha = 1;
    this.ctx.drawImage(src, 0, 0, this.w, this.h);
  }

  protected darken(alpha: number) {
    if (alpha <= 0) return;
    this.ctx.fillStyle = `rgba(${NIGHT}, ${alpha})`;
    this.ctx.fillRect(0, 0, this.w, this.h);
  }

  /** A soft breathing dot. */
  protected hintAt(at: Vec) {
    const pulse = 0.5 + 0.5 * Math.sin(this.clock * 3);
    glow(this.ctx, this.px(at), 0.035 * this.w * (1 + 0.3 * pulse), "255, 236, 190", 0.35 + 0.35 * pulse);
  }
}

// ——————————————————— door: tap, and the room goes dark ———————————————————

class DoorView extends SceneView {
  private readonly image: HTMLImageElement;
  private closing = false;
  private t = 0;

  constructor(canvas: HTMLCanvasElement, params: LightParams, events: SceneEvents, private readonly scene: DoorScene, images: Images) {
    super(canvas, params, events);
    this.image = images.get(scene.image)!;
  }

  protected onPress() {
    if (this.closing) return;
    this.closing = true;
    playDoor(0.1);
  }

  protected onReset() {
    this.closing = false;
    this.t = 0;
  }

  protected update(dt: number) {
    if (this.closing && this.t < 1) {
      this.t = Math.min(1, this.t + dt / 1.4);
      this.dirty = true;
      if (this.t >= 1) this.finish();
    }
    if (!this.closing && this.hinting) this.dirty = true;
  }

  protected draw() {
    this.cover(this.image);
    // The doorway goes dark first, then the whole room.
    fillOval(this.ctx, this.scene.door, this.w, this.h, NIGHT, 0.8 * smoothstep(clamp01(this.t * 1.6)));
    this.darken(0.5 * smoothstep(clamp01((this.t - 0.25) / 0.75)));
    if (!this.closing && this.hinting) this.hintAt(this.scene.door.at);
  }
}

// ——————————————————— grope: feel around in the dark ———————————————————

class GropeView extends SceneView {
  private readonly image: HTMLImageElement;
  private readonly light = new Light();
  private progress_ = 0;
  private found = false;
  private flash = 0;

  constructor(canvas: HTMLCanvasElement, params: LightParams, events: SceneEvents, private readonly scene: GropeScene, images: Images) {
    super(canvas, params, events);
    this.image = images.get(scene.image)!;
  }

  protected layers() {
    return [this.light.paint, this.light.mask];
  }

  protected onPress() {
    // Tapping right on it finds it at once.
    if (!this.found && overlap(this.aim, this.scene.find, 0.02, this.w / this.h) > 0) this.foundIt();
  }

  protected onReset() {
    this.found = false;
    this.flash = 0;
    this.progress_ = 0;
  }

  private foundIt() {
    this.found = true;
    playClick();
    this.finish();
  }

  protected update(dt: number) {
    if (!this.found && this.feeling) {
      const weight = overlap(this.spot, this.scene.find, 0.06, this.w / this.h);
      if (weight > 0) {
        this.progress_ += (weight * dt) / 0.5;
        if (this.progress_ >= 1) this.foundIt();
      }
    }
    if (this.found && this.flash < 1) {
      this.flash = Math.min(1, this.flash + dt / 0.25);
      this.dirty = true;
    }
    if (this.hinting) this.dirty = true;
  }

  protected draw() {
    const { ctx, w, h } = this;
    this.cover(this.image);
    this.darken(0.82 - 0.22 * this.flash);
    if (this.feeling && !this.found) {
      // Where the hand is, the eyes make out a little.
      this.light.begin(w, h).drawImage(this.image, 0, 0, w, h);
      this.light.composite(ctx, w, h, null, this.px(this.spot), 0.08 * w, { warm: false, opacity: 0.55 });
    }
    if (this.found) {
      const lens = this.px(this.scene.lens);
      glow(ctx, lens, 0.25 * w, "255, 210, 140", 0.3 * this.flash);
      glow(ctx, lens, 0.05 * w, "255, 245, 210", 0.9 * this.flash);
    }
    if (this.hinting) this.hintAt(this.scene.find.at);
  }
}

// ——————————————————— reveal: the shadow turns into a friend ———————————————————

interface TargetState extends Oval {
  id: string;
  progress: number;
  revealed: boolean;
  /** `lit` cut to this target's soft oval, at the painting's own size. */
  lit: HTMLCanvasElement;
}

class RevealView extends SceneView {
  private readonly light = new Light();
  private readonly dark: HTMLImageElement;
  private readonly lit: HTMLImageElement;
  private readonly warm: HTMLCanvasElement;
  private readonly targets: TargetState[];
  private fade = 0;
  private complete = false;
  /** Eyes closed until this clock time; next blink at `nextBlink`. */
  private eyesShutUntil = 0;
  private nextBlink = 1.5;

  constructor(canvas: HTMLCanvasElement, params: LightParams, events: SceneEvents, private readonly scene: RevealScene, images: Images) {
    super(canvas, params, events);
    this.dark = images.get(scene.dark)!;
    this.lit = images.get(scene.lit)!;
    this.warm = warmed(this.dark);
    this.targets = scene.targets.map((t) => ({ ...t, progress: 0, revealed: false, lit: cutToOval(this.lit, t) }));
    this.aim = [scene.startAim[0], scene.startAim[1]];
    this.spot = [scene.startAim[0], scene.startAim[1]];
  }

  protected layers() {
    return [this.light.paint, this.light.mask];
  }

  enter() {
    if (this.scene.knock) playKnock(0.5);
  }

  protected onReset() {
    for (const t of this.targets) {
      t.progress = 0;
      t.revealed = false;
    }
    this.complete = false;
    this.fade = 0;
    this.aim = [this.scene.startAim[0], this.scene.startAim[1]];
    this.spot = [this.scene.startAim[0], this.scene.startAim[1]];
    this.enter();
  }

  get progress() {
    return this.targets.reduce((sum, t) => sum + t.progress, 0) / Math.max(1, this.targets.length);
  }

  protected update(dt: number) {
    if (!this.complete && this.moved) this.expose(dt);
    if (this.complete && this.fade < 1) {
      this.fade = Math.min(1, this.fade + dt / FADE_SECONDS);
      this.dirty = true;
    }
    if (this.hinting) this.dirty = true;

    if (this.scene.eyes && !this.complete) {
      if (this.clock >= this.nextBlink) {
        this.eyesShutUntil = this.clock + 0.14;
        // Now and then a double blink.
        this.nextBlink = this.clock + (Math.random() < 0.3 ? 0.3 : 1.8 + Math.random() * 1.8);
        this.dirty = true;
      } else if (this.eyesShutUntil > 0 && this.clock >= this.eyesShutUntil) {
        this.eyesShutUntil = 0;
        this.dirty = true;
      }
    }
  }

  private expose(dt: number) {
    for (const t of this.targets) {
      if (t.revealed) continue;
      const weight = overlap(this.spot, t, this.params.radius, this.w / this.h);
      if (weight === 0) continue;
      t.progress = Math.min(1, t.progress + (weight * dt) / this.params.revealSeconds);
      this.dirty = true;
      if (t.progress >= 1) {
        t.revealed = true;
        playReveal(this.scene.sound);
      }
    }
    if (this.targets.every((t) => t.revealed)) {
      this.complete = true;
      this.finish();
    }
  }

  protected draw() {
    const { ctx, w, h } = this;
    if (this.fade >= 1) {
      this.cover(this.lit);
      return;
    }

    // 1. The dark room. Whatever has been lit for a while stays faintly changed.
    this.cover(this.dark);
    for (const t of this.targets) {
      if (t.progress <= 0) continue;
      ctx.globalAlpha = smoothstep(t.progress) * 0.55;
      ctx.drawImage(t.lit, 0, 0, w, h);
    }
    ctx.globalAlpha = 1;
    const eyesOpen = this.scene.eyes && this.targets.every((t) => t.progress < 0.3);
    if (eyesOpen && this.eyesShutUntil > 0) {
      // A blink: the painted eyes are covered with the dark under the bed.
      ctx.fillStyle = "rgb(7, 8, 12)";
      for (const e of this.scene.eyes!) {
        const [x, y] = this.px(e);
        ctx.beginPath();
        ctx.ellipse(x, y, 0.014 * w, 0.026 * h, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    this.darken(this.params.dim);
    if (eyesOpen && this.eyesShutUntil === 0) {
      for (const e of this.scene.eyes!) glow(ctx, this.px(e), 0.02 * w, "140, 255, 170", 0.35);
    }

    // 2–3. What the light shows: the warmed room, and each shadow turning into the real thing.
    const paint = this.light.begin(w, h);
    paint.drawImage(this.warm, 0, 0, w, h);
    for (const t of this.targets) {
      if (t.progress <= 0) continue;
      paint.globalAlpha = smoothstep(t.progress);
      paint.drawImage(t.lit, 0, 0, w, h);
    }
    paint.globalAlpha = 1;
    this.light.composite(ctx, w, h, this.px(this.scene.source), this.px(this.spot), this.params.radius * w, { warm: true });

    if (this.hinting) {
      const t = this.targets.find((x) => !x.revealed);
      if (t) this.hintAt(t.at);
    }

    // 4. Fade to the lit painting once everything is revealed.
    if (this.fade > 0) {
      ctx.globalAlpha = smoothstep(this.fade);
      ctx.drawImage(this.lit, 0, 0, w, h);
      ctx.globalAlpha = 1;
    }
  }
}

// ——————————————————— shadows: hand-shadow animals on the wall ———————————————————

class ShadowView extends SceneView {
  private readonly light = new Light();
  private readonly room: HTMLCanvasElement;
  private readonly warm: HTMLCanvasElement;
  private animal = 0;
  private appear = 0;
  /** Seconds each animal has been on the wall. */
  private readonly shown = ANIMALS.map(() => 0);

  constructor(canvas: HTMLCanvasElement, params: LightParams, events: SceneEvents, private readonly scene: ShadowScene, images: Images) {
    super(canvas, params, events);
    const base = images.get(scene.room)!;
    this.room = makeCanvas(base.naturalWidth, base.naturalHeight);
    const r = ctx2d(this.room);
    r.drawImage(base, 0, 0);
    if (scene.patch) r.drawImage(cutToOval(relit(images.get(scene.patch.from)!, base), scene.patch.oval), 0, 0);
    this.warm = warmed(this.room);
    this.aim = [scene.startAim[0], scene.startAim[1]];
    this.spot = [scene.startAim[0], scene.startAim[1]];
  }

  protected layers() {
    return [this.light.paint, this.light.mask];
  }

  enter() {
    playPop(0.3);
  }

  /** The spot grows with distance from the flashlight, like a real beam; so does the shadow. */
  private geometry() {
    const S = this.px(this.scene.source);
    const P = this.px(this.spot);
    const distance = Math.hypot(P[0] - S[0], P[1] - S[1]) / this.w;
    const grow = Math.min(1.5, Math.max(0.5, 0.4 + distance * 1.5));
    return { S, P, R: this.params.radius * this.w * (0.6 + 0.55 * grow) };
  }

  protected onPress() {
    // Tapping the shadow itself changes the animal ("再照一照"); tapping elsewhere just moves the light.
    const { P, R } = this.geometry();
    const [x, y] = this.px(this.aim);
    if (Math.hypot(x - P[0], y - P[1]) > R) return;
    this.animal = (this.animal + 1) % ANIMALS.length;
    this.appear = 0;
    if (ANIMALS[this.animal] === "eagle") playWhoosh();
    else playPop();
  }

  protected onReset() {
    this.animal = 0;
    this.appear = 0;
    this.shown.fill(0);
    this.aim = [this.scene.startAim[0], this.scene.startAim[1]];
    this.spot = [this.scene.startAim[0], this.scene.startAim[1]];
  }

  protected update(dt: number) {
    this.appear = Math.min(1, this.appear + dt / 0.3);
    this.shown[this.animal] += dt;
    if (this.shown.every((s) => s > 1.5)) this.finish();
    this.dirty = true; // the animals are always moving
  }

  protected draw() {
    const { ctx, w, h } = this;
    this.cover(this.room);
    this.darken(this.params.dim);

    const { S, P, R } = this.geometry();
    const paint = this.light.begin(w, h);
    paint.drawImage(this.warm, 0, 0, w, h);
    // A shadow only shows where there is light, so it is painted into what the light shows.
    paint.fillStyle = "rgba(18, 14, 30, 0.88)";
    drawAnimal(paint, ANIMALS[this.animal], P[0], P[1], R * 0.55 * easeOutBack(this.appear), this.clock);
    this.light.composite(ctx, w, h, S, P, R, { warm: true });
  }
}

// ——————————————————— end: a quiet last picture ———————————————————

class EndView extends SceneView {
  private readonly image: HTMLImageElement;

  constructor(canvas: HTMLCanvasElement, params: LightParams, events: SceneEvents, private readonly scene: EndScene, images: Images) {
    super(canvas, params, events);
    this.image = images.get(scene.image)!;
  }

  protected update() {
    if (this.clock > 1.5) this.finish();
    this.dirty = true; // the flashlight glows gently
  }

  protected draw() {
    this.cover(this.image);
    this.darken(0.12);
    const pulse = 0.5 + 0.5 * Math.sin(this.clock * 1.6);
    glow(this.ctx, this.px(this.scene.glow), 0.06 * this.w, "255, 225, 160", 0.25 + 0.2 * pulse);
  }
}

export function createSceneView(scene: PlayScene, canvas: HTMLCanvasElement, images: Images, params: LightParams, events: SceneEvents): SceneView {
  switch (scene.kind) {
    case "door":
      return new DoorView(canvas, params, events, scene, images);
    case "grope":
      return new GropeView(canvas, params, events, scene, images);
    case "reveal":
      return new RevealView(canvas, params, events, scene, images);
    case "shadows":
      return new ShadowView(canvas, params, events, scene, images);
    case "end":
      return new EndView(canvas, params, events, scene, images);
  }
}
