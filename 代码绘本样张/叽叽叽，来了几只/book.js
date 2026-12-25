// id: chirp-count | title: 叽叽叽，来了几只？
/* A counting book in paper cut. 剪纸绘本/build.mjs puts this between the shared paper pieces (pf, hills,
   roundTree, foxPaper, foxSleep, ...) and renderPage.
   The daytime pages share one scene and one seed, so only the birds and the branch change from page to page.
   What has to be counted is never random: every bird comes from FLOCK, in order, left to right. */

// ---------- the five birds ----------
const FLOCK=[
 {col:'#4c8fc6',dk:'#346a9e',belly:'#fdebcf',s:1.5},              // 1 · the blue bird of the fox books
 {col:'#f2bf41',dk:'#cf9226',belly:'#fff6dc',s:1.5,crest:1},      // 2
 {col:'#dd604d',dk:'#b0443a',belly:'#ffe6d6',s:1.5},              // 3
 {col:'#8d76c0',dk:'#6a569b',belly:'#efe7f8',s:1.5,crest:1},      // 4
 {col:'#f0a0b4',dk:'#d4758f',belly:'#fff1ef',s:.92,beak:'#e8823c'},// 5 · the smallest
];
const SH={blur:5,ox:1.5,oy:2.5,a:.32,sc:'35,30,40'};
function crest(c,b){pf(c,new Path2D('M 10 -53 C 4 -62 -4 -66 -10 -65 C -6 -60 -2 -56 2 -50 Z M 15 -55 C 12 -66 6 -72 0 -74 C 2 -66 4 -60 8 -53 Z'),b.dk,SH)}
// Perched, singing or quiet; rot leans it with the branch.
function perch(c,i,x,y,{rot=0,flip=false,open=true,s=FLOCK[i].s}={}){const b=FLOCK[i];
 c.save();c.translate(x,y);c.rotate(rot);
 if(b.crest){c.save();c.scale(flip?-s:s,s);crest(c,b);c.restore()}
 birdie(c,0,0,s,{flip,open,col:b.col,dk:b.dk,belly:b.belly,beak:b.beak});c.restore()}
