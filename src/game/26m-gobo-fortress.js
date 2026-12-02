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
function drawGoboMap(g){const k=goboK(g.x,g.y),[sh,ch,fh]=GOBO_SH[g.look],H=88*k,mv=g.mv,an=mv?(g.run?'run':'side'):'side',n=an==='run'?6:4,fi=mv?Math.floor(g.ph*(g.run?11:7))%n:0;
  ctx.save();ctx.globalAlpha=g.a??1;ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(g.x,g.y,24*k,6*k,0,0,TAU);ctx.fill();
  c1Frame(ctx,sh,an,fi,g.x,g.y,H*ch/fh,g.face<0,g.a??1,0);ctx.restore();
  if(g.alert>0){ctx.save();ctx.fillStyle='#ffd23a';ctx.strokeStyle='#5a3a10';ctx.lineWidth=3;ctx.font=`900 ${Math.round(34*k)}px Georgia,serif`;ctx.textAlign='center';ctx.strokeText('!',g.x,g.y-H-10*k);ctx.fillText('!',g.x,g.y-H-10*k);ctx.restore();}}
/* the dragon on a room map: the painting at rest or walking (faces left; flipped to face right), the sheet's stomp frame when it pounds the floor */
function drawRockDragonMap(d){const k=goboK(d.x,d.y)*d.s,w=440*k,im=IMG.rockdragon_hd;if(!ready(im))return;const h=w*im.naturalHeight/im.naturalWidth,bob=d.mv?Math.abs(Math.sin(d.ph*5))*6*k:Math.sin(T*1.6)*2*k;
  ctx.save();ctx.globalAlpha=d.a??1;ctx.fillStyle='rgba(20,16,10,.32)';ctx.beginPath();ctx.ellipse(d.x,d.y,w*.36,w*.06,0,0,TAU);ctx.fill();
  if(d.stomp>0&&ready(IMG.rockdragon)){const sh=w*1.08,sw=sh*700/660;ctx.translate(d.x,d.y);if(d.face<0)ctx.scale(-1,1);ctx.drawImage(IMG.rockdragon,1400,0,700,660,-sw/2,-sh*.985,sw,sh);}   /* the stomp frame faces right */
  else{ctx.translate(d.x,d.y-bob);if(d.face>0)ctx.scale(-1,1);ctx.drawImage(im,-w*.52,-h*.99,w,h);}
  ctx.restore();}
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
function drawTunnelGobo(){const g=GF_TGOBO,k=dunH(g.y,g.x)/151,dead=C3.tunGobo,u=dead?Math.min(1,(performance.now()-(GF.tunDie||0))/1400):0,br=dead?0:Math.sin(T*1.8)*.012;
  ctx.save();ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(g.x,g.y,48*k,10*k,0,0,TAU);ctx.fill();ctx.translate(g.x+12*k,g.y);ctx.rotate(-.06-u*.16);ctx.scale(1,1+br);ctx.translate(-g.x-12*k,-g.y);
  if(dead)ctx.filter='saturate(.55) brightness(.8)';c1Frame(ctx,'goblin','act',5,g.x,g.y,88*k*1.7*250/225,true,1,0);ctx.filter='none';ctx.restore();}   /* sitting slumped (the Patchwork Gobo's dazed frame), facing the path */
/* ---- the yard: the Rock Dragon charges through the gobos, knocking them down the cliffs, while rocks tumble from the mountain on the
   right and the fortress burns; then it lumbers along behind the wall and into the cave on the right (the way in). ---- */
const GF_FIRES=[[528,236,30],[648,270,24],[756,232,22],[410,318,26],[858,196,20],[1108,214,24],[598,300,18],[968,300,16]];   /* little fires on the fortress (the same flames as Chapter 2's burning woods) */
const GF_DR_ROUTE=[[1010,452],[1062,494],[1096,590],[1170,648],[1236,630]];
function gfYardStart(){GF.room=42;GF.cut=1;GF.t=0;WEVENT.on=true;lum.vx=lum.vy=0;lum.state='idleUp';lum.face=1;GF.s1=GF.s2=GF.s3=0;GF.wi=0;
  GF.dr={x:760,y:455,face:1,ph:0,mv:0,stomp:0,s:1,a:1};GF.fall=[];GF.fly=[];GF.rocks=[];
  GF.gobos=[[700,470,'garcher'],[830,462,'grock'],[905,458,'garcher'],[975,452,'grock'],[660,448,'grock'],[720,446,'garcher'],[690,560,'grock'],[676,630,'garcher']].map(([x,y,look],i)=>({look,x,y,face:i%2?-1:1,ph:i*.3,a:1,mv:0,alert:0}));}
