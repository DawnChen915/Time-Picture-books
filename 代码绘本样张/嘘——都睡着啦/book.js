// id: hush-goodnight | title: 嘘——都睡着啦
/* Bedtime. A firefly takes its little lantern from home to home to see whether everyone is asleep.
   Every page is a bit darker than the one before and the moon a bit higher; dusk() does the darkening, and the only
   warm light is the lantern's. On the last page the lantern is out.
   The last page shows the whole meadow once more, everyone asleep and very small. */

CSH.sc='5,8,25';
const NIGHT=[['#4a4a86','#a9789c','#f0a98a'],['#3d4282','#7f6b9c','#d9939a'],['#343c7c','#66639a','#a983a4'],['#2a3570','#4f5a92','#7f78a4'],['#232e68','#434f8a','#6a6c9e'],['#1c265c','#38447f','#565f96'],['#141c4a','#2a3570','#414d86'],['#141c4c','#2c3876','#46538e'],['#10173f','#222c62','#364278'],['#0c1234','#1b2454','#2c3768']];
const nsky=(c,n,y1)=>{const k=NIGHT[n-1];sky(c,[[0,k[0]],[.6,k[1]],[1,k[2]]],0,y1)};
const moon=(c,x,y,r=58)=>{glow(c,x,y,r*.5,r*5,'#dfe6ff',.26);pf(c,P(crescent(x,y,r,-.4)),'#fdf0c4',{blur:16,ox:0,oy:0,a:.6,sc:'255,240,190'})};
// Darkness round the edges, with a hole of light at the lantern.
function dusk(c,x,y,r,a){c.save();const g=c.createRadialGradient(x,y,r*.3,x,y,r*2.4);g.addColorStop(0,'rgba(8,11,38,0)');g.addColorStop(.45,`rgba(8,11,38,${a*.45})`);g.addColorStop(1,`rgba(8,11,38,${a})`);c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()}
const lampGlow=(c,x,y,r=230,a=.55)=>{c.save();c.globalCompositeOperation='lighter';glow(c,x,y,0,r,'#ffc868',a*.6);glow(c,x,y,0,r*.36,'#ffe9a8',a);c.restore()};

// The firefly, front view, about 150 tall, middle of the body at (x,y); the lantern hangs from its paw.
// lit: is the lantern burning; eyes as in critter; lamp: null for no lantern in the paw.
function glowbug(c,x,y,s,{lit=true,eyes='open',mouth='smile',look=[0,0],flip=false,rot=0,hush=false,lamp=[72,34]}={}){at(c,x,y,s,()=>{
 for(const sd of[-1,1])mir(c,sd,()=>{c.save();c.globalAlpha=.78;cut(c,'M 18 -8 C 40 -62 92 -74 108 -52 C 112 -26 62 -2 22 6 Z','#dfe8fb',{blur:5,a:.3});cut(c,'M 18 4 C 46 -8 84 2 84 20 C 74 38 38 26 20 14 Z','#c9d6f4',{blur:4,a:.26});c.restore()});
 const b=el(0,28,31,43);cut(c,b,'#5d4a68');within(c,b,()=>{for(const[y0,col]of[[22,'#7a6382'],[42,'#5d4a68'],[56,lit?'#f3c95c':'#9a8a78']])cut(c,`M -40 ${y0} H 40 V 90 H -40 Z`,col,{blur:2,a:.15})});
 for(const sd of[-1,1]){pen(c,`M ${sd*14} -72 Q ${sd*20} -96 ${sd*36} -100`,3.6,'#5d4a68');cut(c,el(sd*37,-101,6),lit?'#f3c95c':'#9a8a78',{blur:3})}
 cut(c,el(0,-40,43,37),'#7a6382');cut(c,el(0,-32,33,26),'#f6dfc4',{blur:3,a:.18});eyePair(c,eyes,15,-38,5,look);blush(c,24,-27,6.5,4.6);mouthAt(c,mouth,0,-25,7);
 limb(c,'M -24 14 Q -38 24 -34 36',9,'#5d4a68');
 if(hush){limb(c,'M 24 12 Q 40 0 6 -14',9,'#5d4a68')}else if(lamp)limb(c,`M 24 12 Q 48 8 ${lamp[0]} ${lamp[1]-20}`,9,'#5d4a68');
 if(lamp){const[a,d]=lamp;if(lit)lampGlow(c,a,d+20,150,.6);lantern(c,a,d,1,lit)}},rot,flip)}
