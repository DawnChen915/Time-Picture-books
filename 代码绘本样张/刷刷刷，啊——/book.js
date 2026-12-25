// id: brush-teeth | title: 刷刷刷，啊——
/* Brushing teeth. Two teeth, four big teeth, so many teeth, no teeth at all.
   The numbers are fixed: the rabbit always has 2, the hippo 4, the crocodile 9 above and 9 below, the bird none.
   Not in the words: the blue bird watches from the window sill from page 1, with its own tiny toothbrush. */

const CT=742; // top of the counter; everybody stands behind it
const TEETH='#fffdf6',MOUTH='#8e2f36',TONGUE='#ee8b8b',WATER=['#bfe2ee','#9fd0e4','#d9f0f6'];
// ---------- the bathroom ----------
function room(c,{win=true,winX=1330,lamp=true}={}){
 sky(c,[[0,'#f3dcb6'],[1,'#f8e8cc']],0,H);
 cut(c,`M -20 430 L ${W+20} 430 L ${W+20} ${H+20} L -20 ${H+20} Z`,'#7fb9b6',{blur:8,a:.2});
 for(let r=0;r<5;r++)for(let i=-1;i<W/92+1;i++){const x=i*92+(r%2)*46,y=446+r*78;cut(c,`M ${x+5} ${y} h 80 q 5 0 5 5 v 58 q 0 5 -5 5 h -80 q -5 0 -5 -5 v -58 q 0 -5 5 -5 Z`,mixc('#a6d3cd','#8fc4c0',R()),{blur:2,ox:.8,oy:1.4,a:.16})}
 cut(c,`M -20 418 h ${W+40} v 22 h ${-W-40} Z`,'#fdf3e0',{blur:6});
 if(lamp){glow(c,W*.36,40,20,520,'#fff3c8',.6)}
 if(win){at(c,winX,210,1,()=>{cut(c,'M -118 -128 h 236 v 256 h -236 Z','#fdf3e0',{blur:10,oy:5});cut(c,'M -102 -112 h 204 v 224 h -204 Z','#26336c',{blur:2,a:.1});
  within(c,'M -102 -112 h 204 v 224 h -204 Z',()=>{glow(c,38,-44,10,110,'#dfe6ff',.3);cut(c,P(crescent(38,-44,34,-.4)),'#fdf0c4',{blur:6});for(const[x,y,r]of[[-64,-70,9],[-34,-10,6],[-76,30,7],[74,30,7]]){const p=new Path2D();star5(p,x,y,r);cut(c,p,'#fbe9a8',{blur:4})}});
  cut(c,'M -5 -112 h 10 v 224 h -10 Z','#fdf3e0',{blur:3});cut(c,'M -102 -8 h 204 v 10 h -204 Z','#fdf3e0',{blur:3});cut(c,'M -136 122 h 272 v 20 h -272 Z','#fdf3e0',{blur:6})})}}
function counter(c,{tap=null,y=CT}={}){cut(c,`M -20 ${y} h ${W+40} v 34 h ${-W-40} Z`,'#fffaf0',{blur:12,oy:-3,a:.3});cut(c,`M -20 ${y+34} h ${W+40} v ${H-y} h ${-W-40} Z`,'#e9c9a0',{blur:5,oy:-1,a:.2});
 for(let x=60;x<W;x+=370){cut(c,`M ${x} ${y+58} h 300 v ${H-y} h -300 Z`,'#dfb98a',{blur:4,a:.2});cut(c,el(x+150,y+84,11),'#fffaf0',{blur:3})}}
function cup(c,x,y,col='#f3a04a',s=1){at(c,x,y,s,()=>{cut(c,'M -34 -74 L 34 -74 L 28 0 L -28 0 Z',col,{blur:7});cut(c,el(0,-74,34,8),shade(col,-.18),{blur:2,a:.2})})}
// A toothbrush: (x,y) is the head, the handle runs off in direction rot (0 = to the right).
function brush(c,x,y,s,rot,col,{foam=false}={}){at(c,x,y,s,()=>{limb(c,'M -4 0 L 128 0',11,col,{blur:4});cut(c,'M -28 -9 h 44 q 4 0 4 4 v 9 h -52 v -9 q 0 -4 4 -4 Z',col,{blur:3});for(let i=0;i<6;i++)cut(c,`M ${-30+i*8} 4 h 6 v 16 h -6 Z`,i%2?'#fffdf6':'#cfe6f2',{blur:1.5,a:.2});if(foam)suds(c,-8,20,1)},rot)}
const suds=(c,x,y,s)=>{for(const[a,b,r]of[[-18,0,12],[0,5,15],[18,0,11],[-7,-9,10],[10,-8,9],[28,8,6],[-29,8,7]])cut(c,el(x+a*s,y+b*s,r*s),'#fffefa',{blur:3,a:.2})};
const twinkle=(c,x,y,r)=>{const p=new Path2D();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r*.28:r;i?p.lineTo(x+Math.sin(a)*rr,y-Math.cos(a)*rr):p.moveTo(x,y-rr)}p.closePath();cut(c,p,'#fffbe0',{blur:6,a:.35,sc:'190,140,40'})};

