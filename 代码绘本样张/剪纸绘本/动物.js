/* A shared set of paper-cut animals for the early-learning books. build.mjs puts this after book.js's own
   characters and before another book's pages (see --book).
   critter() draws one front-facing animal, feet at (x,y), about 200 units tall without ears.
   Every page must say which animals it draws: nothing here is random except the sheep's wool. */

const INK='#3b2a26',PINK='#f2a9a4';
const CSH={blur:6,ox:1.5,oy:3,a:.3,sc:'35,30,40'};
const cut=(c,p,col,o)=>pf(c,typeof p==='string'?new Path2D(p):p,col,{...CSH,...o});
const el=(x,y,rx,ry=rx,rot=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,rot,0,6.2832);return p};
const within=(c,p,f)=>{c.save();c.clip(typeof p==='string'?new Path2D(p):p);f();c.restore()};
const at=(c,x,y,s,f,rot=0,flip=false)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(flip?-s:s,s);f();c.restore()};
// A strip of paper with round ends: arms, legs, tails.
function limb(c,d,w,col,{blur=5,ox=1.5,oy=2.5,a=.28,sc=CSH.sc}={}){c.save();c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.shadowColor=`rgba(${sc},${a})`;c.shadowBlur=blur*S;c.shadowOffsetX=ox*S;c.shadowOffsetY=oy*S;c.stroke(new Path2D(d));c.restore()}
const pen=(c,d,w=3,col=INK)=>{c.save();c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.stroke(new Path2D(d));c.restore()};

