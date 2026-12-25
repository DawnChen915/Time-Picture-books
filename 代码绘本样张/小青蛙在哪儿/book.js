// id: where-is-frog | title: 小青蛙在哪儿？ | motion
/* Six position words with one frog and one cardboard box: 上面 下面 里面 外面 前面 后面.
   There is one meadow and one box, and a page starts where the one before it ended, so a child can follow the frog.
   The box is a real box: its bottom is taped shut, its other end is open. It starts upside down (taped end up), the
   frog tosses it the right way up on page 4 and back again on page 6; the paper leaf turns with it.
   The frog and the box are layered on purpose: whatever the words say is what covers what.
   Not in the words: the little snail starts at the left edge on page 1 and only gets to the box on the last page. */

// ---------- the box ----------
const BX=800,GY=742,BW=430,BH=290,RIM=GY-BH,FS=1.45;       // where it stands, and how big the frog always is
const KR='#d2a36b',KL='#e2ba86',KI='#8a6139';               // cardboard: front, the lighter flaps, the inside
const DEEP=34,FARK=(BW/2-DEEP)/(BW/2),FARY=DEEP+BH/2*(1-FARK);
const turned=([a,b],th)=>[a*Math.cos(th)-b*Math.sin(th),a*Math.sin(th)+b*Math.cos(th)];
const NEAR=[[-BW/2,-BH/2],[BW/2,-BH/2],[BW/2,BH/2],[-BW/2,BH/2]];
const softPoly=(c,q,col)=>{c.fillStyle='rgba(50,32,20,.2)';c.save();c.translate(1.5,4);fillPoly(c,q);c.restore();c.fillStyle=col;fillPoly(c,q)};
/* o: {x, y (the ground under it), th: how far it is turned (0 taped end up, PI open end up), open 0..1: the flaps,
   tip: lifted by its left edge, standing on the right one}.
   cartonFar draws what lies behind somebody sitting in it, cartonNear what lies in front. */
const inCarton=(c,{x=BX,y=GY,rot=0,squash=0,tip=0},f)=>spin(c,x,y,rot,1+squash*.4,1-squash,()=>{if(tip){c.translate(BW/2,0);c.rotate(tip);c.translate(-BW/2,0)}c.translate(0,-BH/2);f()});
function cartonFar(c,o={}){const{th=0,open=0}=o;inCarton(c,o,()=>{
 const F=NEAR.map(p=>turned(p,th)),B=F.map(([a,b])=>[a*FARK,b*FARK-FARY]);
 for(let i=0;i<4;i++){const j=(i+1)%4,n=turned([[0,-1],[1,0],[0,1],[-1,0]][i],th),v=[(B[i][0]+B[j][0]-F[i][0]-F[j][0])/2,(B[i][1]+B[j][1]-F[i][1]-F[j][1])/2];
  if(n[0]*v[0]+n[1]*v[1]<=0)continue;const col=i===2?KI:i===0?KL:shade(KL,-.07);softPoly(c,[F[i],F[j],B[j],B[i]],col);
  if(i===0){const e=(k,q)=>mix2(mix2(F[0],F[1],k),mix2(B[0],B[1],k),q);c.fillStyle='#f3e4c6';fillPoly(c,[e(.44,0),e(.56,0),e(.56,1),e(.44,1)])}
  if(i===2){c.fillStyle='rgba(40,22,10,.25)';const m=(p,q)=>mix2(p,q,.35);fillPoly(c,[F[i],F[j],m(F[j],B[j]),m(F[i],B[i])])}}
 if(open>.02)spin(c,0,0,th-Math.PI,1,1,()=>{const t=-BH/2,a=Math.PI*.6*open,h=17*Math.cos(a)-54*Math.sin(a),w=BW/2-DEEP;softPoly(c,[[-w,t-DEEP],[w,t-DEEP],[w-8,t-DEEP+h],[-w+8,t-DEEP+h]],shade(KL,-.05));
  for(const sd of[-1,1]){const b=Math.PI*.87*open,v=[-sd*Math.cos(b)*68,-Math.sin(b)*64];softPoly(c,[[sd*BW/2,t],[sd*w,t-DEEP],[sd*w+v[0]*.92,t-DEEP+v[1]*.92],[sd*BW/2+v[0],t+v[1]]],KL)}})})}
function cartonNear(c,o={}){const{th=0,open=0}=o;inCarton(c,o,()=>{
 spin(c,0,0,th,1,1,()=>stamp(c,piece('carton',[-BW/2,-BH/2,BW/2,BH/2],1,g=>{cut(g,`M ${-BW/2} ${-BH/2} h ${BW} v ${BH} h ${-BW} Z`,KR,{blur:12,oy:4,a:.34});
  g.fillStyle='#ecd9b4';g.fillRect(-26,-BH/2,52,62);
  // a paper leaf stuck on the front, so it is always the same box
  at(g,BW*.3,BH*.14,1.15,()=>{cut(g,'M -30 14 C -26 -22 10 -34 32 -26 C 34 0 10 26 -30 14 Z','#86b97c',{blur:3,a:.22});pen(g,'M -24 10 L 22 -18',2.4,'rgba(255,255,240,.65)')})})));
 if(open>.02)spin(c,0,0,th-Math.PI,1,1,()=>{const t=-BH/2,a=Math.PI*1.36*open,h=-17*Math.cos(a)-60*Math.sin(a),k=14*Math.max(0,h)/60;softPoly(c,[[-BW/2,t],[BW/2,t],[BW/2+k,t+h],[-BW/2-k,t+h]],KL)})})}
