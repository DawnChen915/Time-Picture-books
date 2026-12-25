// id: knock-knock-potty | title: 咚咚咚，好了吗？ | motion
/* Going to the toilet. One house, cut open: the bathroom on the left, the hall on the right, one wall with a door between them.
   Basin, toilet, paper, pictures and door stay where they are from the cover to the last page; only the camera moves.
   Little bear sits on the left, the queue on the right grows by one a page. Nobody changes size.
   Not in the words: the snail comes in at the right edge on page 3 and is still on its way on the last page. */

// ---------- the house ----------
const FL=780,GY=812,WX=770;                                          // the skirting, where feet stand, the wall between the two rooms
const PORC='#fffaf0',WOOD='#c4773f',TOP='#f0c04a',PANTS='#6d8fb8',WATER1='#9fd0e4';
const LOO=[440,816],LS=1.72,ROLL=[288,560],BUTTON=[528,522],SPOUT=[206,596];
const SIZE={bear:1.72,rabbit:1.5,squirrel:1.4,fox:1.5};
const PLACE={rabbit:893,squirrel:1122,fox:1388};                     // the queue
const looBack=c=>{cut(c,'M -60 -186 h 120 q 6 0 6 6 v 92 h -132 v -92 q 0 -6 6 -6 Z',PORC,{blur:8});cut(c,'M -68 -200 h 136 q 6 0 6 7 v 11 h -148 v -11 q 0 -7 6 -7 Z',PORC,{blur:5});
 cut(c,el(0,-120,60,50),'#f3e9d8',{blur:5});cut(c,el(0,-66,76,24),PORC,{blur:6});cut(c,el(0,-66,56,15),'#8fc8de',{blur:2,a:.15})};
const looFront=c=>cut(c,'M -76 -64 C -60 -44 60 -44 76 -64 C 74 -22 46 -20 40 0 L -40 0 C -46 -20 -74 -22 -76 -64 Z',PORC,{blur:8,oy:4});
const picture=(c,x,y,w,h,f)=>at(c,x,y,1,()=>{cut(c,`M ${-w/2} ${-h/2} h ${w} v ${h} h ${-w} Z`,'#b57a48',{blur:8});cut(c,`M ${-w/2+12} ${-h/2+12} h ${w-24} v ${h-24} h ${-w+24} Z`,'#fdf3e0',{blur:2});f()});
const heartP='M 0 34 C -56 -4 -40 -52 -6 -36 Q 0 -30 0 -24 Q 0 -30 6 -36 C 40 -52 56 -4 0 34 Z';
function rooms(g){const L=-700,Rr=2700,T=-500,B=1500;
 // bathroom
 within(g,`M ${L} ${T} H ${WX} V ${B} H ${L} Z`,()=>{g.fillStyle='#cfe4e6';g.fillRect(L,T,WX-L,B-T);cut(g,`M ${L} 400 H ${WX+20} V ${B} H ${L} Z`,'#8fbfc8',{blur:6,a:.16});
  for(let r=0;r<5;r++)for(let i=-9;i<10;i++){const x=i*86+(r%2)*43;cut(g,`M ${x+4} ${412+r*76} h 76 q 4 0 4 4 v 60 q 0 4 -4 4 h -76 q -4 0 -4 -4 v -60 q 0 -4 4 -4 Z`,mixc('#b3d9dd','#9fcbd3',luck(i+20,r)),{blur:2,ox:.8,oy:1.3,a:.15})}
  cut(g,`M ${L} 388 H ${WX+20} v 20 H ${L} Z`,PORC,{blur:5});cut(g,`M ${L} ${FL} H ${WX+20} V ${B} H ${L} Z`,'#e9d6b6',{blur:8,oy:-2,a:.22});
  // where nobody is standing: a round mirror, the basin, a towel
  cut(g,el(170,470,74),'#d9a867',{blur:8});cut(g,el(170,470,61),'#d5ecee',{blur:3,a:.2});within(g,el(170,470,61),()=>{g.fillStyle='rgba(255,255,255,.55)';g.fill(new Path2D('M 120 520 L 190 400 L 212 400 L 142 532 Z'))});
  shadowOn(g,170,FL+30,90,12,'#7a6a4a',.3);cut(g,'M 66 656 h 208 v 24 q -8 46 -66 50 v 84 h -76 v -84 q -58 -4 -66 -50 Z',PORC,{blur:10});cut(g,el(170,658,92,10),'#d8e6e3',{blur:2,oy:0,a:.2});
  limb(g,`M 150 656 V 596 Q 150 570 178 570 Q 206 570 206 588`,15,'#a9bac4',{blur:4});limb(g,'M 132 632 H 168',9,'#8fa3ae',{blur:3});
  // the mat, the toilet, the paper
  cut(g,el(LOO[0],LOO[1]+12,206,26),'#7fb0cf',{blur:6});cut(g,el(LOO[0],LOO[1]+11,176,18),'#a9cfe2',{blur:3,a:.14});at(g,...LOO,LS,()=>{looBack(g);looFront(g)});
  cut(g,el(BUTTON[0],BUTTON[1],15),'#7fb0cf',{blur:4});
  picture(g,440,180,160,140,()=>at(g,-8,40,.58,()=>duck(g,{x:0,y:0,s:.75})))});
 // hall
 within(g,`M ${WX} ${T} H ${Rr} V ${B} H ${WX} Z`,()=>{g.fillStyle='#f6dfb8';g.fillRect(WX,T,Rr-WX,B-T);for(let x=WX+20;x<Rr;x+=92)cut(g,`M ${x} ${T} h 40 V ${B} h -40 Z`,'#f9e8c9',{blur:2,a:.08});
  cut(g,`M ${WX-20} ${FL-52} H ${Rr} v 60 H ${WX-20} Z`,PORC,{blur:5});cut(g,`M ${WX-20} ${FL} H ${Rr} V ${B} H ${WX-20} Z`,'#c98f5c',{blur:8,oy:-2,a:.25});for(let i=0;i<9;i++)pen(g,`M ${WX} ${FL+34+i*42} H ${Rr}`,2,'rgba(110,65,35,.25)');
  picture(g,1300,180,160,140,()=>cut(g,heartP,'#e8736a',{blur:3}))});
 // the wall between them, and the far side of the doorway
 cut(g,`M ${WX-20} 290 h 40 V ${FL+6} h -40 Z`,'#e6d5b4',{blur:4,a:.2});cut(g,`M ${WX-20} ${T} h 40 V 300 h -40 Z`,'#fdf3e0',{blur:12,ox:4,a:.36});cut(g,`M ${WX-30} 284 h 60 v 20 h -60 Z`,WOOD,{blur:4})}