// In the air: both wings up, legs tucked away.
function flying(c,i,x,y,{rot=0,flip=false,open=true,s=FLOCK[i].s,wing=1}={}){const b=FLOCK[i],beak=b.beak||'#f2a541';
 c.save();c.translate(x,y);c.scale(flip?-s:s,s);c.rotate(rot);
 pf(c,new Path2D(`M 6 -8 C 10 ${-40*wing} 30 ${-62*wing} 46 ${-68*wing} C 46 ${-44*wing} 38 ${-18*wing} 20 0 Z`),shade(b.dk,-.12),SH);
 pf(c,new Path2D('M -14 0 C -30 -6 -46 -6 -60 -2 C -50 4 -52 10 -60 14 C -44 16 -28 14 -12 10 Z'),b.dk,SH);
 if(b.crest){c.save();c.translate(4,24);crest(c,b);c.restore()}
 const body=new Path2D();body.ellipse(0,4,25,18,-.1,0,6.2832);body.moveTo(35,-10);body.arc(21,-10,14,0,6.2832);pf(c,body,b.col,SH);
 c.save();c.clip(body);pf(c,new Path2D('M -20 14 C 0 30 30 22 36 0 C 38 -8 34 -12 28 -8 C 20 6 4 12 -20 12 Z'),b.belly,{...SH,blur:3,a:.2});c.restore();
 pf(c,new Path2D(`M 8 -2 C 4 ${-34*wing} -14 ${-66*wing} -40 ${-78*wing} C -42 ${-48*wing} -34 ${-14*wing} -14 6 C -6 10 4 8 8 -2 Z`),b.dk,SH);
 if(open){pf(c,new Path2D('M 32 -17 L 48 -16 L 33 -10 Z'),beak,{...SH,blur:2});pf(c,new Path2D('M 33 -8 L 45 -3 L 32 -5 Z'),shade(beak,-.15),{...SH,blur:2})}
 else pf(c,new Path2D('M 32 -15 L 47 -10 L 32 -5 Z'),beak,{...SH,blur:2});
 c.fillStyle='#2a2020';c.beginPath();c.arc(26,-13,2.9,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(27,-14,1,0,7);c.fill();
 c.fillStyle='rgba(240,120,110,.35)';c.beginPath();c.ellipse(23,-4,4,2.4,0,0,7);c.fill();
 c.restore()}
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
// One paper note per chirp, so the notes count too.
function note(c,x,y,s,col,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
 const p=new Path2D();p.ellipse(0,0,10,7.4,-.35,0,6.2832);p.moveTo(6,-2);p.lineTo(6,-38);p.lineTo(10.5,-38);p.lineTo(10.5,-2);p.closePath();
 p.moveTo(8,-38);p.bezierCurveTo(12,-28,24,-28,22,-12);p.bezierCurveTo(19,-20,12,-22,9,-24);p.closePath();
 pf(c,p,col,{blur:4,ox:1,oy:2,a:.3,sc:'35,30,40'});c.restore()}

// ---------- the number on the sun ----------
const DIGIT=['M 0 -56 C 48 -56 48 56 0 56 C -48 56 -48 -56 0 -56 Z','M -20 -32 L 8 -54 L 8 54','M -34 -24 C -34 -68 36 -68 34 -20 C 32 8 -20 26 -36 54 L 38 54',
 'M -32 -42 C -14 -66 34 -60 30 -28 C 28 -6 4 -4 -6 -4 C 12 -4 38 2 36 28 C 34 64 -18 64 -36 38','M 16 54 L 16 -54 L -40 24 L 42 24','M 32 -54 L -22 -54 L -28 -6 C -10 -20 38 -20 38 18 C 38 60 -16 64 -36 40'];
function numberSun(c,x,y,n,k=1){
 sunRings(c,x,y,[[128*k,'#fde7b4'],[106*k,'#fbcf7c'],[86*k,'#f3a04a']],{gr:470*k,gc:'255,232,176',ga:.75});
 if(n===null)return;
 c.save();c.translate(x,y);c.scale(.92*k,.92*k);c.lineWidth=23;c.lineCap='round';c.lineJoin='round';
 c.shadowColor='rgba(110,50,15,.45)';c.shadowBlur=6*S;c.shadowOffsetX=1.5*S;c.shadowOffsetY=3*S;c.strokeStyle='#fffaf0';c.stroke(new Path2D(DIGIT[n]));c.restore()}

// ---------- the branch ----------
// Centre line from the trunk to the tip; bend 0 is level, 1 is all the way down on the fox's nose, below 0 it has sprung up.
function branchLine(from,tip0,tip1,bend){const t=lerp,B=bend;
 const p3=[t(tip0[0],tip1[0],B),t(tip0[1],tip1[1],B)],len=tip0[0]-from[0];
 const p1=[from[0]+len*.3,from[1]-50-20*B],p2=[from[0]+len*(.68+.03*B),t(tip0[1]-6,lerp(tip0[1],tip1[1],.2),B)];
 const q=[];for(let i=0;i<=120;i++){const u=i/120,m=1-u;q.push([m*m*m*from[0]+3*m*m*u*p1[0]+3*m*u*u*p2[0]+u*u*u*p3[0],m*m*m*from[1]+3*m*m*u*p1[1]+3*m*u*u*p2[1]+u*u*u*p3[1]])}
 return q}
const onLine=(q,u)=>{const i=clamp(Math.round(u*120),1,119),[x,y]=q[i],a=Math.atan2(q[i+1][1]-q[i-1][1],q[i+1][0]-q[i-1][0]);return{x,y,a}};
const thick=(u,w)=>lerp(w,w*.2,Math.pow(u,.8));
function leaf(c,x,y,a,col,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);pf(c,new Path2D('M 0 0 C 10 -13 32 -13 44 0 C 32 13 10 13 0 0 Z'),col,{blur:4,ox:1,oy:2,a:.3,sc:'25,45,35'});c.strokeStyle='rgba(255,255,240,.35)';c.lineWidth=1.4;c.beginPath();c.moveTo(6,0);c.lineTo(36,0);c.stroke();c.restore()}
function branch(c,q,{w=17,col='#7a5236'}={}){
 for(const[u,da,k,s]of[[.2,.9,0,1],[.34,1.2,1,.9],[.5,.8,2,1],[.66,1.1,0,.9],[.82,.9,1,.95],[.95,1.3,2,.8]]){const p=onLine(q,u);leaf(c,p.x,p.y+thick(u,w)*.6,p.a+da,['#56924d','#76ad57','#9cc66a'][k],s)}
 const up=[],dn=[];q.forEach((p,i)=>{const u=i/120,{a}=onLine(q,u),h=thick(u,w);up.push([p[0]+Math.sin(a)*h,p[1]-Math.cos(a)*h]);dn.push([p[0]-Math.sin(a)*h,p[1]+Math.cos(a)*h])});
 pf(c,P([up.concat(dn.reverse())]),col,{blur:10,ox:3,oy:4,a:.3,sc:'25,45,35'});
 const e=onLine(q,1),z=q[120];leaf(c,z[0]-4,z[1],e.a-.12,'#76ad57',1.05);return z}
