// id: hush-goodnight | title: 嘘——都睡着啦 | motion
/* Bedtime. A firefly takes its little lantern from home to home. Everybody it visits gets ready for bed in a way of their own,
   then comes 嘘——, and from there on they only breathe. Everything moves slowly, and slower towards the end.
   One meadow in one night: page 1 shows it at dusk with everybody awake, page 10 shows it again, dark, everybody asleep in the
   same places; the pages between go close. The moon is full and stands higher on every page, the sky is darker on every page,
   and the only warm light is the lantern's: dark() leaves a hole of light where it hangs. */

CSH.sc='5,8,25';
const DEEP=[['#4a4a86','#a9789c','#f0a98a'],['#3d4282','#7f6b9c','#d9939a'],['#343c7c','#66639a','#a983a4'],['#2a3570','#4f5a92','#7f78a4'],['#232e68','#434f8a','#6a6c9e'],['#1c265c','#38447f','#565f96'],['#141c4a','#2a3570','#414d86'],['#141c4c','#2c3876','#46538e'],['#10173f','#222c62','#364278'],['#0c1234','#1b2454','#2c3768']];
const nsky=(c,n,y1)=>{const k=DEEP[n-1];sky(c,[[0,k[0]],[.6,k[1]],[1,k[2]]],0,y1)};
const deep=(col,n)=>mixc(col,'#0c1234',.052*(n-1)),DIMS=n=>.06+.022*n;             // paper and animals, dimmer page by page
const fullMoon=(c,x,y,r=50)=>{glow(c,x,y,r*.6,r*4.4,'#dfe6ff',.3);cut(c,el(x,y,r),'#fdf0c4',{blur:16,ox:0,oy:0,a:.6,sc:'255,240,190'});for(const[a,b,k]of[[-.46,-.34,.14],[.42,-.5,.1],[.55,.2,.12],[-.58,.3,.09],[.02,.56,.1]])cut(c,el(x+a*r,y+b*r,k*r),'#f3e2ae',{blur:3,a:.1})};
const soft=(c,x,y,r,col,a)=>{if(a<.01)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=Math.min(1,a);spin(c,x,y,0,r/100,r/100,()=>stamp(c,piece('soft'+col,[-100,-100,100,100],.7,g=>glow(g,0,0,0,100,col,1))));c.restore()};
// Darkness round the edges, with a hole of light at (x,y). r at least 400. It is painted small and stretched.
const dark=(c,x,y,r,a)=>{c.save();c.globalAlpha=clamp(a);spin(c,x,y,0,r/400,r/400,()=>stamp(c,piece('dark',[-1700,-1000,1700,1000],.12,g=>{const k=g.createRadialGradient(0,0,120,0,0,960);k.addColorStop(0,'rgba(8,11,38,0)');k.addColorStop(.45,'rgba(8,11,38,.45)');k.addColorStop(1,'rgba(8,11,38,1)');g.fillStyle=k;g.fillRect(-2000,-1300,4000,2600)})));c.restore()};
const sparks=(n,salt,y1,skip,W0)=>{const l=[];for(let i=0;i<90&&l.length<n;i++){const x=50+luck(i,salt)*(W0-100),y=50+luck(i,salt+1)*(y1-50);if(skip(x,y)||l.some(p=>Math.hypot(p[0]-x,p[1]-y)<130))continue;l.push([x,y,Math.round(lerp(7,14,luck(i,salt+2)))])}return l};
const twinkle=(c,T,list)=>list.forEach(([x,y,r],i)=>{const k=.62+.38*wag(T,.12+i%3*.04,i*.37);soft(c,x,y,r*3.2,'#fff1b8',.36*k);spin(c,x,y,(i%5-2)*.12,.9+.12*k,.9+.12*k,()=>stamp(c,piece('star'+r,[-r,-r,r,r],1,g=>{const p=new Path2D();star5(p,0,0,r);pf(g,p,'#fbe9a8',{blur:5,ox:1,oy:2,a:.4,sc:'5,8,25'})})))});
const leafAt=(c,x,y,a,s,col)=>at(c,x,y,s,()=>cut(c,'M 0 0 C 10 -13 32 -13 44 0 C 32 13 10 13 0 0 Z',col,{blur:4}),a);

// ---------- the firefly ----------
/* Front view, about 170 tall, the middle of its body at (x,y). lamp 0 dark .. 1 burning; held: the lantern hangs from R.
   swing: of the lantern; beat: of the wings; rest 0 flying .. 1 wings laid down; hush 0..1: the free paw (L) goes to the mouth. */
const BUG={d:'#5d4a68',m:'#7a6382',face:'#f6dfc4',on:'#f3c95c',off:'#9a8a78'};
const bothWays=(c,k,off,on)=>{if(k<1)off();if(k>0){c.save();c.globalAlpha*=k;on();c.restore()}};
const lampBox=[-20,-24,20,52];
function lanternAt(c,x,y,s,k,rot=0){spin(c,x,y,rot,s,s,()=>{c.translate(0,20);const f=on=>()=>stamp(c,piece('lantern'+on,lampBox,s,c=>{
 pen(c,'M 0 -20 V -6',3,'#4a3b52');cut(c,'M -13 -8 h 26 v 8 h -26 Z','#b5623c',{blur:3});cut(c,el(0,20,24,23),on?'#ffd873':'#8d7a86',{blur:on?12:4,ox:on?0:1.5,oy:on?0:3,a:on?.8:.3,sc:on?'255,210,110':'5,8,25'});if(on)cut(c,el(0,20,13,16),'#fff3c4',{blur:3,a:.1});
 pen(c,'M -9 0 Q -17 20 -9 40 M 9 0 Q 17 20 9 40',1.8,on?'rgba(190,110,40,.55)':'rgba(60,45,60,.5)');cut(c,'M -13 40 h 26 v 8 h -26 Z','#b5623c',{blur:3})}));bothWays(c,k,f(0),f(1))})}
const bugHand=(sd,h)=>{const sx=sd*23,sy=8,k=Math.min(1,58/(Math.hypot(h[0]-sx,h[1]-sy)||1));return[sx+(h[0]-sx)*k,sy+(h[1]-sy)*k]};
const bugPoint=(o,[a,b])=>{a*=(o.flip?-1:1)*o.s;b*=o.s;const co=Math.cos(o.rot||0),si=Math.sin(o.rot||0);return[o.x+a*co-b*si,o.y+a*si+b*co]};
const lampPoint=o=>{const h=bugPoint(o,bugHand(1,o.R||[62,14]));return[h[0]-Math.sin(o.swing||0)*40*o.s,h[1]+40*o.s]};
function glower(c,o){const{x,y,s=1,flip=false,rot=0,tilt=0,eyes='open',blink=0,look=[0,0],mouth='smile',say=0,L=[-34,38],R=[62,14],lamp=1,held=true,swing=0,beat=0,rest=0,hush=0,kick:kk=[0,0],breath=0}=o,
 part=(n,box,f)=>stamp(c,piece('bug'+n,box,s,f)),lr=mix2(L,[-9,-9],hush);
 const arm=(sd,h)=>{h=bugHand(sd,h);reach(c,`M ${sd*23} 8 Q ${(sd*23+h[0])/2+sd*7} ${(8+h[1])/2+7} ${h[0]} ${h[1]}`,9,BUG.d);spin(c,h[0],h[1],0,1,1,()=>part('paw',[-7,-7,7,7],g=>cut(g,el(0,0,6.6),BUG.m,{blur:2})));return h};
 spin(c,x,y,rot,flip?-s:s,s,()=>{
  both(sd=>spin(c,sd*18,0,0,sd,1,()=>{const b=beat*(1-rest);
   spin(c,0,4,lerp(-.12*b,1.0,rest),1,lerp(1-.12*Math.abs(b),.8,rest),()=>part('low',[-2,-16,72,34],g=>{g.globalAlpha=.78;g.translate(-18,-4);cut(g,'M 18 4 C 46 -8 84 2 84 20 C 74 38 38 26 20 14 Z','#c9d6f4',{blur:4,a:.26})}));
   spin(c,0,0,lerp(-.17*b,1.25,rest),1,lerp(1-.16*Math.abs(b),.8,rest),()=>part('up',[-2,-76,98,10],g=>{g.globalAlpha=.78;g.translate(-18,0);cut(g,'M 18 -8 C 40 -62 92 -74 108 -52 C 112 -26 62 -2 22 6 Z','#dfe8fb',{blur:5,a:.3})}))}));
  both(sd=>spin(c,sd*12,62,-sd*(.12+(kk[sd<0?0:1]||0)),1,1,()=>part('leg',[-8,-6,12,28],g=>{limb(g,'M 0 -4 L 0 14',8,BUG.d);cut(g,el(1,18,8,5.5),BUG.m,{blur:2})})));
  const body=on=>()=>part('body'+on,[-34,-18,34,74],g=>{const b=el(0,28,31,43);cut(g,b,BUG.d);within(g,b,()=>{for(const[y0,col]of[[22,BUG.m],[40,BUG.d],[54,on?BUG.on:BUG.off]])cut(g,`M -40 ${y0} H 40 V 90 H -40 Z`,col,{blur:2,a:.15})})});
  spin(c,0,72,0,1+breath*.012,1+breath*.02,()=>{c.translate(0,-72);bothWays(c,lamp,body(0),body(1))});
  spin(c,0,-6,tilt,1,1,()=>{c.translate(0,6);
   both(sd=>spin(c,sd*14,-70,sd*(.05*beat*(1-rest)+.35*rest),sd,1,()=>{c.translate(-14,70);const tip=on=>()=>part('feel'+on,[10,-110,46,-66],g=>{pen(g,'M 14 -72 Q 20 -96 36 -100',3.6,BUG.d);cut(g,el(37,-101,6),on?BUG.on:BUG.off,{blur:3})});bothWays(c,lamp,tip(0),tip(1))}));
   part('head',[-46,-80,46,2],g=>{cut(g,el(0,-40,43,37),BUG.m);cut(g,el(0,-32,33,26),BUG.face,{blur:3,a:.18});blush(g,24,-27,6.5,4.6)});
   eyesOf(c,eyes,15,-38,5,look,blink);lipsAt(c,mouth,0,-25,7,say)});
  if(held){const h=bugHand(1,R);lanternAt(c,h[0],h[1]-2,1,lamp,swing*(flip?-1:1)-rot*(flip?-1:1))}
  arm(1,R);const h=arm(-1,lr);if(hush>.4){c.save();c.globalAlpha*=seg(hush,.4,.8);spin(c,h[0]+2,h[1]-9,.14,1,1,()=>part('finger',[-5,-9,5,9],g=>cut(g,el(0,0,3.9,8),BUG.m,{blur:2})));c.restore()}
 })}
