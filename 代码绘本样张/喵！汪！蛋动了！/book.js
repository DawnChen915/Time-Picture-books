// id: meow-woof | title: 喵！汪！蛋动了！ | motion
/* Animal sounds. One animal more each page, and every sound makes the egg move a little more.
   There is one farmyard: the nest, the fence and the barn never move, whoever has come keeps its place, and nobody
   changes size. What changes is the camera: close to the egg at first, further back as the yard fills up.
   Each page: somebody comes, looks at the egg, calls; everybody waits; then the egg answers.
   Not in the words: mother hen is on every page. She gets off the nest on page 1, flutters over the fence, looks for a worm on
   the far hill, finds one on page 6, comes running on page 8 and gives it to the chick on page 9. */

// ---------- the yard ----------
const NX=800,NY=800,ES=.95;                                            // the nest, and how big the egg is
const ridgeY=x=>455+15*Math.sin(x*.0031+.4)+7*Math.sin(x*.0083),hillY=x=>510+10*Math.sin(x*.0043+1)+4*Math.sin(x*.0127);
const lawnY=x=>642+8*Math.sin(x*.0041+2)+3*Math.sin(x*.0123),frontY=x=>722+9*Math.sin(x*.0037+4)+3*Math.sin(x*.011);
const FENCE=652,LAWN='#2c5a30';
const barnP=g=>{cut(g,'M -90 0 L -90 -110 L 0 -176 L 90 -110 L 90 0 Z','#c9574a',{blur:8});cut(g,'M -108 -100 L 0 -182 L 108 -100 L 96 -88 L 0 -158 L -96 -88 Z','#7d4238',{blur:6});cut(g,'M -34 0 L -34 -78 L 34 -78 L 34 0 Z','#fdf0dc',{blur:4});pen(g,'M -30 -4 L 30 -74 M 30 -4 L -30 -74',6,'#c9574a');cut(g,el(0,-116,15),'#fdf0dc',{blur:3})};
function fenceP(g,x0,x1){for(const dy of[-58,-26])cut(g,`M ${x0} ${FENCE+dy} L ${x1} ${FENCE+dy} L ${x1} ${FENCE+dy+13} L ${x0} ${FENCE+dy+13} Z`,'#f7ead2',{blur:5,a:.24});
 for(let x=Math.ceil(x0/132)*132+40;x<x1;x+=132)cut(g,`M ${x-10} ${FENCE+10} L ${x-10} ${FENCE-78} L ${x} ${FENCE-92} L ${x+10} ${FENCE-78} L ${x+10} ${FENCE+10} Z`,'#fdf3e0',{blur:5,a:.26})}
// Paint f in the world as the camera shows it. ox: the world's x at the left end of the ridges, for a camera left of 0.
const inWorld=(g,cam,f)=>{const W0=W,H0=H,ox=Math.min(0,cam.x);W=1640;H=1000;g.save();g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y);f(ox);g.restore();W=W0;H=H0};
const ridges=(g,ox,list)=>{g.save();g.translate(ox,0);hills(g,list.map(l=>({...l,fn:x=>l.fn(x+ox)})),{seed:41});g.restore()};
const behind=cam=>g=>inWorld(g,cam,ox=>{ridges(g,ox,[{fn:ridgeY,y:470,c:'#d5e3c4',fog:.2},{fn:hillY,y:510,c:'#b2d09c',sa:.2}]);at(g,560,hillY(560)+14,.86,()=>barnP(g))});
const before=cam=>g=>inWorld(g,cam,ox=>{fenceP(g,ox-20,1640);ridges(g,ox,[{fn:lawnY,y:640,c:'#8bbd6c',tuft:.4,sa:.3},{fn:frontY,y:720,c:'#78ad58',sa:.22}]);
 R=mul(77);const bare=(x,y)=>Math.abs(x-NX)<330&&y<868;blooms(g,[ox+10,672,1620,712],26,{skip:bare,r:[4,6.5],gap:[60,110]});blooms(g,[ox+10,858,1620,896],22,{r:[7,10],gap:[70,120]});
 // straw that fell out of the nest
 for(let i=0;i<20;i++){const x=NX+rnd(-1,1)*rnd(120,330),y=NY+rnd(30,72)-Math.max(0,Math.abs(x-NX)-190)*.12,l=rnd(16,30),b=rnd(-.9,.9);limb(g,`M ${x-Math.cos(b)*l/2} ${y-Math.sin(b)*l/2} L ${x+Math.cos(b)*l/2} ${y+Math.sin(b)*l/2}`,rnd(3.5,5),pick(STRAW),{blur:2,oy:1.5,a:.22})}});
const STRAW=['#e9c46f','#d9ad52','#f3d78f','#c99640'];
// The nest, painted once: its back half lies behind whoever is in it, its front half before them.
const nestPiece=front=>piece('nest'+front,[-230,-100,230,50],1.05,g=>{if(!front)cut(g,el(0,-26,176,44),'#b98a3f',{blur:12,oy:5,a:.36});
 for(let i=0;i<(front?70:60);i++){const t=rnd(-1,1),px=t*150,py=(front?2:-46)+Math.sqrt(1-t*t)*(front?10:-14)+rnd(-12,12),l=rnd(40,80),a=(front?t*-.35:t*.4)+rnd(-.35,.35);
  limb(g,`M ${px-Math.cos(a)*l/2} ${py-Math.sin(a)*l/2} Q ${px} ${py+(front?9:-6)} ${px+Math.cos(a)*l/2} ${py+Math.sin(a)*l/2}`,rnd(5,8),pick(STRAW),{blur:3,oy:2,a:.26})}});
const nest=(c,front)=>spin(c,NX,NY,0,1.05,1.05,()=>stamp(c,nestPiece(front)));
const under=(c,x,y,w,a=.36)=>shadowOn(c,x,y,w,w*.13,LAWN,a);

/* A page in the yard. day 0 dawn .. 1 morning; sun [x, y, how far it still climbs] in the picture, not in the world;
   far(c,t,T): what is on the hill behind the fence; near(c,t,T): in the yard. */
