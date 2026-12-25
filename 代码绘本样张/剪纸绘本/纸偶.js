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
function songbird(c,i,{x,y,s=FLOCK[i].s,rot=0,flip=false,air=false,flap=0,beak=0,blink=0,head=0,tail=0,wing=0,squash=0,legs=true,ball=false,night=0,tongue=false}){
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
   if(beak>.02){c.fillStyle='#8e2f36';c.beginPath();c.moveTo(17,-9);c.lineTo(17+11,-9-6*beak);c.lineTo(17+9,-6+8*beak);c.closePath();c.fill();if(tongue){c.fillStyle='#f0908f';c.beginPath();c.ellipse(21,-5.4+2.4*beak,5.4,1.7+.7*beak,.16+.36*beak,0,7);c.fill()}}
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
  spin(c,96,410,-tail*.05,1,1,()=>{c.translate(-96,-410);part('tail',[24,358,400,446],g=>{const t=new Path2D('M 76 366 C 36 380 30 424 86 432 C 152 441 262 440 332 428 C 374 420 398 404 390 389 C 382 377 358 383 332 395 C 272 413 172 415 112 403 C 96 399 86 390 86 378 Z');pf(g,t,C.tail||C.fur,SHF);
   g.save();g.clip(t);pf(g,new Path2D('M 322 360 C 308 376 318 388 306 402 C 318 410 306 424 316 450 L 430 452 L 430 366 Z'),C.cream,IN);g.restore()})});
  part('paw',[248,384,312,424],g=>pf(g,new Path2D('M 252 398 C 254 387 268 384 284 387 C 300 390 310 398 307 408 C 304 418 290 420 278 418 C 262 416 250 410 252 398 Z'),C.sock,IN));
 })}


// ---------- limbs, faces and voices that move ----------
const tinted=(night,f)=>night?g=>{f(g);g.globalCompositeOperation='source-atop';g.fillStyle=rgba(NIGHT,night);g.fillRect(-4000,-4000,8000,8000);g.globalCompositeOperation='source-over'}:f;
// limb() for a strip that bends: its shadow is a few pale wider strokes, because a blur every frame is slow on a phone.
function reach(c,d,w,col,{sc=CSH.sc,a=.34}={}){const p=typeof d==='string'?new Path2D(d):d;c.save();c.lineCap=c.lineJoin='round';c.translate(1.2,2.2);for(const[e,k]of[[8,.16],[4.5,.22],[1.5,.34]]){c.strokeStyle=`rgba(${sc},${a*k})`;c.lineWidth=w+e;c.stroke(p)}c.translate(-1.2,-2.2);c.strokeStyle=col;c.lineWidth=w;c.stroke(p);c.restore()}
// eyePair() with lids: blink 0 open .. 1 shut, and nothing in it that needs a blur.
function eyesOf(c,type,dx,y,r=5.6,[lx,ly]=[0,0],blink=0,x0=0,night=0){
 if(type!=='open'&&type!=='wide')return eyePair(c,type,dx,y,r,[0,0],x0);
 const up=1-blink;if(up<.2)return eyePair(c,'shut',dx,y+r*.2,r,[0,0],x0);
 both(sd=>spin(c,x0+sd*dx,y,0,1,up,()=>{if(type==='wide'){c.fillStyle='rgba(35,30,40,.16)';c.fill(el(.6,1.2,r*2.14));c.fillStyle=dimmed('#fffdf6',night);c.fill(el(0,0,r*2))}
  c.fillStyle=INK;c.fill(el(lx*r,ly*r,r));c.fillStyle=dimmed('#ffffff',night);c.fill(el(lx*r+r*.35,ly*r-r*.38,r*.34))}))}
// mouthAt() that opens: say 0 closed (drawn as type) .. 1 wide open.
function lipsAt(c,type,x,y,w=10,say=0){if(type==='open')say=Math.max(say,.5);if(type==='big')say=1;
 if(say<=.04){if(type==='o'){c.fillStyle='#8e2f36';c.fill(el(x,y+w*.6,w*.55,w*.7))}else mouthAt(c,type,x,y,w);return}
 const k=lerp(.75,1.75,say),h=w*lerp(.5,2.5,say),p=new Path2D(`M ${x-w*k} ${y} Q ${x} ${y+w*.3} ${x+w*k} ${y} C ${x+w*k*1.05} ${y+h} ${x-w*k*1.05} ${y+h} ${x-w*k} ${y} Z`);
 c.fillStyle='#8e2f36';c.fill(p);within(c,p,()=>{c.fillStyle='#ee8b8b';c.fill(el(x,y+h*.8,w*k*.62,h*.36))})}
// A voice: paper arcs that open out of a mouth, pointing along angle a. u: seconds since it started, len: how long it lasts.
function voiceAt(c,x,y,a,col,u,{s=1,len=.7,n=3}={}){if(u<=0||u>=len+.35)return;spin(c,x,y,a,s,s,()=>{for(let i=0;i<n;i++){const r=26+i*24,h=.62-i*.05,k=pop(seg(u,i*.09,i*.09+.2))*(1-seg(u,len,len+.3));if(k<=.02)continue;c.globalAlpha=Math.min(1,k);reach(c,`M ${Math.cos(-h*k)*r} ${Math.sin(-h*k)*r} A ${r} ${r} 0 0 1 ${Math.cos(h*k)*r} ${Math.sin(h*k)*r}`,9-i,col,{a:.24})}c.globalAlpha=1})}

