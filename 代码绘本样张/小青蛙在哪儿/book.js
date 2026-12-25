// id: where-is-frog | title: 小青蛙在哪儿？
/* Six position words with one frog and one cardboard box: 上面 下面 里面 外面 前面 后面.
   The frog and the box are layered in that order on purpose: whatever the words say is what covers what.
   Not in the words: the little snail starts at the left edge on page 1 and only gets to the box on the last page. */

const BX=800,GY=742,BW=430,BH=290;                         // the box stands here on the 16:9 pages
const KR='#d2a36b',KD='#a87a49',KL='#e2ba86',KI='#8a6139';  // cardboard: front, back, flaps, inside
const tape=(c,x,y,w,h)=>cut(c,`M ${x} ${y} h ${w} v ${h} h ${-w} Z`,'#ecd9b4',{blur:2,a:.16});
// The front of the box, standing on (x,y). up: opening on top (a flap folds down in front), else it is upside down.
function boxFront(c,x,y,{w=BW,h=BH,up=false,rot=0}={}){at(c,x,y,1,()=>{
 cut(c,`M ${-w/2} ${-h} L ${w/2} ${-h} L ${w/2-4} 0 L ${-w/2+4} 0 Z`,KR,{blur:12,oy:5,a:.34});
 if(up){cut(c,`M ${-w/2} ${-h} L ${w/2} ${-h} L ${w/2+16} ${-h+58} L ${-w/2-16} ${-h+58} Z`,KL,{blur:8,oy:5})}
 else{cut(c,`M ${-w/2} ${-h} L ${w/2} ${-h} L ${w/2-34} ${-h-34} L ${-w/2+34} ${-h-34} Z`,KL,{blur:4,a:.2});tape(c,-26,-h,52,62);cut(c,`M -26 ${-h} L 26 ${-h} L 22 ${-h-34} L -22 ${-h-34} Z`,'#f3e4c6',{blur:2,a:.14})}
 // a paper leaf stuck on the front, so it is always the same box
 at(c,w*.3,-h*.36,1.15,()=>{cut(c,'M -30 14 C -26 -22 10 -34 32 -26 C 34 0 10 26 -30 14 Z','#86b97c',{blur:3,a:.22});pen(c,'M -24 10 L 22 -18',2.4,'rgba(255,255,240,.65)')})},rot)}
// What is behind whoever sits in an open box: the inside and the back and side flaps.
function boxBack(c,x,y,{w=BW,h=BH}={}){at(c,x,y,1,()=>{
 cut(c,`M ${-w/2+20} ${-h-36} L ${w/2-20} ${-h-36} L ${w/2} ${-h+20} L ${-w/2} ${-h+20} Z`,KI,{blur:4});
 cut(c,`M ${-w/2} ${-h} L ${-w/2+20} ${-h-36} L ${-w/2-58} ${-h-64} L ${-w/2-84} ${-h-22} Z`,KL);
 cut(c,`M ${w/2} ${-h} L ${w/2-20} ${-h-36} L ${w/2+58} ${-h-64} L ${w/2+84} ${-h-22} Z`,KL)})}
// Lying on its side with the opening towards us: a little house. inside() draws whoever is in it.
function boxHouse(c,x,y,inside,{w=560,h=340}={}){at(c,x,y,1,()=>{
 cut(c,`M ${-w/2} ${-h} L ${w/2} ${-h} L ${w/2} 0 L ${-w/2} 0 Z`,KR,{blur:14,oy:5,a:.36});
 const p=`M ${-w/2+20} ${-h+20} L ${w/2-20} ${-h+20} L ${w/2-20} -10 L ${-w/2+20} -10 Z`;cut(c,p,KI,{blur:2,a:.1});
 within(c,p,()=>{cut(c,`M ${-w/2} ${-h} L ${-w/2+58} ${-h+58} L ${w/2-58} ${-h+58} L ${w/2} ${-h} Z`,'#75512f',{blur:8,a:.3});cut(c,`M ${-w/2} 10 L ${-w/2+58} -44 L ${w/2-58} -44 L ${w/2} 10 Z`,'#b98a56',{blur:6,a:.2})});
 inside();
 cut(c,`M ${-w/2-4} ${-h} L ${w/2+4} ${-h} L ${w/2+46} ${-h+44} L ${-w/2-46} ${-h+44} Z`,KL,{blur:12,oy:8,a:.36})})}

