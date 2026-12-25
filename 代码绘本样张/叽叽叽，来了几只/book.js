// id: chirp-count | title: 叽叽叽，来了几只？ | motion
/* A counting book in paper cut, and it moves. 剪纸绘本/build.mjs puts this after the shared paper pieces, 动画.js
   (time, pieces, pages) and 纸偶.js (songbird, lyingFox).
   There is one world, 1600 wide: the tree on the left, the fox asleep under the tip of its long branch. Every page
   but the cover is that same place, seen by the same camera or a closer one, by day or by night, so the only
   things that change from page to page are the birds, the branch and the fox.
   What has to be counted is never random: every bird comes from FLOCK, in order, left to right. */

// ---------- the branch ----------
/* It never gets longer or shorter: it is a chain of 60 short steps, each turned a little more than the last, and
   bending turns them further, most of all near the thin end. bend 0: nobody on it; 1: the leaf at the tip lies on
   the fox's nose; below 0: it has sprung up. */
const ROOT=[118,524],LONG=962,STEPS=60;
let HEAVY=.6;                                           // how far bend 1 turns the thin end, in radians (set below)
function branchAt(bend,from=ROOT,long=LONG){const q=[from.slice()],d=long/STEPS;let[x,y]=from;
 for(let i=1;i<=STEPS;i++){const u=(i-.5)/STEPS,a=-.3+.46*u+bend*HEAVY*Math.pow(u,.6);x+=Math.cos(a)*d;y+=Math.sin(a)*d;q.push([x,y])}return q}
const onLine=(q,u)=>{const f=clamp(u)*STEPS,i=Math.min(STEPS-1,Math.floor(f)),[a,b]=[q[i],q[i+1]],k=f-i;return{x:lerp(a[0],b[0],k),y:lerp(a[1],b[1],k),a:Math.atan2(b[1]-a[1],b[0]-a[0])}};
const thick=(u,w)=>lerp(w,w*.24,Math.pow(u,.8))+w*1.5*Math.exp(-u*26);   // flares where it leaves the trunk
const BARK='#7a5236',LEAVES=['#56924d','#76ad57','#9cc66a'];
function leafPiece(c,col,s,sc='25,45,35'){stamp(c,piece('leaf'+col,[-2,-14,48,14],s,g=>{pf(g,new Path2D('M 0 0 C 10 -13 32 -13 45 0 C 32 13 10 13 0 0 Z'),col,{blur:4,ox:1,oy:2,a:.3,sc});g.strokeStyle='rgba(255,255,240,.38)';g.lineWidth=1.4;g.beginPath();g.moveTo(5,0);g.lineTo(37,0);for(const[x,d]of[[14,6],[23,6.5]])for(const e of[-1,1]){g.moveTo(x,0);g.lineTo(x+6,e*d)}g.stroke()}))}
const leafAt=(c,x,y,a,col,s=1)=>spin(c,x,y,a,s,s,()=>leafPiece(c,col,s));
// flap: how fast the branch is moving, which makes its leaves stream; tip: extra turn of the leaf at the end.
function branch(c,q,{w=17,col=BARK,leaves=LEAVES,flap=0,T=0,tip=0,trunkX=0,sc='25,45,35'}={}){
 [[.2,.9,0,1],[.34,1.2,1,.9],[.5,.8,2,1],[.66,1.1,0,.9],[.82,.9,1,.95],[.95,1.3,2,.8]].forEach(([u,da,k,s],i)=>{const p=onLine(q,u);leafAt(c,p.x,p.y+thick(u,w)*.6,p.a+da-flap*1.4+.07*wag(T,.31,i*.23),leaves[k],s)});
 const up=[],dn=[];for(let i=0;i<=STEPS;i++){const u=i/STEPS,{a}=onLine(q,u),h=thick(u,w),p=q[i];up.push([p[0]+Math.sin(a)*h,p[1]-Math.cos(a)*h]);dn.push([p[0]-Math.sin(a)*h,p[1]+Math.cos(a)*h])}
 const path=P([up.concat(dn.reverse())]);
 // its shadow falls on everything but the trunk it grows out of
 c.save();const out=new Path2D();out.rect(trunkX,-200,2400,1800);c.clip(out);pf(c,path,col,{blur:10,ox:3,oy:5,a:.3,sc});c.restore();
 c.fillStyle=col;c.fill(path);
 c.save();c.clip(path);const hl=c.createLinearGradient(q[8][0],0,q[STEPS-14][0],0);hl.addColorStop(0,rgba(shade(col,.12),1));hl.addColorStop(1,rgba(shade(col,.12),0));c.strokeStyle=hl;c.lineWidth=w*.24;c.lineCap='round';line(c,q.slice(5,STEPS-22).map(([x,y],i)=>[x,y-thick((i+5)/STEPS,w)*.62]));c.stroke();c.strokeStyle=shade(col,-.22);c.lineWidth=w*.34;line(c,q.slice(4,STEPS-3).map(([x,y],i)=>[x,y+thick((i+4)/STEPS,w)*.78]));c.stroke();c.restore();
 const z=q[STEPS],e=onLine(q,1);leafAt(c,z[0]-3,z[1],e.a-.1+tip-flap*.6,leaves[1],1.1)}
const SLOT=[.26,.42,.58,.74,.885],BEND=[0,.07,.15,.26,.4,1];
const perchOn=(q,i,w=17)=>{const u=SLOT[i],p=onLine(q,u),h=thick(u,w);return{x:p.x+Math.sin(p.a)*h,y:p.y-Math.cos(p.a)*h,rot:p.a*.5}};