const SLOT=[.26,.42,.58,.74,.885],BEND=[0,.08,.18,.3,.45,1];
// The first n birds in their places, each with its one note.
function sitting(c,q,n,{open=true,w=17,look=[]}={}){for(let i=0;i<n;i++){const p=onLine(q,SLOT[i]),lift=thick(SLOT[i],w),x=p.x+Math.sin(p.a)*lift,y=p.y-Math.cos(p.a)*lift;
 perch(c,i,x,y-3,{rot:p.a*.45,open,flip:look[i]});
 if(open){const s=FLOCK[i].s;note(c,x+50*s+4,y-78*s,s*.86,FLOCK[i].dk,i%2?.16:-.12)}}}

// ---------- the scene ----------
const TREE={x:96,from:[120,520]},SUN=[1390,196],FX=1352,TIP0=[1122,430];
const DAY={fur:'#e57a36',furD:'#c6602b',cream:'#fff1dc'};
// Everything that stays put on the daytime pages. Returns where the ground is and where the fox's nose rests.
function meadow(c,n){
 sky(c,[[0,'#9fd0e6'],[.6,'#e2ecdf'],[1,'#f9ecce']],0,680);
 numberSun(c,SUN[0],SUN[1],n);
 cloud(c,640,70,230,{a:.13});cloud(c,1010,150,170,{a:.13});
 const LS=hills(c,[
  {y:590,a:85,f:.003,o:4,c:'#cbdfcd',fog:.25},
  {y:645,a:65,f:.0036,o:4,c:'#a8cda6',t:.3},
  {y:705,a:50,f:.0042,o:3,c:'#86b97c',t:.35},
  {fn:x=>806+fbm(x*.003+4,2,3)*26,y:800,c:'#6ca955',tuft:.5,sa:.4,skipTuft:x=>x>1110&&x<1575},
 ],{seed:9});
 roundTree(c,TREE.x,yAt(LS[3].pts,TREE.x)+12,{r:315,cy:150,tw:96});
 flowers(c,LS[3].pts,34,{avoid:[[1090,1580],[20,230]],r:[6,11]});
 const gy=yAt(LS[3].pts,FX);
 return{gy,nose:[FX-204.6*1.2,gy+3-24.6*1.2]}}
const bough=(g,bend)=>branchLine(TREE.from,TIP0,[g.nose[0]-44,g.nose[1]-10],bend);
function sleeper(c,g){groundShadow(c,FX+6,g.gy+26,230,'#2c5a30',.32);foxSleep(c,{x:FX,y:g.gy+3,s:1.2,flip:true,pal:DAY})}
function zzz(c,x,y){for(const[dx,dy,s]of[[0,0,.8],[-34,-46,1.1],[-60,-104,1.5]]){c.save();c.translate(x+dx,y+dy);c.scale(s,s);c.rotate(-.12);c.lineWidth=5.5;c.lineJoin='round';c.lineCap='round';c.strokeStyle='#fffaf0';c.shadowColor='rgba(60,70,95,.35)';c.shadowBlur=4*S;c.shadowOffsetY=2*S;c.stroke(new Path2D('M -10 -11 L 10 -11 L -10 11 L 10 11'));c.restore()}}
function counted(n){return c=>{const g=meadow(c,n||null),q=bough(g,BEND[n]);sleeper(c,g);branch(c,q);sitting(c,q,n);if(n<3)zzz(c,g.nose[0]-24,g.nose[1]-96);return{g,q}}}