function lantern(c,x,y,s,lit){at(c,x,y,s,()=>{pen(c,'M 0 -20 V -6',3,'#4a3b52');cut(c,'M -13 -8 h 26 v 8 h -26 Z','#b5623c',{blur:3});cut(c,el(0,20,24,23),lit?'#ffd873':'#8d7a86',{blur:lit?14:4,ox:lit?0:1.5,oy:lit?0:3,a:lit?.8:.3,sc:lit?'255,210,110':'5,8,25'});if(lit)cut(c,el(0,20,13,16),'#fff3c4',{blur:3,a:.1});pen(c,'M -9 0 Q -17 20 -9 40 M 9 0 Q 17 20 9 40',1.8,lit?'rgba(190,110,40,.55)':'rgba(60,45,60,.5)');cut(c,'M -13 40 h 26 v 8 h -26 Z','#b5623c',{blur:3})})}
const trail=(c,d)=>{c.save();c.strokeStyle='rgba(255,226,150,.8)';c.lineWidth=5;c.lineCap='round';c.setLineDash([1,19]);c.stroke(new Path2D(d));c.restore()};
const dimP=(pal,t=.22)=>Object.fromEntries(Object.entries(pal).map(([k,v])=>[k,mixc(v,'#26305f',t)]));

// 1 · dusk: the firefly sets out over the meadow
function page1(c){nsky(c,1,700);starfield(c,{n:9,dots:120,y1:330,big:[7,13],avoid:(x,y)=>Math.hypot(x-1050,y-300)<260});moon(c,1420,330,46);
 const LS=hills(c,[{y:560,a:80,f:.0032,o:4,c:'#8a6f98',fog:.2,fogc:'255,200,190'},{y:630,a:60,f:.004,o:4,c:'#5f5f92',t:.35},{y:700,a:46,f:.0045,o:3,c:'#45557f',t:.45},{fn:x=>786+fbm(x*.003+2,3,3)*24,y:780,c:'#34506a',tuft:.6,sa:.4}],{sc:'20,20,50',seed:61});
 // small homes with warm windows, a long way off
 for(const[x,s]of[[260,.9],[470,.7],[700,.8]]){const y=yAt(LS[2].pts,x)+10;at(c,x,y,s,()=>{cut(c,'M -40 0 V -48 H 40 V 0 Z','#6b5a80',{blur:5});cut(c,'M -52 -44 L 0 -88 L 52 -44 Z','#4a3f66',{blur:5});cut(c,'M -12 -36 h 24 v 24 h -24 Z','#ffd873',{blur:12,ox:0,oy:0,a:.8,sc:'255,210,110'})})}
 trail(c,'M 420 860 C 560 700 640 640 760 600 C 840 570 880 520 920 470');flowers(c,LS[3].pts,30,{cols:['#d9cfe8','#e6c0d0','#f0e0b0'],mid:'#e0b860',sc:'10,10,30',a:.4});
 dusk(c,1050,420,420,.22);glowbug(c,1050,400,2.1,{})}
// 2 · five birds on a branch, pressed together
function page2(c){nsky(c,2,760);starfield(c,{n:12,dots:180,y1:420,big:[7,14],avoid:(x,y)=>x<520||Math.hypot(x-1330,y-330)<230||Math.hypot(x-1180,y-150)<120});moon(c,1180,150,48);
 hills(c,[{y:690,a:70,f:.0032,o:4,c:'#5a5a90',t:.3},{y:780,a:60,f:.004,o:3,c:'#454f82',t:.4}],{sc:'15,15,45',seed:62});
 roundTree(c,110,1010,{r:380,cy:190,tw:150,cols:['#2c4a5c','#376072','#457886','#5a909a'],trunk:'#4d3d52',sc:'10,12,40'});
 limb(c,'M 130 640 Q 560 560 1090 606',34,'#5d4a58',{blur:10,oy:5});for(const[x,y,a]of[[420,612,.9],[1000,612,.7],[1086,606,.1],[560,600,1.3]])at(c,x,y,1.3,()=>cut(c,'M 0 0 C 10 -13 32 -13 44 0 C 32 13 10 13 0 0 Z','#457886',{blur:4}),a);
 [[480,2.35],[610,2.35],[740,2.35],[868,2.35],[972,1.65]].forEach(([x,s],i)=>asleep(c,i,x,588-(i===4?-6:0),{s}));
 dusk(c,1180,470,480,.32);glowbug(c,1330,400,1.55,{flip:true,look:[.6,.4],eyes:'happy'})}
