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
