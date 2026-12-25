// id: brush-teeth | title: 刷刷刷，啊—— | motion
/* Brushing teeth. Two teeth, four big teeth, so many teeth, no teeth at all.
   The numbers are fixed: the rabbit always has 2, the hippo 4, the crocodile 9 above and 9 below, the bird none.
   One bathroom: everybody stands behind one long wash trough, each at its own place, with its own cup and brush. We are where the
   mirror would be. The camera goes to whoever is brushing and nobody ever changes size.
   Not in the words: the blue bird takes its own tiny brush out of its cup on page 1 and carries it about until its turn on page 6. */

// ---------- the bathroom ----------
const CT=716,EDGE_Y=772;                                               // the counter: its back edge and its front edge
const RB='#e9664a',HB='#6d8fb8',CB='#f3b33e',BB='#4c8fc6',YB='#ef8ba0';   // whose brush and cup: rabbit, hippo, crocodile, bird, yours
const SEAT={rabbit:{x:215,y:798,s:1.7},hippo:{x:590,y:817,s:2.1},croc:{x:1400,y:855,s:2.9,flip:true},bird:{x:800,y:756,s:1.6}};
// Cups: [x, size, colour, size of the brush].
const CUP={rabbit:[96,1.12,RB,1.22],hippo:[446,1.5,HB,1.7],croc:[1512,1.6,CB,1.8],bird:[884,.52,BB,.5],you:[1046,1.2,YB,1.3]};
const WIN=[440,250],SILL=[428,370],LAMP=[1010,84];
const roomBack=g=>{const gr=g.createLinearGradient(0,-240,0,430);gr.addColorStop(0,'#efd5aa');gr.addColorStop(1,'#f8e8cc');g.fillStyle=gr;g.fillRect(-500,-400,2700,1500);
 cut(g,'M -500 430 H 2200 V 1100 H -500 Z','#7fb9b6',{blur:8,a:.2});
 for(let r=0;r<5;r++)for(let i=-5;i<23;i++){const x=i*92+(r%2)*46,y=446+r*78;cut(g,`M ${x+5} ${y} h 80 q 5 0 5 5 v 58 q 0 5 -5 5 h -80 q -5 0 -5 -5 v -58 q 0 -5 5 -5 Z`,mixc('#a6d3cd','#8fc4c0',luck(i+40,r)),{blur:2,ox:.8,oy:1.4,a:.16})}
 cut(g,'M -500 418 H 2200 V 440 H -500 Z','#fdf3e0',{blur:6});
 at(g,WIN[0],WIN[1],1,()=>{cut(g,'M -118 -128 h 236 v 256 h -236 Z','#fdf3e0',{blur:10,oy:5});const sq='M -102 -112 h 204 v 224 h -204 Z';cut(g,sq,'#26336c',{blur:2,a:.1});
  within(g,sq,()=>{glow(g,46,-54,10,110,'#dfe6ff',.3);cut(g,P(crescent(46,-54,34,-.4)),'#fdf0c4',{blur:6});for(const[x,y,r]of[[-64,-74,9],[-34,-10,6],[-76,30,7],[78,34,7],[24,58,5]]){const p=new Path2D();star5(p,x,y,r);cut(g,p,'#fbe9a8',{blur:4})}});
  cut(g,'M -5 -112 h 10 v 224 h -10 Z','#fdf3e0',{blur:3});cut(g,'M -102 -8 h 204 v 10 h -204 Z','#fdf3e0',{blur:3});cut(g,'M -140 122 h 280 v 22 h -280 Z','#fdf3e0',{blur:7,oy:4})});
 // three towels on a rail
 cut(g,'M 676 176 h 226 v 11 h -226 Z','#d9a867',{blur:4});for(const[x,col,h]of[[716,'#f0b0a0',150],[790,'#a9bdd6',176],[862,'#f6d48c',140]]){cut(g,`M ${x-28} 172 h 56 v ${h} q 0 5 -5 5 h -46 q -5 0 -5 -5 Z`,col,{blur:7});cut(g,`M ${x-28} ${172+h-26} h 56 v 9 h -56 Z`,shade(col,.3),{blur:2,a:.12})}
 // the lamp hangs from the ceiling
 pen(g,`M ${LAMP[0]} -400 L ${LAMP[0]} ${LAMP[1]-50}`,5,'#8a6a50');cut(g,`M ${LAMP[0]-24} ${LAMP[1]-54} h 48 L ${LAMP[0]+74} ${LAMP[1]+16} q 0 6 -6 6 h -136 q -6 0 -6 -6 Z`,'#ee9a5a',{blur:9,oy:5});cut(g,el(LAMP[0],LAMP[1]+22,38,13),'#fff3c4',{blur:4,a:.1})};
const lampLight=(g,a=1)=>{const q=g.createRadialGradient(LAMP[0],LAMP[1]+30,16,LAMP[0],LAMP[1]+30,900);q.addColorStop(0,`rgba(255,240,190,${.75*a})`);q.addColorStop(.25,`rgba(255,238,190,${.38*a})`);q.addColorStop(1,'rgba(255,238,190,0)');g.fillStyle=q;g.fillRect(-500,-400,2700,1500)};
const counterP=g=>{cut(g,`M -500 ${CT} H 2200 V ${EDGE_Y+4} H -500 Z`,'#fffaf0',{blur:12,oy:-3,a:.3});
 // the trough: one long basin for everybody
 const t=(d,y0,y1)=>`M ${40+d} ${(y0+y1)/2} C ${40+d} ${y0} ${70+d} ${y0} ${96+d} ${y0} H ${1504-d} C ${1530-d} ${y0} ${1560-d} ${y0} ${1560-d} ${(y0+y1)/2} C ${1560-d} ${y1} ${1530-d} ${y1} ${1504-d} ${y1} H ${96+d} C ${70+d} ${y1} ${40+d} ${y1} ${40+d} ${(y0+y1)/2} Z`;
 cut(g,t(0,CT+7,CT+45),'#f1ead9',{blur:3,oy:1,a:.22});cut(g,t(12,CT+11,CT+41),'#bcd3d2',{blur:2,oy:0,a:.2});within(g,t(12,CT+11,CT+41),()=>{cut(g,t(26,CT+22,CT+60),'#d8e6e3',{blur:5,oy:-3,a:.3})});
 // the tap, on their side of the trough
 limb(g,`M 356 ${CT+8} L 356 ${CT-62} Q 356 ${CT-92} 384 ${CT-92} Q 408 ${CT-92} 408 ${CT-66}`,15,'#b4c3cb',{blur:5});limb(g,`M 338 ${CT-34} L 374 ${CT-34}`,10,'#93a6b0',{blur:4});cut(g,`M 338 ${CT+10} q 18 -16 36 0 Z`,'#93a6b0',{blur:3});
 cut(g,`M -500 ${EDGE_Y} H 2200 V 1200 H -500 Z`,'#e9c9a0',{blur:5,oy:-1,a:.24});
 for(let x=-310;x<2100;x+=370){cut(g,`M ${x} ${EDGE_Y+20} h 300 v 400 h -300 Z`,'#dfb98a',{blur:4,a:.2});cut(g,el(x+150,EDGE_Y+48,11),'#fffaf0',{blur:3})}};
