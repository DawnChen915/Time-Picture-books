// Builds book.html from ../index.html's drawing core + book.js, then drives headless Chrome over the DevTools
// protocol to paint every page to a JPEG.
//   node build.mjs                 -> proofs in ./out (small, quick to check)
//   node build.mjs p03 p07         -> only those pages
//   node build.mjs --install       -> full size into Time-Picture-books/public/library/fox-waits-for-dark
//   node build.mjs --book ../<folder> [...]  -> another paper-cut book: its book.js starts with a line
//       "// id: <library id> | title: <title>" and holds only its own pages; the paper pieces, the
//       characters and renderPage come from this folder's book.js and 动物.js. Everything is written to that folder.
//       With "| motion" at the end of that line the book moves: 动画.js and 纸偶.js go in as well, its pages are
//       openPage() entries, the JPEGs are one chosen moment of each page, and motion.js (what the site plays) is
//       written next to them.
//   node build.mjs --book ../<folder> --frames p03 [--at 0,0.5,1]  -> a contact sheet of moments: out/p03-frames.jpg
// book.html also works on its own: open it in a browser to see every page (and see it move).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const args = process.argv.slice(2);
// Windows checkouts have CRLF line ends: without this book.html would change on every other machine.
const readText = f => fs.readFileSync(f, 'utf8').replaceAll('\r\n', '\n');
const install = args.includes('--install');
const bookAt = args.indexOf('--book');
const bookDir = bookAt < 0 ? here : path.resolve(here, args[bookAt + 1]);
const frames = args.includes('--frames');
const atAt = args.indexOf('--at');
const only = args.filter((a, i) => !a.startsWith('--') && !(bookAt >= 0 && i === bookAt + 1) && !(atAt >= 0 && i === atAt + 1));
// The pages to draw: this folder's book.js as it is, or its shared parts around another book's pages.
let pages = readText(path.join(here, 'book.js'));
let meta = { id: 'fox-waits-for-dark', title: '小狐狸等天黑', motion: false };
if (bookDir !== here) {
  const own = readText(path.join(bookDir, 'book.js'));
  const m = own.match(/^\/\/ id: (\S+) \| title: (.+?)( \| motion)?\s*$/m);
  const from = pages.indexOf('// ---------- the pages ----------'), to = pages.indexOf('// Paints page i at scale s');
  if (!m || from < 0 || to < 0) throw new Error('book.js markers not found');
  meta = { id: m[1], title: m[2].trim(), motion: !!m[3] };
  const parts = ['动物.js', ...(meta.motion ? ['动画.js', '纸偶.js'] : [])].map(f => readText(path.join(here, f)));
  // A moving book's still pictures are moments of its pages, so it has its own renderPage.
  const render = `function renderPage(i,s=1.2,t){const b=BOOK[i],p=openPage(b.name,b.w*s),cv=makeCanvas(p.w*s,p.h*s);
 p.frame(cv.getContext('2d'),t??p.still,t??0);return cv.toDataURL('image/jpeg',.9)}
if(typeof window==='object'){window.BOOK=BOOK.map(b=>b.name);window.renderPage=renderPage;window.openPage=openPage}`;
  pages = `${pages.slice(0, from)}\n${parts.join('\n')}\n${own}\n${meta.motion ? render : pages.slice(to)}`;
}
const outDir = install ? path.resolve(root, '../public/library', meta.id) : path.join(bookDir, 'out');
const scale = install ? 1.2 : 0.6;      // 16:9 pages: 1920x1080 installed, 960x540 proofs