const carton=(c,o)=>{cartonFar(c,o);cartonNear(c,o)};
const OPENED={th:Math.PI,open:1};
// Tossed up, turned half round in the air, and down again on the same spot: from t0 to t1.
function toss(t,t0,t1,from,to,h=330,y0=GY){const u=seg(t,t0,t1),v=t-t1;if(t<t0)return{th:from,open:from?1:0,y:GY,squash:0};
 const land=v>0?.09*Math.exp(-6*v)*Math.cos(12*v):0;
 return{th:from+(to-from)*(u<1?u:1),y:lerp(y0,GY,u)-4*h*u*(1-u),squash:land,open:from?1-seg(u,0,.18):to?pop(seg(v,.02,.4)):0}}

// ---------- the meadow ----------
const SUN1=[1370,176],SNAILY=824,SNAILX=[60,118,176,234,292,350,408,462,512,560];
const turf=x=>706+9*Math.sin(x*.0041+.6)+4*Math.sin(x*.011);
const PUDDLE=[1482,800];
const BARE=(x,y)=>x>530&&x<1120&&y<822||y>786&&x<700&&y<846||Math.hypot((x-PUDDLE[0])/230,(y-PUDDLE[1])/66)<1||x>300&&x<560&&y<790||x>1090&&x<1330&&y<790;
function meadow(c,wet=false){const W0=W,H0=H;W=1900;H=1200;
 hills(c,[{y:530,a:80,f:.003,o:4,c:wet?'#a9beb4':'#cfe2cc',fog:.22},{y:585,a:60,f:.0036,o:4,c:wet?'#8cad92':'#aacfa4',t:.3},{y:640,a:45,f:.0042,o:3,c:wet?'#6f9a6d':'#8bbd7c',t:.35},
  {fn:turf,y:700,c:wet?'#568a4c':'#72ad58',tuft:.5,sa:.4,skipTuft:x=>x>560&&x<1040}],{seed:23});
 blooms(c,[20,738,1860,880],40,{skip:BARE,r:[6,12],cols:wet?['#e9ece4','#dcb6b0','#dcc98c']:undefined});W=W0;H=H0}
const DRY=['dry',c=>{dayLight(c,...SUN1);meadow(c)}];
const wetSky=c=>sky(c,[[0,'#8fa9b8'],[.6,'#c3d0cc'],[1,'#dfe0cc']],0,640);
const SKY1=[[300,86,230,3],[940,128,165,2.2]];
const FLOOR='#2c5a30';
const under=(c,x,y,w,a=.42)=>shadowOn(c,x,y,w,w*.13,FLOOR,a);
const crawlX=(page,t)=>{const a=SNAILX[page-1],k=1-Math.exp(-t/9);return a+(SNAILX[page]-a)*k};

// ---------- the frog, alive ----------
const quiet={L:[-30,-6],R:[30,-6]},cheer={L:[-74,-122],R:[74,-122]};
const hands=(a,b,k)=>({L:mix2(a.L,b.L,k),R:mix2(a.R,b.R,k)});
// 呱: the mouth, the bag under the chin and the voice. calls: when it starts each one.
const CROAK=.55;
const croak=(t,calls)=>calls.reduce((m,a)=>Math.max(m,bump(t,a,CROAK)),0);
function frogVoice(c,o,t,calls,dir=1){for(const a of calls){const s=o.s||FS;voiceAt(c,o.x+dir*72*s,o.y-(o.lift||108)*s,dir>0?-.15:Math.PI+.15,'#7f9f30',t-a,{s:.95,len:.5})}}
/* A dry page. play(t,T,poke) says how things are at time t: {box, frog, behind (the frog is drawn before the box),
   within (it is in it), calls (the times it says 呱), rim (hands on the edge), trail}. */
