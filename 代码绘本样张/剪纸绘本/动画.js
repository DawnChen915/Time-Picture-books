/* 会动的剪纸绘本: the engine. build.mjs puts this after 动物.js for a book whose first line says "| motion".
   A moving page is a pure function of time, so any moment can be drawn on its own: the site plays it, build.mjs
   takes one moment of it as the still picture (PDF, book list, readers who turned motion off), and a contact
   sheet shows a dozen moments side by side.
   Nothing with a shadow is painted twice: every piece of paper is painted once into its own little canvas
   (piece) and from then on only moved, which is what keeps it smooth on a phone. */

// ---------- time ----------
const seg=(t,a,b)=>clamp((t-a)/(b-a));                 // 0 before a, 1 after b
const io=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,eo=k=>1-(1-k)**3,ei=k=>k*k*k;
const pop=k=>k<=0?0:k>=1?1:1+2.7*(k-1)**3+1.7*(k-1)**2;  // overshoots a little, then settles
const bump=(t,a,d)=>{const k=(t-a)/d;return k<=0||k>=1?0:Math.sin(Math.PI*k)};
const wag=(t,f,ph=0)=>Math.sin(6.2832*(t*f+ph));
// A spring let go at time a: starts at 1, swings through 0 f times a second, dies away at rate d.
const spring=(t,a,f=1.5,d=3)=>t<a?1:Math.exp(-d*(t-a))*Math.cos(6.2832*f*(t-a));
const kick=(t,a,f=1.5,d=3)=>t<a?0:Math.exp(-d*(t-a))*Math.sin(6.2832*f*(t-a));
const mix2=(p,q,k)=>[lerp(p[0],q[0],k),lerp(p[1],q[1],k)];
const bez=([a,b,d,e],k)=>{const m=1-k;return[0,1].map(j=>m*m*m*a[j]+3*m*m*k*b[j]+3*m*k*k*d[j]+k*k*k*e[j])};
// Numbers that move from one pose to the next: track(t,[[t0,[..]],[t1,[..]],...]) eases between them, and rests before, after and where two are equal.
const track=(t,ks)=>{let i=0;while(i+1<ks.length&&t>=ks[i+1][0])i++;if(i+1>=ks.length||t<=ks[i][0])return ks[i][1];const k=io(seg(t,ks[i][0],ks[i+1][0]));return ks[i][1].map((v,j)=>lerp(v,ks[i+1][1][j],k))};
// The same number between 0 and 1 for the same i and salt: chance that doesn't change from one moment to the next.
const luck=(i,salt=0)=>{const v=Math.sin(i*127.1+salt*311.7+1.3)*43758.5453;return v-Math.floor(v)};
// A blink now and then, each creature at its own times: 0 open, 1 shut.
const blinkAt=(T,i)=>{const P=3.1+(i*.77)%1.9,k=(T+i*1.37)%P;return bump(k,P-.22,.2)};

// ---------- pieces ----------
let Z=1;                                                // zoom of the camera in use
const PIECES=new Map(),SHEETS=new Map();
const seedOf=s=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.codePointAt(0),16777619);return h>>>0};
// One piece of paper in its own units, box [x0,y0,x1,y1], shown at scale k. paint(g) must not depend on time.
function piece(key,[x0,y0,x1,y1],k,paint){const q=S*Z*k,id=key+'@'+q.toFixed(3);let p=PIECES.get(id);if(p)return p;
 const m=16/(Z*k)+2,cv=makeCanvas(Math.ceil((x1-x0+2*m)*q),Math.ceil((y1-y0+2*m)*q)),g=cv.getContext('2d'),R0=R;
 g.setTransform(q,0,0,q,(m-x0)*q,(m-y0)*q);R=mul(seedOf(key));paint(g);R=R0;
 if(PIECES.size>700)PIECES.clear();
 p={cv,x:x0-m,y:y0-m,w:cv.width/q,h:cv.height/q};PIECES.set(id,p);return p}
const stamp=(c,p)=>c.drawImage(p.cv,p.x,p.y,p.w,p.h);
// Draw f with the origin moved to (x,y), turned and scaled.
function spin(c,x,y,rot,sx,sy,f){c.save();c.translate(x,y);if(rot)c.rotate(rot);if(sx!==1||sy!==1)c.scale(sx,sy);f();c.restore()}
// A whole-picture sheet (the backdrop, the paper grain); the last few are kept, so pages that share one share the work.
function sheet(key,paint){const id=`${key}@${W}x${S.toFixed(3)}`;let cv=SHEETS.get(id);
 if(!cv){cv=makeCanvas(W*S,H*S);const g=cv.getContext('2d');g.setTransform(S,0,0,S,0,0);paint(g)}
 SHEETS.delete(id);SHEETS.set(id,cv);if(SHEETS.size>6)SHEETS.delete(SHEETS.keys().next().value);return cv}
// The camera: the corner of the world at the top left of the picture, and the zoom.
function camera(c,{x=0,y=0,z=1}={}){c.scale(z,z);c.translate(-x,-y);Z=z}
// A soft shadow on the ground. (The one in book.js needs canvas filters, which Safari doesn't have.)
function shadowOn(c,x,y,w,h,col,a){spin(c,x,y,0,w,h,()=>{const g=c.createRadialGradient(0,0,.35,0,0,1);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(-1,-1,2,2)})}

// ---------- pages ----------
/* An entry of BOOK that moves: {name, w, seed, fin, back:[key, paint], still, make}
   back   the part that never moves, painted once; pages with the same key share it
   make() -> {draw(c,t,T), tap(x,y,t)}: t is seconds since the page was opened, T a clock that runs on across pages
             (clouds, breathing), so turning the page doesn't make them jump
   still  the t that becomes the still picture */
function openPage(name,px){const b=BOOK.find(b=>b.name===name),s=px/b.w;
 const use=()=>{W=b.w;H=900;S=s;Z=1};use();
 const seeded=f=>g=>{R=mul(b.seed);seedNoise();f(g)};
 const over=sheet('grain'+JSON.stringify(b.fin),seeded(g=>{g.fillStyle='#fff';g.fillRect(0,0,W,H);finish(g,b.fin)}));
 const back=sheet(b.back[0],seeded(b.back[1])),play=b.make();
 return{w:b.w,h:H,still:b.still,
  frame(c,t,T=0){use();c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(back,0,0);c.setTransform(S,0,0,S,0,0);
   c.save();play.draw(c,t,T);c.restore();
   c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';c.drawImage(over,0,0);c.restore()},
  // What a tap at (x,y) (picture units) sets off: {sound, delay, again} or null.
  tap(x,y,t){use();return play.tap?play.tap(x,y,t):null}}}
