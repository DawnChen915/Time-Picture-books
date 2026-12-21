/* 《小狐狸等天黑》: a paper-cut picture book, drawn entirely in code.
   build.mjs inlines this after the drawing core of ../index.html, so W, H (let, so the 4:3 pages can change
   them), S, R and the helpers (sample, P, circ, fbm, noise, mixc, rgba, finish, foxPaper, FOX, pine, ...)
   come from there. Every page is one function that paints a still picture. */

// ---------- paper pieces ----------
// paperFill with a fill rule and a cool default shadow.
function pf(c,path,col,{blur=10,ox=2,oy=3,a=.25,sc='30,40,58',rule='nonzero'}={}){c.save();c.shadowColor=`rgba(${sc},${a})`;c.shadowBlur=blur*S;c.shadowOffsetX=ox*S;c.shadowOffsetY=oy*S;c.fillStyle=col;c.fill(path,rule);c.restore()}
function sky(c,stops,y0=0,y1=H){const g=c.createLinearGradient(0,y0,0,y1);for(const[t,col]of stops)g.addColorStop(t,col);c.fillStyle=g;c.fillRect(0,0,W,H)}
function glow(c,x,y,r0,r1,col,a){const g=c.createRadialGradient(x,y,r0,x,y,r1);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-r1,y-r1,2*r1,2*r1)}
const yAt=(pts,x)=>pts[clamp(Math.round((x+30)/8),0,pts.length-1)][1];

// Stacked paper ridges (page 1's machinery). Each layer: y/a/f/o for an fbm ridge or fn(x); c colour;
// t pines (th height); tuft grass density; fog (+fogc); sa shadow alpha; skip(x) keeps pines off an area.
function hills(c,LS,{sc='30,40,58',blur=20,ox=6,oy=-4,seed=0}={}){
 LS.forEach((l,i)=>{const pts=[];
  for(let x=-30;x<=W+30;x+=8)pts.push([x,l.fn?l.fn(x):l.y-l.a*(.55+fbm(x*l.f+i*9.1+seed,i*4.7+seed*.37,l.o)*1.4)]);
  const path=new Path2D();path.moveTo(-30,H+40);for(const p of pts)path.lineTo(p[0],p[1]);path.lineTo(W+30,H+40);path.closePath();
  if(l.t)for(const p of pts)if(noise(p[0]*.008+i*5+seed,i*2.3)>.3-l.t*.5&&R()<.7&&!(l.skip&&l.skip(p[0])))pine(path,p[0]+rnd(-3,3),p[1]+8,(l.th||lerp(20,58,i/5))*rnd(.7,1.25));
  if(l.tuft)for(const p of pts)if(R()<l.tuft&&!(l.skipTuft&&l.skipTuft(p[0]))){const h=rnd(8,22)*(l.tl||1);path.moveTo(p[0]-3,p[1]+5);path.lineTo(p[0]+rnd(-5,5),p[1]-h);path.lineTo(p[0]+3,p[1]+5);path.closePath()}
  pf(c,path,l.c,{blur,ox,oy,a:l.sa??(.12+i*.045),sc});
  if(l.rim){c.save();c.strokeStyle=l.rim;c.lineWidth=1.6;c.lineJoin='round';line(c,pts);c.stroke();c.restore()}
  if(l.fog){const fc=l.fogc||'255,248,238',y=l.fy??l.y,g=c.createLinearGradient(0,y-60,0,y+140);g.addColorStop(0,`rgba(${fc},0)`);g.addColorStop(.5,`rgba(${fc},${l.fog})`);g.addColorStop(1,`rgba(${fc},0)`);c.fillStyle=g;c.fillRect(0,y-60,W,200)}
  l.pts=pts});
 return LS}
function flowers(c,pts,n,{avoid=[],y0=22,cols=['#fffaf0','#f7c1b6','#f9dc8a','#fffaf0'],mid='#f2a541',r=[5,10],sc='45,30,25',a=.3}={}){
 for(let k=0;k<n;k++){const x=rnd(20,W-20);if(avoid.some(([u,v])=>x>u&&x<v))continue;const top=yAt(pts,x),y=rnd(top+y0,H-8),rr=lerp(r[0],r[1],(y-top)/(H-top))*rnd(.8,1.2);
  const fl=new Path2D();for(let i=0;i<5;i++){const t=i/5*6.2832+k,px=x+Math.cos(t)*rr*.6,py=y+Math.sin(t)*rr*.6;fl.moveTo(px+rr*.5,py);fl.arc(px,py,rr*.5,0,6.2832)}
  pf(c,fl,pick(cols),{blur:4,ox:1,oy:2,a,sc});pf(c,P(circ(x,y,rr*.32,12)),mid,{blur:2,ox:.5,oy:1,a,sc})}}
function sunRings(c,x,y,rings,{gr=480,gc='255,224,165',ga=.9,sc='45,30,25'}={}){
 const g=c.createRadialGradient(x,y,40,x,y,gr);g.addColorStop(0,`rgba(${gc},${ga})`);g.addColorStop(1,`rgba(${gc},0)`);c.fillStyle=g;c.fillRect(0,0,W,H);
 for(const[r,col]of rings)pf(c,P(circ(x,y,r,72)),col,{blur:10,ox:2,oy:3,a:.2,sc})}
