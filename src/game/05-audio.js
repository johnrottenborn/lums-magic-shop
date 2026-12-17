/* =====================================================================
   Sound: everything is synthesized live with Web Audio (no files).
   Music box + harp theme, birds, stream, wind, and little effects.
   ===================================================================== */
const SND={ctx:null,on:true,ready:false,nextNote:0,step:0,birdT:2,runeCool:0,streamF:900};
try{SND.on=localStorage.getItem('lum_sound')!=='off';}catch(e){}
function audioInit(){if(SND.ctx){if(SND.ctx.state==='suspended')SND.ctx.resume();return;}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const c=new AC();SND.ctx=c;
  const mk=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g;};
  SND.master=mk(SND.on?.85:0,c.destination);
  // soft hall reverb from a decaying noise impulse
  const len=c.sampleRate*2.6,ir=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
  SND.verb=c.createConvolver();SND.verb.buffer=ir;SND.verbOut=mk(.9,SND.master);SND.verb.connect(SND.verbOut);
  SND.music=mk(.3,SND.master);SND.musicVerb=mk(.55,SND.verb);SND.music.connect(SND.musicVerb);
  SND.sfx=mk(.7,SND.master);SND.sfxVerb=mk(.35,SND.verb);SND.sfx.connect(SND.sfxVerb);
  SND.amb=mk(.55,SND.master);setTimeout(applyVolumes,0);
  // noise sources
  const nb=(sec,brown)=>{const b=c.createBuffer(1,c.sampleRate*sec,c.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;if(brown){last=(last+.02*w)/1.02;d[i]=last*3.5;}else d[i]=w;}return b;};
  SND.white=nb(2,false);SND.brown=nb(5,true);
  const loop=(buf)=>{const s=c.createBufferSource();s.buffer=buf;s.loop=true;s.start();return s;};
  // stream: brown noise through a wandering band-pass, plus a sparkly top layer
  SND.streamBP=c.createBiquadFilter();SND.streamBP.type='bandpass';SND.streamBP.frequency.value=900;SND.streamBP.Q.value=.8;
  SND.streamG=mk(0,SND.amb);loop(SND.brown).connect(SND.streamBP);SND.streamBP.connect(SND.streamG);
  const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=3200;SND.streamHiG=mk(0,SND.amb);loop(SND.white).connect(hp);hp.connect(SND.streamHiG);
  // wind and leaf rustle
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;SND.windG=mk(0,SND.amb);loop(SND.brown).connect(lp);lp.connect(SND.windG);
  const lhp=c.createBiquadFilter();lhp.type='bandpass';lhp.frequency.value=5200;lhp.Q.value=.6;SND.leafG=mk(0,SND.amb);loop(SND.white).connect(lhp);lhp.connect(SND.leafG);
  SND.nextNote=c.currentTime+.4;SND.ready=true;
  document.addEventListener('visibilitychange',()=>{if(!SND.ctx)return;if(document.hidden)SND.ctx.suspend();else SND.ctx.resume();});}
for(const ev of ['pointerdown','pointerup','touchend','click','keydown'])addEventListener(ev,audioInit,{capture:true});
function setSound(on){SND.on=on;try{localStorage.setItem('lum_sound',on?'on':'off');}catch(e){}if(SND.master)SND.master.gain.setTargetAtTime(on?.85:0,SND.ctx.currentTime,.15);}

/* --- instruments --- */
function panNode(p){const c=SND.ctx;if(c.createStereoPanner){const n=c.createStereoPanner();n.pan.value=p;return n;}return c.createGain();}
function pluck(t,f,vel,dec,out,pan=0,bright=1){const c=SND.ctx,g=c.createGain(),pn=panNode(pan);g.connect(pn);pn.connect(out);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+dec);
  for(const [m,a,typ] of [[1,1,'sine'],[2,.35*bright,'triangle'],[3.01,.12*bright,'sine']]){const o=c.createOscillator();o.type=typ;o.frequency.value=f*m;const og=c.createGain();og.gain.value=a;o.connect(og);og.connect(g);o.start(t);o.stop(t+dec+.05);}}
function bell(t,f,vel,dec,out,pan=0){const c=SND.ctx,g=c.createGain(),pn=panNode(pan);g.connect(pn);pn.connect(out);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+.003);g.gain.exponentialRampToValueAtTime(.0004,t+dec);
  for(const [m,a] of [[1,1],[2.76,.32],[5.4,.12],[8.93,.05]]){const o=c.createOscillator();o.type='sine';o.frequency.value=f*m;const og=c.createGain();og.gain.value=a;o.connect(og);og.connect(g);o.start(t);o.stop(t+dec+.05);}}
function pad(t,freqs,dur,vel){const c=SND.ctx;for(const f of freqs){const g=c.createGain();g.connect(SND.music);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+dur*.35);g.gain.linearRampToValueAtTime(0,t+dur);
  const lpf=c.createBiquadFilter();lpf.type='lowpass';lpf.frequency.value=900;lpf.connect(g);for(const d of [-4,4]){const o=c.createOscillator();o.type='triangle';o.frequency.value=f;o.detune.value=d;o.connect(lpf);o.start(t);o.stop(t+dur+.1);}}}
function sfxWave(v){if(!SND.ready||!(v>0))return;const c=SND.ctx,t=c.currentTime,s=c.createBufferSource();s.buffer=SND.white;s.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.Q.value=.5;f.frequency.setValueAtTime(380,t);f.frequency.linearRampToValueAtTime(1500,t+1.1);f.frequency.exponentialRampToValueAtTime(320,t+3.6);   /* a wave rolling in, breaking and drawing back over the shingle */
  const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16*v,t+1.1);g.gain.linearRampToValueAtTime(.09*v,t+1.6);g.gain.exponentialRampToValueAtTime(.0005,t+3.8);s.connect(f);f.connect(g);g.connect(SND.amb);s.start(t);s.stop(t+3.9);}
function noiseHit(t,dur,type,freq,q,vel,out,sweepTo){const c=SND.ctx,s=c.createBufferSource();s.buffer=SND.white;const f=c.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(freq,t);f.Q.value=q;
  if(sweepTo)f.frequency.exponentialRampToValueAtTime(sweepTo,t+dur);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+Math.min(.01,dur*.2));g.gain.exponentialRampToValueAtTime(.0005,t+dur);
  s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*1.5);s.stop(t+dur+.05);}