// The door: k 0 shut (we see its edge) .. 1 open, turned back into the bathroom.
function doorAt(c,k){const x0=WX+13,dx=26+172*Math.sin(k*1.45),x1=x0-dx,d=26*Math.cos(k*1.45),y0=304,yb=FL+6;
 if(k<.02){stamp(c,piece('dooredge',[WX-34,296,WX+36,FL+44],1,g=>{cut(g,`M ${WX-13} 304 h 26 V ${FL+34} h -26 Z`,WOOD,{blur:7,ox:3,a:.34});both(sd=>cut(g,el(WX+sd*21,566,9,13),'#f3c95c',{blur:3}))}));return}
 const quad=(a,b,t,u)=>{const p=new Path2D(),X=v=>lerp(x0,x1,v);p.moveTo(X(a),y0+t);p.lineTo(X(b),y0+t-d*.2*b);p.lineTo(X(b),yb-u+d*b);p.lineTo(X(a),yb-u+d*a);p.closePath();return p};
 c.save();c.translate(-5,6);c.fillStyle='rgba(60,40,20,.16)';c.fill(quad(0,1,0,0));c.restore();c.fillStyle=WOOD;c.fill(quad(0,1,0,0));c.fillStyle='#b56a35';c.fill(quad(.16,.84,40,300));c.fill(quad(.16,.84,300,46));
 stamp2(c,lerp(x0,x1,.92),566,'knob',g=>cut(g,el(0,0,10*Math.max(.5,k),12),'#f3c95c',{blur:3}))}
const stamp2=(c,x,y,key,f,k=1,rot=0)=>spin(c,x,y,rot,k,k,()=>stamp(c,piece(key,[-20,-20,20,20],1,f)));
const drop1=(c,x,y,k,rot=0,col=WATER1)=>k>.03&&spin(c,x,y,rot,k,k,()=>stamp(c,piece('drop1'+col,[-14,-22,14,14],1,g=>cut(g,'M 0 -20 C 12 -2 13 8 0 12 C -13 8 -12 -2 0 -20 Z',col,{blur:4,a:.24}))));
// The roll: turn makes it spin, len is how much paper hangs down.
function paperRoll(c,len=54,turn=0){const[x,y]=ROLL;spin(c,x,y,0,1,1,()=>{const k=len/54;spin(c,0,-10,0,1,k,()=>stamp(c,piece('sheetp',[-24,0,24,60],1,g=>cut(g,'M -20 0 H 20 V 52 L 13 46 L 7 52 L 0 46 L -7 52 L -13 46 L -20 52 Z','#fffdf6',{blur:4}))));
 stamp(c,piece('rollp',[-30,-40,30,20],1,g=>{cut(g,'M -30 -30 h 60 v 8 h -60 Z','#9fb6c2',{blur:3});cut(g,el(0,-12,25,23),'#fffdf6',{blur:4})}));spin(c,0,-12,turn,1,1,()=>stamp(c,piece('rollhole',[-14,-14,14,14],1,g=>{cut(g,el(0,0,8.5),'#c9a57a',{blur:1});pen(g,'M 12 0 A 12 12 0 0 1 -4 11',1.6,'rgba(120,90,60,.35)')})))})}
const ballAt=(c,x,y,rot=0)=>{shadowOn(c,x,GY+4,34,7,'#6b3f22',.24);spin(c,x,y,rot,1,1,()=>stamp(c,piece('ball',[-34,-34,34,34],1,g=>{const b=el(0,0,29);cut(g,b,'#e9664a',{blur:5});within(g,b,()=>{cut(g,'M -40 -9 H 40 V 9 H -40 Z','#fdf3e0',{blur:2,a:.14})})})))};

/* A page of the house: back = the rooms seen by cam; play(c,t,T) draws who is there. */
function housePage(name,{w=1600,cam,still},make){const tag=JSON.stringify([w,cam]);
 return{name,w,seed:919,fin:{grain:.28,mottle:.06,vig:.2},still,back:['house'+tag,g=>{g.save();g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y);rooms(g);g.restore()}],
  make:()=>{const p=make();return{draw(c,t,T){c.save();camera(c,cam);p.play(c,t,T);c.restore();Z=1},tap:(x,y,t)=>p.tap(x/cam.z+cam.x,y/cam.z+cam.y,t)}}}}
const WIDE={x:0,y:42,z:1},near=(x,y,X,Y,r,q=r)=>Math.hypot((x-X)/r,(y-Y)/q)<1;

// ---------- who is there ----------
const local=(o,[X,Y])=>[(X-o.x)/o.s,(Y-o.y)/o.s+(o.pose==='stand'?24:0)];                    // a point of the picture in the animal's own units
// Somebody standing. The bear wears a jumper, and trousers that can slide down: down 0 on .. 1 round the ankles.
const ankles=c=>stamp(c,piece('ankles',[-76,-36,76,2],SIZE.bear,g=>cut(g,'M -62 -30 C -30 -20 30 -20 62 -30 C 72 -16 66 -4 56 -4 L -56 -4 C -66 -4 -72 -16 -62 -30 Z',PANTS,{blur:5})));
function standing(c,o,T,down=0){const s=SIZE[o.kind],b=o.kind==='bear',q={pose:'stand',breath:.5+.5*wag(T,.3,s),blink:blinkAt(T,s*7),...o,s};if(b){q.top=TOP;q.tail=null;q.pants=down>.02?null:PANTS}
 shadowOn(c,o.x,GY+3,88*s*(1-.3*(o.air||0)),13,'#6b3f22',.3*(1-.5*(o.air||0)));puppet(c,q);
 if(b&&down>.02)spin(c,q.x,q.y,q.rot||0,s,s*(1-(q.squash||0)),()=>spin(c,0,lerp(-40,1,down),0,lerp(1.06,.92,down),lerp(1.3,1,down),()=>ankles(c)));return q}
