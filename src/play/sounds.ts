/**
 * Sound effects synthesised with Web Audio instead of recorded files: nothing to license or
 * download. Kept soft, since this is a bedtime book.
 *
 * Browsers only allow sound after the user taps, so call unlockAudio() from a tap handler first.
 */

let audio: AudioContext | null = null;
let out: GainNode | null = null;

export function unlockAudio() {
  if (!audio) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    audio = new Ctor();
    out = audio.createGain();
    out.gain.value = 0.8;
    out.connect(audio.destination);
  }
  if (audio.state === "suspended") void audio.resume();
}

function ready() {
  return audio && out ? { a: audio, out } : null;
}

function noise(a: AudioContext, seconds: number) {
  const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * seconds), a.sampleRate);
  const d = buffer.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buffer;
  return src;
}

/** The flashlight switch, 啪: a sharp tick with a little thump under it. */
export function playClick(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;

  const n = noise(a, 0.05);
  const hp = a.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 1800;
  const ng = a.createGain();
  ng.gain.setValueAtTime(0.6, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
  n.connect(hp).connect(ng).connect(out);
  n.start(t);
  n.stop(t + 0.05);

  const o = a.createOscillator();
  o.frequency.setValueAtTime(180, t);
  o.frequency.exponentialRampToValueAtTime(60, t + 0.06);
  const og = a.createGain();
  og.gain.setValueAtTime(0.35, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
  o.connect(og).connect(out);
  o.start(t);
  o.stop(t + 0.09);
}

/** Clothes on the coat rack: three soft swishes of filtered noise. */
export function playRustle(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t0 = a.currentTime + delay;

  const n = noise(a, 0.9);
  const bp = a.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2500;
  bp.Q.value = 0.7;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  for (let i = 0; i < 3; i++) {
    const t = t0 + i * 0.22;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  }
  n.connect(bp).connect(g).connect(out);
  n.start(t0);
  n.stop(t0 + 0.9);
}

/** A low thump with a quick noise edge, the building block of knocks and door closing. */
function thump(a: AudioContext, out: AudioNode, t: number, freq: number, level: number) {
  const o = a.createOscillator();
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * 0.7, t + 0.18);
  const og = a.createGain();
  og.gain.setValueAtTime(level, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  o.connect(og).connect(out);
  o.start(t);
  o.stop(t + 0.24);

  const n = noise(a, 0.06);
  const lp = a.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 700;
  const ng = a.createGain();
  ng.gain.setValueAtTime(level * 0.6, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  n.connect(lp).connect(ng).connect(out);
  n.start(t);
  n.stop(t + 0.06);
}

/** 咚、咚、咚 on the door. */
export function playKnock(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const t = ok.a.currentTime + delay;
  for (let i = 0; i < 3; i++) thump(ok.a, ok.out, t + i * 0.34, 95, 0.55);
}

/** The door closing: a soft thump, then the latch clicking. */
export function playDoor(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;
  thump(a, out, t, 75, 0.4);
  const n = noise(a, 0.03);
  const hp = a.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 2500;
  const g = a.createGain();
  g.gain.setValueAtTime(0.25, t + 0.18);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.21);
  n.connect(hp).connect(g).connect(out);
  n.start(t + 0.18);
  n.stop(t + 0.22);
}

/** 喵——: a sawtooth sliding up and down through a vowel-like filter, with a little vibrato. */
export function playMeow(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(520, t);
  o.frequency.exponentialRampToValueAtTime(880, t + 0.14);
  o.frequency.exponentialRampToValueAtTime(700, t + 0.45);
  o.frequency.exponentialRampToValueAtTime(500, t + 0.75);
  const lfo = a.createOscillator();
  lfo.frequency.value = 6;
  const depth = a.createGain();
  depth.gain.value = 12;
  lfo.connect(depth).connect(o.frequency);
  const f = a.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = 2;
  f.frequency.setValueAtTime(900, t);
  f.frequency.linearRampToValueAtTime(1600, t + 0.15);
  f.frequency.linearRampToValueAtTime(1000, t + 0.75);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.3, t + 0.06);
  g.gain.linearRampToValueAtTime(0.2, t + 0.45);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
  o.connect(f).connect(g).connect(out);
  o.start(t);
  lfo.start(t);
  o.stop(t + 0.82);
  lfo.stop(t + 0.82);
}

/** A warm low hum for the bear's hug. */
export function playHum(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;
  [196, 293.66].forEach((freq) => {
    const o = a.createOscillator();
    o.type = "triangle";
    o.frequency.value = freq;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 1.35);
  });
}