/* --- a short music-box lullaby for resting (3/4, C major); the other music waits until it ends. Returns how long to hold the black screen --- */
function playLullaby(){const D=7.6;if(!SND.ready||!SND.on||!SND.ctx)return D;const c=SND.ctx,t0=c.currentTime+.35,B=.62;SND.lullUntil=t0+D;
  const MELODY=[[0,76,1],[1,76,1],[2,79,1],[3,77,1],[4,76,1],[5,72,1],[6,74,1.5],[7.5,76,.5],[8,74,1],[9,71,3],[12,72,3]],BASS=[[0,48,[60,64,67]],[3,53,[60,65,69]],[6,43,[59,62,67]],[9,43,[59,62,65]],[12,48,[60,64,67]]];
  for(const [b,n] of MELODY)bell(t0+b*B,NOTE(n),.07,2.6,SND.music,.1);
  for(const [b,r,ch] of BASS){pluck(t0+b*B,NOTE(r),.09,2.8,SND.music,-.2,.4);if(b<12)for(let k=1;k<3;k++)pluck(t0+(b+k)*B,NOTE(ch[k]),.035,1.6,SND.music,(k-1.5)*.3,.5);else pad(t0+b*B,ch.map(NOTE),3,.01);}
  return D;}

/* --- the theme: D major, a lullaby-paced music box over harp arpeggios --- */
const NOTE=n=>440*Math.pow(2,(n-69)/12);
const PROG=[[50,[62,66,69,73]],[47,[59,62,66,69]],[43,[55,59,62,66]],[45,[57,61,64,69]],[50,[62,66,69,74]],[54,[57,61,66,69]],[43,[55,59,64,67]],[45,[57,61,64,67]]];
const MEL=[[78,-1,81,-1,78,76,-1,74],[76,-1,-1,74,73,-1,71,-1],[74,-1,79,-1,78,-1,74,-1],[76,-1,73,-1,69,-1,-1,-1],[78,-1,81,83,81,-1,78,-1],[76,-1,78,-1,73,-1,-1,-1],[74,76,79,-1,78,76,74,-1],[73,-1,76,-1,74,-1,-1,-1]];
const ARP=[0,1,2,3,2,1,2,1],EIGHTH=60/64/2;
function scheduleMusic(){if(SND.lullUntil&&SND.ctx.currentTime<SND.lullUntil){SND.nextNote=SND.lullUntil+.3;return;}if(BMUS.on){scheduleBattleMusic();return;}if(NIGHT.on){SND.nextNote=SND.ctx.currentTime+.1;return;}if(SCENE==='dun'&&DUN.room>=11&&DUN.room<=20){scheduleWorldbindMusic();return;}if(SCENE==='dun'&&DUN.room===24){scheduleOverlookMusic();return;}if(SCENE==='dun'&&CH>=3&&(DUN.room>=42&&DUN.room<=52||DUN.room===60)){scheduleFortressMusic();return;}if((SCENE==='thorn'&&typeof inVF==='function'&&(inVF()||inMT()||inER()||inMS()))||(SCENE==='dun'&&DUN.room===53)){scheduleVerdantMusic();return;}if((SCENE==='thorn'&&typeof inBV==='function'&&(inBV()||inUH()))||(SCENE==='dun'&&(DUN.room>=25&&DUN.room<=28||DUN.room===38||DUN.room>=54&&DUN.room<=59))){scheduleBreezevaleMusic();return;}if(CH>0&&(SCENE==='woods'||SCENE==='dun'||SCENE==='thorn'||SCENE==='thgate')){scheduleWoodsMusic();return;}SND.wStep=0;const c=SND.ctx;while(SND.nextNote<c.currentTime+.25){const t=SND.nextNote,s=SND.step,bar=Math.floor(s/8)%PROG.length,e=s%8,[root,ch]=PROG[bar],section=Math.floor(s/64)%4;
    if(e===0){pluck(t,NOTE(root-12),.22,2.6,SND.music,0,.5);pad(t,ch.slice(0,3).map(NOTE),EIGHTH*8+.4,.012);}
    if(e===4)pluck(t,NOTE(root),.12,1.8,SND.music,0,.5);
    pluck(t+(Math.random()-.5)*.012,NOTE(ch[ARP[e]]),.07+(e===0?.03:0),1.6,SND.music,(ARP[e]-1.5)*.25,.7);
    if(section!==2){const m=MEL[bar][e];if(m>0)bell(t+.004,NOTE(m+(section===3?12:0)),section===3?.05:.075,2.2,SND.music,.12);}
    else if(e%2===0&&Math.random()<.5)bell(t,NOTE(ch[(Math.random()*4)|0]+24),.035,2,SND.music,(Math.random()-.5)*.6);
    SND.nextNote+=EIGHTH*(e%2?.94:1.06);SND.step++;}}

/* --- the Whispering Wood: slow, hushed and a little uneasy --- */
const WPROG=[[38,[50,53,57,62]],[34,[46,50,53,57]],[36,[48,51,55,60]],[33,[45,50,52,57]]],WSCALE=[74,76,77,79,81,82,84,86,89];
function scheduleWoodsMusic(){const c=SND.ctx,Q=60/46;if(!SND.wNext||SND.wNext<c.currentTime-1)SND.wNext=c.currentTime+.1;
  while(SND.wNext<c.currentTime+.3){const t=SND.wNext,s=SND.wStep||0,bar=Math.floor(s/8)%WPROG.length,e=s%8,[root,ch]=WPROG[bar],dun=SCENE==='dun';
    if(e===0){pluck(t,NOTE(root),dun?.2:.16,6,SND.music,0,.25);pad(t,ch.map(NOTE),Q*8+1,dun?.012:.009);}
    if(e===4&&Math.random()<.6)pluck(t,NOTE(root+7),.07,4,SND.music,-.2,.3);
    if((e===2||e===6)&&Math.random()<.55){const n=WSCALE[(Math.random()*WSCALE.length)|0];bell(t+Math.random()*.15,NOTE(n),.035,3.4,SND.music,(Math.random()-.5)*.9);
      if(Math.random()<.3)bell(t+Q*.5,NOTE(n-1),.022,3,SND.music,(Math.random()-.5)*.9);}
    if(e===7&&bar===3&&Math.random()<.5)bell(t,NOTE(73),.03,4,SND.music,.5);
    SND.wNext+=Q;SND.wStep=s+1;}
  SND.nextNote=c.currentTime+.1;}