// paw, px: fingers over the far edge of the box; grip: fingers under its near edge
function frogPage(page,play,{tapFrog=true,onTap}={}){return()=>{let poke=-99,shell=-99,now=null;const POKE=[0,.5];
 const calls=t=>[...(now&&now.calls||[]),poke];
 return{draw(c,t,T){now=play(t,T);const{box={},frog:f,behind,within:inside,trail}=now;
   cloudsOver(c,T,SKY1);sunOver(c,...SUN1,T,.92);
   const o=f&&{s:FS,breath:.5+.5*wag(T,.3),blink:blinkAt(T,1),...f},list=calls(t);
   if(o){const k=Math.max(croak(t,list),0),own=bump(t,poke,.4);o.say=Math.max(o.say||0,k*.95);o.puff=Math.max(o.puff||0,k);if(!f.still)o.y-=own*(inside||behind?10:26);if(own&&!o.feet&&!inside&&!behind)o.feet=[lerp(66,60,own),lerp(-4,16,own)]}
   const draw=()=>o&&froggy(c,o),b={y:GY,...box},h=clamp((GY-b.y)/330);
   if(now.dots)hopDots(c,now.dots);
   if(!now.floating)under(c,b.x??BX,GY+4,lerp(250,190,h),lerp(.42,.2,h));
   if(o&&!behind&&!inside)under(c,o.x,(now.ground??o.y)+4,120*(o.air?1-.35*o.air:1),.4*(o.air?1-.5*o.air:1));
   if(behind){draw();carton(c,b);if(now.paw>.02)pawsOver(c,now.px,RIM-DEEP-5,{d:96,k:now.paw});if(now.grip)spin(c,b.x,b.y,b.rot,1,1,()=>pawsOver(c,0,-6,{d:134,k:-1}))}else if(inside){cartonFar(c,b);draw();cartonNear(c,b);if(now.rim)pawsOver(c,b.x??BX,RIM,now.rim)}
   else{carton(c,b);draw()}
   if(o)frogVoice(c,o,t,list,now.dir||1);
   const home=t-shell<3?pop(seg(t-shell,0,.25))*(1-io(seg(t-shell,2.2,2.9))):0;
   under(c,crawlX(page,t)+2,SNAILY+2,70,.34);creeper(c,{x:crawlX(page,t),y:SNAILY,s:.95,crawl:t*(1-seg(t,16,20)*.8),home:clamp(home),blink:blinkAt(T,4)})},
  tap(x,y,t){const sx=crawlX(page,t);if(Math.hypot(x-sx,y-SNAILY+40)<70){shell=t;return{sound:'pop',soft:true}}
   if(onTap){const r=onTap(x,y,t,now);if(r)return r}
   const f=now&&now.frog;if(f&&tapFrog&&Math.abs(x-f.x)<120&&y>f.y-300&&y<f.y+30&&t-poke>.6){poke=t;return{sound:'frog'}}return null}}}}
// The way it jumped, dot by dot: list of [A, B, h, how much of it, where it starts].
function hopDots(c,list){for(const[A,B,h,k,from=0]of list){if(k<=0)continue;const n=Math.round(Math.hypot(B[0]-A[0],B[1]-A[1])/26+h/16);for(let i=1;i<n;i++){const u=i/n;if(u>k)break;if(u<from)continue;const x=lerp(A[0],B[0],u),y=lerp(A[1],B[1],u)-4*h*u*(1-u)-30;spin(c,x,y,0,1,1,()=>stamp(c,piece('dot',[-5,-5,5,5],1,g=>cut(g,el(0,0,4),'#fffcf0',{blur:3,a:.3}))))}}}
const pawsOver=(c,x,y,{d=125,k=1}={})=>both(sd=>spin(c,x+sd*d,y,0,1,k,()=>stamp(c,piece('fingers',[-24,-6,24,20],1,g=>{for(const t of[-1,0,1])cut(g,el(t*13,7,8.5,12.5),FROGC.g,{blur:3})}))));

const LEFT=[405,768],RIGHT=[1210,768],TOP=[BX,RIM-14],FRONT=[772,816];
// 1 · a big box in the grass, upside down; the frog hops in from the left and has a good look at it.
const HOPS1=[[.5,1,[-130,772],[130,772],150],[1.2,1.75,[130,772],LEFT,190]];
const page1=frogPage(1,(t,T)=>{const f=leaps(t,HOPS1),up=io(seg(t,2.2,2.6)),dn=io(seg(t,3.2,3.5));
 return{frog:{...f,look:[.95*io(seg(t,1.9,2.1)),lerp(.2,-.9,up)+.7*dn],tilt:-.1*up*(1-dn),...quiet},ground:f.ground,calls:[3.7],dots:[[HOPS1[0][2],HOPS1[0][3],150,seg(t,.5,1)],[HOPS1[1][2],HOPS1[1][3],190,seg(t,1.2,1.75)]]}});
// 2 · one big jump: on top
const JUMP2=[.8,1.6,LEFT,TOP,280];
const page2=frogPage(2,(t,T)=>{const f=leap(t,...JUMP2),v=t-1.6,joy=io(seg(t,1.9,2.2));
 return{box:{squash:v>0?.06*Math.exp(-5*v)*Math.cos(11*v):0},ground:t<1.2?LEFT[1]:TOP[1],
  frog:{...f,y:f.y+(v>0?10*Math.exp(-5*v)*Math.cos(11*v):0),rot:f.rot+.05*joy*wag(t,.8)*(1-seg(t,4.5,6)*.7),eyes:joy>.5?'happy':'open',look:[.6*(1-joy),-.8*(1-seg(t,1.2,1.6))],mouth:joy>.5?'open':'smile',say:joy*.7,...hands(quiet,cheer,joy)},calls:[2.3]}});
