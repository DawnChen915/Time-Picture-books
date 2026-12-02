/**
 * The tap scene of 《阿嚏！》: tap the animal's nose, ears, tummy…, and it reacts.
 *
 * Each page has two paintings of one composition, `image` (before) and `action` (after), aligned to
 * the pixel. A reaction is a short timeline that shows `action` over `image` (inside the `swap`
 * oval, or the whole picture), switching back and forth for a stomp or a flap, and adds what the
 * paintings can't: a twitching nose, a jolt, sparkles, puffs, a big sound word for the grown-up to
 * read aloud, and a soft sound.
 *
 * Made for 1–2 year olds (docs/阿嚏-分镜.md): taps only; every tap gets an answer (the right spot
 * the whole reaction, elsewhere on the animal a glow on the right spot, anywhere else a sparkle);
 * a reaction is over in about 1.5 s and can be played again and again.
 */
import { Effects, hold, hump, inside, jolt, type Effect } from "./effects";
import {
  clamp01,
  ctx2d,
  cutToOval,
  fillOval,
  makeCanvas,
  SceneView,
  smoothstep,
  type Images,
  type LightParams,
  type SceneEvents,
  type Source,
} from "./flashlight";
import type { Oval, TapScene, Vec } from "./scenes";
import { playBoing, playClap, playHum, playPop, playSneeze, playSniff, playStomp, playTickle, playYawn } from "./sounds";

/** Taps this much outside the part's oval still count: small fingers land near, not on. */
const PART_MARGIN = 1.3;
/** Seconds between the z's that float up once everyone is asleep. */
const SNORE_SECONDS = 1.8;

/** One reaction, as a timeline in seconds from the tap. */
interface Choreography {
  /** When it is over; until then another tap on the part is ignored. */
  length: number;
  /** When it has happened: the story text turns and the way on appears. */
  climax: number;
  /** How much of the action painting shows at `t` (0–1). */
  act(t: number): number;
  /** Offset of the whole picture at `t`, as shares of its width. */
  shake?(t: number): Vec;
  /** How much bigger the part is drawn at `t` (0: as painted). */
  grow?(t: number): number;
  /** Sounds, words and effects, each at its time. */
  beats: [number, () => void][];
  /** The action painting stays when it is over (everyone asleep). */
  stays?: boolean;
}

export class TapView extends SceneView {
  private readonly image: HTMLImageElement;
  /** The action painting, cut to the `swap` oval if there is one. */
  private readonly action: Source;
  /** The picture as it is this frame, before shakes and effects. */
  private readonly frame = makeCanvas(1, 1);
  private readonly scratch = makeCanvas(1, 1);
  private reaction: Choreography | null = null;
  private t = 0;
  /** A reaction that stays is over: keep showing the action painting. */
  private stayed = false;
  /** Seconds left of the glow that shows where to tap. */
  private nudge = 0;
  private snore = 0;
  private readonly fx = new Effects();

  constructor(canvas: HTMLCanvasElement, params: LightParams, events: SceneEvents, private readonly scene: TapScene, images: Images) {
    super(canvas, params, events);
    this.image = images.get(scene.image)!;
    const action = images.get(scene.action)!;
    this.action = scene.swap ? cutToOval(action, scene.swap) : action;
  }

  protected layers() {
    return [this.frame, this.scratch];
  }

  protected onPress() {
    const p = this.aim;
    if (this.scene.part.some((o) => inside(p, o, PART_MARGIN))) {
      if (this.reaction) return;
      if (this.stayed) {
        // Already asleep: just a little more of it.
        this.fx.spawn("z", this.scene.burst, 1);
        playHum();
        return;
      }
      this.reaction = this.choreography();
      this.t = 0;
    } else if (inside(p, this.scene.body)) {
      this.nudge = 1;
      playPop();
    } else {
      this.fx.spawn("spark", [p], 3, 0.6);
    }
    this.dirty = true;
  }