// Cover (4:3): the first three birds close up, singing — three 叽 in the title, three birds. The title goes over the bottom quarter.
function cover(c){
 sky(c,[[0,'#9fd0e6'],[.6,'#e2ecdf'],[1,'#f9ecce']],0,680);
 sunRings(c,1085,118,[[112,'#fde7b4'],[93,'#fbcf7c'],[75,'#f3a04a']],{gr:470,gc:'255,232,176',ga:.75});
 cloud(c,640,50,210,{a:.13});
 const LS=hills(c,[
  {y:560,a:80,f:.0035,o:4,c:'#cbdfcd',fog:.25},
  {y:620,a:60,f:.004,o:4,c:'#a8cda6',t:.3},
  {y:680,a:50,f:.005,o:3,c:'#86b97c',t:.35},
  {fn:x=>744+fbm(x*.004+4,2,3)*24,y:740,c:'#6ca955',tuft:.5,sa:.4},
 ],{seed:4});
 roundTree(c,-30,860,{r:330,cy:110,tw:110});
 flowers(c,LS[3].pts,30,{r:[6,12],avoid:[[60,680]]}); // clear of the title
 const q=branchLine([-10,500],[1120,470],[1120,900],.12);branch(c,q,{w:23});
 [.27,.51,.75].forEach((u,i)=>{const p=onLine(q,u),x=p.x,y=p.y-thick(u,23);perch(c,i,x,y-3,{s:2.5,rot:p.a*.4});note(c,x+122,y-196,2,FLOCK[i].dk,i%2?.16:-.12)})}

const page1=counted(0),page2=counted(1),page3=counted(2),page4=counted(3),page5=counted(4),page7=c=>{const{g}=counted(5)(c);
 // three little tickle marks over the nose
 c.save();c.strokeStyle='#fffaf0';c.lineWidth=6;c.lineCap='round';c.shadowColor='rgba(60,40,30,.4)';c.shadowBlur=4*S;for(const a of[-2.1,-1.6,-1.1]){const[x,y]=g.nose;c.beginPath();c.moveTo(x+Math.cos(a)*34,y+Math.sin(a)*34);c.lineTo(x+Math.cos(a)*56,y+Math.sin(a)*56);c.stroke()}c.restore()};

// 6 · the smallest bird is still in the air; the other four have gone quiet to watch it come.
function page6(c){
 const g=meadow(c,null),q=bough(g,BEND[4]);sleeper(c,g);branch(c,q);sitting(c,q,4,{open:false});
 const p=onLine(q,SLOT[4]),fx=p.x+120,fy=p.y-190;
 c.save();c.strokeStyle='rgba(255,252,240,.95)';c.lineWidth=6;c.lineCap='round';c.setLineDash([2,20]);c.shadowColor='rgba(60,70,95,.3)';c.shadowBlur=3*S;c.beginPath();c.moveTo(fx+50,fy-24);c.bezierCurveTo(fx+150,fy-90,fx+210,fy+10,fx+320,fy-50);c.stroke();c.restore();
 flying(c,4,fx,fy,{flip:true,rot:.12,open:false})}