// 3 · the ducks, bills under their wings
function tucked(c,x,y,s,col='#e9c557',dk='#c99a34'){at(c,x,y,s,()=>{
 cut(c,'M -96 -40 C -84 -26 -70 -28 -58 -34 C -30 -52 40 -56 70 -34 C 92 -16 74 14 40 18 L -40 18 C -76 14 -96 -12 -96 -40 Z',col);
 cut(c,el(12,-54,31,28),col);pen(c,'M 14 -58 Q 21 -51 28 -58',3.2);c.fillStyle='rgba(238,110,100,.3)';c.fill(el(33,-49,6,4));
 cut(c,'M -62 -22 C -46 -58 14 -56 34 -34 C 30 -4 -32 6 -62 -22 Z',dk,{blur:5,a:.28})})}
function page3(c){nsky(c,3,620);starfield(c,{n:12,dots:180,y1:360,big:[7,14],avoid:(x,y)=>Math.hypot(x-1000,y-130)<120||Math.hypot(x-1210,y-330)<230});moon(c,1000,130,50);
 hills(c,[{y:470,a:60,f:.0032,o:4,c:'#565c92',t:.3},{y:525,a:46,f:.004,o:3,c:'#414d80',t:.45}],{sc:'15,15,45',seed:63});
 hills(c,[{fn:x=>560,y:560,c:'#4d6a9c',sa:.2},{fn:x=>640+Math.sin(x*.012)*5,y:640,c:'#43608f',sa:.16},{fn:x=>740+Math.sin(x*.01+2)*6,y:740,c:'#3a5584',sa:.16}],{sc:'10,15,45'});
 for(const[x,y,w]of[[960,600,120],[1010,628,76],[985,656,46]])limb(c,`M ${x-w/2} ${y} H ${x+w/2}`,7,'#f3e6bd',{blur:3,a:.1});
 for(const[x,y,w]of[[300,790,120],[1180,810,150],[1400,700,96]]){cut(c,`M ${x} ${y} L ${x+w*.9} ${y-w*.1} A ${w} ${w*.3} 0 1 1 ${x+w*.8} ${y-w*.18} Z`,'#3f7a72',{blur:5})}
 tucked(c,640,680,2.3);tucked(c,1086,738,1.05,'#f2d272','#d4a845');tucked(c,318,734,1.05,'#f2d272','#d4a845');
 for(const[x,h,k]of[[90,330,0],[130,400,1],[172,300,0],[1500,380,1],[1545,300,0]]){limb(c,`M ${x} 900 Q ${x+10} ${900-h*.5} ${x+(k?16:-10)} ${900-h}`,9,'#3a6660');limb(c,`M ${x+(k?16:-10)} ${900-h-10} v -62`,24,'#7a5648')}
 dusk(c,1010,480,500,.36);glowbug(c,1210,390,1.5,{flip:true,look:[.6,.5],eyes:'happy',hush:false})}
