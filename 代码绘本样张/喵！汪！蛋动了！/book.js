// id: meow-woof | title: 喵！汪！蛋动了！
/* Animal sounds. One animal more each page, and every sound makes the egg move a little more.
   Whoever has come stays, so the farmyard fills up; only the one the page names has its mouth open.
   Not in the words: mother hen is on every page. She leaves on page 1, walks along the far hill looking for a worm,
   finds it on page 6 and comes running on page 8. */

const NX=800,NY=800;
// Three paper arcs coming out of a mouth: dir 1 to the right, -1 to the left.
function voice(c,x,y,dir,col,s=1,a0=0){at(c,x,y,s,()=>{for(let i=0;i<3;i++){const r=26+i*24,h=.62-i*.05;limb(c,`M ${Math.cos(-h)*r} ${Math.sin(-h)*r} A ${r} ${r} 0 0 1 ${Math.cos(h)*r} ${Math.sin(h)*r}`,9-i,col,{blur:3,a:.22})}},a0*dir,dir<0)}
const EGG='M 0 -190 C 50 -190 82 -116 82 -74 C 82 -26 46 0 0 0 C -46 0 -82 -26 -82 -74 C -82 -116 -50 -190 0 -190 Z';
const ZIG=[[-84,-96],[-56,-112],[-36,-88],[-12,-116],[12,-90],[36,-114],[56,-92],[84,-108]];
const zig=(n=8)=>ZIG.slice(0,n).map(([a,b],i)=>`${i?'L':'M'} ${a} ${b}`).join(' ');
const spots=(c,y1=0)=>{for(const[a,b,r]of[[-40,-60,6],[30,-46,8],[8,-150,6],[-24,-128,4.5],[48,-84,5],[-10,-28,5],[-58,-92,4]])if(b<y1){c.fillStyle='rgba(196,150,110,.5)';c.fill(el(a,b,r,r*.85))}};
// stage 0 whole, 1 a crack, 2 a long crack and a hole with a beak in it
function egg(c,x,y,s,{rot=0,stage=0}={}){at(c,x,y,s,()=>{const p=new Path2D(EGG);cut(c,p,'#fdf1dc',{blur:9,oy:4});within(c,p,()=>{cut(c,el(26,-60,86,110),'#f6e2c4',{blur:14,a:.1});c.fillStyle='#fdf4e4';c.fill(el(-16,-104,58,78));spots(c);
  if(stage===1)pen(c,'M -84 -96 L -56 -112 L -36 -88 L -12 -116 L 12 -90',4,'#8a6a50');
  if(stage===2)pen(c,zig(),4.5,'#8a6a50')});
 if(stage===2){cut(c,'M -30 -92 L -12 -116 L 12 -90 L 30 -108 L 26 -78 L 6 -66 L -22 -72 Z','#5d4434',{blur:2,a:.2});cut(c,'M -14 -94 L 10 -92 L -4 -72 Z','#ee8a35',{blur:3})}},rot)}
const wob=(c,x,y,n)=>{for(let i=0;i<n;i++)both(sd=>pen(c,`M ${x+sd*(112+i*20)} ${y-170+i*10} Q ${x+sd*(130+i*22)} ${y-110} ${x+sd*(112+i*20)} ${y-54-i*10}`,7-i,'#fffaf0'))};
const STRAW=['#e9c46f','#d9ad52','#f3d78f','#c99640'];
function nest(c,x,y,s,front){at(c,x,y,s,()=>{if(!front)cut(c,el(0,-26,176,44),'#b98a3f',{blur:12,oy:5,a:.36});
 for(let i=0;i<(front?70:60);i++){const t=rnd(-1,1),px=t*150,py=(front?2:-46)+(front?1:-1)*0+Math.sqrt(1-t*t)*(front?10:-14)+rnd(-12,12),l=rnd(40,80),a=(front?t*-.35:t*.4)+rnd(-.35,.35);
  limb(c,`M ${px-Math.cos(a)*l/2} ${py-Math.sin(a)*l/2} Q ${px} ${py+(front?9:-6)} ${px+Math.cos(a)*l/2} ${py+Math.sin(a)*l/2}`,rnd(5,8),pick(STRAW),{blur:3,oy:2,a:.26})}})}
