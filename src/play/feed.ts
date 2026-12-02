/**
 * The feed scene of 《谁饿啦？》 (docs/谁饿啦-分镜.md): a hungry animal sits behind the picnic blanket,
 * food lies on the blanket, and the child drags the right food to it. 啊呜！ The wrong food gets a
 * shake of the head, 不要，不要！, and slides back.
 *
 * The painting has nothing on the blanket; each food is a cut-out picture (made from one Gemini
 * sheet by /dev/compose) drawn on top, so it can be picked up. Eating swaps in the `action`
 * painting, in which the animal holds the food.
 *
 * Made for 1–3 year olds: drop anywhere on the animal, not just the mouth; a drop elsewhere slides
 * home; a child who can only tap taps the food (it hops, chosen) and then the animal. Tapping the
 * animal alone makes its tummy rumble. After a while with nothing happening, a glow shows the way
 * from the right food to the mouth.
 */
import { Effects, inside } from "./effects";
import {
  clamp01,
  cutToOval,
  easeOutBack,
  glow,
  SceneView,
  smoothstep,
  type Images,
  type LightParams,
  type SceneEvents,
  type Source,
} from "./flashlight";
import type { FeedScene, FoodId, Vec } from "./scenes";
import { silhouette } from "./silhouette";
import { playBoing, playBurp, playChime, playMunch, playPop, playRumble, playWhoosh } from "./sounds";

/** Drops this much outside the animal's oval still count. */
const BODY_MARGIN = 1.25;
/** Taps on a food count this much outside its picture. */
const FOOD_MARGIN = 1.25;
/** Seconds without a touch before the way is shown. */
const SHOW_WAY_AFTER = 8;
/** A press that moves less than this (share of the width) is a tap, not a drag. */
const TAP_DISTANCE = 0.02;

type FoodState = "home" | "held" | "returning" | "flying" | "eaten";

interface Food {
  id: FoodId;
  image: HTMLImageElement;
  home: Vec;
  at: Vec;
  /** Width as a share of the picture width; the height follows the picture. */
  width: number;
  /** Tilt in radians: lying on the blanket rather than standing up. */
  angle: number;
  state: FoodState;
  /** Seconds into the current move (returning or flying), and where it started. */
  t: number;
  from: Vec;
  /** Seconds left of the little hop that shows it has been chosen. */
  hop: number;
}

/** What the animal is doing, as a timeline in seconds from when it started. */
type Mood = { kind: "eat"; t: number } | { kind: "no"; t: number } | { kind: "rumble"; t: number } | null;

/** Food lying where it is put: a cut-out picture, its centre, its width (share of the picture width) and tilt. */
export interface LaidFood {
  image: HTMLImageElement;
  at: Vec;
  width: number;
  angle: number;
}

/** Half-size of a food's picture, as shares of a `w`×`h` picture (x, y). */
function halfOf(f: LaidFood, w: number, h: number): Vec {
  const ratio = f.image.naturalHeight / f.image.naturalWidth;
  return [f.width / 2, (f.width * ratio * (w / h)) / 2];
}

/** Half the width and height in pixels of the food as it lies, tilted. */
function extentOf(f: LaidFood, w: number, h: number): Vec {
  const [hx, hy] = halfOf(f, w, h);
  const c = Math.abs(Math.cos(f.angle));
  const s = Math.abs(Math.sin(f.angle));
  return [hx * w * c + hy * h * s, hx * w * s + hy * h * c];
}