/* --- birds: little chirps and trills scattered around the clearing --- */
function bird(){const c=SND.ctx,t=c.currentTime+.05,n=2+((Math.random()*5)|0),base=2400+Math.random()*2200,pan=Math.random()*1.6-.8,kind=Math.random();
  for(let i=0;i<n;i++){const st=t+i*(kind<.5?.09:.14),o=c.createOscillator(),g=c.createGain(),pn=panNode(pan);o.type='sine';
    const f0=base*(1+(Math.random()-.5)*.15),f1=f0*(kind<.5?1.35:.72);o.frequency.setValueAtTime(f0,st);o.frequency.exponentialRampToValueAtTime(f1,st+.07);
    g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(.045,st+.01);g.gain.exponentialRampToValueAtTime(.0005,st+.09);o.connect(g);g.connect(pn);pn.connect(SND.amb);pn.connect(SND.sfxVerb);o.start(st);o.stop(st+.12);}}

/* --- effects --- */
function sfxStep(stone){if(!SND.ready)return;const t=SND.ctx.currentTime;
  if(stone){noiseHit(t,.05,'bandpass',2400+Math.random()*700,3,.055,SND.sfx);const o=SND.ctx.createOscillator(),g=SND.ctx.createGain();o.frequency.value=150+Math.random()*25;g.gain.setValueAtTime(.03,t);g.gain.exponentialRampToValueAtTime(.0005,t+.06);o.connect(g);g.connect(SND.sfx);o.start(t);o.stop(t+.08);
    if(SND.runeCool<=0&&Math.random()<.45){SND.runeCool=.6;const sc=[86,88,90,93,95,98];bell(t+.03,NOTE(sc[(Math.random()*sc.length)|0]),.025,1.6,SND.sfx,(Math.random()-.5)*.4);}}
  else noiseHit(t,.1,'bandpass',1200+Math.random()*500,.9,.035,SND.sfx);}
function sfxWade(){if(!SND.ready)return;const t=SND.ctx.currentTime;noiseHit(t,.22,'bandpass',1800+Math.random()*600,1.1,.12,SND.sfx,600);noiseHit(t+.03,.12,'highpass',3500,.7,.04,SND.sfx);}
/* a single drip of water hitting stone in the underground ruins, with a faint cave echo */
function sfxDrip(v=1){if(!SND.ready)return;const c=SND.ctx,t=c.currentTime;for(const [d,g0] of [[0,.07],[.17,.022],[.33,.008]]){const o=c.createOscillator(),g=c.createGain();o.type='sine';const f=1500+Math.random()*500;o.frequency.setValueAtTime(f,t+d);o.frequency.exponentialRampToValueAtTime(f*.45,t+d+.07);g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(g0*v,t+d+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d+.14);o.connect(g);g.connect(SND.sfx);o.start(t+d);o.stop(t+d+.16);}noiseHit(t,.04,'highpass',5000,1,.02*v,SND.sfx);}
function sfxSplash(){if(!SND.ready)return;const t=SND.ctx.currentTime;noiseHit(t,.5,'bandpass',3200,1.2,.22,SND.sfx,700);noiseHit(t+.02,.28,'highpass',4000,.7,.06,SND.sfx);
  for(let i=0;i<6;i++){const st=t+.35+Math.random()*.6,o=SND.ctx.createOscillator(),g=SND.ctx.createGain(),f=1100+Math.random()*1300;o.frequency.setValueAtTime(f,st);o.frequency.exponentialRampToValueAtTime(f*.55,st+.05);
    g.gain.setValueAtTime(.04,st);g.gain.exponentialRampToValueAtTime(.0005,st+.07);o.connect(g);g.connect(SND.sfx);o.start(st);o.stop(st+.09);}}
function sfxWell(){if(!SND.ready)return;const t=SND.ctx.currentTime;[86,90,93,98,100,105].forEach((n,i)=>bell(t+i*.12,NOTE(n),.07,2.6,SND.sfx,(i-2.5)*.15));noiseHit(t,1.2,'highpass',6000,.5,.02,SND.sfxVerb);}
function sfxFizzle(near){if(!SND.ready||!near)return;const t=SND.ctx.currentTime;[100,97,93,88].forEach((n,i)=>bell(t+i*.06,NOTE(n),.03,.5,SND.sfx,.2));noiseHit(t+.25,.3,'bandpass',900,1,.05,SND.sfx);}
/* a baby's single cry from under the ashes (Chapter 2 opening): a wavering wail that rises and falls, through a vocal-ish filter */
/* torch catching: soft whoosh then a crackle */
/* torches snuffed all at once: a gust and a hiss */
function sfxSnuff(){if(!SND.ready)return;const t=SND.ctx.currentTime;noiseHit(t,.7,'bandpass',1400,.7,.14,SND.sfx,200);noiseHit(t+.05,.5,'lowpass',500,1,.1,SND.sfx);}
/* a fire crackling: a pop or two of filtered noise, v = how near Lum is */
function sfxCrackle(v=1){if(!SND.ready)return;const t=SND.ctx.currentTime;const n=1+(Math.random()<.4);for(let i=0;i<n;i++)noiseHit(t+i*(.02+Math.random()*.05),.03+Math.random()*.04,'bandpass',500+Math.random()*700,1.6,(.03+Math.random()*.03)*v,SND.sfx);   /* low, woody pops, no hiss */if(Math.random()<.15)noiseHit(t,.18,'bandpass',260,.9,.035*v,SND.sfx);}
function sfxIgnite(){if(!SND.ready)return;const t=SND.ctx.currentTime;noiseHit(t,.5,'bandpass',300,.8,.12,SND.sfx,1800);for(let i=0;i<6;i++)noiseHit(t+.3+i*.09+Math.random()*.05,.04,'highpass',2500,1,.04,SND.sfx);}
function sfxBabyCry(v=1){if(!SND.ready)return;const c=SND.ctx,t=c.currentTime,o=c.createOscillator(),f=c.createBiquadFilter(),f2=c.createBiquadFilter(),g=c.createGain(),vib=c.createOscillator(),vg=c.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(430,t);o.frequency.linearRampToValueAtTime(560,t+.25);o.frequency.linearRampToValueAtTime(520,t+.75);o.frequency.exponentialRampToValueAtTime(330,t+1.15);
  vib.frequency.value=6.5;vg.gain.value=14;vib.connect(vg);vg.connect(o.frequency);f.type='bandpass';f.frequency.value=1150;f.Q.value=3;f2.type='bandpass';f2.frequency.value=2600;f2.Q.value=4;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.13*v,t+.08);g.gain.setValueAtTime(.13*v,t+.8);g.gain.exponentialRampToValueAtTime(.001,t+1.2);
  o.connect(f);o.connect(f2);f.connect(g);f2.connect(g);g.connect(SND.sfx);g.connect(SND.sfxVerb);o.start(t);vib.start(t);o.stop(t+1.25);vib.stop(t+1.25);}
