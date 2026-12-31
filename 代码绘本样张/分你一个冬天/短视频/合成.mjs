// 把一章里剪出来的朗读和插图合成一集短视频：竖屏 1080×1920，加 --wide 是横屏 1920×1080，都是 30 帧。
//
//   node 合成.mjs 7             → 第七集-假春天.mp4 和 第七集-封面.jpg
//   node 合成.mjs 7 --stills    只出每句一张的静帧，存进 .drafts/video/07/，看排版用
//   node 合成.mjs 7 --cover     只重画封面
//   node 合成.mjs 7 --part 300-330   只出这几秒，存成 .drafts/video/07/试看.mp4，看会动的镜头用
//   node 合成.mjs 7 --look 0.5       会动的镜头每 0.5 秒出一张静帧，存进 .drafts/video/07/动/，看动作和台词合不合
//   node 合成.mjs 7 --wide      横屏版，存进 横屏/；声音、镜头、字幕都和竖屏一样，上面几种写法都能一起用
//
// 剪辑表是 07.json，有两种写法，可以混着用：
//   - 整章讲完（第三集起）：一个镜头写 "at": "第二天早上"，从这句字幕起，一直用到下一个写了 at 的镜头。
//     字幕和时间在 句/03.json（分句.py 切的），句子之间照朗读原来的停顿，一句不漏；漏了会报出来。
//     "cams": [["那脚印可真大", [横, 竖, 放大], { "fast": true }], …] 是念到哪句时镜头推到哪，外加这一句的别的设置。
//     "from": "02" 用别的章的朗读，"from": "前情" 用开头“上一集”的录音（前情.mjs）；"until" 是用到哪句之前为止。
//     "clip": "Flow/片段/4-20.mp4" 把这张插图换成会动的片段（Flow 用这张图当首帧做的，16:9），没有这个文件就照旧用插图。
//     "clipAt": [["小刺猬的肚子", 0.8], ["小刺猬的肚子", 2.3, 5.2], …] 是念到哪句（再过几秒）时片段走到第几秒，中间匀着走，慢放、倒放都行；
//     秒数写成 [2, 5, 4] 是在第 2 秒和第 5 秒之间来回，4 秒一个来回（呼吸、笑）；不写就从头照放，放完停在最后一帧。
//   - 自己剪（第一、二、七集）："lines" 里每句写明从整章录音的几秒剪到几秒、后面停多久、字幕怎么断行。
// 横屏的窗口宽，竖屏看不见的角色会露出来，推近时容易切掉头。这样的地方在表的最后另写 "wide": { "13": [横, 竖, 放大], … }：
// 13 是第几句，和 --wide --stills 出的 句013.jpg 对得上；"13起" 是那句所在的镜头刚开始的位置。改了前面的句数，这里要跟着改。
// 画面怎么画在 画面.html，围巾的颜色取自 src/library/chapters.ts。
// 用本机的 Chrome 或 Edge 画帧；ffmpeg 取 $FFMPEG，或者 Python 的 imageio-ffmpeg。
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, "../../..");
const n = Number(process.argv[2]), nn = String(n).padStart(2, "0"), stills = process.argv.includes("--stills"), only = process.argv.includes("--cover"), wide = process.argv.includes("--wide"), some = process.argv.includes("--part") && process.argv[process.argv.indexOf("--part") + 1].split("-").map(Number);
if (!n) throw new Error("用法：node 合成.mjs <第几章> [--wide] [--stills | --cover]");
const ep = JSON.parse(readFileSync(path.join(here, `${nn}.json`), "utf8"));
const base = path.join(repo, ".drafts/video", nn), work = wide ? path.join(base, "横") : base, films = wide ? path.join(here, "横屏") : here;
for (const d of [work, films]) mkdirSync(d, { recursive: true });
ep.landscape = wide;
const FPS = 30, TABS = Number(process.env.TABS) || 3, name = path.join(films, `${ep.episode}-`);
const ffmpeg = process.env.FFMPEG || execFileSync("python", ["-c", "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"], { env: { ...process.env, PYTHONIOENCODING: "utf-8" } }).toString("utf8").trim();