/* It comes flying along way [[t, x, y], ...], with a little bob, the lantern lagging behind. hushAt: when it says 嘘; again: the time of a tap on it. */
const wayAt=(t,way)=>track(t,way.map(([a,x,y])=>[a,[x,y]]));
function flier(t,T,{way,s,flip=true,hushAt=99,again=-9,look=[.6,.5],eyes,dim=.72,...more}){const p=wayAt(t,way),q=wayAt(t-.25,way),v=(p[0]-q[0])/.25,on=(u,len)=>io(seg(u,0,.6))*(1-io(seg(u,len,len+.6))),h=Math.max(on(t-hushAt,1.9),on(t-again,1.2)),u=Math.min(t-hushAt>=0?t-hushAt:9,t-again>=0?t-again:9),bob=wag(T,.27);
 return{x:p[0]+5*wag(T,.13),y:p[1]+8*bob,s,flip,rot:clamp(v/2600,-.22,.22)+.02*wag(T,.2),swing:clamp(-v/900,-.5,.5)*.9+.07*wag(T,.36),beat:wag(T,6.5),lamp:lerp(1,dim,io(seg(t,hushAt+2.2,hushAt+4.4))),hush:h,mouth:h>.5?'o':'smile',look,eyes:eyes||(t>hushAt+2.4?'happy':'open'),blink:blinkAt(T,5),kick:[.1*wag(T,.4),.1*wag(T,.4,.3)],u,...more}}
const shh=(c,o,a)=>{const p=bugPoint(o,[0,-24]);voiceAt(c,p[0]+34*o.s*Math.cos(a),p[1]+34*o.s*Math.sin(a),a,'#fdf0c4',o.u-.45,{s:.62*o.s,len:1.1})};
const light=(c,o,k=1)=>{const p=lampPoint(o),f=(o.lamp??1)*k;soft(c,p[0],p[1],190*o.s,'#ffc868',.34*f);soft(c,p[0],p[1],72*o.s,'#ffe9a8',.5*f);return p};

/* A page of the night. n: which page of the night it is; moon [x,y,r]; back(g): the paper that never moves;
   make() -> {scene(c,t,T): who lives here, guide(t,T,again): the firefly, over(c,t,T), tap(x,y,t)}; hole [r, a]: how far the light reaches, how dark it is beyond;
   to: the angle its 嘘 goes. A tap on the firefly makes it say 嘘 once more. */
const DARK={grain:.15,mottle:.04,vig:.24};
function night(name,{w=1600,n,still,moon,skip=()=>false,stars=9,sy=400,sky1=740,hole=[480,.4],to=2.6,back},make){
 const off=(x,y)=>skip(x,y)||(moon&&Math.hypot(x-moon[0],y-moon[1])<moon[2]*2.2),list=sparks(stars,n*7+3,sy,off,w);
 return{name,w,seed:1000+n,fin:DARK,still,back:['night '+name,g=>{nsky(g,n,sky1);starfield(g,{n:0,dots:150+12*n,y1:sy+40,avoid:off});if(moon)fullMoon(g,...moon);back(g)}],
  make:()=>{const p=make();let again=-9,f=null;return{
   draw(c,t,T){twinkle(c,T,list);p.scene(c,t,T);f=p.guide(t,T,again);const q=lampPoint(f);dark(c,(q[0]+f.x)/2,q[1],hole[0]*(1+.02*wag(T,.31)),hole[1]*lerp(1.3,1,f.lamp));if(!p.inside){light(c,f);glower(c,f);shh(c,f,to)}if(p.over)p.over(c,t,T,f)},
   tap(x,y,t){const h=p.tap&&p.tap(x,y,t);if(h)return h;if(f&&Math.hypot(x-f.x,y-f.y)<120*f.s){again=t;return{sound:'shh'}}return null}}}}}

// ---------- the meadow, wide: pages 1 and 10 ----------
const teal=n=>['#2c4a5c','#376072','#457886','#5a909a'].map(k=>deep(k,n)),bark=n=>deep('#4d3d52',n);
const HOMES={tree:[150,812],perch:[[262,1],[306,1],[350,1],[394,1],[432,.62]],bough:[392,318],fox:[776,764],snail:[1072,758],pond:[1352,806],house:[1196,0]};
function shroom(c,x,y,s,col){at(c,x,y,s,()=>{cut(c,'M -26 0 C -18 -50 -20 -90 -24 -130 L 24 -130 C 20 -90 20 -50 28 0 Z',mixc('#e9d8c4',col,.12));cut(c,'M -120 -116 C -116 -210 -50 -246 0 -246 C 50 -246 116 -210 120 -116 C 70 -96 -70 -96 -120 -116 Z',col,{blur:10,oy:5});for(const[a,b,r]of[[-56,-168,17],[4,-206,20],[60,-160,15],[-4,-142,12]])cut(c,el(a,b,r,r*.86),mixc('#f6e8d6',col,.12),{blur:3})})}
const reedsAt=(c,list,n,k=1)=>{for(const[x,y,h,sd]of list){limb(c,`M ${x} ${y} Q ${x+10*sd*k} ${y-h*.5} ${x+16*sd*k} ${y-h}`,9*k,deep('#3f7168',n));limb(c,`M ${x+16*sd*k} ${y-h-10*k} v ${-62*k}`,24*k,deep('#85604f',n))}};
const pad=(c,x,y,w,n)=>cut(c,`M ${x} ${y} L ${x+w*.9} ${y-w*.1} A ${w} ${w*.3} 0 1 1 ${x+w*.8} ${y-w*.18} Z`,deep('#458577',n),{blur:5});
const HY=x=>640+14*Math.sin(x*.006+1);
function meadow(g,n){const C=(a,b)=>n===1?a:b;
 hills(g,[{y:560,a:70,f:.0032,o:4,c:C('#8a6f98','#202a5c'),fog:n===1?.2:0,fogc:'255,200,190',rim:C(null,'rgba(190,205,255,.16)')},{fn:HY,y:640,c:C('#5f5f92','#18234e'),t:.3,sa:.4,rim:C(null,'rgba(190,205,255,.14)'),skip:x=>Math.abs(x-HOMES.house[0])<120},{fn:x=>716+fbm(x*.003+1,3,3)*20,y:700,c:C('#3f5b78','#142c42'),tuft:.6,sa:.45}],{sc:C('20,20,50','2,4,18'),seed:70});
 // the bears' house: a light in the window at dusk, none at night
 const hx=HOMES.house[0];at(g,hx,HY(hx)+10,1.35,()=>{cut(g,'M 22 -70 h 14 v -26 h -14 Z',C('#6b5a80','#322d57'),{blur:4});cut(g,'M -40 0 V -48 H 40 V 0 Z',C('#7a668c','#3a3560'),{blur:5});cut(g,'M -52 -44 L 0 -88 L 52 -44 Z',C('#4a3f66','#2a2650'),{blur:5});cut(g,'M -28 -36 h 24 v 24 h -24 Z',C('#ffd873','#1a1c40'),C({blur:12,ox:0,oy:0,a:.8,sc:'255,210,110'},{blur:2}));cut(g,'M 8 0 v -34 h 20 v 34 Z',C('#5a3f58','#241f45'),{blur:2})});
 // the pond, the mushrooms, the tree
 const[px,py]=HOMES.pond;cut(g,el(px,py,264,48),C('#4d6a9c','#2a4674'),{blur:4});cut(g,el(px,py-4,214,32),C('#6480b0','#34528a'),{blur:2,a:.12});reedsAt(g,[[1524,832,92,1],[1552,846,74,1],[1500,840,64,-1]],n,.62);pad(g,1130,818,32,n);pad(g,1452,834,36,n);
 const[sx,sy]=HOMES.snail;shroom(g,sx-74,sy+2,.5,deep('#b5524c',n-1||1));shroom(g,sx-124,sy+6,.27,deep('#c4705a',n-1||1));
 const[tx,ty]=HOMES.tree;limb(g,'M 230 372 Q 320 340 470 318',13,bark(n));roundTree(g,tx,ty,{r:235,cy:322,tw:84,cols:teal(n),trunk:bark(n),sc:C('10,12,40','0,2,16')});limb(g,'M 140 566 Q 290 540 470 556',15,bark(n));leafAt(g,462,556,.2,.7,teal(n)[2]);leafAt(g,466,318,-.3,.7,teal(n)[2]);
 blooms(g,[560,800,1080,880],14,{cols:C(['#d9cfe8','#e6c0d0','#f0e0b0'],['#8d8cc0','#a58cae','#b5a98a']),r:[5,8],sc:'5,5,25'});grass(g,-10,1610,888,C('#34506a','#10253a'),'5,8,25',[16,40],16,16)}