const worldly=(g,cam,f)=>{g.save();g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y);f();g.restore()};
/* A page in the bathroom: behind(c,t,T) is what stands behind the counter, front(c,t,T) what is on it. */
function roomPage(name,{w=1600,cam,still,dark=false},make){const tag=JSON.stringify([w,cam]);
 return{name,w,seed:818,fin:{grain:.28,mottle:.06,vig:.2},still,back:['room'+tag+dark,g=>worldly(g,cam,()=>{roomBack(g);if(!dark)lampLight(g)})],
  make:()=>{const p=make(),zoomed=f=>{c0.save();camera(c0,cam);f();c0.restore();Z=1};let c0;
   return{draw(c,t,T){c0=c;zoomed(()=>p.behind(c,t,T));c.drawImage(sheet('counter'+tag,g=>worldly(g,cam,()=>counterP(g))),0,0,W,H);zoomed(()=>{drip(c,T);p.front(c,t,T)});if(p.over)zoomed(()=>p.over(c,t,T))},
    tap:(x,y,t)=>p.tap(x/cam.z+cam.x,y/cam.z+cam.y,t)}}}}
const dropP=col=>g=>cut(g,'M 0 -20 C 12 -2 13 8 0 12 C -13 8 -12 -2 0 -20 Z',col,{blur:4,a:.24});
const drop=(c,x,y,k,rot=0,col='#9fd0e4')=>spin(c,x,y,rot,k,k,()=>stamp(c,piece('drop'+col,[-14,-22,14,14],1,dropP(col))));
// One drop at a time from the tap.
const drip=(c,T)=>{const u=T%3.6;if(u<1.4)drop(c,408,CT-54+3*u,.34*io(seg(u,0,1.3)));else if(u<1.72)drop(c,408,CT-50+720*(u-1.4)**2,.36);else if(u<2)pen(c,`M ${408-34*seg(u,1.72,2)} ${CT+28} q ${34*seg(u,1.72,2)} -7 ${68*seg(u,1.72,2)} 0`,2.4,'rgba(255,255,255,.7)')};

// ---------- cups, brushes, foam ----------
const cupP=col=>g=>{cut(g,'M -34 -74 L 34 -74 L 28 0 L -28 0 Z',col,{blur:7});cut(g,el(0,-74,34,8),shade(col,-.22),{blur:2,a:.2});cut(g,'M -32.5 -52 L 32.5 -52 L 31.5 -40 L -31.5 -40 Z',shade(col,.45),{blur:1.5,a:.12})};
const cupAt=(c,x,y,s,col,rot=0)=>spin(c,x,y,rot,s,s,()=>stamp(c,piece('cup'+col,[-38,-86,38,4],s,cupP(col))));
// A toothbrush: (x,y) is the head, the handle runs off in direction rot (0 = to the right); the paw holds it at HOLD.
const HOLD=88,brushP=col=>c=>{limb(c,'M -4 0 L 128 0',11,col,{blur:4});cut(c,'M -28 -9 h 44 q 4 0 4 4 v 9 h -52 v -9 q 0 -4 4 -4 Z',col,{blur:3});for(let i=0;i<6;i++)cut(c,`M ${-30+i*8} 4 h 6 v 16 h -6 Z`,i%2?'#fffdf6':'#cfe6f2',{blur:1.5,a:.2})};
const brush=(c,x,y,s,rot,col,flip=false)=>spin(c,x,y,rot,s,flip?-s:s,()=>stamp(c,piece('brush'+col,[-36,-16,140,24],s,brushP(col))));
const sudsP=c=>{for(const[a,b,r]of[[-18,0,12],[0,5,15],[18,0,11],[-7,-9,10],[10,-8,9],[28,8,6],[-29,8,7]])cut(c,el(a,b,r),'#fffefa',{blur:3,a:.2})};
const suds=(c,x,y,k)=>k>.03&&spin(c,x,y,0,k,k,()=>stamp(c,piece('suds',[-40,-24,40,24],1.4,sudsP)));
const bubble=(c,x,y,r)=>spin(c,x,y,0,r/16,r/16,()=>stamp(c,piece('bubble',[-18,-18,18,18],1,g=>{cut(g,el(0,0,16),'#d9f0f6',{blur:4,a:.2});g.fillStyle='rgba(255,255,255,.85)';g.fill(el(-5,-6,4.4))})));
// Bubbles that rise from (x,y) and pop: k how many of them, 0..1.
function fizz(c,x,y,t,k,{n=6,h=70,w=60,r=9,id=0}={}){for(let i=0;i<n;i++){if((i+.5)/n>k)continue;const P=1.1+.7*luck(i,id),v=(t+luck(i,id+1)*P)%P/P,b=Math.floor((t+luck(i,id+1)*P)/P);if(v>.94)continue;bubble(c,x+(luck(i+b*7,id+2)-.5)*w+6*wag(v,1.4,i*.3),y-h*v,r*(.5+.6*luck(i+b*3,id+3))*Math.min(1,v*5))}}
const twinkle=(c,x,y,r,rot=0)=>r>.5&&spin(c,x,y,rot,r/24,r/24,()=>stamp(c,piece('twinkle',[-26,-26,26,26],1,g=>{const p=new Path2D();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?6.6:24;i?p.lineTo(Math.sin(a)*rr,-Math.cos(a)*rr):p.moveTo(0,-rr)}p.closePath();cut(g,p,'#fffbe0',{blur:6,a:.4,sc:'190,140,40'})})));
// A glint that comes and goes, again and again from t0 on.
const glint=(c,x,y,r,t,t0,P=1.6)=>{const u=t-t0;if(u>0)twinkle(c,x,y,r*bump(u%P,0,P*.55),.5*(u%P))};
const cupsOn=(c,who,held='')=>{for(const n of who){const[x,s,col,b]=CUP[n],out=held.includes(n);if(!out)brush(c,x+6*b,EDGE_Y-14-128*b,b,1.62,col);cupAt(c,x,EDGE_Y-3,s,col)}};

// ---------- mouths with teeth ----------
const chip=(c,x,y,w,h,up)=>spin(c,x,y,0,1,1,()=>stamp(c,piece('tooth'+[w,h,!!up],[-w/2-2,up?-h-2:-2,w/2+2,up?2:h+2],2,g=>cut(g,`M ${-w/2} 0 h ${w} v ${up?-h+4:h-4} q 0 ${up?-4:4} -4 ${up?-4:4} h ${-w+8} q -4 0 -4 ${up?4:-4} Z`,'#fffdf6',{blur:1.5,a:.22}))));
const inMouth=(c,p,f)=>{c.fillStyle='#8e2f36';c.fill(p);within(c,p,f)};
// a: 0 shut, about 1 open, 1.3 啊. The rabbit's two teeth show even when its mouth is shut.
const rabbitMaw=a=>c=>{if(a<.1){mouthAt(c,'cat',0,-119,10);chip(c,-5.6,-113,10.4,11);chip(c,5.6,-113,10.4,11);return}
 const w=lerp(14,20,Math.min(1,a)),h=35*a,p=new Path2D(`M ${-w} -117 Q 0 -111 ${w} -117 C ${w+3} ${-117+h*1.3} ${-w-3} ${-117+h*1.3} ${-w} -117 Z`);inMouth(c,p,()=>{c.fillStyle='#ee8b8b';c.fill(el(0,-117+h*.98,13,h*.26))});const k=Math.min(1,.7+a*.4);spin(c,0,-116,0,1,k,()=>{chip(c,-5.6,0,10.4,17);chip(c,5.6,0,10.4,17)})};