// 3 · off the box, up with one edge, in underneath ... and then the whole box comes up
const T3={down:[.5,1.05,TOP,LEFT,130],lift:1.5,in:2.1,shut:2.75,up:3.5},HIGH=258;
const page3=frogPage(3,(t,T)=>{const edge=io(seg(t,T3.lift,T3.lift+.45))*(1-ei(seg(t,T3.shut-.28,T3.shut))),jolt=t-T3.shut,rise=pop(io(seg(t,T3.up,T3.up+.9)))*.98,held=seg(t,T3.up+.9,T3.up+1.3);
 if(t<T3.shut){const go=io(seg(t,T3.lift+.45,T3.shut-.3)),f=leap(t,...T3.down),hold=io(seg(t,T3.lift-.25,T3.lift));
  const tip=edge*.6,cx=BX+BW/2-BW*Math.cos(tip),cy=GY-BW*Math.sin(tip),x=lerp(lerp(LEFT[0],cx-112,hold),BX,go),y=lerp(LEFT[1]-hold*6,GY+4,go),grab=[(cx+8-x)/FS,(cy-4-y)/FS];
  return{box:{tip},ground:f.air?f.ground:y,behind:go>.12,frog:t<T3.lift-.25?{...f,look:[.6,0]}:{x,y,look:[.8,-.4],squash:.1*bump(t,T3.lift+.45,.8),...(go<.12?{L:quiet.L,R:mix2(quiet.R,grab,hold)}:{L:[-52,-64],R:[52,-64]})}}}
 const y=GY+3+5*rise,shake=held*(1-.6*seg(t,6,8)),strain=shake*wag(t,2.6)*.008+.022*shake*wag(t,.45);
 return{box:{y:GY-HIGH*rise+(rise<=0&&jolt>0?-6*Math.abs(Math.sin(jolt*9))*Math.exp(-4*jolt):0),rot:strain+(rise<=0?.02*Math.sin(jolt*14)*Math.exp(-3*jolt):0)},behind:true,ground:y,
  frog:{x:BX,y,still:true,squash:rise<.9?.42*(1-rise):-.03,mouth:'wobble',look:[.15*wag(t,.45),-.8],L:[-92,-172+(1-rise)*60],R:[92,-172+(1-rise)*60],rot:strain*.6},grip:rise>.4}});
// 4 · up goes the box, round it turns, down it comes with its open end up: and in goes the frog
const T4={up:.75,land:1.85,in:[2.45,3.2,LEFT,[BX,GY-20],425],peep:3.75};
const page4=frogPage(4,(t,T)=>{const hold=t<T4.up,wind=io(seg(t,.35,.68)),box=hold?{y:GY-HIGH+16*wind,th:0,open:0}:toss2(t);
 if(t<1.3){const f=leap(t,.86,1.3,[BX,GY+4],LEFT,70);return{box,behind:hold,ground:f.ground,frog:hold?{x:BX,y:GY+4,still:true,squash:.14*wind,mouth:'wobble',look:[0,-.8],L:[-92,-172],R:[92,-172]}:{...f,look:[.6,-.9],...hands(cheer,quiet,seg(t,.8,1.2))}}}
 if(t<T4.peep){const f=leap(t,...T4.in),deep=f.u>.52;return{box:{...box,squash:(box.squash||0)+(t>3.2?.05*Math.exp(-7*(t-3.2))*Math.cos(12*(t-3.2)):0)},within:deep,ground:f.ground,frog:{...f,rot:f.rot*(deep?.4:1),look:[.7,t<1.95?-.9+1.4*seg(t,1.4,1.85):0]}}}
 const k=pop(seg(t,T4.peep,T4.peep+.4));return{box,within:true,rim:{k:pop(seg(t,T4.peep-.02,T4.peep+.2))},frog:{x:BX,y:lerp(GY-20,GY-200,k),still:true,legs:false,L:null,R:null,squash:-.08*bump(t,T4.peep,.4),look:[.7*wag(t,.17)*seg(t,4.6,5.2),0]},calls:[4.4]}});
const toss2=t=>toss(t,T4.up,T4.land,0,Math.PI,215,GY-HIGH+16);
// 5 · down it ducks, and out it shoots
const JUMP5=[1.2,2.05,[BX,GY-60],RIGHT,420];
const page5=frogPage(5,(t,T)=>{const duck=io(seg(t,.4,.8)),out=t>=1.2,f=leap(t,...JUMP5),v=t-1.2,joy=io(seg(t,2.35,2.6)),rest=io(seg(t,5,5.6));
 const box={...OPENED,rot:out?.05*Math.exp(-4*v)*Math.sin(-13*v):.008*bump(t,.7,.5)*wag(t,5)};
 if(!out)return{box,within:true,rim:{k:1-seg(t,.62,.8)},frog:{x:BX,y:lerp(GY-200,GY-10,duck),still:true,legs:false,L:null,R:null,eyes:'open',look:[lerp(0,.8,seg(t,.1,.3)),0]}};
 return{box,within:f.u<.42,ground:f.ground,dots:[[JUMP5[2],RIGHT,420,f.u,.2]],frog:{...f,look:[0,0],eyes:joy>.5&&rest<.5?'happy':'open',say:joy*.75*(1-rest),rot:f.rot+.05*joy*(1-rest)*wag(t,.9),...hands(quiet,cheer,f.u<1?Math.sin(Math.PI*clamp(f.u))*.8:joy*(1-rest*.8))},calls:[2.6]}});
// 6 · the box is turned back; the frog sits down before it and nothing covers it
const T6={go:[.45,.9,RIGHT,[1120,766],50],push:1.25,land:2.25,in:[2.6,3.2,[1120,766],FRONT,150]};
const page6=frogPage(6,(t,T)=>{const f=leaps(t,[T6.go,T6.in]),push=bump(t,T6.push-.2,.6);
 const o=toss(t,T6.push,T6.land,Math.PI,Math.PI*2,300);return{box:t<T6.push?{...OPENED,rot:-.03*io(seg(t,T6.push-.2,T6.push))}:{...o,},ground:f.ground,
  frog:{...f,look:[t<2.5?-.9:0,t>1.3&&t<2.2?-.9:0],...hands(quiet,{L:[-88,-128],R:[30,-6]},push)},calls:[3.8]}});