// ---------- 声音 ----------
const sources = {};
/** 一份录音和它的字幕：某一章的朗读，或者开头的“上一集”。 */
const source = (k) => (sources[k] ??= (() => {
  const wav = readFileSync(k === "前情" ? path.join(repo, ".drafts/recaps/.drafts/narration/share-a-winter", nn, "chapter.wav") : path.join(repo, ".drafts/narration/share-a-winter", k, "chapter.wav"));
  const file = path.join(here, "句", k === "前情" ? `${nn}-前情.json` : `${k}.json`);
  return { wav, voice: new Int16Array(wav.buffer.slice(wav.byteOffset + 44, wav.byteOffset + 44 + ((wav.length - 44) & ~1))), subs: existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [], used: 0 };
})());
const RATE = source(nn).wav.readUInt32LE(24);
const find = (subs, text, from) => { const i = subs.findIndex((l, k) => k >= from && l[2].replaceAll("|", "").replace(/^“/, "").startsWith(text.replace(/^“/, ""))); if (i < 0) throw new Error(`字幕里找不到“${text}”（或者顺序不对）`); return i; };
ep.shots.forEach((s, i) => {
  s.from ??= nn;
  if (s.at) {
    const src = source(s.from), a = find(src.subs, s.at, src.used), next = s.until ?? ep.shots.slice(i + 1).find((x) => x.at && (x.from ?? nn) === s.from)?.at;
    const b = next ? find(src.subs, next, a + 1) : src.subs.length;
    if (src.used && a > src.used) console.log(`漏了 ${a - src.used} 句：${src.subs[src.used][2]}……`);
    src.used = b;
    s.lines = src.subs.slice(a, b).map(([from, to, text], k) => ({ cut: [from, to], after: src.subs[a + k + 1] ? src.subs[a + k + 1][0] - to : 1, text }));
    let k = 0;
    for (const [text, cam, more] of s.cams ?? []) { k = find(s.lines.map((l) => [0, 0, l.text]), text, k); Object.assign(s.lines[k], cam && { cam }, more); k++; }
    if (s.after != null) s.lines.at(-1).after = s.after;
  }
  s.lines ??= [];
});
if (wide) {
  const all = ep.shots.flatMap((s) => s.lines.map((l, i) => ({ s, l, first: !i })));
  for (const [k, cam] of Object.entries(ep.wide ?? {})) {
    const x = all[parseInt(k) - 1]; if (!x) throw new Error(`wide 里的第 ${k} 句不存在`);
    if (k.endsWith("起") || (x.first && !x.l.cam)) x.s.wide = cam; else x.l.wide = cam;
  }
}
let t = 0.3;
for (const s of ep.shots) {
  for (const l of s.lines) { l.start = t; l.end = t + l.cut[1] - l.cut[0]; t = l.end + (l.after ?? 0); }
  s.start = s === ep.shots[0] ? 0 : s.lines[0] ? s.lines[0].start - (s.hard ? 0.04 : 0.15) : t;
  t += s.seconds ?? 0; // 没有朗读的画面（织围巾）自己说停多久
}
ep.shots.forEach((s, i) => (s.end = ep.shots[i + 1]?.start ?? t));
ep.seconds = t;
const mix = new Float32Array(Math.ceil(t * RATE));
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
for (const l of ep.shots.flatMap((s) => s.lines.map((l) => ({ ...l, voice: source(s.from).voice })))) {
  const voice = l.voice, from = Math.round(l.cut[0] * RATE), len = Math.round((l.cut[1] - l.cut[0]) * RATE), at = Math.round(l.start * RATE), f = RATE * 0.012;
  for (let i = 0; i < len; i++) mix[at + i] += (voice[from + i] / 32768) * Math.min(1, i / f, (len - i) / f);
  if (l.crack) for (let c = 0; c < 9; c++) { // 冰裂：一串越来越稀的脆响
    const p = at + Math.round((c ** 1.4 * 0.022 + 0.01) * RATE), a = 0.16 * 0.78 ** c, d = RATE * 0.012; let last = 0;
    for (let i = 0; i < d * 6 && p + i < mix.length; i++) { const v = rnd(); mix[p + i] += a * (v - last) * Math.exp(-i / d); last = v; }
  }
}
for (const l of ep.shots.flatMap((s) => s.lines)) if (l.rustle) { // 叶子哗啦一下
  const at = Math.round((l.start + 0.05) * RATE); let a = 0, b = 0;
  for (let i = 0; i < RATE * 1.1 && at + i < mix.length; i++) { const s = i / RATE, v = rnd(); a += 0.45 * (v - a); b += 0.08 * (v - b); mix[at + i] += (a - b) * 0.2 * Math.min(1, s / 0.03) * Math.exp(-s * 4.2) * (0.6 + 0.4 * Math.sin(s * 47) * Math.sin(s * 23)); }
}
{ // 很轻的风声，垫在下面，句子之间不至于死静
  let a = 0, b = 0, loud = 1;
  for (let i = 0; i < mix.length; i++) {
    if (i % 200 === 0) loud += ((ep.shots.findLast((x) => i / RATE >= x.start)?.wind ?? 1) - loud) * (200 / RATE / 0.6); // 一幕可以要大一点的风，慢慢变
    const s = i / RATE, k = 0.035 + 0.02 * Math.sin(s * 0.7) + 0.012 * Math.sin(s * 1.9 + 1);
    a += k * (rnd() - a); b += k * (a - b);
    mix[i] += b * loud * (0.075 + 0.03 * Math.sin(s * 0.53 + 2)) * Math.min(1, s / 0.6, (t - s) / 0.9);
  }
}
const pcm = Buffer.alloc(44 + mix.length * 2);
source(nn).wav.copy(pcm, 0, 0, 44); pcm.writeUInt32LE(36 + mix.length * 2, 4); pcm.writeUInt32LE(mix.length * 2, 40);
mix.forEach((v, i) => pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
const sound = path.join(work, "声音.wav");
writeFileSync(sound, pcm);
console.log(`${ep.episode} ${ep.title}：${t.toFixed(1)} 秒，${ep.shots.flatMap((s) => s.lines).length} 句`);

// ---------- 会动的片段 ----------
for (const s of ep.shots) {
  if (!s.clip) continue;
  const file = path.join(here, s.clip), dir = path.join(base, "片段", path.basename(s.clip, ".mp4"));
  if (!existsSync(file)) { console.log(`还没有的片段先用插图：${s.clip}`); delete s.clip; continue; }
  console.log(`会动：${s.clip.split("/").pop()} 在 ${s.start.toFixed(1)}–${s.end.toFixed(1)} 秒`);
  const probe = spawnSync(ffmpeg, ["-hide_banner", "-i", file], { encoding: "utf8" }).stderr, fps = Number(probe.match(/([\d.]+) fps/)[1]);
  if (!existsSync(path.join(dir, "0001.jpg")) || statSync(path.join(dir, "0001.jpg")).mtimeMs < statSync(file).mtimeMs) {
    rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    // 首帧两边补过白纸，这里裁回 3:2，镜头的位置就和插图一样
    execFileSync(ffmpeg, ["-loglevel", "error", "-i", file, "-an", "-vf", "crop=ih*1.5:ih,scale=1620:1080:flags=lanczos", "-fps_mode", "passthrough", "-q:v", "2", path.join(dir, "%04d.jpg")]);
  }
  const words = (l) => l.text.replaceAll("|", "").replace(/^“/, "");
  const at = (s.clipAt ?? []).map(([text, sec, later = 0]) => { const l = s.lines.find((x) => words(x).startsWith(text.replace(/^“/, ""))); if (!l) throw new Error(`clipAt 里的“${text}”不在这个镜头里`); return [l.start + later, sec]; });
  at.forEach((a, i) => { if (i && a[0] <= at[i - 1][0]) throw new Error(`clipAt 的时间要往后走：${s.clipAt[i]}`); });
  s.clip = { base: pathToFileURL(dir).href, fps, frames: readdirSync(dir).length, at: at[0]?.[0] <= s.start + 0.2 ? at : [[s.start, 0], ...at] };
}

// ---------- 页面 ----------
ep.scarf = Function(`return ${readFileSync(path.join(repo, "src/library/chapters.ts"), "utf8").match(/scarf: (\[[\s\S]*?\n {2}\]),/)[1]}`)();
const missing = [];
ep.images = Object.fromEntries([...new Set([...ep.shots.map((s) => s.img), ep.cover.img].filter(Boolean))].map((f) => {
  const file = path.join(here, f);
  if (!existsSync(file)) { missing.push(f); return [f, `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1000"><rect width="1500" height="1000" fill="#d8e4ea"/></svg>')}`]; }
  return [f, `data:image/jpeg;base64,${readFileSync(file).toString("base64")}`];
}));
if (missing.length) { console.log(`还没有的图先用灰底代替：${missing.join("、")}`); if (!stills && !process.argv.includes("--look")) process.exit(1); }
const html = path.join(work, "画面.html");
writeFileSync(html, readFileSync(path.join(here, "画面.html"), "utf8").replace("/*EP*/null", () => JSON.stringify(ep)));

const browser = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
const open = []; // 每个画帧的浏览器单独开一个：同一个浏览器里的几个标签页会挤在一个核上
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function tab() {
  const port = 9400 + Math.floor(Math.random() * 20000), profile = mkdtempSync(path.join(os.tmpdir(), "tpb-video-"));
  const chrome = spawn(browser, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--allow-file-access-from-files", "--mute-audio", "--no-first-run", "--no-default-browser-check", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "about:blank"], { stdio: "ignore" });
  open.push({ chrome, profile });
  let target;
  for (let k = 0; k < 60 && !target; k++) target = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" }).then((r) => r.json()).catch(() => sleep(250));
  if (!target) throw new Error("浏览器没有启动");
  const ws = new WebSocket(target.webSocketDebuggerUrl), waiting = new Map(); let id = 0;
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  ws.onmessage = (e) => { const m = JSON.parse(e.data), w = waiting.get(m.id); if (w) { waiting.delete(m.id); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); } };
  const send = (method, params = {}) => new Promise((ok, no) => {
    const me = ++id, late = setTimeout(() => { waiting.delete(me); no(new Error("浏览器 20 秒没有回应")); }, 20000);
    waiting.set(me, [(v) => (clearTimeout(late), ok(v)), (e) => (clearTimeout(late), no(e))]);
    ws.send(JSON.stringify({ id: me, method, params }));
  });
  const run = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  await send("Page.navigate", { url: `${pathToFileURL(html).href}#take` });
  for (let k = 0; k < 120 && (await run("typeof window.ready").catch(() => "")) !== "object"; k++) await sleep(100);
  const info = await run("window.ready");
  if (!info.font) console.log("没有找到 Noto Serif SC，字幕会用别的宋体");
  return run;
}
const jpeg = (url) => Buffer.from(url.slice(url.indexOf(",") + 1), "base64");

try {
  if (only) {
    writeFileSync(`${name}封面.jpg`, jpeg(await (await tab())("renderCover()")));
    console.log("封面重画好了");
  } else if (process.argv.includes("--look")) {
    const step = Number(process.argv[process.argv.indexOf("--look") + 1]) || 0.5, dir = path.join(work, "动");
    rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
    const times = ep.shots.flatMap((s, i) => (s.clip ? Array.from({ length: Math.ceil((s.end - s.start) / step) }, (_, k) => [i, s.start + 0.3 + k * step]) : []));
    await Promise.all(Array.from({ length: TABS }, async () => { const run = await tab(); for (let x; (x = times.shift()); ) writeFileSync(path.join(dir, `${String(x[0]).padStart(2, "0")}-${x[1].toFixed(1).padStart(5, "0")}.jpg`), jpeg(await run(`renderAt(${x[1]}, 0.8)`))); }));
    console.log(`会动的镜头在 ${dir}`);
  } else if (stills) {
    const lines = ep.shots.flatMap((s) => s.lines).map((l, i) => [`句${String(i + 1).padStart(3, "0")}`, l.end - 0.05]), last = lines.length;
    if (wide) lines.push(...ep.shots.flatMap((s) => (s.lines[0] ? [[`句${String(1 + ep.shots.flatMap((x) => x.lines).indexOf(s.lines[0])).padStart(3, "0")}起`, s.start + 0.1]] : []))); // 镜头刚开始的样子也看一眼
    for (const f of readdirSync(work)) if (/^句\d+.*\.jpg$/.test(f)) unlinkSync(path.join(work, f));
    await Promise.all(Array.from({ length: Math.min(TABS, Math.ceil(last / 20)) }, async () => { const run = await tab(); for (let x; (x = lines.shift()); ) writeFileSync(path.join(work, `${x[0]}.jpg`), jpeg(await run(`renderAt(${x[1]}, 0.85)`))); }));
    const run = await tab();
    writeFileSync(path.join(work, "句999-结尾.jpg"), jpeg(await run(`renderAt(${ep.seconds - 0.5}, 0.85)`)));
    writeFileSync(path.join(work, "封面.jpg"), jpeg(await run("renderCover()")));
    console.log(`静帧在 ${work}`);
  } else {
    // 响度：抖音这类平台大约 -16 LUFS，先量再调
    const norm = "loudnorm=I=-16:TP=-1.5:LRA=11", log = spawnSync(ffmpeg, ["-hide_banner", "-i", sound, "-af", `${norm}:print_format=json`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
    const m = JSON.parse(log.slice(log.lastIndexOf("{"), log.lastIndexOf("}") + 1));
    const file = `${name}${ep.title}.mp4`, part = path.join(work, some ? "试看.mp4" : "成片.mp4"), first = some ? Math.round(some[0] * FPS) : 0, frames = Math.round((some ? Math.min(some[1], ep.seconds) : ep.seconds) * FPS) - first, t0 = Date.now();
    const enc = spawn(ffmpeg, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", ...(some ? ["-ss", String(first / FPS), "-t", String(frames / FPS)] : []), "-i", sound,
      "-af", `${norm}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`,
      "-vf", "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
      "-c:v", "libx264", "-preset", "medium", "-crf", ep.seconds > 180 ? "21" : "19", "-c:a", "aac", "-b:a", "160k", "-ac", "2", "-movflags", "+faststart", part], { stdio: ["pipe", "inherit", "inherit"] });
    const closed = new Promise((r) => enc.on("close", r)), ready = new Map(); let want = 0, next = 0, line = Promise.resolve();
    const flush = async () => {
      while (ready.has(want)) { const b = ready.get(want); ready.delete(want++); if (!enc.stdin.write(b)) await new Promise((r) => enc.stdin.once("drain", r)); if (want % 450 === 0) console.log(`${want}/${frames} 帧，${((Date.now() - t0) / 1000).toFixed(0)} 秒`); }
      if (want === frames) enc.stdin.end();
    };
    await Promise.all(Array.from({ length: TABS }, async (_, k) => {
      const run = await tab();
      if (!k && !some) writeFileSync(`${name}封面.jpg`, jpeg(await run("renderCover()")));
      for (let f; (f = next++) < frames; ) {
        while (f - want > 90) await sleep(20);
        ready.set(f, jpeg(await run(`renderAt(${(first + f) / FPS})`).catch(() => run(`renderAt(${(first + f) / FPS})`)))); // 卡住就再画一次：同一个时间画出来的总是一样
        await (line = line.then(() => (want < frames ? flush() : null)));
      }
    }));
    if (await closed) throw new Error("ffmpeg 出错了");
    if (!some) copyFileSync(part, file);
    console.log(`${path.relative(repo, some ? part : file)}：${(statSync(part).size / 1048576).toFixed(1)} MB，用了 ${((Date.now() - t0) / 1000).toFixed(0)} 秒`);
  }
} finally {
  for (const o of open) o.chrome.kill();
  await sleep(800);
  for (const o of open) try { rmSync(o.profile, { recursive: true, force: true, maxRetries: 5 }); } catch { /* 浏览器还没退干净，系统会清理临时文件夹 */ }
}
process.exit(0);