// ---------- the world ----------
const TREE=96,SUN=[1390,196],FOX_S=1.32;
const groundY=x=>782+9*Math.sin(x*.0042+1)+4*Math.sin(x*.0113);
// The branch bends just far enough for its last leaf to reach the fox's nose, and the fox lies where the leaf comes
// down. The tip falls almost straight, so on the way it stays clear of the fox's forehead and ears.
const NOSE=[343,143];
for(let lo=.2,hi=1.4,k=0;k<30;k++){HEAVY=(lo+hi)/2;const q=branchAt(1),e=onLine(q,1);if(q[STEPS][1]+Math.sin(e.a-.1)*46<foxPoint({x:0,y:groundY(1350)+8,s:FOX_S,flip:true},NOSE)[1])lo=HEAVY;else hi=HEAVY}
const LEAFEND=(()=>{const q=branchAt(1),e=onLine(q,1),z=q[STEPS];return[z[0]+Math.cos(e.a-.1)*46,z[1]+Math.sin(e.a-.1)*46]})();
const FOX_AT=(()=>{const o={x:0,y:0,s:FOX_S,flip:true},n=foxPoint(o,NOSE),x=LEAFEND[0]+9-n[0];return{x,y:groundY(x)+8,s:FOX_S,flip:true}})();
const DAYC={fur:'#e57a36',furD:'#c6602b',cream:'#fff1dc'};
const PAL={
 day:{hills:['#cbdfcd','#a8cda6','#86b97c','#6ca955'],fog:.25,crown:['#3e7446','#56924d','#76ad57','#9cc66a'],bark:BARK,leaves:LEAVES,sc:'30,40,58',tsc:'25,45,35',petals:['#fffaf0','#f7c1b6','#f9dc8a'],stem:'#4f8a3f',blade:'#5b9a48',near:'#4f8f40'},
 night:{hills:['#2f3f7a','#263568','#1f2f58','#1d3a4c'],fog:0,crown:['#142b40','#1a3650','#21425d','#2a4f6b'],bark:'#33284a',leaves:['#1d3c4e','#28505f','#33616c'],sc:'5,5,20',tsc:'5,8,25',petals:['#c9c3e6','#e6c7d8','#f0e0b0'],stem:'#2c5a60',blade:'#24495a',near:'#27525c'},
};
// Everything that never moves: hills, trunk, small flowers. Painted in world units, down to y=1200 for the closer cameras.
function land(c,pal){const p=PAL[pal],W0=W,H0=H;W=1600;H=1200;
 const LS=hills(c,[
  {y:580,a:85,f:.003,o:4,c:p.hills[0],fog:p.fog,rim:p.fog?null:'rgba(190,205,255,.22)'},
  {y:645,a:65,f:.0036,o:4,c:p.hills[1],t:.3,rim:p.fog?null:'rgba(190,205,255,.16)'},
  {y:705,a:50,f:.0042,o:3,c:p.hills[2],t:.35},
  {fn:groundY,y:782,c:p.hills[3],tuft:.5,sa:.4,skipTuft:x=>x>FOX_AT.x-300&&x<FOX_AT.x+230},
 ],{seed:9,sc:p.sc});
 // the trunk, with roots, strips of bark and grass at its foot
 const gy=groundY(TREE)+16,t=new Path2D(`M 8 ${gy+6} C 38 ${gy-14} 52 ${gy-90} 56 560 L 62 380 L 134 380 C 134 470 140 520 146 600 C 150 ${gy-80} 164 ${gy-22} 206 ${gy+4} C 180 ${gy+8} 164 ${gy+2} 150 ${gy+8} C 132 ${gy+16} 116 ${gy+4} 98 ${gy+10} C 74 ${gy+18} 40 ${gy+2} 8 ${gy+6} Z`);
 shadowOn(c,TREE+20,gy+8,190,20,p.fog?'#2c5a30':'#0c1830',.4);pf(c,t,p.bark,{blur:12,ox:4,oy:3,a:.3,sc:p.tsc});
 c.save();c.clip(t);c.lineCap='round';for(const[d,w,k]of[['M 78 420 C 74 560 74 660 58 790',6,-.2],['M 100 440 C 98 520 102 590 98 650',5,-.16],['M 118 640 C 120 700 126 750 140 800',6,-.2],['M 92 700 C 92 740 90 770 84 806',4,-.16],['M 68 560 C 66 610 62 650 56 690',4,.12],['M 128 560 C 130 600 134 650 138 690',4,.12]]){c.strokeStyle=shade(p.bark,k);c.lineWidth=w;c.stroke(new Path2D(d))}c.restore();
 blades(c,20,216,gy+16,p.blade,p.tsc,[12,26],7);
 // little flowers on an even scatter: none on top of another, none half off the picture, none under the fox
 const put=[];for(let k=0;k<900&&put.length<26;k++){const x=rnd(30,1570),y=rnd(groundY(x)+20,850);if(x<230&&y<836||x>FOX_AT.x-330&&x<FOX_AT.x+250||TALL.some(([a])=>Math.abs(a-x-6)<30)||put.some(([a,b])=>Math.hypot(a-x,(b-y)*1.6)<rnd(46,90)))continue;put.push([x,y]);flower(c,x,y,lerp(4.5,9.5,(y-800)/50)*rnd(.85,1.15),p.petals[put.length%3],p.tsc,put.length)}
 W=W0;H=H0}
// A row of grass blades along the ground.
function blades(c,x0,x1,y0,col,sc,[h0,h1]=[14,34],gap=8,jump=0){const g=new Path2D();for(let x=x0;x<x1;x+=gap*rnd(.6,1.4)){const y=y0+rnd(0,jump),h=rnd(h0,h1),l=rnd(-7,7);g.moveTo(x-3.2,y+6);g.quadraticCurveTo(x-1+l*.2,y-h*.5,x+l,y-h);g.quadraticCurveTo(x+2.5+l*.3,y-h*.45,x+3.4,y+6);g.closePath()}pf(c,g,col,{blur:5,ox:1.5,oy:-1,a:.26,sc})}
function flower(c,x,y,r,col,sc,k=0){const p=new Path2D();for(let i=0;i<5;i++){const t=i/5*6.2832+k,px=x+Math.cos(t)*r*.62,py=y+Math.sin(t)*r*.62;p.moveTo(px+r*.52,py);p.arc(px,py,r*.52,0,6.2832)}pf(c,p,col,{blur:4,ox:1,oy:2,a:.3,sc});pf(c,P(circ(x,y,r*.34,14)),'#f2a541',{blur:2,ox:.5,oy:1,a:.3,sc})}
const daySky=(c,x,y,k=1)=>{sky(c,[[0,'#9fd0e6'],[.6,'#e2ecdf'],[1,'#f9ecce']],0,680);const g=c.createRadialGradient(x,y,40,x,y,720*k);g.addColorStop(0,'rgba(255,234,184,.8)');g.addColorStop(.5,'rgba(255,236,196,.34)');g.addColorStop(1,'rgba(255,236,196,0)');c.fillStyle=g;c.fillRect(0,0,W,H)};

