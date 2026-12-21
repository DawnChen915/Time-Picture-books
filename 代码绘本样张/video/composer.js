/* Lays the four picture-book pages out as a vertical (1080x1920) voting video: one 3.5 s clip per
   style labelled A-D, short crossfades, then a 2x2 card asking viewers to vote in the comments.
   make-video.mjs inlines this after the page's drawing code, so W, H, S, R, PG and the helpers
   (makeCanvas, textures, finish, mul, seedNoise, clamp) come from index.html. */
const VW = 1080, VH = 1920, FPS = 30, SEG = 3.5, FADE = 0.4, GRID = 3, TOTAL = SEG * 4 + GRID;
const FONT = '"ZCOOL XiaoWei","KaiTi","STKaiti",serif', SANS = '"Microsoft YaHei","PingFang SC",sans-serif';
const INKC = '#2b2622', FOXC2 = '#d9692c';
// cx: centre of the 4:3 crop in page coordinates; off: animation time at the start of the clip
// (D's offset puts a shooting star about one second in).
const STY = [
  { k: 'A', n: '剪纸', cx: 800, off: 0 },
  { k: 'B', n: '水彩', cx: 620, off: 2 },
  { k: 'C', n: '油画棒', cx: 650, off: 0 },
  { k: 'D', n: '夜光', cx: 900, off: 6.1 },
];
const pages = [];
let paper = null;

async function init() {
  await Promise.race([document.fonts.load(`92px ${FONT}`), new Promise(r => setTimeout(r, 8000))]);
  S = 1.25;
  for (let i = 0; i < 4; i++) {
    const bg = makeCanvas(W * S, H * S), c = bg.getContext('2d');
    c.setTransform(S, 0, 0, S, 0, 0);
    R = mul(7919 + i * 104729 + 1); seedNoise();            // same seed as the page's first version
    const st = PG[i].paint(c) || {};
    finish(c, PG[i].fin);
    const f = makeCanvas(W * S, H * S);
    pages.push({ bg, st, f, fc: f.getContext('2d') });
  }
  paper = makeCanvas(VW, VH);
  const p = paper.getContext('2d');
  p.fillStyle = '#f4ecdf'; p.fillRect(0, 0, VW, VH);
  p.globalCompositeOperation = 'multiply';
  p.globalAlpha = .35; p.fillStyle = p.createPattern(textures().grain, 'repeat'); p.fillRect(0, 0, VW, VH); p.globalAlpha = 1;
  const g = p.createRadialGradient(540, 900, 500, 540, 960, 1250);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,85,55,.22)');
  p.fillStyle = g; p.fillRect(0, 0, VW, VH);
  p.globalCompositeOperation = 'source-over';
  p.textAlign = 'center'; p.textBaseline = 'alphabetic';
  p.fillStyle = INKC; p.font = `92px ${FONT}`; p.fillText('你更喜欢哪种画风？', 540, 330);
  p.fillStyle = '#8a6a50'; p.font = `48px ${FONT}`; p.fillText('看完在评论区投 A / B / C / D', 540, 410);
  return { frames: Math.round(TOTAL * FPS), seconds: TOTAL, font: document.fonts.check(`92px "ZCOOL XiaoWei"`) };
}