function barn(c,x,y,s){at(c,x,y,s,()=>{cut(c,'M -90 0 L -90 -110 L 0 -176 L 90 -110 L 90 0 Z','#c9574a',{blur:8});cut(c,'M -108 -100 L 0 -182 L 108 -100 L 96 -88 L 0 -158 L -96 -88 Z','#7d4238',{blur:6});cut(c,'M -34 0 L -34 -78 L 34 -78 L 34 0 Z','#fdf0dc',{blur:4});pen(c,'M -30 -4 L 30 -74 M 30 -4 L -30 -74',6,'#c9574a');cut(c,el(0,-116,15),'#fdf0dc',{blur:3})})}
function fence(c,y){for(const dy of[-58,-26])cut(c,`M -10 ${y+dy} L ${W+10} ${y+dy-4} L ${W+10} ${y+dy+10} L -10 ${y+dy+14} Z`,'#f7ead2',{blur:5,a:.24});for(let x=40;x<W;x+=132)cut(c,`M ${x-10} ${y+8} L ${x-10} ${y-78} L ${x} ${y-92} L ${x+10} ${y-78} L ${x+10} ${y+8} Z`,'#fdf3e0',{blur:5,a:.26})}
function yard(c,{sunY=300,morning=0,fenced=true}={}){
 sky(c,[[0,ramp([[0,'#f3c9a0'],[.18,'#f2d9b4'],[.36,'#cfe0d6'],[1,'#9fd2e8']],morning)],[.6,ramp([[0,'#fbe0b4'],[.3,'#f7e8c6'],[1,'#e6eedd']],morning)],[1,'#fcefce']],0,620);
 sunRings(c,1130,sunY,[[104,'#fde7b4'],[86,'#fbcf7c'],[69,'#f3a04a']],{gr:460,gc:'255,226,166',ga:.8});cloud(c,520,90,220,{a:.12});cloud(c,1330,150,170,{a:.12});
 const LS=hills(c,[{y:500,a:60,f:.003,o:4,c:'#d5e3c4',fog:.2},{fn:x=>508+fbm(x*.0024+2,5,3)*22,y:510,c:'#b2d09c',sa:.2}],{seed:41});
 barn(c,196,yAt(LS[1].pts,196)+16,1.15);
 return LS}
const ground=c=>{const LS=hills(c,[{fn:x=>640+fbm(x*.003+4,2,3)*16,y:640,c:'#8bbd6c',tuft:.4,sa:.3},{fn:x=>716+fbm(x*.003+9,2,3)*14,y:700,c:'#78ad58',sa:.22}],{seed:41});return LS};
const far=(c,LS,x,o={})=>hen(c,{x,y:yAt(LS[1].pts,x)+4,s:.42,...o});
const worm=(c,x,y,s=1)=>at(c,x,y,s,()=>limb(c,'M 0 0 C 8 14 -8 22 2 36 C 8 44 4 50 0 54',9,'#e58a86',{blur:3}));