// ---------- what stirs all the time ----------
function crown(c,T,{pal='day',x=TREE,y=150,r=315}={}){const p=PAL[pal];
 [[1,0,0],[.86,-.05,-.06],[.66,-.12,-.14],[.4,-.26,-.3]].forEach(([k,dx,dy],i)=>{const sway=(i+1.5)*1.5;
  spin(c,x+dx*r+sway*wag(T,.13,i*.09),y+dy*r+sway*.35*wag(T,.17,i*.11),.008*wag(T,.13,i*.09+.1),1,1,()=>stamp(c,piece('crown'+pal+r+i,[-r*k*1.2,-r*k*1.2,r*k*1.25,r*k*1.2],1,g=>{const b=new Path2D();blob(b,0,0,r*k,i<2?12:9,i<2?.33:.4,i*.7);pf(g,b,p.crown[i],{blur:i?10:16,ox:i?3:5,oy:i?4:6,a:i?.22:.3,sc:p.tsc});
   // loose leaves cut into the edge of each layer
   if(i<3)for(let j=0;j<5;j++){const a=.2+j*.42+i*.25,d=r*k*.8;g.save();g.translate(Math.cos(a)*d,Math.sin(a)*d);g.rotate(a+.9);pf(g,new Path2D('M 0 0 C 8 -10 24 -10 34 0 C 24 10 8 10 0 0 Z'),shade(p.crown[i],.1),{blur:3,ox:1,oy:2,a:.2,sc:p.tsc});g.restore()}})))})}
function clouds(c,T,list){list.forEach(([x,y,w,v],i)=>{const X=(x+T*v+260)%(W/Z+520)-260;spin(c,X,y+3*wag(T,.07,i*.4),0,1,1,()=>stamp(c,piece(`cloud${i}-${w}`,[0,-w*.1,w,w*.4],1,g=>cloud(g,0,0,w,{a:.16}))))})}
// The sun turns its rays; the number is cut from paper and turns over like a card when it changes from a to b at time ts.
const DIGIT=['M 0 -56 C 48 -56 48 56 0 56 C -48 56 -48 -56 0 -56 Z','M -20 -32 L 8 -54 L 8 54','M -34 -24 C -34 -68 36 -68 34 -20 C 32 8 -20 26 -36 54 L 38 54',
 'M -32 -42 C -14 -66 34 -60 30 -28 C 28 -6 4 -4 -6 -4 C 12 -4 38 2 36 28 C 34 64 -18 64 -36 38','M 16 54 L 16 -54 L -40 24 L 42 24','M 32 -54 L -22 -54 L -28 -6 C -10 -20 38 -20 38 18 C 38 60 -16 64 -36 40'];
function sun(c,x,y,T,{a=null,b=a,t=0,ts=0,k=1}={}){const sh={blur:10,ox:2,oy:3,a:.2,sc:'45,30,25'};
 spin(c,x,y,T*.05,1,1,()=>stamp(c,piece('rays'+k,[-140*k,-140*k,140*k,140*k],1,g=>{const p=new Path2D();for(let i=0;i<=96;i++){const u=i/96*6.2832,r=(126+8*Math.cos(u*16))*k;i?p.lineTo(Math.cos(u)*r,Math.sin(u)*r):p.moveTo(r,0)}p.closePath();pf(g,p,'#fde7b4',sh)})));
 const f=a===b?1:seg(t,ts,ts+.5),turn=a===b?1:Math.cos(Math.PI*f),n=f<.5?a:b,big=a===b?1:1+.1*bump(t,ts,.8);
 spin(c,x,y,0,big,big,()=>{stamp(c,piece('ring'+k,[-106*k,-106*k,106*k,106*k],1,g=>pf(g,P(circ(0,0,106*k,72)),'#fbcf7c',sh)));
  c.scale(Math.max(.03,Math.abs(turn)),1);stamp(c,piece('face'+k,[-86*k,-86*k,86*k,86*k],1,g=>pf(g,P(circ(0,0,86*k,72)),'#f3a04a',sh)));
  if(n!==null)stamp(c,piece('digit'+n+k,[-60*k,-72*k,60*k,72*k],1,g=>{g.scale(.92*k,.92*k);g.lineWidth=23;g.lineCap=g.lineJoin='round';g.shadowColor='rgba(110,50,15,.45)';g.shadowBlur=6*S;g.shadowOffsetX=1.5*S;g.shadowOffsetY=3*S;g.strokeStyle='#fffaf0';g.stroke(new Path2D(DIGIT[n]))}))})}
// Taller flowers right at the front, nodding on their stems.
const TALL=[[268,842,46,0],[352,850,36,1],[566,846,42,2],[704,852,34,0],[866,846,44,1],[965,854,32,2]];
function front(c,T,pal='day'){const p=PAL[pal];
 TALL.forEach(([x,y,h,k],i)=>spin(c,x,y,.07*wag(T,.21,i*.19),1,1,()=>stamp(c,piece('tall'+pal+i,[-22,-h-14,22,6],1,g=>{g.strokeStyle=p.stem;g.lineWidth=3.4;g.lineCap='round';g.shadowColor='rgba(25,45,35,.3)';g.shadowBlur=3*S;g.shadowOffsetY=2*S;g.stroke(new Path2D(`M 0 2 Q 3 ${-h*.5} 0 ${-h}`));pf(g,new Path2D(`M 1 ${-h*.3} C 8 ${-h*.62} 18 ${-h*.6} 20 ${-h*.52} C 16 ${-h*.36} 8 ${-h*.26} 1 ${-h*.3} Z`),p.stem,{blur:3,ox:1,oy:1.5,a:.25,sc:p.tsc});flower(g,0,-h,11,p.petals[k],p.tsc,i)}))))}
function zzz(c,T,o,k=1,col='#fffaf0'){const[x,y]=foxPoint(o,[300,60]);for(let i=0;i<3;i++){const u=((T/4.2+i/3)%1+1)%1,s=lerp(.5,1.5,u)*k,a=Math.min(1,u*6)*(1-seg(u,.75,1));if(a<.01)continue;
 spin(c,x-(34+112*u)*k+7*wag(u,1.5),y-(14+72*u)*k,-.12+.1*wag(u,1),s,s,()=>{c.globalAlpha*=a;stamp(c,piece('z'+k+col,[-14,-15,14,15],1.5*k,g=>{g.lineWidth=5.5;g.lineCap=g.lineJoin='round';g.strokeStyle=col;g.shadowColor='rgba(60,70,95,.35)';g.shadowBlur=4*S;g.shadowOffsetY=2*S;g.stroke(new Path2D('M -10 -11 L 10 -11 L -10 11 L 10 11'))}))})}}
const foxBreath=T=>.5+.5*wag(T,.24);
const sleeping=(T,o={})=>({...FOX_AT,pal:DAYC,breath:foxBreath(T),ears:[.05*wag(T,.11)-.22*bump(T%9,4,.35),.16*bump(T%9,4.15,.3)],...o});
const foxShadow=(c,pal='day')=>shadowOn(c,FOX_AT.x+4,FOX_AT.y+36,330,34,pal==='day'?'#2c5a30':'#0c1830',.5);