const hippoMaw=a=>c=>{if(a<.1){mouthAt(c,'smile',0,-104,14);chip(c,-25,-103,17,11);chip(c,25,-103,17,11);return}
 const h=48*a,p=new Path2D(`M -50 -112 Q 0 -104 50 -112 C 60 ${-112+h*1.36} -60 ${-112+h*1.36} -50 -112 Z`);inMouth(c,p,()=>{c.fillStyle='#ee8b8b';c.fill(el(0,-112+h*.84,24,h*.28));if(a>.35)for(const x of[-22,22])chip(c,x,-112+h*1.06,17,Math.min(24,h*.5),true);for(const x of[-25,25])chip(c,x,-111,19,24)})};
// Cheeks full of water; the water goes from side to side.
const fullMaw=(who,k,t)=>c=>{const h=who==='hippo',X=h?50:31,Y=h?-112:-115,q=.16*wag(t,1.5);both(sd=>spin(c,sd*X,Y,0,k*(1+sd*q),k*(1+sd*q),()=>stamp(c,piece('cheek'+who,[-28,-26,28,26],2,g=>cut(g,h?el(0,0,24,22):el(0,0,19,17),h?'#c3bbd6':KIND.rabbit.fur,{blur:3,a:.22})))));c.fillStyle='#8e2f36';c.fill(el(0,h?-100:-108,h?6:5,4))};
const MAW={rabbit:rabbitMaw,hippo:hippoMaw};

// ---------- somebody brushing ----------
// Where the paw is and how the handle points: at the side, and with the head of the brush in the mouth.
const GRIPS={rabbit:{sc:.72,col:RB,rest:[80,-76,1.76],busy:[88,-108,-.1]},hippo:{sc:.82,col:HB,rest:[92,-72,1.74],busy:[113,-98,-.15]}};
/* st: {open, busy 0..1 the brush is in the mouth, stroke (how far it is pushed), foam 0..1, brush (false: its paws are free), eyes, look, tilt, L, R, maw, ...} */
function washer(c,who,st,T){const b=SEAT[who],G=GRIPS[who],i=who==='rabbit'?1:2,{open=0,busy=0,stroke=0,foam=0,brush:has=true,eyes='open',look=[0,0],tilt=0,L=[-40,-46],R,maw}=st,g=mix2(G.rest,G.busy,busy),rot=lerp(G.rest[2],G.busy[2],busy),hand=[g[0]+Math.cos(rot)*stroke,g[1]+Math.sin(rot)*stroke],head=[hand[0]-Math.cos(rot)*HOLD*G.sc,hand[1]-Math.sin(rot)*HOLD*G.sc];
 const o={kind:who,x:b.x,y:b.y,s:b.s,front:true,breath:.5+.5*wag(T,.27,i*.3),blink:blinkAt(T,i+3),eyes,look,tilt,L,R:R||(has?hand:[40,-46]),tail:null,legs:false,sag:[0,(who==='hippo'?36:24)*busy],maw:maw||MAW[who](open),...st.o};
 puppet(c,{...o,grip:c=>{if(has)brush(c,head[0],head[1],G.sc,rot,G.col);if(foam>.03){suds(c,head[0]-4,head[1]+9,.58*foam);fizz(c,head[0]+(who==='rabbit'?48:62),head[1]-6,T,foam*busy,{n:5,h:30,w:34,r:4.6,id:i})}if(st.grip)st.grip(c)}});return o}
// The bird, with its brush across its beak.
function tweet(c,o,T,has=true){const s=SEAT.bird.s,d=o.flip?-1:1,p={s,blink:blinkAt(T,8),tail:.1*wag(T,.7),...o};if(has)brush(c,p.x+d*66*s-d*4,p.y-45*s,.5,d>0?Math.PI-.06:.06,BB,d>0);songbird(c,0,p);return p}
// Its little hop now and then while it waits.
const fidget=(T,P=3.4)=>-13*Math.abs(Math.sin(Math.PI*2*seg(T%P,0,.5)))*(T%P<.5?1:0);
const croak9=(o,T)=>({...SEAT.croc,breath:.5+.5*wag(T,.22),blink:blinkAt(T,5),...o});
const around=(x,y,cx,cy,rx,ry=rx)=>Math.hypot((x-cx)/rx,(y-cy)/ry)<1;
const hitHead=(who,x,y)=>{const b=SEAT[who];return who==='croc'?around(x,y,1190,470,340,200):who==='bird'?around(x,y,b.x,b.y-44,64):around(x,y,b.x,b.y-125*b.s,80*b.s,105*b.s)};

// 1 · night falls, the lamp goes on; whose brushes are these? The bird fetches its own.
const PEEK={rabbit:[1210,920],hippo:[1160,1012],croc:[1370,1236]};
function page1(){const ON=1.15,FLY=2.5,GRAB=3.35,BACK=3.75,UP={rabbit:5,hippo:5.7,croc:6.4};let pop0=-99;
 const lit=t=>t<ON?0:1-.25*Math.max(0,1-(t-ON)/.5)*(Math.sin(t*60)>0?1:0);
 const rise=(n,t)=>{const[a,b]=PEEK[n],k=pop(seg(t,UP[n],UP[n]+.5))-(t-pop0>0?bump(t,pop0,1.1):0);return lerp(a,b,clamp(k,0,1.1))};
 return{behind(c,t,T){// the sky goes from evening to night
   const dusk=1-io(seg(t,0,2.2));if(dusk>0){c.save();c.beginPath();for(const[x,y,w,h]of[[-102,-112,97,104],[5,-112,97,104],[-102,2,97,110],[5,2,97,110]])c.rect(WIN[0]+x,WIN[1]+y,w,h);c.clip();const g=c.createLinearGradient(0,WIN[1]-112,0,WIN[1]+112);g.addColorStop(0,'#6b6aa8');g.addColorStop(.6,'#e59a86');g.addColorStop(1,'#f8c678');c.globalAlpha=dusk;c.fillStyle=g;c.fillRect(WIN[0]-110,WIN[1]-120,220,240);c.restore()}
   const L=lit(t);if(L>0)lampLight(c,L);
   puppet(c,{kind:'rabbit',...SEAT.rabbit,y:rise('rabbit',t),tail:null,legs:false,ears:[.05*wag(t,1.1),.12*wag(t,.8,.3)],look:[-.6,-.3]});
   puppet(c,{kind:'hippo',...SEAT.hippo,y:rise('hippo',t),tail:null,legs:false,look:[-.75,-.3],blink:blinkAt(T,2)});
   crocky(c,croak9({y:rise('croc',t),R:null,look:[-.7,-.1]},T));
   const w=t<FLY||t>BACK+.8;if(w){const up=t>BACK;tweet(c,{x:SILL[0],y:SILL[1]+fidget(t+1,3.6),flip:!1,head:up?.05:t>1.4?.35:0,beak:0},T,up)}},
  front(c,t,T){cupsOn(c,['rabbit','hippo','croc','bird'],t>GRAB+.1?'bird':'');
   // over to its cup, pull, and back to the window sill
   const A=SILL,B=[832,EDGE_Y-40];if(t>=FLY&&t<=BACK+.8){if(t<GRAB-.15){const k=io(seg(t,FLY,GRAB-.15));tweet(c,{x:lerp(A[0],B[0],k),y:lerp(A[1],B[1],k)-70*Math.sin(Math.PI*k),air:true,flap:wag(t,5.5),rot:.12*Math.sin(Math.PI*2*k)},T,false)}
    else if(t<BACK){const got=t>GRAB+.1;tweet(c,{x:B[0],y:B[1]-20*bump(t,GRAB+.08,.3),air:true,flap:wag(t,6),head:.55*bump(t,GRAB-.2,.55)},T,got)}
    else{const k=io(seg(t,BACK,BACK+.8));tweet(c,{x:lerp(B[0],A[0],k),y:lerp(B[1],A[1],k)-70*Math.sin(Math.PI*k),air:true,flap:wag(t,5.5),flip:k<.93},T,true)}}
   const night=.46*(1-lit(t));if(night>.01){c.fillStyle=`rgba(34,38,92,${night})`;c.fillRect(-500,-400,2700,1700)}},
  tap(x,y,t){if(around(x,y,LAMP[0],LAMP[1],90))return{sound:'click'};if(t>4.7&&around(x,y,SILL[0],SILL[1]-44,70))return{sound:'chirp',bird:0};if(t>7&&y>560&&y<CT+20){pop0=t;return{sound:'pop'}}return null}}}