// Who stands where once they have come. talk: the one that is making its sound.
const eyeOn=sd=>({look:[-sd*.75,.35],tilt:-sd*.07});
const COME=[
 (c,t)=>{critter(c,{kind:'cat',x:1085,y:806,s:1.34,...eyeOn(1),mouth:t?'big':undefined,L:[-52,-34]});if(t)voice(c,1020,652,-1,'#d9923f',1.05,-.35)},
 (c,t)=>{critter(c,{kind:'dog',x:512,y:806,s:1.42,...eyeOn(-1),mouth:t?'big':'smile',R:[52,-34],flip:false});if(t)voice(c,584,646,1,'#a8693f',1.1,.35)},
 (c,t)=>{critter(c,{kind:'sheep',x:1352,y:764,s:1.55,...eyeOn(1),mouth:t?'big':'smile',R:[34,-40]});if(t)voice(c,1274,584,-1,'#fffaf0',1.25,-.4)},
 (c,t)=>{critter(c,{kind:'cow',x:236,y:772,s:1.9,...eyeOn(-1),mouth:t?'big':'smile'});if(t)voice(c,432,508,1,'#4f4541',1.3,-.3)},
 (c,t)=>{duck(c,{x:612,y:892,s:1.16,open:t});if(t)voice(c,716,756,1,'#d9742a',1,-.12)},
];
function visit(n,{rot=0,stage=0,wobbles=0,sunY,henX,henFlip,found}){return c=>{const LS=yard(c,{sunY,morning:n/6});if(henX)far(c,LS,henX,{flip:henFlip});if(found)worm(c,henX+(henFlip?-40:40),yAt(LS[1].pts,henX)-52,.36);fence(c,650);ground(c);
 for(const i of[3,2,1,0])if(i<n)COME[i](c,i===n-1);
 groundShadow(c,NX,NY+16,200,'#2c5a30',.3);nest(c,NX,NY,1.05,false);if(wobbles)wob(c,NX,NY-8,wobbles);egg(c,NX,NY-8,1.2,{rot,stage});nest(c,NX,NY,1.05,true);if(n>4)COME[4](c,n===5)}}
// 1 · quiet: only the egg. The hen has just stepped off the nest and is on her way out.
function page1(c){const LS=yard(c,{sunY:420,morning:0});fence(c,650);ground(c);groundShadow(c,NX,NY+16,200,'#2c5a30',.3);hen(c,{x:1330,y:790,s:1.35});nest(c,NX,NY,1.05,false);egg(c,NX,NY-8,1.2);nest(c,NX,NY,1.05,true)}
const page2=visit(1,{sunY:370,henX:1500,henFlip:true}),page3=visit(2,{rot:.09,wobbles:1,sunY:320,henX:1290,henFlip:true}),page4=visit(3,{rot:-.15,wobbles:2,sunY:270,henX:950,henFlip:true}),
 page5=visit(4,{rot:.06,stage:1,wobbles:1,sunY:220,henX:680,henFlip:true}),page6=visit(5,{rot:-.05,stage:2,wobbles:2,sunY:180,henX:680,henFlip:false,found:true});

// 7 · very close: a hole in the shell and two eyes in the dark. Everyone leans in.
function page7(c){sky(c,[[0,'#a9d6e8'],[1,'#f4efd4']],0,H);hills(c,[{fn:x=>560+fbm(x*.003+4,2,3)*20,y:560,c:'#8bbd6c',tuft:.4,sa:.3}],{seed:41});
 critter(c,{kind:'dog',x:190,y:1010,s:3,eyes:'wide',mouth:'o',look:[.7,.1],tilt:.12,L:null,R:null});critter(c,{kind:'cat',x:1410,y:1010,s:3,eyes:'wide',mouth:'o',look:[-.7,.1],tilt:-.12,L:null,R:null});
 nest(c,800,850,1.9,false);
 at(c,800,860,3.95,()=>{const p=new Path2D(EGG);cut(c,p,'#fdf1dc',{blur:12,oy:5});within(c,p,()=>{c.fillStyle='#fdf4e4';c.fill(el(-16,-104,58,78));spots(c);pen(c,zig(),2.6,'#8a6a50')});
  cut(c,'M -58 -112 L -36 -128 L -12 -118 L 12 -134 L 36 -116 L 58 -122 L 60 -88 L 38 -72 L 14 -80 L -10 -66 L -36 -76 L -56 -84 Z','#4a3528',{blur:2,a:.25});
  eyePair(c,'wide',17,-101,5.2,[0,.15])});
 nest(c,800,850,1.9,true)}

