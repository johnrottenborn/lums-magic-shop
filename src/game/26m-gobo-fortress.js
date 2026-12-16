/* ---------- Chapter 3: the gobo fortress (goblins are called gobos) ----------
   Behind the waterfall (26k) the party follow the gobos through a secret passage and come out below the abandoned gobo fortress
   (room 42, its yard). There they watch the gobos fighting a losing battle against a huge Rock Dragon, which chases the last of them
   into the cave. Inside (room 43, the first hall) the dragon rampages, knocking boulders across the floor and shaking rocks loose
   from the ceiling, and gobo sentries patrol. The party must sneak across the hall to the tunnel:
   - a gobo that sees Lum (its sight cone, drawn faintly on the floor) or bumps into her starts a battle with a pack of gobos;
     beaten gobos are gone (`g.gobo.gone`, set in 11's win branch); losing restarts the room;
   - the dragon swats anyone who gets close: the party is thrown back to the hall's entrance and hurt;
   - rolling boulders and falling rocks hurt and knock Lum aside.
   Reaching the tunnel finishes the sneak (`C3.gfDone`; what lies beyond is still to come). Placeholder lines. */
const GF={t:0,cut:0,dr:null,gobos:[],rocks:[],falls:[],fly:[],swat:0,stun:0,hurtT:0,room:0};
const GOBO_SH={garcher:['goblinarcher_map',240,206],grock:['goblinrock_map',250,222]};   /* map sheet, cell height, figure height */
function goboK(x,y){return dunH(y,x)/151;}
const GOBO_MAPH=98,NIB_H=109;   /* Winkl stands exactly as tall as Lum (her figure: 213 of her 280-px frame x SPR x LUMK) */
   /* every gobo on a map (and Winkl) stands this tall at full size */
function drawGoboMap(g){const k=goboK(g.x,g.y),[sh,ch,fh]=GOBO_SH[g.look],H=GOBO_MAPH*k,mv=g.mv,an=mv?(g.run?'run':'side'):'side',n=an==='run'?6:4,fi=mv?Math.floor(g.ph*(g.run?11:7))%n:0;
  ctx.save();ctx.globalAlpha=g.a??1;ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(g.x,g.y,24*k,6*k,0,0,TAU);ctx.fill();
  c1Frame(ctx,sh,an,fi,g.x,g.y,H*ch/fh,g.face<0,g.a??1,0);ctx.restore();
  if(g.alert>0){ctx.save();ctx.fillStyle='#ffd23a';ctx.strokeStyle='#5a3a10';ctx.lineWidth=3;ctx.font=`900 ${Math.round(34*k)}px Georgia,serif`;ctx.textAlign='center';ctx.strokeText('!',g.x,g.y-H-10*k);ctx.fillText('!',g.x,g.y-H-10*k);ctx.restore();}}
/* the dragon on a room map: the painting at rest or walking (faces left; flipped to face right), the sheet's stomp frame when it pounds the floor */
const RD_MAPW=680,RD_SLOW=.62;   /* the dragon on the map: drawn this wide (scaled by depth), and its walking speeds scaled by RD_SLOW (the yard's two charges stay fast) */
/* a brownish dusty cloud kicked up round its feet as it moves, and a big burst when it stomps; puffs behind its feet drawn before it, the rest after */
function rdDust(d,w,k){const D=d.dust||(d.dust=[]),dt=Math.min(.1,Math.max(0,T-(d.dT??T)));d.dT=T;const a0=d.a??1;
  const puff=(n,big)=>{for(let i=0;i<n;i++)D.push({x:d.x+rnd(-.34,.34)*w,y:d.y+rnd(-.05,.035)*w-(Math.random()<.35?rnd(.03,.14)*w:0),vx:-(d.face||-1)*rnd(8,34)*k+rnd(-14,14)*k*(big?3:1),vy:-rnd(4,16)*k*(big?1.6:1),r:w*rnd(.06,.11)*(big?1.4:1),g:w*rnd(.1,.17)*(big?1.5:1),t:0,life:rnd(1.1,1.9)*(big?1.2:1)});};
  if(d.mv&&a0>.05&&!d.stomp)d.dAcc=(d.dAcc||0)+dt*24;while(d.dAcc>=1){d.dAcc--;puff(1);}
  if(d.stomp>0&&!d.dStomp){d.dStomp=1;if(a0>.05)puff(22,1);}if(!(d.stomp>0))d.dStomp=0;
  d.bank=clamp((d.bank||0)+((d.mv||d.stomp>0)&&a0>.05?dt*2.2:-dt*1.1),0,1);   /* the thick bank of dust that hides its legs while it walks (they are not animated) */
  for(const p of D){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*.8;p.r+=p.g*dt;}d.dust=D.filter(p=>p.t<p.life);}
function drawRDBank(d,w,h){const b=d.bank||0;if(b<=.01)return;const a=b*(d.a??1);ctx.save();
  for(let i=0;i<11;i++){const u=i/10,bx=d.x+(u-.5)*w*.94+Math.sin(T*1.3+i*1.7)*w*.02,ly=.06+.13*Math.abs(Math.sin(i*2.3)),by=d.y-h*ly+Math.sin(T*1.9+i)*h*.012,r=w*(.12+.04*Math.sin(T*1.1+i*1.3))*(1-Math.abs(u-.5)*.5);
    const gr=ctx.createRadialGradient(bx,by,0,bx,by,r);gr.addColorStop(0,`rgba(196,164,122,${.92*a})`);gr.addColorStop(.55,`rgba(176,142,102,${.75*a})`);gr.addColorStop(1,'rgba(160,128,92,0)');
    ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(bx,by,r,r*.78,0,0,TAU);ctx.fill();}
  for(let i=0;i<9;i++){const u=i/8,bx=d.x+(u-.5)*w*.98+Math.sin(T*1.6+i*2.1)*w*.02,by=d.y+h*.015+Math.sin(T*2.2+i*1.4)*h*.01,r=w*(.13+.03*Math.sin(T*1.3+i));   /* a low row along the ground that buries the feet */
    const gr=ctx.createRadialGradient(bx,by,0,bx,by,r);gr.addColorStop(0,`rgba(190,158,116,${.95*a})`);gr.addColorStop(.6,`rgba(172,138,98,${.8*a})`);gr.addColorStop(1,'rgba(160,128,92,0)');
    ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(bx,by,r,r*.55,0,0,TAU);ctx.fill();}
  ctx.restore();}
