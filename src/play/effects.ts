/**
 * Small things drawn over the paintings when something happens: sparkles, puffs, dust, z's, water
 * drops, hearts, music notes, and the big sound words for the grown-up to read aloud. Shared by the
 * tap, wipe and feed scenes. Also the little timing curves their reactions are built from.
 */
import { clamp01, easeOutBack, glow, smoothstep } from "./flashlight";
import type { Oval, Vec } from "./scenes";

export const FONT = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
/** How long a sound word stays, in seconds. */
const WORD_SECONDS = 1.3;

/** Is `p` inside oval `o`, grown by `margin`? */
export function inside(p: Vec, o: Oval, margin = 1) {
  const x = (p[0] - o.at[0]) / (o.size[0] * margin);
  const y = (p[1] - o.at[1]) / (o.size[1] * margin);
  return x * x + y * y <= 1;
}

/** 0 before `on`; rises to 1 over `fadeIn` seconds; falls back to 0 over `fadeOut` from `off`. */
export function hold(t: number, on: number, off: number, fadeIn: number, fadeOut: number) {
  if (t < on || t > off + fadeOut) return 0;
  const up = fadeIn > 0 ? clamp01((t - on) / fadeIn) : 1;
  const down = t > off ? 1 - clamp01((t - off) / fadeOut) : 1;
  return smoothstep(Math.min(up, down));
}

/** A hump from 0 up to 1 and back, over `length` seconds from `start`. */
export function hump(t: number, start: number, length: number) {
  const x = (t - start) / length;
  return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x);
}

/** A jolt at `start` that dies away quickly, `amount` at its strongest. */
export function jolt(t: number, start: number, amount: number) {
  const e = t - start;
  return e < 0 ? 0 : amount * Math.exp(-e * 10) * Math.cos(e * 48);
}

export type Effect = "spark" | "puff" | "dust" | "z" | "drop" | "heart" | "note";

/** Positions, speeds and sizes are shares of the picture width (per second for speeds). */
interface Particle {
  effect: Effect;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  spin: number;
}

interface Word {
  text: string;
  at: Vec;
  age: number;
}

/** Particles and sound words, moved and drawn every frame while there are any. */
export class Effects {
  private particles: Particle[] = [];
  private words: Word[] = [];

  get busy() {
    return this.particles.length > 0 || this.words.length > 0;
  }

  clear() {
    this.particles = [];
    this.words = [];
  }

  say(text: string, at: Vec) {
    this.words.push({ text, at, age: 0 });
  }

  /**
   * `n` particles from each point; `scale` makes them smaller (a stray tap) or bigger. Puffs blow
   * away from `centre` (the animal), sideways.
   */
  spawn(effect: Effect, from: Vec[], n: number, scale = 1, centre = 0.5) {
    const r = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
    for (const [x, y] of from) {
      for (let i = 0; i < n; i++) {
        const a = r(0, Math.PI * 2);
        const p: Particle = { effect, x, y, vx: 0, vy: 0, age: 0, life: 0.8, size: 0.018 * scale, spin: r(-1, 1) };
        if (effect === "spark") {
          const speed = r(0.12, 0.3) * scale;
          Object.assign(p, { vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: r(0.6, 0.9), size: r(0.012, 0.022) * scale });
        } else if (effect === "puff") {
          const away = Math.sign(x - centre) || -1;
          Object.assign(p, { vx: away * r(0.2, 0.4), vy: r(-0.06, 0.06), life: r(0.6, 0.9), size: r(0.02, 0.035) });
        } else if (effect === "dust") {
          Object.assign(p, { vx: (i % 2 ? 1 : -1) * r(0.06, 0.14), vy: r(-0.06, -0.02), life: r(0.4, 0.6), size: r(0.015, 0.03) });
        } else if (effect === "drop") {
          // Thrown up and out, then falling: a splash or a shake.
          const up = r(-Math.PI * 0.95, -Math.PI * 0.05);
          const speed = r(0.15, 0.32) * scale;
          Object.assign(p, { vx: Math.cos(up) * speed, vy: Math.sin(up) * speed, life: r(0.6, 0.9), size: r(0.006, 0.011) * scale });
        } else if (effect === "heart" || effect === "note") {
          Object.assign(p, { vx: r(-0.05, 0.05), vy: r(-0.12, -0.07), life: r(1.1, 1.5), size: r(0.022, 0.032) * scale });
        } else {
          Object.assign(p, { vx: r(0.01, 0.03), vy: r(-0.07, -0.05), life: 2.2, size: r(0.03, 0.04) });
        }
        this.particles.push(p);
      }
    }
  }