/** A soft rising pop when a rabbit hops into the light. */
export function playPop(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  o.frequency.setValueAtTime(300, t);
  o.frequency.exponentialRampToValueAtTime(900, t + 0.12);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.2, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.22);
}

/** Wings: a sweep of filtered noise. */
export function playWhoosh(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;
  const n = noise(a, 0.6);
  const bp = a.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(400, t);
  bp.frequency.exponentialRampToValueAtTime(2000, t + 0.5);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.3, t + 0.2);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
  n.connect(bp).connect(g).connect(out);
  n.start(t);
  n.stop(t + 0.6);
}

/** Three soft falling notes to close the book. */
export function playGoodnight(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t0 = a.currentTime + delay;
  [783.99, 659.25, 523.25].forEach((freq, i) => {
    const t = t0 + i * 0.4;
    const o = a.createOscillator();
    o.frequency.value = freq;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 1.15);
  });
}

/** The "啪！" moment of a reveal scene, with the sound of what the shadow turned out to be. */
export function playReveal(kind: "coat" | "bear" | "cat" | "mom") {
  playClick();
  if (kind === "coat") {
    playRustle(0.08);
    playChime(0.35);
  } else if (kind === "bear") {
    playHum(0.1);
    playChime(0.4);
  } else if (kind === "cat") {
    playMeow(0.15);
  } else {
    playChime(0.2);
  }
}

/** A two-note sparkle for "it's really a friend". */
export function playChime(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t0 = a.currentTime + delay;
  [1318.51, 1975.53].forEach((freq, i) => {
    const t = t0 + i * 0.12;
    const o = a.createOscillator();
    o.type = "sine";
    o.frequency.value = freq;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 1.25);
  });
}

// ——————————————————— 《阿嚏！》: small sounds under the grown-up's voice ———————————————————
// The sound words themselves (阿嚏、咯咯咯) are for the grown-up to say, so these stay short and soft.

/** Filtered noise swelling in and out: a breath, a sniff, a sneeze. */
function breath(a: AudioContext, out: AudioNode, t: number, seconds: number, from: number, to: number, level: number, q: number) {
  const n = noise(a, seconds);
  const bp = a.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = q;
  bp.frequency.setValueAtTime(from, t);
  bp.frequency.exponentialRampToValueAtTime(to, t + seconds);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(level, t + seconds * 0.2);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  n.connect(bp).connect(g).connect(out);
  n.start(t);
  n.stop(t + seconds);
}

/** A sniff before the sneeze: a short breath drawn in. */
export function playSniff(delay = 0) {
  const ok = ready();
  if (!ok) return;
  breath(ok.a, ok.out, ok.a.currentTime + delay, 0.14, 1200, 2800, 0.14, 1.5);
}

/** The sneeze, kept soft: a burst of breath falling in pitch. */
export function playSneeze(delay = 0) {
  const ok = ready();
  if (!ok) return;
  breath(ok.a, ok.out, ok.a.currentTime + delay, 0.45, 2600, 600, 0.35, 0.8);
}

/** Ears springing up: a tone that jumps up, then wobbles. */
export function playBoing(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  o.frequency.setValueAtTime(220, t);
  o.frequency.exponentialRampToValueAtTime(660, t + 0.1);
  const lfo = a.createOscillator();
  lfo.frequency.value = 14;
  const depth = a.createGain();
  depth.gain.setValueAtTime(60, t + 0.1);
  depth.gain.exponentialRampToValueAtTime(1, t + 0.45);
  lfo.connect(depth).connect(o.frequency);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.2, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  o.connect(g).connect(out);
  o.start(t);
  lfo.start(t);
  o.stop(t + 0.52);
  lfo.stop(t + 0.52);
}

/** Tickles: three quick rising chirps. */
export function playTickle(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t0 = a.currentTime + delay;
  for (let i = 0; i < 3; i++) {
    const t = t0 + i * 0.1;
    const o = a.createOscillator();
    o.frequency.setValueAtTime(900 + i * 120, t);
    o.frequency.exponentialRampToValueAtTime(1400 + i * 150, t + 0.06);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.09);
  }
}

/** A yawn: a soft tone gliding down. */
export function playYawn(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  o.type = "triangle";
  o.frequency.setValueAtTime(520, t);
  o.frequency.exponentialRampToValueAtTime(230, t + 0.9);
  const lp = a.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1200;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.14, t + 0.15);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1);
  o.connect(lp).connect(g).connect(out);
  o.start(t);
  o.stop(t + 1.02);
}