// 4 · fish asleep with their eyes open, seen from under the water
function fish(c,x,y,s,col,dk,flip=false,rot=0){at(c,x,y,s,()=>{cut(c,'M -58 0 C -80 -34 -104 -40 -112 -34 C -104 -12 -104 12 -112 34 C -104 40 -80 34 -58 0 Z',dk);cut(c,'M -20 -36 C -6 -62 26 -62 40 -50 L 34 -28 Z',dk,{blur:4});const b=new Path2D('M -66 0 C -40 -46 40 -54 78 -6 C 84 0 84 4 78 10 C 40 52 -40 46 -66 0 Z');cut(c,b,col);
 within(c,b,()=>{for(const dx of[-26,4])cut(c,`M ${dx} -60 q 22 60 0 120 l 14 0 q 22 -60 0 -120 Z`,dk,{blur:3,a:.18})});cut(c,'M -8 8 C 8 4 20 12 18 26 C 2 34 -14 26 -8 8 Z',dk,{blur:3});
 cut(c,el(50,-8,13),'#fffdf4',{blur:2,a:.2});c.fillStyle='#2c2420';c.fill(el(51,-6,7));c.fillStyle='#fff';c.fill(el(53.5,-9,2.4));pen(c,'M 68 12 Q 74 15 79 10',2.6);c.fillStyle='rgba(238,110,100,.3)';c.fill(el(48,13,7,4.6))},rot,flip)}
function page4(c){nsky(c,4,260);starfield(c,{n:5,dots:60,y1:120,big:[6,10],avoid:(x,y)=>Math.abs(x-1160)<220});
 hills(c,[{fn:x=>230+Math.sin(x*.012)*9,y:230,c:'#4a6fa6',sa:.2},{fn:x=>356+Math.sin(x*.009+1)*12,y:350,c:'#3d6098',sa:.16},{fn:x=>520+Math.sin(x*.008+3)*14,y:520,c:'#325285',sa:.16},{fn:x=>690+Math.sin(x*.007+5)*14,y:690,c:'#284573',sa:.16}],{sc:'8,14,45'});
 c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,230,0,820);g.addColorStop(0,'rgba(255,214,130,.34)');g.addColorStop(1,'rgba(255,214,130,0)');c.fillStyle=g;c.fill(new Path2D('M 1040 232 L 1260 232 L 1180 830 L 420 830 Z'));c.restore();
 hills(c,[{fn:x=>818+fbm(x*.004,2,3)*30,y:810,c:'#6a6a86',sa:.35}],{sc:'8,10,35'});
 for(const[x,h,k,col]of[[110,430,1,'#3f8a7a'],[170,330,-1,'#357467'],[1390,480,-1,'#3f8a7a'],[1452,360,1,'#357467'],[1520,440,1,'#3f8a7a']])limb(c,`M ${x} 860 C ${x+50*k} ${860-h*.33} ${x-50*k} ${860-h*.66} ${x+20*k} ${860-h}`,26,col);
 fish(c,700,560,2.3,'#e8935a','#c96f3f');fish(c,1080,690,1.25,'#8fb6d9','#6a93bd',true);fish(c,380,700,1.05,'#e3b75c','#c0903a');
 for(const[x,y,r]of[[912,500,11],[930,456,8],[916,418,14],[958,640,8],[966,604,11]]){cut(c,el(x,y,r),'#a9c8e6',{blur:3,a:.2});c.fillStyle='rgba(255,255,255,.75)';c.fill(el(x-r*.3,y-r*.35,r*.28))}
 for(const[x,y,r,col]of[[280,846,26,'#8d8aa4'],[330,858,18,'#a5a0b4'],[1240,850,30,'#8d8aa4']])cut(c,el(x,y,r,r*.7),col,{blur:5});
 dusk(c,860,470,560,.42);glowbug(c,1160,130,1.15,{look:[-.4,.9],flip:true})}
