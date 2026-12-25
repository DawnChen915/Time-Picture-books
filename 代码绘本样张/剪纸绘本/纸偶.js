/* Paper puppets for the moving books: the little bird and the fox lying down, cut into parts that turn on their
   joints. build.mjs puts this after 动画.js. Every pose is given by numbers, so a movement is just numbers that
   change with time. FLOCK (the five birds) is in 动物.js, FOX (the fox's head) in ../index.html. */

const NIGHT='#26305f',dimmed=(q,night)=>night?mixc(q,NIGHT,night):q;
const PSH={blur:5,ox:1.5,oy:2.5,a:.3,sc:'35,30,40'},cutP=(g,d,col,o)=>pf(g,typeof d==='string'?new Path2D(d):d,col,{...PSH,...o});

// ---------- the little bird ----------
// Facing right, feet at (x,y), about 64 tall at s=1; joints: neck (10,-38), shoulder (5,-31), tail root (-22,-18).
const BIRD_BODY='M -27 -19 C -25 -38 -6 -47 10 -45 C 26 -42 32 -27 27 -14 C 21 -2 4 0 -9 -3 C -20 -6 -28 -11 -27 -19 Z';
const birdPart={
 body:[[-30,-48,33,2],(g,b)=>{cutP(g,BIRD_BODY,b.col);within(g,BIRD_BODY,()=>cutP(g,'M -16 2 C 2 0 18 -12 21 -40 L 40 -44 L 40 8 L -16 10 Z',b.belly,{blur:3,a:.2}))}],
 // three feathers, the middle one lighter
 tail:[[-36,-14,8,16],(g,b)=>{cutP(g,'M 5 -6 C -10 -9 -26 2 -31 12 C -20 13 -4 9 6 4 Z',shade(b.dk,-.12));cutP(g,'M 5 -7 C -12 -12 -30 -4 -36 4 C -24 8 -6 7 6 3 Z',b.dk);cutP(g,'M 5 -7 C -8 -13 -24 -10 -31 -5 C -20 0 -4 3 6 0 Z',mixc(b.dk,b.col,.45),{blur:3})}],
 // the wing folded against the body, and the open one pointing straight up
 wing:[[-38,-13,14,22],(g,b)=>{cutP(g,'M 5 -8 C -10 -13 -29 0 -37 16 C -27 17 -20 16 -14 14 C -12 18 -6 18 0 14 C 10 7 11 -4 5 -8 Z',b.dk);cutP(g,'M 5 -8 C -7 -12 -20 -4 -26 6 C -20 8 -15 7 -11 5 C -8 9 -2 9 3 5 C 9 1 9 -5 5 -8 Z',mixc(b.dk,b.col,.5),{blur:3,a:.22})}],
 open:[[-32,-76,24,8],(g,b)=>{cutP(g,'M -8 5 C -24 -14 -33 -42 -29 -64 C -23 -60 -18 -54 -15 -48 C -14 -57 -10 -66 -4 -72 C 1 -65 3 -57 3 -49 C 7 -54 12 -58 18 -60 C 21 -40 18 -14 9 3 Z',b.dk);cutP(g,'M -7 4 C -18 -10 -22 -26 -18 -40 C -13 -37 -10 -33 -8 -29 C -6 -36 -2 -42 2 -45 C 5 -40 7 -34 7 -28 C 9 -31 12 -34 15 -35 C 16 -22 13 -8 8 2 Z',mixc(b.dk,b.col,.5),{blur:3,a:.22})}],
 far:[[-32,-76,24,8],(g,b)=>cutP(g,'M -8 5 C -24 -14 -33 -42 -29 -64 C -23 -60 -18 -54 -15 -48 C -14 -57 -10 -66 -4 -72 C 1 -65 3 -57 3 -49 C 7 -54 12 -58 18 -60 C 21 -40 18 -14 9 3 Z',shade(b.dk,-.16))],
 crest:[[-18,-44,12,-14],(g,b)=>cutP(g,'M 3 -20 C -3 -29 -10 -33 -17 -32 C -12 -26 -7 -22 -4 -16 Z M 9 -22 C 7 -33 2 -40 -5 -42 C -3 -34 -1 -27 2 -20 Z',b.dk)],
 head:[[-14,-28,26,10],(g,b)=>{cutP(g,P(circ(5,-9,16.5,48)),b.col);g.fillStyle='rgba(240,110,100,.36)';g.beginPath();g.ellipse(8,-1.5,4.6,3,0,0,7);g.fill()}],
 beakU:[[-2,-6,20,4],(g,b)=>cutP(g,'M 0 -5 C 7 -5 13 -3 18 1 C 12 2.6 6 3 0 3 Z',b.beak,{blur:2})],
 beakL:[[-2,-4,16,6],(g,b)=>cutP(g,'M 0 -2 C 5 -1.5 10 -1 14 0 C 10 3.6 5 4.4 0 4 Z',shade(b.beak,-.15),{blur:2})],
 ball:[[-50,-54,36,4],(g,b)=>{cutP(g,'M -17 -17 C -28 -18 -39 -10 -46 -2 C -37 2 -24 0 -14 -6 Z',b.dk);const body=P(circ(0,-24,26,56));cutP(g,body,b.col);
  within(g,body,()=>cutP(g,'M -14 8 C -8 -17 12 -25 32 -19 L 36 10 Z',b.belly,{blur:3,a:.22}));cutP(g,'M -19 -31 C -11 -43 6 -38 6 -24 C 4 -11 -13 -8 -23 -15 C -18 -17 -17 -24 -19 -31 Z',b.dk);
  g.fillStyle='rgba(240,110,100,.34)';g.beginPath();g.ellipse(13,-23,4.4,2.8,0,0,7);g.fill();cutP(g,'M 21 -30 C 27 -29 31 -26 34 -23 C 29 -21 25 -20 21 -20 Z',b.beak,{blur:2});
  g.strokeStyle='#2a2028';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.arc(12,-32,4.6,.35,2.8);g.stroke()}],
};
function songbird(c,i,{x,y,s=FLOCK[i].s,rot=0,flip=false,air=false,flap=0,beak=0,blink=0,head=0,tail=0,wing=0,squash=0,legs=true,ball=false,night=0}){
 const b=Object.fromEntries(Object.entries({beak:'#f2a541',...FLOCK[i]}).map(([k,v])=>[k,typeof v==='string'?dimmed(v,night):v]));
 const part=(id,X,Y,a=0,sx=1,sy=1)=>spin(c,X,Y,a,sx,sy,()=>stamp(c,piece(`bird${i}${id}${night}`,birdPart[id][0],s,g=>birdPart[id][1](g,b))));
 const crested=(X,Y,a)=>b.crest&&part('crest',X,Y,a);
 spin(c,x,y,rot,(flip?-s:s)*(1+squash*.5),s*(1-squash),()=>{
  if(ball){crested(-8,-16,-.1);part('ball',0,0);return}
  const leg=(X,a,len)=>spin(c,X,-5,a,1,1,()=>{c.strokeStyle=dimmed('#d98a45',night);c.lineWidth=2.3;c.lineCap=c.lineJoin='round';
   c.beginPath();c.moveTo(0,0);c.lineTo(0,len);if(air){c.moveTo(-3.5,len+4);c.lineTo(0,len);c.lineTo(4.5,len+3)}else{for(const d of[-4,0,4]){c.moveTo(0,len-1);c.quadraticCurveTo(d*1.1,len,d,len+5)}}c.stroke()});
  if(air){part('far',9,-33,.42,.92,.92*(flap*.9+.1));if(legs){leg(-7,.7,8);leg(2,.55,8)}}
  part('tail',-22,-18,tail+(air?.12:0));crested(10+3*head,-38,head);part('body',0,0);
  spin(c,10,-38,head,1,1,()=>{
   if(beak>.02){c.fillStyle='#8e2f36';c.beginPath();c.moveTo(17,-9);c.lineTo(17+11,-9-6*beak);c.lineTo(17+9,-6+8*beak);c.closePath();c.fill()}
   part('beakL',19,-7,beak*.52);part('beakU',19,-9,-beak*.4);part('head',0,0);
   c.fillStyle='#2a2020';c.beginPath();c.ellipse(11,-13,3.5,Math.max(.7,3.7*(1-blink)),0,0,7);c.fill();if(blink<.4){c.fillStyle='#fff';c.beginPath();c.arc(12.3,-14.5,1.25,0,7);c.fill()}});
  if(air)part('open',3,-29,-.12,1,Math.abs(flap)<.12?.12*Math.sign(flap||1):flap);
  else{part('wing',5,-31,wing);if(legs){leg(-5,0,5);leg(8,0,5)}}
 })}