/* possessed Cosmic (Chapter 1 on): a child's note that sags and splits into a low demonic growl, with a breathy whisper under it */
/* a demon's roar: a throaty growl that swells and drops in pitch, with a rasp of breath; the brown demons are deeper and longer */
function sfxDemonRoar(big){if(!SND.ready)return;const c=SND.ctx,t=c.currentTime,out=SND.sfx,k=big?.72:1,d=big?1.5:1.1,p0=rnd(.94,1.06);
  const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.24,t+.12);g.gain.setValueAtTime(.24,t+d*.55);g.gain.exponentialRampToValueAtTime(.001,t+d);
  const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=2.2;f.frequency.setValueAtTime(700*k,t);f.frequency.linearRampToValueAtTime(1100*k,t+d*.3);f.frequency.exponentialRampToValueAtTime(380*k,t+d);
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;f.connect(lp);lp.connect(g);g.connect(out);
  for(const [type,m,v] of [['sawtooth',1,1],['sawtooth',1.012,.8],['square',.5,.5]]){const o=c.createOscillator(),og=c.createGain();o.type=type;og.gain.value=v*.5;
    o.frequency.setValueAtTime(150*k*m*p0,t);o.frequency.linearRampToValueAtTime(190*k*m*p0,t+d*.3);o.frequency.exponentialRampToValueAtTime(70*k*m*p0,t+d);
    const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=31;lg.gain.value=14*k;lfo.connect(lg);lg.connect(o.frequency);   /* the rattle in its throat */
    o.connect(og);og.connect(f);o.start(t);o.stop(t+d+.05);lfo.start(t);lfo.stop(t+d+.05);}
  noiseHit(t,d*.9,'bandpass',900*k,1.2,.16,out,320*k);}
function sfxPossessed(){if(!SND.ready)return;const c=SND.ctx,t=c.currentTime,out=SND.sfx;
  const v=c.createOscillator(),vg=c.createGain();v.type='triangle';v.frequency.setValueAtTime(NOTE(81),t);v.frequency.exponentialRampToValueAtTime(NOTE(57),t+.55);
  vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(.05,t+.02);vg.gain.exponentialRampToValueAtTime(.001,t+.6);v.connect(vg);vg.connect(out);v.start(t);v.stop(t+.65);
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.Q.value=6;lp.frequency.setValueAtTime(900,t+.08);lp.frequency.exponentialRampToValueAtTime(180,t+1.1);
  const gg=c.createGain();gg.gain.setValueAtTime(0,t+.08);gg.gain.linearRampToValueAtTime(.09,t+.22);gg.gain.exponentialRampToValueAtTime(.001,t+1.15);lp.connect(gg);gg.connect(out);gg.connect(SND.sfxVerb);
  const trem=c.createOscillator(),tg=c.createGain();trem.frequency.value=23;tg.gain.value=.5;trem.connect(tg);tg.connect(gg.gain);trem.start(t);trem.stop(t+1.2);
  for(const [n,d] of [[33,0],[33,-17],[40,9]]){const o=c.createOscillator();o.type='sawtooth';o.detune.value=d;o.frequency.setValueAtTime(NOTE(n+5),t+.08);o.frequency.exponentialRampToValueAtTime(NOTE(n-3),t+1.1);o.connect(lp);o.start(t+.08);o.stop(t+1.2);}
  noiseHit(t+.05,.9,'bandpass',2400,4,.05,SND.sfxVerb,500);noiseHit(t+.1,.6,'lowpass',220,1,.12,out);}
function sfxBlip(who){if(!SND.ready)return;if(who==='Cosmic'&&CH>0){sfxPossessed();return;}const t=SND.ctx.currentTime;pluck(t,NOTE(who==='Cosmic'?81:76),.05,.35,SND.sfx,who==='Cosmic'?.2:-.2,.4);}

/* --- per-frame mix --- */
function audioUpdate(dt){if(!SND.ready||!SND.on)return;scheduleMusic();const c=SND.ctx,now=c.currentTime;SND.runeCool-=dt;
  const n=creekNearest(lum.x,lum.y);let d=n?Math.max(0,n.d-n.w):999;const dp=Math.hypot((lum.x-POND.x)/POND.rx,(lum.y-POND.y)/POND.ry);d=Math.min(d,Math.max(0,(dp-1)*POND.rx));
  const OUT=SCENE==='garden'||SCENE==='woods'||SCENE==='thorn',near=SCENE!=='garden'?0:Math.pow(Math.max(0,1-d/420),2);SND.streamF+=(700+Math.random()*900-SND.streamF)*.08;
  SND.streamBP.frequency.setTargetAtTime(SND.streamF,now,.08);SND.streamG.gain.setTargetAtTime(SCENE!=='garden'?0:(NIGHT.on?.25:1)*.006+(NIGHT.on?.25:1)*near*.15*(.85+.15*Math.sin(T*3.1)),now,.25);SND.streamHiG.gain.setTargetAtTime(near*.018,now,.3);
  const gust=SCENE!=='garden'?0:Math.max(0,wind(T,cam.x,cam.y)-.15);SND.windG.gain.setTargetAtTime(!OUT?0:NIGHT.on?.009:.006+gust*.04,now,.6);SND.leafG.gain.setTargetAtTime(!OUT?0:NIGHT.on?.001:.0008+gust*.006,now,.5);
  if(SND.sfxVerb)SND.sfxVerb.gain.setTargetAtTime(SCENE==='well'?.95:SCENE==='study'?.6:.35,now,.4);
  SND.birdT-=dt;if(SND.birdT<=0&&SCENE==='garden'&&!NIGHT.on){bird();SND.birdT=1.2+Math.random()*4.5;}}
function drawSoundBtn(){drawGearBtn();drawSkipBtn();const x=W-28,y=28,r=17;ctx.save();ctx.globalAlpha=.75;ctx.fillStyle=INTRO.waiting?'rgba(47,42,58,.6)':'rgba(30,44,30,.35)';ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
  ctx.fillStyle='#fdf8ec';ctx.strokeStyle='#fdf8ec';ctx.lineWidth=1.6;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x-8,y-3);ctx.lineTo(x-4,y-3);ctx.lineTo(x+1,y-8);ctx.lineTo(x+1,y+8);ctx.lineTo(x-4,y+3);ctx.lineTo(x-8,y+3);ctx.closePath();ctx.fill();
  if(SND.on){ctx.beginPath();ctx.arc(x+2,y,5,-.9,.9);ctx.stroke();ctx.beginPath();ctx.arc(x+2,y,9,-.9,.9);ctx.stroke();}
  else{ctx.beginPath();ctx.moveTo(x+4,y-4);ctx.lineTo(x+11,y+4);ctx.moveTo(x+11,y-4);ctx.lineTo(x+4,y+4);ctx.stroke();}ctx.restore();}