// ---------- the meadow ----------
const SNAILX=[86,140,194,248,302,356,410,464,516];
function field(c,page,{wet=false}={}){
 sky(c,wet?[[0,'#8fa9b8'],[.6,'#c3d0cc'],[1,'#dfe0cc']]:[[0,'#a5d3e6'],[.6,'#e6eedd'],[1,'#fbeecb']],0,640);
 if(!wet)sunRings(c,1370,170,[[104,'#fde7b4'],[86,'#fbcf7c'],[69,'#f3a04a']],{gr:430,gc:'255,232,176',ga:.75});
 cloud(c,wet?1040:300,wet?40:80,wet?380:230,wet?{col:'#a9b8c2',a:.2}:{a:.13});cloud(c,wet?180:940,wet?70:120,wet?330:160,wet?{col:'#b6c3ca',a:.2}:{a:.13});
 const LS=hills(c,[
  {y:530,a:80,f:.003,o:4,c:wet?'#a9beb4':'#cfe2cc',fog:.22},
  {y:585,a:60,f:.0036,o:4,c:wet?'#8cad92':'#aacfa4',t:.3},
  {y:640,a:45,f:.0042,o:3,c:wet?'#6f9a6d':'#8bbd7c',t:.35},
  {fn:x=>704+fbm(x*.003+4,2,3)*20,y:700,c:wet?'#568a4c':'#72ad58',tuft:.5,sa:.4,skipTuft:x=>x>510&&x<1100},
 ],{seed:23});
 flowers(c,LS[3].pts,46,{avoid:[[510,1100]],r:[7,13]});
 if(page)snail(c,{x:SNAILX[page-1],y:852,s:.95,home:wet});
 return LS}
const shade1=(c,x,y,w)=>groundShadow(c,x,y,w,'#2c5a30',.32);
const hop=(c,d)=>{c.save();c.strokeStyle='rgba(255,252,240,.95)';c.lineWidth=7;c.lineCap='round';c.setLineDash([2,22]);c.shadowColor='rgba(60,70,95,.3)';c.shadowBlur=3*S;c.stroke(new Path2D(d));c.restore()};
const pawsOnRim=(c,x,y,d,s)=>both(sd=>{for(const t of[-1,0,1])cut(c,el(x+sd*d+t*9*s,y+6*s,6*s,9*s),'#a9c645',{blur:3})});
function rain(c,n,{a=.75,len=[26,60],skip}={}){for(let i=0;i<n;i++){const x=rnd(-40,W+60),y=rnd(-20,H*.94),l=rnd(...len);if(skip&&skip(x,y))continue;limb(c,`M ${x} ${y} l ${-l*.22} ${l}`,rnd(3,5),rgba(pick(['#eaf5fb','#cfe6f2','#b5d5e8']),a*rnd(.6,1)),{blur:2,a:.12})}}