function drawRDDust(d,front){for(const p of d.dust||[]){if((p.y>=d.y)!==front)continue;const u=p.t/p.life,al=(u<.15?u/.15:1-(u-.15)/.85)*.78*(d.a??1);if(al<=.01)continue;
  const gr=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);gr.addColorStop(0,`rgba(200,170,128,${al})`);gr.addColorStop(.55,`rgba(172,140,100,${al*.65})`);gr.addColorStop(1,'rgba(160,128,92,0)');
  ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(p.x,p.y,p.r,p.r*.62,0,0,TAU);ctx.fill();}}
function drawRockDragonMap(d){const dir=rdWalkDir(d),walking=(d.stl||0)<.3,k=goboK(d.x,d.y)*d.s,w=RD_MAPW*k,im=IMG.rockdragon_hd;if(!ready(im))return;const h=w*im.naturalHeight/im.naturalWidth,bob=d.mv?Math.abs(Math.sin(d.ph*3.8))*2.5*k:Math.sin(T*1.6)*1.5*k;
  rdDust(d,w,k);drawRDDust(d,false);
  if(d.mv){ctx.save();ctx.globalAlpha=.45*(d.a??1);ctx.translate(d.x,d.y);ctx.scale(1,.18);const hz=ctx.createRadialGradient(0,0,0,0,0,w*.46);hz.addColorStop(0,'rgba(186,154,112,.8)');hz.addColorStop(.6,'rgba(170,138,100,.4)');hz.addColorStop(1,'rgba(160,128,92,0)');ctx.fillStyle=hz;ctx.beginPath();ctx.arc(0,0,w*.46,0,TAU);ctx.fill();ctx.restore();}   /* a low haze of dust along the ground under it */
  ctx.save();ctx.globalAlpha=d.a??1;ctx.save();ctx.translate(d.x,d.y);ctx.scale(1,.17);const sg=ctx.createRadialGradient(0,0,0,0,0,w*.4);sg.addColorStop(0,'rgba(20,16,10,.4)');sg.addColorStop(.7,'rgba(20,16,10,.22)');sg.addColorStop(1,'rgba(20,16,10,0)');ctx.fillStyle=sg;ctx.beginPath();ctx.arc(0,0,w*.4,0,TAU);ctx.fill();ctx.restore();
  if(d.stomp>0&&ready(IMG.rockdragon)){const sh=w*1.08,sw=sh*700/660;ctx.translate(d.x,d.y);if(d.face<0)ctx.scale(-1,1);ctx.drawImage(IMG.rockdragon,1400,0,700,660,-sw/2,-sh*.985,sw,sh);}   /* the stomp frame faces right */
  else if(walking&&ready(IMG.rockdragon_walk)){const n=dir==='side'?8:4,fi=Math.floor((d.wd||0)/(w*(dir==='side'?.075:.05)))%n;   /* the steps follow the distance walked, so the feet never skate or race */
    c1Frame(ctx,'rockdragon_walk',dir,fi,d.x,d.y,h*(dir==='side'?1.08:1.12),dir==='side'&&d.face<0,1,0);}   /* walking: the designer's walk sheets, side-on (faces right, flipped to go left), from behind going up and from the front coming down */
  else{ctx.translate(d.x,d.y-bob);if(d.rot)ctx.rotate(d.rot);if(d.face>0)ctx.scale(-1,1);ctx.drawImage(im,-w*.52,-h*.99,w,h);}
  ctx.restore();if(!walking)drawRDBank(d,w,h);drawRDDust(d,true);}   /* its legs walk now, so the rolling dust bank only lingers while it stands */
C1ATL.rockdragon_walk={"cw":336,"ch":319,"rows":{"up":[0,4],"down":[1,4],"side":[2,8]}};
function rdWalkDir(d){const dx=d.x-(d._px??d.x),dy=d.y-(d._py??d.y);d._px=d.x;d._py=d.y;const L=Math.hypot(dx,dy);if(L<60)d.wd=(d.wd||0)+L;d.stl=L>.2?0:(d.stl||0)+1/60;   /* it keeps its walking pose through the brief stops between waypoints, so it never flicks to the standing painting mid-stride */
  if(L>.3){const want=Math.abs(dy)>Math.abs(dx)*1.15?(dy<0?'up':'down'):'side';if(want===d.wdir)d.wk=0;else if((d.wk=(d.wk||0)+1)>14||!d.wdir){d.wdir=want;d.wk=0;}}   /* a few frames' grace so it doesn't flicker between views on a diagonal */
  return d.wdir||'side';}
function drawBoulder(r){const im=mtImg('crockegg');if(!im)return;const k=goboK(r.x,r.y),s=(r.s||46)*k;ctx.save();ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(r.x,r.y,s*.55,s*.14,0,0,TAU);ctx.fill();
  ctx.translate(r.x,r.y-s*.45-(r.z||0));ctx.rotate(r.rot||0);ctx.globalAlpha=r.a??1;ctx.drawImage(im,-s*.55,-s*.5,s*1.1,s);ctx.restore();}
function drawSight(g){if(g.alert>0||g.a<1)return;const k=goboK(g.x,g.y),R=GF_SIGHT*k;ctx.save();ctx.globalAlpha=.16+.05*Math.sin(T*3);ctx.fillStyle='#ffe28a';ctx.beginPath();ctx.moveTo(g.x,g.y-4);
  ctx.lineTo(g.x+g.face*R,g.y-4-R*.42);ctx.quadraticCurveTo(g.x+g.face*R*1.12,g.y-4,g.x+g.face*R,g.y-4+R*.42);ctx.closePath();ctx.fill();ctx.restore();}
const GF_SIGHT=190;
function goboSees(g){const k=goboK(g.x,g.y),dx=lum.x-g.x,dy=lum.y-g.y,d=Math.hypot(dx,dy);if(d<42*k)return true;return dx*g.face>0&&d<GF_SIGHT*k&&Math.abs(dy)<Math.abs(dx)*.42+10;}
/* ---- the tunnel behind the waterfall (room 53): a dying gobo slouched against the right wall warns Lum off, then passes;
   his pouch holds 3 Healing Potions. The light at the far end opens on the fortress yard. Placeholder lines. ---- */
