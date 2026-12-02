/**
 * The wipe scene of 《雾蒙蒙的窗户》 (docs/雾蒙蒙的窗户-分镜.md): the screen is a fogged-up window, and
 * a finger wipes the fog away to see who is outside.
 *
 * Drawn in layers every frame: the clear view (Gemini's painting, with the visitor's `action`
 * painting over it while it reacts), rain falling behind the glass, then the fog (fog.ts) with
 * every wiped stroke cut out of it, then drips running down through the fog, then effects.
 *
 * Made for 2–4 year olds: any finger movement wipes, a tap wipes a spot, nothing has to be aimed.
 * Once enough of the visitor is clear it reacts; the child can keep wiping as long as they like.
 */
import { Effects, hold, inside, type Effect } from "./effects";
import {
  clamp01,
  cutToOval,
  glow,
  makeCanvas,
  SceneView,
  smoothstep,
  type Images,
  type LightParams,
  type SceneEvents,
  type Source,
} from "./flashlight";
import { bead, drawFog, makeFog, Rain, WipeMask } from "./fog";
import type { Vec, WipeScene } from "./scenes";
import { playChime, playChirp, playDrip, playSparkle, playSplash, playSqueak, startRain } from "./sounds";

/** Brush radius, as a share of the picture width: a whole fingertip and then some. */
const BRUSH = 0.055;
/** On the last page the finger draws rather than wipes: a fingertip-wide line, so a smiley reads as one. */
const DRAW_BRUSH = 0.02;
/** Seconds between measurements of how much is clear. */
const MEASURE_EVERY = 0.12;
/** Seconds after finding the visitor during which the fog around it melts away. */
const MELT_SECONDS = 0.7;
/** At most this many drips at once. */
const MAX_DRIPS = 6;

interface Drip {
  x: number;
  y: number;
  speed: number;
  age: number;
  life: number;
}

/** A reaction, as a timeline in seconds from when the visitor is found (or tapped again). */
interface Choreography {
  length: number;
  /** How much of the action painting shows at `t` (0–1). */
  act(t: number): number;
  beats: [number, () => void][];
  /** The action painting stays once it is over (Mum keeps waving). */
  stays?: boolean;
}