/** The elephant's foot landing. */
export function playStomp(delay = 0) {
  const ok = ready();
  if (!ok) return;
  thump(ok.a, ok.out, ok.a.currentTime + delay, 62, 0.7);
}

/** A high five: a short bright slap. */
export function playClap(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;
  for (const [at, level] of [
    [0, 0.5],
    [0.012, 0.25],
  ]) {
    const n = noise(a, 0.08);
    const hp = a.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1000;
    const g = a.createGain();
    g.gain.setValueAtTime(level, t + at);
    g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.07);
    n.connect(hp).connect(g).connect(out);
    n.start(t + at);
    n.stop(t + at + 0.08);
  }
}

// ——————————————————— 《雾蒙蒙的窗户》 ———————————————————

/** Rain behind the glass: soft looping noise, very low. Returns a function that fades it out. */
export function startRain(level = 0.05) {
  const ok = ready();
  if (!ok) return () => {};
  const { a, out } = ok;
  const t = a.currentTime;
  const n = noise(a, 2);
  n.loop = true;
  const lp = a.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2400;
  const hp = a.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 500;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(level, t + 1.2);
  n.connect(hp).connect(lp).connect(g).connect(out);
  n.start(t);
  return () => {
    const s = a.currentTime;
    g.gain.cancelScheduledValues(s);
    g.gain.setValueAtTime(g.gain.value, s);
    g.gain.linearRampToValueAtTime(0.0001, s + 0.5);
    n.stop(s + 0.55);
  };
}

/** A finger squeaking on wet glass: a short, high, wavering tone. */
export function playSqueak(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  o.type = "triangle";
  const base = 1500 + Math.random() * 500;
  o.frequency.setValueAtTime(base, t);
  o.frequency.linearRampToValueAtTime(base * (Math.random() < 0.5 ? 1.12 : 0.9), t + 0.12);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.035, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.15);
}

/** 啪嗒: a splash of water, a burst of noise falling away, and a few drips after. */
export function playSplash(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;
  const n = noise(a, 0.5);
  const lp = a.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(4000, t);
  lp.frequency.exponentialRampToValueAtTime(500, t + 0.4);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.32, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
  n.connect(lp).connect(g).connect(out);
  n.start(t);
  n.stop(t + 0.5);
  for (let i = 0; i < 3; i++) playDrip(delay + 0.25 + i * 0.13 + Math.random() * 0.05);
}

/** One drop: a tiny rising blip. */
export function playDrip(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const f = 900 + Math.random() * 700;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * 1.8, t + 0.05);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.08, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.08);
}

/** A little bird: two quick chirps. */
export function playChirp(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t0 = a.currentTime + delay;
  for (let i = 0; i < 2; i++) {
    const t = t0 + i * 0.16;
    const o = a.createOscillator();
    o.frequency.setValueAtTime(2600, t);
    o.frequency.exponentialRampToValueAtTime(3600, t + 0.04);
    o.frequency.exponentialRampToValueAtTime(2200, t + 0.09);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.07, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.11);
  }
}

/** 叽: one single chirp, so that one tap is one count. Each of the five birds has its own pitch, the smallest the highest. */
export function playTweet(bird = 0, soft = false) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime;
  const k = [1, 1.12, 0.92, 1.05, 1.36][bird] ?? 1;
  const o = a.createOscillator();
  o.frequency.setValueAtTime(2300 * k, t);
  o.frequency.exponentialRampToValueAtTime(3400 * k, t + 0.05);
  o.frequency.exponentialRampToValueAtTime(2500 * k, t + 0.15);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(soft ? 0.03 : 0.08, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.18);
}

/** The rainbow: a rising run of soft bell notes. */
export function playSparkle(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t0 = a.currentTime + delay;
  [1046.5, 1318.51, 1567.98, 2093].forEach((freq, i) => {
    const t = t0 + i * 0.09;
    const o = a.createOscillator();
    o.frequency.value = freq;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.1, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.95);
  });
}

// ——————————————————— 《谁饿啦？》 ———————————————————

/** 啊呜: a quick chomp, two soft low thuds. */
export function playMunch(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const t = ok.a.currentTime + delay;
  thump(ok.a, ok.out, t, 150, 0.3);
  thump(ok.a, ok.out, t + 0.16, 130, 0.22);
}