function cloud(c,x,y,w,{col='#fffaf3',a=.16,sc='60,70,95'}={}){const h=w*.36,p=new Path2D();
 for(let i=0;i<5;i++){const t=i/4,r=h*rnd(.36,.52)*(1-Math.abs(t-.5)*.9),cx=x+w*(.14+t*.72),cy=y+h*.72-r*.5;p.moveTo(cx+r,cy);p.arc(cx,cy,r,0,6.2832)}
 p.rect(x+w*.12,y+h*.55,w*.76,h*.3);pf(c,p,col,{blur:10,ox:3,oy:4,a,sc})}
// A bumpy disc: one circle plus n circles round its rim, all the same winding so they union.
function blob(p,cx,cy,r,n=9,bump=.38,ph=0){p.moveTo(cx+r*.72,cy);p.arc(cx,cy,r*.72,0,6.2832);
 for(let i=0;i<n;i++){const a=ph+i/n*6.2832,rr=r*bump*rnd(.85,1.15),d=r-rr,px=cx+Math.cos(a)*d,py=cy+Math.sin(a)*d;p.moveTo(px+rr,py);p.arc(px,py,rr,0,6.2832)}}
function star5(p,x,y,r,rot=0,k=.46){for(let i=0;i<10;i++){const a=rot-Math.PI/2+i*Math.PI/5,rr=i%2?r*k:r,px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;i?p.lineTo(px,py):p.moveTo(px,py)}p.closePath()}
// Crescent opening to the right, turned by rot.
function crescent(x,y,r,rot=-.35,k=.42){const q=[],co=Math.cos(rot),si=Math.sin(rot),add=(u,v)=>q.push([x+u*co-v*si,y+u*si+v*co]);
 for(let i=0;i<=40;i++){const a=Math.PI/2+i/40*Math.PI;add(r*Math.cos(a),r*Math.sin(a))}
 for(let i=1;i<40;i++){const a=3*Math.PI/2-i/40*Math.PI;add(r*k*Math.cos(a),r*Math.sin(a))}return[q]}
// Paper stars for a night sky: a few big five-pointed ones with a soft glow, many small dots.
function starfield(c,{n=26,dots=260,y1=H*.6,big=[10,22],col='#fbe9a8',avoid=null,glowA=.35}={}){
 for(let i=0;i<dots;i++){const x=rnd(W),y=rnd(y1)*Math.pow(R(),.25);if(avoid&&avoid(x,y))continue;c.fillStyle=rgba(pick(['#ffffff','#fff3d0','#dfe6ff']),rnd(.3,.9)*(1-y/y1*.6));c.beginPath();c.arc(x,y,rnd(.6,1.8),0,7);c.fill()}
 const out=[];for(let i=0;i<n*4&&out.length<n;i++){const x=rnd(40,W-40),y=rnd(30,y1),r=lerp(big[0],big[1],R()**2)*(1-y/y1*.4);if(avoid&&avoid(x,y))continue;if(out.some(s=>Math.hypot(s.x-x,s.y-y)<(s.r+r)*3.2))continue;out.push({x,y,r})}
 for(const s of out){c.save();c.globalCompositeOperation='lighter';glow(c,s.x,s.y,0,s.r*3.2,'#fff1b8',glowA);c.restore();
  const p=new Path2D();star5(p,s.x,s.y,s.r,rnd(-.3,.3));pf(c,p,col,{blur:6,ox:1,oy:2,a:.45,sc:'5,8,25'})}
 return out}
function firefly(c,x,y,s=1,a=1){c.save();c.globalCompositeOperation='lighter';glow(c,x,y,0,30*s,'#f4ff9a',.42*a);glow(c,x,y,0,9*s,'#fffbe0',.95*a);c.restore()}
// A close firefly: little paper bug with a glowing lantern tail.
function bug(c,x,y,s=1,rot=0){firefly(c,x+9*s*Math.cos(rot),y+9*s*Math.sin(rot),s*1.3,1);
 c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
 c.fillStyle='rgba(225,235,255,.45)';for(const d of[-1,1]){c.beginPath();c.ellipse(-1,d*7,9,4.5,d*.5,0,7);c.fill()}
 pf(c,new Path2D('M -12 0 C -12 -5 -2 -6 4 -4 C 8 -3 8 3 4 4 C -2 6 -12 5 -12 0 Z'),'#2d2a3c',{blur:3,ox:1,oy:1.5,a:.4,sc:'0,0,10'});
 pf(c,P(circ(8,0,5.2,16)),'#fff8c4',{blur:4,ox:0,oy:0,a:.7,sc:'255,240,150'});
 c.strokeStyle='#2d2a3c';c.lineWidth=1.2;c.beginPath();c.moveTo(-12,-1);c.quadraticCurveTo(-17,-6,-20,-5);c.moveTo(-12,1);c.quadraticCurveTo(-17,6,-20,5);c.stroke();c.restore()}

