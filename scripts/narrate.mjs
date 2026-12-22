// Read a chapter of a chapter book aloud: content/<book>/NN.md -> public/library/<book>/audio/NN.mp3
//
//   npm run narrate -- share-a-winter 1            read chapter 1
//   npm run narrate -- share-a-winter 1 --redo 3   read piece 3 again from the start
//   npm run narrate -- share-a-winter 1 --again 照这么走   read again the paragraphs that begin like this (several: last on the line)
//   npm run narrate -- share-a-winter 1 --plan     print the pieces and what is sent, call nothing
//
// How it works: the chapter is cut into pieces of a few hundred characters, each read in one take so
// the voice stays the same. Every take is cut at its paragraph pauses. Two other models write down what
// they hear in each paragraph without seeing the text; a paragraph that is not what is written is read
// again together with its neighbours, up to four times, and patched in. The pauses are then set to
// the lengths wanted here. Paragraphs that never came out clean are printed: listen to those.
//
// Directions, all optional, are in content/<book>/narration/NN.json: a list of
//   { "at": "how the paragraph begins", "tag": "very slowly", "before": 2, "after": 3, "say": { "落下": "辣下" } }
// "tag" is how to say it, in English; "before" and "after" are pauses in seconds; "say" respells words
// the voice gets wrong. Do not write directions as sentences: this model reads them aloud. Bracketed
// tags stay silent, as long as they only say how ("cheerful, croaky voice"); "cheerful frog" was read out.
//
// Takes stay in .drafts/narration/ (not committed) and are reused until their text or tags change.
// Login: the gcloud one that 代码绘本样张/角色设定/生成.mjs uses. The MP3 is made by Windows' own encoder.
import { execFileSync, execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Agent, ProxyAgent, fetch } from "undici";

const MODEL = "gemini-3.8-flash-tts";
const LISTENERS = ["gemini-3.8-flash", "gemini-3.5-flash"];
const VOICE = "Achernar";
const STYLE = "softly, slowly, bedtime story";
const RATE = 24000;
const PIECE = 420; // characters a take should not go far beyond
const PAUSE = { paragraph: 0.95, reply: 0.65, sound: 1.5, scene: 3, title: 2.2, end: 2 };

const args = process.argv.slice(2);
const redoAt = args.indexOf("--redo");
const redo = redoAt < 0 ? [] : args.splice(redoAt, 2)[1].split(",").map(Number);
const againAt = args.indexOf("--again");
const again = againAt < 0 ? [] : args.splice(againAt).slice(1);
const planOnly = args.includes("--plan");
const [book, chapterArg] = args;
if (!book || !Number(chapterArg)) throw new Error("用法：npm run narrate -- <书的 id> <第几章>");
const nn = String(chapterArg).padStart(2, "0");
const drafts = path.join(".drafts", "narration", book, nn);
const output = path.join("public", "library", book, "audio", `${nn}.mp3`);

// ---------- text ----------

const CN = "零一二三四五六七八九十";
const chapterName = (n) => (n <= 10 ? `第${CN[n]}章` : `第十${CN[n - 10]}章`);
const han = (s) => s.match(/[\u4e00-\u9fff]/g) ?? [];
/** A paragraph that is only a noise ("咔嗒。"). Nobody writes those down the same way, so they are not checked. */
const isSound = (s) => /^[咔嗒咚哐呼吸呜嗡噗滴答啪轰隆噼里啦扑通笃嚓哗呱哇啊哦嗯]+$/.test(han(s).join(""));