// Somebody on the toilet: only the front of the body, then the front of the bowl, then the legs over it. swing: [left, right] legs.
const SEAT_Y=LOO[1]-52*LS+3;
function seated(c,o,T){const kind=o.kind||'bear',s=SIZE[kind],b=kind==='bear',k=KIND[kind],[x]=LOO,[l,r]=o.swing||[0,0];
 const q={kind,pose:'bust',x,y:SEAT_Y,L:[-46,-40],R:[46,-40],tail:null,breath:.5+.5*wag(T,.3),blink:blinkAt(T,2),...o,s};if(b)q.top=TOP;puppet(c,q);
 spin(c,...LOO,0,LS,LS,()=>stamp(c,piece('loofront',[-80,-68,80,4],LS,looFront)));
 const Y=SEAT_Y+52*s-3;both(sd=>spin(c,x+sd*34*s,Y-62*s,sd<0?l:r,s,s,()=>{c.translate(-sd*34,62);stamp(c,piece('sitleg'+kind+sd,sd<0?[-74,-82,-14,8]:[14,-82,74,8],s,g=>limb(g,`M ${sd*34} -66 Q ${sd*52} -46 ${sd*42} -18`,27,k.fur)))}));
 if(b)spin(c,x,Y,0,s,s,()=>ankles(c));
 both(sd=>spin(c,x+sd*34*s,Y-62*s,sd<0?l:r,s,s,()=>{c.translate(-sd*34,62);stamp(c,piece('sitfoot'+kind+sd,sd<0?[-72,-20,-14,8]:[14,-20,72,8],s,g=>{cut(g,el(sd*43,-6,24,12),k.foot||k.fur);cut(g,el(sd*44,-5,10,6),k.belly,{blur:2,a:.15})}))}));return q}
// Somebody who really has to go: knees together, paws in front, from one foot to the other.
function waiting(c,kind,x,T,o={},hard=1){const i={rabbit:0,squirrel:1,fox:2,bear:3}[kind],w=wag(T,1.15+.12*i,i*.3)*hard;
 return standing(c,{kind,x:x+3*w,y:GY,rot:.022*w,step:[Math.max(0,w)*.5,Math.max(0,-w)*.5],mouth:'wobble',look:[-.7,0],L:[-11,-32],R:[11,-32],tail:kind==='bear'?null:.08*w,...o},T)}
const come=(t,list)=>{const l=leaps(t,list.map(([a,b,p,q,h=46])=>[a,b,[p,GY],[q,GY],h]));return{x:l.x,y:l.y,rot:l.rot*.5,squash:l.squash*.5,air:l.air}};
const hopIn=(t0,xs,d=.34,h=46)=>xs.slice(1).map((x,i)=>[t0+i*(d+.04),t0+i*(d+.04)+d,xs[i],x,h]);
const snailAt=(c,x,T,home=0)=>creeper(c,{x:x-26*(1-Math.exp(-T*.02))-2*wag(T,.55),y:FL+106,s:.85,flip:true,crawl:T,blink:blinkAt(T,9),home});

// ---------- 咚咚咚！好了吗？还没呢。 ----------
/* One round: three knocks, the question, the answer. u: seconds since it began. */
const HITS=[0,.34,.68];
function round(t,starts,slow=false){let s=-99;for(const v of starts)if(v<=t&&v>s)s=v;const u=t-s,hit=Math.max(...HITS.map(h=>bump(u,h,.24))),mark=Math.max(...HITS.map(h=>u>h+.08?1-seg(u,h+.14,h+.42):0)),
  ask=io(seg(u,1.1,1.25))*(1-io(seg(u,1.85,2.05)))*(.55+.45*Math.abs(wag(u,1.9))),A=2.4,E=slow?5:3.5,ans=u>A&&u<E,beat=slow?(E-A)/3:(E-A)/3;
 return{u,hit,mark,asking:u>1.05&&u<2.3,ask,ans,end:E,say:ans?Math.max(0,Math.sin(Math.PI*(((u-A)%beat)/beat)))**.7*.75:0,shake:ans?.085*wag(u-A,slow?.62:1.1)*bump(u,A-.1,E-A+.4):0,listen:u<E}}
const KNOCK=[WX+17,618];
function marks(c,k){if(k>.03)spin(c,WX-14,KNOCK[1],0,-k,k,()=>stamp(c,piece('knock',[8,-44,62,44],1,g=>{for(const a of[-.62,0,.62])limb(g,`M ${Math.cos(a)*24} ${Math.sin(a)*24} L ${Math.cos(a)*48} ${Math.sin(a)*48}`,8,'#e9664a',{blur:3})})))}
const askMark=(c,x,y,k,rot=0)=>k>.03&&spin(c,x,y,rot,k*.62,k*.62,()=>stamp(c,piece('ask',[-34,-66,34,34],1.4,g=>{limb(g,'M -20 -34 C -20 -62 24 -62 22 -32 C 21 -14 0 -14 0 4',12,'#e9664a',{blur:4});cut(g,el(0,24,7.6),'#e9664a',{blur:4})})));
// The one at the door: a paw that really reaches it.
function knocker(c,kind,x,T,r,o={}){const w=waiting(c,kind,x,T,{...pawOn(kind,x,r),mouth:r.ask>.05?undefined:'wobble',say:r.ask,...o},r.u<2.3?.35:1);marks(c,r.mark);if(r.asking)askMark(c,x+(kind==='rabbit'?92:20),GY-(kind==='rabbit'?196:268)*SIZE[kind],pop(seg(r.u,1.05,1.35))*(1-seg(r.u,2.1,2.3)),.08*wag(T,.8));return w}
const pawOn=(kind,x,r)=>{const o={x,y:GY,s:SIZE[kind],pose:'stand'},on=local(o,KNOCK),off=[on[0]-9,on[1]-12],h=r.u<1.05?[on[0]+(r.hit>0?0:1)*9+(1-r.hit)*10,on[1]-8*(1-r.hit)]:mix2([on[0]+14,on[1]],kind==='bear'?[-34,-44]:[-11,-32],io(seg(r.u,2.3,2.7)));return{L:h}};
const reply=(c,T,r,o={})=>{const q=seated(c,{look:r.listen&&r.u>.1?[.85,-.05]:[.2,.1],tilt:r.shake,say:r.say,mouth:r.ans?undefined:'smile',ears:r.u<1?[0,.12*Math.max(r.hit,r.mark)]:[0,0],R:r.ans?[74,-96+6*wag(T,1.4)]:[46,-40],...o},T);if(r.ans)voiceAt(c,LOO[0]+96,SEAT_Y-118*q.s,-.1,'#a8682e',r.u-2.4,{s:.7,len:r.end-2.6});return q};
const ROUNDS=(t0,P=6.4)=>[t0,t0+P,t0+2*P];
// Tapping: the queue knocks again, the one inside answers.
const askAgain=(starts,t,busy)=>{for(const s of starts)if(t-s>0&&t-s<busy)return null;starts.push(t);return{sound:'knock',low:true}};