const perchY=x=>552-3+7*Math.sin((x-140)/330*3)*-1;

// ---------- who lives there ----------
const NF=n=>({fur:deep('#dd7a48',n*.6),furD:deep('#b8603c',n*.6),tail:deep('#ee9560',n*.6),cream:deep('#f3e6d6',n*.6),sock:'#2c2232'});
const foxAt=(c,x,y,s,n,o={})=>{shadowOn(c,x+8*s,y+30*s,200*s,20*s,'#060a20',.4);lyingFox(c,{x,y,s,pal:NF(n),tint:'h'+n,sc:'5,8,25',...o})};
/* A duck on the water, facing right, the waterline at y. tuck 0..1: the head turns round, goes back, and the bill goes in under the wing. */
function floater(c,o){const{x,y,s=1,flip=false,tuck=0,say=0,blink=0,col='#f0cc5a',dk='#c99a34',night=.1,breath=0,rot=0,look=0}=o,part=(n,box,f)=>stamp(c,piece('float'+n+col+night,box,s,tinted(night,f)));
 const a=io(seg(tuck,0,.6)),in1=io(seg(tuck,.5,.85)),turn=Math.cos(Math.PI*a),hx=lerp(lerp(40,20,a),6,in1),hy=lerp(lerp(-104,-92,a),-70,in1),lift=bump(tuck,.42,.55);
 for(const[r,k]of[[1.12,.2],[.94,.3]])spin(c,x,y+3*s,0,s,s,()=>stamp(c,piece('ripple'+r,[-110,-20,110,20],s,g=>{g.fillStyle=`rgba(200,218,255,${k*.55})`;g.fill(el(0,0,92*r,13*r))})));
 spin(c,x,y,rot,flip?-s:s,s*(1+breath*.018),()=>{
  spin(c,34,-34,0,1,1,()=>{const p=`M 0 4 Q ${lerp(14,-2,in1)} ${lerp(-34,-30,in1)} ${hx-34} ${hy+44}`;reach(c,p,lerp(38,34,in1),dimmed(col,night),{a:.2})});
  part('body',[-80,-66,66,8],g=>cut(g,'M -76 -62 C -66 -44 -50 -46 -34 -50 C -6 -60 34 -62 52 -44 C 68 -26 54 6 26 6 L -30 6 C -60 4 -78 -30 -76 -62 Z',col));
  spin(c,hx,hy,lerp(.04*look,-.2,in1),(Math.abs(turn)<.12?.12*Math.sign(turn||1):turn),1,()=>{
   spin(c,24,4,say*.3,1,1,()=>part('low',[-6,-6,32,12],g=>cut(g,'M -2 -2 C 8 -2 20 0 28 4 C 20 9 8 9 -2 7 Z','#d9742a',{blur:3})));spin(c,24,0,-say*.25,1,1,()=>part('up',[-6,-10,34,10],g=>cut(g,'M -2 -8 C 10 -7 24 0 31 5 C 20 8 8 8 -2 6 Z','#ee8a35',{blur:3})));
   part('head',[-32,-34,32,32],g=>{cut(g,'M -8 -26 C -12 -38 -2 -42 2 -36 C 4 -32 2 -30 0 -26 Z',col,{blur:3});cut(g,el(0,0,30,28),col,{blur:4,a:.2});g.fillStyle='rgba(238,110,100,.3)';g.fill(el(9,9,6.5,4.4))});
   const lid=1-Math.max(blink,seg(tuck,.6,.8));if(lid>.25)spin(c,11,-5,0,1,lid,()=>{c.fillStyle=INK;c.fill(el(0,0,4.8));c.fillStyle='#fff';c.fill(el(1.8,-1.9,1.6))});else pen(c,'M 5 -6 Q 11 0 17 -6',3)});
  spin(c,12,-34,lerp(0,.1,in1)+.5*lift,1,1,()=>part('wing',[-66,-32,16,26],g=>{g.translate(-12,34);cut(g,'M -50 -40 C -34 -66 14 -66 24 -40 C 14 -14 -26 -10 -42 -24 C -50 -28 -54 -34 -50 -40 Z',dk,{blur:5,a:.28})}))})}
/* The snail that lives behind a front door. out 0 in .. 1 out; door 0 shut .. 1 open; lamp 0..1: the star in the door; facing right, feet at (x,y). */
function snailHome(c,o){const{x,y,s=1,out=0,door=0,lamp=0,night=.1,blink=0,look=[.4,-.3],say=0,breath=0,crawl=0}=o,part=(n,box,f)=>stamp(c,piece('snh'+n+night,box,s,tinted(night,f)));
 spin(c,x,y,0,s,s,()=>{
  if(out>.04)spin(c,4,0,0,out,1,()=>part('foot',[-52,-14,66,4],g=>cut(g,'M -50 0 C -40 -12 20 -14 50 -10 C 62 -6 60 1 44 1 L -40 1 Z','#f6e3bd')));
  spin(c,0,0,0,1+breath*.01,1+breath*.016,()=>{part('shell',[-46,-84,40,4],g=>{cut(g,el(-2,-41,41,40),'#d3a03c',{blur:8});cut(g,el(0,-41,31,30),'#e3b95a',{blur:4,a:.24});{let d='';for(let i=0;i<=60;i++){const u=i/60,a=1.2-u*13.2,r=4+27*u;d+=(i?'L':'M')+(-3+Math.cos(a)*r).toFixed(1)+' '+(-42+Math.sin(a)*r).toFixed(1)}pen(g,d,3.4,'#ab7a30')}});
   part('hole',[2,-36,34,3],g=>{cut(g,'M 4 1 V -20 A 14 14 0 0 1 32 -20 V 1 Z','#7a4f38',{blur:3});cut(g,'M 6.6 1 V -20 A 11.4 11.4 0 0 1 29.4 -20 V 1 Z','#2c1f2c',{blur:1})})});
  // the neck and head come out of the doorway; to go back in, it first ducks
  if(out>.02){c.save();const k=new Path2D();k.rect(6.6,-31,200,40);k.rect(31,-200,200,206);c.clip(k);const duck=1-io(seg(out,.5,1));spin(c,10-66*(1-io(seg(out,0,.62))),0,0,lerp(1,.8,duck),lerp(1,.4,duck),()=>{
   for(const[a,b,i]of[[40,36,0],[54,62,1]])spin(c,a,-54,.09*wag(crawl,.3,i*.3),1,1,()=>{const d=b-a;reach(c,`M 0 0 L ${d} -28`,4.5,dimmed('#f6e3bd',night));spin(c,d,-30,0,1,1,()=>{part('eye',[-8,-8,8,8],g=>cut(g,el(0,0,6.6),'#fffdf4',{blur:2}));if(blink<.6){c.fillStyle=INK;c.fill(el(look[0]*3,look[1]*3,3.4,3.4*(1-blink)))}else pen(c,'M -4 0 Q 0 4 4 0',2.2)})});
   part('head',[-14,-66,72,4],g=>{cut(g,'M -12 0 L -12 -18 C 10 -20 18 -26 24 -38 C 28 -56 34 -64 48 -64 C 66 -64 70 -44 62 -26 C 56 -8 50 0 34 0 Z','#f6e3bd');g.fillStyle='rgba(238,110,100,.3)';g.fill(el(44,-38,5,3.4))});
   if(say>.05){c.fillStyle='#8e2f36';c.fill(el(56,-36,3.5+1.5*say,2+6*say))}else pen(c,'M 50 -38 Q 56 -34 61 -39',2.4)});c.restore()}
  // the door, hinged on its left
  const w=door<.98?Math.cos(door*1.75):-.2;if(Math.abs(w)>.03)spin(c,6.6,0,0,w,1,()=>{const f=on=>()=>part('door'+on,[-1,-34,25,3],g=>{cut(g,'M 0 0.5 V -20 A 11.4 11.4 0 0 1 22.8 -20 V 0.5 Z','#a56a45',{blur:1.5,a:.25});const p=new Path2D();star5(p,11.4,-19,5);cut(g,p,on?'#ffd873':'#6a4636',on?{blur:4,ox:0,oy:0,a:.8,sc:'255,210,110'}:{blur:1});g.fillStyle='#f3c95c';g.fill(el(18.5,-9,1.6))});bothWays(c,lamp,f(0),f(1))})})}