// ---------- the birds together ----------
/* The count. From w0 on the birds start one after another, left to right, STEP seconds apart: a hop, an open beak
   and one note over its head, which stays. When the last one has joined in they hold it, so the picture shows as
   many notes as birds; then they stop, rest, and count again. */
const STEP=.74;
function choir(n,t,w0){const len=n*STEP+2.6,k=t<w0?-1:(t-w0)%(len+2.4);
 return{from:i=>w0+i*STEP,of:i=>{const u=k-i*STEP,left=len-k;if(k<0||u<0||left<-.3)return{hop:0,beak:0,note:0,u:0};
  return{hop:bump(u,0,.34),beak:left<0?0:Math.max(bump(u,0,.5),u>.25?.5+.25*wag(u,2.6):0),note:pop(seg(u,.06,.4))*(1-seg(-left,-.3,.3)),u}}}}
function noteOf(c,i,x,y,s,k,T){if(k<=.01)return;stampNote(c,x+48*s+4*(1-k),y-(56+28*k)*s+3*wag(T,.5,i*.21),s*.9*k,i)}
function stampNote(c,x,y,s,i){const col=FLOCK[i].dk;spin(c,x,y,i%2?.16:-.12,s,s,()=>stamp(c,piece('note'+col,[-13,-42,26,10],1.5,g=>note(g,0,0,1,col))))}
const pokes=()=>Array(5).fill(-99);                     // when each bird was last tapped
/* The first n birds in their places on branch q. look(i): turn of the head; sing: a choir; shake: how fast the
   branch is moving (they lift their wings to keep their balance); poke: taps. Returns where they are. */
function perched(c,q,n,t,T,{sing=null,look=()=>0,shake=0,poke=[],w=17,sizes=null,notes=true,hop=()=>0}={}){const at=[];
 for(let i=0;i<n;i++){const p=perchOn(q,i,w),s=sizes?sizes[i]:FLOCK[i].s,g=sing?sing.of(i):{hop:0,beak:0,note:0},u=t-(poke[i]??-99),own=u>=0&&u<1.3,h=Math.max(g.hop,own?bump(u,0,.36):0,hop(i)),beak=Math.max(g.beak,own?bump(u,.04,.5):0);
  const x=p.x+Math.sin(p.rot)*h*14*s,y=p.y-h*13*s-1;
  songbird(c,i,{x,y,s,rot:p.rot,beak,blink:beak>.3?0:blinkAt(T,i),head:look(i)-.16*beak+.05*wag(T,.19,i*.31),tail:.09*wag(T,.45,i*.27)-.3*h+shake*.8,wing:-Math.min(.55,Math.abs(shake)*1.8)-.35*h,squash:.02*wag(T,.36,i*.2)-.05*h,legs:true});
  at.push({x,y,s});if(notes)noteOf(c,i,x,p.y,s,Math.max(g.note,own?pop(seg(u,.05,.35))*(1-seg(u,1,1.3)):0),T)}
 return at}
const hit=(at,x,y)=>{let best=-1,d0=1e9;at.forEach((b,i)=>{const d=Math.hypot(x-(b.x+4*b.s),(y-(b.y-32*b.s)));if(d<Math.max(46*b.s,46)&&d<d0){best=i;d0=d}});return best};
// Wings: up slowly, down fast. One beat every 1/f seconds.
const beat=(t,f=4.6,ph=0)=>{const u=((t*f+ph)%1+1)%1;return u<.58?lerp(-.62,1,io(u/.58)):lerp(1,-.62,io((u-.58)/.42))};
// A flight along a curve that arrives at time t1: fast at first, then wings back, feet out and down.
function arriving(c,i,t,t0,t1,curve,{flip=false,s=FLOCK[i].s,night=0}={}){if(t<t0||t>=t1)return null;const u=(t-t0)/(t1-t0),k=1-Math.pow(1-u,1.7),p=bez(curve,k),n=bez(curve,Math.min(1,k+.02)),near=seg(u,.72,1),f=flip?-1:1,a=clamp(Math.atan2(n[1]-p[1],Math.abs(n[0]-p[0])+1e-3),-.7,.7);
 songbird(c,i,{x:p[0],y:p[1],s,flip,air:true,flap:beat(t,lerp(3.8,6.5,near),i*.3),rot:f*lerp(a*.7,-.34,near),head:lerp(-a*.3,.3,near),tail:near*.4,legs:u>.6,night});return p}

// ---------- a daytime page ----------
const DAYFIN={grain:.28,mottle:.05,vig:.12},SEED=505;
const dayBack=['day',c=>{daySky(c,SUN[0],SUN[1]);land(c,'day')}];
const skyClouds=[[640,74,230,3.2],[1010,152,170,2.3]];
const still=(T,f=.27)=>.006*wag(T,f);                   // the branch is never quite at rest
/* page {n: number on the sun before and after, ts: when it turns over} and what happens. bend(t): how far the branch is
   down; the rest of the picture follows from it. */
function dayPage({a=null,b=null,ts=0,bend,birds,fox,after,tap,tip}){
 return()=>{const poke=pokes();let at=[],last=0;
  return{draw(c,t,T){const B=u=>bend(u)+still(T-(t-u)),now=B(t),shake=(now-B(t-.05))/.05,q=branchAt(now);
    clouds(c,T,skyClouds);sun(c,SUN[0],SUN[1],T,{a,b,t,ts});
    const behind=birds?.behind;if(behind)behind(c,t,T,q);
    crown(c,T);foxShadow(c);
    const o=fox?fox(t,T):sleeping(T);if(o)lyingFox(c,o);
    branch(c,q,{flap:shake*.25,T,tip:tip?tip(t,T):0,trunkX:140});
    at=birds?.on?birds.on(c,t,T,q,shake*.12,poke):[];
    front(c,T);if(after)after(c,t,T,q,o);last=t},
   tap(x,y,t){const i=hit(at,x,y);if(i>=0){poke[i]=t;return{sound:'chirp',bird:i}}return tap?tap(x,y,t):null}}}}

// ---------- 1: nobody yet ----------
const page1=dayPage({bend:()=>0,after(c,t,T,q){zzz(c,T,sleeping(T));
 // one leaf lets go and rocks down to the grass
 const u=seg(t,2.2,7.4);if(t>2.2){const p=onLine(branchAt(0),.5),x=p.x+30+70*u+46*Math.sin(u*11)*(1-u),y=lerp(p.y+24,838,u);leafAt(c,x,y,lerp(.8+.8*Math.cos(u*11),.1,seg(u,.9,1)),LEAVES[0],.9)}}});