/** The paragraphs to read, each with its tag and the pause after it. */
function script() {
  const file = path.join("content", book, "narration", `${nn}.json`);
  const directions = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
  const lines = [];
  let scene = 0;
  for (const part of readFileSync(path.join("content", book, `${nn}.md`), "utf8").replace(/\r\n/g, "\n").split(/\n{2,}/).map((s) => s.trim()).filter(Boolean)) {
    if (part.startsWith("# ")) lines.push({ text: `${chapterName(Number(chapterArg))}，${part.slice(2).trim()}。`, scene, after: PAUSE.title });
    else if (part.startsWith("节气：") || part.startsWith("![")) continue;
    else if (part === "***") {
      lines.at(-1).after = PAUSE.scene;
      scene++;
    } else lines.push({ text: part.replaceAll("**", ""), scene });
  }
  lines.forEach((l, i) => (l.after ??= !lines[i + 1] ? PAUSE.end : isSound(l.text) && !l.text.startsWith("“") ? PAUSE.sound : l.text.endsWith("”") && lines[i + 1].text.startsWith("“") ? PAUSE.reply : PAUSE.paragraph));
  let from = 0;
  for (const d of directions) {
    const i = lines.findIndex((l, k) => k >= from && l.text.startsWith(d.at));
    if (i < 0) throw new Error(`朗读说明里的“${d.at}”在正文里找不到（或者顺序不对）`);
    from = i + 1;
    if (d.tag) lines[i].tag = d.tag;
    if (d.before && i) lines[i - 1].after = d.before;
    if (d.after) lines[i].after = d.after;
    lines[i].spoken = Object.entries(d.say ?? {}).reduce((s, [a, b]) => {
      if (!s.includes(a)) throw new Error(`“${d.at}”这一段里没有“${a}”`);
      return s.replaceAll(a, b);
    }, lines[i].text);
  }
  return lines;
}

/** Split every scene into even pieces, starting a new one at a paragraph of narration where possible. */
function pieces(lines) {
  const out = [];
  for (let s = 0; s <= lines.at(-1).scene; s++) {
    let rest = lines.filter((l) => l.scene === s);
    const size = (ls) => ls.reduce((n, l) => n + han(l.text).length, 0);
    for (let left = Math.max(1, Math.round(size(rest) / PIECE)); left > 1; left--) {
      const want = size(rest) / left;
      let best = [Infinity, 1];
      for (let i = 1; i < rest.length; i++) best = [[Math.abs(size(rest.slice(0, i)) - want) + (rest[i].text.startsWith("“") ? 60 : 0), i], best].sort((a, b) => a[0] - b[0])[0];
      out.push(rest.slice(0, best[1]));
      rest = rest.slice(best[1]);
    }
    out.push(rest);
  }
  return out;
}

const prompt = (piece) =>
  piece
    .map((l, i) => {
      const tag = i === 0 ? `${STYLE}${l.tag ? `, ${l.tag}` : ""}` : (l.tag ?? (piece[i - 1].tag ? "softly" : null));
      return `${tag ? `[${tag}] ` : ""}${l.spoken ?? l.text}`;
    })
    .join("\n[long pause]\n");

// ---------- Vertex ----------

if (existsSync(".env.local"))
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
const proxy = process.env.GEMINI_PROXY || process.env.HTTPS_PROXY || process.env.https_proxy || process.env.ALL_PROXY;
const timeouts = { headersTimeout: 170_000, bodyTimeout: 170_000 };
const dispatcher = proxy ? new ProxyAgent({ uri: proxy, ...timeouts }) : new Agent(timeouts);
const gcloud = process.env.CLOUDSDK_CONFIG || (process.env.APPDATA ? path.join(process.env.APPDATA, "gcloud") : path.join(process.env.HOME ?? "", ".config", "gcloud"));
const readIf = (f) => (existsSync(f) ? readFileSync(f, "utf8") : null);
const adc = JSON.parse(readIf(path.join(gcloud, "application_default_credentials.json")) ?? "null");
const project = process.env.GOOGLE_CLOUD_PROJECT || adc?.quota_project_id || readIf(path.join(gcloud, "configurations", "config_default"))?.match(/^\s*project\s*=\s*(\S+)/m)?.[1];

let token;
const bearer = () => (token ??= login());
async function login() {
  if (!adc) return execSync("gcloud auth print-access-token", { encoding: "utf8", env: { ...process.env, HTTPS_PROXY: proxy ?? "", HTTP_PROXY: proxy ?? "" } }).trim();
  const { client_id, client_secret, refresh_token } = adc;
  const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST", dispatcher, body: new URLSearchParams({ grant_type: "refresh_token", client_id, client_secret, refresh_token }) });
  if (!res.ok) throw new Error(`登录失败（${res.status}），请重新运行 gcloud auth application-default login`);
  return (await res.json()).access_token;
}

/** Lets only so many run at once: the voice model answers 429 for minutes when it is asked for more. */
function queue(size) {
  let free = size;
  const waiting = [];
  return async (run) => {
    if (free) free--;
    else await new Promise((r) => waiting.push(r));
    try {
      return await run();
    } finally {
      if (waiting.length) waiting.shift()();
      else free++;
    }
  };
}
let limited = 0;
const queues = { [MODEL]: queue(3) };
const call = (model, body) => (queues[model] ??= queue(6))(() => request(model, body));

