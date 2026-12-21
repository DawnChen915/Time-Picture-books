// Builds video.html from ../index.html's drawing code + composer.js, drives headless Chrome over the
// DevTools protocol to render every frame, and pipes the frames into ffmpeg.
//   node make-video.mjs            -> ../画风投票-抖音.mp4 and ../抖音封面.jpg
//   node make-video.mjs --samples  -> only a few still frames in ./samples, for checking the layout
// ffmpeg comes from $FFMPEG, or from Python's imageio-ffmpeg package.
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const samplesOnly = process.argv.includes('--samples');

// ---- 1. build video.html ----
const src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const a = src.indexOf('/* ---------- random, noise, colour ---------- */');
const b = src.indexOf('/* ---------- the book ---------- */');
if (a < 0 || b < 0) throw new Error('drawing-code markers not found in index.html');
const fins = [...src.matchAll(/fin:(\{[^}]*\})/g)].map(m => m[1]);
if (fins.length !== 4) throw new Error(`expected 4 page finishes in index.html, found ${fins.length}`);
const pg = [1, 2, 3, 4].map((n, i) => `{paint:p${n},anim:a${n},fin:${fins[i]}}`).join(',');
const html = `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>画风投票视频</title>
<link href="https://fonts.googleapis.com/css2?family=ZCOOL+XiaoWei&display=swap" rel="stylesheet">
<style>html,body{margin:0;background:#222}canvas{display:block;margin:0 auto;height:100vh;width:auto}</style></head>
<body><canvas id="out" width="1080" height="1920"></canvas>
<script>
{
const W=1600,H=900;
${src.slice(a, b)}
const PG=[${pg}];
${fs.readFileSync(path.join(here, 'composer.js'), 'utf8')}
}
</script></body></html>`;
const htmlPath = path.join(here, 'video.html');
fs.writeFileSync(htmlPath, html);

// ---- 2. headless Chrome over CDP ----
const browser = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']
  .find(p => fs.existsSync(p));
if (!browser) throw new Error('Chrome or Edge not found');
const port = 9333 + Math.floor(Math.random() * 500);
let wsUrl = null;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'tpb-video-'));
const chrome = spawn(browser, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--hide-scrollbars',
  '--mute-audio', '--no-first-run', '--no-default-browser-check', '--window-size=1080,1920', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let chromeErr = ''; chrome.stderr.on('data', d => { chromeErr = (chromeErr + d).slice(-4000); });
chrome.on('exit', code => { if (!wsUrl) console.error(`browser exited early (${code})`); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
for (let k = 0; k < 60 && !wsUrl; k++) {
  try { const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); wsUrl = list.find(t => t.type === 'page')?.webSocketDebuggerUrl; } catch { }
  if (!wsUrl) await sleep(250);
}
if (!wsUrl) {
  chrome.kill();
  const tail = chromeErr.split(/\r?\n/).filter(l => !/external_registry/.test(l)).slice(-6).join(os.EOL);
  throw new Error(`headless browser did not start:${os.EOL}${tail}`);
}
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let seq = 0; const pending = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); const p = pending.get(m.id); if (!p) return; pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); };
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async expr => {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const jpeg = d => Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
const done = () => { try { ws.close(); } catch { } chrome.kill(); };

try {
  await send('Page.enable');
  await send('Page.navigate', { url: pathToFileURL(htmlPath).href + '#capture' });
  for (let k = 0; k < 80 && (await evaluate('typeof window.ready').catch(() => 'undefined')) !== 'object'; k++) await sleep(250);
  const info = await evaluate('window.ready');
  console.log(`page ready: ${info.frames} frames, ${info.seconds}s, title font ZCOOL XiaoWei ${info.font ? 'loaded' : 'not loaded (KaiTi fallback)'}`);

  // ---- 3. stills: samples for checking, and a cover for Douyin ----
  const shots = { 'A': 1.6, 'B': 5.3, 'C': 8.8, 'D': 11.9, 'grid': 15.5, 'fade-AB': 3.65 };
  if (samplesOnly) {
    const dir = path.join(here, 'samples'); fs.mkdirSync(dir, { recursive: true });
    for (const [name, t] of Object.entries(shots)) fs.writeFileSync(path.join(dir, `${name}.jpg`), jpeg(await evaluate(`renderAt(${t})`)));
    console.log(`samples written to ${dir}`);
  } else {
    fs.writeFileSync(path.join(root, '抖音封面.jpg'), jpeg(await evaluate(`renderAt(${shots.grid})`)));
    // ---- 4. every frame into ffmpeg ----
    const ffmpeg = process.env.FFMPEG || execFileSync('python', ['-c', 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'],
      { env: { ...process.env, PYTHONIOENCODING: 'utf-8' } }).toString('utf8').trim();   // the path has Chinese in it
    const outFile = path.join(root, '画风投票-抖音.mp4');
    const enc = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
      '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest', '-map', '0:v', '-map', '1:a',
      '-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
      '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-r', '30',
      '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
    const closed = new Promise(r => enc.on('close', r));
    const t0 = Date.now();
    for (let f = 0; f < info.frames; f++) {
      const buf = jpeg(await evaluate(`renderFrame(${f})`));
      if (!enc.stdin.write(buf)) await new Promise(r => enc.stdin.once('drain', r));
      if (f % 60 === 0) console.log(`frame ${f}/${info.frames} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
    }
    enc.stdin.end();
    const code = await closed;
    if (code !== 0) throw new Error(`ffmpeg exited with ${code}`);
    console.log(`wrote ${outFile} (${(fs.statSync(outFile).size / 1e6).toFixed(1)} MB) in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
} finally { done(); }