// 8 · out it comes (4:3, full page; the words go over the bottom third)
function page8(c){sky(c,[[0,'#8fcbe6'],[.7,'#e6eedd'],[1,'#fbeecb']],0,640);
 // paper rays behind the chick
 c.save();c.translate(600,380);for(let i=0;i<18;i++){const a=i/18*6.2832,p=new Path2D();p.moveTo(0,0);p.lineTo(Math.cos(a-.085)*900,Math.sin(a-.085)*900);p.lineTo(Math.cos(a+.085)*900,Math.sin(a+.085)*900);p.closePath();c.globalAlpha=.6;pf(c,p,'#fdeab0',{blur:4,a:.08})}c.restore();
 const LS=hills(c,[{fn:x=>566+fbm(x*.004+4,2,3)*16,y:560,c:'#78ad58',tuft:.4,sa:.35}],{seed:41});
 hen(c,{x:150,y:606,s:.95,open:true});worm(c,254,474,.8);
 nest(c,600,668,1.5,false);
 chick(c,{x:600,y:604,s:3.1,open:true,eyes:'happy',wings:'up',feet:false});
 at(c,600,572,2.35,()=>{const p=new Path2D('M -84 -96 L -56 -112 L -36 -88 L -12 -110 L 12 -86 L 36 -110 L 56 -90 L 84 -106 C 86 -30 46 0 0 0 C -46 0 -86 -30 -84 -96 Z');c.save();c.translate(0,46);c.scale(1,.62);cut(c,p,'#fdf1dc',{blur:10,oy:4});within(c,p,()=>spots(c,-10));c.restore()});
 at(c,612,372,1.72,()=>{const p=new Path2D('M -70 0 L -50 -14 L -32 6 L -10 -14 L 10 8 L 32 -12 L 50 6 L 70 -8 C 62 -58 36 -86 2 -86 C -34 -86 -62 -54 -70 0 Z');cut(c,p,'#fdf1dc',{blur:8,oy:4});within(c,p,()=>{for(const[a,b,r]of[[-24,-40,5],[20,-58,5],[34,-28,6]]){c.fillStyle='rgba(196,150,110,.5)';c.fill(el(a,b,r,r*.85))}})},.12);
 for(const[x,y,r]of[[330,330,.4],[900,300,-.5],[850,480,.9],[330,520,-.9],[700,170,1.4]])at(c,x,y,1.3,()=>cut(c,'M -16 6 L -4 -14 L 16 -6 L 8 12 Z','#fdf1dc',{blur:4}),r);
 nest(c,600,668,1.5,true)}

// 9 · mother is back: the chick is tucked under her wing
function page9(c){yard(c,{sunY:140,morning:1});fence(c,650);ground(c);groundShadow(c,NX,NY+30,300,'#2c5a30',.3);nest(c,NX,NY+10,1.6,false);
 hen(c,{x:NX-60,y:NY+34,s:2.7,sit:true,eyes:'shut'});chick(c,{x:NX+196,y:NY-14,s:1.62,eyes:'happy',feet:false,rot:-.1});
 at(c,NX-60,NY+34,2.7,()=>cut(c,'M -30 -84 C -2 -98 60 -92 84 -64 C 92 -50 80 -40 64 -40 C 40 -32 -6 -34 -28 -52 C -38 -62 -38 -76 -30 -84 Z','#f0dcbc',{blur:7,a:.3}));
 nest(c,NX,NY+10,1.6,true);
 for(const[x,y,s]of[[1040,470,1.2],[1120,400,.85],[1010,360,.75]])at(c,x,y,s,()=>cut(c,'M 0 18 C -34 -6 -24 -34 -4 -26 Q 0 -22 0 -18 Q 0 -22 4 -26 C 24 -34 34 -6 0 18 Z','#e8736a',{blur:5}))}