// ---------- critter() with joints ----------
/* The animals of 动物.js, cut into parts: same numbers as critter(), plus
   say 0..1 how far the mouth is open; blink 0..1; ears [left, right] turn outwards; tail turns; squash 0 none .. 1 flat
   (below 0: stretched); breath 0..1; maw(c) draws a mouth of its own (it moves with the head), grip(c) something the paws in front
   (front) close round, hold(c) something over everything; sag [left, right] how far the elbow hangs; step [left, right] how high each foot is lifted (pose 'stand'); night 0..1 dims it.
   An arm never gets longer than ARM: a hand that is asked too far stops short. handOf() says where a hand really is. */
const EARAT={bear:[38,-164],rabbit:[24,-172],cat:[34,-156],squirrel:[34,-160],fox:[36,-154],mouse:[38,-162],hippo:[38,-172],pig:[36,-160],cow:[48,-152],dog:[42,-164]};
const TAILAT={rabbit:[38,-20],cat:[38,-16],dog:[38,-18],cow:[42,-24],squirrel:[34,-12],fox:[36,-22],mouse:[40,-12]};
const ARM=88,armTo=(sd,h,len=ARM)=>{const sx=sd*38,sy=-84,k=Math.min(1,len/(Math.hypot(h[0]-sx,h[1]-sy)||1));return[sx+(h[0]-sx)*k,sy+(h[1]-sy)*k]};
// A point of the animal (its own units) in the picture; head: it moves with the head.
function critterPoint(o,[a,b],head=false){const{x,y,s=1,flip=false,rot=0,squash=0,breath=0,tilt=0,nod=0,pose='sit'}=o;
 if(head){const co=Math.cos(tilt),si=Math.sin(tilt),v=b+100;[a,b]=[a*co-v*si,a*si+v*co-100+nod]}
 if(pose==='stand')b-=24;a*=(flip?-s:s)*(1+squash*.5);b*=s*(1-squash)*(1+breath*.012);const co=Math.cos(rot),si=Math.sin(rot);return[x+a*co-b*si,y+a*si+b*co]}
const handOf=(o,sd)=>critterPoint(o,armTo(sd,sd<0?o.L||[-34,-44]:o.R||[34,-44]));
function puppet(c,o){
 const{kind,x,y,s=1,flip=false,rot=0,squash=0,tilt=0,nod=0,eyes='open',blink=0,look=[0,0],mouth,say=0,mw=10,pose='sit',L=[-34,-44],R=[34,-44],front=false,top=null,pants=null,wear,hold,grip,maw,cheeks=true,pal={},tail=0,sag=[0,0],ears=[0,0],breath=0,step=[0,0],night=0,legs=true}=o,
  k={...KIND[kind],...pal},H0=k.head||HEAD,up=pose==='stand'?-24:0,id=['critter',kind,pose==='bust'?'bust':'',top,pants,cheeks,night,...Object.values(pal)].join('|');
 const part=(name,box,f)=>stamp(c,piece(id+name,box,s,tinted(night,f)));
 const arm=(sd,h)=>{if(!h)return;h=armTo(sd,h);const sx=sd*38,sy=-84,mx=(sx+h[0])/2+sd*(Math.abs(h[1]-sy)<30?6:14),my=(sy+h[1])/2+4+sag[sd<0?0:1];
  reach(c,`M ${sx} ${sy} Q ${mx} ${my} ${h[0]} ${h[1]}`,21,dimmed(top||k.fur,night));if(top||k.hand)spin(c,h[0],h[1],0,1,1,()=>part('hand',[-13,-13,13,13],g=>cut(g,el(0,0,11.5),k.hand||k.fur,{blur:3})))};
 c.save();c.translate(x,y);c.rotate(rot);c.scale((flip?-s:s)*(1+squash*.5),s*(1-squash)*(1+breath*.012));
 if(pose==='stand'&&legs)both(sd=>spin(c,0,-16*step[sd<0?0:1],0,sd,1,()=>part('leg',[4,-56,50,6],g=>{limb(g,'M 22 -40 L 22 -12',27,pants||k.fur);cut(g,el(25,-7,21,10),k.foot||k.dk)})));
 c.translate(0,up);
 if(k.tail&&tail!==null){const[a,b]=TAILAT[kind];spin(c,a,b,tail,1,1,()=>{c.translate(-a,-b);part('tail',[16,-172,142,22],g=>k.tail(g,k))})}
 part('body',[-78,-124,78,14],c=>{
  if(k.wool){const p=new Path2D();blob(p,0,-52,60,13,.3);cut(c,p,k.fur)}else{cut(c,BODY,k.fur);within(c,BODY,()=>{if(k.body)k.body(c,k);cut(c,el(0,-38,33,40),k.belly,{blur:3,a:.16});
   if(pants)cut(c,'M -70 -34 L 70 -34 L 70 20 L -70 20 Z',pants,{blur:3,a:.2});if(top)cut(c,pose==='bust'?'M -70 -120 L 70 -120 L 70 20 L -70 20 Z':'M -70 -120 L 70 -120 L 70 -26 Q 0 -18 -70 -26 Z',top,{blur:4,a:.25})})}});
 if(wear)wear(c,k);
 if(pose==='sit'&&legs)both(sd=>spin(c,0,-10*step[sd<0?0:1],0,sd,1,()=>part('foot',[8,-26,60,6],g=>{cut(g,el(33,-10,22,13,.12),k.foot||k.fur);if(!k.foot)cut(g,el(35,-9,10,6.5),k.belly,{blur:2,a:.15})})));
 if(!front){arm(-1,L);arm(1,R)}
 c.save();c.translate(0,-100+nod);c.rotate(tilt);c.translate(0,100);
 // each ear is the half of the drawing on its own side, so it can turn by itself; a cow's horns stay where they are
 const inner=kind==='cow'?43.5:0,half=(sd,name,f)=>{const[a,b]=EARAT[kind];spin(c,sd*a,b,sd*ears[sd<0?0:1],1,1,()=>{c.translate(-sd*a,-b);part(name+sd,sd<0?[-120,-284,-inner,-84]:[inner,-284,120,-84],g=>{g.save();g.beginPath();g.rect(sd<0?-400:inner,-600,400-inner,900);g.clip();f(g);g.restore()})})};
 if(kind==='sheep')part('back',[-92,-214,92,-70],g=>k.back(g,k));
 else if(kind!=='dog'){if(inner)part('horns',[-46,-212,46,-160],g=>{g.save();g.beginPath();g.rect(-inner,-600,2*inner,900);g.clip();k.back(g,k);g.restore()});both(sd=>half(sd,'ear',g=>k.back(g,k)))}
 part('head',[-72,-194,72,-78],g=>{cut(g,H0,k.hcol||k.fur);k.face(g,k,H0);if(cheeks)blush(g,kind==='sheep'?26:kind==='hippo'?44:38,k.eyeY+(kind==='hippo'?14:18))});
 if(k.whiteEye&&eyes==='open')eyesOf(c,'wide',23,k.eyeY,4.6,look,blink,0,night);else eyesOf(c,eyes,kind==='sheep'?17:23,k.eyeY,5.6,look,blink,0,night);
 if(maw)maw(c,k);else lipsAt(c,mouth||k.mouth||'smile',0,k.mouthY,mw,say);
 if(k.front){if(kind==='dog')both(sd=>half(sd,'ear',g=>k.front(g,k)));else part('front',[-40,-212,40,-138],g=>k.front(g,k))}
 c.restore();
 if(grip)grip(c,k);
 if(front){arm(-1,L);arm(1,R)}
 if(hold)hold(c,k);
 c.restore()}

