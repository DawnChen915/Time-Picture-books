// id: knock-knock-potty | title: 咚咚咚，好了吗？
/* Going to the toilet. The house is cut open: the bathroom on the left, the hall on the right, one wall between them.
   Little bear sits on the left the whole time; the queue on the right grows by one a page, and the rabbit does the knocking.
   Not in the words: the snail comes in at the right edge on page 3 and is still on its way on the last page. */

const FL=780,WX=770,UP=42;                                           // floor line, the wall between the two rooms
const WATER1='#9fd0e4',DROP='M 0 -20 C 12 -2 13 8 0 12 C -13 8 -12 -2 0 -20 Z',TOP='#f0c04a',PANTS='#6d8fb8',PORC='#fffaf0';
// ---------- the rooms ----------
function bathroom(c,x0,x1){within(c,`M ${x0} -10 H ${x1} V ${H+60} H ${x0} Z`,()=>{
 c.fillStyle='#cfe4e6';c.fillRect(x0,0,x1-x0,H);
 cut(c,`M ${x0-20} 400 H ${x1+20} V ${H} H ${x0-20} Z`,'#8fbfc8',{blur:6,a:.16});
 for(let r=0;r<5;r++)for(let x=x0-80+(r%2)*43;x<x1+80;x+=86)cut(c,`M ${x+4} ${412+r*76} h 76 q 4 0 4 4 v 60 q 0 4 -4 4 h -76 q -4 0 -4 -4 v -60 q 0 -4 4 -4 Z`,mixc('#b3d9dd','#9fcbd3',R()),{blur:2,ox:.8,oy:1.3,a:.15});
 cut(c,`M ${x0-20} 388 H ${x1+20} v 20 H ${x0-20} Z`,PORC,{blur:5});
 cut(c,`M ${x0-20} ${FL} H ${x1+20} V ${H+60} H ${x0-20} Z`,'#e9d6b6',{blur:8,oy:-2,a:.22})})}
function hall(c,x0,x1){within(c,`M ${x0} -10 H ${x1} V ${H+60} H ${x0} Z`,()=>{
 c.fillStyle='#f6dfb8';c.fillRect(x0,0,x1-x0,H);for(let x=x0+20;x<x1;x+=92)cut(c,`M ${x} -10 h 40 V ${H+60} h -40 Z`,'#f9e8c9',{blur:2,a:.08});
 cut(c,`M ${x0-20} ${FL-52} H ${x1+20} v 60 H ${x0-20} Z`,PORC,{blur:5});cut(c,`M ${x0-20} ${FL} H ${x1+20} V ${H+60} H ${x0-20} Z`,'#c98f5c',{blur:8,oy:-2,a:.25});
 for(let i=0;i<4;i++)pen(c,`M ${x0} ${FL+34+i*38} H ${x1}`,2,'rgba(110,65,35,.25)')})}
// a framed paper picture on the wall
const frame=(c,x,y,w,h,f)=>at(c,x,y,1,()=>{cut(c,`M ${-w/2} ${-h/2} h ${w} v ${h} h ${-w} Z`,'#b57a48',{blur:8});cut(c,`M ${-w/2+12} ${-h/2+12} h ${w-24} v ${h-24} h ${-w+24} Z`,'#fdf3e0',{blur:2});f()});
const picHeart=c=>cut(c,'M 0 34 C -56 -4 -40 -52 -6 -36 Q 0 -30 0 -24 Q 0 -30 6 -36 C 40 -52 56 -4 0 34 Z','#e8736a',{blur:3});
// The wall between, seen from the side; open: the door stands open, only the piece above it is left.
function wall(c,open=false){cut(c,open?`M ${WX-20} -20 h 40 V 300 h -40 Z`:`M ${WX-20} -20 h 40 V ${FL+8} h -40 Z`,'#fdf3e0',{blur:12,ox:4,a:.36});
 if(!open){cut(c,`M ${WX-13} 300 h 26 V ${FL+4} h -26 Z`,'#c4773f',{blur:4});for(const sd of[-1,1])cut(c,el(WX+sd*22,560,10,13),'#f3c95c',{blur:3})}
 cut(c,`M ${WX-30} 282 h 60 v 20 h -60 Z`,'#c4773f',{blur:4})}