/* ---------- the Worldbind Passage: grumbling, low, slow and haunting. Nothing upbeat ----------
   Each 'bar' is ~7.5 s. A growling low drone (detuned saws through a slowly breathing low-pass, with a slow rumble wobble),
   a minor chord that swells in and out like breath, a semitone that rubs against it now and then, a distant low bell,
   and a far-off moan that slides down. */
const WBPROG=[[33,[45,48,52]],[33,[44,48,51]],[31,[43,46,50]],[32,[44,47,51]]];
function scheduleWorldbindMusic(){const c=SND.ctx,BAR=7.5;if(!SND.wbNext||SND.wbNext<c.currentTime-1)SND.wbNext=c.currentTime+.2;
  while(SND.wbNext<c.currentTime+.5){const t=SND.wbNext,b=SND.wbBar||0,[root,ch]=WBPROG[b%WBPROG.length];SND.wbBar=b+1;SND.wbNext=t+BAR;
    // the growl
    const lp=c.createBiquadFilter();lp.type='lowpass';lp.Q.value=7;lp.frequency.setValueAtTime(90,t);lp.frequency.linearRampToValueAtTime(240,t+BAR*.45);lp.frequency.linearRampToValueAtTime(100,t+BAR+.6);
    const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.11,t+2);g.gain.setValueAtTime(.11,t+BAR-1.5);g.gain.linearRampToValueAtTime(0,t+BAR+.8);lp.connect(g);g.connect(SND.music);
    const wob=c.createOscillator(),wg=c.createGain();wob.frequency.value=5.5+Math.random()*2;wg.gain.value=.04;wob.connect(wg);wg.connect(g.gain);wob.start(t);wob.stop(t+BAR+1);
    for(const [n,d] of [[root-12,0],[root-12,-14],[root,9]]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=NOTE(n);o.detune.value=d;o.connect(lp);o.start(t);o.stop(t+BAR+1);}
    // the breathing chord
    pad(t+.6,ch.map(NOTE),BAR+1.2,.016);
    // a semitone that rubs against it, every other bar
    if(b%2===1){const o=c.createOscillator(),og=c.createGain();o.type='triangle';o.frequency.value=NOTE(ch[1]+1);og.gain.setValueAtTime(0,t+3);og.gain.linearRampToValueAtTime(.022,t+4.5);og.gain.linearRampToValueAtTime(0,t+7);o.connect(og);og.connect(SND.music);o.start(t+3);o.stop(t+7.2);}
    // a distant low bell
    if(b%2===0)bell(t+1.2,NOTE(root+12),.05,6,SND.music,-.3);
    // a far-off moan sliding down
    if(b%4===3){const o=c.createOscillator(),og=c.createGain(),f=c.createBiquadFilter();o.type='sine';o.frequency.setValueAtTime(NOTE(ch[2]+12),t+2);o.frequency.exponentialRampToValueAtTime(NOTE(ch[2]+5),t+6);
      const v=c.createOscillator(),vg=c.createGain();v.frequency.value=4.5;vg.gain.value=6;v.connect(vg);vg.connect(o.frequency);f.type='bandpass';f.frequency.value=700;f.Q.value=1.5;
      og.gain.setValueAtTime(0,t+2);og.gain.linearRampToValueAtTime(.03,t+3.4);og.gain.linearRampToValueAtTime(0,t+6.2);o.connect(f);f.connect(og);og.connect(SND.music);o.start(t+2);v.start(t+2);o.stop(t+6.4);v.stop(t+6.4);}}
  SND.nextNote=c.currentTime+.1;}

/* the Ruins Overlook: thin and eerie. A hollow open fifth that never resolves, a high glassy bell drifting in the mist, a wind that swells and sighs, and now and then a far-off voice sliding down */
const OVLPROG=[[45,[57,64,69]],[44,[56,63,68]],[41,[53,60,65]],[43,[55,62,66]]];
function scheduleOverlookMusic(){const c=SND.ctx,BAR=9;if(!SND.ovNext||SND.ovNext<c.currentTime-1)SND.ovNext=c.currentTime+.2;
  while(SND.ovNext<c.currentTime+.5){const t=SND.ovNext,b=SND.ovBar||0,[root,ch]=OVLPROG[b%OVLPROG.length];SND.ovBar=b+1;SND.ovNext=t+BAR;
    pad(t,[NOTE(root),NOTE(root+7)],BAR+2,.014);pad(t+1.5,ch.map(n=>NOTE(n)),BAR,.009);   /* the hollow fifth, and a pale chord over it */
    for(let k=0;k<3;k++)if(Math.random()<.75)bell(t+1+k*2.6+Math.random()*.8,NOTE(ch[(b+k)%3]+24+(Math.random()<.3?1:0)),.026,5,SND.music,(Math.random()-.5)*.8);   /* glassy bells, sometimes a semitone off */
    {const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();o.type='sawtooth';o.frequency.value=NOTE(root-12);f.type='bandpass';f.Q.value=9;f.frequency.setValueAtTime(300,t);   /* the wind */
      lfo.frequency.value=.13;lg.gain.value=260;lfo.connect(lg);lg.connect(f.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.03,t+BAR*.5);g.gain.linearRampToValueAtTime(0,t+BAR+1.5);o.connect(f);f.connect(g);g.connect(SND.music);o.start(t);lfo.start(t);o.stop(t+BAR+2);lfo.stop(t+BAR+2);}
    if(b%3===2){const o=c.createOscillator(),g=c.createGain(),v=c.createOscillator(),vg=c.createGain();o.type='sine';o.frequency.setValueAtTime(NOTE(ch[2]+12),t+3);o.frequency.exponentialRampToValueAtTime(NOTE(ch[2]+6),t+7.5);   /* a far-off voice */
      v.frequency.value=5;vg.gain.value=6;v.connect(vg);vg.connect(o.frequency);g.gain.setValueAtTime(0,t+3);g.gain.linearRampToValueAtTime(.02,t+4.5);g.gain.linearRampToValueAtTime(0,t+8);o.connect(g);g.connect(SND.music);o.start(t+3);v.start(t+3);o.stop(t+8.2);v.stop(t+8.2);}}}
/* ---------- Breezevale Cove: melancholy. A slow sea waltz in D minor: a plucked harp-like melody over rolling arpeggios and a soft pad,
   phrases that rise and sigh back down, and now and then a distant bell like a buoy out on the water ---------- */