// ---------- the fox lying down ----------
/* In the units of FOX: it faces right, 400 is the ground, 200 the middle; at (x,y), flip to face left.
   up     0 the chin rests on the tail, 1 the head is raised
   tilt   turns the head (up is negative); push moves the head forward (a sneeze)
   ears   [near, far] turns each ear; eye: shut | open | tight | peek (sleepy); look moves the glint; mouth 0..1 open;
          lips, when it is closed and the head is up: smile | oh
   breath 0..1 how full its chest is; tail 0..1 lifts the tip of the tail */
const LAY={sleep:{to:[292,372],rot:.2,ear:-.38},up:{to:[326,284],rot:-.04,ear:-.06}};
const layHead=({up=0,tilt=0,push=0,breath=0})=>({to:[lerp(LAY.sleep.to[0],LAY.up.to[0],up)+push,lerp(LAY.sleep.to[1],LAY.up.to[1],up)-breath*2.2-push*-.35],rot:lerp(LAY.sleep.rot,LAY.up.rot,up)+tilt,ear:lerp(LAY.sleep.ear,LAY.up.ear,up)});
// Where a point of the head (in FOX units) is in the picture.
function foxPoint(o,[a,b]){const h=layHead(o),co=Math.cos(h.rot),si=Math.sin(h.rot),dx=a-232,dy=b-162,f=o.flip?-1:1;return[o.x+(h.to[0]+dx*co-dy*si-200)*o.s*f,o.y+(h.to[1]+dx*si+dy*co-400)*o.s]}
// The outline round two discs: a neck.
function hull([x1,y1],r1,[x2,y2],r2){const d=Math.hypot(x2-x1,y2-y1)||1,a=Math.atan2(y2-y1,x2-x1),k=Math.acos(clamp((r1-r2)/d,-1,1)),p=new Path2D();p.arc(x1,y1,r1,a+k,a-k+6.2832);p.arc(x2,y2,r2,a-k,a+k);p.closePath();return p}
const FHEAD=[150,0,372,210];
function lyingFox(c,o){const{x,y,s,flip=false,up=0,ears=[0,0],eye='shut',look=[0,0],mouth=0,lips='smile',breath=0,tail=0,nose=0,pal={},sc='45,30,25',tint=''}=o,C={...FOXC,...pal},h=layHead(o),SHF={blur:8,ox:1.5,oy:3,a:.34,sc},IN={...SHF,blur:4};
 const part=(id,box,f)=>stamp(c,piece('fox'+id+tint,box,s,f)),D=id=>new Path2D(FD[id]);
 spin(c,x,y,0,flip?-s:s,s,()=>{c.translate(-200,-400);
  const onHead=f=>spin(c,h.to[0],h.to[1],h.rot,1,1,()=>{c.translate(-232,-162);f()});
  const onEar=(px,py,a,f)=>spin(c,px,py,a,1,1,()=>{c.translate(-px,-py);f()});
  const body=()=>spin(c,200,420,0,1+breath*.006,1+breath*.024,()=>{c.translate(-200,-420);
   part('body',[56,272,372,424],g=>pf(g,new Path2D('M 64 420 C 50 340 110 284 196 280 C 270 277 326 310 342 358 C 358 380 368 402 358 420 Z'),C.fur,SHF));
   part('haunch',[62,312,212,420],g=>pf(g,new Path2D('M 72 418 C 64 350 106 316 150 322 C 194 329 212 372 200 418 Z'),C.furD,SHF))});
  if(up<.35)onHead(()=>onEar(254,88,h.ear*.9+ears[1],()=>part('ear2',[230,10,282,94],g=>pf(g,D('ear2'),C.furD,SHF))));
  body();
  // the neck grows out of the shoulders as the head comes up, with the white of the chest down its front
  if(up>.02){const n=hull([272,366],58,[h.to[0]-14,h.to[1]-14],lerp(56,40,up));pf(c,n,C.fur,SHF);within(c,n,()=>pf(c,hull([330,384],40,[h.to[0]+22,h.to[1]+6],lerp(20,26,up)),C.cream,IN))}
  if(up>=.35)onHead(()=>onEar(254,88,h.ear*.9+ears[1],()=>part('ear2',[230,10,282,94],g=>pf(g,D('ear2'),C.furD,SHF))));
  onHead(()=>{
   if(mouth>.02)spin(c,256,152,lerp(-.42,.06,mouth),1,lerp(.55,1,mouth),()=>{c.translate(-256,-152);
    part('jaw',[240,144,342,208],g=>{pf(g,new Path2D('M 256 146 C 288 156 316 174 330 194 C 312 206 270 200 244 172 Z'),C.cream,IN);pf(g,new Path2D('M 264 144 L 340 148 C 336 166 330 178 322 187 C 298 176 280 162 264 144 Z'),'#8e2f36',{...IN,blur:3});pf(g,new Path2D('M 286 158 C 300 160 316 170 321 183 C 306 180 294 172 286 158 Z'),'#ef8f8f',{...IN,blur:2,a:.2})})});
   part('head',FHEAD,g=>{pf(g,D('head'),C.fur,SHF);g.save();g.clip(D('head'));pf(g,D('cheek'),C.cream,IN);g.restore()});
   onEar(228,92,h.ear+ears[0],()=>part('ear1',[190,6,256,100],g=>{pf(g,D('ear1'),C.fur,SHF);pf(g,D('inner'),C.cream,IN);g.save();g.clip(D('ear1'));pf(g,D('eartip'),C.sock,IN);g.restore()}));
   c.fillStyle=c.strokeStyle=C.sock;c.lineCap=c.lineJoin='round';
   c.beginPath();c.arc(343+nose*1.5,143-nose*4,7.4,0,7);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(341+nose*1.5,140-nose*4,2.4,1.6,-.4,0,7);c.fill();c.fillStyle=C.sock;
   if(mouth<=.02&&up>.5){c.lineWidth=2.6;c.stroke(new Path2D(lips==='oh'?'M 337 153 C 331 157 325 158 318 156':'M 338 152 C 330 158 316 161 302 158'))}
   if(eye==='shut'){c.lineWidth=3.2;c.stroke(new Path2D('M 260 107 C 266 114 277 113 283 105'))}
   else if(eye==='tight'){c.lineWidth=4.4;c.stroke(new Path2D('M 256 97 L 281 108 L 258 119'))}
   else{const lid=eye==='peek'?.7:1;c.save();c.translate(270,108);c.scale(1,lid);c.beginPath();c.ellipse(0,0,8.6,10.4,.12,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(3+look[0]*3.4,-3.6+look[1]*3.8,2.9,2.9/lid,0,0,7);c.fill();c.restore()}
  });
  // the tail comes round in front; a paw holds it
  spin(c,96,410,-tail*.05,1,1,()=>{c.translate(-96,-410);part('tail',[24,358,400,446],g=>{const t=new Path2D('M 76 366 C 36 380 30 424 86 432 C 152 441 262 440 332 428 C 374 420 398 404 390 389 C 382 377 358 383 332 395 C 272 413 172 415 112 403 C 96 399 86 390 86 378 Z');pf(g,t,C.fur,SHF);
   g.save();g.clip(t);pf(g,new Path2D('M 322 360 C 308 376 318 388 306 402 C 318 410 306 424 316 450 L 430 452 L 430 366 Z'),C.cream,IN);g.restore()})});
  part('paw',[248,384,312,424],g=>pf(g,new Path2D('M 252 398 C 254 387 268 384 284 387 C 300 390 310 398 307 408 C 304 418 290 420 278 418 C 262 416 250 410 252 398 Z'),C.sock,IN));
 })}