const roll=(c,x,y,s=1)=>at(c,x,y,s,()=>{cut(c,'M -30 -30 L 30 -30 L 30 58 L 20 50 L 10 58 L 0 50 L -10 58 L -20 50 L -30 58 Z','#fffdf6',{blur:5});cut(c,el(0,-30,31,24),'#fffdf6',{blur:4});cut(c,el(0,-30,9,7),'#c9a57a',{blur:1})});

// ---------- the little toilet, front view, standing on (x,y) ----------
function loo(c,x,y,s,{part,open=false}={}){at(c,x,y,s,()=>{
 if(part!=='front'){cut(c,'M -60 -186 h 120 q 6 0 6 6 v 92 h -132 v -92 q 0 -6 6 -6 Z',PORC,{blur:8});cut(c,'M -68 -200 h 136 q 6 0 6 7 v 11 h -148 v -11 q 0 -7 6 -7 Z',PORC,{blur:5});cut(c,el(0,-203,17,6),'#7fb0cf',{blur:3});
  if(open){cut(c,el(0,-118,62,52),'#f3e9d8',{blur:5})}
  cut(c,el(0,-66,76,24),PORC,{blur:6});cut(c,el(0,-66,56,15),open?'#8fc8de':'#d8cbb6',{blur:2,a:.15})}
 if(part!=='back')cut(c,'M -76 -64 C -60 -44 60 -44 76 -64 C 74 -22 46 -20 40 0 L -40 0 C -46 -20 -74 -22 -76 -64 Z',PORC,{blur:8,oy:4})})}
// Little bear on it: jumper on, trousers round the ankles.
function seated(c,x,y,s,o={}){loo(c,x,y,s,{part:'back'});
 critter(c,{kind:o.kind||'bear',x,y:y-52*s,s,pose:'bust',top:o.kind?null:TOP,L:[-46,-40],R:[46,-40],tail:false,...o});
 loo(c,x,y,s,{part:'front'});const k={...KIND[o.kind||'bear']};
 at(c,x,y,s,()=>{both(sd=>{limb(c,`M ${sd*34} -66 Q ${sd*52} -46 ${sd*42} -18`,27,k.fur)});if(!o.kind)cut(c,'M -62 -30 C -30 -20 30 -20 62 -30 C 72 -16 66 -4 56 -4 L -56 -4 C -66 -4 -72 -16 -62 -30 Z',PANTS,{blur:5});both(sd=>{cut(c,el(sd*43,-6,24,12),k.foot||k.fur);cut(c,el(sd*44,-5,10,6),k.belly,{blur:2,a:.15})})})}
// Somebody who really has to go: knees together, paws in front.
const urgent=(c,kind,x,s,o={})=>{groundShadow(c,x,FL+26,82*s,'#6b3f22',.28);critter(c,{kind,x,y:FL+24,s,pose:'stand',eyes:'open',mouth:'wobble',look:[-.7,0],L:[-11,-32],R:[11,-32],...o})};
const knock=(c,x,y)=>{for(const a of[-2.5,-3.14,-3.78])pen(c,`M ${x+Math.cos(a)*20} ${y+Math.sin(a)*20} L ${x+Math.cos(a)*42} ${y+Math.sin(a)*42}`,7,'#e9664a')};
const KN=[-56,-104];

function cutaway(c,{open=false,paper=true}={}){bathroom(c,-10,WX);hall(c,WX,W+10);if(paper)roll(c,150,520,.95);frame(c,1360,210,170,150,()=>picHeart(c));frame(c,170,176,150,170,()=>{at(c,-6,36,.62,()=>duck(c,{x:0,y:0,s:.7}))});wall(c,open)}
const BR=c=>groundShadow(c,420,FL+30,170,'#7a6a4a',.25);