function gfFling(g,dir){GF.fly.push({g,vx:dir*rnd(240,330),vy:rnd(90,160),vz:rnd(300,380),z:0,rot:0});g.flung=1;g.alert=0;try{sfxCrumble();}catch(e){}}
function updateGFYard(dt){const d=GF.dr;GF.t+=dt;const t=GF.t;d.ph+=dt;d.stomp=Math.max(0,d.stomp-dt);for(const g of GF.gobos)g.ph+=dt;
  shake=Math.max(shake,d.a>0?4:0);   /* the ground trembles the whole time */
  const stomp=()=>{d.stomp=.45;shake=16;try{sfxRumble(.6,.6);}catch(e){}};
  if(Math.random()<dt*3.2)GF.fall.push({x:rnd(1140,1370),y:rnd(-60,40),ty:rnd(300,620),vy:0,s:rnd(22,40),rot:0,a:1});   /* rocks tumbling from the mountain on the right */
  for(const r of GF.fall){if(r.y<r.ty){r.vy+=900*dt;r.y+=r.vy*dt;r.rot+=dt*5;}else{r.a-=dt*1.2;}}GF.fall=GF.fall.filter(r=>r.a>0);
  const hit=dir=>{for(const g of GF.gobos)if(!g.flung&&!g.run&&Math.hypot(g.x-d.x,(g.y-d.y)*1.6)<70)gfFling(g,dir);};
  const go=(tx,ty,sp)=>{const dx=tx-d.x,dy=ty-d.y,L=Math.hypot(dx,dy);if(L>6){d.mv=1;d.face=dx>0?1:-1;d.x+=dx/L*sp*dt;d.y+=dy/L*sp*dt;return false;}d.mv=0;return true;};
  if(t>.3&&!GF.s1){GF.s1=1;stomp();for(const g of GF.gobos)g.alert=1.2;}   /* it roars; every gobo freezes */
  for(const g of GF.gobos)g.alert=Math.max(0,g.alert-dt);
  if(t>1.1&&t<2.6){go(1000,454,260);hit(1);}   /* the charge to the right: gobos go flying over the wall */
  if(t>2.6&&t<2.9&&!GF.s2){GF.s2=1;stomp();}
  if(t>2.9&&t<4.5){go(650,450,260);hit(-1);}   /* and back to the left: over the cliff they go */
  if(t>1.6)for(const g of GF.gobos)if(g.y>520&&!g.flung){g.run=1;g.mv=1;g.face=-1;g.y+=150*dt;g.x-=40*dt;if(g.y>770)g.a=0;}   /* the ones on the path flee down it */
  if(t>4.5&&t<4.9&&!GF.s3){GF.s3=1;stomp();}
  if(t>4.9){if(GF.wi===0){if(go(1000,452,120))GF.wi=1;}else if(GF.wi<=GF_DR_ROUTE.length){const [x,y]=GF_DR_ROUTE[GF.wi-1];if(go(x,y,110))GF.wi++;}
    if(GF.wi>GF_DR_ROUTE.length-1){d.a=Math.max(0,d.a-dt*1.2);}}   /* along behind the wall, over the bridge and into the cave on the right */
  for(const f of GF.fly){f.vz-=520*dt;f.z+=f.vz*dt;f.g.x+=f.vx*dt;if(f.z<0)f.g.y+=(f.vy+(-f.z)*1.5)*dt;f.rot+=dt*9;f.g.a=Math.max(0,(f.g.a??1)-(f.z<-60?dt*1.6:0));}   /* thrown, then dropping down the cliff */
  if(d.a<=0&&GF.cut===1&&!DLG.active){GF.cut=2;WEVENT.on=false;C3.gfYard=1;GF.fall=[];
    talk([['Amroth',"A rock dragon! Those gobos never stood a chance."],['Alma',"The poor little things…"],['Sariel',"I could beat it!"],['Amroth',"No, you could not. We keep well out of its way."],['Lum',"It went into that cave on the right… we'd better not follow it."],['Lum',"That dark opening at the back of the yard… it must lead inside too."],['Lum',"We'll have to sneak past it… quietly."]],false,()=>hsGoal('Sneak through the gobo fortress'));}}
function drawGFYard(L){const d=GF.dr;if(!d)return;if(d.a>0)L.push([d.y,()=>drawRockDragonMap(d)]);
  for(const g of GF.gobos)if((g.a??1)>0){const f=GF.fly.find(f=>f.g===g);L.push([f?2000:g.y,()=>{if(f){ctx.save();ctx.translate(g.x,g.y-f.z);ctx.rotate(f.rot*(f.vx>0?1:-1));ctx.translate(-g.x,-g.y);drawGoboMap(g);ctx.restore();}else drawGoboMap(g);}]);}
  for(const r of GF.fall)L.push([-1,()=>drawBoulder({x:r.x,y:r.y,s:r.s,rot:r.rot,a:r.a})]);
  for(const r of GF.rocks)if(r.a!==0)L.push([r.y,()=>drawBoulder(r)]);}
function drawGFFires(L){L.push([-2,()=>{for(const [x,y,h] of GF_FIRES)drawFlames(ctx,x,y,h,.95);}]);}
/* ---- the hall: sneak past the dragon and the gobo sentries to the tunnel ---- */
const GF_DR_PATH=[[560,640],[860,700],[1010,610],[760,560],[520,700]],GF_GOAL={x:955,y:505};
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
      if(L>6){d.x+=dx/L*75*dt;d.y+=dy/L*75*dt;}else{d.wp=(d.wp+1)%GF_DR_PATH.length;d.wait=rnd(.8,1.6);}}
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
/* hooks from the room engine (26) and the update loop (27) */
function gfProps(L){if(CH<3)return;if(DUN.room>=44&&DUN.room<=52){gfRoomDraw(L);return;}if(DUN.room===42){drawGFFires(L);if(GF.room===42&&GF.cut===1)drawGFYard(L);}if(DUN.room===53)L.push([GF_TGOBO.y,drawTunnelGobo]);if(DUN.room===43&&GF.room===43)drawGFHall(L);}
function updateGF(dt){if(lum.alpha===.55&&!(SCENE==='dun'&&DUN.room>=44&&DUN.room<=52))lum.alpha=1;   /* hidden in a shadow (26n) */
  if(SCENE!=='dun'||CH<3)return;
  if(DUN.room===53){gfTunnelUpdate(dt);return;}
  if(DUN.room===42){if(!C3.gfYard&&GF.cut!==1&&!FADE.dir&&C3.party)gfYardStart();if(GF.cut===1)updateGFYard(dt);return;}
  if(DUN.room===43){if(GF.room!==43)gfHallStart();updateGFHall(dt);return;}
  if(DUN.room>=44&&DUN.room<=52){gfRoomUpdate(dt);return;}
  GF.room=0;}