// 7 · nobody. Then ten green fingers, and two eyes
const T7={hands:1.7,eyes:2.4};
const page7=()=>{let duck=-99,x0=30;const base=frogPage(7,(t,T)=>{const u=t-duck,hid=u<2.2?Math.min(io(seg(u,0,.15)),1-io(seg(u,1.7,2.1))):0;
  const grip=pop(seg(t,T7.hands,T7.hands+.25))*(1-seg(hid,.5,1)),dip=io(seg(t,3.9,4.15))*(1-io(seg(t,4.9,5.3))),k=io(seg(t,T7.eyes,T7.eyes+.7))*(1-dip)*(1-hid);
  const X=BX+(t>4.5?-70:40),x=duck>0?BX+x0:X;
  return{box:{rot:.004*bump(t,1.5,.4)*wag(t,8)},behind:true,frog:{x,y:lerp(GY-20,GY-132,k),still:true,L:null,R:null,legs:false,look:[k>.9?.95*Math.max(-1,Math.min(1,1.6*wag(t,.22,.1))):0,.45]},paw:grip,px:x}},
  {tapFrog:false,onTap:(x,y,t)=>t>T7.eyes+.8&&t-duck>2.4&&Math.abs(x-BX)<BW/2+20&&y>RIM-130&&y<GY?(duck=t,x0=x0>0?-90:50,{sound:'frog',soft:true}):null})();return base};
// 8 · out from behind it leans, half of it still covered
const page8=frogPage(8,(t,T)=>{const down=io(seg(t,.35,.55)),out=pop(seg(t,1.15,1.6)),wave=io(seg(t,1.7,2));
 if(t<1.1)return{behind:true,paw:1-seg(t,.4,.55),px:BX-70,frog:{x:BX-70,y:lerp(GY-132,GY-20,down),still:true,legs:false,L:null,R:null,look:[.3,.45]}};
 return{behind:true,dir:1,box:{rot:.006*bump(t,1.2,.5)*wag(t,6)},frog:{x:lerp(BX+90,BX+262,out),y:GY-4,rot:.13*out,L:null,R:[lerp(40,88+16*wag(t,1.3)*(1-.75*seg(t,4.5,6)),wave),lerp(-30,-126-6*Math.abs(wag(t,1.3)),wave)],look:[-.15,.1]},calls:[1.8]}});

// ---------- rain ----------
const dropD='M 0 -20 C 12 -2 13 8 0 12 C -13 8 -12 -2 0 -20 Z';
const dropAt=(c,x,y,a,s,al=1)=>spin(c,x,y,a,s,s,()=>{c.globalAlpha*=al;stamp(c,piece('drop',[-13,-20,13,12],1,g=>cut(g,dropD,'#a8d3e6',{blur:3})))});
/* Every drop has a place where it ends, on the grass or on the roof of the box, and leaves a tiny splash there.
   The box keeps whatever is under its roof dry. */
const hash=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)};
function rainOver(c,T,[x0,x1],roof,n=110){const slope=-.2;c.save();c.lineCap='round';
 for(let i=0;i<n;i++){const life=.62+.25*hash(i+50),u=((T/life+hash(i))%1),lap=Math.floor(T/life+hash(i)),X=lerp(x0-40,x1+60,hash(i*3.1+lap*7.7)),onRoof=roof&&X>roof[0]&&X<roof[1],end=onRoof?roof[2]+8*hash(i+lap):lerp(716,960,hash(i*5.3+lap*2.9));
  if(!onRoof&&roof&&X>roof[0]-20&&X<roof[1]+20&&end<GY+40)continue;
  const len=30+34*hash(i+9),k=u/.84;
  if(k<1){const y=lerp(end-820,end,k),X1=X-slope*(end-y),w=3+2*hash(i+2),col=['#eaf5fb','#cfe6f2','#b5d5e8'][i%3];c.strokeStyle='rgba(60,75,95,.14)';c.lineWidth=w+2;c.beginPath();c.moveTo(X1+1.5,y+2);c.lineTo(X1-slope*len+1.5,y-len+2);c.stroke();c.strokeStyle=rgba(col,.78);c.lineWidth=w;c.beginPath();c.moveTo(X1,y);c.lineTo(X1-slope*len,y-len);c.stroke()}
  else{const v=(u-.84)/.16;c.strokeStyle=`rgba(234,245,251,${.75*(1-v)})`;c.lineWidth=3;c.beginPath();for(const a of[-2.5,-1.57,-.64]){c.moveTo(X+Math.cos(a)*(4+10*v),end+Math.sin(a)*(4+12*v));c.lineTo(X+Math.cos(a)*(9+14*v),end+Math.sin(a)*(9+16*v))}c.stroke()}}
 c.restore()}