// A round paper tree: tapered trunk and a crown of stacked bumpy discs, lighter towards the upper left.
function roundTree(c,x,gy,{r=260,cy=null,tw=46,cols=['#3e7446','#56924d','#76ad57','#9cc66a'],trunk='#7a5236',sc='25,45,35',fruit=0,fruitCol='#e9664a',branch=null}={}){
 cy=cy??gy-r*1.85;const tp=new Path2D();
 tp.moveTo(x-tw*.85,gy+8);tp.bezierCurveTo(x-tw*.45,gy-70,x-tw*.42,cy+r*.55,x-tw*.32,cy+r*.15);tp.lineTo(x+tw*.32,cy+r*.15);tp.bezierCurveTo(x+tw*.42,cy+r*.55,x+tw*.5,gy-70,x+tw*.9,gy+8);tp.closePath();
 if(branch)for(const b of branch)tp.addPath(new Path2D(b));
 pf(c,tp,trunk,{blur:12,ox:4,oy:3,a:.3,sc});
 const layers=[[1,0,0],[.86,-.05,-.06],[.66,-.12,-.14],[.4,-.26,-.3]];
 layers.forEach(([k,dx,dy],i)=>{const p=new Path2D();blob(p,x+dx*r,cy+dy*r,r*k,i<2?11:8,i<2?.34:.42,i*.7);
  if(i===3){p.moveTo(x+r*.38+r*.18,cy-r*.05);p.arc(x+r*.38,cy-r*.05,r*.18,0,6.2832)}
  pf(c,p,cols[i],{blur:i?10:16,ox:i?3:5,oy:i?4:6,a:i?.22:.3,sc})});
 for(let i=0;i<fruit;i++){const a=rnd(6.28),d=Math.sqrt(R())*r*.8;pf(c,P(circ(x+Math.cos(a)*d,cy+Math.sin(a)*d,r*.045,16)),fruitCol,{blur:4,ox:1,oy:2,a:.35,sc})}
 return{cy,r}}

// ---------- characters ----------
// A round little bird facing right, feet at (x,y).
function birdie(c,x,y,s,{flip=false,col='#4c8fc6',dk='#346a9e',belly='#fdebcf',beak='#f2a541',open=false}={}){
 c.save();c.translate(x,y);c.scale(flip?-s:s,s);const sh={blur:5,ox:1.5,oy:2.5,a:.32,sc:'35,30,40'};
 c.strokeStyle='#5b3b2a';c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(-3,-6);c.lineTo(-5,4);c.moveTo(6,-6);c.lineTo(7,4);c.stroke();
 pf(c,new Path2D('M -12 -20 C -28 -20 -44 -12 -56 -2 C -42 2 -26 -2 -8 -10 Z'),dk,sh);
 const body=new Path2D();body.ellipse(0,-22,25,19,-.12,0,6.2832);body.moveTo(31,-42);body.arc(17,-42,14,0,6.2832);pf(c,body,col,sh);
 c.save();c.clip(body);pf(c,new Path2D('M -10 -6 C 4 6 26 0 32 -20 C 36 -32 32 -40 26 -38 C 20 -24 6 -16 -14 -14 Z'),belly,{...sh,blur:3,a:.2});c.restore();
 pf(c,new Path2D('M -20 -24 C -10 -40 12 -38 16 -24 C 10 -12 -6 -8 -24 -12 Z'),dk,sh);
 if(open){pf(c,new Path2D('M 28 -49 L 44 -48 L 29 -42 Z'),beak,{...sh,blur:2});pf(c,new Path2D('M 29 -40 L 41 -35 L 28 -37 Z'),shade(beak,-.15),{...sh,blur:2})}
 else pf(c,new Path2D('M 28 -47 L 43 -42 L 28 -37 Z'),beak,{...sh,blur:2});
 c.fillStyle='#2a2020';c.beginPath();c.arc(22,-45,2.9,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(23,-46,1,0,7);c.fill();
 c.fillStyle='rgba(240,120,110,.35)';c.beginPath();c.ellipse(19,-36,4,2.4,0,0,7);c.fill();
 c.restore()}

// The fox curled up asleep, built from the sitting fox's head and ears (FOX) laid down on a new body.
const FD=Object.fromEntries(FOX.map(p=>[p.id,p.d]));
const FOXZ=[
 {id:'ear2',c:'furD',g:'ear',d:FD.ear2},
 {id:'body',c:'fur',d:'M 64 420 C 50 340 110 284 196 280 C 270 277 326 310 342 358 C 350 384 348 404 340 420 Z'},
 {id:'haunch',c:'furD',d:'M 72 416 C 64 350 106 316 150 322 C 194 329 212 372 200 416 Z'},
 {id:'head',c:'fur',g:'head',d:FD.head},
 {id:'cheek',c:'cream',g:'head',clip:'head',d:FD.cheek},
 {id:'ear1',c:'fur',g:'ear',d:FD.ear1},
 {id:'inner',c:'cream',g:'ear',d:FD.inner},
 {id:'eartip',c:'sock',g:'ear',clip:'ear1',d:FD.eartip},
 {id:'paw',c:'sock',d:'M 326 398 C 330 386 362 386 372 394 C 376 400 368 404 358 404 L 332 404 C 322 404 322 402 326 398 Z'},
 {id:'tail',c:'fur',d:'M 76 366 C 36 380 30 424 86 432 C 152 441 262 440 332 428 C 374 420 398 404 390 389 C 382 377 358 383 332 395 C 272 413 172 415 112 403 C 96 399 86 390 86 378 Z'},
 {id:'tip',c:'cream',clip:'tail',d:'M 318 366 C 300 396 302 422 320 452 L 430 452 L 430 366 Z'},
];
const ZG={head:{piv:[232,162],to:[292,372],rot:.2},ear:{piv:[226,90],rot:-.38}};
function poseTf({x,y,s,flip=false},G){const f=flip?-1:1,rot=(p,[px,py],a)=>{const co=Math.cos(a),si=Math.sin(a),dx=p[0]-px,dy=p[1]-py;return[px+dx*co-dy*si,py+dx*si+dy*co]};
 return(p,g)=>{let q=p;if(g==='ear'){q=rot(q,G.ear.piv,G.ear.rot);g='head'}
  if(g==='head'){q=rot(q,G.head.piv,G.head.rot);q=[q[0]+G.head.to[0]-G.head.piv[0],q[1]+G.head.to[1]-G.head.piv[1]]}
  return[x+(q[0]-200)*s*f,y+(q[1]-400)*s]}}
function foxSleep(c,o){const tf=poseTf(o,ZG),pal={...FOXC,...o.pal},m={};
 for(const p of FOXZ)m[p.id]=sample(p.d,4).map(q=>q.map(v=>tf(v,p.g)));
 for(const p of FOXZ){c.save();if(p.clip)c.clip(P(m[p.clip]));pf(c,P(m[p.id]),pal[p.c],{blur:p.clip?4:8,ox:1.5,oy:3,a:.34,sc:o.sc||'45,30,25'});c.restore()}
 const hp=(d,st=2)=>sample(d,st).map(q=>q.map(v=>tf(v,'head')));
 c.fillStyle=pal.sock;c.fill(P(circ(343,143,7,20).map(q=>q.map(v=>tf(v,'head')))));
 c.strokeStyle=pal.sock;c.lineWidth=2.8*o.s;c.lineCap='round';line(c,hp(LIDLINE,3)[0]);c.stroke();
 return tf}
// Soft paper shadow under a character.
function groundShadow(c,x,y,w,col='#2c4a36',a=.35){c.save();c.filter=`blur(${w*.06*S}px)`;c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,w*.09,0,0,7);c.fill();c.restore()}