const BVPROG=[[38,[50,53,57]],[34,[46,50,53]],[36,[48,52,55]],[33,[45,49,52]],[38,[50,53,57]],[43,[55,58,62]],[34,[46,50,53]],[33,[45,49,52]]];
const BVMEL=[[69,67,65],[65,64,62],[64,65,67],[64,null,61],[62,64,65],[67,65,62],[65,64,62],[61,null,null]];   /* one note per beat; null rests */
function scheduleBreezevaleMusic(){const c=SND.ctx,BEAT=.86,BAR=BEAT*3;if(!SND.bvNext||SND.bvNext<c.currentTime-1)SND.bvNext=c.currentTime+.2;
  while(SND.bvNext<c.currentTime+.6){const t=SND.bvNext,b=SND.bvBar||0,i=b%BVPROG.length,[root,ch]=BVPROG[i],round=Math.floor(b/BVPROG.length)%2;SND.bvBar=b+1;SND.bvNext=t+BAR;
    pad(t,[NOTE(root),NOTE(root+12)],BAR+.6,.012);pad(t+.1,ch.map(NOTE),BAR+.4,.006);   /* the low tide */
    for(let k=0;k<3;k++){pluck(t+k*BEAT,NOTE(root+12),.05,1.4,SND.music,-.35);pluck(t+k*BEAT+BEAT*.5,NOTE(ch[(k+1)%3]),.03,1.1,SND.music,.3,.7);}   /* rolling waltz arpeggio */
    BVMEL[i].forEach((n,k)=>{if(n==null)return;pluck(t+k*BEAT+(k===1?.04:0),NOTE(round?n+12:n),round?.055:.075,2.6,SND.music,.1,1.1);});   /* the melody, an octave up the second time round */
    if(i===7)bell(t+BEAT*1.5,NOTE(81),.03,6,SND.music,.6);   /* a far buoy bell at the end of each phrase */}}
/* ---------- the Verdant Forest: an airy, pastoral, wistful theme in the spirit of the old hand-drawn fantasy films (an original tune):
   a breathy wooden-flute melody with a slow vibrato over a harp that rolls up each chord, warm low strings, and now and then a far-off
   wordless choir. E minor, gently rising to G major in the second half. ---------- */
const VFCH={Em:[40,[52,55,59]],C:[36,[48,52,55]],G:[43,[55,59,62]],DF:[42,[50,54,57]],D:[38,[50,54,57]],Am:[45,[57,60,64]],Bs:[47,[59,64,66]],B:[47,[59,63,66]],Bm:[47,[59,62,66]]};
const VFSONG=[['Em',[[0,71,2],[2,74,1],[3,76,1]]],['C',[[0,79,3],[3,76,1]]],['G',[[0,74,1.5],[1.5,71,.5],[2,72,1],[3,74,1]]],['DF',[[0,69,4]]],
  ['Em',[[0,71,2],[2,74,1],[3,76,1]]],['Am',[[0,81,2],[2,79,1],[3,76,1]]],['Bs',[[0,78,2],[2,76,1],[3,75,1]]],['B',[[0,71,4]]],
  ['C',[[0,76,1],[1,79,1],[2,84,2]]],['D',[[0,83,2],[2,81,1],[3,79,1]]],['Bm',[[0,78,3],[3,74,1]]],['Em',[[0,76,4]]],
  ['Am',[[0,72,1],[1,76,1],[2,81,2]]],['D',[[0,79,2],[2,78,1],[3,74,1]]],['G',[[0,76,2],[2,74,1],[3,71,1]]],['B',[[0,75,2],[2,71,2]]]];
function vfFlute(t,f,dur,vel){const c=SND.ctx,o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),g2=c.createGain(),lfo=c.createOscillator(),lg=c.createGain(),pn=panNode(.08);
  o.type='sine';o2.type='triangle';o.frequency.value=f;o2.frequency.value=f*2.002;g2.gain.value=.12;lfo.frequency.value=4.8;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.006,t+Math.min(.6,dur*.5));   /* vibrato blooms in */
  lfo.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);o.connect(g);o2.connect(g2);g2.connect(g);g.connect(pn);pn.connect(SND.music);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+.09);g.gain.setValueAtTime(vel*.92,t+Math.max(.1,dur-.15));g.gain.linearRampToValueAtTime(0,t+dur+.25);
  [o,o2,lfo].forEach(n=>{n.start(t);n.stop(t+dur+.3);});noiseHit(t,.12,'bandpass',f*2,1.2,vel*.35,SND.music);}   /* a little breath at the start of each note */
function vfChoir(t,freqs,dur,vel){const c=SND.ctx;for(const f of freqs)for(const d of [-4,4]){const o=c.createOscillator(),bp=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;bp.type='bandpass';bp.frequency.value=800;bp.Q.value=4;   /* an "ah" */
  o.connect(bp);bp.connect(g);g.connect(SND.music);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+dur*.4);g.gain.linearRampToValueAtTime(0,t+dur);o.start(t);o.stop(t+dur+.1);}}
/* --- the Gobo Fortress (rooms 42–52): a sneaky, sinister little groove, poppy but dark and low. A plucky staccato saw bass
   with a tritone step, a soft kick and a muffled snare, a low muted reed lead creeping round E minor, and a deep drone under it.
   Nothing bright: no bells, no high notes. E minor / phrygian, 112 bpm --- */
const GFM_E=60/112/2;
const GFM_PROG=[[40,'m'],[40,'m'],[36,'M'],[35,'7'],[40,'m'],[40,'m'],[33,'m'],[35,'7']];
const GFM_BASS=[0,-1,0,12,-1,0,7,6];   /* root, root, octave pop, root, fifth, the tritone sneaking back down */
const GFM_MEL=[[52,0,55,0,54,55,0,0],[52,0,55,0,58,57,55,0],[55,0,52,0,48,-1,0,0],[51,0,54,0,57,-1,54,0],
  [52,0,55,0,54,55,0,0],[52,0,55,0,58,57,55,52],[57,0,55,0,53,-1,52,0],[54,-1,51,-1,47,-1,0,0]];
function gfmBass(t,f,dur,vel){const c=SND.ctx,o=c.createOscillator(),o2=c.createOscillator(),lp=c.createBiquadFilter(),g=c.createGain();
  o.type='sawtooth';o.frequency.value=f;o2.type='square';o2.frequency.value=f/2;lp.type='lowpass';lp.Q.value=4;lp.frequency.setValueAtTime(820,t);lp.frequency.exponentialRampToValueAtTime(150,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+dur);
  const g2=c.createGain();g2.gain.value=.55;o.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);g.connect(SND.music);o.start(t);o2.start(t);o.stop(t+dur+.05);o2.stop(t+dur+.05);}
