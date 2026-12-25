// Builds book.html from ../index.html's drawing core + book.js, then drives headless Chrome over the DevTools
// protocol to paint every page to a JPEG.
//   node build.mjs                 -> proofs in ./out (small, quick to check)
//   node build.mjs p03 p07         -> only those pages
//   node build.mjs --install       -> full size into Time-Picture-books/public/library/fox-waits-for-dark
//   node build.mjs --book ../<folder> [...]  -> another paper-cut book: its book.js starts with a line
//       "// id: <library id> | title: <title>" and holds only its own pages; the paper pieces, the
//       characters and renderPage come from this folder's book.js and 动物.js. Everything is written to that folder.
// book.html also works on its own: open it in a browser to see every page.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const args = process.argv.slice(2);
const install = args.includes('--install');
const bookAt = args.indexOf('--book');
const bookDir = bookAt < 0 ? here : path.resolve(here, args[bookAt + 1]);
const only = args.filter((a, i) => !a.startsWith('--') && !(bookAt >= 0 && i === bookAt + 1));
// The pages to draw: this folder's book.js as it is, or its shared parts around another book's pages.
let pages = fs.readFileSync(path.join(here, 'book.js'), 'utf8');
let meta = { id: 'fox-waits-for-dark', title: '小狐狸等天黑' };
if (bookDir !== here) {
  const own = fs.readFileSync(path.join(bookDir, 'book.js'), 'utf8');
  const m = own.match(/^\/\/ id: (\S+) \| title: (.+)$/m);
  const from = pages.indexOf('// ---------- the pages ----------'), to = pages.indexOf('// Paints page i at scale s');
  if (!m || from < 0 || to < 0) throw new Error('book.js markers not found');
  meta = { id: m[1], title: m[2].trim() };
  const animals = fs.readFileSync(path.join(here, '动物.js'), 'utf8');
  pages = `${pages.slice(0, from)}\n${animals}\n${own}\n${pages.slice(to)}`;
}
const outDir = install ? path.resolve(root, '../public/library', meta.id) : path.join(bookDir, 'out');
const scale = install ? 1.2 : 0.6;      // 16:9 pages: 1920x1080 installed, 960x540 proofs

// ---- 1. book.html ----
const src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const a = src.indexOf('/* ---------- random, noise, colour ---------- */');
const b = src.indexOf('/* ---------- the book ---------- */');
if (a < 0 || b < 0) throw new Error('drawing-code markers not found in ../index.html');
const html = `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>${meta.title} · 剪纸版</title>
<style>body{margin:0;padding:24px;background:#efe6d8;font:15px/1.5 "Microsoft YaHei",sans-serif;color:#4a3b30}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:20px}figure{margin:0}img{width:100%;display:block;border-radius:8px;box-shadow:0 6px 18px rgba(60,40,20,.2)}figcaption{margin-top:6px}</style></head>
<body><main id="m"></main>
<script>
{
let W=1600,H=900;
${src.slice(a, b)}
${pages}
}
if(location.hash!=='#capture'){const m=document.getElementById('m');let i=0;
 const next=()=>{if(i>=BOOK.length)return;const f=document.createElement('figure');f.innerHTML='<img src="'+renderPage(i,.6)+'"><figcaption>'+BOOK[i]+'</figcaption>';m.append(f);i++;setTimeout(next,0)};next()}
</script></body></html>`;
const htmlPath = path.join(bookDir, 'book.html');
fs.writeFileSync(htmlPath, html);

// ---- 2. headless Chrome over CDP ----
const browser = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']
  .find(p => fs.existsSync(p));
if (!browser) throw new Error('Chrome or Edge not found');
const port = 9333 + Math.floor(Math.random() * 500);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'tpb-book-'));
const chrome = spawn(browser, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let chromeErr = ''; chrome.stderr.on('data', d => { chromeErr = (chromeErr + d).slice(-4000); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let wsUrl = null;
for (let k = 0; k < 60 && !wsUrl; k++) {
  try { wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page')?.webSocketDebuggerUrl; } catch { }
  if (!wsUrl) await sleep(250);
}
if (!wsUrl) { chrome.kill(); throw new Error(`headless browser did not start:${os.EOL}${chromeErr.split(/\r?\n/).slice(-6).join(os.EOL)}`); }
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

try {
  await send('Page.enable');
  await send('Page.navigate', { url: pathToFileURL(htmlPath).href + '#capture' });
  for (let k = 0; k < 80 && (await evaluate('typeof window.renderPage').catch(() => 'undefined')) !== 'function'; k++) await sleep(250);
  const names = await evaluate('window.BOOK');
  fs.mkdirSync(outDir, { recursive: true });
  for (const [i, name] of names.entries()) {
    if (only.length && !only.includes(name)) continue;
    const t0 = Date.now(), d = await evaluate(`renderPage(${i},${scale})`);
    fs.writeFileSync(path.join(outDir, `${name}.jpg`), Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'));
    console.log(`${name}.jpg  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
  console.log(`-> ${outDir}`);
} finally { try { ws.close(); } catch { } chrome.kill(); }