// 1 · a rumbling tummy
function page1(){let again=-99;const R1=1.7,R2=2.75,CRY=3.6,RUN=5;const run=hopIn(RUN,[1180,1040,905],.38);
 return{play(c,t,T){const open=io(seg(t,RUN+.75,RUN+1.25)),gr=Math.max(bump(t,R1,.85),bump(t,R2,.75),bump(t,again,.85)),there=t>RUN+.8,ache=t>R1;
   doorAt(c,open);paperRoll(c);
   // the ball: bounced, then forgotten
   const free=t<R1,b=t*1.45%1,by=GY-30-150*(free?4*b*(1-b):0),roll=io(seg(t,R1+.1,R1+1.9)),at0=GY-30-150*4*(R1*1.45%1)*(1-R1*1.45%1),fall=seg(t,R1,R1+.35);
   ballAt(c,free?1312:lerp(1312,1640,roll),free?by:Math.max(0,1-fall**2)*(at0-(GY-30))+GY-30,free?t*.6:roll*7+1);
   const m=run.length&&t>RUN-.28?come(t,run):{x:1180,y:GY},cry=io(seg(t,CRY,CRY+.2))*(1-io(seg(t,CRY+1.1,CRY+1.35))),w=ache?wag(T,1.3)*(there?1:.25):0;
   const o=standing(c,{kind:'bear',...m,x:m.x+3*w,eyes:ache&&!cry?(gr>.3?'wide':'open'):'open',mouth:cry>.05?undefined:ache?'wobble':'smile',say:cry*(.55+.4*Math.abs(wag(t,2.2))),
    look:!ache?[.5,-.4+1.1*(by>GY-90?1:0)*.5]:there||t>CRY+.9?[-.85,0]:t<R1+.6?[0,.6]:[.1,.1],tilt:there?-.05:.05*gr*wag(t,5),
    L:!ache?[-40,-46]:cry>.05?mix2([-15,-50],[-74,-128],cry):[-15,-50],R:!ache?[62,-60-26*(b>.8||b<.2?1:.2)]:[17,-46],rot:(m.rot||0)+.02*w,step:there?[Math.max(0,w)*.5,Math.max(0,-w)*.5]:[0,0]},T);
   // 咕噜噜
   if(gr>.05)both(sd=>spin(c,o.x+sd*(112+5*wag(t,6)),GY-132,0,sd*gr,1,()=>stamp(c,piece('growl',[-14,-44,34,44],1.3,g=>{pen(g,'M 0 -34 q 18 12 0 24 q -18 12 0 24 q 18 12 0 24',7,'#e9664a');pen(g,'M 20 -22 q 12 9 0 18 q -12 9 0 18',5,'#e9664a')}))));if(cry>.3)voiceAt(c,o.x-96,GY-262,Math.PI+.2,'#a8682e',t-CRY,{s:.8,len:1})},
  tap(x,y,t){const bx=t<RUN?1180:905;if(near(x,y,bx,GY-190,130,220)){if(t>R1)again=t;return{sound:'rumble'}}if(near(x,y,LOO[0],690,130,150))return{sound:'click'};return null}}}

// 2 · trousers down, sit down
function strain(t,P=3.9){const u=t%P,k=t<0?0:io(seg(u,.25,.6))*(1-io(seg(u,2.1,2.4)));return{k,puff:u>2.4&&u<3.2&&t>0?bump(u,2.4,.8):0}}
function page2(){let extra=-99;const run=hopIn(.1,[700,570,440],.36),DOWN=1.35,UP=2.35,SIT=2.85;
 return{play(c,t,T){doorAt(c,1-io(seg(t,.55,1)));paperRoll(c);
   if(t<SIT){const down=io(seg(t,DOWN,DOWN+.6)),j=t>UP-.28?leap(t,UP,SIT,[440,GY],[440,SEAT_Y+24*SIZE.bear],56):come(t,run),wig=bump(t,DOWN-.05,.7)*wag(t,3.4);
    standing(c,{kind:'bear',x:j.x,y:j.y,squash:j.squash,air:j.air,rot:(t<UP-.28?(j.rot||0):0)+.035*wig,eyes:'open',mouth:'smile',look:t<1.2?[-.6,0]:t<UP-.2?[0,.7]:[0,-.2],L:t>DOWN-.2&&t<DOWN+.65?[-52,lerp(-34,-14,down)]:[-44,-46],R:t>DOWN-.2&&t<DOWN+.65?[52,lerp(-34,-14,down)]:[44,-46]},T,down);return}
   const s=strain(Math.min(t,SIT+.9+3.9*3-.01)-SIT-.9),x=bump(t,extra,1.6),k=Math.max(s.k,Math.min(1,x*1.6)),q=seated(c,{squash:.2*Math.exp(-6*(t-SIT))*Math.cos(11*(t-SIT))+.045*k,eyes:k>.4?'tight':'open',mouth:k>.4?'wobble':s.puff>.1?'o':'smile',look:[.3,-.2],tilt:k*.014*wag(t,7),swing:[.05*wag(T,.5),-.05*wag(T,.5,.2)]},T);
   if(k>.4)voiceAt(c,LOO[0]+112,SEAT_Y-116*q.s,-.1,'#a8682e',seg(k,0,1)*.5+.2,{s:.75,len:3})},
  tap(x,y,t){if(near(x,y,440,620,180,230)&&t>SIT){extra=t;return{sound:'mm',low:true,long:true}}return near(x,y,...ROLL,60)?{sound:'pop'}:null}}}

