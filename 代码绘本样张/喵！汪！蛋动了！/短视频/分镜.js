/* 《喵！汪！蛋动了！》 as a vertical video. The pages are the book's own (page1, visit, page7 ... in ../book.js); here is how the
   yard looks in a tall picture, where the camera goes, and when each line is said. From page 1 to 6 it is one long shot. */
CAST.sheep.x=208;CAST.cow.x=1345;                                    // a little closer in than in the book: the picture is narrow

// ---------- the yard, tall ----------
const X0=-780,X1=1800,Y0=380,Y1=1960;
const LAYERS=new Map();
function layer(kind,q,[x0,y0,x1,y1],paint){const id=kind+q+x0;let cv=LAYERS.get(id);if(!cv){cv=makeCanvas((x1-x0)*q,(y1-y0)*q);const g=cv.getContext('2d');W=X1-X0;H=Y1;S=1;g.setTransform(q,0,0,q,-x0*q,-y0*q);R=mul(717);seedNoise();paint(g);W=VW;H=VH;LAYERS.set(id,cv);if(LAYERS.size>4)LAYERS.delete(LAYERS.keys().next().value)}return cv}
const hillTall=g=>{ridges(g,X0,[{fn:ridgeY,y:470,c:'#d5e3c4',fog:.2},{fn:hillY,y:510,c:'#b2d09c',sa:.2}]);at(g,560,hillY(560)+14,.86,()=>barnP(g))};
const lawnTall=g=>{fenceP(g,X0,X1);ridges(g,X0,[{fn:lawnY,y:640,c:'#8bbd6c',tuft:.4,sa:.3},{fn:frontY,y:720,c:'#78ad58',sa:.22}]);
 R=mul(77);const bare=(x,y)=>Math.abs(x-NX)<330&&y<868;blooms(g,[X0,672,X1,712],40,{skip:bare,r:[4,6.5],gap:[60,110]});blooms(g,[X0,858,X1,896],34,{r:[7,10],gap:[70,120]});
 for(let i=0;i<20;i++){const x=NX+rnd(-1,1)*rnd(120,330),y=NY+rnd(30,72)-Math.max(0,Math.abs(x-NX)-190)*.12,l=rnd(16,30),b=rnd(-.9,.9);limb(g,`M ${x-Math.cos(b)*l/2} ${y-Math.sin(b)*l/2} L ${x+Math.cos(b)*l/2} ${y+Math.sin(b)*l/2}`,rnd(3.5,5),pick(STRAW),{blur:2,oy:1.5,a:.22})}
 // what the wide picture doesn't show: the grass goes on towards us, darker and with bigger flowers
 const near=[[950,'#6ba24d',.5,1.3,[12,16],[968,1060],26],[1120,'#5c9142',.5,2,[17,22],[1150,1270],20],[1330,'#4c7f37',.5,2.8,[23,30],[1370,1540],15],[1610,'#3f6f30',.5,3.4,[28,34],[1660,1900],14]];
 near.forEach(([y,c,tuft,tl,r,[a,b],n],i)=>{ridges(g,X0,[{fn:x=>y+(12+3*i)*Math.sin(x*.0034+i*1.9)+4*Math.sin(x*.012+i),y,c,tuft,tl,sa:.26}]);blooms(g,[X0,a,X1,b],n,{r,gap:[110+40*i,220+60*i]})})};
// Morning comes up from the first shot to the last: colours of the sky, and the sun.
const dayAt=T=>track(T,[[0,[.8]],[4.69,[.8]],[4.7,[0]],[48,[.85]],[62,[1]]])[0];
const sunAt=T=>track(T,[[0,[850,760]],[4.69,[850,760]],[4.7,[850,960]],[14,[850,830]],[48,[850,730]],[90,[850,745]]]);
const NEARBY=[480,Y0,1120,1200];
Object.assign(FILM,{ground:NY,brand:'时光绘本',
 scene(c,shot,v,p,cam,T){const day=dayAt(T),[sx,sy]=sunAt(T),[cx,gy,z]=cam,hz=gy+(470-NY)*z,q=shot.q||1.5,box=shot.box||[X0,Y0,X1,Y1],[x0,y0,x1,y1]=box;c.imageSmoothingQuality='high';
  sky(c,[[0,ramp([[0,'#f0bd92'],[.18,'#f1d2ac'],[.36,'#cbdfd8'],[1,'#92cbe4']],day)],[.62,ramp([[0,'#fbdcae'],[.3,'#f7e8c6'],[1,'#e2ecdd']],day)],[1,'#fcefce']],0,Math.max(700,hz+60));
  const g=c.createRadialGradient(sx,sy,40,sx,sy,620);g.addColorStop(0,'rgba(255,226,166,.85)');g.addColorStop(1,'rgba(255,226,166,0)');c.fillStyle=g;c.fillRect(0,0,VW,VH);
  sunOver(c,sx,sy,T,1);cloudsOver(c,T,[[120,520,250,4],[640,170,190,2.6],[420,690,170,3.2]],{a:.12,range:VW});
  const world=f=>{c.save();c.translate(VW/2,gy);c.scale(z,z);c.translate(-cx,-NY);f();c.restore()};
  const play=shot.play??=shot.page();
  world(()=>c.drawImage(layer('hill',q,box,hillTall),x0,y0,x1-x0,y1-y0));if(play.far)world(()=>{Z=q;play.far(c,p,T);Z=1});
  world(()=>{c.drawImage(layer('lawn',q,box,lawnTall),x0,y0,x1-x0,y1-y0);Z=q;play.near(c,p,T);Z=1})}});