/** A listener can think about one short "你好。" for ever. */
const BRIEF = { temperature: 0, maxOutputTokens: 3000, thinkingConfig: { thinkingLevel: "low" } };

async function request(model, body) {
  for (let attempt = 1; ; attempt++) {
    let status, text;
    try {
      const res = await fetch(`https://aiplatform.googleapis.com/v1beta1/projects/${project}/locations/global/publishers/google/models/${model}:generateContent`, {
        method: "POST",
        dispatcher,
        headers: { Authorization: `Bearer ${await bearer()}`, "x-goog-user-project": project, "Content-Type": "application/json" },
        body: JSON.stringify(body),
        // Now and then a request is never answered; asking again is quicker than waiting.
        signal: AbortSignal.timeout(model === MODEL ? (body.contents[0].parts[0].text.length < 250 ? 60_000 : 150_000) : 40_000),
      });
      [status, text] = [res.status, await res.text()];
    } catch (e) {
      if (e.message.startsWith("登录失败")) throw e;
      [status, text] = [599, String(e.cause?.code ?? e.message)];
      if (model !== MODEL) body = { ...body, generationConfig: BRIEF };
    }
    if (status === 200) return JSON.parse(text).candidates?.[0]?.content?.parts ?? [];
    if (status === 429 && model === MODEL) limited++;
    if ((status !== 429 && status < 500) || attempt === 12) throw new Error(`${model} ${status} ${text.replace(/\s+/g, " ").slice(0, 300)}`);
    await new Promise((r) => setTimeout(r, Math.min(30, 6 * attempt) * 1000));
  }
}

async function take(text) {
  const parts = await call(MODEL, {
    contents: [{ role: "user", parts: [{ text }] }],
    generationConfig: { temperature: 1, responseModalities: ["AUDIO"], speechConfig: { languageCode: "cmn-CN", voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } } },
  });
  const data = parts.find((p) => p.inlineData)?.inlineData.data;
  if (!data) throw new Error("模型没有返回声音");
  return Buffer.from(data, "base64");
}

// ---------- sound ----------

function fromWav(buf) {
  for (let o = 12; o + 8 <= buf.length; ) {
    const size = buf.readUInt32LE(o + 4);
    if (buf.toString("latin1", o, o + 4) === "data") {
      if (buf.readUInt32LE(24) !== RATE) throw new Error(`采样率变成了 ${buf.readUInt32LE(24)}`);
      const n = Math.min(size, buf.length - o - 8) >> 1;
      return Float32Array.from({ length: n }, (_, i) => buf.readInt16LE(o + 8 + i * 2) / 32768);
    }
    o += 8 + size + (size % 2);
  }
  throw new Error("返回的不是 WAV");
}

function toWav(x) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write("RIFF", 0);
  b.writeUInt32LE(36 + x.length * 2, 4);
  b.write("WAVEfmt ", 8);
  [16, 0x10001, RATE, RATE * 2, 0x100002].forEach((v, i) => b.writeUInt32LE(v, 16 + i * 4));
  b.write("data", 36);
  b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  return b;
}

const rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / Math.max(1, x.length));

/** Pauses of at least a quarter second, as [from, to] in seconds: `below` dB under the loud parts. */
function pauses(x, below = 32) {
  const step = RATE * 0.02;
  const db = Array.from({ length: Math.floor(x.length / step) }, (_, i) => 20 * Math.log10(rms(x.subarray(i * step, (i + 1) * step)) + 1e-6));
  const quiet = [...db].sort((a, b) => a - b)[Math.floor(db.length * 0.8)] - below;
  const out = [];
  for (let i = 0; i < db.length; i++) {
    if (db[i] >= quiet) continue;
    const from = i;
    while (i < db.length && db[i] < quiet) i++;
    if ((i - from) * 0.02 >= 0.25) out.push([from * 0.02, i * 0.02]);
  }
  return out;
}