// 3, 4, 5 · the queue: one more on every page
const bookP=c=>{cut(c,'M -46 -62 L 0 -54 L 46 -62 L 46 -8 L 0 0 L -46 -8 Z','#e2783a',{blur:5});cut(c,'M -40 -58 L 0 -50 L 40 -58 L 40 -13 L 0 -5 L -40 -13 Z','#fdf3e0',{blur:2});pen(c,'M 0 -50 V -5',2,'rgba(90,60,40,.4)');cut(c,el(-20,-34,9),'#f3a04a',{blur:1});cut(c,'M 10 -18 L 20 -42 L 32 -18 Z','#86b97c',{blur:1})};
function queue(newest){return()=>{const RUNS={rabbit:hopIn(.15,[1690,1530,1370,1210,1050,PLACE.rabbit],.32),squirrel:hopIn(.15,[1690,1500,1310,PLACE.squirrel],.34),fox:hopIn(.15,[1700,1540,PLACE.fox],.36)},IN=RUNS[newest][RUNS[newest].length-1][1],starts=ROUNDS(IN+.45,newest==='fox'?8:6.6),who=['rabbit','squirrel','fox'].slice(0,['rabbit','squirrel','fox'].indexOf(newest)+1),slow=newest==='fox';let wave={};
 return{play(c,t,T){const r=round(t,starts,slow);doorAt(c,0);paperRoll(c);
   if(newest==='squirrel'){const read=!r.listen||r.u<.1,flip=((t-1)%4.2)/.7;reply(c,T,r,{look:r.ans||r.asking?[.85,-.1]:[.35*wag(t,.22),.75],L:[-44,-56],R:r.ans?[74,-96+6*wag(T,1.4)]:[44,-56],hold:c=>{stamp(c,piece('potbook',[-52,-68,52,6],SIZE.bear,bookP));if(read&&t>1&&flip<1){const a=Math.cos(Math.PI*flip);spin(c,0,-52,0,a,1,()=>{c.fillStyle='#fffaf0';c.beginPath();c.moveTo(0,2);c.lineTo(40,-6);c.lineTo(40,39);c.lineTo(0,47);c.closePath();c.fill();c.strokeStyle='rgba(90,60,40,.25)';c.lineWidth=1.4;c.stroke()})}}})}
   else reply(c,T,r,slow?{eyes:r.ans||r.u<2?'open':'shut',mouth:r.ans?undefined:'smile'}:{});
   for(const k of[...who].reverse()){const here=k!==newest||t>IN+.05,m=here?null:come(t,RUNS[k]),x=PLACE[k];
    if(!here)standing(c,{kind:k,...m,mouth:'wobble',look:[-.8,0],L:[-14,-36],R:[14,-36]},T);
    else if(k==='rabbit')knocker(c,k,x,T,r,{squash:newest==='rabbit'&&t<IN+.9?come(t,RUNS.rabbit).squash:0,eyes:slow&&!r.asking&&r.u>1?'tight':'open'});
    else{const a=r.asking?r.ask:0,q=waiting(c,k,x,T,{squash:k===newest&&t<IN+.9?come(t,RUNS[k]).squash:0,say:a,mouth:a>.05?undefined:'wobble',eyes:slow&&k==='squirrel'&&!r.asking?'tight':'open',look:[-.75,k==='fox'?-.25:0]});if(r.asking)askMark(c,x+14,GY-(k==='fox'?250:262)*SIZE[k],pop(seg(r.u,1.12,1.42))*(1-seg(r.u,2.1,2.3)),-.08*wag(T,.8))}}
   snailAt(c,{rabbit:1560,squirrel:1520,fox:1478}[newest],T)},
  tap(x,y,t){if(t<IN+.4)return null;if(x<WX&&near(x,y,440,620,170,230))return round(t,starts,slow).listen?null:(starts.push(t-2.3),{sound:'mm',low:true});return x>WX&&y>380?askAgain(starts,t,slow?5:3.5):null}}}}
const page3=queue('rabbit'),page4=queue('squirrel'),page5=queue('fox');

// 6 · no hurry: 嗯———— and everybody listening at the door
const EARS={rabbit:[892,-.1],squirrel:[1052,-.13],fox:[1224,-.14]};
function page6(){let extra=-99;const P=5;
 return{play(c,t,T){const u=(t-.5)%P,on=t>.5&&t<.5+P*4,x=bump(t,extra,2),k=Math.max(on?io(seg(u,.1,.5))*(1-io(seg(u,3,3.3))):0,Math.min(1,x*1.5)),puff=on&&u>3.3?bump(u,3.3,1):0;
   doorAt(c,0);paperRoll(c);
   const q=seated(c,{eyes:k>.4?'tight':puff>.1?'shut':'open',mouth:k>.4?'wobble':puff>.1?'o':'smile',look:[0,-.1],tilt:k*.016*wag(t,7.5),squash:.05*k-.03*puff,L:mix2([-46,-40],[-50,-52],k),R:mix2([46,-40],[50,-52],k),swing:[.07*k*wag(t,3),-.07*k*wag(t,3,.3)]},T);
   if(k>.4)voiceAt(c,LOO[0]+112,SEAT_Y-116*q.s,-.1,'#a8682e',on?Math.min(u*.5,1):.5,{s:.8,len:3});
   // two drops of sweat, one after the other
   for(const[sd,d]of[[-1,.9],[1,1.7]]){const v=(u-d)/1.3;if(on&&v>0&&v<1)drop1(c,LOO[0]+sd*(118+16*v),452+96*v*v,1.05*pop(Math.min(1,v*4))*(1-seg(v,.8,1)),-sd*.3)}
   for(const n of['squirrel','fox','rabbit']){const[X,rot]=EARS[n],i={rabbit:0,squirrel:1,fox:2}[n];standing(c,{kind:n,x:X,y:GY,rot:rot+.008*wag(T,.35,i*.3),tilt:-.14,eyes:puff>.2?'open':'wide',look:[-.75,k>.4?-.2:0],mouth:k>.4?'o':n==='fox'?'smile':undefined,front:true,L:[-62,-122],R:[16,-40],step:[0,0],ears:n==='rabbit'?[-.05-.1*k,.05]:[0,0],tail:.05*wag(T,.4,i*.3)},T)}},
  tap(x,y,t){if(near(x,y,440,620,170,240)){extra=t;return{sound:'mm',low:true,long:true}}return x>WX?{sound:'mm'}:null}}}