// ---------- the pages ----------
// Cover (4:3): dusk, the first stars, the fox on a hill looking up at the moon. The app lays the title over the bottom third.
function cover(c){
 sky(c,[[0,'#26336c'],[.32,'#55528f'],[.52,'#a8749e'],[.7,'#e8918a'],[.86,'#f8bd7d'],[1,'#fcd9a0']],0,620);
 starfield(c,{n:16,dots:180,y1:330,big:[7,15],glowA:.3,avoid:(x,y)=>Math.hypot(x-930,y-150)<120});
 glow(c,930,150,30,260,'#e8eaff',.25);
 pf(c,P(crescent(930,150,62,-.5)),'#fdf0c4',{blur:14,ox:0,oy:0,a:.55,sc:'255,240,190'});
 sunRings(c,250,600,[[118,'#fbd59a'],[92,'#f9bb6c'],[68,'#f39a52']],{gr:380,gc:'255,190,130',ga:.75});
 const LS=hills(c,[
  {y:585,a:70,f:.004,o:4,c:'#b98a9e',fog:.25,fogc:'255,210,190'},
  {y:625,a:60,f:.005,o:4,c:'#8a7194',t:.35,th:30},
  {y:670,a:55,f:.0055,o:3,c:'#5f6a8a',t:.5,th:38,fog:.12,fogc:'255,200,180'},
  {fn:x=>760-150*Math.exp(-(((x-520)/330)**2))+fbm(x*.006,3,3)*16,y:700,c:'#3f5f5a',tuft:.5,sa:.4,skipTuft:x=>Math.abs(x-520)<80},
  {y:880,a:70,f:.004,o:3,c:'#2f4c43',tuft:.6,sa:.45},
 ],{sc:'25,20,50'});
 const front=LS[3].pts,fx=520,fy=yAt(front,fx);
 foxPaper(c,{x:fx,y:fy+4,s:.66,tilt:-.36,pal:{fur:'#e0733a',furD:'#bb5a2e',cream:'#fbe7d6',sock:'#3d2a2c',sockD:'#30222a'}});
 flowers(c,LS[4].pts,26,{cols:['#f3e6f0','#f2b6b8','#f6d58a'],r:[5,9],sc:'15,15,35'});
}

// 1 · dawn: page 1 of the style sample, with its clouds and birds frozen.
function page1(c){const st=p1(c);a1(c,2.2,st)}

// 2 · morning: a bird on a branch; the fox looks up and asks.
function page2(c){
 sky(c,[[0,'#a9d3e3'],[.55,'#e9e3d0'],[1,'#fbe8c6']],0,700);
 sunRings(c,1340,250,[[110,'#fff0c4'],[86,'#fde09a'],[64,'#fbcd73']],{gr:420,gc:'255,236,180',ga:.8});
 cloud(c,820,90,260);cloud(c,1050,170,190);
 const LS=hills(c,[
  {y:520,a:110,f:.003,o:4,c:'#cfdccf',fog:.3},
  {y:590,a:90,f:.0036,o:4,c:'#a9c8b0',t:.3,fog:.2},
  {y:660,a:70,f:.0042,o:3,c:'#82b08f',t:.45},
  {fn:x=>842+fbm(x*.004+5,2,3)*40-x*.02,y:820,c:'#6b9c55',tuft:.55,sa:.4},
 ],{seed:3});
 const T={x:300,gy:yAt(LS[3].pts,300)+10},top=`M ${T.x+20} 560 C 470 520 620 486 800 452`;
 roundTree(c,T.x,T.gy,{r:320,cy:170,tw:84,branch:[`${top} L 804 464 C 630 502 490 540 ${T.x+28} 594 Z`,`M 648 486 C 676 462 700 448 728 440 L 730 448 C 704 458 684 472 662 492 Z`]});
 const leaf=(x,y,a,col)=>{c.save();c.translate(x,y);c.rotate(a);pf(c,new Path2D('M 0 0 C 8 -10 26 -10 34 0 C 26 10 8 10 0 0 Z'),col,{blur:4,ox:1,oy:2,a:.3,sc:'25,45,35'});c.restore()};
 leaf(796,454,-.5,'#76ad57');leaf(728,442,-1.1,'#9cc66a');leaf(590,494,.6,'#56924d');leaf(500,520,-.9,'#76ad57');
 const perch=sample(top,3)[0].reduce((a,b)=>Math.abs(b[0]-700)<Math.abs(a[0]-700)?b:a);
 birdie(c,perch[0],perch[1]-2,1.6,{flip:true,open:true});
 const fx=1060,fy=yAt(LS[3].pts,fx);
 groundShadow(c,fx+10,fy+4,120);
 foxPaper(c,{x:fx,y:fy+5,s:.92,flip:true,tilt:-.3,pal:{fur:'#e67b34',furD:'#c9612a',cream:'#fff3df'}});
 flowers(c,LS[3].pts,40,{avoid:[[fx-150,fx+170],[T.x-60,T.x+60]],r:[6,12]});
}