// 1 · a rumbling tummy
function page1(c){hall(c,-10,W+10);frame(c,300,230,190,170,()=>picHeart(c));frame(c,620,200,150,170,()=>{at(c,-6,36,.62,()=>duck(c,{x:0,y:0,s:.7}))});
 // the bathroom door, with a little toilet cut out of it
 cut(c,`M 1030 170 h 330 V ${FL+6} h -330 Z`,PORC,{blur:10,oy:4});cut(c,`M 1052 194 h 286 V ${FL+4} h -286 Z`,'#c4773f',{blur:5});cut(c,`M 1086 520 h 218 v 210 h -218 Z`,'#b56a35',{blur:3,a:.2});cut(c,el(1195,340,82),'#fdf3e0',{blur:5});loo(c,1195,388,.5,{open:true});cut(c,el(1310,500,13),'#f3c95c',{blur:4});
 cut(c,el(560,FL+66,360,44),'#e9a08c',{blur:6});cut(c,el(560,FL+64,300,32),'#f3bfae',{blur:3,a:.14});
 critter(c,{kind:'bear',x:560,y:FL+64,s:2.35,pose:'stand',top:TOP,pants:PANTS,eyes:'wide',mouth:'wobble',look:[.5,.2],L:[-15,-50],R:[17,-46]});
 for(const[x,y,r]of[[404,600,0],[718,604,0]])pen(c,`M ${x} ${y-34} q 18 12 0 24 q -18 12 0 24 q 18 12 0 24`,7,'#e9664a')}
// 2 · trousers down, sit down
function page2(c){bathroom(c,-10,W+10);roll(c,1130,480,1.4);frame(c,330,190,190,170,()=>{at(c,-8,42,.75,()=>duck(c,{x:0,y:0,s:.7}))});cut(c,el(800,FL+70,330,40),'#7fb0cf',{blur:6});cut(c,el(800,FL+68,280,29),'#a9cfe2',{blur:3,a:.14});
 seated(c,800,FL+58,2.55,{eyes:'open',mouth:'smile',look:[.3,-.2]})}
// 3–5 · the queue
function page3(c){cutaway(c);BR(c);seated(c,420,FL+36,1.72,{look:[.8,0],mouth:'o'});urgent(c,'rabbit',930,1.5,{L:KN,R:[10,-34]});knock(c,838,632);snail(c,{x:1572,y:FL+106,s:.85,flip:true})}
function book1(c){cut(c,'M -46 -62 L 0 -54 L 46 -62 L 46 -8 L 0 0 L -46 -8 Z','#e2783a',{blur:5});cut(c,'M -40 -58 L 0 -50 L 40 -58 L 40 -13 L 0 -5 L -40 -13 Z','#fdf3e0',{blur:2});pen(c,'M 0 -50 V -5',2,'rgba(90,60,40,.4)');cut(c,el(-20,-34,9),'#f3a04a',{blur:1});cut(c,'M 10 -18 L 20 -42 L 32 -18 Z','#86b97c',{blur:1})}
function page4(c){cutaway(c);BR(c);seated(c,420,FL+36,1.72,{look:[0,.6],L:[-44,-58],R:[44,-58],hold:c=>book1(c)});urgent(c,'rabbit',930,1.5,{L:KN,R:[10,-34],eyes:'tight'});knock(c,838,632);urgent(c,'squirrel',1180,1.45);snail(c,{x:1530,y:FL+106,s:.85,flip:true})}
function page5(c){cutaway(c);BR(c);seated(c,420,FL+36,1.72,{eyes:'shut',mouth:'flat'});urgent(c,'rabbit',930,1.5,{L:KN,R:[10,-34],eyes:'tight',mouth:'o'});knock(c,838,632);urgent(c,'squirrel',1150,1.45,{eyes:'tight',rot:.03});urgent(c,'fox',1410,1.45,{rot:-.03,look:[-.7,-.3]});snail(c,{x:1486,y:FL+106,s:.85,flip:true})}
// 6 · no hurry: very close, everybody listening at the wall
function page6(c){bathroom(c,-10,1180);hall(c,1180,W+10);
 seated(c,560,FL+240,3.5,{eyes:'tight',mouth:'wobble',L:[-50,-46],R:[50,-46]});
 for(const[x,y,r]of[[318,246,.5],[806,240,-.5]])at(c,x,y,1.7,()=>cut(c,DROP,WATER1,{blur:3}),r);
 critter(c,{kind:'fox',x:1400,y:951,s:1.6,eyes:'open',look:[-.8,0],mouth:'o',tilt:-.16,L:[-60,-96],R:null});critter(c,{kind:'squirrel',x:1380,y:684,s:1.5,eyes:'wide',look:[-.7,0],mouth:'o',tilt:-.16,L:[-60,-96],R:null});critter(c,{kind:'rabbit',x:1390,y:424,s:1.5,eyes:'wide',look:[-.7,0],mouth:'o',tilt:-.16,L:[-60,-96],R:null});
 cut(c,`M 1160 -20 h 40 V ${H+20} h -40 Z`,'#fdf3e0',{blur:12,ox:4,a:.36})}