// 7 · plop (4:3, the whole page; the word goes over the bottom third)
const PLOP=1.35;
function splash(c,t,t0,n=34){for(let i=0;i<n;i++){const sd=i%2?1:-1,u=t-t0-.05*luck(i,3);if(u<=0)continue;const vx=sd*(130+330*luck(i,1)),vy=-(420+430*luck(i,2)),G=1250,x0=LOO[0]+sd*(80+30*luck(i,4)),y0=700,y=y0+vy*u+G*u*u/2;if(y>GY+10*luck(i,5)||x0+vx*u>WX-30)continue;drop1(c,x0+vx*u,y,(.6+.75*luck(i,6))*Math.min(1,u*10),Math.atan2(vx,-(vy+G*u))+Math.PI,[WATER1,'#bfe2ee','#7fb0cf'][i%3])}}
function page7(){let more=[PLOP];
 return{play(c,t,T){const last=Math.max(...more.filter(v=>v<=t),-99),k=io(seg(t,.05,.4))*(1-seg(t,PLOP-.02,PLOP+.06)),v=t-last,joy=io(seg(t,PLOP+.45,PLOP+.8)),oh=t>=PLOP&&t<PLOP+.5,hop=joy*Math.abs(wag(t-PLOP-.6,1.05));
   doorAt(c,0);paperRoll(c);
   // rays of paper behind the happy bear
   const ray=pop(seg(t,PLOP+.45,PLOP+.95));if(ray>.02)for(let i=0;i<15;i++){const a=Math.PI*(1.06+.88*i/14)+Math.PI*0,rr=lerp(150,248+(i%2)*16,ray)+4*wag(T,.6,i*.13);spin(c,LOO[0]+Math.cos(a)*rr,560+Math.sin(a)*rr,a,ray,ray,()=>stamp(c,piece('ray'+i%2,[-30,-12,30,12],1,g=>cut(g,'M -24 0 L 22 -8 L 22 8 Z',i%2?'#f6c752':'#fbe39a',{blur:4}))))}
   seated(c,{eyes:k>.4?'tight':oh?'wide':t<PLOP?'open':'happy',mouth:k>.4?'wobble':oh?'o':t<PLOP?'smile':undefined,say:joy*(.75+.25*wag(t,1.05)),look:[0,.3],tilt:k*.016*wag(t,8)+joy*.05*wag(t,.52),squash:.07*k-.1*bump(t,last,.35),L:mix2([-46,-40],[-84,-148+8*wag(t,1.05)],joy),R:mix2([46,-40],[84,-148+8*wag(t,1.05,.2)],joy),swing:[.16*joy*wag(t,1.05),-.16*joy*wag(t,1.05,.4)]},T);
   for(const s of more)splash(c,t,s);
   for(const n of['squirrel','rabbit']){const i=n==='rabbit'?0:1,sh=bump(t,PLOP+.06+i*.07,.5),j=joy*Math.abs(wag(t-PLOP-.6,1.05,.12+i*.16));standing(c,{kind:n,x:lerp(n==='rabbit'?880:1060,n==='rabbit'?925:1130,io(seg(t,PLOP,PLOP+.4))),y:GY-34*sh-26*j,air:Math.max(sh,j)*.7,eyes:joy>.5?'happy':'wide',mouth:joy>.5?undefined:'o',say:joy*.8,look:[-.7,0],tilt:joy*.05*wag(t,1.05,i*.3),front:t<PLOP,L:t<PLOP?[-62,-122]:mix2([-40,-50],[-80,-142],joy),R:mix2([20,-42],[80,-142],joy),tail:.1*wag(t,1.05,i*.3)},T)}},
  tap(x,y,t){if(t<PLOP+1)return null;if(x<WX&&y>380){more.push(t+.02);if(more.length>4)more.splice(0,1);return{sound:'plop'}}return x>WX&&y>380?{sound:'clap'}:null}}}

// 8 · wipe, trousers up, flush, bye-bye
const poopP=c=>{cut(c,'M -34 10 C -44 -8 -28 -16 -22 -16 C -28 -32 -8 -36 -2 -36 C -6 -46 6 -52 10 -58 C 16 -46 14 -40 10 -36 C 26 -34 28 -20 22 -16 C 36 -14 42 2 34 10 Z','#9a6a42',{blur:4});eyePair(c,'happy',9,-13,3.4);pen(c,'M -5 -4 Q 0 1 5 -4',2.2)};
function page8(){const TEAR=1.15,WIPE=1.3,OFF=2.5,LAND=3,UPP=3.25,REACH=3.95,PRESS=4.35;let press=PRESS;const BX=648;
 return{play(c,t,T){doorAt(c,0);const f=t-press,first=press===PRESS,pull=io(seg(t,.35,1.05)),len=t<TEAR?lerp(54,118,pull):54,[bx,by]=[LOO[0],LOO[1]-66*LS];
   paperRoll(c,len,-pull*5);
   // the bowl: what was made, and the water that takes it away
   if(t>OFF+.12){within(c,el(bx,by,56*LS-3,15*LS-2),()=>{const go=f>0?Math.min(1,f/.25)*(1-seg(f,3,3.6)):0;if(go>0){c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=5;c.lineCap='round';for(const[r,a]of[[84,.3],[58,2.4],[84,3.6],[34,1]]){c.globalAlpha=go;c.beginPath();c.ellipse(bx,by,r,r*.27,0,a+f*7,a+f*7+1.7);c.stroke()}c.globalAlpha=1}});
    if(first){const g=f>0?f:0,k=1-io(seg(g,1.7,2.9)),r=58*seg(g,.2,.8)*k,a=g*4.2;if(k>.03){c.save();c.beginPath();c.rect(bx-150,by-160,300,160+17);c.clip();spin(c,bx+Math.cos(a+2.4)*(r+34*k),by+4+Math.sin(a+2.4)*r*.26,0,.62*k,.62*k,()=>stamp(c,piece('wad',[-26,-26,26,22],1,g=>{cut(g,'M -20 12 C -28 0 -16 -20 -2 -16 C 12 -24 26 -8 20 6 C 16 18 -12 20 -20 12 Z','#fffdf6',{blur:4});pen(g,'M -10 -4 L 0 4 L 10 -4',1.6,'rgba(120,110,90,.35)')})));spin(c,bx+Math.cos(a)*r,by+8+Math.sin(a)*r*.24+26*(1-k),.12*wag(g,2)*(g>0?1:0),.98*k,.98*k,()=>stamp(c,piece('poop',[-46,-62,46,16],1.2,poopP)));c.restore()}}
    spin(c,...LOO,0,LS,LS,()=>stamp(c,piece('loofront',[-80,-68,80,4],LS,looFront)))}
   if(t<OFF){const me={x:LOO[0],y:SEAT_Y,s:SIZE.bear,pose:'bust'},grab=local(me,[ROLL[0]+16,ROLL[1]+len-24]),rest=[-46,-40],h=t<TEAR?mix2(rest,grab,io(seg(t,0,.35))):mix2(grab,[-58,-30],io(seg(t,TEAR,WIPE+.2))),wipe=t>WIPE+.25;
    seated(c,{eyes:wipe?'happy':'open',mouth:'smile',look:wipe?[0,0]:[-.9,0],L:wipe?null:h,R:wipe?[50,-52]:[46,-40],rot:wipe?.03+.03*wag(t,2.4):0,tilt:wipe?-.03*wag(t,2.4):-.04,hold:c=>{if(t>TEAR&&!wipe)spin(c,h[0],h[1],.2,.5,.5,()=>stamp(c,piece('sheetp',[-24,0,24,60],1,g=>cut(g,'M -20 0 H 20 V 52 L 13 46 L 7 52 L 0 46 L -7 52 L -13 46 L -20 52 Z','#fffdf6',{blur:4}))))}},T)}
   else{const j=leap(t,OFF+.02,LAND,[LOO[0],SEAT_Y+24*SIZE.bear],[BX,GY],40),up=io(seg(t,UPP,UPP+.5)),w=bump(t,UPP-.05,.65)*wag(t,3.2),me={x:BX,y:GY,s:SIZE.bear,pose:'stand'},btn=local(me,[BUTTON[0]+6,BUTTON[1]+4]),re=Math.max(io(seg(t,REACH,PRESS))*(1-io(seg(t,PRESS+.9,PRESS+1.3))),bump(t,press-.25,.9)),bye=io(seg(t,PRESS+.35,PRESS+.7))*(1-io(seg(t,PRESS+5.5,PRESS+6)));
    const hands=t>UPP-.2&&t<UPP+.55?lerp(-14,-34,up):null;
    standing(c,{kind:'bear',x:j.x,y:j.y,squash:j.squash,air:j.air,rot:.035*w,eyes:t>PRESS+.2?'happy':'open',mouth:'smile',say:bye*(.35+.3*Math.abs(wag(t,1.1)))*(f<3.4?1:0),look:t<UPP+.6?[-.2,.7]:[-.85,re>.3?-.3:.45],tilt:-.05*seg(t,REACH,PRESS)+.03*wag(t,.9)*bye,L:hands!==null?[-52,hands]:mix2([-40,-46],btn,re),R:hands!==null?[52,hands]:mix2([40,-46],[78,-138+12*wag(t,1.7)],bye)},T,1-up);
    if(f>.1&&f<1)for(let i=0;i<6;i++){const u=f-.1-i*.05;if(u>0&&u<.7)drop1(c,bx+(i%2?1:-1)*(50+i*14+70*u),by-6-230*u+430*u*u,.55*(1-seg(u,.5,.7)),(i%2?1:-1)*.5)}}
   waiting(c,'rabbit',PLACE.rabbit+20,T,{look:[-.8,0],ears:[f>0&&f<3?-.12:0,0],eyes:f>0&&f<3?'wide':'open',mouth:f>0&&f<3?'o':'wobble'},f>0&&f<3?.2:1);},
  tap(x,y,t){if(t>PRESS+3.6&&x<WX&&y>430){press=t+.2;return{sound:'flush'}}if(t>PRESS-.1&&t<PRESS+2)return{sound:'flush'};return t<TEAR&&near(x,y,...ROLL,80)?{sound:'pop'}:null}}}