/* The owl, feet at (x,y), about 215 tall. turn -1..1: the face goes round; say 0..1; wing 0..1: the right one lifts; lit 0 only a shape .. 1. */
const OWLC={b:'#8a6a58',d:'#6f5244',e:'#7a5b4c'};
function hooter(c,o){const{x,y,s=1,turn=0,nod=0,say=0,wing=0,blink=0,look=[0,0],breath=0,night=.08,squash=0}=o,part=(n,box,f)=>stamp(c,piece('owl'+n+night,box,s,tinted(night,f)));
 spin(c,x,y,0,s*(1+squash*.4),s*(1-squash)*(1+breath*.014),()=>{
  part('body',[-86,-150,86,10],g=>{cut(g,'M 0 -146 C 58 -146 84 -116 82 -72 C 80 -22 44 0 0 0 C -44 0 -80 -22 -82 -72 C -84 -116 -58 -146 0 -146 Z',OWLC.b,{blur:10,oy:5});cut(g,el(0,-58,52,54),'#e6d0b4',{blur:4});for(const[r,n]of[[-84,3],[-60,4],[-36,3]])for(let i=0;i<n;i++)pen(g,`M ${(i-(n-1)/2)*26-9} ${r} q 9 12 18 0`,4,'#b08a6c')});
  both(sd=>spin(c,sd*66,-116,sd>0?-2.25*wing:0,sd,1,()=>part('wing',[-24,-10,34,112],g=>{g.translate(-66,116);cut(g,'M 62 -122 C 98 -96 96 -34 58 -10 C 46 -44 46 -90 62 -122 Z',OWLC.d,{blur:7})})));
  part('toes',[-46,-12,46,10],g=>both(sd=>{for(const t of[-9,0,9])cut(g,el(sd*26+t,-1,6,9),'#e0a04a',{blur:2})}));
  spin(c,0,-116,.06*turn,1,1,()=>{c.translate(0,116+nod);
   part('head',[-80,-216,80,-92],g=>{both(sd=>mir(g,sd,()=>cut(g,'M 20 -184 C 40 -196 60 -214 72 -212 C 76 -190 72 -166 60 -150 Z',OWLC.e)));cut(g,'M 0 -196 C 54 -196 80 -166 78 -136 C 76 -108 44 -96 0 -96 C -44 -96 -76 -108 -78 -136 C -80 -166 -54 -196 0 -196 Z',OWLC.b,{blur:6})});
   const dx=20*turn,sq=1-.12*Math.abs(turn);
   both(sd=>spin(c,dx+sd*33*sq,-142,0,sq,1,()=>{part('disc',[-38,-38,38,38],g=>cut(g,el(0,0,35),'#f3e3c8',{blur:4}));owlEye(c,s,look,blink,night)}));
   spin(c,dx*1.25,-124,0,1,1+.5*say,()=>part('beak',[-13,-8,13,26],g=>cut(g,'M -11 -4 L 11 -4 L 0 20 Z','#e0a04a',{blur:3})));if(say>.1){c.fillStyle='#8e2f36';c.fill(el(dx*1.25,-104+4*say,5,3+4*say))}})})}
function owlEye(c,s,look,blink,night=0){stamp(c,piece('owleye'+night,[-28,-28,28,28],s,tinted(night,g=>cut(g,el(0,0,25),'#ffd873',{blur:2,a:.2}))));
 const lid=1-blink;if(lid>.15)spin(c,0,0,0,1,1,()=>{c.fillStyle='#231c2e';c.fill(el(look[0]*7,look[1]*7,14));c.fillStyle='#fff';c.fill(el(look[0]*7+5,look[1]*7-6,4.6))});
 if(blink>.05){c.save();c.clip(el(0,0,25.5));c.fillStyle=dimmed('#a58468',night);c.fillRect(-30,-30,60,56*blink);c.fillRect(-30,30-8*blink,60,20);c.restore()}}
// The five birds of 《叽叽叽，来了几只？》, asleep in a row, in the same order.
const ballBird=(c,i,x,y,s,T,n,own=0)=>songbird(c,i,{x,y,s,ball:true,flip:i===4,night:n,squash:-.03*wag(T,.2,i*.06)+.14*own});

// ---------- 1: the meadow at dusk ----------
const fillers=(t,T)=>[0,1,2,3,4].map(i=>({hop:Math.max(0,wag(T,.5+.07*i,i*.31))**6}));
const page1=()=>({
 scene(c,t,T){const N=DIMS(1),F=fillers(t,T);
  HOMES.perch.forEach(([x,k],i)=>songbird(c,i,{x,y:perchY(x)-9*F[i].hop,s:.86*k,night:N,blink:blinkAt(T,i),head:.12*wag(T,.23,i*.31),tail:.1*wag(T,.4,i*.27),flip:luck(i+Math.floor(T/3.7+i*.37),2)>.6}));
  const[sx,sy]=HOMES.snail;snailHome(c,{x:sx,y:sy,s:.86,out:1,door:1,lamp:1,night:N,crawl:T,blink:blinkAt(T,3),look:[.4,-.5]});
  const[fx,fy]=HOMES.fox;foxAt(c,fx,fy,.62,1,{up:1,eye:blinkAt(T,1)>.5?'shut':'open',look:[-.2,-.7],tilt:-.06+.05*wag(T,.17),breath:foxB(T),tail:1.6+1.6*wag(T,.45),ears:[.1*wag(T,.3),.12*wag(T,.23,.4)]});
  const[px,py]=HOMES.pond,d=8*wag(T,.06);floater(c,{x:px-34+d,y:py-6,s:.68,blink:blinkAt(T,2),rot:.02*wag(T,.3),look:wag(T,.2)});floater(c,{x:px-170+1.6*d,y:py+8,s:.38,blink:blinkAt(T,4),rot:.03*wag(T,.36)});floater(c,{x:px+112+1.4*d,y:py+12,s:.38,flip:true,blink:blinkAt(T,6),rot:.03*wag(T,.4)})},
 guide:(t,T,again)=>flier(t,T,{way:[[-.6,300,560],[.7,470,470],[1.9,690,330],[3.1,850,352],[4.4,850,352]],s:1.75,flip:false,again,look:track(t,[[2.6,[.3,-.1]],[3.2,[-.9,.7]],[4.4,[-.9,.7]],[4.9,[.1,.8]],[5.8,[.1,.8]],[6.2,[.9,.7]],[7.2,[.9,.7]],[7.8,[0,0]]]),L:mix2([-34,38],[-44,-8],io(seg(t,3.2,3.8))*(1-io(seg(t,7.2,7.8)))),mouth:t>3&&t<7.4?'open':'smile'}),
 tap:(x,y)=>x<520&&Math.abs(y-510)<90?{sound:'chirp',bird:clamp(Math.round((x-262)/42),0,4),soft:true}:Math.hypot(x-HOMES.pond[0],y-HOMES.pond[1]+20)<190?{sound:'duck',soft:true}:null});
const foxB=T=>.5+.5*wag(T,.2);

// ---------- 2: five birds, pressed together ----------
const NEST=[470,604,738,872,980],APART=[330,560,800,1010,1210],WALK=[[1.4,2.5],[1.2,2.3],[1.5,2.4],[1.8,3],[2.4,4.1]],DOZE=[3.6,4,4.3,4.7,5.3];
const branchY=x=>{const u=clamp((x-130)/960);return(1-u)*(1-u)*640+2*u*(1-u)*560+u*u*606-15};
const page2=()=>{const poke=[-9,-9,-9,-9,-9];return{
 scene(c,t,T){const N=DIMS(2),dip=.006*kick(t,4.05,1.3,2.2)+.0014*wag(T,.16);
  spin(c,130,640,dip,1,1,()=>{c.translate(-130,-640);stamp(c,piece('perch',[90,560,1300,660],1,g=>{limb(g,'M 130 640 Q 560 560 1090 606 Q 1180 614 1250 600',34,deep('#5d4a58',2),{blur:10,oy:5});for(const[x,y,a]of[[360,606,.9],[1110,616,.7],[1246,600,-.2],[600,590,1.3]])leafAt(g,x,y,a,1.25,teal(2)[2])}));
   const push=kick(t,4,1.6,3);
   for(const i of[0,1,2,3,4]){const k=seg(t,...WALK[i]),x=lerp(APART[i],NEST[i],k)+(i<4?-5*(i+1)*push:0),go=k>0&&k<1,hop=go?Math.abs(wag(t,1.9,i*.2)):0,s=i===4?1.62:2.3,d=t-DOZE[i],own=bump(t-poke[i],0,.7),X=x,Y=(i===4?Math.min(606,branchY(Math.min(X,1090))):branchY(X))+1-14*hop,ya=bump(t,.2+.5*i,1.2);
    if(d>0)ballBird(c,i,X,Y,s*(1+.03*bump(d,0,.4)),T,N,own);
    else songbird(c,i,{x:X,y:Y,s,flip:i===4||(i<4&&k===0&&i%2===1),night:N,blink:Math.max(seg(d,-1,-.2),ya>.3?1:0,blinkAt(T,i)),beak:.7*ya,head:-.2*ya+.25*seg(d,-1,0),rot:.05*wag(t,1.9,i*.2)*(go?1:0),squash:.16*seg(d,-.3,0),tail:.08*wag(T,.4,i*.3)})}})},
 guide:(t,T,again)=>flier(t,T,{way:[[.2,1760,240],[2.6,1350,330]],s:1.4,hushAt:6,again,look:[.6,.5]}),
 tap(x,y,t){const i=tapped(NEST.map((X,j)=>[X,branchY(X)-60,j===4?55:75]),x,y);if(i<0||t<DOZE[4])return null;poke[i]=t;return{sound:'chirp',bird:i,soft:true}}}};