// ---------- the hen, the duckling and the chick, with joints ----------
// Walking birds: `walk` counts steps (it runs on while they walk and stands still when they stop), so feet and head move together.
const birdLegs=(c,X,h,w,col,walk,air=0)=>both(sd=>{const u=wag(walk,.5,sd<0?0:.5),lift=Math.max(0,wag(walk,.5,(sd<0?0:.5)+.25)),a=walk?u*.42*(1-air)+air*.7:air*.7;spin(c,X+sd*(air?7:12),-h,a,1,1,()=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';const y=h-2-(walk?lift*h*.34:0);
 c.beginPath();c.moveTo(0,0);c.lineTo(0,y);c.moveTo(-w*1.8,y+2);c.lineTo(0,y-w*.8);c.lineTo(w*2.2,y+2);c.stroke()})});
/* hen() of 动物.js: side view facing right, feet at (x,y), about 185 tall.
   head turns the neck (down is positive), look moves the eye, say 0..1 opens the beak, wing 0 folded .. 1 lifted, flap -1..1 beats both
   wings (null: folded), air 0..1 legs trail, sit: no legs, worm: it holds one. henWing() is the wing that goes round somebody:
   draw it after them, k 0 lifted .. 1 round them. */
const HENC={col:'#fff8ea',dk:'#e9d3b2',wg:'#f0dcbc',red:'#dd4f45',leg:'#ee9a35'};
function henny(c,o){const{x,y,s=1,flip=false,rot=0,squash=0,breath=0,walk=0,head=0,look=0,say=0,blink=0,eyes='open',wing=0,flap=null,air=0,tail=0,sit=false,worm=0,folded=true}=o,
 part=(n,box,f,k=s)=>stamp(c,piece('hen'+n,box,k,f)),{col,dk,wg,red,leg}=HENC;
 spin(c,x,y,rot,(flip?-s:s)*(1+squash*.5),s*(1-squash)*(1+breath*.012),()=>{
  if(flap!=null)spin(c,22,-84,.25,1,.25+.8*flap,()=>part('far',[-96,-100,16,14],g=>cut(g,'M 6 8 C -30 -8 -78 -34 -90 -92 C -58 -92 -8 -66 12 -14 Z',shade(wg,-.1),{blur:4})));
  if(!sit)birdLegs(c,4,26,5,leg,walk,air);
  spin(c,-40,-84,tail,1,1,()=>part('tail',[-60,-78,28,16],g=>{g.translate(40,84);cut(g,'M -46 -74 C -86 -92 -104 -132 -92 -150 C -78 -142 -72 -134 -66 -126 C -66 -142 -58 -156 -46 -158 C -36 -130 -30 -108 -20 -92 Z',dk)}));
  part('body',[-82,-116,80,-14],g=>cut(g,'M -76 -84 C -44 -66 -16 -80 2 -100 C 26 -112 58 -112 68 -92 C 80 -54 56 -20 0 -18 C -48 -18 -80 -48 -76 -84 Z',col));
  spin(c,36,-92,head,1,1,()=>{c.translate(-36,92);
   part('comb',[20,-184,74,-144],g=>cut(g,'M 26 -154 C 22 -172 34 -180 40 -170 C 44 -184 58 -182 56 -168 C 66 -174 74 -164 66 -152 Z',red,{blur:4}));
   if(worm>0)spin(c,93,-130,.12*Math.sin(worm*9),1,1,()=>part('worm',[-14,-6,14,44],g=>limb(g,'M 0 0 C 8 10 -8 18 2 28 C 8 34 4 38 0 42',7.5,'#e58a86',{blur:3})));
   spin(c,72,-130,say*.42,1,1,()=>part('low',[-6,-8,26,12],g=>cut(g,'M -2 -4 L 22 1 L -2 8 Z','#d98528',{blur:3})));
   spin(c,72,-133,-say*.36,1,1,()=>part('up',[-6,-12,30,8],g=>cut(g,'M -2 -9 L 25 2 L -2 6 Z','#f0a13c',{blur:3})));
   part('neck',[0,-164,82,-62],g=>{cut(g,'M 6 -96 C 8 -140 24 -160 48 -160 C 74 -158 82 -134 73 -112 C 74 -94 72 -82 62 -76 C 40 -66 10 -72 6 -96 Z',col,{blur:4,a:.16});g.fillStyle='rgba(238,110,100,.3)';g.fill(el(48,-124,7,4.6))});
   part('wattle',[58,-126,78,-98],g=>cut(g,el(68,-112,7,11),red,{blur:3}));
   if(eyes==='open'&&blink<.7){spin(c,56,-138+look*2,0,1,1-blink,()=>{c.fillStyle=INK;c.fill(el(0,0,4.8));c.fillStyle='#fff';c.fill(el(1.6,-2,1.6))})}else pen(c,eyes==='happy'?'M 49 -135 Q 55 -143 61 -135':'M 49 -139 Q 55 -133 61 -139',3)});
  if(flap!=null)spin(c,16,-78,.1,1,.25+.85*flap,()=>part('open',[-100,-104,18,16],g=>{cut(g,'M 10 10 C -30 -4 -80 -34 -94 -96 C -60 -96 -6 -68 14 -14 Z',wg);cut(g,'M 8 8 C -22 -2 -52 -24 -62 -62 C -38 -62 0 -46 10 -10 Z',col,{blur:3,a:.2})}));
  else if(folded)spin(c,16,-70,wing*.7,1,1,()=>part('wing',[-74,-24,14,34],g=>{g.translate(-16,70);cut(g,'M -48 -78 C -30 -92 14 -84 22 -60 C 10 -36 -30 -34 -46 -52 C -54 -60 -54 -70 -48 -78 Z',wg,{blur:4,a:.22})}));
 })}