// The box lying on its back edge, its open end towards us: a little house with a flap for a roof and one for a doormat.
const HW=BW,HH=330;
function house(c,x,y,inside){spin(c,x,y,0,1,1,()=>{const w=HW/2;
 stamp(c,piece('house',[-w-70,-HH-50,w+70,46],1,g=>{
  cut(g,`M ${-w} ${-HH} L ${w} ${-HH} L ${w-34} ${-HH-30} L ${-w+34} ${-HH-30} Z`,KL,{blur:6});
  // the side with the leaf is on top now
  g.save();g.transform(1,0,-.5,.34,0,-HH-13);g.translate(BW*.3,0);cut(g,'M -30 14 C -26 -22 10 -34 32 -26 C 34 0 10 26 -30 14 Z','#86b97c',{blur:2,a:.2});g.restore();
  for(const sd of[-1,1])cut(g,`M ${sd*w} ${-HH+4} L ${sd*(w+56)} ${-HH+34} L ${sd*(w+56)} 24 L ${sd*w} 0 Z`,shade(KL,-.05),{blur:9,a:.3});
  cut(g,`M ${-w} 0 L ${w} 0 L ${w+22} 40 L ${-w-22} 40 Z`,KL,{blur:8,oy:4,a:.32});
  cut(g,`M ${-w} ${-HH} L ${w} ${-HH} L ${w} 0 L ${-w} 0 Z`,KR,{blur:12,oy:4,a:.34});
  const p=`M ${-w+14} ${-HH+14} L ${w-14} ${-HH+14} L ${w-14} -4 L ${-w+14} -4 Z`;cut(g,p,'#7a5532',{blur:2,a:.1});
  within(g,p,()=>{cut(g,`M ${-w} ${-HH} L ${-w+52} ${-HH+52} L ${-w+52} -44 L ${-w} 10 Z`,'#936a40',{blur:6,a:.3});cut(g,`M ${w} ${-HH} L ${w-52} ${-HH+52} L ${w-52} -44 L ${w} 10 Z`,'#8a6139',{blur:6,a:.3});cut(g,`M ${-w} 10 L ${-w+52} -44 L ${w-52} -44 L ${w} 10 Z`,'#b98a56',{blur:6,a:.25});cut(g,'M -26 -44 h 52 v -240 h -52 Z','#8d6a45',{blur:1,a:.05})})}));
 inside();
 stamp(c,piece('eaves',[-w-34,-HH-6,w+34,-HH+44],1,g=>cut(g,`M ${-w-3} ${-HH} L ${w+3} ${-HH} L ${w+30} ${-HH+38} L ${-w-30} ${-HH+38} Z`,KL,{blur:12,oy:8,a:.36})))})}
const HOME=[BX,GY+14],ROOF=[BX-HW/2-34,BX+HW/2+34,GY+14-HH-26];

// 9 · rain. The rabbit and the fox run for the box; the frog is nowhere to be seen, but something splashes out there
const CAM9={x:-24,y:112,z:1.18};
const WET9=['wet9',c=>{wetSky(c);c.save();camera(c,CAM9);meadow(c,true);c.restore();Z=1}];
const RUN=(t0,seat)=>[[t0,t0+.5,[-150,792],[110,790],90],[t0+.62,t0+1.12,[110,790],[400,786],90],[t0+1.24,t0+1.86,[400,786],seat,60]];
const SEAT={rabbit:[BX+98,GY-6],fox:[BX-92,GY-6]},RUNR=RUN(.2,SEAT.rabbit),RUNF=RUN(.75,SEAT.fox);
const SPLASH9=t=>t<4?-1:(t-4)%1.5;
function puddle(c,t0s,t){const[x,y]=PUDDLE;stamp(c,piece('puddle',[x-215,y-46,x+215,y+46],1,g=>{cut(g,el(x,y,205,38),'#8fc0d6',{blur:3,a:.2});cut(g,el(x-6,y-3,168,28),'#b5dbe8',{blur:2,a:.12})}));
 for(const a of t0s){const u=(t-a)/1.1;if(u<=0||u>=1)continue;c.save();c.strokeStyle=`rgba(240,250,252,${.8*(1-u)})`;c.lineWidth=5*(1-u)+1;c.stroke(el(x,y,lerp(50,190,eo(u)),lerp(9,34,eo(u))));c.restore()}}