export class WipeView extends SceneView {
  private readonly image: HTMLImageElement;
  private readonly action: Source | null;
  private readonly mask: WipeMask;
  private readonly rain = new Rain();
  private readonly fx = new Effects();
  private readonly scratch = makeCanvas(1, 1);
  private fog: HTMLCanvasElement | null = null;
  private down = false;
  private last: Vec | null = null;
  /** Wiped since the last measurement. */
  private fresh = false;
  private sinceMeasure = 0;
  /** Distance wiped since the last squeak and the last drip, as shares of the width. */
  private sinceSqueak = 0;
  private sinceDrip = 0;
  private drips: Drip[] = [];
  private found = false;
  private melt = 0;
  private reaction: Choreography | null = null;
  private t = 0;
  private stayed = false;
  private stopRain: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement, params: LightParams, events: SceneEvents, private readonly scene: WipeScene, images: Images) {
    super(canvas, params, events);
    this.image = images.get(scene.image)!;
    const action = scene.action ? images.get(scene.action)! : null;
    this.action = action && scene.swap ? cutToOval(action, scene.swap) : action;
    this.mask = new WipeMask(this.image.naturalWidth / this.image.naturalHeight);
  }

  protected layers() {
    return [this.scratch];
  }

  resize(cssWidth: number, cssHeight: number, dpr: number) {
    const before = [this.w, this.h];
    super.resize(cssWidth, cssHeight, dpr);
    if (!this.fog || before[0] !== this.w || before[1] !== this.h) {
      this.fog = makeFog(this.image, this.scene.glass, this.w, this.h, this.scene.seed);
    }
  }

  enter() {
    if (this.scene.rain && !this.stopRain) this.stopRain = startRain();
  }

  leave() {
    this.stopRain?.();
    this.stopRain = null;
  }

  private get brush() {
    return this.scene.reaction === "draw" ? DRAW_BRUSH : BRUSH;
  }

  protected onPress() {
    this.down = true;
    this.last = [this.aim[0], this.aim[1]];
    if (this.found && this.scene.target && inside(this.aim, this.scene.target) && !this.reaction) {
      // Found already: a tap on the visitor plays it again.
      this.play();
      return;
    }
    this.mask.dab(this.aim[0], this.aim[1], this.brush * 0.8);
    this.fresh = true;
    playSqueak();
  }

  move(x: number, y: number, feeling: boolean) {
    super.move(x, y, feeling);
    if (!this.down || !this.last) return;
    const p: Vec = [this.aim[0], this.aim[1]];
    const dist = Math.hypot(p[0] - this.last[0], ((p[1] - this.last[1]) * this.h) / this.w);
    if (dist < 0.002) return;
    this.mask.stroke(this.last, p, this.brush);
    this.last = p;
    this.fresh = true;
    this.sinceSqueak += dist;
    this.sinceDrip += dist;
    if (this.sinceSqueak > 0.12) {
      this.sinceSqueak = 0;
      playSqueak();
    }
    // Now and then a drop gathers at the bottom of the stroke and runs down.
    if (this.sinceDrip > 0.25 && this.drips.length < MAX_DRIPS && Math.random() < 0.5) {
      this.sinceDrip = 0;
      const below = (this.brush * 0.85 * this.w) / this.h;
      this.drips.push({ x: p[0] + (Math.random() - 0.5) * this.brush, y: p[1] + below, speed: 0.05 + Math.random() * 0.06, age: 0, life: 2 + Math.random() * 2 });
    }
  }

  lift() {
    this.down = false;
    this.last = null;
  }

  protected onReset() {
    this.mask.clear();
    this.found = false;
    this.melt = 0;
    this.reaction = null;
    this.stayed = false;
    this.drips = [];
    this.fx.clear();
  }

  get progress() {
    const s = this.scene;
    return this.found ? 1 : clamp01(this.mask.share(s.target ?? s.glass) / s.clear);
  }

  private play() {
    this.reaction = this.choreography();
    this.t = 0;
  }

  private choreography(): Choreography {
    const s = this.scene;
    const burst = (effect: Effect, n: number) => () => this.fx.spawn(effect, s.burst, n);
    const say = (i: number) => () => {
      const w = s.words[Math.min(i, s.words.length - 1)];
      if (w) this.fx.say(w.text, w.at);
    };
    switch (s.reaction) {
      case "splash":
        // 啪嗒！ A jump into the puddle.
        return {
          length: 1.8,
          act: (t) => hold(t, 0, 1.3, 0.06, 0.35),
          beats: [
            [0, playSplash],
            [0.02, say(0)],
            [0.02, burst("drop", 9)],
          ],
        };
      case "shake":
        // 哗啦啦！ Shaking off the rain: the two paintings swap back and forth, flinging drops.
        return {
          length: 1.9,
          act: (t) => Math.max(hold(t, 0, 0.1, 0.04, 0.04), hold(t, 0.22, 0.32, 0.04, 0.04), hold(t, 0.44, 1.35, 0.04, 0.35)),
          beats: [
            [0, () => playDrip()],
            [0.02, say(0)],
            [0.02, burst("drop", 6)],
            [0.22, burst("drop", 6)],
            [0.22, () => playDrip()],
            [0.44, burst("drop", 8)],
            [0.44, () => playDrip()],
          ],
        };
      case "flutter":
        // 啾啾！ Two flaps of the wings, a few notes.
        return {
          length: 1.9,
          act: (t) => Math.max(hold(t, 0, 0.2, 0.05, 0.08), hold(t, 0.42, 1.35, 0.05, 0.35)),
          beats: [
            [0, playChirp],
            [0.02, say(0)],
            [0.05, burst("note", 2)],
            [0.42, burst("drop", 5)],
            [0.6, burst("note", 1)],
          ],
        };
      case "wave":
        // Mum lifts the umbrella and waves, and stays that way.
        return {
          length: 1.6,
          stays: true,
          act: (t) => smoothstep(clamp01(t / 0.35)),
          beats: [
            [0, playChime],
            [0.2, say(0)],
            [0.25, burst("heart", 2)],
            [0.75, burst("heart", 2)],
          ],
        };
      case "rainbow":
        // 哇——彩虹！ Sparkles along the rainbow.
        return {
          length: 1.6,
          act: () => 0,
          beats: [
            [0, playSparkle],
            [0.05, say(0)],
            [0.05, burst("spark", 3)],
            [0.4, burst("spark", 2)],
          ],
        };
      case "draw":
        return { length: 0, act: () => 0, beats: [] };
    }
  }

  protected update(dt: number) {
    const s = this.scene;
    this.sinceMeasure += dt;
    if (this.fresh && this.sinceMeasure >= MEASURE_EVERY) {
      this.sinceMeasure = 0;
      this.fresh = false;
      if (!this.found && this.mask.share(s.target ?? s.glass) >= s.clear) {
        this.found = true;
        this.finish();
        this.play();
      }
      this.dirty = true;
    }
    if (this.fresh) this.dirty = true;

    // Once found, the fog around the visitor melts, so the reaction is seen whole.
    if (this.found && s.target && this.melt < MELT_SECONDS) {
      this.melt += dt;
      this.mask.melt(s.target, dt * 2.5);
      this.dirty = true;
    }

    const r = this.reaction;
    if (r) {
      const from = this.t;
      this.t += dt;
      for (const [at, beat] of r.beats) if (at >= from && at < this.t) beat();
      if (this.t >= r.length) {
        this.reaction = null;
        if (r.stays) this.stayed = true;
      }
      this.dirty = true;
    }

    if (this.drips.length) {
      for (const d of this.drips) {
        d.age += dt;
        // Fast at first, then slowing as the drop runs out of water.
        const v = d.speed * (1 - 0.6 * clamp01(d.age / d.life));
        const y = d.y + v * dt;
        this.mask.stroke([d.x, d.y], [d.x + (Math.random() - 0.5) * 0.0015, y], 0.0035);
        d.y = y;
      }
      this.drips = this.drips.filter((d) => d.age < d.life && d.y < s.glass.y[1]);
      this.dirty = true;
    }
    if (this.fx.busy) {
      this.fx.step(dt, this.w / this.h);
      this.dirty = true;
    }
    if (s.rain || this.hinting) this.dirty = true;
  }

  protected draw() {
    const { ctx, w, h } = this;
    const s = this.scene;
    const r = this.reaction;

    this.cover(this.image);
    const act = this.stayed ? 1 : r ? r.act(this.t) : 0;
    if (act > 0 && this.action) {
      ctx.globalAlpha = act;
      ctx.drawImage(this.action, 0, 0, w, h);
      ctx.globalAlpha = 1;
    }
    if (s.rain) this.rain.draw(ctx, s.glass, w, h, this.clock);
    if (this.fog) drawFog(ctx, this.fog, this.mask, this.scratch);
    for (const d of this.drips) bead(ctx, d.x * w, d.y * h, 0.0045 * w);

    if (this.hinting) this.hintWipe();
    this.fx.draw(ctx, w, h);
  }

  /** A soft light sweeping back and forth where there is something to find: wipe here. */
  private hintWipe() {
    const s = this.scene;
    const area = s.target ?? { at: [(s.glass.x[0] + s.glass.x[1]) / 2, (s.glass.y[0] + s.glass.y[1]) / 2] as Vec, size: [0.15, 0.1] as Vec };
    const sweep = Math.sin(this.clock * 2.4);
    const at: Vec = [area.at[0] + sweep * area.size[0] * 0.7, area.at[1] + Math.cos(this.clock * 4.8) * area.size[1] * 0.15];
    const pulse = 0.6 + 0.4 * Math.abs(sweep);
    glow(this.ctx, this.px(at), 0.04 * this.w, "255, 245, 215", 0.55 * pulse);
  }
}