const henWing=(c,o,k)=>spin(c,o.x,o.y,o.rot||0,(o.flip?-1:1)*o.s*(1+(o.squash||0)*.5),o.s*(1-(o.squash||0)),()=>spin(c,-26,-66,lerp(-1.15,0,k),1,1,()=>stamp(c,piece('henhug',[-16,-34,118,36],o.s,g=>{g.translate(26,66);cut(g,'M -30 -84 C -2 -98 60 -92 84 -64 C 92 -50 80 -40 64 -40 C 40 -32 -6 -34 -28 -52 C -38 -62 -38 -76 -30 -84 Z',HENC.wg,{blur:7,a:.3})}))));
// A point of the hen (its own units, facing right) in the picture; with the head when head is true.
function henPoint(o,[a,b],head=false){const{x,y,s=1,flip=false,rot=0,squash=0}=o;if(head){const h=o.head||0,co=Math.cos(h),si=Math.sin(h),u=a-36,v=b+92;[a,b]=[36+u*co-v*si,-92+u*si+v*co]}a*=(flip?-s:s)*(1+squash*.5);b*=s*(1-squash);const co=Math.cos(rot),si=Math.sin(rot);return[x+a*co-b*si,y+a*si+b*co]}

// duck() of 动物.js: side view facing right, feet at (x,y), about 145 tall. wing 0 folded .. 1 lifted; tail turns.
function duckling(c,o){const{x,y,s=1,flip=false,rot=0,squash=0,breath=0,walk=0,head=0,look=0,say=0,blink=0,eyes='open',wing=0,tail=0,sit=false}=o,part=(n,box,f)=>stamp(c,piece('duckling'+n,box,s,f)),col='#f7cf4f',dk='#e0ab2c';
 spin(c,x,y,rot,(flip?-s:s)*(1+squash*.5),s*(1-squash)*(1+breath*.012),()=>{
  if(!sit)both(sd=>{const u=walk?wag(walk,.5,sd<0?0:.5):0,l=walk?Math.max(0,wag(walk,.5,(sd<0?0:.5)+.25)):0;spin(c,4+sd*11,-22,u*.4,1,1,()=>{c.translate(0,-l*6);part('foot',[-10,-2,26,24],g=>{limb(g,'M 0 2 L 0 16',6,'#ee8a35');cut(g,'M -8 22 L 0 12 L 18 22 Z','#ee8a35',{blur:2})})})});
  part('body',[-70,-112,60,-8],g=>cut(g,'M -66 -72 C -60 -52 -44 -50 -30 -56 C -8 -62 2 -76 4 -94 C 14 -104 40 -106 52 -94 C 52 -82 62 -56 50 -30 C 38 -12 -18 -8 -42 -24 C -58 -34 -66 -52 -66 -72 Z',col));
  spin(c,28,-94,head,1,1,()=>{c.translate(-28,94);
   spin(c,52,-110,say*.36,1,1,()=>part('low',[-6,-6,36,10],g=>cut(g,'M -2 0 C 10 -2 22 -2 32 2 C 22 8 8 9 -2 7 Z','#d9742a',{blur:3})));
   spin(c,52,-112,-say*.3,1,1,()=>part('up',[-6,-10,40,10],g=>cut(g,'M -2 -7 C 12 -6 26 0 34 5 C 22 8 8 8 -2 7 Z','#ee8a35',{blur:3})));
   part('head',[-8,-160,64,-78],g=>{cut(g,'M 20 -140 C 16 -154 26 -158 32 -152 C 32 -148 30 -144 28 -140 Z',col,{blur:3});cut(g,el(28,-112,33,31),col,{blur:4,a:.2});g.fillStyle='rgba(238,110,100,.32)';g.fill(el(33,-103,7,4.6))});
   if(eyes==='open'&&blink<.7)spin(c,39+look,-117,0,1,1-blink,()=>{c.fillStyle=INK;c.fill(el(0,0,5));c.fillStyle='#fff';c.fill(el(2,-2,1.7))});else pen(c,eyes==='happy'?'M 33 -114 Q 39 -122 45 -114':'M 33 -118 Q 39 -112 45 -118',3)});
  spin(c,14,-50,wing*.9,1,1,()=>part('wing',[-58,-22,12,28],g=>{g.translate(-14,50);cut(g,'M -34 -56 C -18 -66 16 -58 20 -40 C 10 -24 -20 -24 -34 -40 C -40 -46 -40 -52 -34 -56 Z',dk,{blur:4,a:.22})}));
 })}