// ---------- the recordings ----------
const N='旁白',Q='叫声';
FILM.clips={动了:[.27,1.75,N],圆蛋:[2.08,5.32,N],不动1:[5.67,6.82,N],猫来:[7.05,8.66,N],不动2:[8.95,10.78,N],狗来:[11.22,12.88,N],晃一下:[13.13,15.32,N],羊来:[15.99,17.26,N],晃两下:[17.51,19.41,N],牛来:[19.69,21,N],
 裂缝:[21.59,24.12,N],鸭来:[24.68,26.08,N],咔1:[26.67,27.42,N],咔2:[28.07,28.92,N],壳里:[29.81,30.8,N],是谁:[31.05,32.2,N],小鸡:[32.69,34.1,N],妈妈:[34.3,36.9,N],抱抱:[37.35,39.6,N],你来:[39.84,41.22,N],送给:[41.83,44.18,N],每一声:[44.52,46.06,N],听见:[46.1,47.65,N],
 喵:[.28,1,Q],汪1:[2.72,3.4,Q],汪2:[3.57,4.35,Q],咩:[4.89,5.65,Q],哞:[7.5,8.7,Q],嘎1:[9.13,9.42,Q],嘎2:[9.59,9.95,Q],嘎3:[10.12,10.7,Q],咯:[10.98,12.25,Q],叽:[13.08,13.95,Q]};

FILM.calls={喵:['playMeow',1.5],汪1:['playWoof',1.4],咩:['playBaa',2.3],哞:['playMoo',1.5],嘎1:['playQuack',3.4],咯:['playCluck',2.6]};   // one play() is the whole call: both barks, all three quacks; the chick has its tweet anyway