// Drops thrown up at time 0 from (x,y).
function splashOf(c,x,y,u,{k=1,n=12,spread=1}={}){if(u<0||u>1.25)return;for(let i=0;i<n;i++){const sd=i%2?1:-1,a=lerp(.35,1.35,hash(i+21)),v=(430+260*hash(i+4))*k,vx=sd*Math.cos(a)*v*spread,vy=-Math.sin(a)*v,X=x+sd*(40+60*hash(i+8))+vx*u,Y=y+vy*u+720*u*u;if(Y>y+26)continue;dropAt(c,X,Y,Math.atan2(vy+1440*u,vx)-Math.PI/2,lerp(.75,1.35,hash(i+13)),1-seg(u,1,1.25))}}
const page9=()=>{let shell=-99,poke={rabbit:-99,fox:-99};return{
 draw(c,t,T){camera(c,CAM9);cloudsOver(c,T,[[140,130,330,2],[820,110,370,1.5]],{col:'#a9b8c2',a:.2});
  const alert=seg(t,4.15,4.4),wet=(t0,s)=>{const u=t-t0-2.0;return u>0&&u<.7?.09*Math.sin(u*46)*Math.sin(Math.PI*u/.7):0};
  under(c,HOME[0],HOME[1]+20,300,.45);
  const who=(kind,run,extra)=>{const f=leaps(t,run),in_=t>run[2][1],p=t-poke[kind],own=bump(p,0,.4);
   if(!in_)under(c,f.x,f.ground+4,72*(1-.3*f.air),.34);
   puppet(c,{kind,x:f.x,y:f.y-own*14,s:kind==='fox'?1.04:.98,squash:f.squash*.8,rot:f.rot*.7+wet(run[0][0]),breath:.5+.5*wag(T,.28),blink:alert>.5&&t<5.2?0:blinkAt(T,kind==='fox'?2:5),ears:kind==='fox'?[.05*wag(T,.13)-.1*alert,.05*wag(T,.17)-.16*alert]:[.9*f.air*.4-.02+.05*wag(T,.15),.9*f.air*.4+.05*wag(T,.19)-.12*alert],
    look:[.95*alert+(in_?0:.6),-.1*alert],tilt:.07*alert*io(seg(t,4.3,4.7)),eyes:alert>.5&&kind==='rabbit'?'wide':'open',mouth:alert>.5?'o':undefined,say:own*.7,tail:.06*wag(T,.4)+.3*f.air,L:in_?[-34,-44]:[-62,-70-20*f.air],R:in_?[34,-44]:[62,-70-20*f.air],...extra})};
  const rin=t>RUNR[2][0]+.52,fin=t>RUNF[2][0]+.52;
  house(c,...HOME,()=>{c.save();c.translate(-HOME[0],-HOME[1]);if(rin)who('rabbit',RUNR);if(fin)who('fox',RUNF);c.restore()});
  if(!rin)who('rabbit',RUNR);if(!fin)who('fox',RUNF);
  rainOver(c,T,[-30,1340],ROOF);
  // somebody is jumping in the puddle just outside the picture
  const hits=[];for(let a=4;a<t;a+=1.5)if(t-a<1.6)hits.push(a);puddle(c,hits,t);const u=SPLASH9(t);if(u>=0)splashOf(c,PUDDLE[0]-90,PUDDLE[1]-8,u,{k:1.02,n:14,spread:1.1});
  const home=1-(t-shell<2.4?bump(t-shell,0,2.4):0),X=crawlX(9,0);under(c,X+2,SNAILY+2,56,.34);creeper(c,{x:X,y:SNAILY,s:.95,home:t<.5?0:Math.min(pop(seg(t,.5,.85)),home),crawl:t})},
 tap(x,y,t){const X=x/CAM9.z+CAM9.x,Y=y/CAM9.z+CAM9.y;if(Math.hypot(X-crawlX(9,0),Y-SNAILY+40)<70){shell=t;return{sound:'pop',soft:true}}
  if(t>4&&X>1180&&Y>560)return{sound:'splash'};
  for(const k of['rabbit','fox'])if(t>3&&Math.hypot(X-SEAT[k][0],Y-SEAT[k][1]+110)<110){poke[k]=t;return{sound:'pop'}}return null}}};

// 10 · it is outside, dancing in the puddle (4:3, full page; the words go over the bottom third)
const CAM10={x:514,y:222,z:1.01};
const WET10=['wet10',c=>{wetSky(c);c.save();camera(c,CAM10);meadow(c,true);c.restore();Z=1}];
const DANCE=[.7,1.75,2.8].map(a=>[a,a+.62]);
const page10=()=>{let again=-99;return{
 draw(c,t,T){camera(c,CAM10);cloudsOver(c,T,[[520,250,340,2],[1180,236,360,1.5]],{col:'#a9b8c2',a:.2,range:1900});
  const jumps=[...DANCE,[again,again+.62]],[px,py]=PUDDLE,Y0=py+6;let f=leap(t,...DANCE[0],[px,Y0],[px,Y0],170);
  for(const[a,b]of jumps)if(t>=a-.28&&a>0)f=leap(t,a,b,[px,Y0],[px,Y0],170);
  const lands=jumps.map(j=>j[1]).filter(b=>b>0&&t>b),up=Math.max(...jumps.map(([a])=>a>0?bump(t,a-.1,.8):0)),last=seg(t,3.6,4),glad=seg(t,DANCE[0][1],DANCE[0][1]+.3);
  under(c,HOME[0],HOME[1]+20,300,.45);
  house(c,...HOME,()=>{const o=(kind,x,s,i)=>puppet(c,{kind,x,y:-20,s,breath:.5+.5*wag(T,.28,i*.3),blink:blinkAt(T,3+i),look:[.8,-.1-.7*f.air],mouth:kind==='fox'?'smile':'cat',say:.7*glad*(1-.6*last)*(.6+.4*wag(t,2,i*.4)),eyes:f.air>.2||last?'open':'happy',tilt:.06*wag(t,.9,i*.3)*(1-last*.6),ears:[.08*f.air+.04*wag(T,.2,i),.08*f.air+.04*wag(T,.23,i)],tail:.1*wag(T,.7),L:kind==='rabbit'?hands({L:[-34,-44],R:[34,-44]},{L:[-14,-76],R:[14,-76]},glad*(1-last)*(.5+.5*wag(t,2.4))).L:[-34,-44],R:kind==='rabbit'?hands({L:[-34,-44],R:[34,-44]},{L:[-14,-76],R:[14,-76]},glad*(1-last)*(.5+.5*wag(t,2.4))).R:[34,-44]});
   o('fox',-92,1.04,0);o('rabbit',98,.98,1);
   creeper(c,{x:lerp(-20,10,io(seg(t,.2,5))),y:-6,s:.9,crawl:t*(1-seg(t,4,6)*.8),blink:blinkAt(T,6)})});
  puddle(c,lands,t);
  const sway=last*wag(t,.55)*.05;froggy(c,{...f,s:1.62,rot:sway+.09*(f.air?Math.sin(t*3):0),eyes:'happy',say:Math.max(.62,up),puff:up*.8,...hands({L:[-70,-104],R:[70,-104]},{L:[-82,-132],R:[82,-132]},Math.max(f.air,.5+.5*wag(t,.55))),breath:.5});
  // it stands in the water: the near edge of the puddle covers its toes
  if(!f.air){c.save();c.globalAlpha=.75;stamp(c,piece('puddlenear',[px-150,py-4,px+150,py+30],1,g=>{g.fillStyle='#b5dbe8';g.beginPath();g.ellipse(px,py+8,140,18,0,0,Math.PI);g.fill()}));c.restore()}
  for(const b of lands)splashOf(c,px,py-4,t-b,{k:.92,n:14});
  for(const[a]of jumps)if(a>0)for(const d of[1,-1])voiceAt(c,f.x+d*118,f.y-178,d>0?-.12:Math.PI+.12,'#7f9f30',t-a-.05,{s:1.15,len:.5});
  rainOver(c,T,[540,1760],ROOF,120)},
 tap(x,y,t){const X=x/CAM10.z+CAM10.x;if(X>1230&&t>3.8&&t-again>1){again=t+.12;return{sound:'frog',splash:.74}}return null}}};