function yardPage(name,{w=1600,cam,day,sun,still},make){const tag=JSON.stringify([w,cam,day]);
 return{name,w,seed:717,fin:{grain:.3,mottle:.08,vig:.18},still,back:['yard'+tag,c=>{const h=(470-cam.y)*cam.z;
   sky(c,[[0,ramp([[0,'#f3c9a0'],[.18,'#f2d9b4'],[.36,'#cfe0d6'],[1,'#9fd2e8']],day)],[.6,ramp([[0,'#fbe0b4'],[.3,'#f7e8c6'],[1,'#e6eedd']],day)],[1,'#fcefce']],0,Math.max(300,h+90));
   const g=c.createRadialGradient(sun[0],sun[1],40,sun[0],sun[1],480);g.addColorStop(0,'rgba(255,226,166,.85)');g.addColorStop(1,'rgba(255,226,166,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}],
  make:()=>{const p=make();return{draw(c,t,T){
    sunOver(c,sun[0],sun[1]-sun[2]*(1-Math.exp(-t/7)),T,.88);cloudsOver(c,T,w>1300?[[470,84,215,3],[1340,140,165,2.2]]:[[330,70,200,3],[960,120,150,2.2]],{a:.12,range:w});
    const zoomed=f=>{c.save();camera(c,cam);f();c.restore();Z=1};
    c.drawImage(sheet('hill'+tag,behind(cam)),0,0,W,H);if(p.far)zoomed(()=>p.far(c,t,T));
    c.drawImage(sheet('lawn'+tag,before(cam)),0,0,W,H);zoomed(()=>p.near(c,t,T))},
   tap:p.tap&&((x,y,t)=>p.tap(x/cam.z+cam.x,y/cam.z+cam.y,t))}}}}

// ---------- the egg ----------
// In its own units: 190 tall, standing on (0,0).
const EGG='M 0 -190 C 50 -190 82 -116 82 -74 C 82 -26 46 0 0 0 C -46 0 -82 -26 -82 -74 C -82 -116 -50 -190 0 -190 Z',EBOX=[-86,-194,86,4];
const ZIG=[[-84,-96],[-56,-112],[-36,-88],[-12,-116],[12,-90],[36,-114],[56,-92],[84,-108]];
const HOLES=[null,'M -26 -97 L -12 -115 L 8 -106 L 25 -101 L 24 -80 L 6 -68 L -20 -76 Z','M -45 -104 L -30 -122 L -8 -115 L 12 -127 L 31 -112 L 35 -84 L 12 -74 L -10 -66 L -35 -78 Z',
 'M -58 -112 L -36 -128 L -12 -118 L 12 -134 L 36 -116 L 58 -122 L 60 -88 L 38 -72 L 14 -80 L -10 -66 L -36 -76 L -56 -84 Z'];
const shellP=g=>{cut(g,EGG,'#fdf1dc',{blur:9,oy:4});within(g,EGG,()=>{cut(g,el(26,-60,86,110),'#f6e2c4',{blur:14,a:.1});g.fillStyle='#fdf4e4';g.fill(el(-16,-104,58,78));
 for(const[a,b,r]of[[-40,-60,6],[30,-46,8],[8,-150,6],[-24,-138,4.5],[48,-64,5],[-10,-28,5],[-58,-72,4]]){g.fillStyle='rgba(196,150,110,.5)';g.fill(el(a,b,r,r*.85))}})};
// The crack, as far as it has got (0..1).
function crackOn(c,k){if(k<=.01)return;const n=k*(ZIG.length-1),p=new Path2D();p.moveTo(...ZIG[0]);for(let i=1;i<ZIG.length;i++){if(i<=n)p.lineTo(...ZIG[i]);else{p.lineTo(...mix2(ZIG[i-1],ZIG[i],n-i+1));break}}
 c.save();c.clip(new Path2D(EGG));c.lineCap=c.lineJoin='round';c.strokeStyle='#8a6a50';c.lineWidth=4.2;c.stroke(p);c.restore()}
/* o: {x,y,rot, crack 0..1, hole 0..3, beak 0..1 (how far it pokes out), eyes: {k 0..1 seen, look, blink}} */
function eggAt(c,{x=NX,y=NY-8,rot=0,sy=1,crack=0,hole=0,beak=0,eyes}={}){spin(c,x+rot*62,y,rot,ES,ES*sy,()=>{stamp(c,piece('egg',EBOX,ES,shellP));crackOn(c,crack);
 if(hole){stamp(c,piece('hole'+hole,[-64,-138,64,-62],ES,g=>{pf(g,new Path2D(HOLES[hole]),'#4a3528',{blur:2,ox:0,oy:0,a:.2});within(g,HOLES[hole],()=>{g.fillStyle='rgba(20,10,6,.35)';g.fill(el(0,-120,70,20))})}));
  if(eyes&&eyes.k>.02)within(c,HOLES[hole],()=>eyesOf(c,'wide',17,-101,5.2,eyes.look||[0,0],1-eyes.k*(1-(eyes.blink||0))));
  if(beak>.02)within(c,hole>1?new Path2D(EGG):new Path2D('M -90 -200 H 90 V 0 H -90 Z'),()=>spin(c,0,-90,0,beak,beak,()=>stamp(c,piece('nib',[-16,-14,16,16],ES,g=>{cut(g,'M -13 -7 L 0 -13 L 13 -7 L 0 13 Z','#ee8a35',{blur:3});pen(g,'M -11 -5 L 11 -5',2,'#c9682a')}))))}})}
// The two halves the egg breaks into: the same shell, along the same crack.
const halfP=top=>g=>{const j=ZIG.map(p=>p.join(' ')).join(' L ');g.save();g.clip(new Path2D(top?`M -120 -96 L ${j} L 120 -108 L 120 -260 L -120 -260 Z`:`M -120 -96 L ${j} L 120 -108 L 120 60 L -120 60 Z`));
 const b=new Path2D('M -300 -400 H 300 V 200 H -300 Z');b.addPath(new Path2D(HOLES[3]));g.clip(b,'evenodd');shellP(g);g.restore()};
const shellHalf=(c,top)=>stamp(c,piece('half'+top,EBOX,ES,halfP(top)));
const shellBack=c=>{c.fillStyle='#d8bf98';c.fill(el(0,-86,77,17));c.fillStyle='rgba(90,60,40,.28)';c.fill(el(0,-80,66,13))};
// Bits of shell that fly off at t0 and fall to the ground: [x, y, vx, vy, spin, size, ground].
function chips(c,t,t0,list){for(const[x,y,vx,vy,r,k,g]of list){let u=t-t0;if(u<0)continue;const a=430,h=g-y,ue=(-vy+Math.sqrt(vy*vy+2*a*h))/a;u=Math.min(u,ue);spin(c,x+vx*u,y+vy*u+a*u*u/2,r*u,k,k,()=>stamp(c,piece('chip',[-18,-16,18,16],1.2,g=>cut(g,'M -16 6 L -5 -14 L 16 -7 L 9 12 Z','#fdf1dc',{blur:4}))))}}
// The little lines beside an egg that rocks.
const wobble=(c,x,y,n,a)=>{if(a<=.03)return;c.save();c.globalAlpha=Math.min(1,a);for(let i=0;i<n;i++)both(sd=>pen(c,`M ${x+sd*(100+i*17)} ${y-146+i*9} Q ${x+sd*(115+i*19)} ${y-94} ${x+sd*(100+i*17)} ${y-46-i*9}`,6-i,'#fffaf0'));c.restore()};
const SWAY=.62;                                                        // one rock to a side takes this long
const sway=(u,n)=>u<=0?0:u<n*SWAY?Math.sin(Math.PI*u/SWAY)*(n>1?1-.18*Math.floor(u/SWAY):1):(n%2?-1:1)*.16*Math.exp(-5*(u-n*SWAY))*Math.sin(Math.PI*(u-n*SWAY)/SWAY);

// ---------- everybody ----------
// Where each one sits; to: which side of it the egg is on. The first five come one after the other.
const CAST={cat:{x:435,y:804,s:1.34,to:1,flip:true,voice:'#d9923f'},dog:{x:1060,y:804,s:1.38,to:-1,voice:'#a8693f'},sheep:{x:205,y:768,s:1.5,to:1,voice:'#fffaf0'},
 cow:{x:1390,y:772,s:1.8,to:-1,voice:'#4f4541'},duck:{x:588,y:838,s:1.12,to:1,voice:'#d9742a'}},ORDER=['cat','dog','sheep','cow','duck'],HEN=1.5,CHICK=1.3;
// How each one calls: how long one call is, and when the calls come.
const CALL={cat:{len:.7,at:[0]},dog:{len:.26,at:[0,.46]},sheep:{len:1.1,at:[0]},cow:{len:1.35,at:[0]},duck:{len:.24,at:[0,.42,.84]},hen:{len:.22,at:[0,.34,.68]},chick:{len:.34,at:[0]}};
const callEnd=n=>CALL[n].at.at(-1)+CALL[n].len;
const calling=(n,t,starts)=>{let m=0;for(const s of starts)for(const a of CALL[n].at){const u=(t-s-a)/CALL[n].len;if(u>0&&u<1)m=Math.max(m,io(seg(u,0,.22))*(1-io(seg(u,.7,1)))*(n==='sheep'?.84+.16*wag(t,8):n==='cat'?1-.35*u:1))}return m};
function voices(c,n,x,y,a,t,starts,s=1.1){for(const st of starts)for(const k of CALL[n].at)voiceAt(c,x,y,a,CAST[n]?.voice||(n==='hen'?'#dd4f45':'#ee9a35'),t-st-k,{s,len:Math.max(.3,CALL[n].len)})}
/* One of the first five, as it is now. o: {x,y,rot,squash, gaze [x,y] what it looks at, say, wow 0..1 startled, joy 0..1, step, walk, air, tilt,
   lean, L, R}; x and tilt are as seen in the picture, whichever way it is turned. */
function beast(c,n,o,T){const b=CAST[n],i=ORDER.indexOf(n),{x=b.x,y=b.y,rot=0,squash=0,gaze=[NX,NY-100],say=0,wow=0,joy=0,step,walk=0,air=0,tilt=0,nod=0,eyes}=o,s=b.s,f=b.flip?-1:1;
 const hop=-26*bump(wow,0,1)-0,br=.5+.5*wag(T,.27,i*.21),bl=blinkAt(T,i+2);
 if(n==='duck'){const o2={x,y:y+hop,s,rot,squash:squash-.05*say,breath:br,walk,head:tilt-.16*say-.12*joy,look:gaze[0]>x?1.5:-1,say,blink:bl,eyes:eyes||(joy>.5?'happy':'open'),wing:Math.max(.5*say,joy*(.6+.4*wag(T,3))),tail:0};duckling(c,o2);return o2}
 const hx=x,hy=y-138*s,dx=gaze[0]-hx,dy=gaze[1]-hy,d=Math.hypot(dx,dy)||1,k=Math.min(.8,d/160);
 const up=Math.max(air,joy),L0=n==='cat'&&!joy?[-34,-40]:[-34,-44],hand=(sd,h)=>h||mix2([sd*34,L0[1]],[sd*66,-118],up*(joy?1:.4));
 const p={kind:n,x,y:y+hop,s,flip:b.flip,rot,squash:squash-.05*say,breath:br,blink:bl,look:[dx/d*k*f,dy/d*k],tilt:(tilt+dx/d*.05-b.to*.05*say)*f,nod:nod-7*say,say:Math.max(say,joy*.75),
  eyes:eyes||(wow>.05&&wow<1?'wide':joy>.5?'happy':'open'),mouth:say<.04&&wow>.05&&wow<1?'o':undefined,ears:[.12*say+.2*wow*(1-wow)*4,.12*say+.2*wow*(1-wow)*4],
  tail:n==='dog'?.22*wag(T,o.wagging?4.2:1.3)*(o.wagging||joy?1:.5):n==='cat'?.13*wag(T,.35):.12*wag(T,.5),pose:step?'stand':'sit',step:step||[0,0],front:o.front,L:hand(-1,o.L),R:hand(1,o.R)};
 puppet(c,p);return p}
const mouthOf=n=>{const b=CAST[n];return n==='duck'?[108,-112,-.2]:n==='cow'?[80,-136,-.45]:n==='sheep'?[82,-120,-.35]:[74,-124,-.3]};
const beastVoice=(c,n,x,y,t,starts,s=1.1)=>{const b=CAST[n],[a,h,r]=mouthOf(n);voices(c,n,x+b.to*a*b.s,y+h*b.s,b.to>0?r:Math.PI-r,t,starts,s*(n==='cow'?1.25:1))};
const beastAt=(n,x,y,o={})=>{const b=CAST[n],X=o.x??b.x,Y=o.y??b.y,w=n==='duck'?75:62;return Math.abs(x-X)<w*b.s&&y>Y-(n==='duck'?150:200)*b.s&&y<Y+14};
const shade5=(c,n,o,air=0)=>under(c,o.x??CAST[n].x,(o.ground??CAST[n].y)+3,CAST[n].s*(n==='duck'?62:84)*(1-.3*air),.36*(1-.5*air));
// Mother hen on the hill: smaller the further she is. y is the ground she stands on.
const henS=y=>clamp(.42+.00372*(y-510),.42,HEN);

// ---------- pages 2 to 6: somebody comes ----------
const EDGE=130;
// How the n-th one gets in: {x,y,rot,squash,step,walk,air,ground, there: when it has arrived}.
function comeIn(n,t,cam){const b=CAST[n],L=cam.x-EDGE,Rr=cam.x+1600/cam.z+EDGE,hop=list=>{const l=leaps(t,list.map(([a,z,p,q,h])=>[a,z,[p,b.y],[q,b.y],h]));return{x:l.x,y:l.y,rot:l.rot*.6,squash:l.squash,air:l.air,ground:b.y}};
 if(n==='cat')return hop([[.35,.85,L,(L+b.x)/2,60],[1.12,1.62,(L+b.x)/2,b.x,80]]);
 if(n==='dog')return{...hop([[.3,.62,Rr,b.x+(Rr-b.x)*.66,55],[.74,1.06,b.x+(Rr-b.x)*.66,b.x+(Rr-b.x)*.33,55],[1.18,1.52,b.x+(Rr-b.x)*.33,b.x,60]]),wagging:true};
 if(n==='sheep')return hop([[.35,.85,L,(L+b.x)/2,46],[1.12,1.62,(L+b.x)/2,b.x,46]]);
 if(n==='cow'){const k=seg(t,.2,2.5),x=lerp(Rr+60,b.x,k),q=k*5,on=k<1;return{x,y:b.y,rot:on?.045*Math.sin(q*Math.PI):0,step:t<2.7?[Math.max(0,Math.sin(q*Math.PI)),Math.max(0,-Math.sin(q*Math.PI))]:undefined,squash:t<2.7?0:.16*bump(t,2.7,.4),ground:b.y}}
 const k=seg(t,.2,2.7),x=lerp(L,b.x,k);return{x,y:b.y,walk:k<1&&k>0?k*13:0,rot:k<1?.05*Math.sin(k*13*Math.PI):0,ground:b.y}}
// first: when it calls; sways: how the egg answers; crack: [from, to]; the calls come round three times.
function visit(no,{who,first,sways,amp=.17,crack=[0,0],cam,hen:[ha,hb]}){return()=>{const cast=ORDER.slice(0,who),guest=cast[who-1],AGAIN=[first,first+9,first+18],poke=[];
 const E0=first+callEnd(guest)+.45,snap=no===5?E0+sways*SWAY+.1:0,snaps=no===6?[E0+.1,E0+1.15]:[];
 const starts=(n,t)=>[...(n===guest?AGAIN:[]),...poke.filter(p=>p.n===n).map(p=>p.t)];
 const rocks=t=>{const l=[...AGAIN.map(a=>a+callEnd(guest)+.45),...poke.map(p=>p.t+callEnd(p.n)+.4)];let r=0;for(const e of l)r+=sway(t-e,sways)*amp;return clamp(r,-.24,.24)};
 return{
  far(c,t,T){const u=no===6?seg(t,.6,3):seg(t,.8,9),x=lerp(ha,hb,u),y=hillY(x)+4,walking=u>0&&u<1,s=henS(y);
   const dig=no===6?(t>3.2&&t<5.6?1:0):walking?0:1,peck=dig?Math.max(0,wag(t,no===6?1.6:.45))**2:0,got=no===6?seg(t,5.6,6.1):0;
   henny(c,{x,y:y+(got?-14*bump(t,5.65,.35):0),s,flip:true,walk:walking?u*(ha-hb)/7:0,head:walking?.08*wag(t,2):peck*1.25-.25*got,rot:-0+(peck?-.22*peck:0),blink:blinkAt(T,9),tail:.1*wag(T,.6),worm:got})},
  near(c,t,T){const g=comeIn(guest,t,cam),there=t>first-.7,r=sways?rocks(t):0,gaze=there?[NX,NY-90]:[g.x,g.y-130];
   const wowT=no===5?snap:no===6?snaps[1]:-9,wow=seg(t,wowT+.02,wowT+1.7),look=n=>{const o={gaze,say:calling(n,t,starts(n,t)),wow:wow<1?wow:0,wagging:n==='dog'&&t<first+3};return n===guest?{...g,...o,gaze:[NX,NY-90],L:null&&0}:o};
   // after its call the guest leans over and waits
   const wait=io(seg(t,first+callEnd(guest)+.1,first+callEnd(guest)+.6))*(1-io(seg(t,E0+1.6,E0+2.2)));
   const back=cast.filter(n=>n!=='duck').sort((a,b)=>CAST[a].y-CAST[b].y),pose={};for(const n of cast){pose[n]=look(n);if(n===guest&&n!=='duck'){pose[n].tilt=CAST[n].to*.13*wait}}
   under(c,NX,NY+18,215,.34);
   for(const n of back){shade5(c,n,pose[n],pose[n].air||0);beast(c,n,pose[n],T)}
   nest(c,0);const jolt=(no===5?[snap]:snaps).reduce((m,a)=>m+.09*kick(t,a,5,9),0);
   wobble(c,NX,NY-8,Math.min(2,Math.max(1,sways)),Math.abs(r)/amp*1.3);
   let k=crack[0],hole=0,beak=0;if(no===5)k=lerp(0,.57,eo(seg(t,snap,snap+.4)));if(no===6){k=lerp(.57,1,eo(seg(t,snaps[0],snaps[0]+.45)));hole=t>snaps[1]?1:0;const b=t-snaps[1]-.55;beak=b>0?pop(seg(b,0,.3))*(.78+.22*Math.abs(wag(b,.8))):0}
   eggAt(c,{rot:r+jolt,crack:k,hole,beak});nest(c,1);
   if(no===6)chips(c,t,snaps[1],[[NX-6,NY-98,-46,-150,5,.8,NY+34],[NX+10,NY-90,60,-120,-4,.6,NY+40]]);
   if(cast.includes('duck')){shade5(c,'duck',pose.duck);beast(c,'duck',pose.duck,T)}
   for(const n of cast)beastVoice(c,n,pose[n].x??CAST[n].x,pose[n].y??CAST[n].y,t,starts(n,t));
   // 咔！
   for(const a of no===5?[snap]:snaps)zap(c,NX+(no===5?-10:0),NY-104,t-a)},
  tap(x,y,t){if(t<first-.4)return null;for(const n of[...cast].reverse())if(beastAt(n,x,y)){if(calling(n,t,starts(n,t))>0||poke.some(p=>t-p.t<.6))return null;poke.push({n,t});if(poke.length>6)poke.shift();return{sound:n}}return null}}}}
// Short paper strokes that jump out where the shell cracks.
function zap(c,x,y,u,s=1){if(u<=0||u>.55)return;const k=eo(seg(u,0,.25)),a=1-seg(u,.3,.55);c.save();c.globalAlpha=a;for(let i=0;i<7;i++){const t=-Math.PI*(.08+.84*i/6),r0=(88+30*k)*s,r1=r0+(18+22*k)*s;reach(c,`M ${x+Math.cos(t)*r0} ${y+Math.sin(t)*r0} L ${x+Math.cos(t)*r1} ${y+Math.sin(t)*r1}`,7*s,'#fffaf0',{a:.24})}c.restore()}

// 1 · quiet: only the egg. The hen has just got off it and is on her way out, over the fence.
function page1(){let poke=-99;const G0=[NX+6,NY-46],G1=[1010,814],G2=[1190,706],G3=[1236,606];const says=()=>[3.5,poke];
 const hen=(t,T)=>{const o={flip:false,breath:.5+.5*wag(T,.3),blink:blinkAt(T,1),tail:.08*wag(T,.5)};
  if(t<1.05)return{...o,x:G0[0],y:G0[1]-10*io(seg(t,.75,1)),s:HEN,sit:t<.8,ground:null,head:.12*bump(t,.15,.7)};
  if(t<1.75){const l=leap(t,1.05,1.65,G0,G1,70);return{...o,x:l.x,y:l.y,s:HEN,rot:l.rot*.5,squash:l.squash*.6,air:l.air,flap:l.air>0?wag(t,5):null,ground:lerp(NY,G1[1],l.u)}}
  if(t<4.75){const k=io(seg(t,1.85,3.3)),p=mix2(G1,G2,k),turn=t>3.4&&t<4.6;return{...o,x:p[0],y:p[1],s:henS(p[1]),walk:k>0&&k<1?k*7:0,flip:turn,head:turn?.1+.1*bump(t,3.6,.8):k<1?.07*wag(t,2.6):0,ground:p[1]}}
  if(t<5.8){const l=leap(t,4.95,5.75,G2,G3,120);return{...o,x:l.x,y:l.y,s:lerp(henS(G2[1]),henS(G3[1]),l.u),squash:l.squash*.6,air:l.air,flap:l.air>0?wag(t,5):null,ground:lerp(G2[1],G3[1],l.u),over:l.u>.42}}
  const k=seg(t,6,10.5),x=lerp(G3[0],1330,k),y=lerp(G3[1],hillY(1330)+4,k),peck=k<1?0:Math.max(0,wag(t,.45))**2;return{...o,x,y,s:henS(y),walk:k<1?k*13:0,head:k<1?.07*wag(t,2.6):peck*1.2,rot:peck*.22,ground:y,over:true}};
 const show=(c,t,T)=>{const o=hen(t,T);o.say=calling('hen',t,says());if(o.ground!=null)under(c,o.x,o.ground+2,62*o.s*(1-.3*(o.air||0)),.34*(1-.4*(o.air||0)));henny(c,o);const m=henPoint(o,[112,-136],true);voices(c,'hen',...m,o.flip?Math.PI+.2:-.2,t,says(),.62*o.s)};
 return{far(c,t,T){if(hen(t,T).over)show(c,t,T)},
  near(c,t,T){under(c,NX,NY+18,215,.34);nest(c,0);eggAt(c);if(t<1.05)show(c,t,T);nest(c,1);if(t>=1.05&&!hen(t,T).over)show(c,t,T)},
  tap(x,y,t){const o=hen(t,0);if(Math.abs(x-o.x)<100*o.s&&y>o.y-200*o.s&&y<o.y+20&&t-poke>1){poke=t;return{sound:'hen'}}return null}}}

// 7 · very close: a hole in the shell and two eyes in the dark. The cat, the dog and the duck lean in.
const NEAR={cat:{x:610,rot:.15,squash:.17},dog:{x:1006,rot:-.13,squash:.17},duck:{x:562,y:884}};
function page7(){let poke=-99;const S1=1.5,S2=2.4,EYES=3.3,mouse=u=>u;
 return{near(c,t,T){const k=io(seg(t,.35,1.2)),hole=t<S1?1:t<S2?2:3,e=t-EYES,tuck=t-poke<1.5?1-pop(seg(t-poke,.7,1.1)):0;
   const cyc=((e-1.2)%6+6)%6,lk=e<1.2?[0,.1]:[lerp(0,-.8,io(seg(cyc,0,.3))-io(seg(cyc,1.3,1.6)))+lerp(0,.8,io(seg(cyc,1.8,2.1))-io(seg(cyc,3.1,3.4))),.12];
   const wow=seg(t,EYES+.35,EYES+1.9),eye={k:pop(seg(e,0,.35))*(1-tuck),look:lk,blink:Math.max(bump(e,.55,.18),bump(e,.82,.18),e>1.2?bump(cyc,4.4,.18):0)};
   for(const n of['cat','dog']){const q=NEAR[n],b=CAST[n];beast(c,n,{x:lerp(b.to>0?500:1130,q.x,k),y:b.y-26*bump(t,.35,.42)-26*bump(t,.8,.4),rot:q.rot*io(seg(t,.9,1.4))-b.to*.07*bump(wow,0,.8),squash:q.squash*io(seg(t,.9,1.4)),gaze:[NX,NY-104],wow:wow<1?wow:0,eyes:t>EYES+.3?'wide':undefined},T)}
   under(c,NX,NY+18,215,.34);nest(c,0);const j=[S1,S2].reduce((m,a)=>m+.05*kick(t,a,5,9),0)+.018*wag(t,2.2)*bump(t,.9,2.2);
   eggAt(c,{crack:1,hole,beak:(1-io(seg(t,.3,.7)))*.8,eyes:eye,rot:j});nest(c,1);
   chips(c,t,S1,[[NX+22,NY-100,48,-110,5,.8,NY+20]]);chips(c,t,S2,[[NX-40,NY-112,-52,-110,-5,.95,NY+18],[NX+44,NY-108,64,-90,4,.7,NY+24]]);
   beast(c,'duck',{...NEAR.duck,y:lerp(960,884,pop(seg(t,.9,1.4))),tilt:-.22,gaze:[NX,0]},T)},
  tap(x,y,t){if(t>EYES+.5&&Math.hypot((x-NX)/85,(y-(NY-105))/95)<1&&t-poke>1.6){poke=t;return{sound:'chirp',bird:4,soft:true}}for(const n of['duck','cat','dog'])if(t>1.4&&beastAt(n,x,y,NEAR[n]))return{sound:n};return null}}}

// 8 · out it comes (4:3, the whole page; the words go over the bottom third)
const POPS=1.35,HAT=.96,CHIRP8=2.75;
const hatOn=(tilt=0)=>c=>spin(c,2,2,.1+tilt,HAT*ES/CHICK,HAT*ES/CHICK,()=>{c.translate(0,118);shellHalf(c,true)});
function page8(){let poke=-99;const starts=[CHIRP8,CHIRP8+3.4,CHIRP8+6.8,CHIRP8+10.2];
 const calls=()=>[...starts,poke];
 return{far(c,t,T){const k=seg(t,1.6,4.1),x=lerp(1010,898,k),y=lerp(hillY(1010)+4,632,k),s=henS(y),stop=t>4.15,j=stop?bump(((t-4.15)%2.4),0,.45):0;
   henny(c,{x,y:y-(stop?24*j:0),s,flip:true,worm:1,walk:k>0&&k<1?k*17:0,flap:k>0&&k<1||j?wag(t,4):null,head:k>0&&k<1?-.12:.06,rot:k>0&&k<1?-.1:0,blink:blinkAt(T,1),tail:.1*wag(t,1.4)})},
  near(c,t,T){const out=t-POPS,joy=out>0?1:0,say=calling('chick',t,calls()),jump=calls().reduce((m,a)=>m+bump(t,a-.05,.42),0);
   const cheer=i=>out>.25?bump(((out-.25+i*.13)%1.7),0,.5):0;
   for(const n of['cat','dog']){const b=CAST[n],x=n==='cat'?572:1082,h=cheer(n==='cat'?0:2);under(c,x,b.y+3,115,.34*(1-.4*h));beast(c,n,{x,y:b.y-30*h,air:h,joy:out>.25?1:0,wow:0,eyes:out>.25?'happy':'wide',gaze:[NX,NY-120],wagging:true},T)}
   under(c,NX,NY+18,215,.34);nest(c,0);
   if(out<=0){const a=seg(t,.15,POPS);eggAt(c,{crack:1,hole:3,rot:.085*a*wag(t,4.5),sy:1+.03*a*wag(t,9),eyes:{k:1-seg(t,.7,.9),look:[0,.1]}})}
   else{const up=pop(seg(out,0,.45)),base=NY-8,cy=lerp(base+58,base-30,up)-20*jump,o={x:NX,y:cy,s:CHICK,feet:false,say,wings:clamp(lerp(0,.85,pop(seg(out,.15,.5)))+.15*wag(t,2.5)*(jump>.05?1:.25)),eyes:say>.1||jump>.1?'happy':'open',look:[t>4.2?.55:0,t>4.2?-.55:-.1],blink:blinkAt(T,6),breath:.5+.5*wag(T,.4),rot:.03*wag(t,.8)};
    spin(c,NX,base,0,ES,ES,()=>shellBack(c));
    const LANDS=.95,fall=out/LANDS,hat=[NX+2.6,cy-(88-2)*CHICK];
    // what is still in the shell stays in it: the chick shows only above the rim
    c.save();c.beginPath();c.rect(0,0,2000,base-60);c.clip();peep(c,{...o,hat:fall>=1?hatOn(.12*kick(out,LANDS,2,3)+.05*jump):c=>{}});c.restore();
    if(fall<1){const x=lerp(NX,hat[0],fall),y=lerp(base-118*ES,hat[1],fall)-4*96*fall*(1-fall);spin(c,x,y,lerp(0,.1+6.2832,io(fall)),ES*lerp(1,HAT,fall),ES*lerp(1,HAT,fall),()=>{c.translate(0,118);shellHalf(c,true)})}
    spin(c,NX,base,.03*kick(out,0,3,4),ES,ES,()=>shellHalf(c,false));
    voices(c,'chick',NX+88,cy-104,-.5,t,calls(),.8);voices(c,'chick',NX-88,cy-104,Math.PI+.5,t,calls(),.8)}
   nest(c,1);zap(c,NX,NY-110,out,1.25);
   chips(c,t,POPS,[[NX-50,NY-110,-120,-190,6,.9,NY+36],[NX+50,NY-110,130,-170,-5,1,NY+44],[NX-20,NY-130,-60,-260,4,.7,NY+52],[NX+24,NY-130,48,-280,-6,.75,NY+30],[NX+64,NY-96,170,-90,5,.6,NY+58]]);
   const h=cheer(1);under(c,598,841,70,.34*(1-.4*h));beast(c,'duck',{x:598,y:838-24*h,joy:joy&&out>.25?1:0,gaze:[NX,0]},T)},
  tap(x,y,t){if(t>CHIRP8&&Math.hypot(x-NX,y-(NY-110))<95&&t-poke>.6){poke=t;return{sound:'chirp',bird:4}}for(const n of['duck','cat','dog'])if(t>POPS+.5&&beastAt(n,x,y,{x:n==='cat'?572:n==='dog'?1082:598}))return{sound:n};return null}}}

// The empty shell, lying in the grass beside the nest.
const SHELLS=c=>{under(c,1226,842,96,.3);spin(c,1262,842,.1,ES,ES,()=>{c.translate(0,104);shellHalf(c,true)});spin(c,1184,846,-.24,ES,ES,()=>{shellBack(c);shellHalf(c,false)})};
// 9 · mother is back: a worm for the chick, and then under her wing
function page9(){let poke=-99;const CL=[3.25],LAND=[866,NY-4],clucks=()=>[...CL,CL[0]+9,poke];
 const hen=(t,T)=>{const o={flip:true,breath:.5+.5*wag(T,.3),blink:blinkAt(T,1),worm:t<2.75?1:0,s:HEN,tail:.07*wag(T,.5)};
  if(t<1.6){const l=leap(t,.45,1.45,[898,632],LAND,150);return{...o,x:l.x,y:l.y,s:lerp(henS(632),HEN,l.u),squash:l.squash*.6,air:l.air,flap:l.air>0?wag(t,4.5):null,over:l.u>.3}}
  const down=io(seg(t,1.75,2.15))*(1-io(seg(t,2.85,3.15))),sit=io(seg(t,4.4,4.85));
  return{...o,over:true,x:lerp(LAND[0],850,sit),y:lerp(LAND[1],NY+20,sit),sit:t>4.62,head:.42*down+.14*io(seg(t,5.6,6.2)),look:t>1.7?1:0,wing:.5*calling('hen',t,clucks()),eyes:t>6?'shut':'open',squash:.05*bump(t,4.4,.6)}};
 const show=(c,t,T)=>{const o=hen(t,T);o.say=calling('hen',t,clucks());if(o.say&&t<4.4)o.head-=.1*o.say;henny(c,{...o,folded:t<4.75});return o};
 return{far(c,t,T){if(!hen(t,T).over)show(c,t,T)},
  near(c,t,T){for(const n of['cat','dog'])shade5(c,n,{x:n==='cat'?560:1062}),beast(c,n,{x:n==='cat'?560:1062,gaze:[NX,NY-150],joy:0,eyes:t>6.2?'happy':undefined,wagging:true},T);
   under(c,NX,NY+18,215,.34);nest(c,0);let o=null;if(hen(t,T).over)o=show(c,t,T);
   // the chick jumps for the worm, gulps it down, and snuggles in
   const eat=t>2.75,go=io(seg(t,4.75,5.35)),beg=t>1.5&&!eat,o2={x:lerp(736,724,go),y:NY-6-(beg?18*Math.abs(wag(t,1.3)):0)-(go>0&&go<1?8*Math.abs(Math.sin(go*9)):0),s:CHICK,feet:false,say:beg?.85:.5*bump(t,3.02,.2),wings:beg?.6+.3*wag(t,2.6):0,squash:eat?.12*kick(t,2.78,2,4):0,eyes:t>5.7?'happy':eat&&t<3.6?'happy':'open',look:beg?[.5,-.8]:[.5,-.4],rot:.09*io(seg(t,5.3,5.7)),blink:blinkAt(T,6),breath:.5+.5*wag(T,.4)};
   peep(c,o2);if(o&&t>=4.75)henWing(c,o,t<5.3?.0+.2*pop(seg(t,4.75,5)):lerp(.2,1.24,io(seg(t,5.3,5.8))));
   nest(c,1);SHELLS(c);
   under(c,536,843,70,.34);beast(c,'duck',{x:536,y:840,gaze:[NX,0],joy:0,eyes:t>6.2?'happy':undefined},T);
   if(o)for(const a of clucks()){const m=henPoint(o,[118,-138],true);voices(c,'hen',...m,Math.PI+.35,t,[a],.95)}
   // hearts float up
   for(let i=0;i<6;i++){const u=(t-6.1-i*1.05);if(u<0||t>16)continue;const v=(u%6.3)/2.6;if(v>1)continue;spin(c,700+[0,46,-34,20,-14,38][i]+10*wag(v,1,i*.3),566-128*eo(v),.14*wag(v,.8,i*.2),pop(seg(v,0,.18))*[1,.75,.9,.7,1,.8][i],pop(seg(v,0,.18))*[1,.75,.9,.7,1,.8][i],()=>{c.globalAlpha=1-seg(v,.75,1);stamp(c,piece('heart',[-34,-40,34,24],1,g=>cut(g,'M 0 18 C -34 -6 -24 -34 -4 -26 Q 0 -22 0 -18 Q 0 -22 4 -26 C 24 -34 34 -6 0 18 Z','#e8736a',{blur:5})));c.globalAlpha=1})}},
  tap(x,y,t){if(t>1.6&&Math.abs(x-728)<62&&y>NY-140&&y<NY+10)return{sound:'chirp',bird:4,soft:t>5.8};if(t>1.6&&Math.abs(x-850)<140&&y<NY+10&&y>NY-280&&t-poke>1){poke=t;return{sound:'hen',soft:t>5.8}}for(const n of['duck','cat','dog'])if(beastAt(n,x,y,{x:n==='cat'?560:n==='dog'?1062:536}))return{sound:n};return null}}}

// 10 · everybody in a row beside the nest, one after the other, in the order of the words; then they listen for you.
const ROW={cat:[-362,806],dog:[-160,806],sheep:[62,800],cow:[318,800],duck:[540,836],hen:[768,NY+20],chick:[934,NY-4]},ALL=Object.keys(ROW),TURN={cat:.9,dog:1.85,sheep:2.85,cow:4.2,duck:5.8,hen:7.05,chick:8.1},TUTTI=9.1,EAR=10.9,ROUND=16;
const NOTE={cat:['#d9923f',-300],dog:['#a8693f',-296],sheep:['#8ea4cc',-352],cow:['#4f4541',-404],duck:['#ee8a35',-206],hen:['#dd4f45',-330],chick:['#d9a02c',-186]};
function page10(){const poke={};
 return{near(c,t,T){const lap=t<EAR+ROUND*2?Math.floor(Math.max(0,t-.2)/ROUND):1,u=t-lap*ROUND,all=bump(u,TUTTI,.5)+bump(u,TUTTI+.62,.5),ear=io(seg(u,EAR,EAR+.5))*(1-io(seg(u,EAR+3.6,EAR+4.1)));
   const st=n=>[lap*ROUND+TURN[n],poke[n]??-99],mine=n=>calling(n,t,st(n)),hopOf=n=>st(n).reduce((m,a)=>m+CALL[n].at.reduce((q,b)=>q+bump(t,a+b-.04,Math.min(.5,CALL[n].len+.14)),0),0);
   under(c,NX,NY+18,215,.34);
   const four=['cat','dog','sheep','cow'];for(const n of four){const[x,y]=ROW[n],h=clamp(hopOf(n)+all),b=CAST[n];under(c,x,y+3,b.s*84*(1-.2*h),.36*(1-.4*h));
    // listening: a paw behind the ear
    beast(c,n,{x,y:y-30*h,air:h*.6,joy:Math.min(1,all*1.6),say:Math.max(mine(n),0),gaze:[x,y-138*b.s+20],tilt:.1*ear*(b.flip?1:-1),wagging:n==='dog',eyes:mine(n)>.1?'happy':undefined,[b.flip?'L':'R']:ear>.02?mix2([b.flip?-34:34,-44],[b.flip?-80:80,-126],ear):undefined,front:ear>.02},T)}
   nest(c,0);const hh=clamp(hopOf('hen')+all),H={x:ROW.hen[0],y:ROW.hen[1]-14*hh,s:HEN,sit:true,say:Math.max(mine('hen'),all*.8),wing:.6*hh,eyes:mine('hen')>.1||all>.1?'happy':'open',blink:blinkAt(T,1),head:-.1*hh+.12*ear,breath:.5+.5*wag(T,.3),tail:.07*wag(T,.5)};henny(c,H);
   const ch=clamp(hopOf('chick')+all);peep(c,{x:ROW.chick[0],y:ROW.chick[1]-24*ch,s:CHICK,feet:false,say:Math.max(mine('chick'),all*.9),wings:clamp(ch*1.1),eyes:ch>.1?'happy':'open',blink:blinkAt(T,6),rot:.13*ear,breath:.5+.5*wag(T,.4)});nest(c,1);
   const dh=clamp(hopOf('duck')+all);under(c,ROW.duck[0],ROW.duck[1]+3,70,.34);beast(c,'duck',{x:ROW.duck[0],y:ROW.duck[1]-20*dh,say:Math.max(mine('duck'),all*.8),joy:Math.min(1,all*1.6),tilt:-.14*ear,gaze:[9999,0],eyes:mine('duck')>.1?'happy':undefined},T);
   // every call leaves a note above the one who called
   ALL.forEach((n,i)=>{const[col,dy]=NOTE[n],on=lap>0&&u<0?1:pop(seg(u,TURN[n]+.1,TURN[n]+.45))*(1-io(seg(u,ROUND-.6,ROUND-.2)));if(on<=.02)return;const again=t-(poke[n]??-99),k=(1+.35*bump(again,0,.5)+.25*all)*1.3*on;
    spin(c,ROW[n][0]+(i%2?16:-8)+(n==='hen'?70:n==='chick'?58:0),ROW[n][1]+dy-8*Math.abs(wag(T,.4,i*.17))-10*all,(i%2?.16:-.14)+.06*wag(T,.5,i*.2),k,k,()=>stamp(c,piece('note'+col,[-14,-42,28,12],1.3,g=>note(g,0,0,1,col))))})},
  tap(x,y,t){for(const n of['chick','duck','hen','cat','dog','sheep','cow']){const[X,Y]=ROW[n],hit=n==='chick'?Math.abs(x-X)<62&&y>Y-150&&y<Y+20:n==='hen'?Math.abs(x-X)<130&&y>Y-280&&y<Y:beastAt(n,x,y,{x:X,y:Y});if(hit&&t-(poke[n]??-99)>callEnd(n)+.1){poke[n]=t;return n==='chick'?{sound:'chirp',bird:4}:{sound:n}}}return null}}}

// Cover (4:3): the egg between the cat and the dog. The title goes over the bottom quarter.
function cover(){let pk={cat:-99,dog:-99};
 return{near(c,t,T){const P=6.4,lap=Math.floor(Math.max(0,t-1.6)/P),u=t-1.6-lap*P,at0=n=>[1.6+lap*P+(n==='cat'?.5:1.7),pk[n]],hold=1-io(seg(t,.7,1));
   const events=[1.6+lap*P+3.1,...Object.values(pk).map(a=>a+1.1)];let r=.1*(t<.7?1:spring(t,.7,1.1,2.6));for(const e of events)r+=.13*sway(t-e,2);
   for(const n of['cat','dog']){const x=n==='cat'?556:1046,b=CAST[n];under(c,x,b.y+3,115,.36);beast(c,n,{x,say:Math.max(hold,calling(n,t,at0(n))),gaze:[NX,NY-100],wagging:true},T)}
   under(c,NX,NY+18,215,.34);nest(c,0);wobble(c,NX,NY-8,2,Math.abs(r)*11);eggAt(c,{rot:r,crack:.57});nest(c,1);
   for(const n of['cat','dog']){const x=n==='cat'?556:1046;beastVoice(c,n,x,CAST[n].y,t,at0(n));if(t<1.4)beastVoice(c,n,x,CAST[n].y,.4+Math.max(0,t-.6)*.9,[0])}},
  tap(x,y,t){for(const n of['cat','dog'])if(beastAt(n,x,y,{x:n==='cat'?556:1046})&&t-pk[n]>1){pk[n]=t;return{sound:n}}return null}}}

// ---------- the book ----------
const C2={x:229,y:267,z:1.4},C3={x:160,y:194,z:1.25},C4={x:46,y:112,z:1.12},C5={x:0,y:14,z:1};
const BOOK=[yardPage('cover',{w:1200,cam:{x:356,y:330,z:1.35},day:.8,sun:[1010,96,0],still:0},cover),
 yardPage('p01',{cam:{x:327,y:312,z:1.5},day:0,sun:[1130,262,44],still:3.9},page1),
 yardPage('p02',{cam:C2,day:.17,sun:[1140,206,24],still:3},visit(2,{who:1,first:2.6,sways:0,cam:C2,hen:[1330,1275]})),
 yardPage('p03',{cam:C3,day:.33,sun:[1140,196,20],still:3.95},visit(3,{who:2,first:2.5,sways:1,cam:C3,hen:[1275,1210]})),
 yardPage('p04',{cam:C4,day:.5,sun:[1130,176,16],still:4.4},visit(4,{who:3,first:2.6,sways:2,cam:C4,hen:[1210,1130]})),
 yardPage('p05',{cam:C5,day:.67,sun:[1080,160,14],still:7},visit(5,{who:4,first:3.4,sways:2,cam:C5,hen:[1130,1060]})),
 yardPage('p06',{cam:C5,day:.83,sun:[1080,144,8],still:8},visit(6,{who:5,first:3.5,sways:2,amp:.12,cam:C5,hen:[1060,1010]})),
 yardPage('p07',{cam:{x:533,y:562,z:3},day:1,sun:[1130,-400,0],still:5.1},page7),
 yardPage('p08',{w:1200,cam:{x:425,y:396,z:1.6},day:1,sun:[1010,20,0],still:6.42},page8),
 yardPage('p09',{cam:{x:284,y:298,z:1.55},day:1,sun:[1130,112,0],still:7.4},page9),
 yardPage('p10',{cam:{x:-492,y:14,z:1},day:1,sun:[1330,130,0],still:9.32},page10)];
