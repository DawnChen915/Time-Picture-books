// Makes a vertical video (1080x1920, 30 frames a second, with sound) of a moving paper-cut book, for Douyin.
//   node 短视频.mjs --book ../<folder>                   -> <folder>/<title>-抖音.mp4 and <folder>/短视频/封面.jpg
//   node 短视频.mjs --book ../<folder> --stills [2 5]    -> contact sheets of (these) shots in <folder>/out/, to check the picture
//   node 短视频.mjs --book ../<folder> --sound           -> only the sound: out/声音.wav, put into the video that is already there
// It draws the book's own pages again for a tall picture: book.html (made by build.mjs) + 竖屏.js + <folder>/短视频/分镜.js, frame by
// frame in a few headless browsers side by side. The sound is 配音.js: a music box, the site's made sounds, and the recordings in
// 短视频/朗读/ if that folder is there (it stays out of git). Without them nothing is spoken: the animals call with the site's own voices.
// Needs Chrome (as build.mjs does; CHROME is its full path) and ffmpeg ($FFMPEG, the one on the PATH, or Python's imageio-ffmpeg).
// The two typefaces (both under the SIL Open Font License) are fetched from npm once, into .drafts/fonts/.
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, '../..');
const args = process.argv.slice(2), has = a => args.includes(a);
const bookAt = args.indexOf('--book');
if (bookAt < 0) throw new Error('用法：node 短视频.mjs --book ../<书> [--stills [镜头…]] [--sound]');
const bookDir = path.resolve(here, args[bookAt + 1]), dir = path.join(bookDir, '短视频'), out = path.join(bookDir, 'out');
const only = args.filter((a, i) => !a.startsWith('--') && i !== bookAt + 1);
const read = f => fs.readFileSync(f, 'utf8').replaceAll('\r\n', '\n');
fs.mkdirSync(out, { recursive: true });
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'tpb-video-'));

// ---- the page that draws ----
// book.html again first (no page of that name, so no picture), so that it has the latest shared drawing code.
execFileSync(process.execPath, [path.join(here, 'build.mjs'), '--book', args[bookAt + 1], 'none'], { cwd: here });
const book = read(path.join(bookDir, 'book.html')), title = book.match(/<title>(.+?) · /)[1].replace(/[？?]$/, '');
const a = book.indexOf('<script>\n') + 9, b = book.indexOf("\n}\nif(location.hash!=='#capture')");
if (a < 9 || b < 0) throw new Error('the end of the drawing code was not found in book.html: has build.mjs changed?');
const board = read(path.join(dir, '分镜.js')), stage = read(path.join(here, '竖屏.js'));