// ---------- the cover (4:3): it ducks into the box and pops up again; the title goes over the bottom quarter ----------
const CC={x:200,y:64,z:1};
const COVER=['cover',c=>{dayLight(c,1040,150);const W0=W;c.save();c.translate(0,0);hills(c,[{y:500,a:70,f:.0035,o:4,c:'#cfe2cc',fog:.22},{y:550,a:55,f:.004,o:4,c:'#aacfa4',t:.3},{y:600,a:45,f:.005,o:3,c:'#8bbd7c',t:.35},{fn:x=>640+9*Math.sin(x*.005+4),y:640,c:'#6aa651',tuft:.5,sa:.4,skipTuft:x=>x>330&&x<880}],{seed:23});blooms(c,[30,676,1170,730],16,{skip:(x,y)=>x>40&&x<940,r:[6,10]});c.restore()}];
const cover=()=>{let poke=-99,shell=-99;return{
 draw(c,t,T){cloudsOver(c,T,[[110,96,230,2.6],[640,64,160,2]]);sunOver(c,1040,150,T,.95);
  const u=(t%9),down=io(seg(u,2.4,2.75))*(1-pop(seg(u,4.3,4.75))),peep=io(seg(u,3.2,3.5))*.3*(1-seg(u,4.2,4.35)),hid=clamp(down-peep,-.2,1),x=600,y=694,k=1.1;
  under(c,x,y+4,290,.45);
  spin(c,x,y,0,k,k,()=>{const o={x:0,y:0,...OPENED,rot:.01*bump(u,3,.8)*wag(u,6)},calls=[u>4.8?4.8:-9,poke>0?poke-(t-u):-9],say=Math.max(.72*(1-seg(u,2.2,2.4))+.72*seg(u,4.6,4.9),croak(u,calls));
   cartonFar(c,o);froggy(c,{x:0,y:lerp(-146,-10,hid)-8*bump(t,poke,.4),squash:.3*Math.max(0,hid),s:1.86,legs:false,L:null,R:null,say:Math.min(1,say),puff:croak(u,calls)*.8,blink:blinkAt(T,1),look:[.5*wag(u,.4)*seg(u,3.3,3.6)*(1-seg(u,4.2,4.3)),0],breath:.5+.5*wag(T,.3)});cartonNear(c,o);
   pawsOver(c,0,-BH,{d:140,k:1.15*(1-seg(down,.6,1))*1})});
  const h=t-shell<3?pop(seg(t-shell,0,.25))*(1-io(seg(t-shell,2.2,2.9))):0;under(c,172,716,92,.36);creeper(c,{x:170,y:714,s:1.25,crawl:T,home:clamp(h),blink:blinkAt(T,4)})},
 tap(x,y,t){if(Math.hypot(x-170,y-660)<90){shell=t;return{sound:'pop',soft:true}}if(Math.abs(x-600)<260&&y>90&&y<720){poke=t;return{sound:'frog'}}return null}}};

// ---------- the book ----------
const FIN1={grain:.28,mottle:.05,vig:.12},FINW={grain:.28,mottle:.06,vig:.16};
const BOOK=[{name:'cover',w:1200,seed:3,back:COVER,still:0,make:cover},
 ...[[page1,4],[page2,3.4],[page3,5.6],[page4,5.2],[page5,3.4],[page6,4.6],[page7,3.6],[page8,2.15]].map(([make,still],i)=>({name:`p0${i+1}`,still,make})),
 {name:'p09',still:5.95,make:page9,back:WET9,fin:FINW},
 {name:'p10',w:1200,still:DANCE[2][0]+.36,make:page10,back:WET10,fin:FINW},
].map(p=>({w:1600,seed:606,fin:FIN1,back:DRY,...p}));