// The fox sitting up, eyes shut, mouth wide open: a sneeze.
function foxSneeze(c,o){const{m,tf}=foxShapes(o,4),pal={...FOXC,...o.pal},h=d=>P(headPolys(tf,d));
 for(const p of FOX){
  if(p.id==='head'){pf(c,h('M 262 150 C 290 158 318 176 330 196 C 312 206 270 200 244 172 Z'),pal.cream,{blur:6,a:.34});pf(c,h('M 270 148 L 338 150 C 334 166 328 178 322 188 C 300 176 284 164 270 148 Z'),'#8e2f36',{blur:3,a:.2});pf(c,h('M 288 160 C 300 162 314 172 320 184 C 306 180 296 172 288 160 Z'),'#ef8f8f',{blur:2,a:.2})}
  c.save();if(p.clip)c.clip(P(m[p.clip]));paperFill(c,P(m[p.id]),pal[p.c],{blur:p.clip?4:8,ox:1.5,oy:3,a:.34});c.restore()}
 c.fillStyle=pal.sock;c.fill(P(circ(343,143,7,20).map(q=>q.map(v=>tf(v,'head')))));
 c.strokeStyle=pal.sock;c.lineWidth=4.2*o.s;c.lineCap='round';c.lineJoin='round';line(c,headPolys(tf,'M 258 100 L 280 109 L 260 118',2)[0]);c.stroke();
 return tf}

// 8 · the sneeze (4:3, full page): the branch springs up and all five birds are in the air. The text goes over the bottom third.
function page8(c){
 sky(c,[[0,'#9fd0e6'],[.6,'#e2ecdf'],[1,'#f9ecce']],0,680);
 const LS=hills(c,[
  {y:480,a:70,f:.0035,o:4,c:'#cbdfcd',fog:.25},
  {y:540,a:55,f:.004,o:4,c:'#a8cda6',t:.3},
  {y:590,a:45,f:.005,o:3,c:'#86b97c',t:.35},
  {fn:x=>640+fbm(x*.004+4,2,3)*22,y:640,c:'#5b9648',tuft:.5,sa:.4,skipTuft:x=>x>800&&x<1100},
 ],{seed:4});
 const o={x:965,y:yAt(LS[3].pts,965)+6,s:.92,flip:true,tilt:.1,pal:DAY},mouth=foxTf(o)([352,170],'head');
 // the blast: paper rays fanning out from the mouth
 for(let i=0;i<9;i++){const a=Math.PI+.02+(i-3.2)*.17,r0=54,r1=[330,250,390,280,420,290,380,250,235][i],w=i%2?.03:.042,p=new Path2D();p.moveTo(mouth[0]+Math.cos(a)*r0,mouth[1]+Math.sin(a)*r0);p.lineTo(mouth[0]+Math.cos(a-w)*r1,mouth[1]+Math.sin(a-w)*r1);p.lineTo(mouth[0]+Math.cos(a+w)*r1,mouth[1]+Math.sin(a+w)*r1);p.closePath();pf(c,p,i%2?'#fff6df':'#fde2a2',{blur:5,ox:1,oy:2,a:.22,sc:'60,50,40'})}
 roundTree(c,-46,760,{r:270,cy:110,tw:92});
 branch(c,branchLine([-20,450],[520,330],[520,620],-.1),{w:17});
 for(const[x,y,a,k,s]of[[250,520,.5,0,.8],[420,590,-.4,1,.7],[560,480,2.2,2,.8],[330,380,1.1,1,.7],[690,560,-.8,0,.7]])leaf(c,x,y,a,['#56924d','#76ad57','#9cc66a'][k],s);
 groundShadow(c,o.x,o.y+4,130,'#2c5a30',.35);foxSneeze(c,o);
 [[345,215,.3,true,1.5],[500,140,-.2,false,1.5],[700,205,.25,true,1.5],[880,140,-.22,false,1.5],[1080,215,-.3,false,1.05]].forEach(([x,y,rot,flip,s],i)=>flying(c,i,x,y,{rot,flip,s,wing:i%2?1:.85}))}

// 9 · nobody left: the empty branch, five feathers drifting down, the fox sitting up and wondering.
function feather(c,x,y,a,col,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);pf(c,new Path2D('M -26 0 C -14 -13 12 -13 26 -2 C 14 9 -12 11 -26 0 Z'),col,{blur:4,ox:1,oy:2,a:.3,sc:'35,30,40'});c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.8;c.lineCap='round';c.beginPath();c.moveTo(-34,3);c.quadraticCurveTo(-6,-2,20,-2);c.stroke();c.restore()}
function page9(c){
 const g=meadow(c,0),q=bough(g,0);
 branch(c,q);
 [[430,600,.5],[600,690,-.3],[760,585,.9],[905,680,.2],[1040,600,-.6]].forEach(([x,y,a],i)=>feather(c,x,y,a,FLOCK[i].col,i===4?.8:1.15));
 groundShadow(c,FX+10,g.gy+6,150,'#2c5a30',.32);foxPaper(c,{x:FX,y:g.gy+5,s:.98,flip:true,tilt:-.34,pal:DAY})}