// ---- 1. book.html ----
const src = readText(path.join(root, 'index.html'));
const a = src.indexOf('/* ---------- random, noise, colour ---------- */');
const b = src.indexOf('/* ---------- the book ---------- */');
if (a < 0 || b < 0) throw new Error('drawing-code markers not found in ../index.html');
const core = src.slice(a, b);
// Opened by hand: every page as a picture, or, in a moving book, playing over and over.
const show = meta.motion ? `const m=document.getElementById('m');for(const name of BOOK){const f=document.createElement('figure'),cv=document.createElement('canvas');f.append(cv,Object.assign(document.createElement('figcaption'),{textContent:name}));m.append(f);
 let p=null,t0=0,on=false;cv.width=960;cv.height=540;
 new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on){if(!p){p=openPage(name,960);cv.width=960;cv.height=Math.round(960*p.h/p.w)}t0=performance.now();requestAnimationFrame(loop)}}).observe(cv);
 const loop=now=>{if(!on)return;p.frame(cv.getContext('2d'),(now-t0)/1000,now/1000);requestAnimationFrame(loop)};
 cv.onclick=e=>{const r=cv.getBoundingClientRect(),hit=p.tap((e.clientX-r.left)/r.width*p.w,(e.clientY-r.top)/r.height*p.h,(performance.now()-t0)/1000);if(!hit||hit.again)t0=performance.now()}}`
 : `const m=document.getElementById('m');let i=0;
 const next=()=>{if(i>=BOOK.length)return;const f=document.createElement('figure');f.innerHTML='<img src="'+renderPage(i,.6)+'"><figcaption>'+BOOK[i]+'</figcaption>';m.append(f);i++;setTimeout(next,0)};next()`;
const html = `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>${meta.title} · 剪纸版</title>
<style>body{margin:0;padding:24px;background:#efe6d8;font:15px/1.5 "Microsoft YaHei",sans-serif;color:#4a3b30}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:20px}figure{margin:0}img,canvas{width:100%;display:block;border-radius:8px;box-shadow:0 6px 18px rgba(60,40,20,.2)}figcaption{margin-top:6px}</style></head>
<body><main id="m"></main>
<script>
{
let W=1600,H=900;
${core}
${pages}
}
if(location.hash!=='#capture'){${show}}
</script></body></html>`;
const htmlPath = path.join(bookDir, 'book.html');
fs.writeFileSync(htmlPath, html);

// What the site loads: the same drawing code as a module, with everything this book doesn't use shaken out.
if (meta.motion && install) {
  const { minify } = createRequire(path.join(root, '../package.json'))('next/dist/compiled/terser');
  const code = `let W=1600,H=900;\n${core}\n${pages.replace(/^if\(typeof window==='object'\).*$/m, '')}\nexport{openPage as open};`;
  const out = await minify(code, { module: true, toplevel: true, compress: { passes: 2, pure_getters: true, unsafe_arrows: true }, format: { comments: false, preamble: `/* 《${meta.title}》: made by 代码绘本样张/剪纸绘本/build.mjs, don't edit */` } });
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'motion.js'), out.code + '\n');
  console.log(`motion.js  ${(out.code.length / 1024).toFixed(0)} KB`);
}

// ---- 2. headless Chrome over CDP ----
const browser = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
if (!browser) throw new Error('Chrome or Edge not found: set CHROME to the browser\'s full path');
const port = 9333 + Math.floor(Math.random() * 500);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'tpb-book-'));
const chrome = spawn(browser, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check',
  // Chrome refuses to start as root (cloud machines) with its sandbox on; it only opens our own book.html.
  ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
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
    if (frames) {
      const times = atAt < 0 ? null : args[atAt + 1].split(',').map(Number);
      const d = await evaluate(`(async()=>{const p=openPage(${JSON.stringify(name)},640),ts=${JSON.stringify(times)}||Array.from({length:12},(_,k)=>k/11*(p.still+2)),n=ts.length>4?3:Math.min(2,ts.length),h=Math.round(640*p.h/p.w),
        sheet=document.createElement('canvas'),one=document.createElement('canvas');one.width=640;one.height=h;sheet.width=n*646;sheet.height=Math.ceil(ts.length/n)*(h+6);const g=sheet.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,sheet.width,sheet.height);
        ts.forEach((t,k)=>{const x=k%n*646,y=(k/n|0)*(h+6);p.frame(one.getContext('2d'),t,t);g.drawImage(one,x,y);g.font='bold 20px sans-serif';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=4;g.strokeText(t.toFixed(2)+'s',x+8,y+h-12);g.fillText(t.toFixed(2)+'s',x+8,y+h-12)});return sheet.toDataURL('image/jpeg',.85)})()`);
      fs.writeFileSync(path.join(outDir, `${name}-frames.jpg`), Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'));
      console.log(`${name}-frames.jpg`);
      continue;
    }
    const t0 = Date.now(), d = await evaluate(`renderPage(${i},${scale})`);
    fs.writeFileSync(path.join(outDir, `${name}.jpg`), Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'));
    console.log(`${name}.jpg  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
  console.log(`-> ${outDir}`);
} finally { try { ws.close(); } catch { } chrome.kill(); }