// ---------- 2–5: one more, and one more ----------
const LAND=2.3,COUNT=3.5;
const flight=(n,q)=>{const e=perchOn(q,n-1),x=e.x;return[[x-330-(n-1)*20,-110],[x-150,120],[x+130,e.y-250],[x,e.y-1]]};
const oneMore=n=>dayPage({a:n>1?n-1:null,b:n,ts:LAND+.15,
 bend:t=>lerp(BEND[n],BEND[n-1],spring(t,LAND,1.25,2.6))+.035*kick(t,LAND,1.25,2.6),
 birds:{behind(c,t,T,q){arriving(c,n-1,t,.35,LAND,flight(n,q))},
  on(c,t,T,q,shake,poke){const here=t>=LAND?n:n-1;return perched(c,q,here,t,T,{sing:choir(n,t,COUNT),shake,poke,look:i=>i<n-1?-.42*seg(t,.7,1.2)*(1-seg(t,LAND,LAND+.5)):0})}},
 fox:(t,T)=>sleeping(T,{ears:[-.3*bump(t,LAND+.1,.4)-.18*bump(T%9,6,.35),.2*bump(t,LAND+.2,.35)]}),
 after(c,t,T,q,o){if(n<4)zzz(c,T,o)}});

// ---------- 6: the smallest one ----------
// It flutters over the heads of the four, who follow it with their eyes, and hangs in the air above the last free place.
const hover=(t,q)=>{const e=perchOn(q,4),soft=.5+.5*wag(t,.21,.3);return[e.x+34+10*wag(t,.37),e.y-84-34*soft+5*wag(t,1.1)]};
const tinyPath=(t,q)=>{const u=io(seg(t,.3,3.6)),h=hover(t,q),p=bez([[150,-60],[420,330],[860,150],h],u);return[p[0],p[1]+16*wag(t,.9)*(1-u)]};
const page6=dayPage({bend:()=>BEND[4],
 birds:{behind(c,t,T,q){},
  on(c,t,T,q,shake,poke){const p=tinyPath(t,q),at=perched(c,q,4,t,T,{shake,poke,look:i=>{const e=perchOn(q,i),dx=p[0]-e.x,dy=p[1]-(e.y-50);return clamp(Math.atan2(dy,Math.max(40,Math.abs(dx))),-.75,.3)*seg(t,.4,1)}});
   const u=t-poke[4],a=Math.sin(seg(t,.3,3.6)*3.14);songbird(c,4,{x:p[0],y:p[1],air:true,flap:beat(t,7.2),rot:lerp(-.2,.1,a),head:.22,beak:u>=0?bump(u,.04,.5):0,legs:true});
   if(u>=0)noteOf(c,4,p[0],p[1],FLOCK[4].s*1.2,pop(seg(u,.05,.35))*(1-seg(u,1,1.3)),T);at.push({x:p[0],y:p[1],s:1.1});return at}}});

// ---------- 7: five, and the branch is down ----------
// Down she comes, on tiptoe. Nothing happens. Then they count, and every hop shakes the branch a little lower.
const T7={land:1.5,count:2.6};
const bend7=t=>{let b=BEND[4]+.06*io(seg(t,T7.land,T7.land+.5))+.012*kick(t,T7.land,1.6,3);
 for(let i=0;i<5;i++){const t0=T7.count+i*STEP+.2;b+=(1-BEND[4]-.06)/5*(1-spring(t,t0,1.35,5))}
 const on=seg(t,T7.count+4*STEP+.7,T7.count+4*STEP+1.3);return Math.min(b,1.02)-.022*on*(.5+.5*wag(t,1.5))};
const itch=t=>seg(t,T7.count+4*STEP+.55,T7.count+4*STEP+1);
const page7=dayPage({a:null,b:5,ts:T7.land+.35,bend:bend7,tip:(t,T)=>itch(t)*.16*wag(t,1.5,.2),
 birds:{behind(){},on(c,t,T,q,shake,poke){
  const here=t>=T7.land;if(!here){const h=hover(3.6,q),e=perchOn(q,4),k=io(seg(t,.35,T7.land)),x=lerp(h[0],e.x,k),y=lerp(h[1]+5*wag(t,1.1)*(1-k),e.y-1,k);const at=perched(c,q,4,t,T,{shake,poke,look:()=>.12});songbird(c,4,{x,y,air:true,flap:beat(t,7.2),rot:lerp(-.2,-.05,k),head:.25});return at}
  return perched(c,q,5,t,T,{sing:choir(5,t,T7.count),shake,poke,look:i=>i<4&&t<T7.count?.12:0})}},
 fox:(t,T)=>{const k=itch(t),w=Math.max(0,wag(t,1.5,.1))*k;return sleeping(T,{nose:w,tilt:-.025*w,ears:[-.22*bump(t%2.6,1,.3)*k,.2*bump(t%2.6,1.1,.3)*k]})},
 after(c,t,T,q,o){const k=itch(t);if(!k)return;const[x,y]=foxPoint(o,[343,143]);c.save();c.globalAlpha=k*(.55+.45*wag(t,1.5));c.strokeStyle='#fffaf0';c.lineWidth=6;c.lineCap='round';c.shadowColor='rgba(60,40,30,.4)';c.shadowBlur=4*S;for(const a of[-2.25,-1.75,-1.25]){const r=36+4*wag(t,1.5);c.beginPath();c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);c.lineTo(x+Math.cos(a)*(r+20),y+Math.sin(a)*(r+20));c.stroke()}c.restore()}});