  protected onReset() {
    this.reaction = null;
    this.stayed = false;
    this.nudge = 0;
    this.snore = 0;
    this.fx.clear();
  }

  private say(i: number) {
    const w = this.scene.words[Math.min(i, this.scene.words.length - 1)];
    if (w) this.fx.say(w.text, w.at);
  }

  private choreography(): Choreography {
    const burst = (effect: Effect, n: number) => () => this.fx.spawn(effect, this.scene.burst, n, 1, this.scene.body.at[0]);
    const say = (i: number) => () => this.say(i);
    switch (this.scene.reaction) {
      case "sneeze": {
        // 阿——阿——: the nose twitches twice. 阿嚏！: the sneeze blows out and the picture jolts.
        const at = 0.6;
        return {
          length: 2,
          climax: at,
          act: (t) => hold(t, at, 1.6, 0.06, 0.3),
          grow: (t) => 0.12 * hump(t, 0, 0.2) + 0.16 * hump(t, 0.3, 0.22),
          shake: (t) => [jolt(t, at, 0.006), 0],
          beats: [
            [0, playSniff],
            [0.3, playSniff],
            [at, playSneeze],
            [at, say(0)],
            [at, burst("puff", 7)],
          ],
        };
      }
      case "ears":
        // 噗！ Both ears spring up.
        return {
          length: 1.6,
          climax: 0.05,
          act: (t) => hold(t, 0, 1.25, 0.06, 0.3),
          beats: [
            [0, playBoing],
            [0.03, say(0)],
            [0.03, burst("spark", 4)],
          ],
        };
      case "giggle":
        // 咯咯咯！ Wings up, down, up: a flap.
        return {
          length: 1.7,
          climax: 0.05,
          act: (t) => Math.max(hold(t, 0, 0.3, 0.05, 0.08), hold(t, 0.45, 1.3, 0.05, 0.3)),
          beats: [
            [0, playTickle],
            [0.03, say(0)],
            [0.03, burst("spark", 3)],
            [0.45, playTickle],
          ],
        };
      case "yawn":
        // 啊——呜: the mouth opens slowly.
        return {
          length: 2,
          climax: 0.3,
          act: (t) => hold(t, 0, 1.5, 0.3, 0.4),
          beats: [
            [0, playYawn],
            [0.25, say(0)],
          ],
        };
      case "stomp": {
        // 咚！咚！咚！ The foot goes up (the action painting) and comes down (the first) with a thump.
        const downs = [0.22, 0.62, 1.02];
        return {
          length: 1.5,
          climax: downs[0],
          act: (t) => Math.max(...downs.map((d) => hold(t, d - 0.22, d - 0.04, 0.06, 0.04))),
          shake: (t) => [0, downs.reduce((sum, d) => sum + jolt(t, d, 0.008), 0)],
          beats: downs.flatMap((d, i): [number, () => void][] => [
            [d, playStomp],
            [d, say(i)],
            [d, burst("dust", 3)],
          ]),
        };
      }
      case "clap":
        // 啪！ The paw comes up to meet yours.
        return {
          length: 1.5,
          climax: 0.05,
          act: (t) => hold(t, 0, 1.15, 0.05, 0.3),
          grow: (t) => 0.2 * hump(t, 0, 0.32),
          beats: [
            [0, playClap],
            [0.02, say(0)],
            [0.02, burst("spark", 7)],
          ],
        };
      case "sleep":
        // Eyes close, the lamp dims, and it stays that way. The change is quick: a slow crossfade
        // between two poses shows both at once, like a double exposure.
        return {
          length: 2.4,
          climax: 0.6,
          stays: true,
          act: (t) => smoothstep(clamp01(t / 0.45)),
          beats: [
            [0, playHum],
            [0.4, say(0)],
            [0.8, burst("z", 1)],
          ],
        };
    }
  }