/* chick() of 动物.js: front view, feet at (x,y), about 105 tall. wings 0 down .. 1 up; hat(c) is drawn on its head and moves with it
   (origin: the top of the head). */
function peep(c,o){const{x,y,s=1,rot=0,squash=0,breath=0,say=0,blink=0,eyes='open',look=[0,0],wings=0,feet=true,hat,step=[0,0]}=o,part=(n,box,f)=>stamp(c,piece('peep'+n,box,s,f));
 spin(c,x,y,rot,s*(1+squash*.5),s*(1-squash)*(1+breath*.016),()=>{
  if(feet)both(sd=>spin(c,sd*13,-10-6*step[sd<0?0:1],0,1,1,()=>part('foot',[-12,-4,12,14],g=>pen(g,'M 0 0 L 0 9 M -7 10 L 0 6 L 7 10',3.6,'#ee8a35'))));
  if(!hat)part('tuft',[-30,-116,30,-84],g=>{for(const t of[-.35,0,.35])cut(g,`M ${t*10-4} -92 Q ${t*40} -112 ${t*52} -110 Q ${t*30+3} -100 ${t*10+4} -90 Z`,'#f7cf4f',{blur:2})});
  part('body',[-46,-98,46,-4],g=>{cut(g,el(0,-51,43,43),'#fbd95f');cut(g,el(0,-34,28,24),'#fdeaa0',{blur:3,a:.15});blush(g,27,-52,7,4.6)});
  both(sd=>spin(c,sd*36,-58,0,sd,1,()=>spin(c,0,0,lerp(.95,-.35,wings),1,1,()=>part('wing',[-8,-16,50,22],g=>cut(g,'M -2 -4 C 14 -16 36 -16 45 -8 C 38 8 18 20 0 16 Z','#f2bf3e',{blur:3})))));
  eyesOf(c,eyes,17,-64,5,look,blink);
  spin(c,0,-52,0,1,1,()=>{if(say>.05){c.fillStyle='#8e2f36';c.fill(el(0,1,7,2+7*say))}
   spin(c,0,1+say*5,0,1,1,()=>part('low',[-12,-4,12,14],g=>cut(g,'M -8 -1 L 0 9 L 8 -1 L 0 1 Z','#d9742a',{blur:2})));
   spin(c,0,-say*3,0,1,1-.15*say,()=>part('up',[-12,-14,12,8],g=>cut(g,'M -10 -3 L 0 -11 L 10 -3 L 0 3 Z','#ee8a35',{blur:2})))});
  if(hat)spin(c,0,-88,0,1,1,()=>hat(c));
 })}

// ---------- the crocodile ----------
/* It sits up; its head is in profile and faces right, feet at (x,y), about 215 tall; the snout reaches 185 to the right of x.
   gape 0 shut .. 1 wide open; R: its hand; puff 0..1 full cheeks; look, blink, breath; grip(c): something its paw closes round.
   layer: 'back' everything behind somebody in its mouth, 'front' the jaws and what is in front of them; nothing: both.
   9 teeth above and 9 below. crocJaw() says where a point of a jaw is: a along it from the hinge, b off it. */