// ---------- 8: the sneeze (4:3, full page; the words lie over the bottom third) ----------
const CAM8={x:172,y:92,z:.84},BANG=2.1;
// where each bird is blown to, in world units, and which way it ends up facing
const BLOWN=[[500,356,true],[672,256,true],[862,352,false],[1036,250,false],[1200,350,false]];
// The wind out of its mouth: strips of white paper that run out and curl over at the end, and a few drops.
const WIND=[['M 0 0 C -120 -40 -230 -120 -330 -150 C -400 -168 -436 -120 -404 -94 C -380 -78 -356 -100 -368 -118',15],['M 0 0 C -150 -14 -300 -40 -430 -28 C -500 -20 -516 34 -476 44 C -448 50 -436 22 -452 12',18],['M 0 0 C -110 6 -220 34 -320 46 C -384 54 -392 98 -358 104 C -336 106 -330 84 -342 78',14],['M 0 0 C -90 -60 -160 -150 -230 -204 C -276 -238 -316 -206 -296 -180 C -282 -164 -262 -176 -266 -190',12]];
const WINDLEN=WIND.map(([d])=>{const q=sample(d,4)[0];let l=0;for(let i=1;i<q.length;i++)l+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);return l});
function gust(c,m,u){if(u<0||u>1.5)return;c.save();c.translate(m[0]-10,m[1]);c.lineCap='round';
 WIND.forEach(([d,w],i)=>{const L=WINDLEN[i],head=L*eo(seg(u,.02*i,.34+.03*i)),end=(L-40)*io(seg(u,.75,1.4)),long=head-end;if(long<2)return;
  c.save();c.globalAlpha=1-seg(u,1.15,1.4);c.lineWidth=w;c.strokeStyle=i%2?'#fffdf6':'#eef5f4';c.setLineDash([long,L*2]);c.lineDashOffset=-end-46;c.shadowColor='rgba(60,70,90,.28)';c.shadowBlur=6*S;c.shadowOffsetY=3*S;c.stroke(new Path2D(d));c.restore()});
 for(let i=0;i<8;i++){const d=-2.35-i*.16,v=70+(210+(i*67)%190)*eo(seg(u,0,.7)),r=5+(i*5)%5,a=1-seg(u,.7,1.1);if(a<=0)continue;c.save();c.globalAlpha=a;pf(c,P(circ(Math.cos(d)*v,Math.sin(d)*v+150*u*u,r,14)),'#cfe6ee',{blur:3,ox:1,oy:1.5,a:.25,sc:'60,70,90'});c.restore()}
 c.restore()}
function sneeze(){return{
 draw(c,t,T){const u=t-BANG,after=u>=0;
  camera(c,CAM8);const quake=after?9*Math.exp(-6*u):0;c.translate(quake*wag(t,11),quake*.6*wag(t,9,.3));
  clouds(c,T,skyClouds.map(([x,y,w,v])=>[x,y+22,w,v]));sun(c,SUN[0],SUN[1]+6,T);
  // 阿…… 阿……: three sips of air, each lifting the head higher and further back
  const sip=(io(seg(t,.35,.75))+io(seg(t,.95,1.3))+io(seg(t,1.5,1.85)))/3;
  const snap=after?eo(seg(u,0,.09)):0,back=after?io(seg(u,.55,1.3)):0,wonder=after?seg(u,1.3,1.6):0;
  const o={...FOX_AT,pal:DAYC,up:after?lerp(lerp(.9,.72,snap),1,back):.9*sip,tilt:after?lerp(lerp(-.5,.2,snap),-.16+.04*wag(t,.2),back):-.5*sip,push:after?26*snap*(1-back):-6*sip,
   mouth:after?1-seg(u,.55,.8):.62*sip,eye:after?(u<1.15?'tight':'open'):t<.35?'shut':'tight',look:[-.2,-.9],breath:after?foxBreath(T)*wonder:sip*1.5,
   ears:after?[lerp(.42,.02,back),lerp(.3,0,back)]:[.18*sip,.14*sip],lips:'oh',nose:t<.35?Math.max(0,wag(t,1.5)):0,tail:after?.8*bump(u,0,.7):0};
  const tipUp=t<BANG?1-.03*sip:0;const bend=after?-.06+1.06*spring(u,.02,1.3,2.7):tipUp,q=branchAt(bend+still(T)),shake=after?Math.max(-1.2,Math.min(1.2,-5*kick(u,.02,1.3,2.7))):0;
  // five birds hold on, then let go
  if(after)BLOWN.forEach(([X,Y,flip],i)=>{const s=FLOCK[i].s*(i===4?1.12:1),e=perchOn(branchAt(1),i),k=eo(seg(u,.01*i,.62+.05*i)),float=seg(u,.6,1.4),p=bez([[e.x,e.y],[lerp(e.x,X,.3),lerp(e.y,Y,.5)],[X-(flip?-1:1)*50,Y+30],[X,Y]],k);
    songbird(c,i,{x:p[0]+float*14*wag(t,.23,i*.2),y:p[1]+float*12*wag(t,.4,i*.27),s,flip,air:true,flap:beat(t,lerp(8.5,4.6,float),i*.23),rot:(flip?-1:1)*(lerp(-.75,-.08,seg(u,.1,.7))+.25*(1-float)*wag(u,2.2,i*.3)),beak:u<1.6?.9:.25*Math.max(0,wag(t,.7,i*.3)),head:-.1,tail:.15*wag(t,2,i*.2),legs:u<1.2})});
  crown(c,T+(after?.6*Math.exp(-2*u)*wag(u,3):0));foxShadow(c);lyingFox(c,o);branch(c,q,{flap:shake,T,trunkX:140});
  if(!after)for(let i=0;i<5;i++){const e=perchOn(q,i),fear=seg(t,.7,1.4);songbird(c,i,{x:e.x,y:e.y-1,rot:e.rot,head:.16*fear+(i<4?0:-.5*fear),wing:-.12*fear*(1+wag(t,6,i*.2)),squash:.1*fear,tail:.1*fear})}
  if(after){const m=foxPoint(o,[334,164]);gust(c,m,u);
   // leaves torn off the branch, and one feather from every bird
   [[520,470,0],[700,560,1],[830,470,2],[610,640,1],[930,560,0]].forEach(([X,Y,k],i)=>{const g=eo(seg(u,.05,.9)),x=lerp(m[0]-60,X,g)-10*u,y=lerp(m[1],Y,g)-70*bump(u,.05,1.5)+Math.min(u,6)*26;if(y<840)leafAt(c,x+16*wag(u,.35,i*.2),y,i*1.9+u*(i%2?1.1:-.9),LEAVES[k],.85)});
   for(let i=0;i<5;i++)drift(c,i,u-.35,[[440,600,780,950,1000][i],BLOWN[i][1]+60],.32)}
  },
 // The fox can be made to sneeze again.
 tap(x,y,t){const wx=x/CAM8.z+CAM8.x,wy=y/CAM8.z+CAM8.y;return t>BANG+1.2&&wx>FOX_AT.x-330&&wy>470?{sound:'sneeze',delay:BANG,again:true}:null}}}