// 5 · the snail has shut its front door
function shroom(c,x,y,s,col){at(c,x,y,s,()=>{cut(c,'M -26 0 C -18 -50 -20 -90 -24 -130 L 24 -130 C 20 -90 20 -50 28 0 Z','#e9d8c4');cut(c,'M -120 -116 C -116 -210 -50 -246 0 -246 C 50 -246 116 -210 120 -116 C 70 -96 -70 -96 -120 -116 Z',col,{blur:10,oy:5});for(const[a,b,r]of[[-56,-168,17],[4,-206,20],[60,-160,15],[-4,-142,12]])cut(c,el(a,b,r,r*.86),'#f6e8d6',{blur:3})})}
function page5(c){nsky(c,5,700);starfield(c,{n:14,dots:200,y1:380,big:[7,14],avoid:(x,y)=>Math.hypot(x-820,y-120)<120||Math.hypot(x-1230,y-360)<240||x<520});moon(c,820,120,52);
 const LS=hills(c,[{y:600,a:70,f:.0032,o:4,c:'#3a4680',t:.35},{y:680,a:50,f:.004,o:3,c:'#2e3f6c',t:.45},{fn:x=>756+fbm(x*.003+4,2,3)*18,y:750,c:'#2f5560',tuft:.6,tl:1.3,sa:.45,skipTuft:x=>x>220&&x<1010}],{sc:'8,10,35',seed:65});
 shroom(c,330,796,2.2,'#b5524c');shroom(c,112,806,1.15,'#c4705a');
 groundShadow(c,730,802,190,'#0c1830',.5);
 at(c,730,796,4.1,()=>{cut(c,el(0,-37,38,37),'#c9973a',{blur:9});cut(c,el(2,-36,28,27),'#dcb356',{blur:4,a:.24});pen(c,'M 28 -23 C 16 -3 -26 -9 -24 -39 C -22 -63 16 -63 18 -39 C 18 -31 14 -26 8 -24',3.4,'#a5762a');
  cut(c,'M -17 0 V -20 A 11 11 0 0 1 5 -20 V 0 Z','#7a4f38',{blur:3});cut(c,'M -14.6 0 V -20 A 8.6 8.6 0 0 1 2.6 -20 V 0 Z','#a56a45',{blur:1.5,a:.2});const st=new Path2D();star5(st,-6,-19,4.4);cut(c,st,'#ffd873',{blur:4,ox:0,oy:0,a:.8,sc:'255,210,110'});c.fillStyle='#f3c95c';c.fill(el(-.8,-9,1.1))});
 flowers(c,LS[2].pts,26,{avoid:[[180,1010]],cols:['#c9c3e6','#e6c7d8','#f0e0b0'],mid:'#e0b860',sc:'5,5,25',a:.4});
 dusk(c,950,540,460,.46);glowbug(c,1230,470,1.75,{flip:true,look:[.7,.5],eyes:'happy'})}
// 6 · the fox, arms round its own tail
function page6(c){nsky(c,6,700);starfield(c,{n:18,dots:240,y1:400,big:[7,15],avoid:(x,y)=>Math.hypot(x-640,y-120)<120||Math.hypot(x-1270,y-330)<230});moon(c,640,120,54);
 const LS=hills(c,[{y:570,a:70,f:.0032,o:4,c:'#2f3b76',t:.35},{y:650,a:50,f:.004,o:3,c:'#253363',t:.45},{fn:x=>770+fbm(x*.003+1,3,3)*22,y:760,c:'#1f3c50',tuft:.7,tl:1.4,sa:.45,skipTuft:x=>x>330&&x<1110}],{sc:'5,8,25',seed:66});
 const fx=720,fy=yAt(LS[2].pts,fx)+6;groundShadow(c,fx+10,fy+40,380,'#0c1830',.5);foxSleep(c,{x:fx,y:fy,s:1.9,pal:{fur:'#d27447',furD:'#ad5a3c',cream:'#efe2d2',sock:'#2c2232'},sc:'5,8,25'});
 const g=new Path2D();for(let x=320;x<1130;x+=7){if(R()<.5)continue;const y=fy+48+rnd(0,26),h=rnd(14,46);g.moveTo(x-3,y+6);g.lineTo(x+rnd(-8,8),y-h);g.lineTo(x+3,y+6);g.closePath()}pf(c,g,'#24495a',{blur:6,ox:2,oy:-2,a:.4,sc:'5,8,25'});
 flowers(c,LS[2].pts,24,{avoid:[[320,1130]],cols:['#c9c3e6','#e6c7d8','#f0e0b0'],mid:'#e0b860',sc:'5,5,25',a:.4,y0:30});
 dusk(c,1050,540,500,.44);glowbug(c,1280,440,1.6,{flip:true,look:[.7,.5],eyes:'happy'})}