const GF_TGOBO={x:850,y:690};
function gfTunnelSetup(L){DUNINT.push({x:GF_TGOBO.x-20,y:GF_TGOBO.y,reach:70,onInteract:()=>{if(!C3.tunGobo)return;if(!C3.tunPot){C3.tunPot=1;for(let i=0;i<3;i++)giveItem('potion');}else say("He's at rest now.");}});}
function gfTunnelUpdate(dt){GF.room=53;if(C3.tunGobo||GF.tun||FADE.dir||DLG.active)return;GF.tunT=(GF.tunT||0)+dt;if(GF.tunT<.9)return;GF.tun=1;WEVENT.on=true;lum.vx=lum.vy=0;lum.state='idle';lum.face=1;
  talk([['Gobo',"Hhh… big folk…? Don't… don't go on…"],['Gobo',"A dragon… a rock dragon… came down the mountain… smashing everything…"],['Gobo',"The fortress… is lost… Turn back… while you still can…"],['Lum',"Hold on, let us help you—"]],false,()=>{C3.tunGobo=1;GF.tunDie=performance.now();
    setTimeout(()=>talk([['Alma',"…He's gone. Rest now, little one."],['Amroth',"A rock dragon. If he's right, we'll need to be careful."]],false,()=>{WEVENT.on=false;}),1400);});}
function drawTunnelGobo(){const g=GF_TGOBO,k=dunH(g.y,g.x)/151*(.4/.58),   /* the party were drawn bigger here (room 53's hk .4 → .58); the gobo keeps his size */dead=C3.tunGobo,u=dead?Math.min(1,(performance.now()-(GF.tunDie||0))/1400):0,br=dead?0:Math.sin(T*1.8)*.012;
  ctx.save();ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(g.x,g.y,48*k,10*k,0,0,TAU);ctx.fill();ctx.translate(g.x+12*k,g.y);ctx.rotate(-.06-u*.16);ctx.scale(1,1+br);ctx.translate(-g.x-12*k,-g.y);
  if(dead)ctx.filter='saturate(.55) brightness(.8)';c1Frame(ctx,'goblin','act',5,g.x,g.y,GOBO_MAPH*k*1.7*250/225,true,1,0);ctx.filter='none';ctx.restore();}   /* sitting slumped (the Patchwork Gobo's dazed frame), facing the path */
/* ---- the yard: the Rock Dragon charges through the gobos, knocking them down the cliffs, while rocks tumble from the mountain on the
   right and the fortress burns; then it lumbers along behind the wall and into the cave on the right (the way in). ---- */
const GF_FIRES=[[528,236,30],[648,270,24],[756,232,22],[410,318,26],[858,196,20],[1108,214,24],[598,300,18],[968,300,16]];   /* little fires on the fortress (the same flames as Chapter 2's burning woods) */
const GF_DR_ROUTE=[[940,452],[940,436],[940,420]];   /* into the fortress's main entrance at the back of the yard, where the party go in after it */
/* gobos left lying where the dragon knocked them: some already in the yard when the party arrive, more where its charge flings them;
   the yard's and the hall's are kept (C3.gfBodies42/43) so they are still there on every later visit */
const GF_YARD_BODIES=[[760,508,'grock',-1],[948,492,'garcher',1],[628,522,'garcher',1]];
function drawGoboBody(b){const [x,y,look,face]=b;if((look||'goblin')==='goblin'&&IMG.gobo_sleep5){const k=goboK(x,y);ctx.save();ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x,y,30*k,7*k,0,0,TAU);ctx.fill();ctx.restore();drawGoboPose(((x*7+y*3)|0)%2?5:6,x,y,GOBO_MAPH*k,(face||1)<0);return;}   /* a fallen Patchwork Gobo: the designer's sprawled poses */
  drawHallGobo({x,y,look:look||'goblin',face:face||1,st:'down',a:1,ph:0,z:0});}
function drawGFBodies(L){const B=DUN.room===42?(C3.gfBodies42||(GF.room===42&&GF.cut===1?GF_YARD_BODIES:null)):DUN.room===43?(C3.gfBodies43||[]).map((b,i)=>[...GFH_SCATTER[i%GFH_SCATTER.length],b[2],b[3]]):DUN.room===44?GF_MESS_BODIES:DUN.room===47?C3.gfBodies47:null;if(B)for(const b of B)L.push([b[1],()=>drawGoboBody(b)]);}   /* the hall's bodies always lie at the scatter spots (older saves had them in a heap) */
function gfYardStart(){GF.room=42;GF.cut=1;GF.t=0;WEVENT.on=true;lum.vx=lum.vy=0;lum.state='idleUp';lum.face=1;GF.s1=GF.s2=GF.s3=0;GF.wi=0;
  GF.dr={x:760,y:455,face:1,ph:0,mv:0,stomp:0,s:1,a:1};GF.fall=[];GF.fly=[];GF.rocks=[];
  GF.gobos=[[700,470,'garcher'],[830,462,'grock'],[905,458,'garcher'],[975,452,'grock'],[660,448,'grock'],[720,446,'garcher'],[690,560,'grock'],[676,630,'garcher']].map(([x,y,look],i)=>({look,x,y,face:i%2?-1:1,ph:i*.3,a:1,mv:0,alert:0}));}