const CROC={g:'#6aa86c',dk:'#4d8a57',lt:'#e7e8b4',hinge:[6,-144],up:-.36,dn:.34};
const crocJaw=({gape=0,nod=0},upper,a,b=0)=>{const r=(upper?CROC.up:CROC.dn)*gape+nod;return[CROC.hinge[0]+Math.cos(r)*a-Math.sin(r)*b,CROC.hinge[1]+Math.sin(r)*a+Math.cos(r)*b]};
const crocPoint=({x,y,s=1,flip=false},[a,b])=>[x+(flip?-s:s)*a,y+s*b];
function crocky(c,o,layer){const{x,y,s=1,flip=false,rot=0,squash=0,breath=0,gape=0,nod=0,eyes='open',blink=0,look=[.4,0],R=[62,-70],puff=0,grip}=o,{g:G,dk,lt,hinge:[px,py]}=CROC,part=(n,box,f)=>stamp(c,piece('croc'+n,box,s,f));
 spin(c,x,y,rot,(flip?-s:s)*(1+squash*.4),s*(1-squash)*(1+breath*.01),()=>{
  if(layer!=='front'){
   part('body',[-78,-206,62,8],c=>{cut(c,BODY,G);within(c,BODY,()=>{cut(c,el(16,-40,34,44),lt,{blur:3,a:.16});for(const t of[-66,-48,-30,-12])pen(c,`M -12 ${t} Q 16 ${t+7} 46 ${t}`,2,'rgba(90,110,60,.28)')});both(sd=>cut(c,el(sd*30+6,-10,25,12),dk));
    for(const[a,b]of[[-50,-150],[-54,-122],[-52,-92],[-54,-62]])cut(c,`M ${a+8} ${b-14} L ${a-14} ${b} L ${a+8} ${b+13} Z`,dk,{blur:3});cut(c,'M -46 -160 C -46 -196 0 -204 26 -190 L 34 -120 C 30 -96 -40 -90 -46 -120 Z',G)});
   if(gape>.06){const q=[crocJaw(o,true,-2),crocJaw(o,true,150,-4),crocJaw(o,false,146,4)],p=new Path2D(`M ${q[0]} L ${q[1]} L ${q[2]} Z`);c.fillStyle='#8e2f36';c.fill(p);within(c,p,()=>{const t=crocJaw(o,false,64,-9);c.fillStyle='#ee8b8b';c.fill(el(t[0],t[1],62,14,CROC.dn*gape+nod))})}}
  if(layer==='back')return;
  spin(c,px,py,CROC.dn*gape+nod,1,1,()=>part('low',[-34,-26,188,46],g=>{for(let i=0;i<9;i++)cut(g,`M ${24+i*16} -3 l 14 0 l -7 -18 Z`,'#fffdf6',{blur:1.5,a:.25});cut(g,'M -30 -6 L 168 -4 C 186 0 184 24 166 26 C 110 36 20 44 -26 34 Z',G);cut(g,'M -20 16 C 40 24 120 18 172 12 C 178 22 172 26 166 26 C 110 36 20 44 -22 34 Z',lt,{blur:2,a:.12})}));
  if(puff>.03)spin(c,34,-124,0,puff,puff,()=>part('puff',[-38,-32,38,32],g=>cut(g,el(0,0,33,27),G,{blur:4,a:.24})));
  spin(c,px,py,CROC.up*gape+nod,1,1,()=>{const long=gape>.12;part('up'+long,[-38,-54,186,26],g=>{for(let i=0;i<9;i++)cut(g,`M ${22+i*16} 1 l 14 0 l -7 ${long?19:11} Z`,'#fffdf6',{blur:1.5,a:.25});cut(g,'M -34 -46 C 30 -50 60 -30 110 -30 C 130 -42 166 -44 176 -24 C 184 -6 178 4 166 4 L -20 4 Z',G);g.fillStyle='#3d6a46';g.fill(el(158,-26,5,3.6))})});
  const e=CROC.up*gape*.35+nod;spin(c,px,py,e,1,1,()=>{c.translate(-px,-py);
   part('eye',[-8,-216,36,-150],g=>{cut(g,el(14,-194,20),G);g.fillStyle='rgba(238,110,100,.32)';g.fill(el(4,-160,10,7))});
   const lid=eyes==='open'?1-blink:0;if(lid>.2)spin(c,16,-194,0,1,lid,()=>{part('ball',[-14,-14,14,14],g=>cut(g,el(0,0,13),'#fffdf4',{blur:2,a:.2}));c.fillStyle='#2c2420';c.fill(el(look[0]*5,look[1]*5,7.4));c.fillStyle='#fff';c.fill(el(look[0]*5+2.5,look[1]*5-3,2.5))});
   else pen(c,eyes==='happy'?'M 7 -189 Q 16 -200 25 -189':eyes==='tight'?'M 7 -202 L 23 -194 L 7 -186':'M 7 -196 Q 16 -187 25 -196',3.4)});
  if(grip)grip(c);
  if(R){const d=Math.hypot(R[0]-26,R[1]+84)||1,k=Math.min(1,ARM/d),h=[26+(R[0]-26)*k,-84+(R[1]+84)*k];reach(c,`M 26 -84 Q ${(26+h[0])/2} ${(h[1]-84)/2+10} ${h[0]} ${h[1]}`,18,G)}})}

// ---------- jumping ----------
/* A jump from A to B that leaves the ground at t0 and lands at t1, h high: a crouch before it, a wobble after it.
   frog: how the legs trail, tuck and reach for the ground, for froggy(). */
function leap(t,t0,t1,A,B,h){const u=(t-t0)/(t1-t0),dir=Math.sign(B[0]-A[0]);
 if(u<=0)return{x:A[0],y:A[1],u:0,air:0,rot:0,squash:.24*io(seg(t,t0-.28,t0-.05)),feet:null,ground:A[1]};
 if(u>=1){const v=t-t1;return{x:B[0],y:B[1],u:1,air:0,rot:0,squash:.27*Math.exp(-6.5*v)*Math.cos(11*v),feet:null,ground:B[1]}}
 const up=seg(u,0,.22),dn=seg(u,.68,1),far=mix2([58,30],[70,8],io(seg(u,.2,.55)));
 return{x:lerp(A[0],B[0],u),y:lerp(A[1],B[1],u)-4*h*u*(1-u),u,air:4*u*(1-u),rot:dir*.17*Math.sin(Math.PI*u),squash:lerp(-.13,0,seg(u,.05,.5)),feet:mix2(mix2(mix2([66,-4],[50,46],up),far,seg(u,.25,.6)),[64,14],dn),ground:lerp(A[1],B[1],u)}}
// Several jumps in a row, each [t0, t1, A, B, h].
function leaps(t,list){let i=0;while(i+1<list.length&&t>=list[i+1][0]-.28)i++;return leap(t,...list[i])}

// ---------- the little frog ----------
/* frog() with joints. L, R: hands; feet: where the right foot is (the left one mirrors it), or null when it sits;
   puff 0..1: the bag under its chin swells when it says 呱. */