// 7 · two big eyes in the dark
function page7(c){nsky(c,7,800);starfield(c,{n:12,dots:220,y1:420,big:[7,13],avoid:(x,y)=>x<900});
 hills(c,[{y:720,a:60,f:.0032,o:4,c:'#1c2656',t:.35},{y:800,a:50,f:.004,o:3,c:'#151e48',t:.45}],{sc:'2,4,18',seed:67});
 roundTree(c,470,1040,{r:500,cy:330,tw:190,cols:['#101a3c','#152247','#1a2a52','#203260'],trunk:'#141b3c',sc:'0,2,16'});
 for(const sd of[-1,1]){const x=500+sd*92;glow(c,x,390,40,150,'#ffd873',.3);cut(c,el(x,390,66),'#ffd873',{blur:16,ox:0,oy:0,a:.6,sc:'255,210,110'});cut(c,el(x,390,50),'#fff0b8',{blur:3,a:.1});c.fillStyle='#17132a';c.fill(el(x+9,394,29));c.fillStyle='#fff';c.fill(el(x+19,382,9))}
 dusk(c,1010,460,560,.3);glowbug(c,1200,500,1.7,{flip:true,eyes:'wide',mouth:'o',look:[.8,-.2]})}
// 8 · the owl keeps watch (4:3, full page; the words go over the bottom third)
function owl(c,x,y,s){at(c,x,y,s,()=>{
 cut(c,'M 0 -196 C 62 -196 84 -140 82 -78 C 80 -24 44 0 0 0 C -44 0 -80 -24 -82 -78 C -84 -140 -62 -196 0 -196 Z','#8a6a58',{blur:10,oy:5});
 for(const sd of[-1,1])mir(c,sd,()=>{cut(c,'M 20 -184 C 40 -196 60 -214 72 -212 C 76 -190 70 -166 58 -152 Z','#7a5b4c')});
 cut(c,el(0,-62,52,56),'#e6d0b4',{blur:4});for(const[r,n]of[[-92,3],[-68,4],[-44,3]])for(let i=0;i<n;i++)pen(c,`M ${(i-(n-1)/2)*26-9} ${r} q 9 12 18 0`,4,'#b08a6c');
 for(const sd of[-1,1])mir(c,sd,()=>{cut(c,'M 62 -122 C 98 -96 96 -34 58 -10 C 46 -44 46 -90 62 -122 Z','#6f5244',{blur:7});cut(c,el(33,-140,35),'#f3e3c8',{blur:4});cut(c,el(33,-140,25),'#ffd873',{blur:2,a:.2});c.fillStyle='#231c2e';c.fill(el(31,-139,14));c.fillStyle='#fff';c.fill(el(36,-145,4.6));for(const t of[-9,0,9])cut(c,el(26+t,-1,6,9),'#e0a04a',{blur:2})});
 cut(c,'M -11 -128 L 11 -128 L 0 -106 Z','#e0a04a',{blur:3})})}
function page8(c){nsky(c,8,900);const mx=640,my=300;starfield(c,{n:20,dots:300,y1:560,big:[7,15],avoid:(x,y)=>Math.hypot(x-mx,y-my)<310});
 glow(c,mx,my,120,560,'#dfe6ff',.32);cut(c,el(mx,my,250),'#fdf0c4',{blur:26,ox:0,oy:0,a:.6,sc:'255,240,190'});for(const[x,y,r]of[[-120,-90,34],[110,-130,24],[150,40,30],[-150,70,22]])cut(c,el(mx+x,my+y,r),'#f3e2ae',{blur:3,a:.1});
 limb(c,'M -20 640 Q 520 560 1010 566 Q 1110 566 1160 540',40,'#3a3048',{blur:12,oy:6});limb(c,'M 900 570 Q 980 610 1060 612',18,'#3a3048');for(const[x,y,a]of[[1150,540,-.3],[1056,612,.3],[260,606,1.1],[930,590,1.3]])at(c,x,y,1.4,()=>cut(c,'M 0 0 C 10 -13 32 -13 44 0 C 32 13 10 13 0 0 Z','#2f5560',{blur:4}),a);
 owl(c,620,560,2.05);glowbug(c,1010,330,1.35,{flip:true,eyes:'happy',look:[.5,0]})}