  /** Move everything on by `dt` seconds; `aspect` is the picture's width over its height. */
  step(dt: number, aspect: number) {
    for (const p of this.particles) {
      p.age += dt;
      if (p.effect === "drop") p.vy += 0.9 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt * aspect;
      const drag = p.effect === "z" || p.effect === "drop" ? 1 : Math.exp(-dt * 3);
      p.vx *= drag;
      if (p.effect !== "drop") p.vy *= drag;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
    for (const w of this.words) w.age += dt;
    this.words = this.words.filter((w) => w.age < WORD_SECONDS);
  }

  draw(ctx: CanvasRenderingContext2D, w: number, h: number) {
    for (const p of this.particles) drawParticle(ctx, p, w, h);
    for (const word of this.words) drawWord(ctx, word, w, h);
  }
}

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle, w: number, h: number) {
  const k = p.age / p.life;
  const x = p.x * w;
  const y = p.y * h;
  const fade = 1 - smoothstep(clamp01((k - 0.5) / 0.5));
  if (p.effect === "spark") {
    const r = p.size * w * easeOutBack(clamp01(p.age / 0.2));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.age * 2);
    ctx.fillStyle = `rgba(255, 222, 120, ${fade})`;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rr = i % 2 ? r * 0.38 : r;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    glow(ctx, [x, y], r * 0.8, "255, 255, 240", 0.7 * fade);
  } else if (p.effect === "puff" || p.effect === "dust") {
    const r = p.size * w * (0.6 + k);
    const rgb = p.effect === "puff" ? "255, 255, 255" : "225, 200, 165";
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb}, ${0.85 * fade})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  } else if (p.effect === "drop") {
    // A little teardrop pointing the way it flies.
    const r = p.size * w;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(p.vy, p.vx) - Math.PI / 2);
    ctx.fillStyle = `rgba(175, 215, 245, ${0.9 * fade})`;
    ctx.strokeStyle = `rgba(70, 120, 170, ${0.6 * fade})`;
    ctx.lineWidth = Math.max(1, r * 0.25);
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.8);
    ctx.quadraticCurveTo(r, -r * 0.2, r, r * 0.3);
    ctx.arc(0, r * 0.3, r, 0, Math.PI);
    ctx.quadraticCurveTo(-r, -r * 0.2, 0, -r * 1.8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (p.effect === "heart") {
    const r = p.size * w * easeOutBack(clamp01(p.age / 0.25));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(p.age * 3 + p.spin * 3) * 0.25);
    ctx.fillStyle = `rgba(245, 120, 140, ${0.95 * fade})`;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.9);
    ctx.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.6, -r * 1.1, 0, -r * 0.35);
    ctx.bezierCurveTo(r * 0.6, -r * 1.1, r * 1.4, -r * 0.1, 0, r * 0.9);
    ctx.fill();
    ctx.restore();
  } else if (p.effect === "note") {
    const r = p.size * w * easeOutBack(clamp01(p.age / 0.25));
    ctx.save();
    ctx.translate(x + Math.sin(p.age * 5 + p.spin * 4) * 0.008 * w, y);
    ctx.fillStyle = `rgba(90, 70, 140, ${0.9 * fade})`;
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = r * 0.18;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.42, r * 0.32, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(r * 0.36, -r * 0.1);
    ctx.lineTo(r * 0.36, -r * 1.2);
    ctx.quadraticCurveTo(r * 0.8, -r * 0.9, r * 0.9, -r * 0.5);
    ctx.stroke();
    ctx.restore();
  } else {
    const size = p.size * w * (0.7 + 0.6 * k);
    ctx.font = `bold ${size}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = size * 0.18;
    ctx.strokeStyle = `rgba(50, 60, 110, ${0.8 * fade})`;
    ctx.fillStyle = `rgba(255, 255, 255, ${fade})`;
    ctx.strokeText("z", x, y);
    ctx.fillText("z", x, y);
  }
}

/** A sound word: pops in, floats up a little, fades. */
function drawWord(ctx: CanvasRenderingContext2D, word: Word, w: number, h: number) {
  const pop = easeOutBack(clamp01(word.age / 0.3));
  const fade = 1 - clamp01((word.age - (WORD_SECONDS - 0.35)) / 0.35);
  if (pop <= 0 || fade <= 0) return;
  const x = word.at[0] * w;
  const y = word.at[1] * h;
  const size = 0.07 * w;
  ctx.save();
  ctx.translate(x, y - word.age * 0.02 * w);
  ctx.scale(pop, pop);
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = size * 0.16;
  ctx.strokeStyle = `rgba(95, 55, 30, ${fade})`;
  ctx.fillStyle = `rgba(255, 248, 230, ${fade})`;
  ctx.strokeText(word.text, 0, 0);
  ctx.fillText(word.text, 0, 0);
  ctx.restore();
}