// 3 · noon: the sun straight overhead, a big round tree; the fox sits in its shade and asks the tree.
function page3(c){
 sky(c,[[0,'#7fc0e2'],[.6,'#cfe8ec'],[1,'#f3ecd4']],0,640);
 const sx=1180,sy=110;sunRings(c,sx,sy,[[96,'#fff6d6'],[76,'#ffe9a8'],[56,'#ffd978']],{gr:360,gc:'255,246,205',ga:.9});
 const rays=new Path2D();for(let i=0;i<12;i++){const a=i/12*6.2832+.13,r0=112,r1=r0+(i%2?26:40),w=.07;rays.moveTo(sx+Math.cos(a-w)*r0,sy+Math.sin(a-w)*r0);rays.lineTo(sx+Math.cos(a)*r1,sy+Math.sin(a)*r1);rays.lineTo(sx+Math.cos(a+w)*r0,sy+Math.sin(a+w)*r0);rays.closePath()}
 pf(c,rays,'#ffe9a8',{blur:6,ox:1,oy:2,a:.18,sc:'45,30,25'});
 cloud(c,120,120,230);cloud(c,1380,250,170);
 const LS=hills(c,[
  {y:560,a:90,f:.003,o:4,c:'#c9dfcf',fog:.25},
  {y:615,a:70,f:.0036,o:4,c:'#a2cba6',t:.3},
  {y:680,a:55,f:.0042,o:3,c:'#7fb77b',t:.4},
  {fn:x=>800+fbm(x*.003+11,2,3)*36,y:790,c:'#68a552',tuft:.5,sa:.4,skipTuft:x=>x>860&&x<1100},
 ],{seed:7});
 const tx=640,gy=yAt(LS[3].pts,tx)+8;
 c.save();c.fillStyle='rgba(40,85,45,.45)';c.beginPath();c.ellipse(tx+60,gy+10,330,34,0,0,7);c.fill();c.restore();
 roundTree(c,tx,gy,{r:270,cy:300,tw:62,fruit:9});
 const fx=980,fy=yAt(LS[3].pts,fx);
 foxPaper(c,{x:fx,y:fy+6,s:.62,flip:true,tilt:-.42,pal:{fur:'#d9733a',furD:'#b95a2a',cream:'#f7ead8'}});
 flowers(c,LS[3].pts,46,{avoid:[[fx-110,fx+120],[tx-80,tx+80]],cols:['#fffaf0','#f9dc8a','#f7c1b6','#ffffff']});
}

// 4 · afternoon: clouds drift into a rabbit and a fish; the fox lies back in the grass and asks the clouds.
function cloudShape(c,parts,{col='#fffcf6',a=.18,sc='70,95,130'}={}){const p=new Path2D();
 for(const q of parts){if(q[0]==='c'){const[,x,y,r]=q;p.moveTo(x+r,y);p.arc(x,y,r,0,6.2832)}else if(q[0]==='e'){const[,x,y,rx,ry,rot]=q;p.moveTo(x+rx*Math.cos(rot),y+rx*Math.sin(rot));p.ellipse(x,y,rx,ry,rot,0,6.2832)}else p.addPath(new Path2D(q[1]))}
 pf(c,p,col,{blur:14,ox:4,oy:6,a,sc});return p}
