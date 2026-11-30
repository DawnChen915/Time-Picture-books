/**
 * Draws a flashlight scene on a canvas: a dark room, a beam from the flashlight in the child's
 * hand to wherever the finger points, and inside the light the scary shadow slowly turning into
 * what it really is. Plain Canvas 2D, no libraries.
 *
 * Layers, bottom to top, every frame:
 * 1. `dark` painting, with the part of each target already revealed showing faintly, then dimmed.
 * 2. What the beam shows: `dark` brightened and warmed, and each target's oval of `lit` faded in
 *    by its progress, cut to the shape of the beam and spot.
 * 3. A warm glow around the spot, and a breathing dot on the shadow if nobody has touched for a while.
 * 4. Once every target is revealed, the whole `lit` painting fades in.
 */
import type { FlashlightScene, FlashlightTarget } from "./scenes";

export interface LightParams {
  /** Spot radius as a share of the picture width. */
  radius: number;
  /** Seconds of steady light on a shadow before it has turned into the real thing. */
  revealSeconds: number;
  /** How much darker than the painting the unlit room is (0 = as painted, 1 = black). */
  dim: number;
}

export const DEFAULT_PARAMS: LightParams = { radius: 0.11, revealSeconds: 1.8, dim: 0.45 };

/** Seconds without a touch before the shadow starts to glow softly as a hint. */
const HINT_AFTER = 5;
/** Seconds for the whole picture to fade to `lit` after the last reveal. */
const FADE_SECONDS = 0.9;
/**
 * The paintings are 1024 px wide, so drawing wider than this adds no detail, only work per frame.
 * Keeps older tablets smooth.
 */
const MAX_BACKING_WIDTH = 1600;

type Vec = [number, number];

export interface FlashlightEvents {
  /** A shadow has fully turned into the real thing: time for "啪！" and its sound. */
  onTargetRevealed?(id: string): void;
  /** Every target is revealed; the whole picture is fading to `lit`. */
  onSceneRevealed?(): void;
}

interface TargetState extends FlashlightTarget {
  progress: number;
  revealed: boolean;
  /** `lit` cut to this target's soft oval, at the painting's own size. */
  lit: HTMLCanvasElement;
}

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

/** The painting as the beam shows it: lifted shadows (gamma 0.5) and a warm tint. */
function warmed(img: HTMLImageElement) {
  const c = makeCanvas(img.naturalWidth, img.naturalHeight);
  const ctx = ctx2d(c);
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, c.width, c.height);
  const lift = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++) lift[v] = 255 * Math.pow(v / 255, 0.5);
  const p = data.data;
  for (let i = 0; i < p.length; i += 4) {
    p[i] = Math.min(255, lift[p[i]] * 1.15 + 10);
    p[i + 1] = Math.min(255, lift[p[i + 1]] * 1.04 + 4);
    p[i + 2] = lift[p[i + 2]] * 0.75;
  }
  ctx.putImageData(data, 0, 0);
  return c;
}

/** `lit` inside a soft-edged oval around the target, transparent elsewhere. */
function litInOval(lit: HTMLImageElement, t: FlashlightTarget) {
  const w = lit.naturalWidth;
  const h = lit.naturalHeight;
  const c = makeCanvas(w, h);
  const ctx = ctx2d(c);
  ctx.drawImage(lit, 0, 0);
  ctx.globalCompositeOperation = "destination-in";
  ctx.translate(t.at[0] * w, t.at[1] * h);
  ctx.scale(t.size[0] * w, t.size[1] * h);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, "rgba(0,0,0,1)");
  g.addColorStop(0.82, "rgba(0,0,0,1)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  return c;
}