// ---------- 9: not one left ----------
function featherAt(c,i,x,y,a){const s=i===4?.85:1.2;spin(c,x,y,a,s,s,()=>stamp(c,piece('feather'+i,[-36,-15,30,14],1.2,g=>{const col=FLOCK[i].col;pf(g,new Path2D('M -26 0 C -14 -13 12 -13 26 -2 C 14 9 -12 11 -26 0 Z'),col,{blur:4,ox:1,oy:2,a:.3,sc:'35,30,40'});g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(-34,3);g.quadraticCurveTo(-6,-2,20,-2);for(const[u,d]of[[-12,-6],[0,-7],[-8,5],[4,5]]){g.moveTo(u,-1);g.lineTo(u+7,d)}g.stroke()})))}
// A feather let go at `from`, rocking from side to side as it falls; speed in screens a second.
function drift(c,i,u,from,speed=.1){if(u<0)return;const y=from[1]+u*speed*300,sw=Math.sin(u*1.7+i*1.3);featherAt(c,i,from[0]+44*sw,Math.min(y,860)+10*Math.cos(u*3.4+i),.55*Math.cos(u*1.7+i*1.3))}
const FALL=[[430,300,832],[610,215,848],[790,330,826],[930,200,842]];
const page9=dayPage({a:5,b:0,ts:2.1,bend:t=>-.03*Math.exp(-1.2*t)*wag(t,1.2)-.012*Math.exp(-.7*t),
 birds:{behind(c,t){// the last of them leave over the top
   [[-260,-160],[380,-260],[1130,-260],[1330,-240],[1800,430]].forEach(([X,Y],i)=>{const[x,y,flip]=BLOWN[i],k=ei(seg(t,.1*i,1.7+.12*i))*.6+.4*seg(t,.1*i,1.7+.12*i);if(k<1)songbird(c,i,{x:lerp(x,X,k),y:lerp(y,Y,k)-30*Math.sin(k*3.1),flip,air:true,flap:beat(t,5.4,i*.23),rot:(flip?-1:1)*-.22,legs:false})})},on(){return[]}},
 fox:(t,T)=>{const b=t>7.6?Math.max(0,wag(t,.8))*bump(t%5,1,1):0;return{...FOX_AT,pal:DAYC,lips:'oh',up:1,tilt:lerp(-.2,-.1,io(seg(t,2.4,3.2)))+.09*io(seg(t,4,4.6))-.05*io(seg(t,5.6,6.2))+.02*wag(T,.17),breath:foxBreath(T),eye:blinkAt(T,2)>.3?'shut':'open',look:[-.3,lerp(-.9,.9,seg(t,6.4,7.4))],ears:[.05*wag(T,.13)-.3*bump(t,3,.4)+.3*io(seg(t,4.1,4.6))*(1-seg(t,6,6.6)),.2*bump(t,3.1,.35)],nose:b,tail:.5+.5*wag(T,.2)}},
 after(c,t,T,q,o){// four feathers rock down to the grass; the smallest comes to rest on the fox's nose
  FALL.forEach(([x,y0,y1],i)=>{const u=Math.max(0,t+1.4-i*.35),dur=9.5+i*.6,k=Math.min(1,u/dur),y=lerp(y0,y1,k),live=1-seg(k,.93,1);featherAt(c,i,x+70*Math.sin(u*1.25+i*1.4)*Math.min(1,live+.0)*(1-k*.4)*live+0*k,y+9*Math.cos(u*2.5+i)*live,lerp(.08*(i-1.5),.5*Math.cos(u*1.25+i*1.4),live))});
  const n=foxPoint(o,[318,117]),k=seg(t,.2,7),live=1-seg(k,.9,1),x=lerp(985,n[0],ei(k)),y=lerp(262,n[1]-3,k);featherAt(c,4,x+52*Math.sin(t*1.5)*live,y+7*Math.cos(t*3)*live,lerp(-.42,.5*Math.cos(t*1.5),live))}});

// ---------- 10: night, and where they sleep ----------
const CAM10={x:372,y:206,z:1.29},NIGHTC={fur:'#d27447',furD:'#ad5a3c',cream:'#efe2d2',sock:'#2c2232'},DIM=.16;
const nightBack=['night',c=>{sky(c,[[0,'#121a42'],[.55,'#25316a'],[1,'#3a4782']],0,760);
 starfield(c,{n:0,dots:260,y1:430,avoid:(x,y)=>Math.hypot(x-1330,y-150)<110});c.save();camera(c,CAM10);land(c,'night');c.restore();Z=1}];