// 9 · hands washed; the door opens
const foam=(c,x,y,k)=>k>.03&&spin(c,x,y,0,k,k,()=>stamp(c,piece('foam',[-46,-32,46,28],1.2,g=>{for(const[a,b,r]of[[-22,2,17],[2,7,19],[24,2,15],[-10,-12,14],[13,-12,13],[34,10,8],[-35,10,9]])cut(g,el(a,b,r),'#fffefa',{blur:3,a:.2})})));
const soap=(c,x,y,r)=>r>.6&&spin(c,x,y,0,r/16,r/16,()=>stamp(c,piece('soap',[-18,-18,18,18],1,g=>{cut(g,el(0,0,16),'#eef9fc',{blur:4,a:.22});g.fillStyle='rgba(160,205,225,.5)';g.fill(el(3,3,8));g.fillStyle='#fff';g.fill(el(-5,-6,4.2))})));
function page9(){let more=-99;const RINSE=3.1,SHAKE=3.8,GO=4.35,run=hopIn(GO,[300,460,620,792],.36),OUT=run[2][1];
 return{play(c,t,T){const open=io(seg(t,GO+.2,GO+.75)),wash=t<SHAKE,lather=seg(t,.5,1.8)*(1-seg(t,RINSE,RINSE+.55)),water=(t<.7?1-seg(t,.55,.7):0)+(t>RINSE-.15&&t<SHAKE-.05?1:0),joy=io(seg(t,OUT+.1,OUT+.35)),step=io(seg(t,GO+.55,GO+.95));
   doorAt(c,open);paperRoll(c);
   if(water>.05){const w=9+1.5*wag(t,6);c.fillStyle='rgba(159,208,228,.9)';c.beginPath();c.moveTo(SPOUT[0]-w/2,SPOUT[1]);c.lineTo(SPOUT[0]+w/2,SPOUT[1]);c.lineTo(SPOUT[0]+w*.7,658);c.lineTo(SPOUT[0]-w*.7,658);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.6)';c.fillRect(SPOUT[0]-1.5,SPOUT[1]+4,3,58)}
   for(const n of['fox','squirrel','rabbit']){const i={rabbit:0,squirrel:1,fox:2}[n],X=PLACE[n]+[146,84,44][i]*step,j=joy*Math.abs(wag(t-OUT,1.05,i*.17)),o={look:[-.75,0]};
    if(joy>.1||step>.02)standing(c,{kind:n,x:X,y:GY-20*bump(t,GO+.55,.4)-26*j*(t<OUT+6?1:.35),air:j*.6,eyes:joy>.5?'happy':'wide',mouth:joy>.5?undefined:'o',say:.75*joy,look:[-.7,0],L:mix2([-16,-38],[-76,-138],joy),R:mix2([16,-38],[76,-138],joy),tail:.1*wag(t,1.05,i*.3)},T);
    else waiting(c,n,X,T,{...o,eyes:n==='squirrel'?'tight':'open'})}
   const me={x:300,y:GY,s:SIZE.bear,pose:'stand'};
   if(t<GO-.28){const rub=t>.5&&t<RINSE?wag(t,2.3):0,sh=t>SHAKE?wag(t,7)*(1-seg(t,SHAKE+.3,GO-.3)):0,A=[202+11*rub+9*sh,640-5*rub],B=[230-11*rub+9*sh,645+5*rub];
    standing(c,{...me,kind:'bear',eyes:t>.8?'happy':'open',mouth:'smile',look:[-.7,.5],tilt:-.07+.02*rub,L:local(me,A),R:local(me,B),grip:null,hold:c=>{const m=local(me,[216,636]);foam(c,m[0]+2*rub,m[1],.52*lather)}},T);
    if(t>SHAKE)for(let i=0;i<7;i++){const u=t-SHAKE-i*.04;if(u>0&&u<.5)drop1(c,218+(luck(i,1)-.5)*260*u*2,632-120*u+500*u*u,.5*(1-u*2)+.1,(luck(i,1)-.5)*3)}}
   else{const m=come(t,run);standing(c,{kind:'bear',...m,y:m.y-22*joy*Math.abs(wag(t-OUT,1.05))*(t<OUT+6?1:.3),eyes:joy>.3?'happy':'open',mouth:'smile',say:joy*(.7+.3*wag(t,1.05)),look:[.7,0],tilt:joy*.04*wag(t,.52),L:mix2([-50,-60],[-82,-146],joy),R:mix2([50,-60],[82,-146],joy)},T)}
   if(joy>.3)voiceAt(c,792,GY-430,-Math.PI/2,'#a8682e',t-OUT-.1,{s:.9,len:1.3});
   // bubbles drift up from the basin
   for(let i=0;i<11;i++){const t0=.9+i*.24,P=4.2+luck(i,2)*1.6,u=t-t0,b=Math.floor(u/P);if(u<0||b>0&&t0+b*P>RINSE+1&&t-more>P)continue;const v=(u%P)/P;soap(c,132+(luck(i+b*11,3)-.5)*120+70*v*(luck(i,4)-.6)+12*wag(t,.35,i*.2),620-360*v,(7+13*luck(i,5))*Math.min(1,v*9)*(v>.96?(1-v)*25:1))}
   snailAt(c,1408,T)},
  tap(x,y,t){if(near(x,y,170,600,150,180)){more=t;return{sound:'splash'}}if(t>OUT&&x>680&&y>380)return{sound:'clap'};if(t<GO&&x>WX&&y>380)return{sound:'mm'};return null}}}