/** Which pauses are the paragraph breaks: the choice where every paragraph lasts about as long as its text should. */
function cut(x, piece) {
  let gaps = pauses(x);
  const start = gaps[0]?.[0] < 0.1 ? gaps[0][1] : 0;
  const end = gaps.at(-1)?.[1] > x.length / RATE - 0.1 ? gaps.at(-1)[0] : x.length / RATE;
  gaps = gaps.filter(([a, b]) => a > start && b < end);
  const talk = (a, b) => b - a - gaps.reduce((s, [p, q]) => s + (q > a && p < b ? Math.min(b, q) - Math.max(a, p) : 0), 0);
  const size = piece.map((l) => han(l.text).length + (l.text.includes("——") ? 3 : 0));
  const rate = talk(start, end) / size.reduce((a, b) => a + b);
  const cost = (a, b, i) => ((talk(a, b) - size[i] * rate) / (Math.sqrt(size[i] * rate) + 0.3)) ** 2;
  // best[k]: cheapest way to end paragraph i at gap k
  let best = gaps.map(([p, q]) => ({ v: cost(start, p, 0) - 0.5 * (q - p), at: [] })).map((b, k) => ({ ...b, at: [k] }));
  for (let i = 1; i < piece.length - 1; i++)
    best = gaps.map(([p, q], k) => {
      let b = { v: Infinity, at: [] };
      for (let j = 0; j < k; j++) {
        const v = best[j].v + cost(gaps[j][1], p, i) - 0.5 * (q - p);
        if (v < b.v) b = { v, at: [...best[j].at, k] };
      }
      return b;
    });
  const breaks = piece.length === 1 ? [] : best.map((b, k) => ({ at: b.at, v: b.v + cost(gaps[k][1], end, piece.length - 1) })).sort((a, b) => a.v - b.v)[0]?.at.map((k) => gaps[k]) ?? [];
  if (breaks.length !== piece.length - 1) throw new Error("停顿太少，切不开");
  return piece.map((_, i) => x.subarray(Math.max(0, Math.round(((breaks[i - 1]?.[1] ?? start) - 0.06) * RATE)), Math.round(((breaks[i]?.[0] ?? end) + 0.12) * RATE)));
}

/** One paragraph without the silence, the breath or the click around it, and without holes: the pauses are set by hand. */
function tidy(x, line) {
  // Breathing in is louder than silence, so the threshold is high; the margins keep soft first and last sounds.
  const gaps = pauses(x, 20);
  let [from, to] = [0, x.length / RATE];
  if (gaps[0]?.[0] < 0.1) from = gaps.shift()[1];
  if (gaps.at(-1)?.[1] > to - 0.1) to = gaps.pop()[0];
  const stray = (talk, gap) => (talk < 0.25 && gap > 0.8) || (talk < 0.5 && gap > 1.5);
  if (!isSound(line.text)) {
    while (gaps.length && stray(gaps[0][0] - from, gaps[0][1] - gaps[0][0])) from = gaps.shift()[1];
    while (gaps.length && stray(to - gaps.at(-1)[1], gaps.at(-1)[1] - gaps.at(-1)[0])) to = gaps.pop()[0];
  }
  const bits = [];
  let at = Math.max(0, from - 0.15);
  for (const [a, b] of gaps.filter(([a, b]) => b - a > 1.5)) {
    bits.push(x.subarray(Math.round(at * RATE), Math.round((a + 0.6) * RATE)));
    at = b - 0.6;
  }
  bits.push(x.subarray(Math.round(at * RATE), Math.round((to + 0.25) * RATE)));
  return Float32Array.from(bits.flatMap((b) => [...b]));
}

// ---------- checking ----------

/** 45 → 四十五, as far as a chapter needs. */
const number = (d) => {
  const n = Number(d);
  if (n >= 100 && n < 200) return `一百${n % 100 ? number(n % 100) : ""}`;
  if (n > 200) return d;
  return n < 10 ? CN[n] : `${n >= 20 ? CN[Math.floor(n / 10)] : ""}十${n % 10 ? CN[n % 10] : ""}`;
};
/** Same sound, or particles nobody tells apart: a listener writing one for another is not a reading error.
 * "织" on its own is often written down as 吃 or 直; asked "zhī or chī", both listeners say zhī. */