function gfmLead(t,f,dur,vel){const c=SND.ctx,o=c.createOscillator(),o2=c.createOscillator(),lp=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();
  o.type='square';o2.type='sawtooth';o.frequency.value=f;o2.frequency.value=f;o2.detune.value=9;lp.type='lowpass';lp.Q.value=3;lp.frequency.setValueAtTime(1300,t);lp.frequency.linearRampToValueAtTime(700,t+dur);
  lfo.frequency.value=5.2;lg.gain.value=f*.008;lfo.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+.02);g.gain.setValueAtTime(vel,t+dur*.7);g.gain.exponentialRampToValueAtTime(.0005,t+dur+.08);
  const g2=c.createGain();g2.gain.value=.5;o.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);g.connect(SND.music);if(SND.musicVerb)g.connect(SND.musicVerb);
  for(const x of [o,o2,lfo]){x.start(t);x.stop(t+dur+.15);}}
function gfmKick(t,vel){const c=SND.ctx,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(38,t+.16);
  g.gain.setValueAtTime(vel,t);g.gain.exponentialRampToValueAtTime(.0005,t+.3);o.connect(g);g.connect(SND.music);o.start(t);o.stop(t+.32);}
function scheduleFortressMusic(){const c=SND.ctx,BAR=GFM_E*8;if(!SND.gfmNext||SND.gfmNext<c.currentTime-1)SND.gfmNext=c.currentTime+.3;
  while(SND.gfmNext<c.currentTime+.6){const t=SND.gfmNext,b=SND.gfmBar||0,i=b%8,[root,q]=GFM_PROG[i],round=Math.floor(b/8)%2;SND.gfmBar=b+1;SND.gfmNext=t+BAR;
    pad(t,[NOTE(root-12),NOTE(root-5)],BAR+.4,.01);   /* the deep drone */
    for(let e=0;e<8;e++){const te=t+e*GFM_E+(e%2?GFM_E*.08:0),bn=GFM_BASS[e];   /* a little swing */
      if(bn>=0){let n=root-12+bn;if(q==='7'&&bn===6)n=root-12+5;gfmBass(te,NOTE(n),GFM_E*(bn===12?.55:.8),bn===12?.06:.085);}
      if(e===0||e===4||(round&&e===7))gfmKick(te,e===7?.1:.18);
      if(e===2||e===6){noiseHit(te,.13,'bandpass',780,1.1,.05,SND.music);noiseHit(te,.05,'lowpass',260,1,.035,SND.music);}   /* a muffled snare */
      if(e%2===1)noiseHit(te,.03,'bandpass',520,7,.02,SND.music);   /* a dry low tick */
      const m=GFM_MEL[i][e];if(m>0&&(round||i<6||e<6)){let k=e+1;while(k<8&&GFM_MEL[i][k]===-1)k++;gfmLead(te,NOTE(m-(round?0:12)),GFM_E*(k-e)*.88,round?.033:.04);}}
    if(i===0)noiseHit(t,1.4,'lowpass',110,1,.09,SND.music);}}   /* a low boom to open each round */

/* --- the Rock Dragon's voice (Gobo Fortress, on the map and in battle) --- */
function sfxDragonRoar(v=1){if(!SND.ready)return;const c=SND.ctx,t=c.currentTime,d=1.9,out=SND.sfx,p0=rnd(.93,1.05);
  const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3*v,t+.18);g.gain.setValueAtTime(.3*v,t+d*.55);g.gain.exponentialRampToValueAtTime(.001,t+d);
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.Q.value=3;lp.frequency.setValueAtTime(500,t);lp.frequency.linearRampToValueAtTime(1300,t+d*.3);lp.frequency.exponentialRampToValueAtTime(260,t+d);lp.connect(g);g.connect(out);if(SND.sfxVerb)g.connect(SND.sfxVerb);
  for(const [type,m,a] of [['sawtooth',1,1],['sawtooth',1.017,.8],['square',.5,.7],['sawtooth',.25,.6]]){const o=c.createOscillator(),og=c.createGain();o.type=type;og.gain.value=a*.4;
    o.frequency.setValueAtTime(78*m*p0,t);o.frequency.linearRampToValueAtTime(118*m*p0,t+d*.32);o.frequency.exponentialRampToValueAtTime(44*m*p0,t+d);
    const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=23;lg.gain.value=9;lfo.connect(lg);lg.connect(o.frequency);   /* the rattle of stone in its throat */
    o.connect(og);og.connect(lp);o.start(t);o.stop(t+d+.05);lfo.start(t);lfo.stop(t+d+.05);}
  noiseHit(t,d*.95,'bandpass',600,1.1,.2*v,out,180);noiseHit(t+.05,d*.6,'lowpass',200,1,.22*v,out);}
function sfxDragonGrowl(v=1){if(!SND.ready)return;const c=SND.ctx,t=c.currentTime,d=rnd(.9,1.3),p0=rnd(.9,1.1);
  const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16*v,t+.25);g.gain.exponentialRampToValueAtTime(.001,t+d);
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=380;lp.connect(g);g.connect(SND.sfx);
  for(const m of [1,1.02,.5]){const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(58*m*p0,t);o.frequency.linearRampToValueAtTime(48*m*p0,t+d);
    const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=17;lg.gain.value=6;lfo.connect(lg);lg.connect(o.frequency);o.connect(lp);o.start(t);o.stop(t+d+.05);lfo.start(t);lfo.stop(t+d+.05);}
  noiseHit(t+d*.6,.45,'bandpass',420,1.4,.07*v,SND.sfx,160);}   /* and a gravelly snort of breath */