const smoothstep = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export class FlashlightRenderer {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly beam = makeCanvas(1, 1);
  private readonly mask = makeCanvas(1, 1);
  private readonly warm: HTMLCanvasElement;
  private readonly targets: TargetState[];
  private w = 1;
  private h = 1;
  private aim: Vec;
  private spot: Vec;
  private on = false;
  private idle = 0;
  private clock = 0;
  private fade = 0;
  private complete = false;
  private dirty = true;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly scene: FlashlightScene,
    private readonly dark: HTMLImageElement,
    private readonly lit: HTMLImageElement,
    private params: LightParams,
    private readonly events: FlashlightEvents = {},
  ) {
    this.ctx = ctx2d(canvas);
    this.warm = warmed(dark);
    this.targets = scene.targets.map((t) => ({ ...t, progress: 0, revealed: false, lit: litInOval(lit, t) }));
    this.aim = [scene.startAim[0], scene.startAim[1]];
    this.spot = [scene.startAim[0], scene.startAim[1]];
  }

  /** Match the canvas to its on-screen size. */
  resize(cssWidth: number, cssHeight: number, dpr: number) {
    const scale = Math.min(dpr, MAX_BACKING_WIDTH / Math.max(1, cssWidth));
    const w = Math.max(1, Math.round(cssWidth * scale));
    const h = Math.max(1, Math.round(cssHeight * scale));
    if (w === this.w && h === this.h) return;
    this.w = w;
    this.h = h;
    for (const c of [this.canvas, this.beam, this.mask]) {
      c.width = w;
      c.height = h;
    }
    this.dirty = true;
  }

  switchOn() {
    this.on = true;
    this.idle = 0;
    this.dirty = true;
  }

  /** Point the flashlight at a spot on the picture (fractions of width and height). */
  pointTo(x: number, y: number) {
    this.aim = [clamp01(x), clamp01(y)];
    this.idle = 0;
  }

  setParams(params: LightParams) {
    this.params = params;
    this.dirty = true;
  }

  /** Back to the dark room with every shadow unrevealed; the light stays on. */
  reset() {
    for (const t of this.targets) {
      t.progress = 0;
      t.revealed = false;
    }
    this.complete = false;
    this.fade = 0;
    this.idle = 0;
    this.aim = [this.scene.startAim[0], this.scene.startAim[1]];
    this.spot = [this.scene.startAim[0], this.scene.startAim[1]];
    this.dirty = true;
  }

  /** Average reveal progress, 0–1 (for the tuning panel). */
  get progress() {
    return this.targets.reduce((sum, t) => sum + t.progress, 0) / Math.max(1, this.targets.length);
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

    if (this.on && !this.complete) this.expose(dt);

    if (this.complete && this.fade < 1) {
      this.fade = Math.min(1, this.fade + dt / FADE_SECONDS);
      this.dirty = true;
    }

    const hinting = this.on && !this.complete && this.idle > HINT_AFTER;
    if (hinting) this.dirty = true;

    if (this.dirty) {
      this.dirty = false;
      this.draw(hinting);
    }
  }

  private expose(dt: number) {
    const [pw, ph] = this.scene.picture;
    const r = this.params.radius;
    for (const t of this.targets) {
      if (t.revealed) continue;
      // Distance from the spot's centre to the oval, in oval units; the spot's own size gives some slack.
      const ox = (this.spot[0] - t.at[0]) / (t.size[0] + r * 0.4);
      const oy = (this.spot[1] - t.at[1]) / (t.size[1] + ((r * 0.4) * pw) / ph);
      const weight = clamp01((1 - Math.hypot(ox, oy)) * 2.5);
      if (weight === 0) continue;
      t.progress = Math.min(1, t.progress + (weight * dt) / this.params.revealSeconds);
      this.dirty = true;
      if (t.progress >= 1) {
        t.revealed = true;
        this.events.onTargetRevealed?.(t.id);
      }
    }
    if (this.targets.every((t) => t.revealed)) {
      this.complete = true;
      this.events.onSceneRevealed?.();
    }
  }

  private draw(hinting: boolean) {
    const { ctx, w, h } = this;
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    if (this.fade >= 1) {
      ctx.drawImage(this.lit, 0, 0, w, h);
      return;
    }

    // 1. The dark room. Whatever has been lit for a while stays faintly changed.
    ctx.drawImage(this.dark, 0, 0, w, h);
    for (const t of this.targets) {
      if (t.progress <= 0) continue;
      ctx.globalAlpha = smoothstep(t.progress) * 0.55;
      ctx.drawImage(t.lit, 0, 0, w, h);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(4, 8, 24, ${this.params.dim})`;
    ctx.fillRect(0, 0, w, h);

    if (this.on) {
      // 2. What the light shows, cut to the beam.
      this.drawMask();
      const b = ctx2d(this.beam);
      b.globalCompositeOperation = "source-over";
      b.globalAlpha = 1;
      b.clearRect(0, 0, w, h);
      b.drawImage(this.warm, 0, 0, w, h);
      for (const t of this.targets) {
        if (t.progress <= 0) continue;
        b.globalAlpha = smoothstep(t.progress);
        b.drawImage(t.lit, 0, 0, w, h);
      }
      b.globalAlpha = 1;
      b.globalCompositeOperation = "destination-in";
      b.drawImage(this.mask, 0, 0);
      ctx.drawImage(this.beam, 0, 0);

      // 3. Warm light: along the beam, around the spot, and on the flashlight head itself.
      const { S, P, R } = this.geometry();
      ctx.globalCompositeOperation = "lighter";
      this.fillBeam(ctx, "255, 190, 110", 0.02, 0.045);
      const glow = ctx.createRadialGradient(P[0], P[1], 0, P[0], P[1], R * 1.25);
      glow.addColorStop(0, "rgba(255, 200, 120, 0.28)");
      glow.addColorStop(1, "rgba(255, 200, 120, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(P[0] - R * 1.3, P[1] - R * 1.3, R * 2.6, R * 2.6);
      const lr = 0.03 * w;
      const lens = ctx.createRadialGradient(S[0], S[1], 0, S[0], S[1], lr);
      lens.addColorStop(0, "rgba(255, 240, 200, 0.75)");
      lens.addColorStop(1, "rgba(255, 220, 150, 0)");
      ctx.fillStyle = lens;
      ctx.fillRect(S[0] - lr, S[1] - lr, lr * 2, lr * 2);
      ctx.globalCompositeOperation = "source-over";
    }

    if (hinting) this.drawHint();

    // 4. Fade to the lit painting once everything is revealed.
    if (this.fade > 0) {
      ctx.globalAlpha = smoothstep(this.fade);
      ctx.drawImage(this.lit, 0, 0, w, h);
      ctx.globalAlpha = 1;
    }
  }

  /** Flashlight head S, spot centre P and spot radius R, in canvas pixels. */
  private geometry() {
    const { w, h } = this;
    const S: Vec = [this.scene.source[0] * w, this.scene.source[1] * h];
    const P: Vec = [this.spot[0] * w, this.spot[1] * h];
    return { S, P, R: this.params.radius * w };
  }

  /**
   * The beam: a wedge from the flashlight head to the spot. It is drawn as several stacked wedges,
   * each narrower than the last, so the edges fade out instead of being cut sharp. `nearAlpha` and
   * `farAlpha` are per layer, at the flashlight end and the spot end.
   */
  private fillBeam(ctx: CanvasRenderingContext2D, rgb: string, nearAlpha: number, farAlpha: number) {
    const { S, P, R } = this.geometry();
    const len = Math.hypot(P[0] - S[0], P[1] - S[1]);
    if (len < R * 0.6) return;
    const [nx, ny] = [-(P[1] - S[1]) / len, (P[0] - S[0]) / len];
    const near = 0.012 * this.w;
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

  /** Beam from the flashlight to the spot, plus the spot itself, as alpha. */
  private drawMask() {
    const m = ctx2d(this.mask);
    m.clearRect(0, 0, this.w, this.h);
    // Five layers of 0.07 / 0.15 add up to about 0.3 at the flashlight and 0.55 at the spot.
    this.fillBeam(m, "0, 0, 0", 0.07, 0.15);

    const { P, R } = this.geometry();
    const spot = m.createRadialGradient(P[0], P[1], 0, P[0], P[1], R);
    spot.addColorStop(0, "rgba(0,0,0,1)");
    spot.addColorStop(0.55, "rgba(0,0,0,0.95)");
    spot.addColorStop(1, "rgba(0,0,0,0)");
    m.fillStyle = spot;
    m.beginPath();
    m.arc(P[0], P[1], R, 0, Math.PI * 2);
    m.fill();
  }

  /** A soft breathing dot on the first shadow still waiting to be lit. */
  private drawHint() {
    const t = this.targets.find((x) => !x.revealed);
    if (!t) return;
    const { ctx, w, h } = this;
    const pulse = 0.5 + 0.5 * Math.sin(this.clock * 3);
    const [x, y] = [t.at[0] * w, t.at[1] * h];
    const r = 0.035 * w * (1 + 0.3 * pulse);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255, 236, 190, ${0.35 + 0.35 * pulse})`);
    g.addColorStop(1, "rgba(255, 236, 190, 0)");
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.globalCompositeOperation = "source-over";
  }
}
