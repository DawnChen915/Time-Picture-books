/* The sound of a book's vertical video, mixed in the browser (短视频.mjs calls mixdown() in a page of its own): the recorded lines,
   if there are any, and the site's own made sounds (src/play/sounds.ts, pasted in before this) and a music box, both computed. */
const SR=48000;
async function mixdown(film,files){
 const total=film.shots.reduce((s,x)=>s+x.dur,0),ctx=new OfflineAudioContext(2,Math.ceil(total*SR),SR);
 const rec={};for(const[name,b64]of Object.entries(files))rec[name]=await ctx.decodeAudioData(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer);
 const spoken=Object.keys(files).length>0,bus=g=>{const n=ctx.createGain();n.gain.value=g;n.connect(ctx.destination);return n},voices=bus(1),music=bus(1);
 // sounds.ts plays "now" into the loudspeaker: here now is whatever time we say, and the loudspeaker is a bus
 let now=0,fx=null;const real=ctx.destination,fake=new Proxy(ctx,{get:(t,k)=>k==='currentTime'?now:k==='destination'?fx:k==='state'?'running':typeof t[k]==='function'?t[k].bind(t):t[k]});
 const own=(f,at,g)=>{now=at;fx=ctx.createGain();fx.gain.value=g;fx.connect(real);sfxInto(fake,fx);f()};
 const hiss=(at,g,{f=2000,q=.8,type='bandpass',a=.002,d=.05,to}={})=>{const n=ctx.createBufferSource(),b=ctx.createBuffer(1,SR*.5,SR),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;n.buffer=b;
  const w=ctx.createBiquadFilter();w.type=type;w.frequency.setValueAtTime(f,at);if(to)w.frequency.exponentialRampToValueAtTime(to,at+a+d);w.Q.value=q;const e=ctx.createGain();e.gain.setValueAtTime(.0001,at);e.gain.linearRampToValueAtTime(g,at+a);e.gain.exponentialRampToValueAtTime(.0001,at+a+d);n.connect(w).connect(e).connect(real);n.start(at);n.stop(at+a+d+.05)};
 const MADE={
  straw:(t,g)=>{for(let i=0;i<5;i++)hiss(t+i*.09+Math.random()*.03,.2*g,{f:3000+Math.random()*1800,q:1.2,a:.02,d:.07})},
  wing:(t,g)=>{for(let i=0;i<4;i++)hiss(t+i*.17,.3*g,{f:700,to:380,q:.7,a:.04,d:.11})},
  step:(t,g)=>{const o=ctx.createOscillator(),e=ctx.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(58,t+.12);e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(.5*g,t+.008);e.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(e).connect(real);o.start(t);o.stop(t+.22)},
  // a shell giving way: a run of small dry ticks, thinning out
  crack:(t,g)=>{for(let i=0;i<9;i++)hiss(t+.012+i**1.4*.022,.8*g*.78**i,{f:2600+Math.random()*2600,q:2.2,a:.001,d:.014+Math.random()*.014})},
  blink:(t,g)=>{for(const[i,f]of[[0,1318.5],[1,1760]]){const o=ctx.createOscillator(),e=ctx.createGain(),at=t+i*.1;o.frequency.value=f;e.gain.setValueAtTime(.0001,at);e.gain.linearRampToValueAtTime(.1*g,at+.01);e.gain.exponentialRampToValueAtTime(.0001,at+.5);o.connect(e).connect(real);o.start(at);o.stop(at+.52)}},
  pop:(t,g)=>own(()=>playPop(),t,1.6*g),sparkle:(t,g)=>own(()=>playSparkle(),t,.7*g),tweet:(t,g)=>own(()=>playTweet(4),t,(spoken?1.1:2.6)*g)};
 const said=[];let t0=0;
 for(const s of film.shots){for(const[v,clip,text,o={}]of[...(s.lines||[]),...(s.words||[])]){if(!clip)continue;const[a,b,file]=film.clips[clip],at=t0+v;if(!rec[file]){const call=film.calls[clip];if(call){own(PLAY[call[0]],at,call[1]*(o.loud?.5:1));said.push([at,at+.8])}continue}
   const n=ctx.createBufferSource(),e=ctx.createGain(),g=(o.loud??1)*(film.loud?.[file]??1);n.buffer=rec[file];
   e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(g,at+.012);e.gain.setValueAtTime(g,at+b-a-.04);e.gain.linearRampToValueAtTime(0,at+b-a);n.connect(e).connect(voices);n.start(at,a,b-a);said.push([at,at+b-a])}
  for(const[v,name,g=1]of s.sounds||[]){MADE[name](t0+v,g*(spoken?1:1.6));if(g>=.8)said.push([t0+v,t0+v+.4])}t0+=s.dur}
 // the music makes room for the voice
 const L=(film.music.loud??.5)*(spoken?1:.5),ev=said.sort((p,q)=>p[0]-q[0]).reduce((m,s)=>{const l=m.at(-1);l&&s[0]<l[1]+.7?l[1]=Math.max(l[1],s[1]):m.push([...s]);return m},[]);
 music.gain.setValueAtTime(L,0);for(const[a,b]of ev){music.gain.setTargetAtTime(L*.55,Math.max(0,a-.15),.08);music.gain.setTargetAtTime(L,b+.05,.25)}
 const hz=n=>440*2**((n-69)/12),pluck=(n,at,loud,ring,soft)=>{for(const[m,a,d]of soft?[[1,1,1],[2,.12,.5]]:[[1,1,1],[2,.26,.55],[4.07,.12,.22],[6.3,.04,.12]]){const o=ctx.createOscillator(),e=ctx.createGain();o.frequency.value=hz(n)*m;e.gain.setValueAtTime(.0001,at);e.gain.linearRampToValueAtTime(loud*a,at+.004);e.gain.exponentialRampToValueAtTime(.0001,at+ring*d+.03);o.connect(e).connect(music);o.start(at);o.stop(at+ring*d+.05)}};
 for(const{at,beat,tune,bass}of film.music.parts){let t=at;for(const[n,len]of tune){if(n)pluck(n+12,t,.16,Math.max(.7,len*beat*1.5));t+=len*beat}t=at;for(const[n,len]of bass){if(n)pluck(n,t,.17,.9,true);t+=len*beat}}
 const out=await ctx.startRendering(),L0=out.getChannelData(0),R0=out.getChannelData(1),pcm=new Int16Array(L0.length*2);let peak=0;for(let i=0;i<L0.length;i++)peak=Math.max(peak,Math.abs(L0[i]),Math.abs(R0[i]));
 const k=peak>.98?.98/peak:1;for(let i=0;i<L0.length;i++){pcm[2*i]=L0[i]*k*32767;pcm[2*i+1]=R0[i]*k*32767}
 let s='';const u=new Uint8Array(pcm.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)}