const SAME = ["它他她牠", "地的得", "着著", "啊呀哦", "作做", "了啦嘞", "耷搭", "硌搁", "咔卡喀", "嗒哒达答", "角脚", "沾粘", "滩摊", "在再", "坐座", "带戴", "像象向", "响想", "动冻", "圆园", "声生", "嘛吗", "罐灌", "枝支织之知吃直只", "化画话划", "截节", "格咯哥", "骨咕", "钩勾", "插差", "碌噜", "绷崩", "陶桃", "尖肩", "蹿窜", "挨哎", "以已", "铺扑", "须需", "拴栓", "溜熘", "蓬篷"];
const plain = (s) =>
  SAME.reduce(
    (t, group) => t.replace(new RegExp(`[${group}]`, "g"), group[0]),
    han(s.replace(/\d+/g, number)).join("").replace(/儿/g, ""),
  );

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) row = row.reduce((r, up, j) => (r.push(j ? Math.min(up + 1, r[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])) : i), r), []);
  return row.at(-1);
}

/** How far a transcript is from the paragraph, as written or as respelled. English in it means a tag was read aloud. */
const off = (l, h) => (h.match(/[A-Za-z]{3,}/g) ?? []).length * 2 + Math.min(...[l.text, l.spoken ?? l.text].map((t) => distance(plain(t), plain(h)) + 3 * extra(plain(t), plain(h))));
/** Words from the paragraph before, or a sigh, in front of the text: worse than a word that is hard to make out. */
const extra = (text, heard) => (text.length < 5 ? 0 : Math.max(0, heard.indexOf(text.slice(0, 3))));
/** A noise is not compared with the text, but words of the lines around it mean that the take was cut in the wrong place. */
const isNext = (l, h) => l.near.some((t) => Array.from({ length: Math.max(0, plain(h).length - 2) }, (_, k) => plain(h).slice(k, k + 3)).some((w) => plain(t).includes(w) && !isSound(w)));
/** Characters read wrong, per transcript. One slip among four transcripts is the listener's, not the voice's. */
const misread = (l, heard) => (isSound(l.text) && heard.filter((h) => isNext(l, h)).length > heard.length / 4 ? 9 : (!isSound(l.text) || heard.every((h) => /[A-Za-z]{3,}/.test(h))) && heard.filter((h) => off(l, h)).length > heard.length / 4 ? heard.reduce((s, h) => s + off(l, h), 0) / heard.length : 0);

/** What each listener hears in one paragraph. They never see the text, and get one paragraph at a time: given several, they lose count. */
const listen = (x) =>
  Promise.all(
    LISTENERS.map(async (model) => {
      const parts = [{ inlineData: { mimeType: "audio/wav", data: toWav(x).toString("base64") } }, { text: "逐字听写这段录音，听到什么写什么，包括英文和多出来的字，不要润色。只输出听写文字。" }];
      return (await call(model, { contents: [{ role: "user", parts }], generationConfig: x.length < 4 * RATE ? BRIEF : { temperature: 0 } })).filter((p) => p.text && !p.thought).map((p) => p.text).join("").trim();
    }),
  );

// ---------- one piece ----------

const file = (name) => path.join(drafts, name);
const saved = (prefix) => readdirSync(drafts).filter((f) => f.startsWith(prefix) && f.endsWith(".wav") && /^\d+\.wav$/.test(f.slice(prefix.length))).map((f) => Number(f.slice(prefix.length, -4))).sort((a, b) => a - b);

async function recorded(name, text) {
  if (!existsSync(file(`${name}.wav`))) writeFileSync(file(`${name}.wav`), await take(text));
  return fromWav(readFileSync(file(`${name}.wav`)));
}
/** Written down after every paragraph, so an interrupted run goes on where it stopped. */
async function heardIn(name, parts, lines) {
  const notes = file(`${name}.heard.json`);
  const heard = existsSync(notes) ? JSON.parse(readFileSync(notes, "utf8")) : {};
  await Promise.all(
    parts.map(async (x, i) => {
      const note = (h) => writeFileSync(notes, JSON.stringify(((heard[i] = h), heard), null, 1));
      if (!heard[i]) note(await listen(x));
      // The two disagree: have both listen once more.
      if (heard[i].length === 2 && heard[i].filter((h) => off(lines[i], h)).length === 1) note([...heard[i], ...(await listen(x))]);
    }),
  );
  return parts.map((_, i) => heard[i]);
}