function gfFling(g,dir){const land=GF.gobos.indexOf(g)%3===1;GF.fly.push(land?{g,land:1,vx:dir*rnd(80,130),vy:rnd(20,60),vz:rnd(240,290),z:0,rot:0}:{g,vx:dir*rnd(240,330),vy:rnd(90,160),vz:rnd(300,380),z:0,rot:0});g.flung=1;g.alert=0;try{sfxCrumble();}catch(e){}}
function updateGFYard(dt){const d=GF.dr;GF.t+=dt;const t=GF.t;d.ph+=dt;d.stomp=Math.max(0,d.stomp-dt);for(const g of GF.gobos)g.ph+=dt;
  shake=Math.max(shake,d.a>0?4:0);   /* the ground trembles the whole time */
  const stomp=()=>{d.stomp=.45;shake=16;try{sfxRumble(.6,.6);}catch(e){}};
  if(Math.random()<dt*3.2)GF.fall.push({x:rnd(1140,1370),y:rnd(-60,40),ty:rnd(300,620),vy:0,s:rnd(22,40),rot:0,a:1});   /* rocks tumbling from the mountain on the right */
  for(const r of GF.fall){if(r.y<r.ty){r.vy+=900*dt;r.y+=r.vy*dt;r.rot+=dt*5;}else{r.a-=dt*1.2;}}GF.fall=GF.fall.filter(r=>r.a>0);
  const hit=dir=>{for(const g of GF.gobos)if(!g.flung&&!g.run&&Math.hypot(g.x-d.x,(g.y-d.y)*1.6)<70)gfFling(g,dir);};
  const go=(tx,ty,sp)=>{const dx=tx-d.x,dy=ty-d.y,L=Math.hypot(dx,dy);if(L>6){d.mv=1;d.face=dx>0?1:-1;d.x+=dx/L*sp*dt;d.y+=dy/L*sp*dt;return false;}d.mv=0;return true;};
  if(t>.3&&!GF.s1){GF.s1=1;stomp();try{sfxDragonRoar(1);}catch(e){}for(const g of GF.gobos)g.alert=1.2;}   /* it roars; every gobo freezes */
  for(const g of GF.gobos)g.alert=Math.max(0,g.alert-dt);
  if(t>1.1&&t<2.6){go(1000,454,260);hit(1);}   /* the charge to the right: gobos go flying over the wall */
  if(t>2.6&&t<2.9&&!GF.s2){GF.s2=1;stomp();}
  if(t>2.9&&t<4.5){go(650,450,260);hit(-1);}   /* and back to the left: over the cliff they go */
  if(t>1.6)for(const g of GF.gobos)if(g.y>520&&!g.flung){g.run=1;g.mv=1;g.face=-1;g.y+=150*dt;g.x-=40*dt;if(g.y>770)g.a=0;}   /* the ones on the path flee down it */
  if(t>4.5&&t<4.9&&!GF.s3){GF.s3=1;stomp();}
  if(t>4.9){if(GF.wi===0){if(go(940,470,120*RD_SLOW))GF.wi=1;}else if(GF.wi<=GF_DR_ROUTE.length){const [x,y]=GF_DR_ROUTE[GF.wi-1];if(go(x,y,110*RD_SLOW))GF.wi++;}
    if(GF.wi>GF_DR_ROUTE.length-1){d.a=Math.max(0,d.a-dt*1.2);}}   /* across the yard and in through the main entrance, fading into its dark */
  for(const f of GF.fly)if(f.land&&!f.g.down){f.vz-=520*dt;f.z+=f.vz*dt;f.g.x+=f.vx*dt;f.g.y+=f.vy*dt;f.rot+=dt*9;if(f.z<=0&&f.vz<0){f.z=0;f.g.down=1;shake=Math.max(shake,6);}}   /* every third one lands in the yard and stays down */
  for(const f of GF.fly){if(f.land)continue;f.vz-=520*dt;f.z+=f.vz*dt;f.g.x+=f.vx*dt;if(f.z<0)f.g.y+=(f.vy+(-f.z)*1.5)*dt;f.rot+=dt*9;f.g.a=Math.max(0,(f.g.a??1)-(f.z<-60?dt*1.6:0));}   /* thrown, then dropping down the cliff */
  if(d.a<=0&&GF.cut===1&&!DLG.active){GF.cut=2;WEVENT.on=false;C3.gfYard=1;GF.fall=[];C3.gfBodies42=GF_YARD_BODIES.concat(GF.gobos.filter(g=>g.down).map(g=>[Math.round(g.x),Math.round(g.y),g.look,g.face]));
    talk([['Amroth',"A rock dragon! Those gobos never stood a chance."],['Alma',"The poor little things…"],['Sariel',"I could beat it!"],['Amroth',"No, you could not. We keep well out of its way."],['Lum',"It went into that cave on the right… we'd better not follow it."],['Lum',"That dark opening at the back of the yard… it must lead inside too."],['Lum',"We'll have to sneak past it… quietly."]],false,()=>hsGoal('Sneak through the gobo fortress'));}}
function drawGFYard(L){const d=GF.dr;if(!d)return;if(d.a>0)L.push([d.y,()=>drawRockDragonMap(d)]);
  for(const g of GF.gobos)if(g.down)L.push([g.y,()=>drawGoboBody([g.x,g.y,g.look,g.face])]);else if((g.a??1)>0){const f=GF.fly.find(f=>f.g===g);L.push([f?(f.land?g.y:2000):g.y,()=>{if(f){ctx.save();ctx.translate(g.x,g.y-f.z);ctx.rotate(f.rot*(f.vx>0?1:-1));ctx.translate(-g.x,-g.y);drawGoboMap(g);ctx.restore();}else drawGoboMap(g);}]);}
  for(const r of GF.fall)L.push([-1,()=>drawBoulder({x:r.x,y:r.y,s:r.s,rot:r.rot,a:r.a})]);
  for(const r of GF.rocks)if(r.a!==0)L.push([r.y,()=>drawBoulder(r)]);}
function drawGFFires(L){L.push([-2,()=>{for(const [x,y,h] of GF_FIRES)drawFlames(ctx,x,y,h,.95);}]);}
/* ---- the hall: sneak past the dragon and the gobo sentries to the tunnel ---- */
const GF_DR_PATH=[[560,640],[860,700],[1010,610],[760,560],[520,700]],GF_GOAL={x:890,y:478};
function gfHallStart(){GF.room=43;GF.cut=0;GF.t=0;GF.rocks=[];GF.falls=[];GF.fly=[];GF.swat=0;GF.stun=0;
  if(C3.gfDone){GF.dr=null;GF.gobos=[];return;}
  GF.dr={x:760,y:640,face:-1,ph:0,mv:1,stomp:0,s:1,a:1,wp:1,wait:0,next:3};
  GF.gobos=[{id:0,look:'grock',x:520,y:540,face:1,ph:0,a:1,mv:1,x0:470,x1:880,sp:55,wait:0},{id:1,look:'garcher',x:1150,y:660,face:-1,ph:.5,a:1,mv:1,x0:1000,x1:1230,sp:45,wait:0}].filter(g=>!C3['gfb'+g.id]);
  if(!C3.gfHall){C3.gfHall=1;setTimeout(()=>{if(DUN.room===43&&!DLG.active)talk([['Lum',"(There it is… Stay out of its way, and don't let the gobos see us.)"],['Amroth',"(The tunnel at the back. Go when it turns away.)"]]);},700);}}