/* 2, 3 · one of them brushes. plan: when the brush goes in and out, when it says 啊, how fast it brushes; the rest plays
   round again from the brushing. */
const ROUND2=11.5;
const phase=(t,from,again)=>{const u=t-from;return u<ROUND2||u>ROUND2*3?u:again+(u-ROUND2)%(ROUND2-again)};
function brushing(who,{busy:[b0,b1],ahh:[a0,a1],f,push},friends){return()=>{let from=0;
 const state=t=>{const u=phase(t,from,b0-.4),k=io(seg(u,b0-.35,b0))*(1-io(seg(u,b1,b1+.35))),rub=k>.9?wag(u-b0,f):0,ahh=io(seg(u,a0,a0+.3))*(1-io(seg(u,a1,a1+.35)));
  const show=io(seg(u,.25,.55))*(1-io(seg(u,b0-.45,b0-.2)));
  return{u,ahh,st:{busy:k,stroke:push*rub,foam:k*seg(u,b0+.1,b0+(b1-b0)*.6),open:Math.max(.95*show,(.72+.1*rub)*k,1.32*ahh,u>a1?.62*io(seg(u,a1+.2,a1+.5)):0),eyes:k>.5||u>a1+.2?'happy':'open',tilt:.05*rub*k-.05*ahh+.05*wag(u,.5)*(u>a1?1:0),
   L:u>a1+.2&&u<a1+3?[-70,-120+5*wag(u,2)]:undefined,o:{squash:-.04*ahh+.03*k*rub*.4,nod:-5*ahh}}}};
 return{behind(c,t,T){const s=state(t);friends(c,t,T,s);washer(c,who,s.st,T);
   if(s.ahh>.5){const b=SEAT[who],m=who==='rabbit'?[[-6,-104,20],[6,-108,14]]:[[-25,-98,26],[25,-94,20],[-22,-66,15],[22,-70,18]];m.forEach(([x,y,r],i)=>glint(c,b.x+x*b.s,b.y+y*b.s,r*b.s*.62,s.u,a0+.45+i*.22,1.1))}},
  front(c,t,T){cupsOn(c,['rabbit','hippo','croc','bird'],who==='rabbit'?'rabbit hippo bird':'hippo bird')},
  tap(x,y,t){if(hitHead(who,x,y)){const u=phase(t,from,b0-.4);if(u>b0-.4&&u<b1)return null;from=t-b0+.4;return{sound:'brush',slow:who==='hippo'}}
   if(around(x,y,SILL[0],SILL[1]-44,70))return{sound:'chirp',bird:0};const o=who==='rabbit'?'hippo':'rabbit';return hitHead(o,x,y)?{sound:'ahh',low:o==='hippo'}:null}}}}
const page2=brushing('rabbit',{busy:[1.35,3.35],ahh:[3.75,5.6],f:3.3,push:10},(c,t,T,s)=>{tweet(c,{x:SILL[0],y:SILL[1]+fidget(T),head:.12,flip:true},T);
 washer(c,'hippo',{look:[-.8,.05],tilt:-.06-.05*s.ahh,open:.55*s.ahh,o:{y:SEAT.hippo.y-6*Math.abs(wag(T,.45))}},T)});
const page3=brushing('hippo',{busy:[1.4,5],ahh:[5.4,7.3],f:1,push:15},(c,t,T,s)=>{tweet(c,{x:SILL[0],y:SILL[1]+fidget(T),head:.12},T);
 washer(c,'rabbit',{brush:false,look:[.75,-.05],tilt:.07,eyes:s.ahh>.5?'happy':'open',open:.9*s.ahh,L:[-34,-44],R:[34,-44]},T);
 crocky(c,croak9({look:[.8,.1],gape:.34*s.ahh+.12*bump(t%4.2,2.6,.5),nod:.02*wag(T,.3)},T))});

// 4 · so many teeth: the brush goes from one to the next and never gets to the end
const CS=.62,rad=2*Math.PI;
function page4(){let hurry=-99;
 return{behind(c,t,T){const u=Math.max(0,t-1.5),g=lerp(.12,1,pop(seg(t,.25,.9)))+.03*wag(t,.4),o=croak9({gape:g,look:u>0?[.55,.55]:[.9,.2]},T),fast=t-hurry<2?1.4:1;
   washer(c,'rabbit',{brush:false},T);
   // the hippo has the bird on its head, and both follow the brush
   const P=9,v=(u%P)/P,low=v<.5,k=low?io(v*2):io(v*2-1),a=low?lerp(150,62,k):lerp(66,112,k),jig=u>0?wag(u,4.4*fast):0,sw=1-Math.exp(-u*2);
   const hip=washer(c,'hippo',{brush:false,look:[.8,low?.05:-.35],eyes:t>1&&t<2.2?'wide':'open',tilt:.05+.02*jig*0,open:t>.9&&t<2.2?.5:0,L:[-34,-44],R:[36,-44]},T);
   tweet(c,{x:hip.x+4,y:hip.y-191*hip.s+4+fidget(T,4.4),head:-.05+.1*wag(T,.3)},T);
   const target=crocJaw(o,!low,a+6*jig,low?-13:13),rest=[62,-120],h=mix2(rest,target,sw),sh=[34,-70],d=Math.hypot(sh[0]-h[0],sh[1]-h[1])||1,dir=[(sh[0]-h[0])/d,(sh[1]-h[1])/d+.12],hand=[h[0]+dir[0]*HOLD*CS,h[1]+dir[1]*HOLD*CS];
   crocky(c,{...o,nod:.012*jig,R:hand,grip:c=>{const r=Math.atan2(hand[1]-h[1],hand[0]-h[0]);brush(c,h[0],h[1],CS,r,CB,low);suds(c,h[0],h[1]+(low?6:-4),.5*seg(u,.2,1.4));fizz(c,h[0],h[1],T,seg(u,.4,1.6),{n:6,h:40,w:46,r:5,id:4})}});
   // what has been brushed shines, but there is always more
   for(let i=0;i<3;i++){const p=crocPoint(o,crocJaw(o,i%2===0,46+i*44,i%2?-9:9));glint(c,p[0],p[1],20,t,3+i*.9,2.7)}
   // a drop of sweat
   const w=(t-3)%3.2;if(t>3&&w<1)drop(c,1400+70*seg(w,.1,1),300+80*seg(w,.1,1)**2,.75*pop(seg(w,0,.2))*(1-seg(w,.8,1)),-.5)},
  front(c,t,T){cupsOn(c,['rabbit','hippo','croc','bird'],'croc bird')},
  tap(x,y,t){if(around(x,y,594,370,70))return{sound:'chirp',bird:0};if(hitHead('croc',x,y)){hurry=t;return{sound:'brush'}}return hitHead('hippo',x,y)?{sound:'ahh',low:true}:null}}}