// ---------- 3: the ducks, bills under their wings ----------
const WATER=n=>[['#4d6a9c',560],['#43608f',640],['#3a5584',740]];
const page3=()=>{const poke=[-9,-9,-9];return{
 scene(c,t,T){const N=DIMS(3);
  for(const[i,[x,y,w]]of[[930,588,120],[960,614,76],[940,640,50]].entries()){const k=.75+.25*wag(T,.3,i*.3);spin(c,x+8*wag(T,.17,i*.37),y,0,k,1,()=>stamp(c,piece('glim'+i,[-w/2-5,-5,w/2+5,5],1,g=>limb(g,`M ${-w/2} 0 H ${w/2}`,7,'#f3e6bd',{blur:3,a:.1}))))}
  const D=[{x:640,y:690,s:2.05,a:2.3},{x:lerp(150,352,io(seg(t,-.3,2.4))),y:752,s:1.08,a:3.2,col:'#f6d878',dk:'#d8ae4c'},{x:lerp(1380,1030,io(seg(t,0,2.8))),y:776,s:1.08,flip:true,a:3.9,col:'#f6d878',dk:'#d8ae4c'}];
  D.forEach((d,i)=>{const own=t-poke[i],up=own>=0&&own<2.6?io(seg(own,0,.6))*(1-io(seg(own,1.4,2.6))):0;let k=seg(t,d.a,d.a+1.5);if(i===2)k=t<5.6?.62*k:lerp(.62,1,seg(t,5.6,6.5));k=lerp(k,.25,up);
   floater(c,{...d,y:d.y+4*wag(T,.17,i*.3),rot:.018*wag(T,.17,i*.3+.2),tuck:k,night:N,blink:Math.max(blinkAt(T,i),up>.3?.6:0),say:.5*bump(t,d.a-1.3,1)+.4*bump(own,.7,.6),look:wag(T,.13,i*.3),breath:wag(T,.18,i*.08)})})},
 guide:(t,T,again)=>flier(t,T,{way:[[.6,1780,220],[3.2,1300,360]],s:1.42,hushAt:5.2,again,look:[.6,.6]}),
 tap(x,y,t){const i=tapped([[640,600,150],[352,710,90],[1030,732,90]],x,y);if(i<0||t<6.5)return null;poke[i]=t;return{sound:'duck',soft:true}}}};

// ---------- 4: fish, asleep with their eyes open ----------
function fishy(c,o){const{x,y,s,col,dk,flip=false,rot=0,tail=0,fin=0,night=.1}=o,part=(n,box,f)=>stamp(c,piece('fishy'+n+col+night,box,s,tinted(night,f)));
 spin(c,x,y,rot,flip?-s:s,s,()=>{spin(c,-56,0,0,1-.24*Math.abs(tail),1,()=>spin(c,0,0,.16*tail,1,1,()=>part('tail',[-60,-42,4,42],g=>{g.translate(56,0);cut(g,'M -54 0 C -80 -34 -104 -40 -112 -34 C -104 -12 -104 12 -112 34 C -104 40 -80 34 -54 0 Z',dk)})));
  part('body',[-70,-64,84,50],g=>{cut(g,'M -20 -36 C -6 -62 26 -62 40 -50 L 34 -28 Z',dk,{blur:4});const b=new Path2D('M -66 0 C -40 -46 40 -54 78 -6 C 84 0 84 4 78 10 C 40 52 -40 46 -66 0 Z');cut(g,b,col);within(g,b,()=>{for(const dx of[-26,4])cut(g,`M ${dx} -60 q 22 60 0 120 l 14 0 q 22 -60 0 -120 Z`,dk,{blur:3,a:.18})});g.fillStyle='rgba(238,110,100,.3)';g.fill(el(48,13,7,4.6));pen(g,'M 68 12 Q 74 15 79 10',2.6)});
  spin(c,-6,12,.35*fin,1,1-.2*Math.abs(fin),()=>part('fin',[-10,-8,28,22],g=>{g.translate(6,-12);cut(g,'M -8 8 C 8 4 20 12 18 26 C 2 34 -14 26 -8 8 Z',dk,{blur:3})}));
  part('eye',[34,-24,66,8],g=>cut(g,el(50,-8,14),'#fffdf4',{blur:2,a:.2}));c.fillStyle='#2c2420';c.fill(el(51,-6,7.4));c.fillStyle='#fff';c.fill(el(53.6,-9,2.6))})}
const weed=(c,x,h,k,T,i,col)=>{const w=k*50+18*wag(T,.11,i*.21),v=k*20+34*wag(T,.11,i*.21+.1);reach(c,`M ${x} 850 C ${x+w} ${850-h*.33} ${x-w} ${850-h*.66} ${x+v} ${850-h}`,26,col)};
const bubbleAt=(c,x,y,r)=>r>.5&&spin(c,x,y,0,r/14,r/14,()=>stamp(c,piece('bub',[-15,-15,15,15],1,g=>{cut(g,el(0,0,14),'#a9c8e6',{blur:3,a:.2});g.fillStyle='rgba(255,255,255,.75)';g.fill(el(-4,-5,4))})));
const page4=()=>{const poke=[-9,-9,-9];return{
 scene(c,t,T){const N=DIMS(4);
  [[110,430,1],[170,330,-1],[1390,470,-1],[1452,360,1],[1520,440,1]].forEach(([x,h,k],i)=>weed(c,x,h,k,T,i,deep(i%2?'#3f8272':'#4a9a88',4)));
  const sl=io(seg(t,.2,3)),F=[{x:lerp(300,690,sl),y:560,s:2.25,col:'#e8935a',dk:'#c96f3f'},{x:lerp(1500,1120,io(seg(t,.4,3.3))),y:704,s:1.2,col:'#8fb6d9',dk:'#6a93bd',flip:true},{x:lerp(40,372,io(seg(t,.6,3.6))),y:712,s:1.05,col:'#e3b75c',dk:'#c0903a'}];
  F.forEach((f,i)=>{const calm=seg(t,2.4+.3*i,4+.3*i),own=t-poke[i],sh=own>=0?kick(own,0,1.2,2.2):0,Y=f.y+lerp(3,9,calm)*wag(T,.12,i*.3),X=f.x+(f.flip?-1:1)*14*sh;
   fishy(c,{...f,x:X,y:Y,night:N,rot:.03*wag(T,.12,i*.3+.2)+.05*sh,tail:lerp(wag(t,1.6,i*.3),.45*wag(T,.2,i*.3),calm),fin:lerp(.4,wag(T,.24,i*.2),calm)});
   // it breathes a bubble in and out; now and then one goes up
   const mx=X+(f.flip?-1:1)*88*f.s,my=Y+10*f.s,b=.5+.5*wag(T,.16,i*.3);if(calm>.5)bubbleAt(c,mx,my,f.s*lerp(2.5,6.5,b)*seg(calm,.5,1));
   const P=5.6,u=(T+i*1.9)%P;bubbleAt(c,mx+10*wag(u,.4,i*.2),my-20-u*62,u<4.6&&my-20-u*62>262?f.s*lerp(2.5,4.4,luck(i,9)):0);if(own>=0&&own<3)for(const j of[0,1,2])bubbleAt(c,mx+14*wag(own,.5,j*.3),my-16-own*(70+30*j),my-own*(70+30*j)>270?f.s*(2+j):0)})},
 guide:(t,T,again)=>flier(t,T,{way:[[.4,1720,80],[2,1120,142],[3.3,1120,142],[4.8,420,146],[5.2,420,146],[6.6,830,148]],s:.74,hushAt:7,again,look:[.3,1]}),
 over(c,t,T,f){const p=lampPoint(f);if(p[1]>300)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.9*f.lamp;spin(c,p[0],236,0,1,1,()=>stamp(c,piece('beam',[-330,0,330,590],1,g=>{for(let i=0;i<14;i++){const a=8+i*4,b=70+i*17,k=g.createLinearGradient(0,0,0,580);k.addColorStop(0,'rgba(255,214,130,.05)');k.addColorStop(1,'rgba(255,214,130,0)');g.fillStyle=k;g.fill(new Path2D(`M ${-a} 0 L ${a} 0 L ${b} 580 L ${-b} 580 Z`))}})));c.restore()},
 tap(x,y,t){const i=tapped([[690,560,190],[1120,704,110],[372,712,100]],x,y);if(i<0||t<3.6)return null;poke[i]=t;return{sound:'drip'}}}};