/** The tummy rumbling: a low wobbly growl. */
export function playRumble(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(70, t);
  o.frequency.linearRampToValueAtTime(55, t + 0.6);
  const lfo = a.createOscillator();
  lfo.frequency.value = 9;
  const depth = a.createGain();
  depth.gain.value = 18;
  lfo.connect(depth).connect(o.frequency);
  const lp = a.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 260;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.25, t + 0.1);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
  o.connect(lp).connect(g).connect(out);
  o.start(t);
  lfo.start(t);
  o.stop(t + 0.72);
  lfo.stop(t + 0.72);
}

/** 嗝！ A short, low, rough burp: a buzzy note that drops, through a vowel-like filter. */
export function playBurp(delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(85, t + 0.32);
  const lfo = a.createOscillator();
  lfo.frequency.value = 32;
  const depth = a.createGain();
  depth.gain.value = 25;
  lfo.connect(depth).connect(o.frequency);
  const bp = a.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 520;
  bp.Q.value = 2;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.5, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  o.connect(bp).connect(g).connect(out);
  o.start(t);
  lfo.start(t);
  o.stop(t + 0.4);
  lfo.stop(t + 0.4);
}

// ——————————————————— the moving paper-cut books (MovingPicture) ———————————————————
// Animal voices for a tap: short and soft, a buzzy tone through one or two vowel-like filters.

type Voice = {
  /** [seconds, pitch in Hz] points the voice glides through. */
  pitch: [number, number][];
  /** Centre of the vowel filter, same form. */
  vowel: [number, number][];
  /** How fast and how much the voice shakes (a bleat, a croak). */
  shake?: [number, number];
  level?: number;
  q?: number;
  wave?: OscillatorType;
};

function voice({ pitch, vowel, shake, level = 0.3, q = 2, wave = "sawtooth" }: Voice, delay = 0) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const t = a.currentTime + delay;
  const end = pitch[pitch.length - 1][0];
  const o = a.createOscillator();
  o.type = wave;
  const f = a.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = q;
  for (const [param, points] of [
    [o.frequency, pitch],
    [f.frequency, vowel],
  ] as const) {
    param.setValueAtTime(points[0][1], t);
    for (const [at, hz] of points.slice(1)) param.exponentialRampToValueAtTime(hz, t + at);
  }
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(level, t + Math.min(0.05, end * 0.2));
  g.gain.setValueAtTime(level, t + end * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t + end);
  let last: AudioNode = o.connect(f);
  if (shake) {
    // The shake is in the loudness, as in a real bleat or croak.
    const [rate, depth] = shake;
    const trem = a.createGain();
    trem.gain.value = 1 - depth / 2;
    const lfo = a.createOscillator();
    lfo.frequency.value = rate;
    const d = a.createGain();
    d.gain.value = depth / 2;
    lfo.connect(d).connect(trem.gain);
    lfo.start(t);
    lfo.stop(t + end + 0.02);
    last = last.connect(trem);
  }
  last.connect(g).connect(out);
  o.start(t);
  o.stop(t + end + 0.02);
}

/** 呱！ */
export function playCroak(soft = false) {
  voice({ pitch: [[0, 210], [0.09, 260], [0.3, 180]], vowel: [[0, 700], [0.1, 1300], [0.3, 800]], shake: [38, 0.8], level: soft ? 0.16 : 0.34 });
}

/** 汪！汪！ */
export function playWoof() {
  for (const d of [0, 0.46]) voice({ pitch: [[0, 210], [0.05, 330], [0.2, 170]], vowel: [[0, 600], [0.06, 1100], [0.2, 520]], level: 0.42, q: 1.2 }, d);
}

/** 咩—— */
export function playBaa() {
  voice({ pitch: [[0, 330], [0.12, 390], [1.05, 340]], vowel: [[0, 900], [0.15, 1700], [1.05, 1400]], shake: [8, 0.75], level: 0.3, q: 1.5 });
}

/** 哞—— */
export function playMoo() {
  voice({ pitch: [[0, 118], [0.35, 158], [0.9, 150], [1.35, 112]], vowel: [[0, 260], [0.4, 640], [1.35, 300]], level: 0.5, q: 1.1 });
}

/** 嘎！嘎！嘎！ */
export function playQuack(soft = false) {
  for (const d of soft ? [0] : [0, 0.42, 0.84]) voice({ pitch: [[0, 340], [0.05, 390], [0.22, 270]], vowel: [[0, 1500], [0.08, 1900], [0.22, 1200]], shake: [55, 0.5], level: soft ? 0.1 : 0.24, q: 2.4, wave: "square" }, d);
}