/* 5 · still not done: the friends help. The rabbit climbs into the mouth and does the top, the bottom and the inside, one after the
   other in the order of the words; the hippo does the outside. */
const HELP={top:[1.3,2.7],low:[2.9,4.3],deep:[4.5,5.9],out:[6.1,7.7],all:8.2,P:13};
function page5(){let from=0;
 return{behind(c,t,T){const raw=t-from,u=raw<HELP.P||raw>HELP.P*3?raw:1+(raw-HELP.P)%(HELP.P-1),on=(q,f)=>u>q[0]&&u<q[1]||u>HELP.all+.4?wag(u,f):0;
   const g=1.42+.02*wag(T,.4),ro=croak9({gape:g,look:[.7,.35],eyes:u>HELP.all?'happy':'open',R:[60,-58]},T);
   // the rabbit: which way its brush goes
   const RP=[[0,[62,-96,1.5]],[1,[62,-96,1.5]],[1.3,[64,-142,1.75]],[2.7,[64,-142,1.75]],[2.95,[84,-150,-1.75]],[4.3,[84,-150,-1.75]],[4.55,[76,-108,2.75]],[5.9,[76,-108,2.75]],[6.2,[62,-112,1.6]],[8.2,[62,-112,1.6]],[8.5,[64,-142,1.75]]];
   const[hx,hy,hr]=track(u,RP),j=(u<2.8||u>HELP.all?on(HELP.top,3.4):on(HELP.low,3.4)+on(HELP.deep,3.4))*8,rb={x:1034,y:690-6*bump(u,1,.3)},side=u>4.4&&u<6?[1,0]:[Math.cos(hr),Math.sin(hr)];
   const H=[hx+(u>2.8&&u<4.4?j:u>4.4&&u<6?j:j*.9),hy],hd=[H[0]-Math.cos(hr)*HOLD*.72,H[1]-Math.sin(hr)*HOLD*.72],busy=u>1.2&&u<6||u>HELP.all+.3;
   crocky(c,ro,'back');
   puppet(c,{kind:'rabbit',...SEAT.rabbit,...rb,tail:null,legs:false,front:true,ears:[.95,.95],tilt:.03*wag(T,.5)+(u<2.8?-.05:u<4.4?.05:.09),look:u<2.8||u>HELP.all?[.4,-.8]:u<4.4?[.5,.8]:u<6?[.9,0]:[-.8,.1],eyes:'open',blink:blinkAt(T,4),L:[-46,-58],R:H,maw:rabbitMaw(u>HELP.all?.5:0),grip:c=>{brush(c,hd[0],hd[1],.72,hr,RB,u>2.8&&u<4.4);if(busy){suds(c,hd[0],hd[1],.5);fizz(c,hd[0],hd[1],T,1,{n:5,h:40,w:40,r:5,id:2})}}});
   crocky(c,{...ro,nod:0},'front');
   // foam stays where they have brushed
   const mark=(up,a,b,k)=>{const p=crocPoint(ro,crocJaw(ro,up,a,b));suds(c,p[0],p[1],k)};mark(true,96,12,.9*seg(u,1.6,2.7));mark(true,124,12,.6*seg(u,2,2.7));mark(false,92,-11,.8*seg(u,3.2,4.3));mark(false,118,-10,.95*seg(u,3.4,4.3));
   // the bird sits on its nose with its brush and waits
   const nose=crocPoint(ro,crocJaw(ro,true,78,-33));tweet(c,{x:nose[0],y:nose[1]+fidget(T,3)-4*Math.abs(on(HELP.top,1.7)),flip:true,rot:.12,head:.25*bump(T%6,2,1.4)},T);
   // the hippo, outside
   const hb=io(seg(u,5.7,6.1))*(1-io(seg(u,7.8,8.1)))+io(seg(u,HELP.all,HELP.all+.4)),hj=on(HELP.out,2)*7,q=[lerp(92,84,hb)+hj*.3,lerp(-72,-80,hb)+hj],r=lerp(1.74,3.06,hb),q2=[q[0]-Math.cos(r)*HOLD*.82,q[1]-Math.sin(r)*HOLD*.82];
   puppet(c,{kind:'hippo',...SEAT.hippo,x:640,tail:null,legs:false,front:true,tilt:.05,breath:.5+.5*wag(T,.27),blink:blinkAt(T,6),look:[.8,-.1],eyes:hb>.5?'happy':'open',L:[-40,-46],R:q,maw:hippoMaw(hb>.5?.45:0),grip:c=>{brush(c,q2[0],q2[1],.82,r,HB);if(hb>.6){suds(c,q2[0]+4,q2[1]-2,.6*hb);fizz(c,q2[0],q2[1],T,hb,{n:5,h:44,w:40,r:5,id:7})}}})},
  front(c,t,T){cupsOn(c,['rabbit','hippo','croc','bird'],'rabbit hippo bird')},
  tap(x,y,t){if(around(x,y,1150,215,80))return{sound:'chirp',bird:0};if(around(x,y,1016,470,120)||around(x,y,640,560,150)||hitHead('croc',x,y))return{sound:'brush'};return null}}}