// ---------- the shots ----------
const COL={cat:'#d9822b',dog:'#9a5a30',sheep:'#6f8bc0',cow:'#4f4541',duck:'#e27a22',hen:'#d5453b',chick:'#e39a14',crack:'#8a6a50'};
const room=(a,b)=>({x:a,z:1600/(b-a)});                                  // what the camera sees, for those who come in from the side
const G=1270,EGGY=[800,1250,1.6],CRACK=[745,1250,1.23];
const over=(n,dy=0)=>({x:CAST[n].x,y:CAST[n].y-(n==='duck'?170:n==='cow'?245:n==='sheep'?228:218)*CAST[n].s+dy,col:COL[n]});
const cat=over('cat'),dog=over('dog'),sheep=over('sheep'),cow=over('cow'),duck=over('duck');
FILM.shots=[
 {name:'封面',dur:4.7,page:cover,time:[[0,1.8],[1,2.8]],q:1.5,cam:[[0,[800,1300,1.36]],[4.7,[800,1300,1.44]]],
  lines:[[.3,'喵',''],[1.5,'汪1',''],[1.98,'汪2',''],[2.8,'动了','']],
  sounds:[[2.95,'straw',.5],[3.55,'straw',.4]],
  top(c,v){const w=(t,x,y,at,o)=>writing(c,t,x,y,{font:KID,edge:20,lag:.07,...o,k:1+.1*bump(v-at,0,.4)},v-at);
   w('喵！',300,440,.26,{size:205,col:COL.cat,rot:-.07});w('汪！',745,455,1.46,{size:205,col:COL.dog,rot:.06});w('蛋动了！',540,668,2.76,{size:200,col:TEXT})}},
 {name:'1',dur:6.5,join:.35,page:page1,cam:[[0,[830,G,1.3]],[1.6,[830,G,1.3]],[3.2,[880,G,1.12]],[4.3,[880,G,1.12]],[5.4,EGGY]],
  lines:[[.35,'圆蛋','草窝里，|有一个圆圆的蛋。'],[4.95,'不动1','一动也不动。']],sounds:[[1.1,'wing',.5],[4.95,'wing',.4]]},
 {name:'2',dur:6.1,page:visit(2,{who:1,first:2.6,sways:0,cam:room(250,1130),hen:[1290,1200]}),cam:[[0,EGGY],[.2,EGGY],[1.3,[690,G,1.2]],[3.4,[690,G,1.2]],[4.5,[690,G,1.32]]],
  lines:[[.45,'猫来','小猫来了。'],[3.95,'不动2','蛋，一动也不动。']],words:[[2.6,'喵','喵！',{...cat,size:190}]]},
 {name:'3',dur:6.5,page:visit(3,{who:2,first:2.5,sways:1,cam:room(250,1230),hen:[1180,960]}),cam:[[0,[690,G,1.32]],[1.1,[750,G,1.1]],[3.1,[750,G,1.1]],[4,[750,G,1.2]]],
  lines:[[.4,'狗来','小狗来了。'],[4.05,'晃一下','咦，蛋晃了一下！']],words:[[2.5,'汪1','汪！',{...dog,dx:-270,dy:30,size:170,rot:-.08}],[2.96,'汪2','汪！',{...dog,dx:20,dy:-60,size:190,rot:.08,hold:1.1}]],sounds:[[3.67,'straw',.6]]},
 {name:'4',dur:6.8,page:visit(4,{who:3,first:2.6,sways:2,cam:room(60,1250),hen:[960,945]}),cam:[[0,[750,G,1.2]],[1.2,[655,G,.98]],[3.7,[655,G,.98]],[4.6,[750,G,1.2]]],
  lines:[[.45,'羊来','小羊来了。'],[4.6,'晃两下','蛋，又晃了两下。']],words:[[2.6,'咩','咩——',{...sheep,dy:-45,size:170,lag:.16,rot:-.05}]],sounds:[[4.15,'straw',.6],[4.77,'straw',.5]]},
 {name:'5',dur:9.7,page:visit(5,{who:4,first:3.4,sways:2,cam:room(80,1530),hen:[945,935]}),cam:[[0,[750,G,1.2]],[1.4,[806,G,.765]],[4.9,[806,G,.765]],[6.3,CRACK]],
  lines:[[.5,'牛来','奶牛来了。'],[7,'裂缝','哎呀，|裂开一条缝！']],words:[[3.4,'哞','哞——',{...cow,size:200,lag:.2,rot:.05,hold:1.7}]],sounds:[[.5,'step',.5],[.96,'step',.5],[1.42,'step',.5],[1.88,'step',.5],[2.34,'step',.5],[5.2,'straw',.6],[5.82,'straw',.5],[6.52,'crack',1]]},
 {name:'6',dur:7.9,page:visit(6,{who:5,first:3.5,sways:2,amp:.12,cam:room(80,1530),hen:[935,925]}),cam:[[0,CRACK],[1.4,[806,G,.765]],[4.45,[806,G,.765]],[5.1,CRACK],[7.9,[745,1250,1.28]]],
  lines:[[.5,'鸭来','小鸭来了。',{till:5}]],words:[[3.5,'嘎1','嘎！',{...duck,dx:-150,dy:-250,size:140,rot:-.1}],[3.92,'嘎2','嘎！',{...duck,dx:20,dy:-350,size:150,hold:1.1}],[4.34,'嘎3','嘎！',{...duck,dx:210,dy:-260,size:160,rot:.1,hold:.7}],
   [5.16,'咔1','咔嚓',{x:640,y:475,size:150,col:COL.crack,rot:-.1,hold:1.05}],[6.31,'咔2','咔嚓',{x:845,y:400,size:200,col:COL.crack,rot:.07,hold:1.3}]],sounds:[[5.13,'crack',.9],[6.28,'crack',1]]},
 {name:'7',dur:5.8,join:.25,page:page7,q:2.4,box:NEARBY,cam:[[0,[800,1330,2]],[3,[800,1350,2.14]],[5.8,[800,1370,2.24]]],
  lines:[[.75,'壳里','蛋壳里，'],[3.75,'是谁','是谁呀？',{size:140}]],sounds:[[1.5,'crack',.7],[2.4,'crack',.8],[3.32,'blink',.6]]},
 {name:'8',dur:6,page:page8,cam:[[0,[815,1290,1.36]],[1.3,[815,1290,1.42]],[1.6,[815,1300,1.3]],[6.3,[815,1300,1.36]]],
  lines:[[3.7,'小鸡','是小鸡！',{size:130,y:340}]],words:[[2.72,'叽','叽！',{x:835,y:425,size:250,col:COL.chick,hold:3}]],sounds:[[.2,'straw',.5],[.75,'straw',.6],[1.33,'crack',1],[1.35,'pop',1],[1.45,'sparkle',.7],[2.78,'tweet',.9],[1.7,'wing',.3]]},
 {name:'9',dur:8.4,join:.2,page:page9,cam:[[0,[830,1300,1.34]],[4.6,[830,1300,1.34]],[6.4,[800,1290,1.6]]],
  lines:[[.35,'妈妈','鸡妈妈跑回来啦。'],[5.05,'抱抱','抱一抱，暖暖的。']],words:[[3.25,'咯','咯咯咯！',{x:830,y:360,size:140,col:COL.hen,rot:-.04,hold:1.5}]],sounds:[[.5,'wing',.7],[.85,'wing',.6],[6.1,'sparkle',.35]]},
 {name:'10',dur:21.2,join:.35,page:page10,q:1.3,top:(c,v)=>writing(c,SPOKEN?'时光绘本 · AI 朗读':'时光绘本',540,700,{size:46,edge:8,lag:.02},v-18.9),time:[[0,.2],[7.4,8.6],[10.7,11.9],[20.4,14.4],[21.4,14.42]],
  cam:[[0,[-170,G,1.06]],[1.7,[-150,G,1.06]],[2.9,[60,G,1.06]],[4.2,[330,G,1.06]],[5.4,[620,G,1.06]],[6.4,[790,G,1.06]],[7.1,[790,G,1.06]],[8,[288,G,.665]],[12.4,[288,G,.665]],[20,[288,G,.675]]]}];
{const s=FILM.shots.at(-1),V=p=>vOf(s,p),call=(n,clip,text,o)=>[V(TURN[n]),clip,text,{x:ROW[n][0],y:ROW[n][1]+NOTE[n][1]-46,col:COL[n],size:130,hold:.85,...o}];
 s.words=[call('cat','喵','喵！'),call('dog','汪1','汪！',{dx:-40}),[V(TURN.dog+.46),'汪2','汪！',{x:ROW.dog[0],y:460,dx:50,dy:-90,col:COL.dog,size:140,hold:.6}],call('sheep','咩','咩——',{lag:.12}),call('cow','哞','哞——',{lag:.14,hold:1}),
  call('duck','嘎1','嘎！',{dx:-50}),[V(TURN.duck+.42),'嘎2','',{}],[V(TURN.duck+.84),'嘎3','嘎！',{x:ROW.duck[0],y:590,dx:60,dy:-80,col:COL.duck,size:140,hold:.6}],call('hen','咯','咯咯咯！',{size:110,hold:.9}),call('chick','叽','叽！',{dy:-30})];
 const all=V(TUTTI);s.lines=[...['喵','汪1','咩','哞','咯','叽'].map((n,i)=>[all+.03*i,n,'',{loud:.42}]),...['喵','汪2','咩','嘎3','叽'].map((n,i)=>[all+.62+.03*i,n,'',{loud:.42}]),
  [V(10.55),'你来','你也来|叫一叫！',{size:120,lead:150,till:12.6}],[13.2,'送给','送给刚学会出声的你：',{y:270,size:84,till:99}],[15.95,'每一声','你说的每一声，',{y:425,size:100,till:99}],[17.55,'听见','我们都听见啦。',{y:560,size:100,till:99}]];
 s.sounds=[[V(TURN.chick),'tweet',1],[all,'tweet',.5],[all+.62,'tweet',.5],[19.2,'sparkle',.4]]}