function page4(c){
 sky(c,[[0,'#86bfdf'],[.55,'#cfe4e4'],[1,'#f7e3c0']],0,700);
 sunRings(c,1460,560,[[90,'#fde7b8'],[70,'#fbd28c']],{gr:420,gc:'255,226,170',ga:.7});
 // rabbit, hopping right
 const rx=430,ry=250;
 cloudShape(c,[['c',rx,ry,78],['c',rx-62,ry+12,60],['c',rx+52,ry+18,56],['c',rx-12,ry+40,58],['c',rx+112,ry-40,50],['c',rx+70,ry-6,40],
  ['e',rx+92,ry-130,18,58,-.22],['e',rx+128,ry-124,16,52,.18],['c',rx-138,ry-4,28],['c',rx-50,ry+70,30],['c',rx+60,ry+66,28]]);
 c.fillStyle='#9fc6dd';c.beginPath();c.arc(rx+130,ry-50,7,0,7);c.fill();
 c.fillStyle='rgba(247,170,170,.5)';c.beginPath();c.ellipse(rx+136,ry-28,10,6,0,0,7);c.fill();
 // fish, swimming left, blowing bubbles
 const qx=1130,qy=270;
 cloudShape(c,[['e',qx,qy,120,64,0],['c',qx-60,qy-30,40],['c',qx+20,qy-44,42],['c',qx+70,qy-18,36],['c',qx-30,qy+36,40],['c',qx+50,qy+34,34],
  ['p',`M ${qx+100} ${qy} C ${qx+140} ${qy-20} ${qx+170} ${qy-70} ${qx+200} ${qy-82} C ${qx+188} ${qy-30} ${qx+186} ${qy+30} ${qx+200} ${qy+82} C ${qx+170} ${qy+70} ${qx+140} ${qy+20} ${qx+100} ${qy} Z`],
  ['p',`M ${qx-10} ${qy-58} C ${qx+10} ${qy-100} ${qx+60} ${qy-104} ${qx+80} ${qy-90} C ${qx+60} ${qy-70} ${qx+40} ${qy-56} ${qx+30} ${qy-50} Z`]]);
 c.fillStyle='#9fc6dd';c.beginPath();c.arc(qx-72,qy-12,8,0,7);c.fill();
 c.strokeStyle='#cfe1ec';c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(qx-20,qy,40,-1.1,1.1);c.stroke();
 for(const[bx,by,br]of[[qx-160,qy-30,16],[qx-200,qy-80,11],[qx-226,qy-122,7]])cloudShape(c,[['c',bx,by,br]],{a:.14});
 cloud(c,760,130,170,{a:.12});cloud(c,90,470,200,{a:.12});
 const LS=hills(c,[
  {y:630,a:70,f:.003,o:4,c:'#cad8c4',fog:.25},
  {y:680,a:55,f:.0036,o:4,c:'#a6c39a',t:.3,th:34},
  {fn:x=>842-70*Math.exp(-(((x-800)/420)**2))+fbm(x*.004+2,5,3)*24,y:780,c:'#75a85a',tuft:.6,sa:.4,skipTuft:x=>Math.abs(x-800)<110},
 ],{seed:11});
 const fx=800,fy=yAt(LS[2].pts,fx);
 foxPaper(c,{x:fx,y:fy+5,s:.5,tilt:-.5,pal:{fur:'#e57a36',furD:'#c6602b',cream:'#fff1dc'}});
 flowers(c,LS[2].pts,40,{avoid:[[fx-90,fx+100]],cols:['#fffaf0','#f9dc8a','#f7c1b6','#d7c6f0']});
 // two paper butterflies
 for(const[bx,by,col,a]of[[600,640,'#f39a3a',-.3],[1010,600,'#7aa6e8',.25]]){c.save();c.translate(bx,by);c.rotate(a);
  for(const d of[-1,1]){pf(c,new Path2D(`M 0 0 C ${d*14} -24 ${d*30} -20 ${d*26} -4 C ${d*22} 6 ${d*8} 4 0 0 Z`),col,{blur:4,ox:1,oy:2,a:.3,sc:'40,40,60'});pf(c,new Path2D(`M 0 0 C ${d*18} 6 ${d*20} 18 ${d*10} 20 C ${d*4} 18 ${d*2} 8 0 0 Z`),shade(col,.15),{blur:4,ox:1,oy:2,a:.3,sc:'40,40,60'})}
  c.strokeStyle='#3e2b22';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(0,-8);c.lineTo(0,12);c.stroke();c.restore()}
}