// 10 · everybody at once, left to right in the order of the words
function page10(c){yard(c,{sunY:120,morning:1});fence(c,640);ground(c);
 const b=(x,y,s)=>groundShadow(c,x,y+4,92*s,'#2c5a30',.26);
 b(190,800,1.3);critter(c,{kind:'cat',x:180,y:800,s:1.35,mouth:'big',eyes:'happy',L:[-76,-120],R:[76,-120]});
 b(445,806,1.4);critter(c,{kind:'dog',x:432,y:806,s:1.4,mouth:'big',eyes:'happy'});
 b(700,790,1.5);critter(c,{kind:'sheep',x:690,y:790,s:1.5,mouth:'big',eyes:'happy',L:[-76,-116],R:[76,-116]});
 b(985,800,1.8);critter(c,{kind:'cow',x:975,y:800,s:1.72,mouth:'big',eyes:'happy'});
 b(1240,840,1.1);duck(c,{x:1232,y:846,s:1.12,open:true,eyes:'happy',flip:true});
 b(1440,800,1.2);hen(c,{x:1440,y:800,s:1.2,open:true,eyes:'happy',flip:true});
 b(1392,872,.6);chick(c,{x:1378,y:876,s:.85,open:true,eyes:'happy',wings:'up'});
 [[180,540,'#d9923f'],[432,535,'#a8693f'],[690,470,'#fffaf0'],[975,395,'#4f4541'],[1190,640,'#ee8a35'],[1385,545,'#dd4f45'],[1500,830,'#d9a02c']].forEach(([x,y,col],i)=>note(c,x+(i%2?14:-10),y+(i===6?-60:0)+(i===4?-20:0),1.25,col,i%2?.16:-.14))}

// Cover (4:3): the egg between the cat and the dog. The title goes over the bottom quarter.
function cover(c){sky(c,[[0,'#9fd2e8'],[.6,'#e6eedd'],[1,'#fcefce']],0,620);sunRings(c,1030,130,[[104,'#fde7b4'],[86,'#fbcf7c'],[69,'#f3a04a']],{gr:460,gc:'255,226,166',ga:.8});cloud(c,470,70,220,{a:.12});
 const LS=hills(c,[{y:430,a:50,f:.003,o:4,c:'#d5e3c4',fog:.2},{fn:x=>440+fbm(x*.0024+2,5,3)*22,y:440,c:'#b2d09c',sa:.2}],{seed:41});barn(c,420,yAt(LS[1].pts,420)+12,.72);fence(c,560);
 hills(c,[{fn:x=>552+fbm(x*.003+4,2,3)*16,y:550,c:'#78ad58',tuft:.4,sa:.3}],{seed:41});
 critter(c,{kind:'cat',x:236,y:690,s:1.72,mouth:'big',look:[.7,.2],tilt:.08});critter(c,{kind:'dog',x:964,y:690,s:1.75,mouth:'big',look:[-.7,.2],tilt:-.08});
 voice(c,338,478,1,'#d9923f',1.25,.2);voice(c,866,478,-1,'#a8693f',1.25,-.2);
 nest(c,600,690,1.1,false);wob(c,600,664,2);egg(c,600,680,1.4,{rot:.1,stage:1});nest(c,600,690,1.1,true)}

// ---------- the book ----------
const DAY1={grain:.3,mottle:.08,vig:.18};
const BOOK=[{name:'cover',w:1200,paint:cover,seed:5,fin:DAY1},
 ...[page1,page2,page3,page4,page5,page6,page7].map((paint,i)=>({name:`p0${i+1}`,w:1600,paint,seed:717,fin:DAY1})),
 {name:'p08',w:1200,paint:page8,seed:8,fin:DAY1},{name:'p09',w:1600,paint:page9,seed:717,fin:DAY1},{name:'p10',w:1600,paint:page10,seed:717,fin:DAY1}];