// ---------- the music: Old MacDonald Had a Farm (a folk song, over a hundred years old), on a music box ----------
{const D=62,E=64,So=67,A=69,Bn=71,line=last=>[[So,1],[So,1],[So,1],[D,1],[E,1],[E,1],[D,2],[Bn,1],[Bn,1],[A,1],[A,1],...last];
 const verse=[...line([[So,3],[D,1]]),...line([[So,3],[D,.5],[D,.5]]),[So,1],[So,1],[So,1],[D,.5],[D,.5],[So,1],[So,1],[So,2],[So,.5],[So,.5],[So,1],[So,.5],[So,.5],[So,1],[So,.5],[So,.5],[So,.5],[So,.5],[So,1],[So,1],...line([[So,4]])];
 const g=[[43,1],[50,1]],c=[[48,1],[52,1]],d=[[50,1],[57,1]],phrase=[...g,...g,...c,...g,...g,...d,...g,...g],bass=[...phrase,...phrase,...g,...g,...g,...g,...g,...g,...g,...g,...phrase];
 const at=n=>{let t=0;for(const s of FILM.shots){if(s.name===n)return t;t+=s.dur}return t},end=FILM.shots.reduce((s,x)=>s+x.dur,0),one=at('1')+.05,seven=at('7'),burst=at('8')+1.35;
 // from page 1 until the egg opens; then silence while two eyes look out; then from the burst to the end
 FILM.music={loud:1,parts:[{at:one,beat:(seven-.4-one)/80,tune:[...verse,...line([[So,4]])],bass:[...bass,...phrase]},{at:burst,beat:(end-1.6-burst)/64,tune:[...verse.slice(0,-1),[So,5]],bass:[...bass,[43,2]]}]}}