const STARS=[[470,262,11],[600,330,15],[735,268,10],[842,352,12],[960,262,16],[1062,336,10],[1180,278,12],[1262,392,9],[1512,268,13],[1548,400,10],[690,410,9],[1430,470,9]];
// The line of its back, from the neck to the rump: five places, the first bird next to the neck.
const BACK=(()=>{const pts=sample('M 64 420 C 50 340 110 284 196 280 C 270 277 326 310 342 358',3)[0];return[250,204,158,115,84].map((X,i)=>{const j=pts.reduce((b,p,k)=>Math.abs(p[0]-X)<Math.abs(pts[b][0]-X)&&p[1]<400?k:b,0),p=pts[j],n=pts[Math.min(pts.length-1,j+3)],m=pts[Math.max(0,j-3)];return{X:p[0],Y:p[1],a:Math.atan2(n[1]-m[1],n[0]-m[0])}})})();
const onBack=(i,br)=>{const b=BACK[i],sx=1+br*.006,sy=1+br*.024,X=200+(b.X-200)*sx,Y=420+(b.Y-420)*sy;return{x:FOX_AT.x-(X-200)*FOX_S,y:FOX_AT.y+(Y-400)*FOX_S+3,rot:-b.a*.45}};
const IN10=i=>1.7+i*1.15,TUCK=i=>IN10(i)+.75;
const page10=()=>{const poke=pokes();let at=[];return{
 draw(c,t,T){camera(c,CAM10);
  const m=[1378,322];c.save();c.globalCompositeOperation='lighter';glow(c,m[0],m[1],20,230+10*wag(T,.1),'#dfe6ff',.2);c.restore();
  spin(c,m[0],m[1],0,1,1,()=>stamp(c,piece('moon',[-60,-60,60,60],1,g=>pf(g,P(crescent(0,0,48,-.4)),'#fdf0c4',{blur:16,ox:0,oy:0,a:.6,sc:'255,240,190'}))));
  STARS.forEach(([x,y,r],i)=>{const tw=.62+.38*wag(T,.16+i%3*.05,i*.37);c.save();c.globalCompositeOperation='lighter';glow(c,x,y,0,r*3.1,'#fff1b8',.34*tw);c.restore();spin(c,x,y,(i%5-2)*.12,.9+.12*tw,.9+.12*tw,()=>stamp(c,piece('star'+r,[-r,-r,r,r],1,g=>{const p=new Path2D();star5(p,0,0,r);pf(g,p,'#fbe9a8',{blur:5,ox:1,oy:2,a:.4,sc:'5,8,25'})})))});
  const all=TUCK(4)+.4,peek=bump(t,IN10(0)+.1,1.5)+bump(t,all+.2,2.2),land=[0,1,2,3,4].reduce((s,i)=>s+kick(t,IN10(i),2,5),0),br=foxBreath(T)-.5*land*.5;
  const o={...FOX_AT,pal:NIGHTC,tint:'n',sc:'5,8,25',breath:br,eye:peek>.35?'peek':'shut',look:[.4,-.6],tail:.7*bump(t,all+.5,1.4),ears:[.3-.25*bump(t,IN10(0),.4)+.05*wag(T,.11),.12+.22*bump(t,IN10(0)+.1,.4)]};
  for(let i=0;i<5;i++){const e=onBack(i,br);arriving(c,i,t,IN10(i)-1.75,IN10(i),[[e.x+300,60],[e.x+330,250],[e.x-90,e.y-290],[e.x,e.y-2]],{flip:true,night:DIM,s:FLOCK[i].s*(i===4?.92:.8)})}
  crown(c,T,{pal:'night'});foxShadow(c,'night');branch(c,branchAt(still(T)),{col:PAL.night.bark,leaves:PAL.night.leaves,T,trunkX:140,sc:'5,8,25'});
  // the tree, the branch and the ground are the ones from the day; the birds have moved to the fox's back
  lyingFox(c,o);at=[];
  for(let i=0;i<5;i++){if(t<IN10(i))continue;const e=onBack(i,br),k=t-TUCK(i),big=(i===4?.92:.8)*FLOCK[i].s,sq=.3*bump(k,-.13,.26)+.12*bump(t,IN10(i),.25),u=t-poke[i],own=u>=0&&u<1.4;
   if(k<0)songbird(c,i,{...e,flip:true,rot:e.rot*.6,s:big,squash:sq,blink:seg(k,-.4,-.15),head:.2*seg(k,-.4,0),night:DIM});
   else songbird(c,i,{...e,flip:true,ball:true,s:big*.97,squash:sq-.035*wag(T,.24,i*.13)-(own?.16*bump(u,0,.35):0),night:DIM});at[i]={...e,s:big}}
  const near=seg(t,all+1.6,all+2.4);if(near<1&&t<IN10(0)||near>0){c.save();c.globalAlpha=t<IN10(0)?1-seg(t,IN10(0)-.3,IN10(0)):near;zzz(c,T,o,.9,'#dfe4ff');c.restore()}
  spin(c,0,0,0,1,1,()=>stamp(c,piece('nightgrass',[FOX_AT.x-310,790,FOX_AT.x+250,880],1,g=>blades(g,FOX_AT.x-300,FOX_AT.x+240,848,PAL.night.near,'5,8,25',[12,32],13,20))))},
 tap(x,y,t){const i=hit(at.map(b=>b||{x:-999,y:0,s:1}),x/CAM10.z+CAM10.x,y/CAM10.z+CAM10.y);if(i<0)return null;poke[i]=t;return{sound:'chirp',bird:i,soft:true}}}};

// ---------- the cover (4:3): three 叽 in the title, three birds; the title goes over the bottom quarter ----------
const COVERBACK=['cover',c=>{daySky(c,1085,150);const LS=hills(c,[
  {y:560,a:80,f:.0035,o:4,c:'#cbdfcd',fog:.25},{y:620,a:60,f:.004,o:4,c:'#a8cda6',t:.3},{y:680,a:50,f:.005,o:3,c:'#86b97c',t:.35},{fn:x=>744+9*Math.sin(x*.005+1),y:740,c:'#6ca955',tuft:.5,sa:.4}],{seed:4});
  const t=new Path2D('M -60 900 C -10 860 14 700 14 560 L 10 330 L -80 330 L -80 900 Z');pf(c,t,BARK,{blur:12,ox:4,oy:3,a:.3,sc:'25,45,35'})}];
const COVERSLOT=[.24,.49,.735];
const cover=()=>{const poke=pokes();let at=[];return{
 draw(c,t,T){clouds(c,T,[[600,56,210,2.6]]);sun(c,1070,150,T,{k:.88});crown(c,T,{x:-36,y:96,r:320});
  const sing=choir(3,t+3*STEP+1,0),q=branchAt(.16+still(T),[-14,560],1130);branch(c,q,{w:24,T,trunkX:12});
  at=[];COVERSLOT.forEach((u,i)=>{const p=onLine(q,u),h=thick(u,24),x=p.x+Math.sin(p.a)*h,y=p.y-Math.cos(p.a)*h,g=sing.of(i),v=t-poke[i],own=v>=0&&v<1.3,hop=Math.max(g.hop,own?bump(v,0,.36):0),beak=Math.max(g.beak,own?bump(v,.04,.5):0),s=2.6;
   songbird(c,i,{x,y:y-hop*26-2,s,rot:p.a*.5,beak,blink:beak>.3?0:blinkAt(T,i),head:-.16*beak+.05*wag(T,.19,i*.31),tail:.08*wag(T,.45,i*.27)-.3*hop,wing:-.35*hop,squash:.018*wag(T,.36,i*.2)});at.push({x,y,s});
   const k=Math.max(g.note,own?pop(seg(v,.05,.35))*(1-seg(v,1,1.3)):0);if(k>.01)stampNote(c,x+46*s,y-(52+26*k)*s+4*wag(T,.5,i*.21),s*.82*k,i)})},
 tap(x,y,t){const i=hit(at,x,y);if(i<0)return null;poke[i]=t;return{sound:'chirp',bird:i}}}};

// ---------- the book ----------
const counted=n=>COUNT+n*STEP+.5;                       // the moment all n birds are singing
const BOOK=[
 {name:'cover',w:1200,seed:17,fin:DAYFIN,back:COVERBACK,still:0,make:cover},
 {name:'p01',still:4.4,make:page1},
 ...[1,2,3,4].map(n=>({name:`p0${n+1}`,still:counted(n),make:oneMore(n)})),
 {name:'p06',still:4.3,make:page6},
 {name:'p07',still:T7.count+5*STEP+.62,make:page7},
 {name:'p08',w:1200,still:BANG+.62,make:sneeze,back:['close',c=>{daySky(c,(SUN[0]-CAM8.x)*CAM8.z,(SUN[1]-CAM8.y)*CAM8.z);c.save();camera(c,CAM8);land(c,'day');c.restore();Z=1}]},
 {name:'p09',still:4.9,make:page9},
 {name:'p10',still:TUCK(4)+4.4,make:page10,back:nightBack,fin:{grain:.14,mottle:.04,vig:.28}},
].map(p=>({w:1600,seed:SEED,fin:DAYFIN,back:dayBack,...p}));