/** The soft shadow under a food lying at `at` on the blanket. */
function drawShadow(ctx: CanvasRenderingContext2D, f: LaidFood, at: Vec, w: number, h: number) {
  const [ex, ey] = extentOf(f, w, h);
  ctx.save();
  ctx.fillStyle = "rgba(80, 40, 30, 0.18)";
  ctx.beginPath();
  ctx.ellipse(at[0] * w, at[1] * h + ey * 0.85, ex * 0.85, Math.max(4, ex * 0.16), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The food's picture centred on `at`, tilted by `angle`. */
function drawPicture(ctx: CanvasRenderingContext2D, f: LaidFood, at: Vec, angle: number, w: number, h: number, scale = 1, alpha = 1) {
  const [hx, hy] = halfOf(f, w, h);
  const cw = hx * 2 * w * scale;
  const ch = hy * 2 * h * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(at[0] * w, at[1] * h);
  ctx.rotate(angle);
  ctx.drawImage(f.image, -cw / 2, -ch / 2, cw, ch);
  ctx.restore();
}

/** Food laid out on the blanket, shadows first: the opening of a feed scene, also used for the static book. */
export function layFoods(ctx: CanvasRenderingContext2D, foods: LaidFood[]) {
  const { width: w, height: h } = ctx.canvas;
  for (const f of foods) drawShadow(ctx, f, f.at, w, h);
  for (const f of foods) drawPicture(ctx, f, f.at, f.angle, w, h);
}

export class FeedView extends SceneView {
  private readonly image: HTMLImageElement;
  private readonly action: Source;
  /** The animal cut out of the painting, for shaking its head and wobbling its tummy… */
  private readonly animal: HTMLCanvasElement;
  /** …and the blanket behind it, painted first so no ghost of it shows (when there is an empty picture). */
  private readonly behind: HTMLCanvasElement | null = null;
  private readonly fx = new Effects();
  private readonly foods: Food[];
  private held: Food | null = null;
  private grab: Vec = [0, 0];
  private pressAt: Vec = [0, 0];
  /** A food chosen with a tap, waiting for a tap on the animal. */
  private chosen: Food | null = null;
  private mood: Mood = null;
  private eaten = 0;
  /** The action painting stays: it has eaten its fill. */
  private full = false;
  /** Seconds until the 嗝！ after the last bite; negative when none is coming. */
  private burpIn = -1;

  constructor(canvas: HTMLCanvasElement, params: LightParams, events: SceneEvents, private readonly scene: FeedScene, images: Images) {
    super(canvas, params, events);
    this.image = images.get(scene.image)!;
    const action = images.get(scene.action)!;
    this.action = scene.swap ? cutToOval(action, scene.swap) : action;
    // Wide enough for ears and tails sticking out of `body`.
    const around = { at: scene.body.at, size: [scene.body.size[0] * 1.6, scene.body.size[1] * 1.5] as Vec };
    const empty = scene.empty ? images.get(scene.empty) : undefined;
    if (empty) {
      const cut = silhouette(this.image, empty, around);
      this.animal = cut.figure;
      this.behind = cut.behind;
    } else {
      this.animal = cutToOval(this.image, { at: scene.body.at, size: [scene.body.size[0] * 1.1, scene.body.size[1] * 1.05] });
    }
    this.foods = scene.foods.map((f) => ({
      id: f.food,
      image: images.get(f.src)!,
      home: f.at,
      at: [f.at[0], f.at[1]],
      width: f.width,
      angle: f.angle ?? 0,
      state: "home",
      t: 0,
      from: f.at,
      hop: 0,
    }));
  }

  private get aspect() {
    return this.w / this.h;
  }

  private half(f: Food): Vec {
    return halfOf(f, this.w, this.h);
  }

  private foodAt(p: Vec) {
    // The last drawn is on top, so look from the end.
    for (let i = this.foods.length - 1; i >= 0; i--) {
      const f = this.foods[i];
      if (f.state !== "home" && f.state !== "returning") continue;
      // A round target as big as the food's longer side: easy to hit whichever way it lies.
      const [hx, hy] = this.half(f);
      const r = Math.max(hx * this.w, hy * this.h) * FOOD_MARGIN;
      if (Math.hypot((p[0] - f.at[0]) * this.w, (p[1] - f.at[1]) * this.h) <= r) return f;
    }
    return null;
  }

  private wants(f: Food) {
    const w = this.scene.wants;
    return w === "all" || w.includes(f.id);
  }

  protected onPress() {
    const p: Vec = [this.aim[0], this.aim[1]];
    this.pressAt = p;
    const f = this.foodAt(p);
    if (f) {
      this.held = f;
      f.state = "held";
      this.grab = [f.at[0] - p[0], f.at[1] - p[1]];
      playPop();
    } else if (inside(p, this.scene.body)) {
      if (this.chosen && this.chosen.state === "home") {
        this.offer(this.chosen);
      } else if (!this.mood) {
        this.mood = { kind: "rumble", t: 0 };
        playRumble();
        this.fx.say(this.scene.words.rumble, this.scene.wordAt);
      }
      this.chosen = null;
    } else {
      this.fx.spawn("spark", [p], 3, 0.6);
    }
    this.dirty = true;
  }

  move(x: number, y: number, feeling: boolean) {
    super.move(x, y, feeling);
    const f = this.held;
    if (!f) return;
    f.at = [clamp01(this.aim[0] + this.grab[0]), clamp01(this.aim[1] + this.grab[1])];
  }

  lift() {
    const f = this.held;
    if (!f) return;
    this.held = null;
    const moved = Math.hypot(this.aim[0] - this.pressAt[0], (this.aim[1] - this.pressAt[1]) / this.aspect);
    if (moved < TAP_DISTANCE) {
      // A tap: choose it (or unchoose it), and back it goes to its place.
      f.state = "home";
      f.at = [f.home[0], f.home[1]];
      this.chosen = this.chosen === f ? null : f;
      f.hop = this.chosen ? 0.4 : 0;
    } else if (inside(f.at, this.scene.body, BODY_MARGIN) || inside(this.aim, this.scene.body, BODY_MARGIN)) {
      this.offer(f);
    } else {
      this.sendHome(f);
    }
    this.dirty = true;
  }

  private sendHome(f: Food) {
    f.state = "returning";
    f.t = 0;
    f.from = [f.at[0], f.at[1]];
  }

  /** The child holds out food `f` to the animal. */
  private offer(f: Food) {
    this.chosen = null;
    if (!this.wants(f)) {
      // 不要，不要！ (Not while chewing, though: the food just goes back.)
      if (this.mood?.kind !== "eat") {
        this.mood = { kind: "no", t: 0 };
        playBoing();
        this.fx.say(this.scene.words.no, this.scene.wordAt);
      }
      this.sendHome(f);
      return;
    }
    f.state = "flying";
    f.t = 0;
    f.from = [f.at[0], f.at[1]];
    playWhoosh();
  }

  private eat(f: Food) {
    f.state = "eaten";
    this.eaten++;
    this.mood = { kind: "eat", t: 0 };
    playMunch();
    this.fx.say(this.scene.words.yum, this.scene.wordAt);
    this.fx.spawn("spark", [this.scene.mouth], 5);
    const need = this.scene.eat ?? 1;
    if (this.eaten >= need) {
      this.full = true;
      if (this.scene.words.full) this.burpIn = 1;
      if (!this.done) {
        playChime(0.6);
        this.finish();
      }
    }
  }

  protected onReset() {
    for (const f of this.foods) {
      f.state = "home";
      f.at = [f.home[0], f.home[1]];
      f.hop = 0;
    }
    this.held = null;
    this.chosen = null;
    this.mood = null;
    this.eaten = 0;
    this.full = false;
    this.burpIn = -1;
    this.fx.clear();
  }

  protected update(dt: number) {
    for (const f of this.foods) {
      if (f.hop > 0) {
        f.hop = Math.max(0, f.hop - dt);
        this.dirty = true;
      }
      if (f.state === "returning") {
        f.t += dt;
        const k = easeOutBack(clamp01(f.t / 0.4));
        f.at = [f.from[0] + (f.home[0] - f.from[0]) * k, f.from[1] + (f.home[1] - f.from[1]) * k];
        if (f.t >= 0.4) {
          f.state = "home";
          f.at = [f.home[0], f.home[1]];
        }
        this.dirty = true;
      } else if (f.state === "flying") {
        f.t += dt;
        const k = smoothstep(clamp01(f.t / 0.35));
        const m = this.scene.mouth;
        // A little arc on the way to the mouth.
        const lift = Math.sin(Math.PI * k) * 0.06;
        f.at = [f.from[0] + (m[0] - f.from[0]) * k, f.from[1] + (m[1] - f.from[1]) * k - lift];
        if (f.t >= 0.35) this.eat(f);
        this.dirty = true;
      }
    }
    if (this.burpIn >= 0) {
      this.burpIn -= dt;
      if (this.burpIn < 0) {
        const m = this.scene.mouth;
        this.fx.say(this.scene.words.full!, [Math.min(0.85, m[0] + 0.16), Math.max(0.12, m[1] - 0.1)]);
        playBurp();
      }
      this.dirty = true;
    }
    if (this.mood) {
      this.mood.t += dt;
      const length = this.mood.kind === "eat" ? 1.6 : this.mood.kind === "no" ? 0.8 : 0.7;
      if (this.mood.t >= length) this.mood = null;
      this.dirty = true;
    }
    if (this.fx.busy) {
      this.fx.step(dt, this.aspect);
      this.dirty = true;
    }
    if (this.held || this.chosen || this.showingWay) this.dirty = true;
  }

  private get showingWay() {
    return !this.done && this.idle > SHOW_WAY_AFTER && !this.held;
  }

  protected draw() {
    const { ctx, w, h } = this;
    const mood = this.mood;

    // The animal: as painted, eating (the action painting), shaking its head or wobbling its tummy.
    this.cover(this.image);
    if (mood?.kind === "no" || mood?.kind === "rumble") {
      const s = this.scene.body;
      const decay = 1 - mood.t / (mood.kind === "no" ? 0.8 : 0.7);
      const pivot = this.px([s.at[0], s.at[1] + s.size[1] * 0.9]);
      if (this.behind) ctx.drawImage(this.behind, 0, 0, w, h);
      ctx.save();
      ctx.translate(pivot[0], pivot[1]);
      if (mood.kind === "no") ctx.rotate(0.07 * Math.sin(mood.t * 22) * decay);
      else ctx.scale(1 + 0.025 * Math.sin(mood.t * 30) * decay, 1 - 0.02 * Math.sin(mood.t * 30) * decay);
      ctx.translate(-pivot[0], -pivot[1]);
      ctx.drawImage(this.animal, 0, 0, w, h);
      ctx.restore();
    }
    const act = this.full ? 1 : mood?.kind === "eat" ? smoothstep(clamp01(mood.t / 0.08)) * (1 - smoothstep(clamp01((mood.t - 1.3) / 0.3))) : 0;
    if (act > 0) {
      ctx.globalAlpha = act;
      ctx.drawImage(this.action, 0, 0, w, h);
      ctx.globalAlpha = 1;
    }

    // The food: shadows on the blanket first, then the food, the held one last (on top).
    const order = [...this.foods].sort((a, b) => Number(a === this.held) - Number(b === this.held));
    for (const f of order) if (f.state === "home" || f.state === "returning") drawShadow(ctx, f, f.home, w, h);
    for (const f of order) this.drawFood(f);

    if (this.showingWay) this.drawWay();
    this.fx.draw(ctx, w, h);
  }

  private drawFood(f: Food) {
    if (f.state === "eaten") return;
    const { ctx, w, h } = this;
    const [hx] = this.half(f);
    let scale = 1;
    let alpha = 1;
    let dy = 0;
    if (f.state === "held") {
      scale = 1.15;
      // Its shadow follows below, so it looks lifted.
      const [ex, ey] = extentOf(f, w, h);
      ctx.save();
      ctx.fillStyle = "rgba(60, 30, 20, 0.16)";
      ctx.beginPath();
      ctx.ellipse(f.at[0] * w, f.at[1] * h + ey * 1.3, ex * 0.75, Math.max(4, ex * 0.13), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (f.state === "flying") {
      const k = clamp01(f.t / 0.35);
      scale = 1.1 - 0.7 * k;
      alpha = 1 - smoothstep(clamp01((k - 0.7) / 0.3));
    }
    if (f.hop > 0) dy = -Math.sin((f.hop / 0.4) * Math.PI) * 0.03;
    if (this.chosen === f) {
      const pulse = 0.6 + 0.4 * Math.sin(this.clock * 5);
      glow(ctx, this.px(f.at), hx * w * 1.3, "255, 230, 150", 0.55 * pulse);
    }
    // Picked up, it straightens a little, as if held by one end.
    const angle = f.state === "held" || f.state === "flying" ? f.angle * 0.6 : f.angle;
    drawPicture(ctx, f, [f.at[0], f.at[1] + dy], angle, w, h, scale, alpha);
  }

  /** A soft light gliding from a food it wants to its mouth, over and over: this way. */
  private drawWay() {
    const f = this.foods.find((x) => x.state === "home" && this.wants(x));
    if (!f) return;
    const m = this.scene.mouth;
    const k = smoothstep(clamp01(((this.clock * 0.6) % 1.4) / 1.1));
    const at: Vec = [f.home[0] + (m[0] - f.home[0]) * k, f.home[1] + (m[1] - f.home[1]) * k];
    const fade = Math.sin(Math.PI * clamp01(k * 1.05));
    glow(this.ctx, this.px(f.home), 0.05 * this.w, "255, 236, 190", 0.35);
    glow(this.ctx, this.px(at), 0.035 * this.w, "255, 245, 215", 0.7 * fade);
  }
}