// 7 · plop (4:3, full page; the word goes over the bottom third)
function page7(c){sky(c,[[0,'#f9d98c'],[1,'#fbeac0']],0,H);
 c.save();c.translate(600,430);for(let i=0;i<20;i++){const a=i/20*6.2832,p=new Path2D();p.moveTo(0,0);p.lineTo(Math.cos(a-.078)*950,Math.sin(a-.078)*950);p.lineTo(Math.cos(a+.078)*950,Math.sin(a+.078)*950);p.closePath();pf(c,p,'#fdf0c9',{blur:4,a:.08})}c.restore();
 cut(c,`M -20 646 H ${W+20} V ${H+20} H -20 Z`,'#7fb0cf',{blur:10,oy:-3,a:.26});
 for(let i=0;i<22;i++){const sd=i%2?1:-1,x=600+sd*rnd(190,480),y=rnd(150,560);at(c,x,y,rnd(.8,1.7),()=>cut(c,'M 0 -20 C 12 -2 13 8 0 12 C -13 8 -12 -2 0 -20 Z',pick([WATER1,'#bfe2ee','#7fb0cf']),{blur:4}),sd*rnd(.3,1))}
 seated(c,600,672,2.35,{eyes:'happy',mouth:'big',L:[-88,-150],R:[88,-150]})}
// 8 · wipe, trousers up, flush, bye-bye
function page8(c){bathroom(c,-10,W+10);roll(c,1240,470,1.4);frame(c,300,190,170,160,()=>picHeart(c));
 loo(c,890,FL+44,2.3,{open:true});
 // the water going round, and what is being waved goodbye to
 within(c,el(890,FL+44-66*2.3,56*2.3,15*2.3),()=>{c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=5;c.lineCap='round';for(const[r,a]of[[104,.3],[70,2.4],[104,3.6]]){c.beginPath();c.ellipse(890,FL+44-66*2.3,r,r*.27,0,a,a+1.9);c.stroke()}});
 at(c,890,FL+44-70*2.3,1.15,()=>{cut(c,'M -34 10 C -44 -8 -28 -16 -22 -16 C -28 -32 -8 -36 -2 -36 C -6 -46 6 -52 10 -58 C 16 -46 14 -40 10 -36 C 26 -34 28 -20 22 -16 C 36 -14 42 2 34 10 Z','#9a6a42',{blur:4});eyePair(c,'happy',9,-13,3.4);pen(c,'M -5 -4 Q 0 1 5 -4',2.2)});
 critter(c,{kind:'bear',x:560,y:FL+62,s:2.15,pose:'stand',top:TOP,pants:PANTS,eyes:'happy',mouth:'open',L:[-80,-146],R:[152,-203],tail:false});
 for(const[x,y]of[[1090,420],[1120,560]])at(c,x,y,1.1,()=>cut(c,'M 0 -20 C 12 -2 13 8 0 12 C -13 8 -12 -2 0 -20 Z',WATER1,{blur:3}))}