// ---------- faces ----------
// type: open | shut | happy | tight (squeezed) | wide; look shifts the pupils.
function eyePair(c,type,dx,y,r=5.6,[lx,ly]=[0,0],x0=0){c.save();c.fillStyle=c.strokeStyle=INK;c.lineWidth=r*.62;c.lineCap='round';c.lineJoin='round';
 for(const sd of[-1,1]){const x=x0+sd*dx;c.beginPath();
  if(type==='shut'){c.arc(x,y-r*.6,r*1.4,.35,2.79);c.stroke()}
  else if(type==='happy'){c.arc(x,y+r*.8,r*1.4,3.49,5.93);c.stroke()}
  else if(type==='tight'){c.moveTo(x+sd*r*1.3,y-r*1.1);c.lineTo(x-sd*r,y);c.lineTo(x+sd*r*1.3,y+r*1.1);c.stroke()}
  else{if(type==='wide'){c.save();c.fillStyle='#fffdf6';c.shadowColor='rgba(35,30,40,.3)';c.shadowBlur=3*S;c.arc(x,y,r*2,0,7);c.fill();c.restore();c.beginPath()}
   const X=x+lx*r,Y=y+ly*r;c.arc(X,Y,r,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(X+r*.35,Y-r*.38,r*.34,0,7);c.fill();c.fillStyle=INK}}
 c.restore()}
// type: smile | cat | open | big | o | flat | wobble | sad
function mouthAt(c,type,x,y,w=10){if(type==='none')return;
 if(type==='smile')return pen(c,`M ${x-w} ${y} Q ${x} ${y+w*.95} ${x+w} ${y}`,w*.26);
 if(type==='sad')return pen(c,`M ${x-w} ${y+w*.5} Q ${x} ${y-w*.4} ${x+w} ${y+w*.5}`,w*.26);
 if(type==='flat')return pen(c,`M ${x-w*.7} ${y+w*.3} L ${x+w*.7} ${y+w*.3}`,w*.28);
 if(type==='wobble')return pen(c,`M ${x-w} ${y+w*.3} Q ${x-w*.5} ${y-w*.3} ${x} ${y+w*.3} T ${x+w} ${y+w*.3}`,w*.28);
 if(type==='cat')return pen(c,`M ${x-w} ${y-w*.1} Q ${x-w*.6} ${y+w*.75} ${x} ${y} Q ${x+w*.6} ${y+w*.75} ${x+w} ${y-w*.1}`,w*.26);
 if(type==='o'){cut(c,el(x,y+w*.6,w*.55,w*.7),'#8e2f36',{blur:2,a:.2});return}
 const k=type==='big'?1.75:1.15,h=type==='big'?w*2.5:w*1.7,p=new Path2D(`M ${x-w*k} ${y} Q ${x} ${y+w*.3} ${x+w*k} ${y} C ${x+w*k*1.05} ${y+h} ${x-w*k*1.05} ${y+h} ${x-w*k} ${y} Z`);
 cut(c,p,'#8e2f36',{blur:2,a:.25});within(c,p,()=>{c.fillStyle='#ee8b8b';c.fill(el(x,y+h*.8,w*k*.62,h*.36))})}
const blush=(c,dx,y,rx=9,ry=6)=>{c.save();c.fillStyle='rgba(238,110,100,.32)';for(const sd of[-1,1]){c.beginPath();c.ellipse(sd*dx,y,rx,ry,0,0,7);c.fill()}c.restore()};
const both=f=>{f(-1);f(1)};
const mir=(c,sd,f)=>{c.save();c.scale(sd,1);f();c.restore()};

// ---------- kinds ----------
// Heads are drawn round (0,-136). back(c): ears and horns behind the head; front(c): whatever lies on top of the face.
const HEAD=el(0,-136,57,48);
const KIND={
 bear:{fur:'#b98557',dk:'#99683f',belly:'#f0d9b5',eyeY:-141,mouthY:-119,
  back(c,k){both(sd=>{cut(c,el(sd*42,-172,18),k.fur);cut(c,el(sd*42,-171,10),k.belly,{blur:3,a:.2})})},
  face(c,k){cut(c,el(0,-121,25,19),k.belly,{blur:3,a:.2});cut(c,el(0,-130,8.5,5.8),'#4a2f25',{blur:2})}},
 rabbit:{fur:'#b9aba0',dk:'#9a8b80',belly:'#f1e8dd',eyeY:-139,mouthY:-119,mouth:'cat',
  back(c,k){both(sd=>mir(c,sd,()=>{cut(c,'M 8 -170 C 6 -206 20 -262 38 -264 C 56 -262 54 -206 36 -166 Z',k.fur);cut(c,'M 17 -174 C 17 -206 26 -246 36 -248 C 46 -244 44 -206 32 -172 Z',PINK,{blur:3,a:.2})}))},
  face(c,k){cut(c,el(0,-119,24,15),k.belly,{blur:3,a:.18});cut(c,'M -6 -129 L 6 -129 Q 5 -121 0 -120 Q -5 -121 -6 -129 Z','#e58e90',{blur:2,a:.2})},
  tail(c,k){cut(c,el(44,-20,15),'#fffaf0')}},
 cat:{fur:'#f3bd6a',dk:'#d9923f',belly:'#fff3dc',eyeY:-138,mouthY:-122,mouth:'cat',
  back(c,k){both(sd=>mir(c,sd,()=>{cut(c,'M 6 -172 L 48 -206 C 58 -182 58 -160 54 -138 Z',k.fur);cut(c,'M 20 -174 L 44 -193 C 50 -178 50 -164 47 -152 Z',PINK,{blur:3,a:.2})}))},
  face(c,k){within(c,HEAD,()=>{for(const x of[-15,0,15])cut(c,`M ${x-5} -188 L ${x+5} -188 L ${x*.8} -${x?164:158} Z`,k.dk,{blur:2,a:.15});both(sd=>mir(c,sd,()=>{cut(c,'M 60 -140 L 40 -134 L 60 -130 Z',k.dk,{blur:2,a:.15});cut(c,'M 60 -124 L 42 -121 L 60 -114 Z',k.dk,{blur:2,a:.15})}))});
   cut(c,el(0,-119,22,14),k.belly,{blur:3,a:.18});cut(c,'M -5.5 -129 L 5.5 -129 Q 4 -123 0 -122 Q -4 -123 -5.5 -129 Z','#e58e90',{blur:2,a:.2});both(sd=>{pen(c,`M ${sd*30} -122 L ${sd*66} -128`,1.8,'rgba(80,55,45,.5)');pen(c,`M ${sd*30} -116 L ${sd*66} -112`,1.8,'rgba(80,55,45,.5)')})},
  tail(c,k){limb(c,'M 38 -16 C 86 -8 92 -52 74 -78',17,k.fur)}},
 dog:{fur:'#f7ebd8',dk:'#a8693f',belly:'#fffaf0',eyeY:-139,mouthY:-117,
  back(){},
  face(c,k){within(c,HEAD,()=>cut(c,el(26,-146,24,27,.3),k.dk,{blur:3,a:.18}));cut(c,el(0,-120,26,18),'#fffaf0',{blur:3,a:.2});cut(c,el(0,-130,10,7),'#3f2b26',{blur:2})},
  front(c,k){both(sd=>mir(c,sd,()=>cut(c,'M 34 -178 C 66 -188 82 -148 76 -112 C 72 -92 50 -96 48 -118 C 46 -140 44 -158 34 -178 Z',k.dk)))},
  tail(c,k){limb(c,'M 38 -18 C 66 -20 78 -44 82 -66',15,k.fur)}},
 sheep:{fur:'#fbf3e4',dk:'#d9c8ae',belly:'#fff',eyeY:-134,mouthY:-116,wool:1,foot:'#6b5548',
  back(c,k){both(sd=>mir(c,sd,()=>cut(c,'M 40 -150 C 66 -162 84 -150 84 -140 C 80 -126 58 -126 42 -134 Z','#e9c7a4')));const p=new Path2D();blob(p,0,-142,66,12,.34);cut(c,p,k.fur)},
  head:el(0,-130,40,38),hcol:'#efd2b0',
  face(c,k){cut(c,'M -6 -124 L 6 -124 Q 4 -117 0 -116 Q -4 -117 -6 -124 Z','#c98a78',{blur:2,a:.2})},
  front(c,k){const p=new Path2D();blob(p,0,-172,30,8,.42);cut(c,p,k.fur,{blur:4})}},
 cow:{fur:'#fdf8ee',dk:'#4f4541',belly:'#fff',eyeY:-146,mouthY:-112,foot:'#6b5548',
  back(c,k){both(sd=>mir(c,sd,()=>{cut(c,'M 20 -176 C 22 -198 36 -206 44 -204 C 44 -192 42 -180 38 -168 Z','#e3c892');cut(c,'M 44 -160 C 70 -180 92 -168 94 -156 C 86 -138 62 -136 46 -144 Z',k.dk);cut(c,'M 58 -157 C 70 -166 82 -162 85 -156 C 80 -148 68 -146 58 -150 Z',PINK,{blur:2,a:.2})}))},
  face(c,k){within(c,HEAD,()=>cut(c,el(-30,-158,30,28,-.3),k.dk,{blur:3,a:.18}));cut(c,el(0,-113,38,24),'#f5bdb0',{blur:4,a:.24});both(sd=>{c.fillStyle='#b8736a';c.fill(el(sd*14,-121,4.6,3.4))})},
  body(c,k){cut(c,el(34,-62,24,30,.3),k.dk,{blur:3,a:.18})},whiteEye:1,
  tail(c,k){limb(c,'M 42 -24 C 76 -20 80 -50 78 -70',7,k.fur);cut(c,el(78,-76,8,12),k.dk)}},
 pig:{fur:'#f4b6b1',dk:'#e2918f',belly:'#fbd3cd',eyeY:-144,mouthY:-108,
  back(c,k){both(sd=>mir(c,sd,()=>cut(c,'M 14 -176 L 52 -202 C 62 -184 58 -160 50 -150 Z',k.dk)))},
  face(c,k){cut(c,el(0,-124,22,15),k.dk,{blur:3,a:.22});both(sd=>{c.fillStyle='#a85f62';c.fill(el(sd*8,-124,3.6,5))})}},
 squirrel:{fur:'#c96f3f',dk:'#a85530',belly:'#f8e2c4',eyeY:-139,mouthY:-119,mouth:'cat',
  back(c,k){both(sd=>mir(c,sd,()=>{cut(c,'M 16 -172 C 26 -196 40 -216 48 -222 C 56 -196 54 -168 48 -150 Z',k.fur);cut(c,'M 28 -174 C 34 -188 40 -198 44 -202 C 48 -188 46 -172 42 -162 Z',k.belly,{blur:3,a:.2})}))},
  face(c,k){cut(c,el(0,-118,28,17),k.belly,{blur:3,a:.18});cut(c,el(0,-128,6,4.4),'#5a3226',{blur:2})},
  tail(c,k){cut(c,'M 30 -6 C 90 6 128 -40 116 -100 C 108 -150 60 -160 46 -132 C 74 -130 76 -98 56 -78 C 40 -58 30 -30 30 -6 Z',k.dk);cut(c,'M 48 -14 C 90 -14 108 -56 98 -100 C 92 -128 70 -138 58 -130 C 84 -118 84 -86 66 -66 C 52 -48 46 -30 48 -14 Z',k.fur,{blur:4,a:.2})}},
 fox:{fur:'#e2783a',dk:'#c85f2a',belly:'#fff4e4',eyeY:-142,mouthY:-112,mouth:'smile',foot:'#4a3129',hand:'#4a3129',
  back(c,k){both(sd=>mir(c,sd,()=>{cut(c,'M 8 -170 L 50 -222 C 62 -192 62 -160 56 -136 Z',k.fur);within(c,'M 8 -170 L 50 -222 C 62 -192 62 -160 56 -136 Z',()=>{c.fillStyle='#4a3129';c.fill(el(52,-216,26,20))});cut(c,'M 26 -174 L 47 -196 C 52 -180 52 -164 49 -152 Z',k.belly,{blur:3,a:.2})}))},
  head:new Path2D('M 0 -186 C 34 -186 58 -166 60 -142 C 60 -124 36 -98 0 -92 C -36 -98 -60 -124 -60 -142 C -58 -166 -34 -186 0 -186 Z'),
  // The white is one piece from cheek to cheek: the orange narrows to a point and ends behind the nose, nothing runs down through the mouth.
  face(c,k,h){within(c,h,()=>cut(c,'M -66 -152 C -62 -142 -50 -131 -32 -129 C -17 -128 -8 -126 0 -120 C 8 -126 17 -128 32 -129 C 50 -131 62 -142 66 -152 L 70 -84 L -70 -84 Z',k.belly,{blur:3,a:.16}));cut(c,el(0,-125,8,5.8),'#3a2620',{blur:2})},
  tail(c,k){const p=new Path2D('M 34 -8 C 92 6 122 -34 116 -84 C 114 -108 88 -112 86 -90 C 88 -62 66 -42 36 -40 Z');cut(c,p,k.fur);within(c,p,()=>cut(c,el(106,-104,34,34),k.belly,{blur:3,a:.2}))}},
 mouse:{fur:'#b4bac8',dk:'#939bad',belly:'#f0f1f4',eyeY:-136,mouthY:-114,
  back(c,k){both(sd=>{cut(c,el(sd*46,-178,29),k.fur);cut(c,el(sd*46,-177,19),PINK,{blur:3,a:.2})})},
  face(c,k){cut(c,el(0,-118,20,13),k.belly,{blur:3,a:.18});cut(c,el(0,-126,6,4.6),'#e0757c',{blur:2})},
  tail(c,k){limb(c,'M 40 -12 C 80 -4 84 -30 104 -28',7,PINK)}},
 hippo:{fur:'#9d95b8',dk:'#8078a0',belly:'#c3bbd6',eyeY:-158,mouthY:-104,
  back(c,k){both(sd=>{cut(c,el(sd*42,-180,13),k.fur);cut(c,el(sd*42,-179,7),PINK,{blur:2,a:.2})})},
  face(c,k){cut(c,el(0,-114,58,33),k.belly,{blur:5,a:.24});both(sd=>{c.fillStyle='#6d6590';c.fill(el(sd*24,-129,6,4.6))})}},
};
const BODY='M 0 -104 C 34 -104 50 -72 53 -42 C 55 -13 35 0 0 0 C -35 0 -55 -13 -53 -42 C -50 -72 -34 -104 0 -104 Z';
// pose: sit | stand | bust (no legs or feet). L, R: where the paws are ([x,y], or null for none). front: paws over the face.
// top/sleeve: colour of a jumper; pants: colour. wear(c) goes over the body, hold(c) over everything.
function critter(c,{kind,x,y,s=1,flip=false,rot=0,tilt=0,nod=0,eyes='open',mouth,look=[0,0],mw=10,pose='sit',L=[-34,-44],R=[34,-44],front=false,top=null,pants=null,wear,hold,cheeks=true,pal={},tail=true,ears=true}){
 const k={...KIND[kind],...pal},H0=k.head||HEAD,up=pose==='stand'?-24:0;
 const arm=(sd,h)=>{if(!h)return;const sx=sd*38,sy=-84,mx=(sx+h[0])/2+sd*(Math.abs(h[1]-sy)<30?6:14),my=(sy+h[1])/2+4,d=`M ${sx} ${sy} Q ${mx} ${my} ${h[0]} ${h[1]}`;
  limb(c,d,21,top||k.fur);if(top)cut(c,el(h[0],h[1],11.5),k.hand||k.fur,{blur:3});else if(k.hand)cut(c,el(h[0],h[1],11),k.hand,{blur:3})};
 c.save();c.translate(x,y);c.rotate(rot);c.scale(flip?-s:s,s);
 if(pose==='stand')both(sd=>{limb(c,`M ${sd*22} -40 L ${sd*22} -12`,27,pants||k.fur);cut(c,el(sd*25,-7,21,10),k.foot||k.dk)});
 c.translate(0,up);
 if(k.tail&&tail)k.tail(c,k);
 if(k.wool){const p=new Path2D();blob(p,0,-52,60,13,.3);cut(c,p,k.fur)}else{cut(c,BODY,k.fur);within(c,BODY,()=>{if(k.body)k.body(c,k);cut(c,el(0,-38,33,40),k.belly,{blur:3,a:.16});
  if(pants)cut(c,'M -70 -34 L 70 -34 L 70 20 L -70 20 Z',pants,{blur:3,a:.2});if(top)cut(c,pose==='bust'?'M -70 -120 L 70 -120 L 70 20 L -70 20 Z':'M -70 -120 L 70 -120 L 70 -26 Q 0 -18 -70 -26 Z',top,{blur:4,a:.25})})}
 if(wear)wear(c,k);
 if(pose==='sit')both(sd=>{cut(c,el(sd*33,-10,22,13,sd*.12),k.foot||k.fur);if(!k.foot)cut(c,el(sd*35,-9,10,6.5),k.belly,{blur:2,a:.15})});
 if(!front){arm(-1,L);arm(1,R)}
 c.save();c.translate(0,-100+nod);c.rotate(tilt);c.translate(0,100);
 if(ears)k.back(c,k);cut(c,H0,k.hcol||k.fur);k.face(c,k,H0);
 if(k.whiteEye&&(eyes==='open'))eyePair(c,'wide',23,k.eyeY,4.6,look);else eyePair(c,eyes,kind==='sheep'?17:23,k.eyeY,5.6,look);
 if(cheeks)blush(c,kind==='sheep'?26:kind==='hippo'?44:38,k.eyeY+(kind==='hippo'?14:18));
 mouthAt(c,mouth||k.mouth||'smile',0,k.mouthY,mw);if(k.front)k.front(c,k);c.restore();
 if(front){arm(-1,L);arm(1,R)}
 if(hold)hold(c,k);
 c.restore()}

// The little frog: eyes on top of its head, a wide mouth. legs: sit | jump | none.
function frog(c,{x,y,s=1,flip=false,rot=0,tilt=0,eyes='open',mouth='smile',look=[0,0],legs='sit',L=[-30,-6],R=[30,-6],front=false}={}){
 const g='#a9c645',dk='#86a634',lt='#eef1b6';
 const paw=(hx,hy,a)=>{for(const t of[-.6,0,.6])cut(c,el(hx+Math.cos(a+t)*8,hy+Math.sin(a+t)*8,5,5),g,{blur:2,a:.2})};
 const arm=(sd,h)=>{if(!h)return;const sx=sd*34,sy=-62;limb(c,`M ${sx} ${sy} Q ${(sx+h[0])/2+sd*10} ${(sy+h[1])/2} ${h[0]} ${h[1]}`,15,g);paw(h[0],h[1],Math.atan2(h[1]-sy,h[0]-sx))};
 c.save();c.translate(x,y);c.rotate(rot);c.scale(flip?-s:s,s);
 if(legs==='sit')both(sd=>mir(c,sd,()=>{cut(c,'M 26 -6 C 34 -48 70 -58 82 -32 C 90 -14 78 -4 62 -4 Z',dk);for(const t of[0,1,2])cut(c,el(62+t*11,-3,8,5.5),g,{blur:2,a:.2})}));
 if(legs==='jump')both(sd=>mir(c,sd,()=>{limb(c,'M 24 -18 Q 62 -14 52 16 Q 46 34 66 48',17,dk);for(const t of[-.5,.1,.7])cut(c,el(70+Math.cos(t)*9,50+Math.sin(t)*9,6),g,{blur:2,a:.2})}));
 const b=new Path2D('M 0 -92 C 34 -92 48 -58 48 -34 C 48 -10 30 0 0 0 C -30 0 -48 -10 -48 -34 C -48 -58 -34 -92 0 -92 Z');cut(c,b,g);within(c,b,()=>cut(c,el(0,-28,32,36),lt,{blur:3,a:.15}));
 if(!front){arm(-1,L);arm(1,R)}
 c.save();c.translate(0,-80);c.rotate(tilt);c.translate(0,80);
 both(sd=>cut(c,el(sd*31,-150,21),g));cut(c,el(0,-114,63,39),g);
 both(sd=>{if(eyes==='open'||eyes==='wide'){cut(c,el(sd*31,-151,14.5),'#fffdf4',{blur:2,a:.2});const px=sd*31+look[0]*5,py=-150+look[1]*5;c.fillStyle='#2c2420';c.fill(el(px,py,eyes==='wide'?7:8.5));c.fillStyle='#fff';c.fill(el(px+3,py-3,2.8))}});
 if(eyes==='shut'||eyes==='happy')eyePair(c,eyes,31,-150,7);
 blush(c,45,-106,9,6.5);
 if(mouth==='smile')pen(c,'M -34 -108 Q 0 -80 34 -108',3.4);
 else if(mouth==='open')mouthAt(c,'big',0,-110,15);
 else mouthAt(c,mouth,0,-104,12);
 c.restore();
 if(front){arm(-1,L);arm(1,R)}
 c.restore()}

// The snail: eyes only on the tips of its two feelers. home: tucked into its shell.
function snail(c,{x,y,s=1,flip=false,home=false,eyes='open'}={}){at(c,x,y,s,()=>{
 if(!home){cut(c,'M -62 0 C -50 -14 10 -18 26 -26 C 34 -44 40 -62 56 -62 C 74 -62 76 -40 68 -24 C 62 -8 56 0 40 0 Z','#f6e3bd');
  for(const[a,b]of[[50,46],[64,72]]){pen(c,`M ${a} -58 L ${b} -86`,4.5,'#f6e3bd');cut(c,el(b,-88,6.5),'#fffdf4',{blur:2});if(eyes==='open'){c.fillStyle=INK;c.fill(el(b+1.5,-88,3.4))}else pen(c,`M ${b-4} -88 Q ${b} -84 ${b+4} -88`,2.2)}
  pen(c,'M 60 -38 Q 66 -34 71 -39',2.4);c.fillStyle='rgba(238,110,100,.3)';c.fill(el(55,-38,5,3.4))}
 cut(c,el(-8,-42,38,37),'#e8b23c');cut(c,el(-6,-41,28,27),'#f3c95c',{blur:3,a:.2});
 pen(c,'M 20 -28 C 8 -8 -34 -14 -32 -44 C -30 -68 8 -68 10 -44 C 10 -28 -14 -26 -14 -42 C -14 -50 -4 -52 -2 -44',4,'#c98a26')},0,flip)}

// ---------- birds ----------
// A yellow duck, side view facing right, feet at (x,y), about 150 tall.
function duck(c,{x,y,s=1,flip=false,rot=0,open=false,eyes='open',col='#f7cf4f',dk='#e0ab2c'}={}){at(c,x,y,s,()=>{
 both(sd=>{limb(c,`M ${sd*11+4} -20 L ${sd*11+4} -5`,6,'#ee8a35');cut(c,`M ${sd*11-4} 0 L ${sd*11+4} -9 L ${sd*11+20} 0 Z`,'#ee8a35',{blur:2})});
 cut(c,'M -66 -72 C -60 -52 -44 -50 -30 -56 C -8 -62 2 -78 2 -104 L 54 -104 C 50 -86 64 -58 50 -30 C 38 -12 -18 -8 -42 -24 C -58 -34 -66 -52 -66 -72 Z',col);
 if(open){cut(c,'M 52 -120 L 88 -126 L 56 -108 Z','#ee8a35');cut(c,'M 52 -108 L 82 -98 L 50 -98 Z','#d9742a')}else cut(c,'M 52 -118 C 66 -116 80 -110 86 -104 C 74 -98 60 -98 50 -100 Z','#ee8a35');
 cut(c,el(28,-112,33,31),col);cut(c,'M 20 -140 C 16 -154 26 -158 32 -152 C 32 -148 30 -144 28 -140 Z',col,{blur:3});
 cut(c,'M -34 -56 C -18 -66 16 -58 20 -40 C 10 -24 -20 -24 -34 -40 C -40 -46 -40 -52 -34 -56 Z',dk,{blur:4,a:.22});
 if(eyes==='open'){c.fillStyle=INK;c.fill(el(39,-117,5));c.fillStyle='#fff';c.fill(el(41,-119,1.7))}else pen(c,eyes==='shut'?'M 33 -118 Q 39 -112 45 -118':'M 33 -114 Q 39 -122 45 -114',3);
 c.fillStyle='rgba(238,110,100,.32)';c.fill(el(33,-103,7,4.6))},rot,flip)}
// A round chick, front view, feet at (x,y), about 100 tall.
function chick(c,{x,y,s=1,flip=false,rot=0,open=false,eyes='open',feet=true,look=[0,0],wings='down'}={}){at(c,x,y,s,()=>{
 if(feet)both(sd=>pen(c,`M ${sd*13} -10 L ${sd*13} -1 M ${sd*13-7} 0 L ${sd*13} -4 L ${sd*13+7} 0`,3.6,'#ee8a35'));
 for(const t of[-.35,0,.35])cut(c,`M ${t*10-4} -92 Q ${t*40} -112 ${t*52} -110 Q ${t*30+3} -100 ${t*10+4} -90 Z`,'#f7cf4f',{blur:2});
 cut(c,el(0,-51,43,43),'#fbd95f');cut(c,el(0,-34,28,24),'#fdeaa0',{blur:3,a:.15});
 both(sd=>mir(c,sd,()=>cut(c,wings==='up'?'M 34 -58 C 54 -72 72 -80 78 -76 C 76 -58 60 -40 38 -38 Z':'M 34 -62 C 52 -56 56 -36 48 -26 C 38 -30 32 -44 34 -62 Z','#f2bf3e',{blur:3})));
 eyePair(c,eyes,17,-64,5,look);blush(c,27,-52,7,4.6);
 if(open){cut(c,'M -10 -56 L 0 -64 L 10 -56 L 0 -53 Z','#ee8a35',{blur:2});cut(c,'M -8 -52 L 0 -40 L 8 -52 L 0 -50 Z','#d9742a',{blur:2})}else cut(c,'M -9 -56 L 0 -62 L 9 -56 L 0 -47 Z','#ee8a35',{blur:2})},rot,flip)}
// A white hen, side view facing right, feet at (x,y), about 190 tall. sit: on the nest, no legs.
function hen(c,{x,y,s=1,flip=false,rot=0,open=false,eyes='open',sit=false,look=0}={}){at(c,x,y,s,()=>{
 if(!sit)both(sd=>pen(c,`M ${sd*14} -26 L ${sd*14} -2 M ${sd*14-9} 0 L ${sd*14} -6 L ${sd*14+11} 0`,5,'#ee9a35'));
 cut(c,'M -46 -74 C -86 -92 -104 -132 -92 -150 C -78 -142 -72 -134 -66 -126 C -66 -142 -58 -156 -46 -158 C -36 -130 -30 -108 -20 -92 Z','#e9d3b2');
 cut(c,'M -76 -84 C -44 -66 -14 -84 4 -108 C 8 -140 24 -160 48 -160 C 74 -158 82 -134 74 -112 C 84 -66 62 -20 0 -18 C -48 -18 -80 -48 -76 -84 Z','#fff8ea');
 cut(c,'M 26 -154 C 22 -172 34 -180 40 -170 C 44 -184 58 -182 56 -168 C 66 -174 74 -164 66 -152 Z','#dd4f45',{blur:4});
 if(open){cut(c,'M 72 -142 L 98 -140 L 74 -130 Z','#f0a13c',{blur:3});cut(c,'M 72 -130 L 92 -122 L 70 -122 Z','#d98528',{blur:3})}else cut(c,'M 72 -140 L 96 -131 L 72 -122 Z','#f0a13c',{blur:3});
 cut(c,el(68,-112,7,11),'#dd4f45',{blur:3});
 if(eyes==='open'){c.fillStyle=INK;c.fill(el(56,-138+look*2,4.8));c.fillStyle='#fff';c.fill(el(57.6,-140+look*2,1.6))}else pen(c,eyes==='shut'?'M 49 -139 Q 55 -133 61 -139':'M 49 -135 Q 55 -143 61 -135',3);
 c.fillStyle='rgba(238,110,100,.3)';c.fill(el(48,-124,7,4.6));
 cut(c,'M -48 -78 C -30 -92 14 -84 22 -60 C 10 -36 -30 -34 -46 -52 C -54 -60 -54 -70 -48 -78 Z','#f0dcbc',{blur:4,a:.22});},rot,flip)}
// A paper music note.
function note(c,x,y,s,col,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
 const p=new Path2D();p.ellipse(0,0,10,7.4,-.35,0,6.2832);p.moveTo(6,-2);p.lineTo(6,-38);p.lineTo(10.5,-38);p.lineTo(10.5,-2);p.closePath();
 p.moveTo(8,-38);p.bezierCurveTo(12,-28,24,-28,22,-12);p.bezierCurveTo(19,-20,12,-22,9,-24);p.closePath();
 pf(c,p,col,{blur:4,ox:1,oy:2,a:.3,sc:'35,30,40'});c.restore()}

// ---------- the five birds of 《叽叽叽，来了几只？》 ----------
const FLOCK=[
 {col:'#4c8fc6',dk:'#346a9e',belly:'#fdebcf',s:1.5},              // 1 · the blue bird of the fox books
 {col:'#f2bf41',dk:'#cf9226',belly:'#fff6dc',s:1.5,crest:1},      // 2
 {col:'#dd604d',dk:'#b0443a',belly:'#ffe6d6',s:1.5},              // 3
 {col:'#8d76c0',dk:'#6a569b',belly:'#efe7f8',s:1.5,crest:1},      // 4
 {col:'#f0a0b4',dk:'#d4758f',belly:'#fff1ef',s:.92,beak:'#e8823c'},// 5 · the smallest
];
const SH={blur:5,ox:1.5,oy:2.5,a:.32,sc:'35,30,40'};
function crest(c,b){pf(c,new Path2D('M 10 -53 C 4 -62 -4 -66 -10 -65 C -6 -60 -2 -56 2 -50 Z M 15 -55 C 12 -66 6 -72 0 -74 C 2 -66 4 -60 8 -53 Z'),b.dk,SH)}
// Asleep: a round ball of feathers, eye shut, beak tucked in.
function asleep(c,i,x,y,{s=1,rot=0}={}){const b=FLOCK[i],dim=q=>mixc(q,'#26305f',.18),sh={...SH,sc:'5,8,25',a:.45};
 c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
 pf(c,new Path2D('M -18 -16 C -30 -16 -40 -8 -46 0 C -36 3 -24 0 -14 -6 Z'),dim(b.dk),sh);
 if(b.crest){c.save();c.translate(-6,4);crest(c,{dk:dim(b.dk)});c.restore()}
 const body=P(circ(0,-24,26,48));pf(c,body,dim(b.col),sh);
 c.save();c.clip(body);pf(c,new Path2D('M -12 6 C -8 -18 12 -26 30 -20 L 34 8 Z'),dim(b.belly),{...sh,blur:3,a:.25});c.restore();
 pf(c,new Path2D('M -20 -30 C -14 -42 4 -40 6 -26 C 4 -12 -12 -8 -22 -14 Z'),dim(b.dk),sh);
 pf(c,new Path2D('M 20 -29 L 32 -23 L 20 -19 Z'),dim(b.beak||'#f2a541'),{...sh,blur:2});
 c.strokeStyle='#2a2028';c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.arc(12,-32,4.6,.35,2.8);c.stroke();
 c.restore()}