// ---------- mouths with teeth: drawn as the front of the head, so they tilt with it ----------
const tooth1=(c,x,y,w,h,up)=>cut(c,`M ${x-w/2} ${y} h ${w} v ${up?-h+4:h-4} q 0 ${up?-4:4} -4 ${up?-4:4} h ${-w+8} q -4 0 -4 ${up?4:-4} Z`,TEETH,{blur:1.5,a:.22});
const RT={mouth:'none',front(c){const p=new Path2D('M -19 -117 Q 0 -111 19 -117 C 22 -82 -22 -82 -19 -117 Z');cut(c,p,MOUTH,{blur:2});within(c,p,()=>{c.fillStyle=TONGUE;c.fill(el(0,-92,13,8));tooth1(c,-5.6,-117,10.4,17);tooth1(c,5.6,-117,10.4,17)})}};
const HT={front(c){const p=new Path2D('M -50 -112 Q 0 -104 50 -112 C 60 -48 -60 -48 -50 -112 Z');cut(c,p,MOUTH,{blur:3});within(c,p,()=>{c.fillStyle=TONGUE;c.fill(el(0,-72,24,14));for(const x of[-25,25])tooth1(c,x,-112,19,24);for(const x of[-22,22])tooth1(c,x,-58,17,24,true)})}};
const rabbit=(c,o)=>critter(c,{kind:'rabbit',...o,...(o.teeth?{mouth:'none',pal:RT}:{})});
const hippo=(c,o)=>critter(c,{kind:'hippo',...o,...(o.teeth?{mouth:'none',pal:HT}:{})});
// The crocodile sits up; its head is in profile and faces right. gape: how far the jaws are open, 0 to 1. jaws(c) draws what is in its mouth.
function croc(c,{x,y,s=1,gape=1,eyes='open',R=[62,-70],puff=false,inMouth,hold,rot=0,flip=false}={}){at(c,x,y,s,()=>{
 const g='#6aa86c',dk='#4d8a57',lt='#e7e8b4';
 cut(c,BODY,g);within(c,BODY,()=>{cut(c,el(16,-40,34,44),lt,{blur:3,a:.16});for(const t of[-66,-48,-30,-12])pen(c,`M -12 ${t} Q 16 ${t+7} 46 ${t}`,2,'rgba(90,110,60,.28)')});
 both(sd=>{cut(c,el(sd*30+6,-10,25,12),dk)});
 for(const[a,b]of[[-50,-150],[-54,-122],[-52,-92],[-54,-62]])cut(c,`M ${a+8} ${b-14} L ${a-14} ${b} L ${a+8} ${b+13} Z`,dk,{blur:3});
 cut(c,'M -46 -160 C -46 -196 0 -204 26 -190 L 34 -120 C 30 -96 -40 -90 -46 -120 Z',g);
 const up=-.36*gape,dn=.34*gape,px=6,py=-144,tip=(a,l,k)=>[px+Math.cos(a)*l-Math.sin(a)*k,py+Math.sin(a)*l+Math.cos(a)*k];
 if(gape>.1){const a=tip(up,150,-4),b=tip(dn,146,4);cut(c,`M ${px-6} ${py} L ${a} L ${b} Z`,MOUTH,{blur:2,a:.2});within(c,`M ${px-6} ${py} L ${a} L ${b} Z`,()=>{c.fillStyle=TONGUE;const t=tip(dn,64,-14);c.fill(el(t[0],t[1],62,15,dn))})}
 if(inMouth)inMouth(c);
 at(c,px,py,1,()=>{for(let i=0;i<9;i++)cut(c,`M ${24+i*16} -3 l 14 0 l -7 -18 Z`,TEETH,{blur:1.5,a:.25});cut(c,'M -30 -6 L 168 -4 C 186 0 184 24 166 26 C 110 36 20 44 -26 34 Z',g);cut(c,'M -20 16 C 40 24 120 18 172 12 C 178 22 172 26 166 26 C 110 36 20 44 -22 34 Z',lt,{blur:2,a:.12})},dn);
 at(c,px,py,1,()=>{for(let i=0;i<9;i++)cut(c,`M ${22+i*16} 1 l 14 0 l -7 ${gape>.1?19:11} Z`,TEETH,{blur:1.5,a:.25});cut(c,'M -34 -46 C 30 -50 60 -30 110 -30 C 130 -42 166 -44 176 -24 C 184 -6 178 4 166 4 L -20 4 Z',g);c.fillStyle='#3d6a46';c.fill(el(158,-26,5,3.6))},up);
 cut(c,el(14,-194,20),g);cut(c,el(16,-194,13),'#fffdf4',{blur:2,a:.2});if(eyes==='open'){c.fillStyle='#2c2420';c.fill(el(19,-193,7.4));c.fillStyle='#fff';c.fill(el(21.5,-196,2.5))}else{cut(c,el(16,-194,14),g,{blur:1,a:.1});pen(c,eyes==='shut'?'M 7 -196 Q 16 -187 25 -196':'M 7 -189 Q 16 -200 25 -189',3.4)}
 c.fillStyle='rgba(238,110,100,.32)';c.fill(el(4,-160,10,7));if(puff)cut(c,el(34,-138,30,25),g,{blur:4,a:.24});
 if(hold)hold(c);
 limb(c,`M 26 -84 Q 44 -64 ${R[0]} ${R[1]}`,18,g)},rot,flip)}