// 6 · the bird's turn: everybody looks into its beak. Nothing there!
function page6(){let from=0;const LAND=.95,OPEN=1.7,B=[812,EDGE_Y-14];
 return{behind(c,t,T){const raw=t-from,u=raw<10.5||raw>40?raw:1.2+(raw-10.5)%9.3,k=io(seg(u,OPEN+.4,OPEN+1.1)),huh=u>3.3&&u<8.6,other=u>4.6&&u<5.8;
   crocky(c,croak9({x:1386,nod:.075+.01*wag(T,.3),look:[.8,.75],R:null},T));
   washer(c,'rabbit',{brush:false,eyes:huh?'wide':'open',look:other?[.9,-.35]:[.75,.5],o:{x:lerp(592,604,k),y:804,rot:.07*k,ears:[.1,.1],nod:4,mouth:'o'},maw:huh?c=>{c.fillStyle='#8e2f36';c.fill(el(0,-110,6,7.5));chip(c,-4.4,-118,8.4,8);chip(c,4.4,-118,8.4,8)}:rabbitMaw(0),L:[-34,-44],R:[34,-44]},T);
   washer(c,'hippo',{brush:false,eyes:huh?'wide':'open',look:other?[-.9,-.2]:[-.75,.6],o:{x:lerp(1056,1040,k),y:842,rot:-.05*k},maw:huh?c=>{c.fillStyle='#8e2f36';c.fill(el(0,-98,8,9))}:hippoMaw(0),L:[-34,-44],R:[34,-44]},T)},
  front(c,t,T){const raw=t-from,u=raw<10.5||raw>40?raw:1.2+(raw-10.5)%9.3,first=raw<10.5,a=pop(seg(u,OPEN,OPEN+.4))*(1-io(seg(u,8.6,8.9)));
   const put=!first||u>1.25;if(put)brush(c,894,EDGE_Y-8,.5,.04,BB,true);
   const o=first&&u<LAND?{x:lerp(760,B[0],io(seg(u,0,LAND))),y:lerp(430,B[1],io(seg(u,0,LAND))),air:true,flap:wag(u,5.5)}:{x:B[0],y:B[1],squash:first?.12*kick(u,LAND,2,5):0,rot:first?.18*bump(u,1.02,.42):0,head:-.34*a+(first?.35*bump(u,1.02,.42):0),beak:1.5*a,tongue:true,breath:0,wing:.12*a};
   tweet(c,o,T,!put);
   // 啊
   if(a>.8)voiceAt(c,B[0]+84,B[1]-108,-.55,'#4c8fc6',((u-OPEN)%2.3),{s:.42,len:1.1});
   // 咦？
   if(u>3.4&&u<8.4)both(sd=>{const k=pop(seg(u,3.4+(sd>0?.25:0),3.75+(sd>0?.25:0)));spin(c,sd<0?708:948,sd<0?546:566,.1*sd+.05*wag(u,.7),k*.52,k*.52,()=>stamp(c,piece('huh',[-34,-66,34,30],1.4,g=>{limb(g,'M -20 -34 C -20 -62 24 -62 22 -32 C 21 -14 0 -14 0 4',12,'#fffaf0',{blur:4});cut(g,el(0,23,7.4),'#fffaf0',{blur:4})})))})},
  tap(x,y,t){if(around(x,y,B[0]+20,B[1]-60,95)&&t>LAND){const u=t-from;if(u<OPEN||u>3)from=t-OPEN+.05;return{sound:'chirp',bird:0}}return x<700?{sound:'ahh'}:x>940?{sound:'ahh',low:true}:null}}}

// 7 · everybody rinses, cheeks full
const held=(who,hand,c)=>{const[,s,col]=CUP[who],b=SEAT[who];cupAt(c,hand[0]+(who==='croc'?4:2),hand[1]+s*36/b.s,s/b.s,col,.05)};
const spare=c=>{for(const[x,b,col]of[[70,1.22,RB],[430,1.7,HB],[1330,1.8,CB],[900,.5,BB]])brush(c,x+30*b,EDGE_Y-8*b,b,.015,col,true)};
function page7(){let gulp=-99;
 return{behind(c,t,T){const fill=pop(seg(t,.7,1.1)),sip=bump(t,.1,.9),tip=(i)=>.09*wag(t,.55,i*.27)*fill;
   const hold=(who,i,at0)=>{const left=at0[0]<0,h=mix2(at0,who==='rabbit'?[-32,-92]:[-40,-84],sip);washer(c,who,{brush:false,maw:fullMaw(who,fill,t+i*.2),eyes:'shut',tilt:tip(i),...(left?{L:h,R:[34,-46]}:{R:h,L:[-34,-46]}),grip:c=>held(who,h,c),o:{cheeks:false,nod:-7*fill,squash:.02*wag(t,1.5,i*.3)*fill}},T)};
   hold('rabbit',0,[-64,-72]);hold('hippo',1,[-76,-68]);
   const h=[66,-66];crocky(c,croak9({nod:-.1*fill+.035*wag(t,.55,.6)*fill,puff:fill*(1+.12*wag(t,1.5)),eyes:'shut',R:h,grip:c=>held('croc',h,c)},T))},
  front(c,t,T){spare(c);const fill=pop(seg(t,.95,1.3)),b=SEAT.bird,dip=bump(t,.15,.85),[cx,cs,col]=CUP.bird;cupAt(c,cx,EDGE_Y-3,cs,col);
   const o=tweet(c,{x:b.x,y:b.y+8,head:.5*dip-.42*fill+.1*wag(t,.55)*fill,rot:.16*dip,eyes:'shut',blink:fill>.5?1:0},T,false),hd=o.head,co=Math.cos(hd),si=Math.sin(hd),P2=(u,v)=>[o.x+b.s*(10+u*co-v*si),o.y+b.s*(-38+u*si+v*co)],q=P2(10,-3);
   if(fill>.05)spin(c,q[0],q[1],hd,b.s*fill*(1+.1*wag(t,1.5)),b.s*fill*(1+.1*wag(t,1.5)),()=>stamp(c,piece('birdcheek',[-14,-12,14,12],b.s,g=>cut(g,el(0,0,11,9.4),'#5b9bd0',{blur:3,a:.26}))));
   if(t>1.1){const k=seg(t,1.1,2.2);fizz(c,SEAT.rabbit.x+128,540,T,k,{n:7,h:200,w:60,r:13,id:11});fizz(c,SEAT.hippo.x+176,540,T,k,{n:8,h:240,w:60,r:15,id:12});fizz(c,crocPoint(SEAT.croc,[204,-168])[0],440,T,k,{n:9,h:240,w:64,r:15,id:13});fizz(c,o.x+58,650,T,k,{n:6,h:110,w:50,r:7,id:14})}},
  tap(x,y,t){for(const n of['bird','rabbit','hippo','croc'])if(hitHead(n,x,y)&&t-gulp>.5){gulp=t;return{sound:'gurgle',low:n==='hippo'||n==='croc'}}return null}}}

/* 8 · all at once (4:3, the whole page; the word goes over the bottom third). Every drop is thrown up from a mouth and falls: into the
   trough, on the counter, on each other. */
const HUDDLE={rabbit:372,hippo:624},PFF=1.15;
const WATERS=['#bfe2ee','#9fd0e4','#d9f0f6'];
function spurt(c,t,t0,{x,y,a,v,n=60,len=1.05,spread=.5,r=1,id=0}){const G=1050;for(let i=0;i<n;i++){const u=t-t0-len*(i/n)**1.3;if(u<=0)continue;const sp=v*(.62+.5*luck(i,id)),an=a+(luck(i,id+1)-.5)*spread,vx=Math.cos(an)*sp,vy=Math.sin(an)*sp,fl=CT+8+42*luck(i,id+2),h=fl-y,land=(-vy+Math.sqrt(vy*vy+2*G*h))/G,k=r*(.45+.75*luck(i,id+3));
  if(u<land)drop(c,x+vx*u,y+vy*u+G*u*u/2,k*Math.min(1,u*9),Math.atan2(vx,-(vy+G*u))+Math.PI,WATERS[i%3]);
  else if(u<land+.35){const q=(u-land)/.35,X=x+vx*land,w=26*k*q+6;pen(c,`M ${X-w} ${fl} q ${w} ${-14*k*(1-q)} ${2*w} 0`,3*(1-q)+.6,'#d9f0f6')}}}