/** Read paragraph i again with the ones around it, until both listeners hear it right. */
async function patch(piece, i, base, key, more) {
  // Two or three characters on their own are hard to make out for the listeners too: don't insist.
  const most = han(piece[i].text).length > 4 ? 4 : 2;
  // After a line that is only a breath or a noise, the voice likes to repeat it: leave that one out.
  // Such tries are called q, not p: a take must be cut by the words it was made from.
  const alone = i > 0 && isSound(piece[i - 1].text);
  const [withBefore, prefix] = ["p", alone ? "q" : "p"].map((c) => `${key}-${c}${String(i).padStart(2, "0")}-`);
  const tries = [];
  const attempt = async (n, kind = prefix) => {
    const name = `${kind}${n}`;
    const from = i && kind === withBefore ? i - 1 : i;
    const around = piece.slice(from, i + 2);
    try {
      const parts = cut(await recorded(name, prompt(around)), around);
      const heard = (await heardIn(name, [parts[i - from]], [piece[i]]))[0];
      // The neighbours are in both takes: bring the patch to the loudness it would have had in the first.
      const level = (ps, at) => rms(Float32Array.from(ps.flatMap((p, j) => (j === at ? [] : [...p]))));
      const gain = around.length < 2 ? 1 : level(base.slice(from, i + 2), i - from) / level(parts, i - from);
      tries.push({ n, heard, errors: misread(piece[i], heard), sound: parts[i - from].map((v) => v * gain) });
    } catch (e) {
      if (!e.message.startsWith("停顿太少")) throw e;
    }
  };
  for (const n of saved(withBefore)) await attempt(n, withBefore);
  if (alone) for (const n of saved(prefix)) await attempt(n);
  if (more) await attempt((saved(prefix).at(-1) ?? 0) + 1);
  while (!tries.some((t) => t.errors === 0) && saved(prefix).length < most) {
    const n = saved(prefix).at(-1) ?? 0;
    await Promise.all([attempt(n + 1), attempt(n + 2)]);
  }
  return tries.reduce((a, b) => (a && a.errors < b.errors ? a : b), null);
}

async function record(piece, k) {
  const text = prompt(piece);
  const key = `${String(k).padStart(2, "0")}-${createHash("sha1").update([MODEL, VOICE, text].join("|")).digest("hex").slice(0, 8)}`;
  let n = (saved(`${key}-`).at(-1) ?? 0) + (redo.includes(k) || !saved(`${key}-`).length ? 1 : 0);
  let base, heard;
  // A take that went wrong all over is not worth patching: read the piece again.
  for (; ; n++) {
    try {
      base = cut(await recorded(`${key}-${n}`, text), piece);
    } catch (e) {
      if (!e.message.startsWith("停顿太少") || n > 5) throw e;
      continue;
    }
    heard = await heardIn(`${key}-${n}`, base, piece);
    if (n >= 3 || piece.filter((l, i) => misread(l, heard[i])).length <= Math.max(2, piece.length * 0.45)) break;
  }
  let patched = 0;
  const unsure = [];
  const parts = await Promise.all(
    base.map(async (sound, i) => {
      const more = again.some((a) => piece[i].text.startsWith(a));
      const errors = misread(piece[i], heard[i]);
      if (!errors && !more && !["p", "q"].some((c) => saved(`${key}-${n}-${c}${String(i).padStart(2, "0")}-`).length)) return sound;
      const best = await patch(piece, i, base, `${key}-${n}`, more);
      const use = best && (more || best.errors <= errors) ? best : { sound, errors, heard: heard[i] };
      if (use === best) patched++;
      if (use.errors) unsure.push(`    原文：${piece[i].text}\n${[...new Set(use.heard)].map((h) => `    听到：${h}`).join("\n")}`);
      return use.sound;
    }),
  );
  console.log(`第 ${k} 段：${piece.length} 个段落，补录了 ${patched} 个${unsure.length ? `，${unsure.length} 个还对不上，要人听一听：\n${unsure.join("\n")}` : "，全部对得上"}`);
  return parts;
}

// ---------- the MP3 ----------