// The bird, big enough to look into: nothing in there but a tongue.
function bird1(c,x,y,s,o={}){if(o.open)at(c,x,y,s,()=>{c.fillStyle='#d8605f';c.fill(new Path2D('M 24 -47 L 40 -46.5 L 37 -36.5 L 24 -35 Z'));c.fillStyle='#f5a7a4';c.fill(el(33,-39.6,4.5,1.7,.12))},0,o.flip);birdie(c,x,y,s,o)}

const RB='#e9664a',HB='#6d8fb8',CB='#f3b33e',BB='#4c8fc6';
const sill=(c,o={})=>{birdie(c,1300,334,1.5,{flip:true,...o});brush(c,1236,282,.36,.5,BB)};

// Brushing: the head of the brush in the mouth, the paw round the end of the handle.
const RBRUSH=c=>{brush(c,24,-103,.72,-.12,RB);suds(c,20,-94,.5);limb(c,'M 40 -66 Q 112 -44 104 -108',21,KIND.rabbit.fur)};
const HBRUSH=c=>{brush(c,44,-88,.82,-.16,HB);suds(c,40,-76,.55);limb(c,'M 40 -62 Q 142 -36 138 -100',22,KIND.hippo.fur)};
// 1 · the bathroom, four toothbrushes of four sizes
function page1(c){room(c);sill(c);counter(c);
 const stand=(x,s,col,cc)=>{brush(c,x+14*s,CT-196*s,1.5*s,1.62,col);cup(c,x,CT+14,cc,1.5*s)};
 stand(330,.86,RB,'#fdf0d2');stand(620,1.24,HB,'#fdf0d2');stand(960,1.02,CB,'#fdf0d2');stand(1180,.42,BB,'#fdf0d2')}
// 2 · the rabbit: two teeth
function page2(c){room(c);sill(c);hippo(c,{x:1580,y:862,s:2.6,look:[-.8,.1],L:null,R:null});
 rabbit(c,{x:740,y:890,s:3.1,teeth:true,eyes:'happy',L:null,R:null,hold:RBRUSH});counter(c);cup(c,350,CT+14,'#fdf0d2',1.3)}
// 3 · the hippo: four big ones
function page3(c){room(c,{winX:220});birdie(c,190,334,1.5,{});brush(c,254,282,.36,2.7,BB);
 croc(c,{x:1790,y:872,s:2.4,gape:0,flip:true});
 rabbit(c,{x:330,y:834,s:2,eyes:'happy',look:[.6,0]});
 hippo(c,{x:850,y:898,s:3.35,teeth:true,eyes:'happy',L:null,R:null,hold:HBRUSH});counter(c)}