function pageFrame(i, t) {
  const P = pages[i], c = P.fc;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.drawImage(P.bg, 0, 0);
  c.setTransform(S, 0, 0, S, 0, 0);
  PG[i].anim(c, t, P.st);
  c.setTransform(1, 0, 0, 1, 0, 0);
  return P.f;
}
function pic(o, i, t, x, y, w, h, z, rad) {
  const f = pageFrame(i, t), sw = 1200 / z, sh = 900 / z, sx = clamp(STY[i].cx - sw / 2, 0, W - sw), sy = (H - sh) / 2;
  o.save(); o.shadowColor = 'rgba(60,40,20,.35)'; o.shadowBlur = 36; o.shadowOffsetY = 14;
  o.fillStyle = '#e6dccb'; o.beginPath(); o.roundRect(x, y, w, h, rad); o.fill(); o.restore();
  o.save(); o.beginPath(); o.roundRect(x, y, w, h, rad); o.clip();
  o.drawImage(f, sx * S, sy * S, sw * S, sh * S, x, y, w, h); o.restore();
}
function badge(o, x, y, r, k) {
  o.fillStyle = 'rgba(255,250,240,.94)'; o.beginPath(); o.arc(x, y, r, 0, 7); o.fill();
  o.fillStyle = INKC; o.font = `700 ${Math.round(r * 1.15)}px ${SANS}`; o.textAlign = 'center'; o.textBaseline = 'middle';
  o.fillText(k, x, y + r * .06);
}
function seg(o, i, u) {
  o.drawImage(paper, 0, 0);
  if (i < 4) {
    const st = STY[i], e = clamp(u / SEG), z = 1 + .07 * (e * e * (3 - 2 * e));
    pic(o, i, u + st.off, 40, 470, 1000, 750, z, 28);
    badge(o, 112, 542, 52, st.k);
    o.font = `84px ${FONT}`;
    const nW = o.measureText(st.n).width, gx = 540 - (150 + 24 + nW) / 2;
    o.fillStyle = FOXC2; o.beginPath(); o.arc(gx + 75, 1340, 75, 0, 7); o.fill();
    o.fillStyle = '#fff'; o.font = `700 96px ${SANS}`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(st.k, gx + 75, 1346);
    o.fillStyle = INKC; o.font = `84px ${FONT}`; o.textAlign = 'left'; o.fillText(st.n, gx + 174, 1344);
    for (let j = 0; j < 4; j++) {
      const x = 540 + (j - 1.5) * 92, y = 1478, on = j === i;
      o.fillStyle = on ? INKC : 'rgba(43,38,34,.12)'; o.beginPath(); o.roundRect(x - 36, y - 30, 72, 60, 30); o.fill();
      o.fillStyle = on ? '#fff' : '#7a6a5c'; o.font = `700 34px ${SANS}`; o.textAlign = 'center'; o.fillText(STY[j].k, x, y + 2);
    }
  } else {
    const cw = 490, ch = 367.5;
    for (let j = 0; j < 4; j++) {
      const x = 40 + (j % 2) * (cw + 20), y = 470 + Math.floor(j / 2) * (ch + 20);
      pic(o, j, u + STY[j].off + SEG, x, y, cw, ch, 1, 20);
      badge(o, x + 46, y + 46, 32, STY[j].k);
      o.font = `40px ${FONT}`;
      const tw = o.measureText(STY[j].n).width;
      o.fillStyle = 'rgba(255,250,240,.9)'; o.beginPath(); o.roundRect(x + 16, y + ch - 70, tw + 36, 54, 27); o.fill();
      o.fillStyle = INKC; o.textAlign = 'left'; o.textBaseline = 'middle'; o.fillText(STY[j].n, x + 34, y + ch - 42);
    }
    o.fillStyle = INKC; o.font = `64px ${FONT}`; o.textAlign = 'center'; o.textBaseline = 'middle';
    o.fillText('评论区告诉我：A、B、C 还是 D？', 540, 1350);
  }
}

const out = document.getElementById('out'), oc = out.getContext('2d');
const fa = makeCanvas(VW, VH), fb = makeCanvas(VW, VH);
function drawAt(T) {
  const i = Math.min(4, Math.floor(T / SEG)), u = T - i * SEG;
  seg(fa.getContext('2d'), i, u);
  if (i > 0 && u < FADE) {
    seg(fb.getContext('2d'), i - 1, u + SEG);
    oc.globalAlpha = 1; oc.drawImage(fb, 0, 0);
    oc.globalAlpha = u / FADE; oc.drawImage(fa, 0, 0); oc.globalAlpha = 1;
    oc.drawImage(fa, 0, 1250, VW, 300, 0, 1250, VW, 300);   // labels switch at the cut, only the pictures crossfade
    if (i < 4) badge(oc, 112, 542, 52, STY[i].k);
  } else oc.drawImage(fa, 0, 0);
}
window.ready = init();
window.renderFrame = f => { drawAt(f / FPS); return out.toDataURL('image/jpeg', .93); };
window.renderAt = T => { drawAt(T); return out.toDataURL('image/jpeg', .93); };
if (location.hash !== '#capture') window.ready.then(() => {
  const t0 = performance.now();
  const loop = () => { drawAt(((performance.now() - t0) / 1000) % TOTAL); requestAnimationFrame(loop); };
  loop();
});