const CROCTIP={...SEAT.croc,gape:.3};
function page8(){let pw={};
 const SP={rabbit:{x:374,y:612,a:-1.47,v:900,n:110,r:1,id:21,spread:.27},hippo:{x:624,y:604,a:-1.5,v:960,n:140,r:1.2,id:22,spread:.32},croc:{x:880,y:476,a:-2.0,v:820,n:150,r:1.2,id:23,spread:.42},bird:{x:852,y:660,a:-1.25,v:560,n:40,r:.5,id:24,spread:.36}};
 return{behind(c,t,T){// on the wall: what stuck runs down slowly
   for(let i=0;i<13;i++){const u=t-PFF-.5-.06*i;if(u>0)drop(c,300+luck(i,31)*1150,80+luck(i,32)*330+16*u*(.3+luck(i,33))*(u<20?1:20/u),.5+.5*luck(i,34),0,WATERS[i%3])}
   const full=1-io(seg(t,PFF-.05,PFF+.1)),shake=seg(t,.1,PFF)*full,blow=bump(t,PFF-.05,1.05),laugh=io(seg(t,PFF+1.1,PFF+1.5)),q=i=>shake*.035*wag(t,9,i*.3);
   const one=(who,i)=>{const b=SEAT[who],again=bump(t,pw[who]??-99,.7),bl=Math.max(blow,again),arms=Math.max(bl,laugh*.8);washer(c,who,{brush:false,maw:full>.5?fullMaw(who,1+.12*seg(t,0,PFF),t*1.6):bl>.15?c=>{c.fillStyle='#8e2f36';const h=who==='hippo';c.fill(el(0,h?-98:-108,h?13:8,h?12:8.5))}:MAW[who](.75*laugh+.06),eyes:full>.5?'shut':bl>.15?'tight':'happy',tilt:q(i)+.05*wag(t,1.6,i*.4)*laugh,L:mix2([-34,-50],[-74,-112],arms),R:mix2([34,-50],[74,-112],arms),o:{x:HUDDLE[who],y:b.y-8*Math.abs(wag(t,1.6,i*.2))*laugh,cheeks:full<.5,nod:-6*bl,squash:.06*shake-.07*bl}},T)};
   one('rabbit',0);one('hippo',1);const cb=Math.max(blow,bump(t,pw.croc??-99,.7));
   crocky(c,croak9({gape:full>.5?0:Math.max(.3*cb,.62*laugh),puff:full*(1+.1*seg(t,0,PFF)),nod:-.12*full+q(2)-.1*cb+.02*wag(t,1.6)*laugh,eyes:full>.5?'shut':cb>.15?'tight':'happy',R:[74,-92]},T));},
  front(c,t,T){cupsOn(c,['rabbit','hippo','croc','bird']);
   for(const[x,y,w]of[[420,758,46],[700,752,60],[980,760,52],[250,762,34],[1210,756,44]]){const k=io(seg(t,PFF+1.2,PFF+2.2));if(k>.02)spin(c,x,y,0,k,k,()=>stamp(c,piece('pool'+w,[-w,-8,w,8],1,g=>{cut(g,el(0,0,w,6),'#bfe2ee',{blur:2,a:.2});g.fillStyle='rgba(255,255,255,.7)';g.fill(el(-w*.3,-1.6,w*.24,1.4))})))}
   const b=SEAT.bird,full=1-io(seg(t,PFF-.05,PFF+.1)),bl=Math.max(bump(t,PFF-.05,.8),bump(t,pw.bird??-99,.5)),laugh=io(seg(t,PFF+1.1,PFF+1.5)),o=tweet(c,{x:b.x-22*io(seg(t,PFF,PFF+.4)),y:b.y+8-20*bump(t,PFF,.4)-8*Math.abs(wag(t,1.6,.3))*laugh,head:-.4*full-.35*bl,beak:Math.max(.9*bl,.7*laugh*(.6+.4*wag(t,3))),blink:full>.5||bl>.1?1:0,wing:.7*bl},T,false);
   for(const n of['rabbit','hippo','croc','bird']){spurt(c,t,PFF,SP[n]);if(pw[n])spurt(c,t,pw[n],{...SP[n],n:SP[n].n>>1,len:.35,v:SP[n].v*.8})}},
  tap(x,y,t){if(t<PFF+1)return null;for(const n of['bird','rabbit','hippo','croc'])if((n in HUDDLE?around(x,y,HUDDLE[n],SEAT[n].y-125*SEAT[n].s,150):hitHead(n,x,y))&&t-(pw[n]??-99)>1.2){pw[n]=t;return{sound:'spit'}}return null}}}

// 9 · open wide: two, four, so many — and a beak
const WIDE={rabbit:.5,hippo:1.5,croc:2.6,bird:3.9};
function page9(){let pk={};const open=(n,t)=>pop(seg(t,WIDE[n],WIDE[n]+.4))*(1-.5*bump(t,pk[n]??-99,.5)),sway=(t,i)=>.035*wag(t,.45,i*.25);
 return{behind(c,t,T){for(const[n,i]of[['rabbit',0],['hippo',1]]){const a=open(n,t),b=SEAT[n];washer(c,n,{brush:false,open:1.3*a,eyes:a>.5?'happy':'open',tilt:sway(t,i)*a,o:{nod:-5*a,squash:-.05*bump(t,WIDE[n],.5)},L:[-60,-42],R:[60,-42]},T);
    const m=n==='rabbit'?[[-10,-101,20],[11,-103,15]]:[[-33,-92,28],[33,-90,24],[-29,-62,18],[29,-66,20]];m.forEach(([x,y,r],k)=>glint(c,b.x+x*b.s,b.y+y*b.s,r*.8,t,WIDE[n]+.5+k*.37,2.1))}
   const g=open('croc',t),o=croak9({gape:1.12*g,nod:.5*sway(t,2)*g,eyes:g>.5?'happy':'open',R:[60,-58]},T);crocky(c,o);
   for(let k=0;k<7;k++){const up=k%2===0,p=crocPoint(o,crocJaw(o,up,30+k*20,up?10:-10));glint(c,p[0],p[1],26-(k%3)*5,t,WIDE.croc+.45+k*.21,2.3)}},
  front(c,t,T){cupsOn(c,['rabbit','hippo','croc','bird']);const b=SEAT.bird,a=open('bird',t);tweet(c,{x:b.x,y:b.y+8-14*bump(t,WIDE.bird,.35),beak:1.35*a,head:-.3*a+sway(t,3)*a,tongue:true,wing:.1*a},T,false);if(a>.5)glint(c,b.x+74,b.y-96,17,t,WIDE.bird+.4,2.1)},
  tap(x,y,t){for(const n of['bird','rabbit','hippo','croc'])if(hitHead(n,x,y)&&t>WIDE[n]+.4){pk[n]=t;return n==='bird'?{sound:'chirp',bird:0}:{sound:'ahh',low:n!=='rabbit',shine:true}}return null}}}