  protected update(dt: number) {
    const r = this.reaction;
    if (r) {
      const from = this.t;
      this.t += dt;
      // Each moment of the timeline falls in exactly one [from, t) step, so every beat fires once.
      for (const [at, beat] of r.beats) if (at >= from && at < this.t) beat();
      if (r.climax >= from && r.climax < this.t) this.finish();
      if (this.t >= r.length) {
        this.reaction = null;
        if (r.stays) this.stayed = true;
      }
      this.dirty = true;
    }

    if (this.stayed) {
      this.snore += dt;
      if (this.snore >= SNORE_SECONDS) {
        this.snore = 0;
        this.fx.spawn("z", this.scene.burst, 1);
      }
    }
    if (this.nudge > 0) {
      this.nudge = Math.max(0, this.nudge - dt);
      this.dirty = true;
    }
    if (this.fx.busy) {
      this.fx.step(dt, this.w / this.h);
      this.dirty = true;
    }
    if (this.hinting) this.dirty = true;
  }

  protected draw() {
    const { ctx, w, h } = this;
    const r = this.reaction;

    // The picture: the first painting, with as much of the action one as the moment calls for.
    const act = this.stayed ? 1 : r ? r.act(this.t) : 0;
    const f = ctx2d(this.frame);
    f.globalAlpha = 1;
    f.drawImage(this.image, 0, 0, w, h);
    if (act > 0) {
      f.globalAlpha = act;
      f.drawImage(this.action, 0, 0, w, h);
      f.globalAlpha = 1;
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.drawImage(this.frame, 0, 0);
    // A jolt: the picture drawn again, shifted (the unshifted one fills the edges).
    const [sx, sy] = r?.shake?.(this.t) ?? [0, 0];
    if (sx || sy) ctx.drawImage(this.frame, sx * w, sy * w);
    const grow = r?.grow?.(this.t) ?? 0;
    if (grow > 0) for (const o of this.scene.part) this.drawGrown(o, grow);

    // Where to tap: a ring around the part, pulsing twice after a tap nearby, breathing when nobody taps.
    const pulse = this.nudge > 0 ? Math.abs(Math.sin(this.nudge * Math.PI * 2)) : this.hinting ? 0.35 + 0.35 * Math.sin(this.clock * 3) : 0;
    if (pulse > 0) this.ringParts(pulse);

    this.fx.draw(ctx, w, h);
  }

  /** A warm ring around each part, with a faint light inside: here! */
  private ringParts(strength: number) {
    const { ctx, w, h } = this;
    for (const o of this.scene.part) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      fillOval(ctx, o, w, h, "255, 220, 150", 0.15 * strength);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = `rgba(255, 214, 120, ${0.9 * strength})`;
      ctx.shadowColor = `rgba(255, 200, 90, ${strength})`;
      ctx.shadowBlur = 0.012 * w;
      ctx.lineWidth = 0.006 * w;
      ctx.beginPath();
      ctx.ellipse(o.at[0] * w, o.at[1] * h, o.size[0] * w * 1.1, o.size[1] * h * 1.1, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  /** The part (a twitching nose, a paw coming to meet you) drawn bigger around its centre. */
  private drawGrown(o: Oval, grow: number) {
    const { ctx, w, h } = this;
    const s = ctx2d(this.scratch);
    s.globalCompositeOperation = "source-over";
    s.clearRect(0, 0, w, h);
    s.drawImage(this.frame, 0, 0);
    s.globalCompositeOperation = "destination-in";
    fillOval(s, { at: o.at, size: [o.size[0] * 1.3, o.size[1] * 1.3] }, w, h, "0, 0, 0", 1);
    s.globalCompositeOperation = "source-over";
    const [cx, cy] = this.px(o.at);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1 + grow, 1 + grow);
    ctx.translate(-cx, -cy);
    ctx.drawImage(this.scratch, 0, 0);
    ctx.restore();
  }
}