// 9 · little bear in his mother's arms
function page9(c){sky(c,[[0,'#4a4468'],[1,'#5f5474']],0,H);for(let x=30;x<W;x+=104)cut(c,`M ${x} -10 h 46 V ${H} h -46 Z`,'#574d70',{blur:2,a:.1});
 at(c,1290,250,1.25,()=>{cut(c,'M -128 -138 h 256 v 276 h -256 Z','#a5806a',{blur:10,oy:5});cut(c,'M -108 -118 h 216 v 236 h -216 Z','#10173f',{blur:2});within(c,'M -108 -118 h 216 v 236 h -216 Z',()=>{const s0=[[-70,-80,9],[-20,-92,6],[-84,-20,6],[84,40,7]];for(const[x,y,r]of s0){const p=new Path2D();star5(p,x,y,r);cut(c,p,'#fbe9a8',{blur:4})}cut(c,P(crescent(62,-66,26,-.4)),'#fdf0c4',{blur:6});
  glowbug(c,-62,44,.5,{look:[-.7,.5],eyes:'happy'})});cut(c,'M -5 -118 h 10 v 236 h -10 Z','#a5806a',{blur:3});cut(c,'M -150 132 h 300 v 22 h -300 Z','#a5806a',{blur:6})});
 cut(c,'M 60 900 V 400 Q 60 330 130 330 H 1010 Q 1080 330 1080 400 V 900 Z','#8a6450',{blur:14,oy:6});cut(c,'M 100 900 V 420 Q 100 372 148 372 H 992 Q 1040 372 1040 420 V 900 Z','#7a5644',{blur:3,a:.2});
 cut(c,'M 170 500 Q 160 430 240 436 H 900 Q 980 430 970 500 L 990 700 H 150 Z','#ece2ea',{blur:10,oy:4});
 critter(c,{kind:'bear',x:490,y:950,s:2.95,eyes:'shut',mouth:'smile',tilt:.12,top:'#d98fa0',L:null,R:null,pose:'bust',pal:dimP({fur:'#a5754a',dk:'#85592f',belly:'#e6cda8'},.12)});
 critter(c,{kind:'bear',x:735,y:932,s:1.85,eyes:'shut',mouth:'smile',tilt:-.2,top:'#e3b75c',L:null,R:null,pose:'bust',pal:dimP({fur:'#b98557',dk:'#99683f',belly:'#f0d9b5'},.1)});
 limb(c,'M 372 712 Q 470 830 700 800 Q 800 790 846 756',62,'#c97f92',{blur:10,oy:5});cut(c,el(858,748,33,31),mixc('#a5754a','#26305f',.12),{blur:5});
 cut(c,'M 40 830 Q 300 776 560 812 Q 820 846 1100 796 V 920 H 40 Z','#6d86b8',{blur:14,oy:-4,a:.4});for(let i=0;i<9;i++){const p=new Path2D();star5(p,110+i*118,868+(i%2)*14,13,i);cut(c,p,'#a9bbdf',{blur:2,a:.2})}
 dusk(c,900,520,560,.42)}