// ---------- 5: the snail shuts its front door ----------
const page5=()=>{let poke=-9;return{
 scene(c,t,T){const u=t-poke,peek=u>=0&&u<3?io(seg(u,0,.5))*(1-io(seg(u,1.7,2.5))):0,door=t<4.1?1:Math.max(1-io(seg(t,4.1,4.9)),peek*.8),out=Math.max(1-io(seg(t,2.2,4)),peek*.42),yawn=bump(t,.8,1.3);
  shadowOn(c,730,800,215,24,'#0c1830',.5);const o={x:712,y:796,s:4,out,door,lamp:Math.max(1-io(seg(t,6.4,7.8)),peek),night:DIMS(5),crawl:T,blink:Math.max(yawn>.4?1:0,blinkAt(T,3)),say:yawn,look:t<.8?[.5,-.2]:[.5,-.7],breath:wag(T,.18)};
  if(o.lamp>0&&door<.5)soft(c,712+18*4,796-19*4,90,'#ffc868',.4*o.lamp);snailHome(c,o)},
 guide:(t,T,again)=>flier(t,T,{way:[[.2,1760,260],[2.2,1240,420]],s:1.62,hushAt:5,again,look:[.7,.5]}),
 tap(x,y,t){if(Math.hypot(x-720,y-640)>190||t<5||t-poke<2.6)return null;poke=t;return{sound:'door'}}}};

// ---------- 6: the fox, arms round its own tail ----------
const page6=()=>{let poke=-9;return{
 scene(c,t,T){const u=t-poke,ear=u>=0?bump(u,0,.35)+bump(u,.5,.35):0,up=1-io(seg(t,2.2,3.9)),yawn=bump(t,.7,1.5),y=796;
  foxAt(c,700,y,1.86,6,{up,tilt:-.14*yawn+.03*wag(T,.2)*up,eye:yawn>.35||t>3.3?'shut':t>2.5?'peek':'open',look:[.5,-.4],mouth:.9*yawn,breath:foxB(T),tail:lerp(9,0,io(seg(t,1.7,3.3)))+1.2*bump(t,4.1,1.3)+.25*wag(T,.2),ears:[.06*wag(T,.11)-.3*ear-.1*up,.05*wag(T,.13,.3)+.26*ear]});
  stamp(c,piece('foxgrass',[330,830,1110,915],1,g=>grass(g,345,1095,892,deep('#2b5566',6),'5,8,25',[12,30],8,12)))},
 guide:(t,T,again)=>flier(t,T,{way:[[.3,1760,220],[2.3,1290,360]],s:1.5,hushAt:5,again,look:[.7,.5]}),
 tap(x,y,t){if(x<380||x>1080||y<520||t<4)return null;poke=t;return{sound:'snore'}}}};

// ---------- 7: two big eyes in the dark ----------
const EYES=[520,372];
const page7=()=>{let poke=-9;return{
 scene(c,t,T){const N=.62;stamp(c,piece('bough7',[560,640,1130,760],1,g=>{limb(g,'M 560 700 Q 820 676 1086 700',24,deep('#33294a',7));for(const[x,y,a]of[[1080,700,.2],[1000,694,-.9]])leafAt(g,x,y,a,1.1,deep('#2a4660',7))}));
  [790,846,902,958,1002].forEach((x,i)=>ballBird(c,i,x,684,i===4?.7:1.02,T,N));
  const open=io(seg(t,1,1.7)),u=t-poke,bl=Math.max(1-open,bump(t,2.5,.32),bump(t,3.1,.32),bump(T%5.3,4.4,.3),bump(u,0,.32),bump(u,.45,.32)),lk=track(t,[[1.6,[.1,0]],[2,[-.7,.1]],[2.4,[-.7,.1]],[3.6,[.75,.05]]]),[X,Y]=EYES;
  if(open>0)both(sd=>{const x=X+sd*92;soft(c,x,Y,170,'#ffd873',.3*(1-bl));spin(c,x,Y,0,2.5,2.5*Math.max(.02,1-bl),()=>{stamp(c,piece('eye7',[-27,-27,27,27],2.5,g=>{cut(g,el(0,0,26),'#ffd873',{blur:6,ox:0,oy:0,a:.6,sc:'255,210,110'});cut(g,el(0,0,20),'#fff0b8',{blur:2,a:.1})}));c.fillStyle='#17132a';c.fill(el(lk[0]*7,lk[1]*7,12));c.fillStyle='#fff';c.fill(el(lk[0]*7+4,lk[1]*7-5,3.8))})})},
 guide:(t,T,again)=>flier(t,T,{way:[[-.2,1700,300],[1.5,1170,430],[2.7,1170,430],[3.1,1300,400],[4.6,1300,400],[6,1220,430]],s:1.6,again,eyes:t>2.7?'wide':'open',look:[.8,-.2],mouth:t>2.7?'o':'smile',L:mix2([-34,38],[-30,-6],io(seg(t,2.7,3.1)))}),
 tap(x,y,t){if(Math.hypot(x-EYES[0],y-EYES[1])>210||t<1.8)return null;poke=t;return{sound:'hoot'}}}};

// ---------- 8: the owl keeps watch (4:3, full page; the words go over the bottom third) ----------
const MOON8=[640,300,250],HOO=[3.2,4.5];
const page8=()=>{let poke=-9,sheet8=null;return{
 scene(c,t,T){const lit=io(seg(t,1.3,2.8)),u=t-poke,hoo=[...HOO,...(u>=0&&u<3?[poke,poke+1.2]:[])],say=Math.max(...hoo.map(a=>bump(t,a,.9))),W1=io(seg(t,6,6.7))*(1-io(seg(t,7.8,8.5))),turn=track(t,[[1.4,[-.9]],[2.2,[.8]],[2.9,[0]],[5.6,[0]],[6.1,[.75]],[8.2,[.75]],[9,[-.1]]])[0];
  // the last cloud slides off the moon
  if(t<4.2)spin(c,lerp(640,1780,io(seg(t,.1,4.2))),300,0,1,1,()=>stamp(c,piece('veil',[-540,-320,560,300],.6,g=>{const p=new Path2D();for(const[a,b,r]of[[-350,120,150],[-170,-30,250],[70,-60,255],[270,30,220],[430,130,130]]){p.moveTo(a+r,b);p.arc(a,b,r,0,6.2832)}p.rect(-350,60,780,210);cut(g,p,'#2f3b78',{blur:18,ox:0,oy:0,a:.55,sc:'205,218,255'})})));
  stamp(c,piece('bough8',[-90,-90,1260,680],1,g=>{limb(g,'M -20 640 Q 520 560 1010 566 Q 1110 566 1160 540',40,bark(8),{blur:12,oy:6});limb(g,'M 900 570 Q 980 610 1060 612',18,bark(8));for(const[x,y,a]of[[1150,540,-.3],[1056,612,.3],[260,606,1.1],[930,590,1.3]])leafAt(g,x,y,a,1.4,teal(7)[2]);[[260,-40,250],[200,-60,300],[150,-90,430]].forEach(([r,x,y],i)=>{const p=new Path2D();blob(p,x,y,r,11,.36,i);cut(g,p,teal(8)[i],{blur:12})})}));
  const o={x:600,y:566,s:1.95,turn,say,wing:W1,blink:Math.max(blinkAt(T,1),bump(t,5.6,.3)),look:[.6*turn,.1*say],nod:5*say,breath:.6*wag(T,.2)+1.4*say,squash:.03*say};
  if(lit<1)hooter(c,{...o,night:.72});if(lit===1)hooter(c,{...o,night:.08});
  else if(lit>0){// the lit owl fades in as one picture, on a sheet of its own
   const[a,b,w,h]=[380,110,480,490];if(!sheet8)sheet8=makeCanvas(w*S,h*S);const g=sheet8.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w*S,h*S);g.setTransform(S,0,0,S,-a*S,-b*S);hooter(g,{...o,night:.08});c.save();c.globalAlpha=lit;c.drawImage(sheet8,a,b,w,h);c.restore()}
  for(const a of hoo)voiceAt(c,600+176,566-1.95*112,-.2,'#f3e2ae',t-a-.1,{s:1.5,len:.7});for(const a of hoo)voiceAt(c,600-176,566-1.95*112,Math.PI+.2,'#f3e2ae',t-a-.1,{s:1.5,len:.7})},
 guide:(t,T,again)=>flier(t,T,{way:[[-.5,1130,360],[1.6,1050,404]],s:1.25,again,eyes:t>5.4?'happy':t<2.2?'wide':'open',mouth:t<2.2?'o':'smile',look:[.7,0]}),
 tap(x,y,t){if(Math.hypot(x-600,y-380)>230||t<5)return null;poke=t;return{sound:'hoot'}}}};