// Cover (4:3): the frog inside the box. The title goes over the bottom quarter.
function cover(c){
 sky(c,[[0,'#a5d3e6'],[.6,'#e6eedd'],[1,'#fbeecb']],0,640);
 sunRings(c,1040,140,[[104,'#fde7b4'],[86,'#fbcf7c'],[69,'#f3a04a']],{gr:430,gc:'255,232,176',ga:.75});cloud(c,110,90,230,{a:.13});cloud(c,760,60,150,{a:.13});
 const LS=hills(c,[
  {y:500,a:70,f:.0035,o:4,c:'#cfe2cc',fog:.22},{y:550,a:55,f:.004,o:4,c:'#aacfa4',t:.3},{y:600,a:45,f:.005,o:3,c:'#8bbd7c',t:.35},
  {fn:x=>640+fbm(x*.004+4,2,3)*20,y:640,c:'#62a04c',tuft:.5,sa:.4,skipTuft:x=>x>300&&x<900}],{seed:23});
 const x=600,y=694,h=300;shade1(c,x,y+2,270);boxBack(c,x,y,{w:470,h});frog(c,{x,y:y-h+92,s:2.05,mouth:'open',legs:'none',L:null,R:null});boxFront(c,x,y,{w:470,h,up:true});pawsOnRim(c,x,y-h,150,1.7);
 snail(c,{x:170,y:712,s:1.25})}

// 1 · a big box in the grass, upside down; the frog hops in from the left.
function page1(c){field(c,1);shade1(c,BX+60,GY+2,250);boxFront(c,BX+60,GY);
 hop(c,'M 60 640 C 100 520 180 520 214 624 C 236 520 300 440 352 452');frog(c,{x:420,y:600,s:1.45,legs:'jump',rot:.12,mouth:'open',L:[-74,-96],R:[74,-100]})}
// 2 · on top
function page2(c){field(c,2);shade1(c,BX,GY+2,250);boxFront(c,BX,GY);frog(c,{x:BX,y:GY-BH-10,s:1.45,eyes:'happy',mouth:'open',L:[-76,-118],R:[76,-118]})}
// 3 · underneath, holding the whole box up
function page3(c){field(c,3);shade1(c,BX,GY+6,190);frog(c,{x:BX,y:GY+14,s:1.6,mouth:'wobble',look:[0,-.7],L:[-92,-172],R:[92,-172]});boxFront(c,BX,GY-262,{rot:-.035,h:250});
 both(sd=>{for(const t of[-1,0,1])cut(c,el(BX+sd*147+t*12,GY-262+(sd<0?6:-4),7,10),'#a9c645',{blur:3})})}
// 4 · inside: the box is the right way up now
function page4(c){field(c,4);shade1(c,BX,GY+2,250);boxBack(c,BX,GY);frog(c,{x:BX,y:GY-BH+82,s:1.75,mouth:'smile',legs:'none',L:null,R:null});boxFront(c,BX,GY,{up:true});pawsOnRim(c,BX,GY-BH,132,1.5)}
// 5 · and out again
function page5(c){field(c,5);const x=BX-90;shade1(c,x,GY+2,250);boxBack(c,x,GY);boxFront(c,x,GY,{up:true});
 hop(c,`M ${x+20} ${GY-BH-30} C ${x+60} 250 ${x+230} 170 ${x+330} 290`);frog(c,{x:x+430,y:505,s:1.6,legs:'jump',rot:.22,eyes:'happy',mouth:'open',L:[-80,-108],R:[80,-108]});shade1(c,x+440,GY+30,90)}