function gfKnockBack(hurt,msg){GF.swat=1;shake=16;try{sfxRumble(.5,.7);}catch(e){}
  for(const id of PARTY_ORDER){const H_=HEROES[id];H_.hp=Math.max(1,H_.hp-hurt);}
  goScene(()=>{enterDun(43,180,612,1);setTimeout(()=>talk([['Lum',msg]]),700);});}
function updateGFHall(dt){const free=!DLG.active&&!MENU.open&&!FADE.dir&&!BATTLE.on&&!BATTLE.pending&&!WEVENT.on&&!CHOICE.on;GF.t+=dt;
  /* a gobo fight that was lost or fled: the hall starts over */
  if(GF.gobos.some(g=>g.fought&&!g.gone)&&GF.t-(GF.fightT||0)>1.5&&!BATTLE.on&&!BATTLE.pending&&!FADE.dir){for(const g of GF.gobos)g.fought=0;if(free)gfHallStart();}
  GF.gobos=GF.gobos.filter(g=>{if(g.gone){C3['gfb'+g.id]=1;return false;}return true;});
  if(C3.gfDone||!free||GF.swat||GF.gobos.some(g=>g.fought))return;
  if(Math.hypot(lum.x-GF_GOAL.x,lum.y-GF_GOAL.y)<70){C3.gfDone=1;talk([['Lum',"(We made it past…!)"],['Amroth',"Quickly now, before it turns around."]],false,()=>hsGoal('Find a way through the gobo fortress'));return;}
  /* the dragon lumbers from point to point, stops to pound the floor */
  const d=GF.dr;if(d){d.ph+=dt;d.stomp=Math.max(0,d.stomp-dt);
    if(d.wait>0){d.wait-=dt;d.mv=0;}else{const [tx,ty]=GF_DR_PATH[d.wp],dx=tx-d.x,dy=ty-d.y,L=Math.hypot(dx,dy);d.mv=1;if(Math.abs(dx)>4)d.face=dx<0?-1:1;
      if(L>6){d.x+=dx/L*75*RD_SLOW*dt;d.y+=dy/L*75*RD_SLOW*dt;}else{d.wp=(d.wp+1)%GF_DR_PATH.length;d.wait=rnd(.8,1.6);}}
    d.next-=dt;if(d.next<=0){d.next=rnd(3,4.5);d.stomp=.5;shake=10;try{sfxRumble(.4,.5);}catch(e){}
      for(let i=0;i<2;i++){const x=clamp(lum.x+rnd(-160,160),160,1240),y=clamp(lum.y+rnd(-60,60),520,740);GF.falls.push({x,y,t:0,max:1.1});}   /* rocks shaken loose from the ceiling */
      if(Math.random()<.6){const y=rnd(560,720),dir=d.x<lum.x?1:-1;GF.rocks.push({x:d.x+dir*90,y,vx:dir*rnd(200,260),rot:0,s:50});}}   /* a boulder kicked rolling across the hall */
    const k=goboK(d.x,d.y);if(Math.abs(lum.x-d.x)<150*k&&Math.abs(lum.y-d.y)<38*k){gfKnockBack(3,"(Ow…! It swatted us right back to the door.)");return;}}
  /* rolling boulders and falling rocks */
  GF.stun=Math.max(0,GF.stun-dt);GF.hurtT=Math.max(0,GF.hurtT-dt);
  const hit=()=>{if(GF.hurtT>0)return;GF.hurtT=1.2;GF.stun=.5;shake=8;for(const id of PARTY_ORDER){const H_=HEROES[id];H_.hp=Math.max(1,H_.hp-1);}try{sfxCrumble();}catch(e){}};
  for(const r of GF.rocks){r.x+=r.vx*dt;r.rot+=r.vx*dt/26;if(Math.abs(lum.x-r.x)<30&&Math.abs(lum.y-r.y)<22){hit();r.vx*=.4;lum.y+=r.y<lum.y?14:-14;}}
  GF.rocks=GF.rocks.filter(r=>r.x>60&&r.x<1320);
  for(const f of GF.falls){f.t+=dt;if(!f.hit&&f.t>=f.max*.82){f.hit=1;shake=Math.max(shake,5);if(Math.hypot(lum.x-f.x,(lum.y-f.y)*1.6)<34)hit();}}
  GF.falls=GF.falls.filter(f=>f.t<f.max+1.4);
  /* the gobo sentries walk their beats and look out */
  for(const g of GF.gobos){g.ph+=dt;g.alert=Math.max(0,(g.alert||0)-dt);
    if(g.wait>0){g.wait-=dt;g.mv=0;}else{g.mv=1;g.x+=g.face*g.sp*dt;if(g.x<g.x0){g.x=g.x0;g.face=1;g.wait=rnd(1,2);}if(g.x>g.x1){g.x=g.x1;g.face=-1;g.wait=rnd(1,2);}}
    if(!g.fought&&goboSees(g)&&lum.bumpT<=0){g.alert=.6;g.fought=1;C3.gfSpotted=(C3.gfSpotted||0)+1;GF.fightT=GF.t;lum.vx=lum.vy=0;const gg={kind:g.look,kinds:[g.look,'goblin'],scene:'dun',x:g.x,y:g.y,s:1,pack:2,calm:0,gobo:g};
      setTimeout(()=>startEncounter(gg,'normal'),450);break;}}
  if(GF.stun>0){lum.vx*=.5;lum.vy*=.5;}}
function drawGFHall(L){const d=GF.dr;if(d)L.push([d.y,()=>drawRockDragonMap(d)]);
  for(const g of GF.gobos){L.push([g.y-80,()=>drawSight(g)]);L.push([g.y,()=>drawGoboMap(g)]);}
  for(const r of GF.rocks)L.push([r.y,()=>drawBoulder(r)]);
  for(const f of GF.falls){const u=Math.min(1,f.t/(f.max*.82));L.push([f.y-1,()=>{ctx.save();ctx.fillStyle=`rgba(0,0,0,${.12+.25*u})`;ctx.beginPath();ctx.ellipse(f.x,f.y,10+22*u,4+7*u,0,0,TAU);ctx.fill();ctx.restore();}]);   /* its shadow grows as it falls */
    L.push([f.y,()=>{if(f.t<f.max*.82)drawBoulder({x:f.x,y:f.y,z:(1-u)*520,s:34,rot:f.t*4});else drawBoulder({x:f.x,y:f.y,s:34,a:Math.max(0,1-(f.t-f.max*.82)/1.4)});}]);}}