/** Windows' Media Foundation encoder, reached through PowerShell. 48 kbit/s mono: about 3.6 MB for ten minutes. */
function encode(wav, mp3) {
  const ps = `$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
[void][Windows.Media.Transcoding.MediaTranscoder,Windows.Media.Transcoding,ContentType=WindowsRuntime]
[void][Windows.Media.MediaProperties.MediaEncodingProfile,Windows.Media.MediaProperties,ContentType=WindowsRuntime]
$tasks=[System.WindowsRuntimeSystemExtensions].GetMethods()|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1}
$op=$tasks|?{$_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1'}|select -First 1
$act=$tasks|?{$_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress\`1'}|select -First 1
function Wait-Op($type,$o){$t=$op.MakeGenericMethod($type).Invoke($null,@($o));[void]$t.Wait();$t.Result}
$src=Wait-Op ([Windows.Storage.StorageFile]) ([Windows.Storage.StorageFile]::GetFileFromPathAsync($env:NARRATE_IN))
$dir=Wait-Op ([Windows.Storage.StorageFolder]) ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync((Split-Path $env:NARRATE_OUT)))
$dst=Wait-Op ([Windows.Storage.StorageFile]) ($dir.CreateFileAsync((Split-Path $env:NARRATE_OUT -Leaf),[Windows.Storage.CreationCollisionOption]::ReplaceExisting))
$profile=[Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp3([Windows.Media.MediaProperties.AudioEncodingQuality]::Low)
$profile.Audio=[Windows.Media.MediaProperties.AudioEncodingProperties]::CreateMp3(${RATE},1,48000)
$job=Wait-Op ([Windows.Media.Transcoding.PrepareTranscodeResult]) ((New-Object Windows.Media.Transcoding.MediaTranscoder).PrepareFileTranscodeAsync($src,$dst,$profile))
if(-not $job.CanTranscode){throw "cannot transcode: $($job.FailureReason)"}
$t=$act.MakeGenericMethod([double]).Invoke($null,@($job.TranscodeAsync()));[void]$t.Wait()`;
  execFileSync("powershell.exe", ["-NoProfile", "-EncodedCommand", Buffer.from(ps, "utf16le").toString("base64")], {
    env: { ...process.env, NARRATE_IN: path.resolve(wav), NARRATE_OUT: path.resolve(mp3) },
    stdio: ["ignore", "ignore", "pipe"],
  });
}

// ---------- run ----------

const lines = script();
lines.forEach((l, i) => (l.near = [lines[i - 1], lines[i + 1]].filter(Boolean).map((n) => n.text)));
const all = pieces(lines);
if (planOnly) {
  all.forEach((p, i) => console.log(`\n==== 第 ${i + 1} 段，${p.reduce((n, l) => n + han(l.text).length, 0)} 字\n${prompt(p)}\n停顿 ${p.map((l) => l.after).join(" ")}`));
} else {
  mkdirSync(drafts, { recursive: true });
  mkdirSync(path.dirname(output), { recursive: true });
  const takes = (await Promise.all(all.map((p, i) => record(p, i + 1)))).map((parts, k) => parts.map((x, i) => tidy(x, all[k][i])));
  const sound = [new Float32Array(RATE * 0.5)];
  // Where each paragraph ended up, to find it again when somebody hears something odd.
  const cues = [];
  let at = 0.5;
  takes.forEach((parts, k) => {
    const usual = rms(Float32Array.from(parts.flatMap((p) => [...p])));
    parts.forEach((p, i) => {
      // Shouts and whispers stay, but within limits: nothing should startle a child who is nearly asleep.
      const level = Math.max(0.6, Math.min(1.35, rms(p) / usual)) * 0.1;
      const gain = Math.min(level / rms(p), 0.89 / p.reduce((m, v) => Math.max(m, Math.abs(v)), 0));
      const fade = RATE * 0.03;
      const pause = new Float32Array(Math.round(Math.max(0.1, all[k][i].after - 0.4) * RATE));
      sound.push(p.map((v, j) => v * gain * Math.min(1, j / fade, (p.length - 1 - j) / fade)), pause);
      cues.push([Number(at.toFixed(2)), Number((at + p.length / RATE).toFixed(2)), all[k][i].text]);
      at += (p.length + pause.length) / RATE;
    });
  });
  const whole = new Float32Array(sound.reduce((n, s) => n + s.length, 0));
  sound.reduce((o, s) => (whole.set(s, o), o + s.length), 0);
  const wav = path.join(drafts, "chapter.wav");
  writeFileSync(wav, toWav(whole));
  writeFileSync(path.join(drafts, "chapter.json"), JSON.stringify(cues, null, 1));
  encode(wav, output);
  const s = whole.length / RATE;
  console.log(`${output}：${Math.floor(s / 60)} 分 ${Math.round(s % 60)} 秒，${(statSync(output).size / 1e6).toFixed(1)} MB${limited ? `，配音接口限流 ${limited} 次` : ""}`);
}