// 10 · a mirror for whoever is reading: they lift it up, show how, and wait
const GLASS=[962,452,240];
const mirrorP=g=>{cut(g,el(0,0,240),'#d9a867',{blur:16,oy:7,a:.36});cut(g,el(0,0,212),'#d5ecee',{blur:4,a:.24})};
function page10(){let shine=-99;const UPM=1.2,SHOW=2.7,P=9;
 return{behind(c,t,T){const lift=pop(seg(t,.15,UPM)),gy=GLASS[1]+560*(1-lift),v=t<SHOW?-1:(t-SHOW)%P,ahh=v<0?0:io(seg(v,0,.35))*(1-io(seg(v,2,2.4))),ask=v>2.6&&v<P-.4?1:0,ro=.012*wag(t,.35)*lift,X=GLASS[0];
   crocky(c,croak9({x:1728,gape:.95*ahh,nod:.03+.02*wag(T,.25),look:[.35,.25],eyes:ahh>.5?'happy':'open',R:null},T));
   spin(c,X,gy,ro,1,1,()=>{stamp(c,piece('mirror',[-242,-242,242,242],1,mirrorP));within(c,el(0,0,212),()=>{c.fillStyle='rgba(255,255,255,.5)';const s=((t-1.4)%5.5)/1.5,d=s>=0&&s<=1?lerp(-60,560,io(s)):0;c.save();c.translate(d,0);c.fill(new Path2D('M -170 150 L 60 -300 L 122 -300 L -108 190 Z'));c.fill(new Path2D('M -70 210 L 180 -270 L 202 -260 L -44 240 Z'));if(d){c.translate(-620,0);c.fill(new Path2D('M -170 150 L 60 -300 L 122 -300 L -108 190 Z'));c.fill(new Path2D('M -70 210 L 180 -270 L 202 -260 L -44 240 Z'))}c.restore()});
    if(ask)[[-70,30,34],[62,-40,26],[24,92,30]].forEach(([x,y,r],i)=>glint(c,x,y,r,v,3+i*.5,2.2));if(t-shine<1.2)for(let i=0;i<7;i++)twinkle(c,Math.cos(i*.9)*130,Math.sin(i*.9)*130,38*bump(t,shine+i*.05,.8),i)});
   const hold=[(X-222-SEAT.hippo.x)/SEAT.hippo.s,(gy+60-SEAT.hippo.y)/SEAT.hippo.s];
   washer(c,'rabbit',{brush:false,open:1.3*ahh,eyes:ahh>.5?'happy':'open',look:ask?[.1,.1]:[.5,0],tilt:.05*wag(t,.4)+(ask?.07:0),o:{ears:[.05,.05+.2*ask*bump(v%2.4,0,.6)]},L:[-58,-42],R:ask?[70,-104+4*wag(t,1)]:[58,-42]},T);
   washer(c,'hippo',{brush:false,open:1.3*ahh,eyes:ahh>.5?'happy':'open',look:ask?[.1,.1]:[.5,0],tilt:.03*wag(t,.4,.3)-(ask?.05:0),L:[-60,-42],R:hold},T);
   const top=[X+6,gy-236],k=io(seg(t,1.35,2.15));if(k>0){const o=k<1?{x:lerp(SEAT.bird.x,top[0],k),y:lerp(SEAT.bird.y+8,top[1],k)-60*Math.sin(Math.PI*k),air:true,flap:wag(t,5.5)}:{x:top[0]+ro*-230,y:top[1]+fidget(T,4.2),beak:1.2*ahh,head:-.2*ahh+.12*ask*wag(t,.4),tongue:true};tweet(c,o,T,false)}},
  front(c,t,T){cupsOn(c,['rabbit','hippo','croc','bird']);if(t<=1.35)tweet(c,{x:SEAT.bird.x,y:SEAT.bird.y+8,head:-.2*seg(t,.4,.9)},T,false);
   // a new cup and a new brush: yours
   const k=pop(seg(t,.9,1.3)),[x,s,col,b]=CUP.you;spin(c,x,EDGE_Y-3,.05*kick(t,1.3,2,3),k,k,()=>{brush(c,6*b,-11-128*b,b,1.62,col);cupAt(c,0,0,s,col)});glint(c,x+8,EDGE_Y-190,26,t,1.9,3)},
  tap(x,y,t){if(around(x,y,GLASS[0],GLASS[1]-250,80,70)&&t>2.2)return{sound:'chirp',bird:0};if(t>UPM&&around(x,y,GLASS[0],GLASS[1],230)){shine=t;return{sound:'sparkle'}}for(const n of['rabbit','hippo'])if(hitHead(n,x,y))return{sound:'ahh',low:n==='hippo'};return x>1220&&y<CT?{sound:'ahh',low:true}:null}}}

// Cover (4:3): the crocodile and the rabbit brushing. The title goes over the bottom quarter.
function cover(){return{behind(c,t,T){const o=croak9({x:1120,gape:1+.02*wag(t,.4),look:[.55,.5]},T),jig=wag(t,2.6,.1),k=.5-.5*Math.cos(t*.7),a=lerp(118,66,k),h=crocJaw(o,false,a+6*jig,-13),sh=[34,-70],d=Math.hypot(sh[0]-h[0],sh[1]-h[1]),hand=[h[0]+(sh[0]-h[0])/d*HOLD*CS,h[1]+(sh[1]-h[1])/d*HOLD*CS+8];
   tweet(c,{x:SILL[0]+52,y:SILL[1]+fidget(T+2.2),head:.12},T);
   crocky(c,{...o,nod:.01*jig,R:hand,grip:c=>{brush(c,h[0],h[1],CS,Math.atan2(hand[1]-h[1],hand[0]-h[0]),CB,true);suds(c,h[0],h[1]+6,.56);fizz(c,h[0],h[1],t,1,{n:6,h:44,w:46,r:5,id:4})}});
   washer(c,'rabbit',{open:.78+.08*wag(t,2.6),busy:1,stroke:9*wag(t,2.6),foam:1,eyes:'happy',tilt:.04*wag(t,1.3),o:{x:286}},t)},
  front(){},tap(x,y){return around(x,y,286,585,150,190)||around(x,y,900,460,340,210)?{sound:'brush'}:around(x,y,480,326,70)?{sound:'chirp',bird:0}:null}}}

// ---------- the book ----------
const BOOK=[roomPage('cover',{w:1200,cam:{x:160,y:98,z:1.1},still:0},cover),
 roomPage('p01',{cam:{x:0,y:-30,z:1},still:7.6,dark:true},page1),
 roomPage('p02',{cam:{x:-134,y:214,z:1.5},still:2.62},page2),
 roomPage('p03',{cam:{x:150,y:204,z:1.47},still:3.65},page3),
 roomPage('p04',{cam:{x:372,y:118,z:1.28},still:4.2},page4),
 roomPage('p05',{cam:{x:350,y:78,z:1.15},still:9.4},page5),
 roomPage('p06',{cam:{x:470,y:412,z:2.28},still:4.3},page6),
 roomPage('p07',{cam:{x:0,y:-30,z:1},still:3},page7),
 roomPage('p08',{w:1200,cam:{x:228,y:-11,z:.88},still:2.0},page8),
 roomPage('p09',{cam:{x:0,y:-30,z:1},still:5.62},page9),
 roomPage('p10',{cam:{x:40,y:-134,z:.9},still:3.9},page10)];