// 4 · the crocodile: so many
function page4(c){room(c,{winX:250});birdie(c,220,334,1.5,{});brush(c,284,282,.36,2.7,BB);
 croc(c,{x:600,y:926,s:3.35,R:[84,-64],hold:c=>{brush(c,96,-128,.62,1.95,CB,{});suds(c,92,-124,.5)}});counter(c)}
// 5 · still not done: the friends climb in and help. On top, below, inside, outside.
function page5(c){room(c,{win:false});
 croc(c,{x:330,y:1330,s:5.4,R:[60,-60],eyes:'happy',inMouth:c=>rabbit(c,{x:92,y:-104,s:.3,rot:.1,look:[0,-.8],L:[-30,-50],R:[52,-138],hold:c=>brush(c,60,-196,.72,1.72,RB)})});
 birdie(c,930,196,1.9,{flip:true});brush(c,858,150,.46,.4,BB);
 hippo(c,{x:1440,y:912,s:2.35,look:[-.8,.1],L:[-78,-66],R:null,front:true,hold:c=>{brush(c,-134,-72,.72,.06,HB);suds(c,-138,-60,.6);limb(c,'M -60 -72 L -78 -66',21,KIND.hippo.fur)}});counter(c,{y:800})}
// 6 · the bird: none
function page6(c){room(c,{win:false});
 rabbit(c,{x:290,y:850,s:2.4,eyes:'wide',mouth:'o',look:[.6,-.1],tilt:.08,L:null,R:null});hippo(c,{x:1340,y:859,s:2.6,eyes:'wide',mouth:'o',look:[-.7,-.1],tilt:-.06,L:null,R:null});counter(c);
 bird1(c,730,CT-6,6.4,{open:true})}
const mug=(c,x,y,s,col)=>at(c,x,y,s,()=>{cut(c,'M -24 -50 L 24 -50 L 20 0 L -20 0 Z',col,{blur:4})});
const PUFF=k=>({mouth:'none',front(c){both(sd=>cut(c,el(sd*32,-116,19,17),KIND[k].fur,{blur:3,a:.2}));cut(c,el(0,-108,5,4),MOUTH,{blur:1})}});
// 7 · everyone rinses, cheeks full
function page7(c){room(c,{win:false});
 critter(c,{kind:'rabbit',x:230,y:838,s:2.1,eyes:'shut',cheeks:false,...{mouth:'none',pal:PUFF('rabbit')},L:null,R:[60,-60],hold:c=>mug(c,60,-52,.8,RB)});
 critter(c,{kind:'hippo',x:590,y:850,s:2.35,eyes:'shut',cheeks:false,mouth:'none',pal:{front(c){both(sd=>cut(c,el(sd*52,-112,25,23),'#c3bbd6',{blur:3,a:.2}));cut(c,el(0,-100,6,5),MOUTH,{blur:1})}},L:null,R:[62,-56],hold:c=>mug(c,62,-48,.9,HB)});
 croc(c,{x:960,y:858,s:2.1,gape:0,puff:true,eyes:'shut',R:[66,-76],hold:c=>mug(c,76,-62,.8,CB)});
 counter(c);birdie(c,1470,CT-4,2.8,{});cut(c,el(1470+20*2.8,CT-4-35*2.8,26,22),'#4c8fc6',{blur:4,a:.24});cup(c,1560,CT+12,BB,.6);
 for(const[x,y,r]of[[330,430,15],[362,388,10],[732,470,17],[772,420,11],[1392,486,14],[1424,442,9],[1530,520,11],[1556,484,7]]){cut(c,el(x,y,r),'#d9f0f6',{blur:4,a:.2});c.fillStyle='rgba(255,255,255,.8)';c.fill(el(x-r*.3,y-r*.35,r*.25))}}