// 9 · hands washed; the door opens
function page9(c){cutaway(c,{open:true,paper:false});
 cut(c,`M ${WX+14} 302 L ${WX+128} 344 L ${WX+128} ${FL+40} L ${WX+14} ${FL+6} Z`,'#c4773f',{blur:10,ox:4});cut(c,el(WX+104,590,9,12),'#f3c95c',{blur:3});
 cut(c,`M 90 ${FL-190} h 250 v 26 q -10 60 -80 62 v 142 h -90 v -142 q -70 -2 -80 -62 Z`,PORC,{blur:10});limb(c,`M 150 ${FL-194} v -62 q 0 -30 34 -30 h 10 v 20`,17,'#9fb6c2');limb(c,`M 194 ${FL-262} V ${FL-196}`,11,WATER1,{a:.1});
 critter(c,{kind:'bear',x:440,y:FL+30,s:1.85,pose:'stand',top:TOP,pants:PANTS,eyes:'happy',mouth:'big',L:[-122,-128],R:[84,-150],tail:false});
 for(const[x,y,r]of[[196,540,24],[232,560,20],[168,566,20],[214,512,15],[260,532,14],[250,470,13],[180,450,10],[300,430,9],[620,470,16],[590,494,12],[640,430,9]]){cut(c,el(x,y,r),'#f4fbfd',{blur:4,a:.22});c.fillStyle='rgba(160,205,225,.55)';c.fill(el(x+r*.2,y+r*.2,r*.5));c.fillStyle='#fff';c.fill(el(x-r*.3,y-r*.35,r*.24))}
 urgent(c,'rabbit',1010,1.5,{eyes:'wide',mouth:'open',L:[-80,-130],R:[80,-130]});urgent(c,'squirrel',1220,1.45,{eyes:'happy',mouth:'open'});urgent(c,'fox',1440,1.45,{eyes:'happy',mouth:'open'});snail(c,{x:1400,y:FL+106,s:.85,flip:true})}
// 10 · now it is the rabbit's turn, and the bear knocks
function page10(c){cutaway(c);BR(c);seated(c,420,FL+36,1.72,{kind:'rabbit',look:[.8,0],mouth:'o'});
 groundShadow(c,935,FL+26,130,'#6b3f22',.28);critter(c,{kind:'bear',x:935,y:FL+24,s:1.55,pose:'stand',top:TOP,pants:PANTS,eyes:'happy',mouth:'open',L:KN,R:[36,-46],tail:false});knock(c,838,628);urgent(c,'squirrel',1170,1.45);urgent(c,'fox',1395,1.45,{eyes:'tight'});snail(c,{x:1310,y:FL+106,s:.85,flip:true})}
// Cover (4:3): the bear on the loo, the rabbit at the door. The title goes over the bottom quarter.
function cover(c){const X=640;bathroom(c,-10,X);hall(c,X,W+10);roll(c,110,430,1);frame(c,1080,150,150,130,()=>picHeart(c));
 cut(c,`M ${X-20} -20 h 40 V ${FL-60} h -40 Z`,'#fdf3e0',{blur:12,ox:4,a:.36});cut(c,`M ${X-13} 220 h 26 V ${FL-60} h -26 Z`,'#c4773f',{blur:4});for(const sd of[-1,1])cut(c,el(X+sd*22,470,10,13),'#f3c95c',{blur:3});cut(c,`M ${X-30} 204 h 60 v 20 h -60 Z`,'#c4773f',{blur:4});
 seated(c,350,FL-60,2.05,{look:[.8,0],mouth:'o'});critter(c,{kind:'rabbit',x:850,y:FL-52,s:1.95,pose:'stand',mouth:'wobble',look:[-.7,0],L:[-62,-108],R:[10,-34]});knock(c,722,480)}

/* The site trims a page picture at the top and bottom: 30 units each, 52 on a phone when the text has three lines.
   The cutaway pages are painted UP higher, so that the snail at the bottom is never trimmed away. */
const raised=f=>c=>{c.save();c.translate(0,-UP);f(c);c.restore()};

// ---------- the book ----------
const INDOOR={grain:.28,mottle:.06,vig:.2};
const BOOK=[{name:'cover',w:1200,paint:cover,seed:12,fin:INDOOR},
 ...[page1,page2,raised(page3),raised(page4),raised(page5),page6].map((paint,i)=>({name:`p0${i+1}`,w:1600,paint,seed:919,fin:INDOOR})),
 {name:'p07',w:1200,paint:page7,seed:27,fin:INDOOR},{name:'p08',w:1600,paint:page8,seed:919,fin:INDOOR},{name:'p09',w:1600,paint:raised(page9),seed:919,fin:INDOOR},{name:'p10',w:1600,paint:raised(page10),seed:919,fin:INDOOR}];