function sfxDragonStomp(v=1){if(!SND.ready)return;const c=SND.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();
  o.type='sine';o.frequency.setValueAtTime(72,t);o.frequency.exponentialRampToValueAtTime(26,t+.45);g.gain.setValueAtTime(.5*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.connect(g);g.connect(SND.sfx);o.start(t);o.stop(t+.62);
  noiseHit(t,.5,'lowpass',160,1,.32*v,SND.sfx);noiseHit(t+.02,.35,'bandpass',420,1.2,.12*v,SND.sfxVerb||SND.sfx,140);
  for(let i=0;i<5;i++)noiseHit(t+.08+Math.random()*.5,.05+Math.random()*.05,'bandpass',400+Math.random()*900,4,(.04+Math.random()*.05)*v,SND.sfx);}   /* grit and stones settling */
function sfxDragonStep(v=1){if(!SND.ready)return;const c=SND.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();
  o.type='sine';o.frequency.setValueAtTime(60,t);o.frequency.exponentialRampToValueAtTime(30,t+.22);g.gain.setValueAtTime(.26*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(SND.sfx);o.start(t);o.stop(t+.32);
  noiseHit(t,.2,'lowpass',180,1,.13*v,SND.sfx);}
function scheduleVerdantMusic(){const c=SND.ctx,BEAT=.92,BAR=BEAT*4;if(!SND.vfNext||SND.vfNext<c.currentTime-1)SND.vfNext=c.currentTime+.3;
  while(SND.vfNext<c.currentTime+.6){const t=SND.vfNext,b=SND.vfBar||0,i=b%VFSONG.length,[ck,mel]=VFSONG[i],[root,ch]=VFCH[ck],round=Math.floor(b/VFSONG.length)%2;SND.vfBar=b+1;SND.vfNext=t+BAR;
    pad(t,[NOTE(root),NOTE(root+12)],BAR+.8,.013);pad(t+.2,ch.map(n=>NOTE(n)),BAR+.6,.007);   /* warm low strings */
    const arp=[ch[0],ch[1],ch[2],ch[0]+12,ch[2],ch[1]];for(let k=0;k<(round?8:6);k++){const d=round?k*BEAT*.5:k*BEAT*.66;pluck(t+d,NOTE(arp[k%arp.length]+(round&&k>=4?12:0)),.04,1.8,SND.music,-.3+k*.08,.8);}   /* the harp rolls up the chord */
    for(const [bt,n,du] of mel)vfFlute(t+bt*BEAT,NOTE(n),du*BEAT,round?.05:.045);   /* the flute */
    if(i===3||i===11)vfChoir(t,[NOTE(ch[0]+12),NOTE(ch[2]+12)],BAR*1.6,.006);   /* a far-off choir at the ends of phrases */
    if(i===7||i===15)bell(t+BEAT*2,NOTE(ch[2]+24),.02,5,SND.music,.4);}}
/* a gull's cry: a quick bright yelp that falls, twice */
/* crumbling rock: a gritty slide of grit, then a scatter of stones clattering down (Worldbind quakes) */
function sfxCrumble(v=1){if(!SND.ready)return;const t=SND.ctx.currentTime,out=SND.sfxVerb||SND.sfx;noiseHit(t,1.4,'bandpass',900,1.2,.12*v,out,300);
  for(let i=0;i<9;i++){const d=.08+Math.random()*1.2;noiseHit(t+d,.05+Math.random()*.06,'bandpass',300+Math.random()*700,4,(.08+Math.random()*.12)*v,out);}}
function sfxPebble(){if(!SND.ready)return;const t=SND.ctx.currentTime;noiseHit(t,.05+Math.random()*.05,'bandpass',450+Math.random()*700,5,.05+Math.random()*.05,SND.sfx);}
function sfxGhost(){if(!SND.ready)return;try{const c=SND.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(880,t);o.frequency.exponentialRampToValueAtTime(220,t+.35);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.4);o.connect(g);g.connect(SND.master||c.destination);o.start(t);o.stop(t+.45);}catch(e){}}   /* the ghost blinks in */
/* Undara Harbor's ambience: a distant harbor bell (a buoy bell rocking on the swell, so it often rings twice), and old dock timbers creaking */
function sfxHarborBell(v=1){if(!SND.ready||!SND.on||!(v>0))return;const c=SND.ctx,t0=c.currentTime,out=SND.sfx||SND.master||SND.music,pn=panNode(.35),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;lp.connect(pn);pn.connect(out);
  const f0=392,hits=Math.random()<.6?2:1;for(let h=0;h<hits;h++){const t=t0+h*(1.1+Math.random()*.5),hv=v*(h?.6:1);
    for(const [r,a,d] of [[.5,.05,5.5],[1,.06,4.2],[1.19,.035,3.2],[1.5,.025,2.6],[2,.03,2.4],[2.52,.016,1.7],[3.01,.012,1.3],[4.1,.007,.9]]){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f0*r*(1+(Math.random()-.5)*.002);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*hv,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(lp);o.start(t);o.stop(t+d+.05);}
    {const s_=c.createBufferSource();s_.buffer=SND.white;const f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.value=3200;f.Q.value=2;g.gain.setValueAtTime(.02*hv,t);g.gain.exponentialRampToValueAtTime(.0005,t+.05);s_.connect(f);f.connect(g);g.connect(lp);s_.start(t);s_.stop(t+.06);}}}   /* the clapper's strike */
function sfxCreak(v=1){if(!SND.ready||!SND.on||!(v>0))return;const c=SND.ctx,t=c.currentTime,pn=panNode(Math.random()*1.2-.6);pn.connect(SND.sfx||SND.master||SND.music);
  const d=.5+Math.random()*.8,o=c.createOscillator(),bp=c.createBiquadFilter(),bp2=c.createBiquadFilter(),g=c.createGain(),am=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();
  o.type='sawtooth';const f=70+Math.random()*60;o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*(.75+Math.random()*.6),t+d);   /* the wood's stick-slip: a slow buzz whose pitch wanders */
  bp.type='bandpass';bp.frequency.value=650+Math.random()*500;bp.Q.value=6;bp2.type='bandpass';bp2.frequency.value=1700+Math.random()*600;bp2.Q.value=4;
  lfo.type='square';lfo.frequency.value=14+Math.random()*12;lg.gain.value=.5;am.gain.value=.5;lfo.connect(lg);lg.connect(am.gain);   /* the judder */
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05*v,t+d*.25);g.gain.linearRampToValueAtTime(.035*v,t+d*.75);g.gain.linearRampToValueAtTime(0,t+d);
  o.connect(am);am.connect(bp);am.connect(bp2);bp.connect(g);bp2.connect(g);g.connect(pn);o.start(t);lfo.start(t);o.stop(t+d+.05);lfo.stop(t+d+.05);}
function sfxGull(v=1){if(!SND.ready||!SND.on)return;const c=SND.ctx,t0=c.currentTime,pn=panNode(Math.random()-.5);pn.connect(SND.sfx||SND.master||SND.music);
  for(let k=0;k<2+(Math.random()<.5?1:0);k++){const t=t0+k*.28,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type='sawtooth';f.type='bandpass';f.frequency.value=2200;f.Q.value=3;
    o.frequency.setValueAtTime(1500,t);o.frequency.linearRampToValueAtTime(1900,t+.05);o.frequency.exponentialRampToValueAtTime(900,t+.24);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035*v,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+.26);
    o.connect(f);f.connect(g);g.connect(pn);o.start(t);o.stop(t+.3);}}