// 6 · in front: nothing covers the frog
function page6(c){field(c,6);shade1(c,BX,GY+2,250);boxFront(c,BX,GY);shade1(c,BX-30,GY+66,130);frog(c,{x:BX-30,y:GY+66,s:1.5,mouth:'smile'})}
// 7 · where did it go? only two eyes show
function page7(c){field(c,7);frog(c,{x:BX+40,y:GY-BH-34+203,s:1.5,legs:'none',L:null,R:null,look:[-.3,.3]});shade1(c,BX,GY+2,250);boxFront(c,BX,GY)}
// 8 · behind: half of it is covered by the box
function page8(c){field(c,8);shade1(c,BX+230,GY+4,120);frog(c,{x:BX+238,y:GY-4,s:1.6,rot:.14,mouth:'open',L:null,R:[86,-120]});shade1(c,BX,GY+2,250);boxFront(c,BX,GY)}
const friends=c=>{critter(c,{kind:'fox',x:-128,y:-24,s:1.08,mouth:'open',look:[.6,-.3]});critter(c,{kind:'rabbit',x:112,y:-22,s:.98,eyes:'wide',mouth:'o',look:[-.5,-.4]})};
// 9 · rain. Two dry friends in the box; the frog is nowhere to be seen
function page9(c){field(c,9,{wet:true});shade1(c,BX+40,GY+20,330);boxHouse(c,BX+40,GY+18,()=>friends(c),{w:600,h:372});rain(c,150,{skip:(x,y)=>x>560&&x<1130&&y>330&&y<770});
 // a hint at the right edge: something is splashing out there
 const drop=(x,y,r,s)=>at(c,x,y,s,()=>cut(c,'M 0 -20 C 12 -2 13 8 0 12 C -13 8 -12 -2 0 -20 Z','#a8d3e6',{blur:3}),r);
 cut(c,el(1610,838,150,30),'#8fc0d6',{blur:3,a:.2});cut(c,el(1614,835,116,20),'#b5dbe8',{blur:2,a:.12});
 drop(1500,790,-.7,1.3);drop(1540,730,-.4,1);drop(1462,748,-.9,.9);drop(1575,776,-.2,1.2)}
// 10 · it is outside, dancing in a puddle (4:3, full page; the words go over the bottom third)
function page10(c){
 sky(c,[[0,'#8fa9b8'],[.6,'#c3d0cc'],[1,'#dfe0cc']],0,600);cloud(c,60,20,380,{col:'#a9b8c2',a:.2});cloud(c,720,50,340,{col:'#b6c3ca',a:.2});
 const LS=hills(c,[
  {y:420,a:60,f:.0035,o:4,c:'#a9beb4',fog:.22},{y:470,a:50,f:.004,o:4,c:'#8cad92',t:.3},{y:510,a:40,f:.005,o:3,c:'#6f9a6d',t:.35},
  {fn:x=>556+fbm(x*.004+4,2,3)*18,y:560,c:'#4f8246',tuft:.5,sa:.4,skipTuft:x=>x<620}],{seed:23});
 at(c,300,590,.86,()=>{groundShadow(c,0,4,320,'#24482a',.35);boxHouse(c,0,0,()=>{friends(c);snail(c,{x:-8,y:-18,s:.9})},{w:560,h:360})});
 rain(c,130,{skip:(x,y)=>x>60&&x<560&&y>270&&y<600});
 const px=850,py=640;cut(c,el(px,py,250,44),'#8fc0d6',{blur:3,a:.2});cut(c,el(px-6,py-4,206,32),'#b5dbe8',{blur:2,a:.12});cut(c,el(px,py-6,120,16),'#d6eef4',{blur:2,a:.1});
 frog(c,{x:px,y:py-52,s:1.85,legs:'jump',eyes:'happy',mouth:'open',L:[-86,-122],R:[86,-122],rot:-.08});
 for(const[x,y,r,s]of[[-190,-26,-.7,1.1],[-150,-92,-.45,.8],[186,-30,.7,1.1],[158,-96,.45,.8],[-232,-70,-.9,.7],[232,-78,.9,.7]])at(c,px+x,py+y,s*1.2,()=>cut(c,'M 0 -20 C 12 -2 13 8 0 12 C -13 8 -12 -2 0 -20 Z','#a8d3e6',{blur:3}),r)}

// ---------- the book ----------
const DAY1={grain:.3,mottle:.08,vig:.18};
const BOOK=[{name:'cover',w:1200,paint:cover,seed:3,fin:DAY1},
 ...[page1,page2,page3,page4,page5,page6,page7,page8,page9].map((paint,i)=>({name:`p0${i+1}`,w:1600,paint,seed:606,fin:DAY1})),
 {name:'p10',w:1200,paint:page10,seed:31,fin:DAY1}];