// 10 · night: the fox asleep again and all five birds, in the same order, asleep along its back.
function page10(c){
 sky(c,[[0,'#121a42'],[.55,'#25316a'],[1,'#3a4782']],0,700);
 const mx=1330,my=150;glow(c,mx,my,30,280,'#dfe6ff',.22);
 starfield(c,{n:18,dots:280,y1:360,big:[8,18],avoid:(x,y)=>Math.hypot(x-mx,y-my)<120});
 pf(c,P(crescent(mx,my,62,-.4)),'#fdf0c4',{blur:16,ox:0,oy:0,a:.6,sc:'255,240,190'});
 const LS=hills(c,[
  {y:560,a:60,f:.004,o:4,c:'#2a3870',rim:'rgba(190,205,255,.25)'},
  {y:640,a:50,f:.005,o:3,c:'#212e60',t:.45,th:40,rim:'rgba(190,205,255,.2)'},
  {fn:x=>786+fbm(x*.003+1,3,3)*24,y:780,c:'#1d3a4c',tuft:.7,tl:1.4,sa:.45,skipTuft:x=>x>430&&x<1230},
 ],{sc:'5,5,20'});
 const s=2,x=820,y=yAt(LS[2].pts,820)+4;
 groundShadow(c,x+10,y+44,400,'#0c1830',.5);
 // the line of its back: haunch to neck, from the same outline foxSleep cuts the body with
 const back=sample(FOXZ.find(p=>p.id==='body').d,2)[0].map(([a,b])=>[x+(a-200)*s,y+(b-400)*s]).filter(p=>p[1]<y-120*0);
 const top=u=>back.reduce((a,b)=>Math.abs(b[0]-u)<Math.abs(a[0]-u)&&b[1]<y-60?b:a,[1e9,0]);
 foxSleep(c,{x,y,s,pal:{fur:'#d27447',furD:'#ad5a3c',cream:'#efe2d2',sock:'#2c2232'},sc:'5,8,25'});
 [.0,.25,.5,.75,1].forEach((t,i)=>{const px=lerp(x-172,x+116,t),p=top(px),l=top(px-18),r=top(px+18);asleep(c,i,px,p[1]+7,{s:i===4?1.02:1.42,rot:Math.atan2(r[1]-l[1],r[0]-l[0])*.5})});
 const gr=new Path2D();for(let k=420;k<1240;k+=7){if(R()<.5)continue;const v=y+52+rnd(0,26),h=rnd(14,46);gr.moveTo(k-3,v+6);gr.lineTo(k+rnd(-8,8),v-h);gr.lineTo(k+3,v+6);gr.closePath()}
 pf(c,gr,'#24495a',{blur:6,ox:2,oy:-2,a:.4,sc:'5,8,25'});
 flowers(c,LS[2].pts,20,{avoid:[[420,1240]],cols:['#c9c3e6','#e6c7d8','#f0e0b0'],mid:'#e0b860',sc:'5,5,25',a:.4,y0:30,r:[6,12]})}

// ---------- the book ----------
const DAYFIN={grain:.3,mottle:.08,vig:.18},DAYSEED=505;
const BOOK=[
 {name:'cover',w:1200,paint:cover,seed:17,fin:DAYFIN},
 ...[page1,page2,page3,page4,page5,page6,page7].map((paint,i)=>({name:`p0${i+1}`,w:1600,paint,seed:DAYSEED,fin:DAYFIN})),
 {name:'p08',w:1200,paint:page8,seed:88,fin:DAYFIN},
 {name:'p09',w:1600,paint:page9,seed:DAYSEED,fin:DAYFIN},
 {name:'p10',w:1600,paint:page10,seed:101,fin:{grain:.14,mottle:.04,vig:.28}},
];