/* ---- the first hall, the first time in: the party hide at the bottom of the hall while ten gobos pour in from every door to fight the
   Rock Dragon. It shakes the hall (rocks fall from the ceiling), flattens every one of them, then lumbers off into the tunnel at the back,
   which becomes the way on (C3.gfHallCut, C3.gfDone). Placeholder lines. ---- */
const GF_MESS_BODIES=[[330,612,'goblin',1],[520,700,'grock',-1],[610,566,'goblin',-1],[905,600,'goblin',1],[1075,648,'garcher',-1],[790,712,'goblin',-1],[215,540,'garcher',1]];   /* gobos lying dead all over the mess hall, from the dragon's passing */
const GFH_SCATTER=[[700,582],[1000,660],[480,612],[860,700],[230,632],[1180,630],[600,700],[780,640],[420,668],[1100,692]];   /* where the gobos the dragon knocks down come to rest in the hall: all over the floor, clear of the crates and the spot where the party hide */
const GFH_HIDE={x:330,y:745},GFH_TUNNEL=[[860,580],[890,470]];
const GFH_IN=[[890,470,'goblin'],[1215,625,'goblin'],[1240,600,'garcher'],[560,510,'grock'],[890,470,'goblin'],[1215,625,'goblin'],[890,470,'garcher'],[1240,600,'goblin'],[560,510,'goblin'],[890,470,'grock']];   /* from the tunnel at the back, down the ladder from the lookout and out from the shelves on the left */
function gfHallCutStart(){GF.room=43;GF.cut=3;GF.t=0;GF.hs=0;GF.acts=0;WEVENT.on=true;lum.vx=lum.vy=0;GF.rocks=[];GF.falls=[];GF.fly=[];GF.sparks=[];GF.swat=0;GF.stun=0;
  GF.dr={x:760,y:640,face:-1,ph:0,mv:0,stomp:0,s:1,a:1,next:2.6,wi:0,hx:760,hy:640};
  GF.gobos=GFH_IN.map(([x,y,look],i)=>({look,x,y,face:x<760?1:-1,ph:i*.37,a:0,mv:0,in:1+i*.7,st:'wait',i,sp:look==='goblin'?150:130}));
  setTimeout(()=>{if(DUN.room===43&&GF.cut===3)talk([['Lum',"(Something's coming… Quick, down here! Get down!)"]],false,()=>{GF.hs=1;});},500);}