const FONTS = [['ZCOOL KuaiLe', '@fontsource/zcool-kuaile@6.0.0', '400.css'], ['LXGW WenKai', 'lxgw-wenkai-webfont@1.7.0', 'lxgwwenkai-bold.css']];
const wanted = new Set([...board.replace(/\/\*[^]*?\*\//g, '') + '时光绘本AI朗读·'].filter(c => c > '~'));
const faces = FONTS.map(([family, pkg, css]) => {
  const home = path.join(repo, '.drafts/fonts', family.replace(' ', '-'));
  if (!fs.existsSync(path.join(home, 'package', css))) {
    fs.mkdirSync(home, { recursive: true });
    const tgz = execFileSync('npm', ['pack', '--silent', pkg, '--pack-destination', home], { shell: process.platform === 'win32' }).toString().trim().split(/\r?\n/).at(-1);
    execFileSync('tar', ['xzf', tgz], { cwd: home });
  }
  return [...read(path.join(home, 'package', css)).matchAll(/src:\s*url\('?([^')]+\.woff2)'?\)[^]*?unicode-range:\s*([^;}]+)/g)]
    .filter(m => { const ranges = m[2].split(',').map(r => r.trim().slice(2).split('-').map(h => parseInt(h, 16))); return [...wanted].some(c => ranges.some(([p, q = p]) => c.codePointAt() >= p && c.codePointAt() <= q)); })
    .map(m => `@font-face{font-family:"${family}";font-weight:${css.includes('bold') ? 700 : 400};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(home, 'package', m[1])).toString('base64')}) format("woff2");unicode-range:${m[2].trim()}}`).join('\n');
}).join('\n');
const spoken = path.join(dir, '朗读'), recordings = fs.existsSync(spoken) ? fs.readdirSync(spoken).filter(f => f.endsWith('.mp3')) : [];
const page = path.join(work, 'video.html');
fs.writeFileSync(page, `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>${title}</title><style>${faces}</style></head><body><canvas id="out"></canvas><script>
${book.slice(a, b)}
{const SPOKEN=${recordings.length > 0};
${stage}
${board}
 const cv=document.getElementById('out');cv.width=VW;cv.height=VH;const g=cv.getContext('2d',{willReadFrequently:true});
 window.shoot=(T,k=.95)=>{drawAt(g,T);return cv.toDataURL('image/jpeg',k)};
 window.sheetOf=(list,w)=>{const h=w*VH/VW,n=Math.min(8,list.length),s=makeCanvas(n*(w+6),Math.ceil(list.length/n)*(h+6)),q=s.getContext('2d');q.imageSmoothingQuality='high';list.forEach(([T,label],i)=>{drawAt(g,T);const x=i%n*(w+6),y=(i/n|0)*(h+6);q.drawImage(cv,x,y,w,h);q.font='bold 18px sans-serif';q.lineWidth=4;q.strokeStyle='#000';q.fillStyle='#fff';q.strokeText(label,x+6,y+h-8);q.fillText(label,x+6,y+h-8)});return s.toDataURL('image/jpeg',.85)};
 window.ready=(async()=>{for(const f of document.fonts)await f.load();const total=starts();return{total,frames:Math.round(total*FPS),fps:FPS,shots:FILM.shots.map(({name,start,dur})=>({name,start,dur})),film:{clips:FILM.clips,calls:FILM.calls,music:FILM.music,loud:FILM.loud,shots:FILM.shots.map(({dur,lines,words,sounds})=>({dur,lines,words,sounds}))}}})()}
}
</script></body></html>`);

// ---- headless Chrome over CDP ----
const browser = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
if (!browser) throw new Error("Chrome or Edge not found: set CHROME to the browser's full path");
const sleep = ms => new Promise(r => setTimeout(r, ms)), open = [];
async function tab(url) {
  const port = 9333 + Math.floor(Math.random() * 20000), profile = fs.mkdtempSync(path.join(work, 'chrome-'));
  const chrome = spawn(browser, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-component-update', '--disable-background-networking', ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), 'about:blank'], { stdio: 'ignore' });
  open.push(chrome);
  let ws;
  for (let k = 0; k < 80 && !ws; k++) { try { ws = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page')?.webSocketDebuggerUrl; } catch { } if (!ws) await sleep(250); }
  if (!ws) throw new Error('headless browser did not start');
  const s = new WebSocket(ws); await new Promise((res, rej) => { s.onopen = res; s.onerror = rej; });
  let seq = 0; const waiting = new Map();
  s.onmessage = e => { const m = JSON.parse(e.data), p = waiting.get(m.id); if (p) { waiting.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
  const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; waiting.set(id, { res, rej }); s.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable'); await send('Page.navigate', { url });
  const run = async expression => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  for (let k = 0; k < 160 && (await run('document.readyState+location.href').catch(() => '')) !== 'complete' + (await run('location.href').catch(() => '-')); k++) await sleep(100);
  for (let k = 0; k < 100 && !(await run("location.href!=='about:blank'&&document.readyState==='complete'").catch(() => false)); k++) await sleep(100);
  return { run, close: () => { s.close(); chrome.kill(); } };
}
const jpeg = d => Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
const ffmpeg = process.env.FFMPEG || (spawnSync('ffmpeg', ['-version']).status === 0 ? 'ffmpeg' : execFileSync('python', ['-c', 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'], { env: { ...process.env, PYTHONIOENCODING: 'utf-8' } }).toString('utf8').trim());

try {
  const t0 = Date.now(), first = await tab(pathToFileURL(page).href), info = await first.run('window.ready');
  if (!info) throw new Error('the page did not get ready: open it in a browser and look at the console');
  console.log(`${title}：${info.total.toFixed(1)} 秒，${info.frames} 帧，${recordings.length ? '有朗读' : '没有朗读录音，只有叫声、响声和配乐'}`);
  if (has('--stills')) {
    const shots = info.shots.filter(s => !only.length || only.includes(s.name)), jobs = shots.map(s => async t => {
      const n = 8, list = Array.from({ length: n * (s.dur > 12 ? 3 : 2) }, (_, k, m = n * (s.dur > 12 ? 3 : 2)) => { const v = Math.min(s.dur - .04, .05 + k * s.dur / (m - 1)); return [s.start + v, v.toFixed(2)]; });
      fs.writeFileSync(path.join(out, `竖屏-${s.name}.jpg`), jpeg(await t.run(`sheetOf(${JSON.stringify(list)},240)`))); console.log(`竖屏-${s.name}.jpg`);
    });
    const tabs = [first, ...await Promise.all(Array.from({ length: Math.min(3, jobs.length - 1) }, () => tab(pathToFileURL(page).href)))];
    await Promise.all(tabs.map(async t => { await t.run('window.ready.then(()=>1)'); while (jobs.length) await jobs.shift()(t); }));
  } else {
    // ---- the sound ----
    const ts = createRequire(path.join(repo, 'package.json'))('typescript'), made = ts.transpileModule(read(path.join(repo, 'src/play/sounds.ts')), { compilerOptions: { target: 'ES2022', module: 'ESNext' } }).outputText.replace(/^export /gm, '');
    const quiet = path.join(work, 'sound.html');
    fs.writeFileSync(quiet, `<!DOCTYPE html><meta charset="utf-8"><script>{let n=7;Math.random=()=>((n=n*16807%2147483647)-1)/2147483646}\n${made}\nfunction sfxInto(a,o){audio=a;out=o}\nconst PLAY={playMeow,playWoof,playBaa,playMoo,playQuack,playCluck}\n${read(path.join(here, '配音.js'))}</script>`);
    const files = Object.fromEntries(recordings.map(f => [f.slice(0, -4), fs.readFileSync(path.join(spoken, f)).toString('base64')]));
    const s = await tab(pathToFileURL(quiet).href), pcm = Buffer.from(await s.run(`mixdown(${JSON.stringify(info.film)},${JSON.stringify(files)})`), 'base64'); s.close();
    const raw = path.join(work, 'mix.pcm'), wav = path.join(work, 'mix.wav'), as = ['-f', 's16le', '-ar', '48000', '-ac', '2', '-i', raw]; fs.writeFileSync(raw, pcm);
    // two passes: measure, then one steady change of loudness for the whole film
    const LOUD = 'loudnorm=I=-15:TP=-1.5:LRA=14', m = JSON.parse(spawnSync(ffmpeg, ['-hide_banner', ...as, '-af', `${LOUD}:print_format=json`, '-f', 'null', '-']).stderr.toString().match(/\{[^{}]*\}\s*$/)[0]);
    execFileSync(ffmpeg, ['-y', '-loglevel', 'error', ...as, '-af', `${LOUD}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`, '-ar', '48000', wav]);
    console.log(`声音好了（原来 ${m.input_i} LUFS，峰值 ${m.input_tp} dB）`);
    const film = path.join(bookDir, `${title}-抖音.mp4`), join = (...picture) => { const f = path.join(work, 'film.mp4'); execFileSync(ffmpeg, ['-y', '-loglevel', 'error', ...picture, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', f]); fs.copyFileSync(f, film); };
    if (has('--sound')) { fs.copyFileSync(wav, path.join(out, '声音.wav')); if (fs.existsSync(film)) { join('-i', film); console.log(`换进了 ${film}`); } }
    else {
      fs.writeFileSync(path.join(dir, '封面.jpg'), jpeg(await first.run(`shoot(${info.shots[0].start + info.shots[0].dur - .35},.92)`)));
      // ---- every frame, in as many browsers as there are processors to spare ----
      const n = Math.max(1, Math.min(8, os.cpus().length)), each = Math.ceil(info.frames / n), parts = [];
      const tabs = [first, ...await Promise.all(Array.from({ length: n - 1 }, () => tab(pathToFileURL(page).href)))];
      let done = 0; const beat = setInterval(() => console.log(`${done}/${info.frames} 帧，${((Date.now() - t0) / 1000).toFixed(0)} 秒`), 20000);
      await Promise.all(tabs.map(async (t, i) => {
        await t.run('window.ready.then(()=>1)');
        const file = parts[i] = path.join(work, `part${i}.mp4`), enc = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(info.fps), '-c:v', 'mjpeg', '-i', '-', '-an', '-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
          '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-g', '60', file], { stdio: ['pipe', 'inherit', 'inherit'] }), closed = new Promise(r => enc.on('close', r));
        for (let f = i * each; f < Math.min(info.frames, (i + 1) * each); f++) { if (!enc.stdin.write(jpeg(await t.run(`shoot(${f / info.fps})`)))) await new Promise(r => enc.stdin.once('drain', r)); done++; }
        enc.stdin.end(); if (await closed) throw new Error('ffmpeg failed');
      }));
      clearInterval(beat);
      const list = path.join(work, 'parts.txt'); fs.writeFileSync(list, parts.map(p => `file '${p}'`).join('\n'));
      join('-f', 'concat', '-safe', '0', '-i', list);
      console.log(`${film}（${(fs.statSync(film).size / 1e6).toFixed(1)} MB），用了 ${((Date.now() - t0) / 1000).toFixed(0)} 秒`);
    }
  }
} finally { for (const c of open) c.kill(); await sleep(300); fs.rmSync(work, { recursive: true, force: true, maxRetries: 5 }); }