// 10 · now it is the rabbit's turn, and the bear knocks
function page10(){const IN=[[.15,.48,862,745],[.52,.85,745,600]],UPON=[.9,1.3],SIT=1.3,STEP=[[1.55,1.9,1014,905]],starts=ROUNDS(2.45,6.8);
 return{play(c,t,T){const r=round(t,starts,true);doorAt(c,1-io(seg(t,1.15,1.6)));paperRoll(c);
   if(t<SIT){const j=t<UPON[0]-.28?come(t,IN):t<UPON[0]?{...come(t,IN)}:leap(t,...UPON,[600,GY],[LOO[0],SEAT_Y+24*SIZE.rabbit],70);standing(c,{kind:'rabbit',x:j.x,y:j.y,rot:(j.rot||0)*.6,squash:j.squash,air:j.air,mouth:'wobble',look:[-.8,0],L:[-14,-36],R:[14,-36],tail:null},T)}
   else reply(c,T,r,{kind:'rabbit',squash:.2*Math.exp(-6*(t-SIT))*Math.cos(11*(t-SIT)),swing:[.2*wag(T,.75),.2*wag(T,.75,.5)],mouth:r.ans?undefined:'cat',ears:[.03*wag(T,.4),r.u<1?.2*Math.max(r.hit,r.mark):.04]});
   for(const n of['fox','squirrel']){const a=r.asking?r.ask:0;waiting(c,n,PLACE[n]+(n==='squirrel'?56:30),T,{say:a,mouth:a>.05?undefined:'wobble',eyes:n==='fox'&&!r.asking?'tight':'open',look:[-.75,0]});if(r.asking)askMark(c,PLACE[n]+64,GY-(n==='fox'?250:262)*SIZE[n],pop(seg(r.u,1.12,1.42))*(1-seg(r.u,2.1,2.3)),-.08*wag(T,.8))}
   if(t<STEP[0][1]+.03){const m=come(t,STEP);standing(c,{kind:'bear',...m,eyes:'happy',mouth:'smile',look:[-.7,0],L:t<1.4?[-72,-120+7*wag(t,1.6)]:[-40,-46],R:[40,-46]},T)}
   else{const{L}=pawOn('bear',905,r);standing(c,{kind:'bear',x:905,y:GY,squash:come(t,STEP).squash,eyes:r.ans?'open':'happy',mouth:'smile',say:r.ask,look:[-.75,0],L,R:[40,-46],tilt:-.04+(r.ans?.03:0)},T);marks(c,r.mark);if(r.asking)askMark(c,925,GY-222*SIZE.bear,pop(seg(r.u,1.05,1.35))*(1-seg(r.u,2.1,2.3)),.08*wag(T,.8))}
   snailAt(c,1318,T)},
  tap(x,y,t){if(t<2.3)return null;if(near(x,y,1300,FL+86,90,50))return{sound:'pop'};if(x<WX&&near(x,y,440,600,170,240))return round(t,starts,true).listen?null:(starts.push(t-2.3),{sound:'mm',long:true});return x>WX&&y>380?askAgain(starts,t,5):null}}}

// Cover (4:3): the bear on the loo, the rabbit at the door. The title goes over the bottom quarter. It begins with a knock.
function cover(){const P=6.2;let shift=.12;
 return{play(c,t,T){const r=round((t+shift)%P,[0]);doorAt(c,0);paperRoll(c);reply(c,t,r,{breath:.5});knocker(c,'rabbit',PLACE.rabbit,t,r,{breath:.5})},
  tap(x,y,t){const u=(t+shift)%P;if(x>WX&&y>350&&u>3.5){shift=P-t%P;return{sound:'knock',low:true}}return x<WX&&near(x,y,440,620,170,230)?{sound:'mm',low:true}:null}}}

// ---------- the book ----------
const BOOK=[housePage('cover',{w:1200,cam:{x:172,y:252,z:1.2},still:0},cover),
 housePage('p01',{cam:{x:50,y:54,z:1.1},still:2.12},page1),
 housePage('p02',{cam:{x:-30,y:300,z:1.6},still:3.5},page2),
 housePage('p03',{cam:WIDE,still:4.05},page3),
 housePage('p04',{cam:WIDE,still:3.1},page4),
 housePage('p05',{cam:WIDE,still:2.75},page5),
 housePage('p06',{cam:{x:225,y:252,z:1.42},still:2.4},page6),
 housePage('p07',{w:1200,cam:{x:190,y:252,z:1.12},still:2.35},page7),
 housePage('p08',{cam:{x:40,y:300,z:1.6},still:5.35},page8),
 housePage('p09',{cam:WIDE,still:6.35},page9),
 housePage('p10',{cam:WIDE,still:4.05},page10)];