function updateGFHallCut(dt){const d=GF.dr;d.ph+=dt;d.stomp=Math.max(0,d.stomp-dt);for(const g of GF.gobos)g.ph+=dt;
  for(const s_ of GF.sparks)s_.t+=dt;GF.sparks=GF.sparks.filter(s_=>s_.t<.3);
  for(const f of GF.falls)f.t+=dt;GF.falls=GF.falls.filter(f=>f.t<f.max+1.4);
  if(GF.hs===0)return;
  if(GF.hs===1){const dx=GFH_HIDE.x-lum.x,dy=GFH_HIDE.y-lum.y,L_=Math.hypot(dx,dy);   /* the party scurry down to hide at the bottom of the hall */
    if(L_>5){const m=Math.min(L_,170*dt);lum.x+=dx/L_*m;lum.y+=dy/L_*m;lum.state='walk';lum.face=dx<0?-1:1;}else{lum.state='idleUp';lum.face=1;GF.hs=2;GF.t=0;}return;}
  GF.t+=dt;const t=GF.t,k=goboK(d.x,d.y);
  if(GF.hs===2)shake=Math.max(shake,3);   /* the hall trembles the whole fight */
  const rockfall=n=>{for(let i=0;i<n;i++)GF.falls.push({x:rnd(380,1230),y:rnd(540,690),t:0,max:rnd(.8,1.2)});};
  const fling=(g,dir)=>{g.st='fly';g.vz=rnd(380,460);g.z=0;g.rot=0;const n=GF.gobos.filter(o=>o.st==='fly'||o.st==='down').length-1,[tx,ty]=GFH_SCATTER[Math.max(0,n)%GFH_SCATTER.length],ft=2*g.vz/900;g.vx=(tx-g.x)/ft;g.vy=(ty-g.y)/ft;if(Math.abs(g.vx)<60)g.vx=dir*60;try{sfxCrumble();}catch(e){}};   /* each one is flung to its own spot, so they end up scattered all over the hall */
  /* the gobos charge in from every door, then hack, shoot and throw at the dragon */
  for(const g of GF.gobos){
    if(g.st==='wait'){if(t>=g.in){g.st='run';g.a=1;const ranged=g.look!=='goblin',side=g.x<d.x?-1:1,row=(g.i%3)-1;g.tx=d.x+side*(ranged?300:150)*k+rnd(-20,20);g.ty=clamp(d.y+row*34*k+rnd(-10,10),560,725);}continue;}
    if(g.st==='run'){const dx=g.tx-g.x,dy=g.ty-g.y,L_=Math.hypot(dx,dy);g.mv=1;g.face=dx<0?-1:1;if(L_>5){const m=Math.min(L_,g.sp*dt);g.x+=dx/L_*m;g.y+=dy/L_*m;}else{g.st='atk';g.mv=0;g.ph=0;g.atkT=0;g.hitT=rnd(.2,.6);}continue;}
    if(g.st==='atk'){g.face=d.x<g.x?-1:1;g.atkT+=dt;g.hitT-=dt;if(g.hitT<=0){g.hitT=g.look==='goblin'?.45:.8;const ranged=g.look!=='goblin';GF.sparks.push({x:ranged?d.x+rnd(-90,90)*k:(g.x+d.x)/2,y:d.y-(ranged?rnd(80,200):rnd(40,90))*k,t:0});try{sfxPebble();}catch(e){}}continue;}
    if(g.st==='fly'){g.vz-=900*dt;g.z+=g.vz*dt;g.x=clamp(g.x+g.vx*dt,130,1250);g.y=clamp(g.y+g.vy*dt,530,740);g.rot+=dt*9*(g.vx>0?1:-1);if(g.z<=0&&g.vz<0){g.z=0;g.st='down';g.downT=0;shake=Math.max(shake,5);}continue;}
    if(g.st==='down'){g.downT+=dt;}}   /* they stay where they land */
  const active=GF.gobos.filter(g=>g.st==='run'||g.st==='atk'),left=GF.gobos.filter(g=>g.st==='wait'||g.st==='run'||g.st==='atk');
  if(GF.hs===2){
    /* the dragon swats and stomps; each blow knocks gobos flying and brings rocks down from the ceiling */
    const hx=d.hx+Math.sin(t*.7)*40,dx=hx-d.x;if(Math.abs(dx)>4&&!d.stomp){d.x+=Math.sign(dx)*40*RD_SLOW*dt;d.mv=1;}else d.mv=0;
    d.next-=dt;const ready_=active.filter(g=>g.st==='atk'&&g.atkT>1.2);   /* the gobos get a few blows in before it answers */
    if(d.next<=0&&(ready_.length||t>20)){d.next=rnd(1.5,2.1);GF.acts++;const big=GF.acts%4===0||t>22;
      const tg=(ready_.length?ready_:active).slice().sort((a,b)=>Math.abs(a.x-d.x)-Math.abs(b.x-d.x))[0];if(tg)d.face=tg.x<d.x?-1:1;d.stomp=.45;shake=big?18:12;try{sfxRumble(big?.7:.5,.6);}catch(e){}rockfall(big?4:2);
      for(const g of active){const near=tg&&Math.abs(g.x-tg.x)<110*k&&Math.abs(g.y-tg.y)<60*k;if(big&&g.st==='atk'&&g.atkT>.8&&Math.abs(g.x-d.x)<260*k||near||t>22)fling(g,g.x<d.x?-1:1);}}
    if(!left.length&&t>2&&!GF.gobos.some(g=>g.st==='fly')){GF.hs=3;GF.t=0;d.stomp=.6;shake=16;d.wi=0;try{sfxRumble(.8,.8);sfxDragonRoar(1);}catch(e){}}}
  else if(GF.hs===3){if(t<1.1){d.mv=0;return;}   /* a last roar over the wreckage, then off into the tunnel at the back */
    const [tx,ty]=GFH_TUNNEL[Math.min(d.wi,GFH_TUNNEL.length-1)],dx=tx-d.x,dy=ty-d.y,L_=Math.hypot(dx,dy);d.mv=1;d.face=dx<0?-1:1;
    if(L_>6){d.x+=dx/L_*90*RD_SLOW*dt;d.y+=dy/L_*90*RD_SLOW*dt;}else if(d.wi<GFH_TUNNEL.length-1)d.wi++;else{d.a=Math.max(0,d.a-dt*1.1);d.s=Math.max(.85,d.s-dt*.1);}
    if(d.a<=0&&!DLG.active){GF.hs=4;
      talk([['Amroth',"(…Every last one of them.)"],['Alma',"(Those poor little things never stood a chance.)"],['Sariel',"(It went into the tunnel at the back!)"],['Lum',"(Then that's our way on. Quietly, everyone… and keep well behind it.)"]],false,()=>{
        C3.gfHallCut=1;C3.gfDone=1;C3.gfBodies43=GF.gobos.filter(g=>g.st==='down').map(g=>[Math.round(g.x),Math.round(g.y),g.look,g.face]);GF.cut=0;GF.dr=null;GF.gobos=[];GF.falls=[];GF.sparks=[];WEVENT.on=false;hsGoal('Find a way through the gobo fortress');});}}}
/* the camera: on a narrow screen it follows the fight (the dragon) while the party hide, otherwise Lum */
function camTargetX(){if(SCENE==='dun'&&DUN.room===52&&GF.room===52&&(GF.cut===15||GF.cut===16||GF.cut===12||GF.cut===13)){if(GF.dr)return GF.dr.x;return GF_SLAIN.x+GF_SLAIN.w*.4;}   /* beaten: the camera follows the dragon as it staggers, topples and turns to stone */if(SCENE==='dun'&&DUN.room===52&&GF.room===52&&GF.cut>=5&&GF.cut<=9){if(GF.cut===8&&GF.pot&&GF.dr)return gfPotPos().x;if(GF.cut===7)return GF_WINKL.x;if(GF.dr)return GF.dr.x;}   /* the war horn: the camera follows the dragon, then Winkl, the tonic and back to the dragon */if(SCENE==='dun'&&DUN.room===52&&GF.room===52&&GF.cut>=30&&GF.cut<=32)return GF_WINKL.x;   /* Winkl drops his ladder */if(SCENE==='dun'&&DUN.room===49&&GF.room===49&&GF.wl)return GF_WL.x;   /* the warlord statue waking */if(SCENE==='dun'&&DUN.room===47&&GF.room===47&&GF.cut===1&&GF.s2)return GF.dr?GF.dr.x:760;   /* the roast: the camera turns to the back wall, then follows the dragon's rampage and its way back out */if(SCENE==='dun'&&DUN.room===54&&typeof UHMORN!=='undefined'&&UHMORN.on)return 735;   /* the morning circle at the inn: the camera between them */if(SCENE==='dun'&&DUN.room===50&&GF.room===50&&GF.cut===1&&GF.ph>=1)return 860;   /* the gold coming down */if(SCENE==='dun'&&DUN.room===46&&GF.room===46&&GF.cut===1&&GF.ph>=1)return 720;if(SCENE==='dun'&&DUN.room===42&&GF.room===42&&GF.cut===1&&GF.dr&&GF.dr.a>0)return GF.dr.x;return SCENE==='dun'&&DUN.room===43&&GF.cut===3&&GF.hs>=2&&GF.dr?GF.dr.x:lum.x;}
/* the yard's and the hall's dragon scenes pull the camera back on a narrow screen, so the whole fight is in view (RZOOM in 07) */
function gfWideShot(){return false;}   /* no cutscene pulls the camera back any more: every scene plays full screen */
function drawHallGobo(g){const k=goboK(g.x,g.y),Hb=GOBO_MAPH*k,a=g.a,z=g.z||0;if(a<=0)return;if(g.st==='down'&&g.look==='goblin'&&!z){ctx.save();ctx.globalAlpha=a;drawGoboBody([g.x,g.y,'goblin',g.face]);ctx.restore();return;}ctx.save();ctx.globalAlpha=a;
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(g.x,g.y,24*k,6*k,0,0,TAU);ctx.fill();
  ctx.translate(g.x,g.y-z);if(g.st==='fly')ctx.rotate(g.rot);if(g.st==='down'&&g.look!=='goblin')ctx.rotate((g.face<0?1:-1)*1.45);ctx.translate(-g.x,-g.y);
  if(g.look==='goblin'){const an=g.st==='run'?'run':'act',fi=g.st==='run'?Math.floor(g.ph*11)%4:g.st==='atk'?Math.floor(g.ph*9)%4:g.st==='fly'?4:5;c1Frame(ctx,'goblin',an,fi,g.x,g.y,Hb*250/236,g.face<0,a,0);}
  else if(g.st==='atk'){const fi=Math.floor(g.ph*7)%6;if(g.look==='garcher')c1Frame(ctx,'goblinarcher','shoot',fi,g.x,g.y,Hb*380/345,g.face<0,a,0);else{const hs=Hb*380/300;c1Frame(ctx,'goblinrock','throw',fi,g.x+(g.face<0?72:-72)*hs/380,g.y,hs,g.face<0,a,0);}}
  else{const [sh,ch,fh]=GOBO_SH[g.look],run=g.st==='run';c1Frame(ctx,sh,run?'run':'side',run?Math.floor(g.ph*11)%6:0,g.x,g.y,Hb*ch/fh,g.face<0,a,0);}
  ctx.restore();}