// ---------- 9: little bear in his mother's arms ----------
const WIN=[1330,276,1.5],PANE='M -108 -118 h 216 v 236 h -216 Z';
const page9=()=>{let poke=-9;return{inside:true,
 scene(c,t,T){const u=t-poke,own=bump(u,0,1.4),near=io(seg(t,1.2,2.8)),hug=io(seg(t,1.7,3.1)),zz=io(seg(t,3.4,4.4)),br=wag(T,.18),pat=t>3.2?Math.max(0,wag(t,.55))**3*(1-seg(t,7,10)):0;
  const mum={kind:'bear',x:470,y:962+2*br,s:2.85,pose:'bust',top:'#d98fa0',night:.12,L:[-44,-44],R:null,tail:null,tilt:lerp(.05,.17,near)+.01*br,eyes:zz>.6?'shut':'open',blink:zz>.6?0:Math.max(blinkAt(T,1),zz),look:[.7,.6],breath:br};
  const cub={kind:'bear',x:lerp(772,694,near),y:946+2*br,s:1.8,pose:'bust',top:'#e3b75c',night:.1,tail:null,tilt:lerp(.02,-.24,near)-.03*own,L:mix2([-70,-120],[-46,-70],near),R:mix2([40,-60],[14,-62],near),front:true,eyes:zz>.6&&own<.1?'shut':'open',blink:own>.1?.55:Math.max(blinkAt(T,2),zz),look:[-.7,-.5],mouth:t<1.5?'open':'smile',breath:br,pal:{fur:'#b98557',dk:'#99683f',belly:'#f0d9b5'}};
  puppet(c,mum);puppet(c,cub);
  // her arm goes round him: over everything
  spin(c,mum.x,mum.y,0,mum.s,mum.s,()=>{const h=mix2([92,-14],[117,-62-3*pat],hug),q=mix2([70,-44],[74,-34],hug);reach(c,`M 40 -82 Q ${q[0]} ${q[1]} ${h[0]} ${h[1]}`,21,dimmed('#d98fa0',.12));spin(c,h[0],h[1],0,1,1,()=>stamp(c,piece('mumhand',[-13,-13,13,13],mum.s,tinted(.12,g=>cut(g,el(0,0,11.5),KIND.bear.fur,{blur:3})))))});
  spin(c,570,900,0,1,1+.018*br,()=>{c.translate(-570,-900);stamp(c,piece('quilt',[70,770,1072,930],1,g=>{const q=new Path2D('M 76 836 Q 320 786 570 812 Q 830 840 1066 806 V 960 H 76 Z');cut(g,q,'#5f78aa',{blur:14,oy:-4,a:.4});within(g,q,()=>{for(let i=0;i<9;i++){const p=new Path2D();star5(p,120+i*112,866+(i%2)*14,13,i);cut(g,p,'#9db0d6',{blur:2,a:.2})}})}))});
  stamp(c,piece('posts',[34,270,1110,930],1,g=>{for(const x of[68,1076]){limb(g,`M ${x} 372 V 940`,38,deep('#93694f',4));cut(g,el(x,336,30),deep('#a5785a',4))}}))},
 guide:(t,T,again)=>flier(t,T,{way:[[.4,1620,140],[2.4,1262,296]],s:.98,hushAt:4.6,again,look:[.8,.7]}),
 // the firefly is outside: we see it through the glass
 over(c,t,T,f){const[x,y,k]=WIN;c.save();c.translate(x,y);c.scale(k,k);c.clip(new Path2D(PANE));c.scale(1/k,1/k);c.translate(-x,-y);light(c,f,1.1);glower(c,f);shh(c,f,2.6);c.restore();
  soft(c,lampPoint(f)[0],lampPoint(f)[1],420,'#ffc868',.1*f.lamp*seg(t,.8,2.4));spin(c,x,y,0,k,k,()=>stamp(c,piece('bars',[-156,-140,156,160],k,g=>{const p=new Path2D('M -128 -138 h 256 v 276 h -256 Z M -108 -118 v 236 h 216 v -236 Z');cut(g,p,deep('#a5806a',4),{blur:8,oy:4,rule:'evenodd'});cut(g,'M -5 -118 h 10 v 236 h -10 Z',deep('#a5806a',4),{blur:3});cut(g,'M -150 132 h 300 v 22 h -300 Z',deep('#a5806a',4),{blur:6})})))},
 tap(x,y,t){if(x<240||x>900||y<360||t<4.4)return null;poke=t;return{sound:'snore',low:x<560}}}};
function room(g){sky(g,[[0,'#45406a'],[1,'#594f74']],0,H);for(let x=30;x<W;x+=104)cut(g,`M ${x} -10 h 46 V ${H} h -46 Z`,'#534a70',{blur:2,a:.1});
 const[x,y,k]=WIN;at(g,x,y,k,()=>{cut(g,PANE,'#10173f',{blur:2});within(g,PANE,()=>{for(const[a,b,r]of[[-70,-60,7],[84,46,6],[-86,30,5],[70,96,5]]){const p=new Path2D();star5(p,a,b,r);cut(g,p,'#fbe9a8',{blur:4})}fullMoon(g,56,-74,24)})});
 // the floor, a chest under the window with a book on it
 cut(g,'M -20 846 H 1620 V 940 H -20 Z','#4a3a58',{blur:8,oy:-2});shadowOn(g,1330,850,170,14,'#0c0f28',.5);cut(g,'M 1190 660 h 280 v 190 h -280 Z','#6d5268',{blur:9});cut(g,'M 1176 644 h 308 v 24 h -308 Z','#7d5f74',{blur:6});for(const Y of[684,768])cut(g,`M 1206 ${Y} h 248 v 70 h -248 Z`,'#634a60',{blur:3,a:.2});for(const Y of[719,803])cut(g,el(1330,Y,8),'#c9a35c',{blur:3});
 cut(g,'M 1230 632 h 104 v 13 h -104 Z','#efe3d0',{blur:3});cut(g,'M 1226 624 h 112 v 9 h -112 Z','#b5624f',{blur:4});cut(g,'M 1244 611 h 96 v 13 h -96 Z','#efe3d0',{blur:3});cut(g,'M 1240 603 h 104 v 9 h -104 Z','#5d86a0',{blur:4});
 // the bed: headboard and two pillows
 cut(g,'M 68 900 V 400 Q 68 330 138 330 H 1006 Q 1076 330 1076 400 V 900 Z',deep('#8a6450',4),{blur:14,oy:6});cut(g,'M 112 900 V 424 Q 112 376 160 376 H 984 Q 1032 376 1032 424 V 900 Z',deep('#7a5644',4),{blur:3,a:.2});
 for(const[a,w]of[[158,480],[560,430]])cut(g,`M ${a+22} 486 Q ${a} 440 ${a+66} 446 H ${a+w-66} Q ${a+w} 440 ${a+w-22} 486 L ${a+w} 720 H ${a} Z`,a<300?'#d9cfe0':'#e2d9e8',{blur:10,oy:4});cut(g,'M 88 730 Q 570 712 1056 730 V 900 H 88 Z','#c4bcd6',{blur:8,oy:-1})}