const FROGC={g:'#a9c645',dk:'#86a634',lt:'#eef1b6'};
function froggy(c,o){const{x,y,s=1,rot=0,squash=0,tilt=0,eyes='open',blink=0,look=[0,0],mouth='smile',say=0,L=[-30,-6],R=[30,-6],front=false,feet=null,legs=true,puff=0,breath=0}=o,{g:G,dk,lt}=FROGC;
 const part=(name,box,f)=>stamp(c,piece('frog'+name,box,s,f));
 const arm=(sd,h)=>{if(!h)return;const sx=sd*34,sy=-62,d=Math.hypot(h[0]-sx,h[1]-sy),k=Math.min(1,126/(d||1));h=[sx+(h[0]-sx)*k,sy+(h[1]-sy)*k];reach(c,`M ${sx} ${sy} Q ${(sx+h[0])/2+sd*10} ${(sy+h[1])/2} ${h[0]} ${h[1]}`,15,G);
  spin(c,h[0],h[1],Math.atan2(h[1]-sy,h[0]-sx),1,1,()=>part('paw',[-4,-14,16,14],g=>{for(const t of[-.6,0,.6])cut(g,el(Math.cos(t)*8,Math.sin(t)*8,5),G,{blur:2,a:.2})}))};
 c.save();c.translate(x,y);c.rotate(rot);c.scale(s*(1+squash*.5),s*(1-squash)*(1+breath*.012));
 if(legs)both(sd=>mir(c,sd,()=>{const h=[26,-16],f=feet||[66,-4],dx=f[0]-h[0],dy=f[1]-h[1],d=Math.max(1,Math.hypot(dx,dy)),b=Math.sqrt(Math.max(0,48*48-d*d/4)),kn=[h[0]+dx/2+dy/d*b,h[1]+dy/2-dx/d*b],fold=clamp((62-d)/18);
  if(fold<1)reach(c,`M ${h[0]} ${h[1]} Q ${kn[0]} ${kn[1]} ${lerp(kn[0],f[0],.5)} ${lerp(kn[1],f[1],.5)} L ${f[0]} ${f[1]}`,18,dk);
  if(fold>0)spin(c,30,-8,0,lerp(.5,1,fold),lerp(.5,1,fold),()=>{c.translate(-30,8);part('haunch',[22,-62,94,2],g=>cut(g,'M 26 -6 C 34 -48 70 -58 82 -32 C 90 -14 78 -4 62 -4 Z',dk))});
  spin(c,f[0],f[1],feet?clamp((f[1]+4)/50)*.9:0,1,1,()=>part('toes',[-14,-7,28,9],g=>{for(const t of[0,1,2])cut(g,el(-4+t*11,1,8,5.5),G,{blur:2,a:.2})}))}));
 part('body',[-50,-94,50,2],g=>{const b=new Path2D('M 0 -92 C 34 -92 48 -58 48 -34 C 48 -10 30 0 0 0 C -30 0 -48 -10 -48 -34 C -48 -58 -34 -92 0 -92 Z');cut(g,b,G);within(g,b,()=>cut(g,el(0,-28,32,36),lt,{blur:3,a:.15}))});
 if(!front){arm(-1,L);arm(1,R)}
 c.save();c.translate(0,-80);c.rotate(tilt);c.translate(0,80);
 if(puff>.02)spin(c,0,-88,0,lerp(.5,1.15,puff),lerp(.3,1.2,puff),()=>part('puff',[-34,-24,34,30],g=>cut(g,el(0,2,32,25),lt,{blur:4})));
 part('head',[-68,-174,68,-72],g=>{both(sd=>cut(g,el(sd*31,-150,21),G));cut(g,el(0,-114,63,39),G);blush(g,45,-106,9,6.5)});
 const lid=eyes==='open'||eyes==='wide'?1-blink:0;
 if(lid>.2)both(sd=>spin(c,sd*31,-151,0,1,lid,()=>{part('eye',[-16,-16,16,16],g=>cut(g,el(0,0,14.5),'#fffdf4',{blur:2,a:.2}));c.fillStyle='#2c2420';c.fill(el(look[0]*5.5,1+look[1]*5.5,eyes==='wide'?7:8.5));c.fillStyle='#fff';c.fill(el(look[0]*5.5+3,-2+look[1]*5.5,2.8))}));
 else eyePair(c,eyes==='happy'?'happy':'shut',31,-149,7);
 if(say>.04||mouth==='open')lipsAt(c,'none',0,-110,15,Math.max(say,mouth==='open'?.8:0));
 else if(mouth==='smile')pen(c,'M -34 -108 Q 0 -80 34 -108',3.4);
 else lipsAt(c,mouth,0,-104,12);
 c.restore();
 if(front){arm(-1,L);arm(1,R)}
 c.restore()}

// ---------- the snail ----------
// crawl: a clock that runs while it creeps; home 0 out .. 1 tucked into its shell; blink. Facing right, feet at (x,y).
function creeper(c,{x,y,s=1,flip=false,crawl=0,home=0,blink=0,rot=0,night=0}){const part=(n,box,f)=>stamp(c,piece('snail'+n+night,box,s,tinted(night,f))),pull=wag(crawl,.55),out=1-home;
 spin(c,x,y,rot,flip?-s:s,s,()=>{
  if(out>.03)spin(c,-6,0,0,lerp(.25,1+.045*pull,out),lerp(.35,1-.03*pull,out),()=>{c.translate(6,0);
   for(const[a,b,i]of[[50,46,0],[64,72,1]])spin(c,a,-56,.09*wag(crawl,.4,i*.3),1,lerp(.4,1,out),()=>{const dx=b-a;reach(c,`M 0 0 L ${dx} -30`,4.5,dimmed('#f6e3bd',night));spin(c,dx,-32,0,1,1,()=>{part('eye',[-8,-8,8,8],g=>cut(g,el(0,0,6.5),'#fffdf4',{blur:2}));if(blink<.6){c.fillStyle=INK;c.fill(el(1.5,0,3.4,3.4*(1-blink)))}else pen(c,'M -4 0 Q 0 4 4 0',2.2)})});
   part('body',[-64,-64,76,4],g=>{cut(g,'M -62 0 C -50 -14 10 -18 26 -26 C 34 -44 40 -62 56 -62 C 74 -62 76 -40 68 -24 C 62 -8 56 0 40 0 Z','#f6e3bd');pen(g,'M 60 -38 Q 66 -34 71 -39',2.4);g.fillStyle='rgba(238,110,100,.3)';g.fill(el(55,-38,5,3.4))})});
  spin(c,-8,-4,.03*pull*out,1,1,()=>{c.translate(8,4);part('shell',[-48,-82,32,-3],g=>{cut(g,el(-8,-42,38,37),'#e8b23c');cut(g,el(-6,-41,28,27),'#f3c95c',{blur:3,a:.2});pen(g,'M 20 -28 C 8 -8 -34 -14 -32 -44 C -30 -68 8 -68 10 -44 C 10 -28 -14 -26 -14 -42 C -14 -50 -4 -52 -2 -44',4,'#c98a26')})})})}