// 5 · sunset: the sun sinks into the lake, the sky turns the colour of oranges.
function page5(c){
 const HZ=560;
 const bands=[['#6f5b93',0],['#a2618f',150],['#d66f7c',265],['#f08a62',355],['#f7a956',430],['#fbc86a',495],['#fde29a',540]];
 c.fillStyle=bands[0][0];c.fillRect(0,0,W,H);
 bands.slice(1).forEach(([col,y],i)=>{const p=new Path2D();p.moveTo(-30,H);for(let x=-30;x<=W+30;x+=10)p.lineTo(x,y+Math.sin(x*.004+i*1.9)*14+fbm(x*.006,i*3.1,3)*22);p.lineTo(W+30,H);p.closePath();pf(c,p,col,{blur:16,ox:0,oy:-5,a:.18,sc:'60,20,50'})});
 const SX=760;
 sunRings(c,SX,HZ,[[150,'#fde6a4'],[120,'#fcd27c'],[92,'#f9b25a'],[66,'#f4923f']],{gr:560,gc:'255,214,150',ga:.75,sc:'90,30,40'});
 cloud(c,180,150,260,{col:'#f6b6a0',a:.2,sc:'90,40,70'});cloud(c,1180,110,220,{col:'#f3a59a',a:.2,sc:'90,40,70'});cloud(c,1300,300,150,{col:'#f9c7a2',a:.18,sc:'90,40,70'});
 // far shores
 hills(c,[
  {fn:x=>HZ+4-(70*Math.exp(-(((x-120)/260)**2))+55*Math.exp(-(((x-1480)/300)**2)))-fbm(x*.01,1,3)*12,y:HZ,c:'#6b4f7e',t:.5,th:26,sa:.25,skip:x=>x>420&&x<1180},
 ],{sc:'50,20,50',blur:12,ox:3,oy:-3});
 // the lake: wavy strips, then the sun's reflection
 const lc=['#8a6a9a','#7c6295','#6e5a8e','#5f5287','#534a7e','#493f72'];
 lc.forEach((col,i)=>{const t=i/lc.length,y=HZ+Math.pow(t,1.25)*240,p=new Path2D();p.moveTo(-30,H+40);for(let x=-30;x<=W+30;x+=10)p.lineTo(x,y+Math.sin(x*.012+i*1.7)*(1.5+i*1.1)+noise(x*.004,i+3)*6);p.lineTo(W+30,H+40);p.closePath();pf(c,p,col,{blur:8,ox:0,oy:-2,a:.2,sc:'40,20,60'})});
 for(let k=0;k<11;k++){const y=HZ+10+k*k*2.1+k*10,w=(150*1.7-k*14)*rnd(.75,1.1),x=SX+rnd(-14,14),h=lerp(5,9,k/10),p=new Path2D();p.roundRect(x-w/2,y-h/2,w,h,h/2);pf(c,p,k%2?'#fbd27c':'#fde6a4',{blur:4,ox:0,oy:1.5,a:.25,sc:'90,30,40'})}
 for(let k=0;k<26;k++){const y=rnd(HZ+20,HZ+230),x=SX+gauss()*260,w=rnd(18,50),p=new Path2D();if(Math.abs(x-SX)<120)continue;p.roundRect(x-w/2,y-2.5,w,5,2.5);pf(c,p,'#f8b878',{blur:3,ox:0,oy:1,a:.2,sc:'90,30,40'})}
 // near shore with reeds, the fox looking out over the water
 const shore=x=>790+x/W*-30+fbm(x*.004+8,4,3)*40;
 const LS=hills(c,[{fn:x=>shore(x)-14+fbm(x*.01,7,2)*10,y:800,c:'#5a3c52',sa:.3,rim:'rgba(255,175,125,.55)'},{fn:x=>shore(x)+34+fbm(x*.005,9,3)*30,y:840,c:'#3a2838',tuft:.5,sa:.45}],{sc:'20,10,30'});
 const front=LS[0].pts;
 const reed=(x,h,col)=>{const yb=yAt(front,x)+6,lean=rnd(-24,24),p=new Path2D();p.moveTo(x-3,yb);p.quadraticCurveTo(x+lean*.3,yb-h*.5,x+lean,yb-h);p.quadraticCurveTo(x+lean*.3+3,yb-h*.5,x+3,yb);p.closePath();
  if(R()<.6){const s=R()<.5?-1:1,lx=x+s*rnd(30,64),ly=yb-h*rnd(.4,.7);p.moveTo(x-3,yb);p.quadraticCurveTo(x+s*10,ly+40,lx,ly);p.quadraticCurveTo(x+s*16,ly+50,x+3,yb);p.closePath()}
  pf(c,p,col,{blur:6,ox:2,oy:2,a:.35,sc:'20,10,30'});
  if(R()<.65){const top=[x+lean*.94,yb-h*.92+22],e=new Path2D();e.ellipse(top[0],top[1],6,20,Math.atan2(lean,h),0,6.2832);pf(c,e,'#6a3f45',{blur:4,ox:1,oy:2,a:.35,sc:'20,10,30'})}};
 for(let i=0;i<12;i++)reed(rnd(10,210),rnd(150,280),pick(['#2e2a48','#363152']));
 for(let i=0;i<9;i++)reed(rnd(1450,1590),rnd(140,260),pick(['#2e2a48','#363152']));
 const fx=1220,fy=yAt(front,fx);
 foxPaper(c,{x:fx,y:fy+5,s:.56,flip:true,tilt:-.04,pal:{fur:'#e86c36',furD:'#c04f2c',cream:'#ffe2cc',sock:'#3a2230',sockD:'#2e1b28'}});
}

// 6 · dusk: fireflies come with their little lanterns. "Soon, soon!"
function page6(c){
 sky(c,[[0,'#1f2a5c'],[.45,'#3f4a88'],[.75,'#8a6f9e'],[1,'#e2a08a']],0,640);
 starfield(c,{n:8,dots:120,y1:300,big:[6,11],glowA:.25});
 pf(c,P(crescent(300,130,40,-.6)),'#fbeec2',{blur:12,ox:0,oy:0,a:.5,sc:'255,240,190'});
 const LS=hills(c,[
  {y:570,a:90,f:.003,o:4,c:'#8c79a6',fog:.22,fogc:'240,170,160'},
  {y:625,a:70,f:.0036,o:4,c:'#625f92',t:.35,rim:'rgba(220,200,255,.25)'},
  {y:690,a:60,f:.0042,o:3,c:'#44507e',t:.5,rim:'rgba(210,200,255,.2)'},
  {fn:x=>812+fbm(x*.003+4,6,3)*44,y:800,c:'#2c4258',tuft:.6,sa:.45,skipTuft:x=>x>780&&x<1030},
 ],{seed:5,sc:'10,10,35'});
 const fx=900,fy=yAt(LS[3].pts,fx);
 foxPaper(c,{x:fx,y:fy+5,s:.8,flip:true,tilt:-.2,pal:{fur:'#cf6a3c',furD:'#a8533a',cream:'#eadbd2',sock:'#2a2030',sockD:'#221a28'}});
 flowers(c,LS[3].pts,30,{avoid:[[fx-140,fx+150]],cols:['#c9c3e6','#e6c7d8','#f0e0b0'],mid:'#e0b860',sc:'10,10,30',a:.4});
 bug(c,fx-238,fy-330,1.6,.3);
 bug(c,fx-360,fy-200,1.2,-.4);bug(c,fx+190,fy-260,1.1,2.8);
 for(const[x,y,s]of[[300,520,.8],[520,610,1],[1180,520,.9],[1400,640,.8],[1300,420,.7],[640,460,.7],[160,700,1],[1500,560,.6],[1080,700,.9],[420,380,.6]])firefly(c,x,y,s,.9);
}