// ---------- 10: the lantern goes out ----------
const LEAF=[470,806],OUT=[4.2,6.6];
const page10=()=>{let relit=-9;const wick=t=>Math.max(1-io(seg(t,...OUT)),t-relit<0?0:io(seg(t-relit,0,.5))*(1-io(seg(t-relit,1.6,4))));return{
 lampAt:wick,
 scene(c,t,T){const N=DIMS(10);
  const[bx,by]=HOMES.bough;hooter(c,{x:bx,y:by+4,s:.44,night:N,blink:blinkAt(T,1),turn:track(T%14,[[0,[0]],[4,[0]],[5,[.8]],[8,[.8]],[9,[-.7]],[12,[-.7]],[13,[0]]])[0],breath:wag(T,.2)});
  HOMES.perch.forEach(([x,k],i)=>ballBird(c,i,x,perchY(x)+1,.86*k,T,N));
  const[sx,sy]=HOMES.snail;snailHome(c,{x:sx,y:sy,s:.86,night:N,breath:wag(T,.18)});const[fx,fy]=HOMES.fox;foxAt(c,fx,fy,.62,10,{breath:foxB(T)});
  const[px,py]=HOMES.pond;floater(c,{x:px-34,y:py-6+2*wag(T,.15),s:.68,tuck:1,night:N,breath:wag(T,.18)});floater(c,{x:px-160,y:py+8+1.5*wag(T,.15,.2),s:.38,tuck:1,night:N,breath:wag(T,.2)});floater(c,{x:px+100,y:py+12+1.5*wag(T,.15,.4),s:.38,flip:true,tuck:1,night:N,breath:wag(T,.2)})},
 inside:true,
 guide(t,T,again){const land=1.9,air=1-seg(t,land-.5,land),y=seg(t,2.2,3.4),yawn=bump(t,2.2,1.5),zz=io(seg(t,6.4,7.8)),set=io(seg(t,1.9,2.4)),lamp=wick(t),P=[[-.4,900,430],[land,430,732]];
  const f=flier(t,T,{way:P,s:1.02,again:-9});const bob=air>0?1:0,lean=-.16*zz;
  return{...f,flip:false,x:lerp(430,f.x,bob*io(air)),y:lerp(732,f.y,bob*io(air)),rot:lerp(f.rot,0,1-io(air))+lean,beat:f.beat*air,rest:1-io(air),lamp,held:set<.5,swing:f.swing*air,R:t<2.4?[62,14]:mix2(mix2([62,14],[70,0],io(seg(t,3.6,4.1))),[20,46],zz),L:mix2(mix2([-34,38],[-14,-12],io(seg(t,2.1,2.5))*(1-io(seg(t,3.4,3.8)))),[-16,48],zz),eyes:t>6.9||yawn>.35?'shut':'open',blink:Math.max(seg(t,5.6,6.9),blinkAt(T,5)),mouth:'smile',say:.9*yawn,look:t>3.5?[.8,.6]:[0,.2],tilt:.2*zz-.08*yawn+.02*zz*wag(T,.18),breath:zz*wag(T,.18),kick:[lerp(0,.5,1-air),lerp(0,-.5,1-air)]}},
 over(c,t,T,f){const dip=.03*kick(t,1.9,1.1,2),k=wick(t);
  spin(c,LEAF[0]-20,900,dip,1,1,()=>{c.translate(-LEAF[0]+20,-900);
   stamp(c,piece('leaf10',[250,740,720,920],1,g=>{limb(g,'M 452 920 Q 440 860 470 816',15,deep('#3a7a6c',6));at(g,...LEAF,1,()=>{cut(g,'M -200 14 C -130 -40 110 -50 236 -8 C 130 50 -96 56 -200 14 Z',deep('#48907f',7),{blur:10,oy:5});pen(g,'M -180 13 Q 20 -10 216 -7',4,'rgba(190,230,210,.35)')})}));
   if(f.held)light(c,f);else{soft(c,556,770,210,'#ffc868',.34*k);soft(c,556,770,80,'#ffe9a8',.5*k)}
   glower(c,f);if(!f.held)lanternAt(c,556,752,1.02,k)})},
 tap(x,y,t){if(Math.hypot(x-556,y-778)<80&&t>OUT[1]+1){relit=t;return{sound:'click'}}const p=HOMES.fox;if(t>4&&Math.hypot(x-p[0],y-p[1]+40)<130)return{sound:'snore'};if(Math.hypot(x-HOMES.bough[0],y-HOMES.bough[1]+40)<80)return{sound:'hoot'};return null}}};

// ---------- the cover (4:3): 嘘——; the title goes over the bottom quarter ----------
const cover=()=>({
 scene(c,t,T){const N=DIMS(6);foxAt(c,952,624,.86,6,{breath:foxB(T)});[0,1,4].forEach((i,j)=>ballBird(c,i,[186,250,306][j],648,[1.25,1.25,.84][j],T,N))},
 // it says 嘘 when the book is opened, and again every six seconds; the first picture is the still one
 guide:(t,T,again)=>{const u=(t+1.1)%6.2,on=v=>io(seg(v,0,.6))*(1-io(seg(v,3,3.7))),h=Math.max(on(u),t-again<4&&t>=again?on(t-again):0);
  return{...flier(t,t,{way:[[0,600,356],[1,600,356]],s:2.45,flip:true,again:-9,look:[0,0]}),blink:blinkAt(t+1,5),hush:h,mouth:h>.5?'o':'smile',u:u}}});

// ---------- the book ----------
const ridge=(n,ys,last)=>[{y:ys[0],a:70,f:.0032,o:4,c:mixc(DEEP[n-1][1],DEEP[n-1][0],.55),t:.35},{y:ys[1],a:50,f:.004,o:3,c:mixc(DEEP[n-1][0],'#0c1234',.12),t:.45},...(last?[{...last,c:deep('#33596c',n),tuft:.6,tl:1.3,sa:.45}]:[])],SC='8,10,35';
const field=(g,n,x0,x1)=>blooms(g,[20,830,W-20,884],20,{skip:x=>x>x0&&x<x1,cols:['#c9c3e6','#e6c7d8','#f0e0b0'].map(k=>deep(k,n)),r:[6,9],sc:'5,5,25'});
const BOOK=[
 night('cover',{w:1200,n:6,still:0,moon:[178,150,58],skip:(x,y)=>Math.hypot(x-600,y-330)<330,sy:470,hole:[480,.34],back:g=>{hills(g,ridge(6,[530,596],{fn:x=>630+fbm(x*.004+1,3,3)*14,y:630}),{sc:SC,seed:66})}},cover),
 night('p01',{n:1,still:5.4,moon:[1400,486,50],skip:(x,y)=>x<520||Math.hypot(x-850,y-350)<230,stars:6,sy:300,hole:[560,.2],back:g=>meadow(g,1)},page1),
 night('p02',{n:2,still:6.9,moon:[880,236,48],skip:(x,y)=>x<520||x>1120&&y>180,back:g=>{hills(g,ridge(2,[690,780]),{sc:SC,seed:62});roundTree(g,110,1010,{r:380,cy:190,tw:150,cols:teal(2),trunk:bark(2),sc:'10,12,40'})}},page2),
 night('p03',{n:3,still:6.2,moon:[940,240,50],skip:(x,y)=>x>1060&&y>180,sy:330,sky1:620,back:g=>{hills(g,ridge(3,[470,525]),{sc:SC,seed:63});hills(g,WATER().map(([col,y],i)=>({fn:x=>y+Math.sin(x*.011+i*2)*(i*3),y,c:deep(col,3),sa:.18})),{sc:'10,15,45'});for(const[x,y,w]of[[210,812,110],[1230,830,140],[1400,690,92]])pad(g,x,y,w,3);reedsAt(g,[[90,900,330,-.6],[130,900,400,1],[172,900,300,-.6],[1500,900,380,1],[1545,900,300,-.6]],3)}},page3),
 night('p04',{n:4,still:8.1,moon:[610,126,46],skip:(x,y)=>x>690,sy:180,stars:5,sky1:260,hole:[620,.34],to:2.2,back:g=>{hills(g,[230,356,520,690].map((y,i)=>({fn:x=>y+Math.sin(x*(.012-.0016*i)+i*2)*(9+i*2),y,c:['#4a6fa6','#3d6098','#325285','#284573'][i],sa:.18})),{sc:'8,14,45'});hills(g,[{fn:x=>818+fbm(x*.004,2,3)*30,y:810,c:'#6a6a86',sa:.35}],{sc:'8,10,35'});for(const[x,y,r,col]of[[280,846,26,'#8d8aa4'],[330,858,18,'#a5a0b4'],[1240,850,30,'#8d8aa4']])cut(g,el(x,y,r,r*.7),col,{blur:5})}},page4),
 night('p05',{n:5,still:5.9,moon:[770,180,50],skip:(x,y)=>x<520||x>1060&&y>200,back:g=>{hills(g,ridge(5,[600,680],{fn:x=>756+fbm(x*.003+4,2,3)*18,y:750,skipTuft:x=>x>220&&x<1010}),{sc:SC,seed:65});shroom(g,350,796,2.2,deep('#b5524c',5));shroom(g,132,806,1.15,deep('#c4705a',5));field(g,5,180,1010)}},page5),
 night('p06',{n:6,still:5.9,moon:[560,150,52],skip:(x,y)=>x>1100&&y>140,back:g=>{hills(g,ridge(6,[570,650],{fn:x=>770+fbm(x*.003+1,3,3)*22,y:760,skipTuft:x=>x>330&&x<1110}),{sc:SC,seed:66});field(g,6,300,1140)}},page6),
 night('p07',{n:7,still:4.2,moon:[1420,142,52],skip:(x,y)=>x<1060||Math.hypot(x-1260,y-420)<240,hole:[560,.3],back:g=>{hills(g,ridge(7,[720,800]),{sc:'2,4,18',seed:67});roundTree(g,470,1040,{r:480,cy:330,tw:190,cols:['#101a3c','#152247','#1a2a52','#203260'],trunk:'#141b3c',sc:'0,2,16'})}},page7),
 night('p08',{w:1200,n:8,still:4.85,moon:MOON8,skip:(x,y)=>x<300||Math.hypot(x-640,y-300)<310,sy:520,sky1:900,hole:[640,.3],back(){}},page8),
 {...night('p09',{n:9,still:6,stars:0,hole:[620,.36],back:room},page9)},
 night('p10',{n:10,still:10,moon:[560,150,60],skip:(x,y)=>x<470,stars:14,sy:440,hole:[640,.3],back:g=>meadow(g,10)},page10)];