/** 咯咯咯 */
export function playCluck(soft = false) {
  for (const d of [0, 0.34, 0.68]) voice({ pitch: [[0, 420], [0.06, 620], [0.18, 380]], vowel: [[0, 900], [0.07, 1500], [0.18, 800]], level: soft ? 0.13 : 0.26, q: 2 }, d);
}

/** 刷刷刷: the bristles going to and fro. slow: a big brush on big teeth. */
export function playBrush(slow = false) {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  const step = slow ? 0.34 : 0.15;
  for (let i = 0; i < (slow ? 5 : 8); i++) {
    const [from, to] = i % 2 ? [2600, 3900] : [3700, 2300];
    breath(a, out, a.currentTime + i * step, step * 0.85, slow ? from * 0.6 : from, slow ? to * 0.6 : to, 0.16, 1.4);
  }
}

/** 啊——: a mouth wide open. low: a big animal's. */
export function playAhh(low = false) {
  const p = low ? 150 : 360;
  voice({ pitch: [[0, p * 0.92], [0.15, p * 1.06], [0.9, p]], vowel: [[0, low ? 500 : 800], [0.18, low ? 780 : 1250], [0.9, low ? 700 : 1150]], level: low ? 0.42 : 0.26, q: 1.6, wave: low ? "sawtooth" : "triangle" });
}

/** 咕噜咕噜: water going round in full cheeks. */
export function playGurgle(low = false) {
  for (let i = 0; i < 9; i++) {
    const p = (low ? 170 : 300) * (1 + 0.35 * Math.random());
    voice({ pitch: [[0, p], [0.07, p * 1.7]], vowel: [[0, 500], [0.07, 900]], level: 0.3, q: 1.2, wave: "sine" }, i * 0.105 + Math.random() * 0.03);
  }
}

/** 噗！ and the water comes down. */
export function playSpit() {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  breath(a, out, a.currentTime, 0.34, 2600, 700, 0.42, 0.7);
  playSplash(0.32);
}

/** 嗯——: a hum with the mouth shut. long: somebody trying hard; otherwise a short “nn-nn” for not yet. */
export function playMm(low = false, long = false, delay = 0) {
  const p = low ? 140 : 300;
  if (long) voice({ pitch: [[0, p], [0.5, p * 1.18], [1.25, p * 1.3], [1.4, p * 0.95]], vowel: [[0, 260], [1.4, 380]], shake: [17, 0.35], level: 0.42, q: 1.3 }, delay);
  else for (const [d, k] of [[0, 1.1], [0.34, 0.9]]) voice({ pitch: [[0, p * k], [0.24, p * k * 0.92]], vowel: [[0, 320], [0.24, 280]], level: 0.36, q: 1.3 }, delay + d);
}

/** 扑通！ something drops into water. */
export function playPlop() {
  voice({ pitch: [[0, 420], [0.06, 130], [0.16, 260]], vowel: [[0, 700], [0.16, 400]], level: 0.55, q: 0.9, wave: "sine" });
  playSplash(0.09);
}

/** 哗啦啦: the water rushes down, then gurgles away. */
export function playFlush() {
  const ok = ready();
  if (!ok) return;
  const { a, out } = ok;
  breath(a, out, a.currentTime, 1.5, 900, 2100, 0.34, 0.6);
  breath(a, out, a.currentTime + 0.9, 1.3, 1800, 420, 0.26, 0.8);
  for (let i = 0; i < 5; i++) voice({ pitch: [[0, 150 + 26 * i], [0.08, 260 + 30 * i]], vowel: [[0, 420], [0.08, 700]], level: 0.22, q: 1.2, wave: "sine" }, 1.8 + i * 0.12);
}

/** 嘘—— */
export function playShh() {
  const ok = ready();
  if (!ok) return;
  breath(ok.a, ok.out, ok.a.currentTime, 1.5, 3600, 2900, 0.12, 0.9);
}

/** Asleep: one slow breath in, one longer breath out. */
export function playSnore(low = false) {
  const ok = ready();
  if (!ok) return;
  const k = low ? 0.6 : 1;
  breath(ok.a, ok.out, ok.a.currentTime, 1, 420 * k, 760 * k, 0.16, 1.4);
  breath(ok.a, ok.out, ok.a.currentTime + 1.25, 1.5, 700 * k, 300 * k, 0.2, 1.2);
}

/** 咕——咕—— */
export function playHoot() {
  for (const d of [0, 1.2]) voice({ pitch: [[0, 300], [0.15, 345], [0.75, 310]], vowel: [[0, 330], [0.75, 330]], shake: [7, 0.3], level: 0.34, q: 1, wave: "sine" }, d);
}