// a jet of water from (x,y) along a curve, wide at the far end
function jet(c,q,w0,w1,col){const u=[],d=[];q.forEach((p,i)=>{const a=q[Math.min(i+1,q.length-1)],b=q[Math.max(i-1,0)],t=Math.atan2(a[1]-b[1],a[0]-b[0]),h=lerp(w0,w1,i/(q.length-1));u.push([p[0]+Math.sin(t)*h,p[1]-Math.cos(t)*h]);d.push([p[0]-Math.sin(t)*h,p[1]+Math.cos(t)*h])});cut(c,P([u.concat(d.reverse())]),col,{blur:6,a:.22})}
// 8 · all at once (4:3, full page; the word goes over the bottom third)
function page8(c){room(c,{win:false,lamp:false});
 const j=(d,w0,w1,col)=>jet(c,sample(d,8)[0],w0,w1,col);
 critter(c,{kind:'rabbit',x:170,y:722,s:1.75,eyes:'tight',mouth:'o',L:[-60,-100],R:[60,-100]});
 critter(c,{kind:'hippo',x:1010,y:734,s:2,eyes:'tight',mouth:'o',L:[-66,-104],R:[66,-104]});
 croc(c,{x:450,y:728,s:1.75,gape:.28,eyes:'happy',R:[70,-84]});
 j('M 172 528 C 200 380 280 170 450 80',7,34,WATER[1]);j('M 172 528 C 230 420 290 300 390 240',6,24,WATER[0]);
 j('M 752 470 C 800 360 760 190 640 90',8,38,WATER[1]);j('M 752 470 C 830 380 880 290 870 170',7,26,WATER[2]);
 j('M 1006 540 C 980 400 900 230 760 120',9,42,WATER[0]);j('M 1006 540 C 1010 400 1040 260 1100 150',8,30,WATER[1]);
 for(let i=0;i<46;i++){const x=rnd(120,1120),y=rnd(20,300),r=rnd(8,22);at(c,x,y,r/16,()=>cut(c,'M 0 -20 C 12 -2 13 8 0 12 C -13 8 -12 -2 0 -20 Z',pick(WATER),{blur:4,a:.24}),rnd(-1,1))}
 counter(c,{y:640});birdie(c,620,640,1.7,{open:true});j('M 690 568 C 740 540 800 500 850 430',3,12,WATER[2])}
// 9 · open wide: two, four, so many — and a beak
function page9(c){room(c,{win:false});
 rabbit(c,{x:240,y:845,s:2.2,teeth:true,eyes:'happy',L:null,R:null});hippo(c,{x:620,y:852,s:2.45,teeth:true,eyes:'happy',L:null,R:null});croc(c,{x:940,y:860,s:2.1,eyes:'happy',R:[62,-56]});
 counter(c);bird1(c,1480,CT-4,2.4,{open:true});
 for(const[x,y,r]of[[300,640,22],[178,560,15],[730,610,24],[500,660,17],[1360,440,24],[1290,360,16],[1190,680,18]])twinkle(c,x,y,r)}
// 10 · a mirror for whoever is reading
function page10(c){room(c,{win:false});
 cut(c,el(800,380,300,312),'#d9a867',{blur:16,oy:7,a:.36});cut(c,el(800,380,268,280),'#d5ecee',{blur:4,a:.24});within(c,el(800,380,268,280),()=>{c.fillStyle='rgba(255,255,255,.55)';c.fill(new Path2D('M 610 520 L 850 80 L 920 80 L 680 560 Z'));c.fill(new Path2D('M 730 600 L 990 130 L 1012 150 L 756 630 Z'))});
 rabbit(c,{x:240,y:848,s:2.3,teeth:true,tilt:.1,look:[.5,0],L:null,R:[76,-120]});hippo(c,{x:1390,y:852,s:2.4,eyes:'happy',tilt:-.08,L:[-80,-116],R:null});
 counter(c);brush(c,812,CT-196,1.5,1.62,'#e9664a');cup(c,800,CT+14,'#fdf0d2',1.45);birdie(c,1010,CT-4,2,{flip:true})}
// Cover (4:3): the crocodile and the rabbit brushing. The title goes over the bottom quarter.
function cover(c){room(c,{winX:560});
 rabbit(c,{x:210,y:784,s:2.3,teeth:true,eyes:'happy',L:null,R:null,hold:RBRUSH});
 croc(c,{x:640,y:812,s:2.5,R:[84,-64],hold:c=>{brush(c,96,-128,.62,1.95,CB);suds(c,92,-124,.5)}});counter(c,{y:676})}

// ---------- the book ----------
const INDOOR={grain:.28,mottle:.06,vig:.2};
const BOOK=[{name:'cover',w:1200,paint:cover,seed:12,fin:INDOOR},
 ...[page1,page2,page3,page4,page5,page6,page7].map((paint,i)=>({name:`p0${i+1}`,w:1600,paint,seed:818,fin:INDOOR})),
 {name:'p08',w:1200,paint:page8,seed:19,fin:INDOOR},{name:'p09',w:1600,paint:page9,seed:818,fin:INDOOR},{name:'p10',w:1600,paint:page10,seed:818,fin:INDOOR}];