// 10 · the lantern is out (the birds, the fox, the snail and the ducks asleep again, very small; no light in the bears' house; the owl awake in the tree)
function page10(c){nsky(c,10,760);starfield(c,{n:26,dots:420,y1:470,big:[7,15],avoid:(x,y)=>Math.hypot(x-800,y-170)<130||x<330});moon(c,800,170,70);
 const LS=hills(c,[{y:560,a:70,f:.0032,o:4,c:'#202a5c',t:.35,rim:'rgba(190,205,255,.2)'},{y:650,a:50,f:.004,o:3,c:'#18234e',t:.45,rim:'rgba(190,205,255,.16)'},{fn:x=>716+fbm(x*.003+1,3,3)*20,y:700,c:'#142c42',tuft:.6,sa:.45}],{sc:'2,4,18',seed:70});
 roundTree(c,120,800,{r:235,cy:330,tw:84,cols:['#14283f','#1a3450','#20405c','#284c68'],trunk:'#2c2440',sc:'0,2,16'});limb(c,'M 130 560 Q 280 530 440 548',15,'#2c2440');[250,292,334,376,412].forEach((x,i)=>asleep(c,i,x,540+(i===4?3:0),{s:i===4?.55:.78}));owl(c,152,392,.42);
 cut(c,el(1290,824,250,42),'#2a4674',{blur:4});cut(c,el(1290,820,200,28),'#34528a',{blur:2,a:.12});tucked(c,1270,808,.66,'#c9a94e','#a5822f');tucked(c,1400,818,.34,'#c9a94e','#a5822f');tucked(c,1148,822,.34,'#c9a94e','#a5822f');
 foxSleep(c,{x:838,y:786,s:.62,pal:{fur:'#b8653f',furD:'#96502f',cream:'#d9ccc4',sock:'#241c2c'},sc:'2,4,18'});
 at(c,1004,772,.86,()=>{cut(c,el(0,-37,38,37),'#a87f33',{blur:6});cut(c,el(2,-36,28,27),'#b8944a',{blur:3});pen(c,'M 28 -23 C 16 -3 -26 -9 -24 -39 C -22 -63 16 -63 18 -39 C 18 -31 14 -26 8 -24',3.4,'#85602a');cut(c,'M -16 0 V -20 A 10 10 0 0 1 4 -20 V 0 Z','#6a4432',{blur:2})});
 const hy=yAt(LS[1].pts,1130)+8;at(c,1130,hy,.95,()=>{cut(c,'M -40 0 V -48 H 40 V 0 Z','#3a3560',{blur:5});cut(c,'M -52 -44 L 0 -88 L 52 -44 Z','#2a2650',{blur:5});cut(c,'M -12 -36 h 24 v 24 h -24 Z','#1a1c40',{blur:2})});
 flowers(c,LS[2].pts,20,{avoid:[[520,1560],[0,200]],cols:['#8d8cc0','#a58cae','#b5a98a'],mid:'#a08850',sc:'2,4,18',a:.4,y0:60});
 dusk(c,800,420,700,.3);
 // close by, on a leaf: the firefly itself, its lantern dark
 at(c,470,846,1,()=>{cut(c,'M -190 26 C -120 -34 110 -44 230 6 C 120 62 -90 66 -190 26 Z','#3a7a6c',{blur:10,oy:5});pen(c,'M -170 24 Q 20 0 210 7',4,'rgba(190,230,210,.4)')});
 glowbug(c,440,800,1.02,{lit:false,eyes:'shut',rot:-.12,lamp:null});lantern(c,590,800,1.05,false)}
// Cover (4:3): the firefly with a paw to its mouth. The title goes over the bottom quarter.
function cover(c){nsky(c,6,760);starfield(c,{n:20,dots:260,y1:520,big:[8,16],avoid:(x,y)=>Math.hypot(x-640,y-330)<330||Math.hypot(x-190,y-150)<130});moon(c,190,160,62);
 const LS=hills(c,[{y:590,a:70,f:.0035,o:4,c:'#2f3b76',t:.35},{y:660,a:50,f:.004,o:3,c:'#253363',t:.45},{fn:x=>716+fbm(x*.004+1,3,3)*18,y:710,c:'#1b3548',tuft:.6,sa:.45}],{sc:'5,8,25',seed:66});
 foxSleep(c,{x:930,y:736,s:.86,pal:{fur:'#c96f45',furD:'#a6573c',cream:'#e7dccf',sock:'#2a2232'},sc:'5,8,25'});[210,276,340].forEach((x,i)=>asleep(c,[0,1,4][i],x,yAt(LS[2].pts,x)+8,{s:[1.25,1.25,.9][i]}));
 dusk(c,640,390,480,.34);glowbug(c,600,380,2.7,{hush:true,lamp:[-66,52]})}

// ---------- the book ----------
const DARK={grain:.15,mottle:.04,vig:.24};
const BOOK=[{name:'cover',w:1200,paint:cover,seed:9,fin:DARK},
 ...[page1,page2,page3,page4,page5,page6,page7].map((paint,i)=>({name:`p0${i+1}`,w:1600,paint,seed:1001+i,fin:DARK})),
 {name:'p08',w:1200,paint:page8,seed:1008,fin:DARK},{name:'p09',w:1600,paint:page9,seed:1009,fin:DARK},{name:'p10',w:1600,paint:page10,seed:1010,fin:DARK}];