function drawGFHallCut(L){const d=GF.dr;if(d&&d.a>0)L.push([d.y,()=>drawRockDragonMap(d)]);
  for(const g of GF.gobos)if(g.st!=='wait'&&g.st!=='gone')L.push([g.st==='fly'?2000:g.y,()=>drawHallGobo(g)]);
  for(const f of GF.falls){const u=Math.min(1,f.t/(f.max*.82));L.push([f.y-1,()=>{ctx.save();ctx.fillStyle=`rgba(0,0,0,${.12+.25*u})`;ctx.beginPath();ctx.ellipse(f.x,f.y,10+22*u,4+7*u,0,0,TAU);ctx.fill();ctx.restore();}]);
    L.push([f.y,()=>{if(f.t<f.max*.82)drawBoulder({x:f.x,y:f.y,z:(1-u)*520,s:34,rot:f.t*4});else drawBoulder({x:f.x,y:f.y,s:34,a:Math.max(0,1-(f.t-f.max*.82)/1.4)});}]);}
  for(const s_ of GF.sparks)L.push([2001,()=>{const u=s_.t/.3;ctx.save();drawGlow(ctx,s_.x,s_.y,26*(1-u*.5),'255,240,200',.8*(1-u));ctx.strokeStyle=`rgba(255,250,230,${(1-u).toFixed(2)})`;ctx.lineWidth=2;for(let i=0;i<4;i++){const an=i*Math.PI/4+.3;ctx.beginPath();ctx.moveTo(s_.x-Math.cos(an)*14*(1+u),s_.y-Math.sin(an)*14*(1+u));ctx.lineTo(s_.x+Math.cos(an)*14*(1+u),s_.y+Math.sin(an)*14*(1+u));ctx.stroke();}ctx.restore();}]);}   /* blades and rocks glancing off its hide */
/* hooks from the room engine (26) and the update loop (27) */
function gfProps(L){if(CH<3)return;if(DUN.room>=43&&DUN.room<=52||DUN.room===60)gfFireLayer(L);if(DUN.room>=44&&DUN.room<=52){if(DUN.room===44||DUN.room===47)drawGFBodies(L);gfRoomDraw(L);return;}drawGFBodies(L);if(DUN.room===42){drawGFFires(L);if(GF.room===42&&GF.cut===1)drawGFYard(L);}if(DUN.room===53)L.push([GF_TGOBO.y,drawTunnelGobo]);if(DUN.room===43&&GF.room===43)(GF.cut===3?drawGFHallCut(L):drawGFHall(L));}
/* the Rock Dragon's sounds wherever it walks on a map: heavy footfalls while it moves, a boom on every stomp, and now and then
   a low growl; quieter once Winkl's tonic has shrunk it */
function gfDragonSfx(dt){const d=GF.dr;if(!d||(d.a!=null&&d.a<.1)||BATTLE.on){GF.sfxSt=0;return;}const k=clamp((d.s||1)/.78,.45,1.1);
  if((d.stomp||0)>(GF.sfxSt||0)+.2)try{sfxDragonStomp(k);}catch(e){}GF.sfxSt=d.stomp||0;
  if(d.mv){GF.stepT=(GF.stepT||0)-dt;if(GF.stepT<=0){GF.stepT=.62;try{sfxDragonStep(.8*k);}catch(e){}}}else GF.stepT=.15;
  GF.growlT=(GF.growlT==null?rnd(3,5):GF.growlT)-dt;if(GF.growlT<=0){GF.growlT=rnd(6,10);try{sfxDragonGrowl(k);}catch(e){}}}
function updateGF(dt){if(SCENE==='dun'&&CH>=3&&DUN.room>=42&&DUN.room<=52)gfDragonSfx(dt);if(lum.alpha===.55&&!(SCENE==='dun'&&DUN.room>=44&&DUN.room<=52))lum.alpha=1;   /* hidden in a shadow (26n) */
  if(SCENE!=='dun'||CH<3)return;
  if(DUN.room===53){gfTunnelUpdate(dt);return;}
  if(DUN.room===42){if(!C3.gfYard&&GF.cut!==1&&!FADE.dir&&C3.party)gfYardStart();if(GF.cut===1)updateGFYard(dt);return;}
  if(DUN.room===43){if(!C3.gfHallCut&&!C3.gfDone&&C3.party){if(GF.cut!==3&&!FADE.dir)gfHallCutStart();if(GF.cut===3){updateGFHallCut(dt);return;}}if(GF.room!==43)gfHallStart();updateGFHall(dt);return;}
  if(DUN.room>=44&&DUN.room<=52){gfRoomUpdate(dt);return;}
  GF.room=0;}