// ---------- sky, sun and small flowers ----------
// Clouds drift to the right and come round again: list of [x, y, width, speed].
function cloudsOver(c,T,list,{col='#fffaf3',a=.16,range=W/Z}={}){list.forEach(([x,y,w,v],i)=>{const X=((x+T*v+260)%(range+520)+range+520)%(range+520)-260;spin(c,X,y+3*wag(T,.07,i*.4),0,1,1,()=>stamp(c,piece(`sky${i}-${w}${col}`,[0,-w*.1,w,w*.4],1,g=>cloud(g,0,0,w,{a,col}))))})}
// A paper sun whose rays turn slowly.
function sunOver(c,x,y,T,k=1){const sh={blur:10,ox:2,oy:3,a:.2,sc:'45,30,25'};
 spin(c,x,y,T*.05,1,1,()=>stamp(c,piece('sunrays'+k,[-128*k,-128*k,128*k,128*k],1,g=>{const p=new Path2D();for(let i=0;i<=96;i++){const u=i/96*6.2832,r=(114+7*Math.cos(u*16))*k;i?p.lineTo(Math.cos(u)*r,Math.sin(u)*r):p.moveTo(r,0)}p.closePath();pf(g,p,'#fde7b4',sh)})));
 spin(c,x,y,0,1,1,()=>stamp(c,piece('sundisc'+k,[-96*k,-96*k,96*k,96*k],1,g=>{pf(g,P(circ(0,0,94*k,72)),'#fbcf7c',sh);pf(g,P(circ(0,0,75*k,72)),'#f3a04a',sh)})))}
const dayLight=(c,x,y,{top='#9fd0e6',mid='#e2ecdf',low='#f9ecce',y1=680,warm='255,234,184',k=1}={})=>{sky(c,[[0,top],[.6,mid],[1,low]],0,y1);const g=c.createRadialGradient(x,y,40,x,y,720*k);g.addColorStop(0,`rgba(${warm},.8)`);g.addColorStop(.5,`rgba(${warm},.3)`);g.addColorStop(1,`rgba(${warm},0)`);c.fillStyle=g;c.fillRect(0,0,W,H)};
function bloom(c,x,y,r,col,sc='25,45,35',k=0){const p=new Path2D();for(let i=0;i<5;i++){const t=i/5*6.2832+k,px=x+Math.cos(t)*r*.62,py=y+Math.sin(t)*r*.62;p.moveTo(px+r*.52,py);p.arc(px,py,r*.52,0,6.2832)}pf(c,p,col,{blur:4,ox:1,oy:2,a:.3,sc});pf(c,P(circ(x,y,r*.34,14)),'#f2a541',{blur:2,ox:.5,oy:1,a:.3,sc})}
// Small flowers on an even scatter over [x0,y0,x1,y1], none on another and none where skip(x,y) says so.
function blooms(c,[x0,y0,x1,y1],n,{skip=()=>false,cols=['#fffaf0','#f7c1b6','#f9dc8a'],r=[5,10],sc,gap=[46,90]}={}){const put=[];for(let k=0;k<n*40&&put.length<n;k++){const x=rnd(x0,x1),y=rnd(y0,y1);if(skip(x,y)||put.some(([a,b])=>Math.hypot(a-x,(b-y)*1.6)<rnd(...gap)))continue;put.push([x,y]);bloom(c,x,y,lerp(r[0],r[1],(y-y0)/(y1-y0))*rnd(.85,1.15),cols[put.length%cols.length],sc,put.length)}}
function grass(c,x0,x1,y0,col,sc='25,45,35',[h0,h1]=[14,34],gap=8,jump=0){const g=new Path2D();for(let x=x0;x<x1;x+=gap*rnd(.6,1.4)){const y=y0+rnd(0,jump),h=rnd(h0,h1),l=rnd(-7,7);g.moveTo(x-3.2,y+6);g.quadraticCurveTo(x-1+l*.2,y-h*.5,x+l,y-h);g.quadraticCurveTo(x+2.5+l*.3,y-h*.45,x+3.4,y+6);g.closePath()}pf(c,g,col,{blur:5,ox:1.5,oy:-1,a:.26,sc})}
// Which of the tappable things [x, y, r] is under a tap, nearest first; -1 for none.
const tapped=(list,x,y)=>{let best=-1,d0=1e9;list.forEach((b,i)=>{if(!b)return;const d=Math.hypot(x-b[0],y-b[1]);if(d<b[2]&&d/b[2]<d0){best=i;d0=d/b[2]}});return best};
