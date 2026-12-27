/* A moving paper-cut book as a vertical video (1080x1920): what every book's video shares. 短视频.mjs puts this after the
   book's own drawing code, inside a block of its own, followed by the book's 短视频/分镜.js, which fills in FILM.
   A frame depends only on its time, so frames can be drawn in any order, by several browsers at once.

   FILM = {clips, shots, scene, music, brand}
     clips   {name: [from, to, file]}   where each spoken line lies in the recordings (seconds)
     calls   {name: ['playMeow', 1.5]}   what to play, how loud, from sounds.ts for a clip when there are no recordings (SPOKEN is false)
     shots   [{name, dur, time, cam, lines, words, sounds, join, ...}] one after the other
               time   [[v, p], ...]  seconds of the shot -> seconds of the book's page (default: the same)
               cam    [[v, [cx, gy, z]], ...]  world x in the middle, screen y of the ground, zoom
               lines  [[v, clip, text], ...]  said and written in the sky; text '' = only said; '|' breaks the line
               words  [[v, clip, text, {x, y, size, col, rot, hold}], ...]  big sounds that jump out at a place in the world
               sounds [[v, name, loudness], ...]
               join   seconds of cross-fade from the shot before (default 0: the camera simply goes on)
     scene(c, shot, v, p, cam, T)   paints the picture */
const VW=1080,VH=1920,FPS=30;
const KID='"ZCOOL KuaiLe"',KAI='"LXGW WenKai"',CREAM='#fffaf0',TEXT='#54372a';
const FILM={};
const through=(ks,v)=>{if(!ks)return v;let i=0;while(i+2<ks.length&&v>=ks[i+1][0])i++;const[a,p]=ks[i],[b,q]=ks[i+1];return p+(q-p)*(v-a)/(b-a)};   // straight between the points, and on past the ends
const vOf=(shot,p)=>through(shot.time&&shot.time.map(([v,q])=>[q,v]),p);

// ---------- letters cut out of paper: a cream edge, a soft shadow ----------
const LETTERS=new Map();
function letter(ch,font,size,col,edge){const id=ch+font+size+col;let p=LETTERS.get(id);if(p)return p;
 const m=edge+22,cv=makeCanvas(size*1.3+2*m,size*1.4+2*m),g=cv.getContext('2d'),x=m,y=m+size*1.05;g.font=`${font===KAI?700:400} ${size}px ${font}`;const w=g.measureText(ch).width;
 g.lineJoin='round';g.lineWidth=edge*2;g.strokeStyle=CREAM;g.shadowColor='rgba(70,40,20,.34)';g.shadowBlur=12;g.shadowOffsetY=5;g.strokeText(ch,x,y);g.shadowColor='transparent';g.fillStyle=col;g.fillText(ch,x,y);
 p={cv,w,x:-m,y:-(m+size*1.05)};LETTERS.set(id,p);return p}
// One line of letters round (x, y), each popping up a moment after the one before. u: seconds since it began; out: 0..1 gone.
function writing(c,text,x,y,{font=KAI,size=80,col=TEXT,edge=13,lag=.045,rot=0,out=0,k=1}={},u=9){if(u<=0||out>=1)return;
 const ls=[...text].map(ch=>letter(ch,font,size,col,edge)),gap=font===KID?0:2,wide=ls.reduce((s,l)=>s+l.w+gap,-gap)-('，。！？：'.includes(text.at(-1))?ls.at(-1).w*.55:0);let at=-wide/2;   // a full-width mark is half empty: centre what is seen
 // the edges of all letters first, so that no edge lies on its neighbour
 c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);
 ls.forEach((l,i)=>{const a=pop(seg(u,i*lag,i*lag+.26));if(a>.02){c.save();c.globalAlpha=Math.min(1,a*2)*(1-out);c.translate(at+l.w/2,-size*.36);c.scale(a,a);c.translate(-l.w/2,size*.36);c.drawImage(l.cv,l.x,l.y);c.restore()}at+=l.w+gap});c.restore()}

// ---------- one frame ----------
const starts=()=>{let t=0;for(const s of FILM.shots){s.start=t;t+=s.dur}return t};
let OVER=null;
const paper=()=>{if(OVER)return OVER;W=VW;H=VH;S=1;Z=1;OVER=makeCanvas(VW,VH);const g=OVER.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,VW,VH);R=mul(717);seedNoise();W=VH*16/9;finish(g,{grain:.26,mottle:.07,vig:0});W=VW;
 g.globalCompositeOperation='multiply';const v=g.createRadialGradient(VW/2,VH*.47,VH*.36,VW/2,VH*.47,VH*.62);v.addColorStop(0,'rgba(255,255,255,0)');v.addColorStop(1,'rgba(96,64,40,.2)');g.fillStyle=v;g.fillRect(0,0,VW,VH);return OVER};
const toScreen=([cx,gy,z],x,y)=>[VW/2+(x-cx)*z,gy+(y-FILM.ground)*z];
function shotAt(c,shot,v,T){W=VW;H=VH;S=1;Z=1;const p=through(shot.time,v),cam=track(v,shot.cam);
 c.save();FILM.scene(c,shot,v,p,cam,T);c.restore();Z=1;
 c.drawImage((c.globalCompositeOperation='multiply',paper()),0,0);c.globalCompositeOperation='source-over';
 for(const[at,,text,o={}]of shot.words||[]){const u=v-at,hold=o.hold??1.5;if(u<=0||u>hold+.25)continue;let[x,y]=toScreen(cam,o.x,o.y);const half=(o.size||150)*[...text].length*.5+20;x=clamp(x+(o.dx||0),half,VW-half);
  writing(c,text,x,y+(o.dy||0),{font:KID,size:o.size||150,col:o.col,edge:16,lag:o.lag??.05,rot:(o.rot||0)+.03*kick(u,.1,3,4),k:1+.12*bump(u,0,.35),out:seg(u,hold,hold+.25)},u)}
 const list=(shot.lines||[]).filter(l=>l[2]);
 list.forEach(([at,,text,o={}],i)=>{const u=v-at,end=o.till??(list[i+1]?list[i+1][0]-.12:shot.dur-.12);if(u<=0||v>=end+.14)return;
  text.split('|').forEach((row,j)=>writing(c,row,VW/2,(o.y||330)+j*(o.lead||138),{size:o.size||104,out:seg(v,end,end+.14)},u-j*[...text.split('|')[0]].length*.045))});
 shot.top?.(c,v,T)}
let A=null,B=null;
function drawAt(c,T){const n=FILM.shots.length;let i=0;while(i+1<n&&T>=FILM.shots[i+1].start)i++;const s=FILM.shots[i],v=T-s.start,j=s.join||0;
 if(i&&v<j){A??=makeCanvas(VW,VH);const g=A.getContext('2d');shotAt(c,FILM.shots[i-1],v+FILM.shots[i-1].dur,T);shotAt(g,s,v,T);c.globalAlpha=v/j;c.drawImage(A,0,0);c.globalAlpha=1}
 else shotAt(c,s,v,T)}