// 7 · night (4:3, full page): stars everywhere — and the fox has fallen asleep on the hill. Text goes over the bottom third.
function page7(c){
 sky(c,[[0,'#0e1435'],[.5,'#1d2858'],[1,'#34407a']],0,640);
 const mx=920,my=150;glow(c,mx,my,30,300,'#dfe6ff',.25);
 starfield(c,{n:30,dots:420,y1:470,big:[7,18],avoid:(x,y)=>Math.hypot(x-mx,y-my)<110});
 pf(c,P(crescent(mx,my,64,-.45)),'#fdf0c4',{blur:16,ox:0,oy:0,a:.6,sc:'255,240,190'});
 const LS=hills(c,[
  {y:520,a:70,f:.004,o:4,c:'#2b3870',t:.4,th:30,rim:'rgba(190,205,255,.28)'},
  {y:575,a:60,f:.005,o:3,c:'#202c5e',t:.55,th:36,rim:'rgba(190,205,255,.22)'},
  {fn:x=>690-110*Math.exp(-(((x-430)/300)**2))+fbm(x*.006,9,3)*14,y:640,c:'#17224a',tuft:.5,sa:.45,rim:'rgba(190,205,255,.18)',skipTuft:x=>Math.abs(x-430)<70},
 ],{sc:'5,5,20'});
 const fx=430,fy=yAt(LS[2].pts,fx);
 foxSleep(c,{x:fx,y:fy+3,s:.46,pal:{fur:'#c96f45',furD:'#a6573c',cream:'#e7dccf',sock:'#2a2232'}});
 for(const[x,y,s]of[[560,560,.7],[300,610,.6],[760,520,.6],[180,520,.5],[1040,600,.6]])firefly(c,x,y,s,.8);
}

// 8 · goodnight: close up, the fox asleep in the grass; the stars blink back.
function page8(c){
 sky(c,[[0,'#121a42'],[.55,'#25316a'],[1,'#3a4782']],0,700);
 const mx=260,my=140;glow(c,mx,my,30,280,'#dfe6ff',.22);
 starfield(c,{n:22,dots:300,y1:420,big:[8,20],avoid:(x,y)=>Math.hypot(x-mx,y-my)<110});
 pf(c,P(crescent(mx,my,58,-.3)),'#fdf0c4',{blur:16,ox:0,oy:0,a:.6,sc:'255,240,190'});
 const LS=hills(c,[
  {y:560,a:60,f:.004,o:4,c:'#2a3870',rim:'rgba(190,205,255,.25)'},
  {y:640,a:50,f:.005,o:3,c:'#212e60',t:.45,th:40,rim:'rgba(190,205,255,.2)'},
  {fn:x=>770+fbm(x*.003+1,3,3)*30,y:760,c:'#1d3a4c',tuft:.7,tl:1.5,sa:.45,skipTuft:x=>x>560&&x<1080},
 ],{sc:'5,5,20'});
 const fx=800,fy=yAt(LS[2].pts,fx);
 groundShadow(c,fx+10,fy+30,280,'#0c1830',.5);
 foxSleep(c,{x:fx,y:fy+2,s:1.35,pal:{fur:'#d27447',furD:'#ad5a3c',cream:'#efe2d2',sock:'#2c2232'},sc:'5,8,25'});
 // grass blades in front of the fox
 const g=new Path2D();for(let x=520;x<1110;x+=7){if(R()<.5)continue;const y=fy+38+rnd(0,26),h=rnd(14,46);g.moveTo(x-3,y+6);g.lineTo(x+rnd(-8,8),y-h);g.lineTo(x+3,y+6);g.closePath()}
 pf(c,g,'#24495a',{blur:6,ox:2,oy:-2,a:.4,sc:'5,8,25'});
 flowers(c,LS[2].pts,22,{avoid:[[520,1110]],cols:['#c9c3e6','#e6c7d8','#f0e0b0'],mid:'#e0b860',sc:'5,5,25',a:.4,y0:30,r:[6,12]});
 bug(c,fx+(176-200)*1.35,fy+(283-400)*1.35-8,1.5,-.15);
 for(const[x,y,s]of[[420,560,.9],[1220,520,.9],[1400,640,.8],[640,470,.7],[1080,430,.7],[180,660,.8]])firefly(c,x,y,s,.85);
}

// ---------- the book ----------
// name: file name in public/library/<id>/; w: design width (4:3 pages are 1200 wide); seed: fixed, so a rebuild repaints the same picture.
const BOOK=[
 {name:'cover',w:1200,paint:cover,seed:11,fin:{grain:.24,mottle:.06,vig:.2}},
 {name:'p01',w:1600,paint:page1,seed:7920,fin:{grain:.3,mottle:.08,vig:.2}},
 {name:'p02',w:1600,paint:page2,seed:22,fin:{grain:.3,mottle:.08,vig:.18}},
 {name:'p03',w:1600,paint:page3,seed:33,fin:{grain:.3,mottle:.08,vig:.18}},
 {name:'p04',w:1600,paint:page4,seed:44,fin:{grain:.3,mottle:.08,vig:.18}},
 {name:'p05',w:1600,paint:page5,seed:55,fin:{grain:.26,mottle:.07,vig:.22}},
 {name:'p06',w:1600,paint:page6,seed:66,fin:{grain:.18,mottle:.05,vig:.26}},
 {name:'p07',w:1200,paint:page7,seed:77,fin:{grain:.14,mottle:.04,vig:.28}},
 {name:'p08',w:1600,paint:page8,seed:88,fin:{grain:.14,mottle:.04,vig:.28}},
];
// Paints page i at scale s (device px per design px) and returns a JPEG data URL.
function renderPage(i,s=1.2){const b=BOOK[i];W=b.w;H=900;S=s;
 const cv=makeCanvas(W*S,H*S),c=cv.getContext('2d');c.setTransform(S,0,0,S,0,0);
 R=mul(b.seed);seedNoise();b.paint(c);finish(c,b.fin);
 return cv.toDataURL('image/jpeg',.9)}
window.BOOK=BOOK.map(b=>b.name);window.renderPage=renderPage;
