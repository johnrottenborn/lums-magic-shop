/* ---------- Chapter 3: deeper inside the gobo fortress (rooms 44–52, the designer's paintings) ----------
   A stealth mission: the Rock Dragon is wrecking the fortress and the gobos are fighting back. The party must get through
   unseen. Every room has its own puzzle that gets rid of its gobos:
   44 mess hall: douse the three torches, the gobos think the dragon is coming and run. A gobo prisoner (Winkl) is locked in its cell.
   45 kitchen: drop a jar of Snoozecaps in the stew; the cook and the scullion taste it and fall asleep. Then take the roast off the spit.
   46 bridges hall: untie the bridge rope; the archer on the bridge tumbles onto the gobo below and both flee.
   47 barracks: leave the roast by the barred back passage; the dragon smells it and smashes through the wall (dun47b), the gobos flee.
   48 forge: steal the smith's hammer while he studies the map; he storms off to find it. The chief's key ring is on the map table.
      The dragon prowls the back of the forge.
   49 armory: pull the chain and the net drops over the two gobos pacing under it. The key ring opens the weapon cage (a sword).
   50 treasure room: tip the sack of gold; the coins roll down the tunnel and the gobos chase them. The key ring opens the vault (a pouch).
   51 dungeon: throw a pebble into the open cell, and when the jailer goes to look, slam the door on him. He drops the cell key.
   52 throne room: blow the chief's war horn (once Winkl is free); the Rock Dragon eats the fleeing guards, Winkl's tonic shrinks it, the party fight it, and its stone corpse is the way up to the ladder.
   Tools: pebbles (the pebble button, or Q / F) make a noise where they land and gobos go to look; (the shadow pools, `hides`, were removed at the designer's request; every room's list is empty) standing in a shadow hides
   the party. A gobo that sees Lum starts a battle (beaten gobos stay gone, `C3.gfb<id>`); losing or fleeing restarts the room.
   Rocks shaken loose by the dragon fall now and then everywhere. Puzzle flags are `C3.gf_<name>`. Placeholder lines. */
const GF_ROOMS=[44,45,46,47,48,49,50,51,52];
const GFR={
  44:{key:'mess',entry:[640,735],hides:[],
    gobos:[{id:440,look:'grock',x:706,y:478,post:1,turn:3.6,face:-1,hold:1},{id:441,look:'goblin',x:792,y:476,post:1,turn:4.4,face:1,hold:1}],torches:[[507,368,520,476],[650,382,662,462],[73,358,118,506],[1048,365,1000,492],[1300,412,1255,615]]},   /* five torches: flame (x,y), then the spot to douse it from */
  45:{key:'kitchen',entry:[430,735],hides:[],asleep:1,
    gobos:[{id:450,look:'goblin',posts:[[700,482,-1,3],[935,476,1,3]],sp:40,pose:7},{id:451,look:'goblin',beat:[700,1080],y:712,sp:45,pose:9}]},
  46:{key:'bridge',entry:[70,490],hides:[],
    gobos:[{id:460,look:'garcher',bridge:1,beat:[600,900],sp:35},{id:461,look:'grock',x:1212,y:618,post:1,turn:4,face:-1,hold:1}]},   /* 461 guards the arch to the dungeon, looking round the hall; a pebble only turns his head */
  47:{key:'smash',entry:[640,735],hides:[],
    gobos:[{id:470,look:'goblin',beat:[320,960],y:620,sp:45},{id:471,look:'goblin',x:1110,y:455,st:'sleep',wake:150,face:-1,bed:1,pose:13},{id:472,look:'goblin',x:1165,y:505,st:'sleep',wake:150,face:1,bed:1,pose:4},{id:473,look:'goblin',x:712,y:438,st:'sleep',wake:110,face:-1,bed:1,pose:13}]},   /* 473 asleep on the bottom bunk of the bed against the back wall */
  48:{key:'forge',entry:[300,700],hides:[],dragon:[[620,500],[820,468],[1060,478],[1180,525],[900,505]],
    gobos:[{id:480,look:'goblin',posts:[[545,602,-1,4.5],[960,714,1,4.5]],sp:45}]},
  49:{key:'armory',entry:[1080,735],hides:[],trapped:1,
    gobos:[{id:490,look:'goblin',beat:[575,705],y:546,sp:30},{id:491,look:'goblin',beat:[665,792],y:552,sp:34}]},   /* pacing under the hanging net */
  50:{key:'treasure',entry:[640,740],hides:[],
    gobos:[{id:500,look:'grock',beat:[450,800],y:640,sp:40},{id:501,look:'garcher',x:880,y:600,post:1,turn:4,face:-1}]},
  51:{key:'dungeon',entry:[330,735],hides:[],caged:1,
    gobos:[{id:510,look:'grock',beat:[620,1040],y:592,sp:45}]},
  52:{key:'horn',entry:[1000,735],hides:[],
    gobos:[{id:520,look:'garcher',beat:[340,700],y:612,sp:38},{id:521,look:'goblin',x:1040,y:600,post:1,turn:3,face:-1}]}};
function gfUseUp(id){const i=BAG.indexOf(id);if(i>=0)BAG.splice(i,1);}
const GF_CELL={x0:383,x1:550,y0:430,y1:504},GF_CAGED={x:420,y:478};   /* the open cell in the dungeon; where the jailer stands once it is shut on him */   /* the open cell in the dungeon */
const GOBO_MAP={garcher:['goblinarcher_map',240,206,'side','run',4,6],grock:['goblinrock_map',250,222,'side','run',4,6],goblin:['goblin',250,225,'walk','run',4,4]};
const gfFree=()=>!DLG.active&&!MENU.open&&!FADE.dir&&!BATTLE.on&&!BATTLE.pending&&!WEVENT.on&&!CHOICE.on;
const gfBridgeY=x=>250+28*Math.sin(Math.PI*clamp((x-520)/420,0,1));
function gfHidden(){const R=GFR[DUN.room];if(!R)return false;return R.hides.some(([x,y,rx,ry])=>((lum.x-x)/rx)**2+((lum.y-y)/ry)**2<1);}
function gfHurtAll(n){for(const id of PARTY_ORDER){const H_=HEROES[id];H_.hp=Math.max(1,H_.hp-n);}}

/* ---- setting a room up ---- */
function gfRoomStart(){const r=DUN.room,R=GFR[r];GF.room=r;GF.ln=null;GF.rush=null;GF.t=0;GF.cut=0;GF.falls=[];GF.rocks=[];GF.fly=[];GF.peb=[];GF.rings=[];GF.coins=[];GF.swat=0;GF.stun=0;GF.hurtT=0;GF.qT=rnd(5,9);GF.fightT=-9;
  const solved=C3['gf_'+R.key];
  GF.gobos=R.gobos.map(d=>{const g=Object.assign({ph:Math.random(),a:1,mv:0,wait:0,alert:0,q:0,face:d.face||1,st:d.st||'patrol',pi:0},d);
    if(d.beat){g.x=d.x??d.beat[0];g.y=d.y;}if(d.posts){[g.x,g.y,g.face]=d.posts[0];g.wait=d.posts[0][3];}if(d.bridge){g.x=d.beat[0];g.y=gfBridgeY(g.x);g.lx=g.x;g.ly=565;}
    g.hx=g.x;g.hy=g.y;return g;});
  if(solved){if(R.asleep)for(const g of GF.gobos){g.st='sleep';g.deep=1;g.mv=0;}
    else if(R.trapped)for(const g of GF.gobos){g.st='trapped';g.mv=0;}
    else if(R.caged)for(const g of GF.gobos){g.st='caged';g.x=GF_CAGED.x;g.y=GF_CAGED.y;g.face=1;g.mv=0;}
    else GF.gobos=[];}
  if(r===44&&!C3.gf_nib)GF.nib={x:575,y:497,a:1,out:0};else GF.nib=null;
  if(r===44&&!solved&&!C3.gf_messIn){GF.cut=2;GF.ct=0;WEVENT.on=true;GF.gobos.forEach((g,i)=>{[g.x,g.y]=GF_MESS_STAIR[i];g.st='cut';g.face=1;});}   /* the first time in: the two guards come down the back steps to their posts (GF_UPD[44], cut 2) */
  if(r===48&&!C3.gf_rd&&!C3.gf_rdBeat)GF.dr={x:820,y:470,face:-1,ph:0,mv:1,stomp:0,s:.72,a:1,wp:2,wait:0,next:4};else GF.dr=null;
  if(r===52)GF.lad=C3.gf_ladder?1:0;
  GF.c1=GF.c2=0;for(let i=1;i<=6;i++)GF['s'+i]=0;GF.net=0;GF.roast=null;GF.smA=0;
  if(r===52)gfThroneStart();
  const first='gfin'+r;if(!C3[first]){C3[first]=1;const lines=GF_FIRST()[r];if(lines)setTimeout(()=>{if(DUN.room===r&&!DLG.active)talk(lines);},650);}}
const GF_FIRST=()=>({
  44:[['Amroth',"Gobos look wherever they hear a noise. A thrown pebble could distract them or make them look the other way."],['Lum',STICKUI.touch?"(I can throw pebbles with the pebble button.)":"(I can throw pebbles with Q.)"]],
  45:[['Lum',"Something in that pot smells… awful."]],
  46:[['Amroth',"(An archer up on the bridge above... let's keep out of its gaze.)"]],
  47:[['Lum',"Quiet now so we don't wake the sleeping gobos..."]],
  48:[['Alma',"The rock dragon!"],['Amroth',"Stay well away from it."]],
  49:[['Lum',"Hmm, they are pacing right under that net…"]],
  51:[['Lum',"One of those cells is still open..."]],
  52:[['Lum',"This must be their chief's hall. There's a platform… and daylight above it!"]]});

/* ---- the gobos: patrols, posts, looking at noises, leaving, sleeping ---- */
function gfWalkTo(g,tx,ty,sp,dt){const dx=tx-g.x,dy=ty-g.y,L=Math.hypot(dx,dy);if(L<4){g.mv=0;return true;}g.mv=1;if(Math.abs(dx)>2)g.face=dx<0?-1:1;const s=Math.min(L,(sp>0?sp:70)*dt);g.x+=dx/L*s;g.y+=dy/L*s;return false;}   /* a gobo with no walking speed of its own (posts) walks at 70 */
function gfSees(g){if(g.calm>0)return false;const k=goboK(g.x,g.y),hid=gfHidden(),d=Math.hypot(lum.x-g.x,lum.y-g.y);
  if(g.st==='sleep')return !hid&&!g.deep&&d<(g.wake||90)*k;
  if(g.st!=='patrol'&&g.st!=='inv'&&g.st!=='back')return false;
  if(g.bridge)return !hid&&((lum.x-g.lx)/95)**2+((lum.y-g.ly)/34)**2<1;
  if(d<30*k)return true;if(hid)return false;return goboSees(g);}
function gfNoise(x,y){if(DUN.room===51){const g=GF.gobos.find(g=>g.id===510&&g.st!=='caged');if(g&&x>GF_CELL.x0&&x<GF_CELL.x1&&y>GF_CELL.y0&&y<GF_CELL.y1){g.st='inv';g.tx=465;g.ty=470;g.lookT=4.5;g.q=1.2;return;}}
  for(const g of GF.gobos){if(g.st!=='patrol'&&g.st!=='back'&&g.st!=='inv')continue;const k=goboK(g.x,g.y);if(Math.hypot(x-g.x,y-g.y)>520*k&&!g.bridge)continue;
    g.st='inv';g.q=1.2;g.lookT=2.6;g.tx=x;g.ty=y;if(!g.bridge&&!g.hold){let tx=x,ty=y;for(let i=0;i<10&&!dunFree(tx,ty);i++){tx+=(g.x-tx)*.2;ty+=(g.y-ty)*.2;}g.tx=tx;g.ty=ty;}}}
function gfGoboStep(g,dt){g.ph+=dt;if(g.calm>0){g.calm-=dt;g.a=Math.min(1,g.a+dt*1.2);}g.alert=Math.max(0,g.alert-dt);g.q=Math.max(0,g.q-dt);if(g.st==='cut')return;
  if(g.st==='daze'){g.mv=0;g.daze-=dt;if(g.daze<=0)gfDazeEnd(g);return;}   /* beaten in battle: sitting dazed, sees no one */
  if(g.st==='leave'){g.run=1;if(gfWalkTo(g,g.ex,g.ey,150,dt)){g.a=Math.max(0,g.a-dt*3);if(g.a<=0)g.st='gone';}return;}
  if(g.st==='sleep'||g.st==='trapped'||g.st==='caged'||g.st==='gone'){g.mv=0;return;}
  g.run=0;
  if(g.hold&&g.st==='inv'){g.mv=0;g.face=g.tx<g.x?-1:1;g.lookT-=dt;if(g.lookT<=0)g.st='patrol';return;}   /* the mess hall's stair guards never leave the foot of the stairs: a pebble only turns them to look */
  if(g.bridge){   /* the archer on the bridge: walks the deck, its gaze a pool of light on the floor below */
    if(g.st==='inv'){g.mv=0;g.lx+=(g.tx-g.lx)*Math.min(1,dt*3);g.ly+=(g.ty-g.ly)*Math.min(1,dt*3);g.face=g.tx<g.x?-1:1;g.lookT-=dt;if(g.lookT<=0)g.st='patrol';return;}
    if(g.wait>0){g.wait-=dt;g.mv=0;}else{g.mv=1;g.x+=g.face*g.sp*dt;if(g.x<g.beat[0]){g.x=g.beat[0];g.face=1;g.wait=rnd(1,2);}if(g.x>g.beat[1]){g.x=g.beat[1];g.face=-1;g.wait=rnd(1,2);}}
    g.y=gfBridgeY(g.x);const lx=g.x+g.face*40;g.lx+=(lx-g.lx)*Math.min(1,dt*2.5);g.ly+=(565-g.ly)*Math.min(1,dt*2.5);return;}
  if(g.st==='inv'){if(gfWalkTo(g,g.tx,g.ty,g.sp*1.4,dt)){g.lookT-=dt;if(Math.floor(g.lookT/.8)%2)g.face=-g.face,g.lookT-=.0001;if(g.lookT<=0)g.st='back';}return;}
  if(g.st==='back'){if(gfWalkTo(g,g.hx,g.hy,g.sp,dt)){g.st=g.homeSt||'patrol';g.homeSt=0;if(g.st==='sleep'){const d=GFR[DUN.room].gobos.find(d=>d.id===g.id);if(d)g.face=d.face||g.face;}if(g.post)g.face=g.face0||g.face;}return;}
  if(g.beat){if(g.wait>0){g.wait-=dt;g.mv=0;}else{g.mv=1;g.x+=g.face*g.sp*dt;if(g.x<g.beat[0]){g.x=g.beat[0];g.face=1;g.wait=rnd(1,2);}if(g.x>g.beat[1]){g.x=g.beat[1];g.face=-1;g.wait=rnd(1,2);}}g.hx=g.x;g.hy=g.y;return;}
  if(g.posts){const P=g.posts[g.pi];if(g.wait>0){g.wait-=dt;g.mv=0;g.face=P[2];if(g.wait<=0)g.pi=(g.pi+1)%g.posts.length;}else{if(gfWalkTo(g,P[0],P[1],g.sp,dt)){g.wait=P[3];g.face=P[2];}}g.hx=g.x;g.hy=g.y;return;}
  if(g.post){g.face0=g.face0||g.face;g.wait-=dt;if(g.wait<=0){g.wait=g.turn;g.face=-g.face;}}}
function gfFight(g){g.alert=.6;g.fought=1;C3.gfSpotted=(C3.gfSpotted||0)+1;   /* counted on Chapter 3's results card */GF.fightT=GF.t;lum.vx=lum.vy=0;try{sfxEncounter&&sfxEncounter();}catch(e){}
  if(g.st==='sleep'){g.st='patrol';g.hx=g.x;g.hy=g.y;}
  const gg={kind:g.look,kinds:[g.look,'goblin'],scene:'dun',x:g.x,y:g.y,s:1,pack:2,calm:0,gobo:g};setTimeout(()=>startEncounter(gg,'normal'),450);}
function gfReturn(g){const d=GFR[DUN.room].gobos.find(d=>d.id===g.id);C3['gfb'+g.id]=1;g.gone=0;g.fought=0;g.alert=0;g.q=0;g.mv=0;g.run=0;g.wait=0;g.pi=0;g.face0=0;
  g.st='daze';g.daze=GF_DAZE;g.calm=GF_DAZE+1.2;g.a=1;g.homeSt=d.st==='sleep'?'sleep':'patrol';   /* it sits where it was beaten, knocked silly, then goes back */
  if(d.beat){g.hx=d.x??d.beat[0];g.hy=d.y;}else if(d.posts){[g.hx,g.hy]=d.posts[0];}else{g.hx=d.x;g.hy=d.y;}if(d.bridge){g.hx=g.x;g.hy=g.y;}}
const GF_DAZE=5;
function gfDazeEnd(g){const d=GFR[DUN.room].gobos.find(d=>d.id===g.id)||{};g.daze=0;g.calm=1.2;
  if(d.bridge){g.st='patrol';return;}if(d.posts){g.wait=d.posts[0][3];g.face=d.posts[0][2];}g.st='back';}   /* gets up and walks back to its post (or its bunk) */
function gfLeave(gs,ex,ey){for(const g of gs){if(g.st==='gone')continue;g.st='leave';g.ex=ex;g.ey=ey;g.wait=0;}}

/* ---- the dragon's rampage: rocks shaken loose everywhere, the dragon itself in the forge ---- */
function gfHit(){if(GF.hurtT>0)return;GF.hurtT=1.2;GF.stun=.5;shake=8;gfHurtAll(1);try{sfxCrumble();}catch(e){}}
function gfQuake(dt){GF.qT-=dt;if(GF.qT<=0&&!GF.cut){GF.qT=rnd(7,11);shake=Math.max(shake,7);try{sfxRumble(.35,.45);}catch(e){}
    const n=Math.random()<.5?1:2;for(let i=0;i<n;i++){let x=lum.x+rnd(-150,150),y=lum.y+rnd(-50,50);if(!dunFree(x,y)){x=lum.x+rnd(-60,60);y=lum.y+rnd(-20,20);}GF.falls.push({x,y,t:0,max:1.2});}}
  for(const f of GF.falls){f.t+=dt;if(!f.hit&&f.t>=f.max*.82){f.hit=1;shake=Math.max(shake,5);if(Math.hypot(lum.x-f.x,(lum.y-f.y)*1.6)<34)gfHit();}}
  GF.falls=GF.falls.filter(f=>f.t<f.max+1.4);
  for(const r of GF.rocks){r.x+=r.vx*dt;r.rot+=r.vx*dt/26;if(Math.abs(lum.x-r.x)<30&&Math.abs(lum.y-r.y)<22){gfHit();r.vx*=.4;lum.y+=r.y<lum.y?14:-14;}}
  GF.rocks=GF.rocks.filter(r=>r.x>200&&r.x<1320);}
function gfDragon(dt){const d=GF.dr,P=GFR[DUN.room].dragon;if(!d||!P)return;d.ph+=dt;d.stomp=Math.max(0,d.stomp-dt);
  if(d.wait>0){d.wait-=dt;d.mv=0;}else{const [tx,ty]=P[d.wp],dx=tx-d.x,dy=ty-d.y,L=Math.hypot(dx,dy);d.mv=1;if(Math.abs(dx)>4)d.face=dx<0?-1:1;if(L>6){d.x+=dx/L*70*RD_SLOW*dt;d.y+=dy/L*70*RD_SLOW*dt;}else{d.wp=(d.wp+1)%P.length;d.wait=rnd(.8,1.6);}}
  d.next-=dt;if(d.next<=0){d.next=rnd(3.5,5);d.stomp=.5;shake=10;try{sfxRumble(.4,.5);}catch(e){}
    if(Math.random()<.55){const y=rnd(560,700),dir=d.x<lum.x?1:-1;GF.rocks.push({x:d.x+dir*70,y,vx:dir*rnd(190,240),rot:0,s:46});}}
  const k=goboK(d.x,d.y)*d.s;if(Math.abs(lum.x-d.x)<150*k&&Math.abs(lum.y-d.y)<40*k){GF.swat=1;shake=16;try{sfxRumble(.5,.7);}catch(e){}gfHurtAll(3);
    const [ex,ey]=GFR[DUN.room].entry;goScene(()=>{enterDun(DUN.room,ex,ey,1);setTimeout(()=>talk([['Lum',"(Ow…! It swatted us right across the room.)"]]),700);});}}

/* ---- pebbles ---- */
function gfPebOn(){return CH>=3&&SCENE==='dun'&&GF_ROOMS.includes(DUN.room)&&GF.room===DUN.room;}
function gfThrow(){if(!gfPebOn()||!gfFree()||GF.cut||(GF.pcd||0)>0)return;GF.pcd=.9;const k=dunH(lum.y,lum.x)/151;let ax=lum.aimx||0,ay=lum.aimy||0;if(!ax&&!ay)ax=lum.face||1;const L=Math.hypot(ax,ay)||1;ax/=L;ay/=L;
  let d=240*k,tx,ty;for(;d>20;d-=20){tx=lum.x+ax*d;ty=lum.y+ay*d*.7;if(dunFree(tx,ty))break;}if(d<=20){tx=lum.x+ax*20;ty=lum.y;}
  GF.peb.push({x0:lum.x,y0:lum.y-50*k,x1:tx,y1:ty,t:0});lum.state='interact';lum.at=0;}
function gfPebStep(dt){GF.pcd=Math.max(0,(GF.pcd||0)-dt);for(const p of GF.peb){p.t+=dt/.45;if(p.t>=1&&!p.done){p.done=1;try{sfxPebble();}catch(e){}GF.rings.push({x:p.x1,y:p.y1,t:0});gfNoise(p.x1,p.y1);}}
  GF.peb=GF.peb.filter(p=>!p.done);for(const r of GF.rings)r.t+=dt;GF.rings=GF.rings.filter(r=>r.t<.9);}
function gfBtn(){const r=clamp(W*.07,24,32);return {x:W-r-14,y:H-r*.8-18,r};}   /* bottom-right corner */
function gfBtnHit(x,y){if(!gfPebOn()||MENU.open||DLG.active)return false;const b=gfBtn();return Math.hypot(x-b.x,(y-b.y)*1.2)<b.r+10;}
function drawGFBtn(){if(!gfPebOn()||MENU.open)return;const b=gfBtn(),im=mtImg('crockegg'),cd=(GF.pcd||0)/.9,press=cd>.7?(cd-.7)/.3:0;ctx.save();ctx.globalAlpha=DLG.active?.35:cd>0?.55+.45*(1-cd):1;
  ctx.translate(b.x,b.y+press*3);ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(0,b.r*.62,b.r*1.05,b.r*.28,0,0,TAU);ctx.fill();   /* a pebble resting on the ground, from the designer's rock art */
  if(im&&im.width){const h=b.r*2.2,w=h*im.width/im.height;ctx.save();ctx.translate(0,b.r*.05);ctx.rotate(-1.45);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();}   /* the rock lying on its side */
  else{ctx.fillStyle='#9a958a';ctx.beginPath();ctx.ellipse(0,0,b.r,b.r*.72,0,0,TAU);ctx.fill();}
  if(!STICKUI.touch){ctx.globalAlpha=.9;ctx.fillStyle='rgba(20,16,26,.7)';ctx.beginPath();ctx.arc(-b.r*.95,-b.r*.55,10,0,TAU);ctx.fill();ctx.fillStyle='#f2ead8';ctx.font='700 12px Georgia,serif';ctx.textAlign='center';ctx.fillText('Q',-b.r*.95,-b.r*.55+4);}
  ctx.restore();}

/* ---- the update for rooms 44–52 ---- */
function gfRoomUpdate(dt){if(DUN.room===51&&C3.gf_dungeon)for(const F of [lum,AMR,ALMF,C3.boy])if(F&&F.x>GF_CELL.x0-14&&F.x<GF_CELL.x1+14&&F.y<GF_CELL.y1+8)F.y=GF_CELL.y1+16;   /* anyone left in the doorway steps out as the door shuts */if(DUN.room===51&&C3.gf_dungeon)for(const F of [lum,AMR,ALMF,C3.boy])if(F&&F.x<310){const e=672-(F.x-178)*.56;if(F.y<e)F.y=e;}   /* and off the big cell's closed door */if(GF.room!==DUN.room)gfRoomStart();const r=DUN.room,free=gfFree();GF.t+=dt;gfPebStep(dt);gfCrackleStep(dt);
  lum.alpha=gfHidden()?.55:1;
  if(GF.gobos.some(g=>g.fought&&!g.gone)&&GF.t-GF.fightT>1.5&&!BATTLE.on&&!BATTLE.pending&&!FADE.dir){for(const g of GF.gobos)g.fought=0;if(free){const [ex,ey]=GFR[r].entry;lum.x=ex;lum.y=ey;lum.vx=lum.vy=0;gfRoomStart();return;}}
  for(const g of GF.gobos)if(g.gone)gfReturn(g);   /* a gobo beaten in battle picks itself up and goes back to its post: only the room's puzzle gets rid of them */
  for(const f of GF.fly){f.vz-=620*dt;f.z+=f.vz*dt;f.x+=f.vx*dt;f.y+=(f.vy||0)*dt;f.rot+=dt*9;if(f.z<=0&&f.vz<0){f.z=0;f.done=1;}}
  for(const c of GF.coins){c.t+=dt;}GF.coins=GF.coins.filter(c=>c.t<c.max);
  (GF_UPD[r]||(()=>{}))(dt,free);
  if(!free||GF.swat||GF.gobos.some(g=>g.fought))return;
  gfQuake(dt);gfDragon(dt);if(GF.swat)return;
  GF.stun=Math.max(0,GF.stun-dt);GF.hurtT=Math.max(0,GF.hurtT-dt);if(GF.stun>0){lum.vx*=.5;lum.vy*=.5;}
  for(const g of GF.gobos){gfGoboStep(g,dt);if(!GF.cut&&!g.fought&&lum.bumpT<=0&&gfSees(g)){gfFight(g);break;}}}
/* The armory's statue: a gobo warlord on his throne. With the Jeweled Dagger, Lum may set it in his stone hand; the room shakes,
   dust swirls round the statue and the Gobo Warlord wakes and fights (placeholder lines and stats). A lost fight leaves him awake,
   so the statue starts the fight again without the dagger. */
const GF_WL={x:842,y:470};
function gfHasDagger(){if(BAG.includes('gfdagger'))return true;for(const w in PARTY)for(const s in PARTY[w])if(PARTY[w][s]==='gfdagger')return true;return false;}
function gfTakeDagger(){gfUseUp('gfdagger');for(const w in PARTY)for(const s in PARTY[w])if(PARTY[w][s]==='gfdagger'){PARTY[w][s]=null;syncMaxHp(w);}}
function gfWarlordInspect(){if(C3.gf_wlAwake){talk([['Lum',"...here we go again!"]],false,gfWarlordFight);return;}
  const L=[['Lum',"(A stone gobo warlord on his throne… his hand is curled round nothing, as if something should rest there.)"]];
  if(!gfHasDagger()){talk(L);return;}
  talk(L,false,()=>askChoice('Place the Jeweled Dagger?',[['Yes',gfWarlordStart],['No',()=>{}]]));}
function gfWarlordStart(){gfTakeDagger();GF.wl={t:0,dust:[],talked:0};WEVENT.on=true;lum.vx=lum.vy=0;try{sfxCrumble(.7);}catch(e){}}
function gfWarlordStep(dt){const w=GF.wl;if(!w)return;w.t+=dt;
  if(w.t<3)shake=Math.max(shake,3+3*Math.min(1,w.t/1.5));
  if(w.t<3.2&&Math.random()<dt*45){const a=rnd(0,TAU),r=rnd(60,150);w.dust.push({a,r,y0:GF_WL.y+rnd(-170,50),t:0,max:rnd(1.4,2.4),s:rnd(30,64),sp:rnd(1.4,2.6)*(Math.random()<.5?-1:1)});}   /* dust swirling round the statue */
  for(const d of w.dust){d.t+=dt;d.a+=d.sp*dt;d.r+=dt*12;d.y0-=dt*14;}w.dust=w.dust.filter(d=>d.t<d.max);
  if(w.t>1.2&&w.t<1.3+dt)try{sfxCrumble(.9);}catch(e){}
  if(w.t>3.4&&!w.talked){w.talked=1;talk([['Gobo Warlord',"WHO DARES DISTURB THE WARLORD'S REST?!"]],false,gfWarlordFight);}}
function gfWarlordFight(){if(GF.wl)GF.wl.fight=1;WEVENT.on=false;C3.gf_wlAwake=1;
  startEncounter({kind:'gwarlord',scene:'dun',x:GF_WL.x,y:GF_WL.y+60,face:-1,s:1.6,pack:1,calm:0,boss:1,noFlee:1,
    onWin:()=>{C3.gf_warlord=1;C3.gf_wlAwake=0;GF.wl=null;WEVENT.on=false;setTimeout(()=>giveItem('flamelick'),600);},   /* the dagger he was holding comes back as Flame Lick */
    onLose:()=>{GF.wl=null;ch2Respawn();}},'normal');}
function drawWarlordDust(){const w=GF.wl;if(!w)return;ctx.save();for(const d of w.dust){const u=d.t/d.max,x=GF_WL.x+Math.cos(d.a)*d.r,y=d.y0+Math.sin(d.a)*d.r*.3,r=d.s*(.6+u*.8);
    ctx.globalAlpha=Math.sin(u*Math.PI)*.8;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(170,148,112,.9)');g.addColorStop(1,'rgba(150,128,96,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}ctx.restore();}
const GF_MESS_STAIR=[[742,352,736,452],[760,372,764,452]];   /* the mess hall guards' way down the back steps: where they start up the stairs, then the foot of the steps, then their posts */
const GF_UPD={
  44:(dt,free)=>{gfCrateStep(dt);const n=GF.nib;if(n&&n.out){n.wp=n.wp||0;const P=GF_NIB_RUN[Math.min(n.wp,GF_NIB_RUN.length-1)];if(gfWalkTo(n,P[0],P[1],150,dt)&&n.wp<GF_NIB_RUN.length-1)n.wp++;   /* out of his cell, across and up the back steps to the bridges hall */
    if(n.wp>=GF_NIB_RUN.length-1)n.a=Math.max(0,n.a-dt*1.4);if(n.a<=0)GF.nib=null;}
    if(GF.cut===2){GF.ct+=dt;let all=true;GF.gobos.forEach((g,i)=>{const P=GF_MESS_STAIR[i],[hx,hy]=[g.hx,g.hy];if(g.ct2===undefined)g.ct2=0;
        if(GF.ct<.6+i*.5){g.mv=0;all=false;return;}if(!g.leg&&gfWalkTo(g,P[2],P[3],60,dt))g.leg=1;if(g.leg&&!gfWalkTo(g,hx,hy,60,dt))all=false;else if(!g.leg)all=false;});
      if(all&&!GF.c1){GF.c1=1;GF.gobos.forEach((g,i)=>{g.face=GFR[44].gobos[i].face||1;g.mv=0;});talk([['Gobo',"We must stand guard against the intruder."]],false,()=>{C3.gf_messIn=1;GF.cut=0;GF.c1=0;WEVENT.on=false;for(const g of GF.gobos){g.st='patrol';g.leg=0;}});}}
    if(GF.cut===1){GF.ct+=dt;if(GF.ct>1.4&&!GF.c1){GF.c1=1;talk([['Gobo',"Oi! Who put the lights out?!"],['Gobo',"It's the dragon! It's coming! RUN!"]],false,()=>{gfLeave(GF.gobos,748,456);GF.cut=0;});}}},
  45:(dt)=>{gfCrateStep(dt);if(GF.cut===1){GF.ct+=dt;const cook=GF.gobos.find(g=>g.id===450),sc=GF.gobos.find(g=>g.id===451);
      if(cook)gfWalkTo(cook,575,650,70,dt);if(sc)gfWalkTo(sc,950,655,70,dt);
      if(GF.ct>3.2&&!GF.c1){GF.c1=1;talk([['Gobo',"Stew's ready! Mmm… *slurp*"],['Gobo',"Gimme some! *slurp* …tastes funny…"],['Gobo',"*yawn* …just a little… nap…"]],false,()=>{for(const g of GF.gobos){g.st='sleep';g.deep=1;g.mv=0;}GF.cut=0;C3.gf_kitchen=1;});}}},
  46:(dt)=>{if(GF.cut===1)gfBridgeStep(dt);},
  47:(dt)=>{if(GF.cut===1)gfSmashStep(dt);},
  48:(dt)=>{if(GF.cut===1){GF.ct+=dt;const g=GF.gobos.find(g=>g.id===480);if(g){g.posts=null;g.post=0;g.beat=null;gfWalkTo(g,520,600,70,dt);}
      if(GF.ct>2&&!GF.c1){GF.c1=1;talk([['Gobo',"…Me hammer? Where's me hammer?!"],['Gobo',"Somebody's nicked me hammer! When I find 'em…!"]],false,()=>{gfLeave(GF.gobos,950,440);GF.cut=0;C3.gf_forge=1;});}}},
  49:(dt)=>{gfWarlordStep(dt);if(GF.net>0&&GF.net<1)GF.net=Math.min(1,GF.net+dt*1.6);if(GF.cut===1){GF.ct+=dt;if(GF.ct>.7&&!GF.c1){GF.c1=1;shake=6;try{sfxCrumble(.6);}catch(e){}for(const g of GF.gobos)if(g.x>540&&g.x<820&&g.y<575){g.st='trapped';g.mv=0;}
        talk([['Gobo',"Mmmph! Get it off!"],['Gobo',"I'm all tangled!"]],false,()=>{GF.cut=0;if(!GF.gobos.some(g=>g.st!=='trapped'))C3.gf_armory=1;});}}},
  50:(dt)=>{if(GF.cut===1)gfGoldStep(dt);},
  51:()=>{},
  52:(dt)=>gfThroneUpdate(dt)};

/* ---- the barracks: the roast, and the dragon smashing through the wall ---- */
const GF_SMASH_LINE=[[640,760],[600,760],[660,760],[700,760]];   /* Lum steps to the very front of the barracks and looks up toward the back wall; Amroth, Alma and Sariel go on past her, down off the bottom of the screen (GF_SMASH_OFF), and come back up behind her when she walks on */
const GF_SMASH_OFF=[[570,880],[640,900],[710,880]];
const GF_SMASH_BODIES=[[350,646],[612,628],[985,612],[468,700],[1075,626],[760,668]];   /* where the gobos the dragon kills come to rest */
function gfSmashStart(){GF.ln=null;GF.s1=GF.s2=GF.s3=GF.s4=GF.s5=GF.s6=0;GF.tg=null;GF.out=0;GF.kill=0;GF.cut=1;GF.ct=0;GF.smA=0;WEVENT.on=true;lum.vx=lum.vy=0;GF.roast={x:830,y:578};}
function gfSmashStep(dt){if(DLG.active)return;GF.ct+=dt;const t=GF.ct;   /* the clock stops while anyone is talking */
  if(t>.6&&!GF.s1){GF.s1=1;talk([['Lum',"(There… now let's get back. Quickly!)"]]);return;}
  if(GF.s1&&!GF.ln){GF.ln=GF_SMASH_LINE.map(([x,y],i)=>{const F=[lum,AMR,ALMF,C3.boy][i];if(!F)return null;if(Math.hypot(F.x-lum.x,F.y-lum.y)>700){F.x=lum.x-30*i;F.y=lum.y+8;}const r=dunRoute(F.x,F.y,x,y);if(i>0)r.push(GF_SMASH_OFF[i-1]);return{F,r,i:0};}).filter(Boolean);}
  if(GF.ln)for(const o of GF.ln){const F=o.F;while(o.i<o.r.length-1&&Math.hypot(o.r[o.i][0]-F.x,o.r[o.i][1]-F.y)<8)o.i++;const [tx,ty]=o.r[o.i],dx=tx-F.x,dy=ty-F.y,L=Math.hypot(dx,dy);
    if(L>3){const m=Math.min(L,170*dt);F.x+=dx/L*m;F.y+=dy/L*m;if(Math.abs(dx)>1)F.face=dx<0?-1:1;if(F===lum)lum.state='walk';else{F.moving=1;F.dir=Math.abs(dx)>Math.abs(dy)?'side':dy<0?'up':'down';F.ph=(F.ph||0)+dt*60;}}
    else{F.face=1;if(F===lum)lum.state='idleUp';else{F.moving=0;F.dir='up';}}}   /* the party back off to the front of the barracks and take cover there, watching the back wall */
  for(const g of GF.gobos)if(g.st==='leave')gfGoboStep(g,dt);
  if(t>1.8&&!GF.s2){GF.s2=1;shake=10;try{sfxRumble(.5,.6);}catch(e){}}
  if(t>2.8&&!GF.s3){GF.s3=1;shake=12;try{sfxRumble(.6,.7);sfxDragonRoar(1);}catch(e){}}
  if(t>3.8&&!GF.s4){GF.s4=1;shake=24;try{sfxRumble(.9,1);sfxCrumble(1);}catch(e){}C3.gf_smash=1;GF.smA=1;
    for(let i=0;i<14;i++)GF.fly.push({x:760+rnd(-110,110),y:452,z:rnd(40,160),vx:rnd(-260,260),vy:rnd(40,200),vz:rnd(120,320),rot:0,rock:1,s:rnd(16,30)});
    GF.dr={x:760,y:452,face:1,ph:0,mv:0,stomp:.5,s:.78,a:0};for(const g of GF.gobos){g.st='cut';g.deep=0;g.mv=0;g.face=g.x<760?1:-1;}}
  const d=GF.dr;if(d){d.ph+=dt;d.stomp=Math.max(0,d.stomp-dt);if(GF.s4&&!GF.s6)d.a=Math.min(1,d.a+dt*3);}
  GF.smA=Math.max(0,GF.smA-dt*1.2);
  if(t>4.6&&!GF.s5){GF.s5=1;talk([['Gobo',"DRAGON!!"],['Gobo',"WE'RE DOOMED!"]],false,()=>{GF.kill=1;GF.kt=0;GF.kn=0;});}
  if(GF.kill===1&&d){GF.kt+=dt;   /* it rampages round the barracks: it stomps over to each gobo in turn (the nearest next), rocks shaking loose from the ceiling as it goes, and swats it across the room to lie where it lands */
    if(!GF.tg&&GF.gobos.length&&GF.kt>.45){GF.gobos.sort((a,b)=>Math.hypot(a.x-d.x,a.y-d.y)-Math.hypot(b.x-d.x,b.y-d.y));GF.tg=GF.gobos[0];GF.stp=0;}
    const g=GF.tg;
    if(g){const side=g.x<d.x?1:-1,ax=g.x+side*120,ay=clamp(g.y+12,440,700),at=gfWalkTo(d,ax,ay,165,dt);GF.stp+=dt;
      if(GF.stp>.5&&!at){GF.stp=0;shake=Math.max(shake,7);try{sfxDragonStep&&sfxDragonStep(.9);}catch(e){}
        for(let i=0,n=Math.random()<.6?2:1;i<n;i++)GF.fly.push({x:d.x+rnd(-260,260),y:d.y+rnd(-20,140),z:rnd(220,320),vx:rnd(-30,30),vy:0,vz:0,rot:0,rock:1,s:rnd(12,22)});}
      if(at){const [tx,ty]=GF_SMASH_BODIES[GF.kn++%GF_SMASH_BODIES.length],vz=rnd(300,380),ft=2*vz/620;GF.gobos.splice(GF.gobos.indexOf(g),1);GF.tg=null;GF.kt=0;
        d.stomp=.6;d.mv=0;d.face=g.x<d.x?-1:1;shake=Math.max(shake,16);try{sfxDragonStomp&&sfxDragonStomp(1);sfxCrumble(.6);}catch(e){}
        GF.fly.push({g,x:g.x,y:g.y,z:Math.max(0,60*(g.bed?1:0)),vz,vx:(tx-g.x)/ft,vy:(ty-g.y)/ft,rot:0,kill:1});}}
    if(!GF.gobos.length&&!GF.tg&&GF.fly.every(f=>!f.kill||f.done)){GF.kill=2;d.mv=0;d.stomp=.6;shake=Math.max(shake,14);try{sfxDragonRoar(1);}catch(e){}}}
  for(const f of GF.fly)if(f.kill&&f.done&&!f.laid){f.laid=1;(C3.gfBodies47=C3.gfBodies47||[]).push([Math.round(f.x),Math.round(f.y),f.g.look,f.g.face]);}
  if(GF.fly.some(f=>f.kill&&f.laid))GF.fly=GF.fly.filter(f=>!(f.kill&&f.laid));
  if(GF.s5&&GF.kill===2&&!DLG.active&&t>5&&!GF.s6){if(d){d.mv=1;gfWalkTo(d,820,528,140,dt);if(Math.hypot(d.x-820,d.y-528)<8){GF.s6=1;GF.et=t;GF.roast=null;d.stomp=.6;try{sfxCrumble(.5);}catch(e){}}}}
  if(GF.s6&&t-GF.et>1.4&&d){d.mv=1;if(gfWalkTo(d,760,446,120,dt)||GF.out){GF.out=1;d.a=Math.max(0,d.a-dt*.9);d.y-=dt*12;}}   /* full, it lumbers back to the smashed wall and fades into the dark of the hole */
  if(GF.s6&&d&&d.a<=0&&GF.cut===1){GF.cut=0;GF.dr=null;WEVENT.on=false;GF.fly=[];GF.kill=0;GF.ln=null;AMRCRUMB.length=0;   /* the others stay below, off screen, until Lum walks on and they follow her up */
    talk([['Amroth',"…It ate the roast in one bite!"],['Alma',"And look — it's opened a way for us."]]);}}

/* ---- interactions (rooms 44–52), added by setupDun in 26 ---- */
function gfSetup(r,D,L){const P=(x,y,reach,fn,door)=>DUNINT.push({x,y,get reach(){return GF.cut?-1:(typeof reach==='function'?reach():reach);},door:!!door,onInteract:fn});
  const busyG=()=>GF.gobos.some(g=>g.st==='patrol'||g.st==='inv'||g.st==='back');
  if(r===44){D(640,762,80,()=>dunGo(43,955,522,1));D(130,484,70,()=>dunGo(45,430,735,1));P(748,458,()=>C3.gf_mess?60:-1,()=>dunGo(46,70,490,1),1);
    GFR[44].torches.forEach(([,, sx,sy],i)=>P(sx,sy,()=>C3['gf_t'+i]||C3.gf_mess?-1:70,()=>{C3['gf_t'+i]=1;try{sfxSnuff();}catch(e){}const all=gfTorchesOut();
      if(all&&GF.gobos.some(g=>g.st!=='gone')){C3.gf_mess=1;GF.cut=1;GF.ct=0;GF.c1=0;}else if(all)C3.gf_mess=1;
      else if(!C3.gf_dark1&&GF.gobos.some(g=>g.st!=='gone')){C3.gf_dark1=1;talk([['Gobo',"W-wait… did a torch just go out?"],['Gobo',"I don't like the dark. I really, REALLY don't like the dark…"],['Gobo',"Quit whimpering."]]);}}));   /* the first torch out: one of the guards admits he's afraid of the dark */
    P(572,480,()=>C3.gf_nib?-1:70,gfNibTalk);
    P(1150,592,()=>C3.gf_tunic||GF.rush?-1:60,()=>askChoice('Search Crate?',[['Yes',gfCrateSearch],['No',()=>{}]]));   /* behind the crates: the Gobo Tunic; with the guards still at their posts, searching brings them running (gfCrateSearch) */}
  if(r===45){D(420,762,80,()=>dunGo(44,140,508,1));
    P(760,682,85,()=>{if(C3.gf_kitchen){say("The stew bubbles away.");return;}if(!BAG.includes('gfjar')){talk([['Lum',"(A bubbling green stew.)"],['Lum',"(If only there were some way to make those two drowsy…)"]]);return;}
      askChoice('Toss in the Snoozecaps?',[['Yes',()=>{gfUseUp('gfjar');try{sfxSplash();}catch(e){}talk([['Lum',"(In they go… every last Snoozecap.)"]],false,()=>{GF.cut=1;GF.ct=0;GF.c1=0;for(const g of GF.gobos)g.st='cut';});}],['No',()=>{}]]);});
    DUNINT[DUNINT.length-1].grab=()=>!C3.gf_kitchen&&BAG.includes('gfjar');   /* the hand emote once Lum has Snoozecaps to toss in */
    P(922,472,()=>C3.gf_roast||C3.gf_smash||GF.rush?-1:70,()=>askChoice('Steal the roast?',[['Yes',gfRoastSteal],['No',()=>{}]]));
    DUNINT[DUNINT.length-1].grab=()=>!C3.gf_roast;}   /* the hand emote at the spit */
  if(r===46){D(30,482,70,()=>dunGo(44,748,482,1));P(935,482,()=>C3.gf_bridge?60:-1,()=>dunGo(47,640,735,1),1);P(1272,560,()=>C3.gf_bridge?70:-1,()=>dunGo(51,330,735,1),1);
    P(432,560,()=>C3.gf_bridge||GF.cut?-1:70,()=>askChoice('Untie the rope?',[['Yes',gfBridgeStart],['No',()=>{}]]));DUNINT[DUNINT.length-1].grab=()=>true;}
  if(r===47){D(640,762,80,()=>dunGo(46,935,502,1));
    P(830,600,()=>C3.gf_smash?-1:80,()=>{if(!BAG.includes('gfroast')){talk([['Lum',"(A big metal dish. Something huge is stomping around behind that wall…)"]]);return;}askChoice('Place the Roast Boar on the dish?',[['Yes',()=>{gfUseUp('gfroast');gfSmashStart();}],['No',()=>{}]]);});DUNINT[DUNINT.length-1].grab=()=>!C3.gf_smash&&BAG.includes('gfroast');
    P(760,440,()=>C3.gf_smash?75:-1,()=>dunGo(48,300,700,1),1);
    P(1100,560,()=>C3.gf_smash&&!C3.gf_hood?70:-1,()=>{C3.gf_hood=1;giveItem('gfhood');});   /* a bunk, once the sleepers have fled */}
  if(r===48){D(240,690,70,()=>dunGo(47,760,462,1));P(745,455,()=>C3.gf_forge?55:-1,()=>dunGo(49,1080,735,1),1);P(950,444,()=>C3.gf_forge?60:-1,()=>dunGo(52,1000,735,1),1);P(1210,494,()=>C3.gf_forge?60:-1,()=>dunGo(50,640,740,1),1);
    P(470,642,()=>C3.gf_forge||C3.gf_hammer?-1:70,()=>askChoice('Steal the blacksmith\'s hammer?',[['Yes',()=>{C3.gf_hammer=1;giveItem('gfhammer');if(GF.gobos.length){GF.cut=1;GF.ct=0;GF.c1=0;for(const g of GF.gobos)g.st='cut';}else C3.gf_forge=1;}],['No',()=>{}]]));DUNINT[DUNINT.length-1].grab=()=>!C3.gf_forge&&!C3.gf_hammer;   /* the anvil asks first */
    /* the smith's map table had two look lines; the designer cut them, so it is no longer an inspect spot */   /* only a look: the Vault Key now lies in the treasure room's spilled gold */}
  if(r===49){D(1080,762,80,()=>dunGo(48,745,482,1));
    P(945,632,()=>C3.gf_net?-1:70,()=>{C3.gf_net=1;talk([['Lum',"(This chain holds up the net over those two… let it go!)"]],false,()=>{GF.net=0.001;GF.cut=1;GF.ct=0;GF.c1=0;try{sfxRumble(.2,.3);}catch(e){}});});
    P(842,524,()=>C3.gf_warlord||GF.wl?-1:75,gfWarlordInspect);   /* the gobo warlord's statue on its throne */
    /* the weapon cage's look line was cut by the designer */   /* only a look now: the Gobo Shortsword stands against the rack on the left */
    P(215,594,()=>C3.gf_cage?-1:70,()=>{C3.gf_cage=1;giveItem('gfsword');});DUNINT[DUNINT.length-1].grab=()=>!C3.gf_cage;   /* the Gobo Shortsword, leaning against the weapon rack on the left: hand emote and toast */}
  if(r===50){D(640,762,80,()=>dunGo(48,1210,515,1));
    P(930,555,()=>C3.gf_treasure||GF.cut?-1:70,gfGoldStart);   /* the great heap of gold: one tug and it all comes down */
    P(GF_VKEY.x,GF_VKEY.y+16,()=>C3.gf_treasure&&!C3.gf_keys&&!GF.cut?70:-1,()=>{C3.gf_keys=1;giveItem('gfvaultkey');});DUNINT[DUNINT.length-1].grab=()=>C3.gf_treasure&&!C3.gf_keys;   /* once the gold has fallen and the gobos have fled, the Vault Key glints in the spill by the dagger stuck in the coins: hand emote and toast */
    DUNINT.push({x:232,y:572,get reach(){return C3.gf_vault&&!GF.cut?70:-1;},door:true,onInteract:()=>dunGo(60,895,515,-1)});   /* the open vault leads into the vault room, through the tunnel at its back */
    P(230,566,()=>C3.gf_vault?-1:70,()=>{if(!BAG.includes('gfvaultkey')){say("A barred vault. Gold glitters beyond the bars.");return;}askChoice('Use Vault Key?',[['Yes',()=>{C3.gf_vault=1;say("The vault door swings open.");}],['No',()=>{}]]);});DUNINT[DUNINT.length-1].grab=()=>!C3.gf_vault&&BAG.includes('gfvaultkey');   /* with the key: hand emote and "Use Vault Key?" yes/no */}
  if(r===51){D(300,762,80,()=>dunGo(46,1272,600,-1));
    P(520,524,()=>C3.gf_dungeon?-1:55,()=>{const g=GF.gobos.find(g=>g.id===510);
      if(g&&g.x>GF_CELL.x0-10&&g.x<GF_CELL.x1+6&&g.y<GF_CELL.y1+6){C3.gf_dungeon=1;g.st='caged';g.mv=0;g.x=GF_CAGED.x;g.y=GF_CAGED.y;g.face=1;try{sfxCrumble(.5);}catch(e){}shake=5;
        talk([['Gobo',"Oi! Lemme out! LEMME OUT!"]]);}
      else say("(An open cell door. If I could get someone inside…)");});
    if(C3.gf_dungeon&&(BAG.includes('gfcellkey')||C3.gf_nib))C3.gf_jkey=1;   /* an older save: the key already came out of the cell */
    P(520,524,()=>C3.gf_dungeon&&!C3.gf_jkey&&!GF.cut?70:-1,()=>talk([['Gobo',"You locked me in here! That's not funny!"],['Gobo',"Here, take the key and let me out. Quick, before the chief hears about this!"],['Lum',"Thank you! I'll take good care of it."],['Gobo',"...Wait. Where are you going? HEY! The door's THIS way!"]],false,()=>{C3.gf_jkey=1;giveItem('gfcellkey');setupDun();}));   /* the caged jailer hands over the Cell Key; Lum keeps it and leaves him in there (placeholder lines) */
    P(520,524,()=>C3.gf_dungeon&&C3.gf_jkey&&!GF.cut?70:-1,()=>talk([['Gobo',"Please let me out!!"]]));   /* once Lum has his key, the jailer only begs through the bars */
    DUNINT.push({x:740,y:478,get reach(){return GF.cut?-1:95;},fire:true,onInteract:()=>{if(canLumMix())openMix();else say("The brazier crackles and spits.");}});   /* the brazier: Lum can mix here */
    P(740,622,70,()=>say("A grate over a deep pit. Water rushes somewhere far below."));P(690,478,50,()=>say("The tunnel has caved in a little way along."));}
  if(r===52){D(1000,762,80,()=>dunGo(48,950,466,1));
    P(515,545,()=>C3.gf_horn?-1:60,()=>{if(!C3.gf_nib){say("(If I blow this, the whole fortress will come running… and there's still no way out of here.)");return;}   /* Winkl must be free first: his crawlway, his potion, his ladder */
      askChoice('Blow into the war horn?',[['Yes',()=>{C3.gf_horn=1;try{sfxDemonRoar(0);}catch(e){}shake=6;talk([['Lum',"HOOOOOOONK!"]],false,()=>{GF.cut=1;GF.ct=0;GF.c1=0;if(!GF.gobos.length){GF.cut=5;GF.ct=0;}});}],['No',()=>{}]]);});   /* asks first */
    P(300,585,()=>C3.gf_staff?-1:75,()=>{if(!C3.gf_horn&&GF.gobos.length){say("(Not with the guards right there…)");return;}C3.gf_staff=1;giveItem('gfstaff');});DUNINT[DUNINT.length-1].grab=()=>!C3.gf_staff;   /* hung on the wall of weapons on the left: hand emote and toast */
    P(1060,560,()=>C3.gf_rdBeat?-1:70,()=>talk(C3.gf_nib?[['Lum',"(Winkl's ladder… it doesn't reach anywhere near the floor. We'd need something to stand on.)"]]:[['Lum',"(A platform high up the wall. If only someone up there could help us…)"]]));
    P(GF_BACK[GF_BACK.length-1][0],GF_BACK[GF_BACK.length-1][1]+6,()=>C3.gf_ladder&&C3.gf_rdBeat?60:-1,()=>{C3.gfOut=1;goScene(()=>enterER(true));},true);}}   /* up the stone dragon's back to the ladder and out: Evermist Ridge (26o), where Winkl says goodbye */   /* up the ladder and out: Evermist Ridge (26o), where Winkl says goodbye */

/* ---- Winkl, the gobo prisoner ---- */
/* Winkl's art (the designer's): standing he is the sheet's front frame with a little breathing (the painting `nib_hd` is no longer drawn);
   moving he uses the sheet `nib` (C1ATL.nib, 160x232 cells: up 5, side 4 and run 6 facing right, down 6), kept at the sheet's full size.
   He never fights, so there is no battle art. Masters art/hq/nib_hd.jpg, nib_sheet.jpg. */
C1ATL.nib={"cw":160,"ch":232,"rows":{"up":[0,5],"side":[1,4],"run":[2,6],"down":[3,6]}};
function drawNib(x,y,h,mode,a,flip){
  if(mode==='stand'){const br=1+Math.sin(T*2.4)*.012;c1Frame(ctx,'nib','down',0,x,y,h*232/223*br,!!flip,a,0);return;}   /* standing: the walk sheet's own front frame (the tall painting nib_hd looked too small beside his walking frames) */
  const run=mode==='run',an=run?'run':mode||'down';
  c1Frame(ctx,'nib',an,Math.floor(T*(run?12:7))%C1ATL.nib.rows[an][1],x,y,h*232/223,flip??run,a,0);}
/* every sconce and fire in the fortress is lit: the paintings' torches are mostly unlit, so flames are drawn on (x, y = the cup's top, size);
   the big fires (the kitchen's hearth and cauldron fire, the braziers) get extra flames, a flickering glow and rising embers */
const GF_TORCHES={43:[[77,345,14],[320,375,13]],45:[[385,315,13]],46:[[510,436,15],[1046,398,20],[1304,412,22]],48:[[394,331,13],[655,347,12],[1044,347,12],[1300,390,15]],
  49:[[400,335,12],[660,355,12]],50:[[403,338,13],[653,348,12],[1047,343,12],[1300,398,15]],52:[[404,322,11]],60:[[405,338,13],[660,348,12],[1302,402,15]]};
const GF_HEARTHS={45:[[895,420,30],[932,424,38],[968,420,30],[742,598,28],[774,602,34],[806,598,26]],47:[[418,528,30]],51:[[733,448,34]],52:[[622,404,26]]};
function gfFlick(i){return .78+.12*Math.sin(T*9.3+i*2.1)+.07*Math.sin(T*15.7+i*.7)+.05*Math.sin(T*4.1+i);}
function gfFireLayer(L){const r=DUN.room;
  for(const [i,[tx,ty,sz]] of (GF_TORCHES[r]||[]).entries())L.push([9e3+1,()=>{const f=gfFlick(i);drawFlames(ctx,tx,ty,sz*(.92+.1*f),.95);ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,tx,ty-8,sz*3.4*f,'255,150,70',.32*f);ctx.restore();}]);
  const F=GF_HEARTHS[r];if(!F)return;
  L.push([9e3+1,()=>{ctx.save();ctx.globalCompositeOperation='lighter';
    for(const [i,[fx,fy,sz]] of F.entries()){const f=gfFlick(i+3);drawFlames(ctx,fx,fy,sz*(.9+.14*f),.9);drawGlow(ctx,fx,fy-sz*.4,sz*3.2*f,'255,140,60',.28*f);
      for(let k=0;k<4;k++){const q=(T*.7+k/4+i*.29)%1,ex=fx+Math.sin(q*9+k*2+i)*sz*.35+(hash(k,i,7)-.5)*sz*.5,ey=fy-sz*.6-q*sz*2.4;   /* embers drifting up */
        ctx.globalAlpha=(1-q)*.85;ctx.fillStyle=k%2?'#ffd27a':'#ff8a3a';ctx.beginPath();ctx.arc(ex,ey,1.6+(1-q)*1.2,0,TAU);ctx.fill();}}
    ctx.restore();}]);}
/* the kitchen's stew: a scent rising off it, pale green-gold wisps that curl as they climb */
function drawStewAroma(){ctx.save();ctx.lineCap='round';const cx=768,cy=402;
  for(let k=0;k<7;k++){const q=(T*.16+k/7)%1,a=Math.sin(q*Math.PI)*.42,x0=cx+(k-3)*22,ph=k*1.7;ctx.strokeStyle=`rgba(${k%2?'226,240,200':'236,230,190'},${a})`;ctx.lineWidth=5-q*3;ctx.beginPath();
    for(let j=0;j<=14;j++){const u=j/14,yy=cy-q*150-u*70,xx=x0+Math.sin(u*5+T*1.3+ph)*(8+u*16)+Math.sin(q*4+ph)*14;j?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.stroke();}
  for(let k=0;k<3;k++){const q=(T*.12+k/3)%1,x=cx-30+k*30+Math.sin(T+k)*20,y=cy-40-q*190;ctx.globalAlpha=Math.sin(q*Math.PI)*.5;ctx.strokeStyle='rgba(240,236,200,1)';ctx.lineWidth=2;   /* little scent curls */
    ctx.beginPath();ctx.arc(x,y,7+q*5,T*2+k,T*2+k+4.2);ctx.stroke();}
  ctx.restore();}
/* the dungeon's brazier: it crackles, louder the closer Lum is */
function gfCrackleStep(dt){const F=GF_HEARTHS[DUN.room];if(!F)return;GF.crT=(GF.crT||0)-dt;if(GF.crT>0)return;GF.crT=.12+Math.random()*.35;
  let v=0;for(const [fx,fy] of F)v=Math.max(v,1-Math.hypot(lum.x-fx,lum.y-fy)/700);if(v>0)try{sfxCrackle(v);}catch(e){}}
/* the bridges hall's rope: Lum unties it, the party back off to the front steps, and the designer's animation (bridge_fall: 30 frames
   at 10 a second, 640x360 each in a 6x5 sheet, drawn over the painting it was made from) plays once: the lower bridge and the lookout
   tower come down on the two gobos. When the dust clears they lie dead in the rubble (C3.gfBodies46). */
const GF_BRIDGE_STEPS={x:250,y:600},GF_BRIDGE_BODIES=[[700,640,'garcher',1],[1205,622,'grock',-1]],BF_N=30,BF_FPS=10;
function gfBridgeStart(){GF.cut=1;GF.ph=0;GF.ct=0;GF.snd=0;WEVENT.on=true;lum.vx=lum.vy=0;GF.route=dunRoute(lum.x,lum.y,GF_BRIDGE_STEPS.x,GF_BRIDGE_STEPS.y);GF.rs=0;GF.rtrail=[[lum.x,lum.y]];}
/* a walk across a room that keeps to the floor: a coarse grid search over dunFree, then the corners smoothed off */
function dunRoute(sx,sy,gx,gy){const S=12,Wd=Math.ceil(1400/S),Hd=Math.ceil(800/S),id=(c,r)=>r*Wd+c,ok=(c,r)=>c>=0&&r>=0&&c<Wd&&r<Hd&&dunFree(c*S,r*S);
  const near=(x,y)=>{let c=Math.round(x/S),r=Math.round(y/S);if(ok(c,r))return[c,r];for(let k=1;k<12;k++)for(let dc=-k;dc<=k;dc++)for(const dr of[-k,k]){if(ok(c+dc,r+dr))return[c+dc,r+dr];if(ok(c+dr,r+dc))return[c+dr,r+dc];}return[c,r];};
  const [c0,r0]=near(sx,sy),[c1,r1]=near(gx,gy),prev=new Int32Array(Wd*Hd).fill(-1),q=[id(c0,r0)];prev[q[0]]=q[0];
  for(let h=0;h<q.length;h++){const v=q[h],c=v%Wd,r=(v-c)/Wd;if(c===c1&&r===r1)break;for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nc=c+dc,nr=r+dr;if(!ok(nc,nr))continue;const n=id(nc,nr);if(prev[n]>=0)continue;prev[n]=v;q.push(n);}}
  const e=id(c1,r1);if(prev[e]<0)return[[gx,gy]];const pts=[];for(let v=e;;v=prev[v]){pts.push([v%Wd*S,Math.floor(v/Wd)*S]);if(v===prev[v])break;}pts.reverse();pts.push([gx,gy]);
  const out=[];for(let i=0;i<pts.length;i+=3)out.push(pts[i]);out.push([gx,gy]);return out;}
/* the party walk behind Lum along her own footsteps while she crosses to the steps */
function gfBridgeParty(dt){const tr=GF.rtrail;if(!tr)return;const last=tr[tr.length-1];if(Math.hypot(lum.x-last[0],lum.y-last[1])>6)tr.push([lum.x,lum.y]);
  const at=d=>{let acc=0;for(let i=tr.length-1;i>0;i--){const a=tr[i],b=tr[i-1],l=Math.hypot(a[0]-b[0],a[1]-b[1]);if(acc+l>=d){const u=(d-acc)/l;return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];}acc+=l;}return null;};
  const fs=[[AMR,58],[ALMF,112],[C3.boy,160]];for(const [F,d] of fs){if(!F)continue;const p=at(d);if(!p)continue;const dd=Math.hypot(p[0]-F.x,p[1]-F.y);if(typeof stepTo==='function')stepTo(F,p[0],p[1],Math.min(260,90+dd*3),dt);else if(dd>1){const m=Math.min(dd,Math.min(260,90+dd*3)*dt);F.x+=(p[0]-F.x)/dd*m;F.y+=(p[1]-F.y)/dd*m;F.face=p[0]<F.x?-1:1;F.mv=1;}}}
function gfBridgeStep(dt){GF.ct+=dt;
  if(GF.ph===0){const R=GF.route||[[GF_BRIDGE_STEPS.x,GF_BRIDGE_STEPS.y]];while(GF.rs<R.length-1&&Math.hypot(R[GF.rs][0]-lum.x,R[GF.rs][1]-lum.y)<8)GF.rs++;
    const [tx,ty]=R[GF.rs],dx=tx-lum.x,dy=ty-lum.y,L_=Math.hypot(dx,dy);gfBridgeParty(dt);   /* she keeps to the floor, the others walk behind her */
    if(GF.rs<R.length-1||L_>5){if(L_>.01){const m=Math.min(L_,170*dt);lum.x+=dx/L_*m;lum.y+=dy/L_*m;}lum.state='walk';if(Math.abs(dx)>1)lum.face=dx<0?-1:1;return;}
    lum.state='idle';lum.face=1;GF.ph=1;GF.ct=0;for(const g of GF.gobos)g.hide=1;return;}
  if(GF.ph===1){const t=GF.ct;if(t>1.1&&!GF.snd){GF.snd=1;try{sfxCrumble(1);}catch(e){}}if(t>1.1&&t<2.4)shake=Math.max(shake,7);
    if(t>=BF_N/BF_FPS){GF.ph=2;GF.ct=0;GF.gobos=[];C3.gf_bridge=1;C3.gfBodies46=GF_BRIDGE_BODIES;}return;}
  if(GF.ph===2&&GF.ct>2.6&&!GF.c1){GF.c1=1;talk([['Amroth',"Those gobos are down for the count!"],['Lum',"The way through is clear now. Let's keep moving."]],false,()=>{GF.cut=0;GF.ph=0;GF.c1=0;WEVENT.on=false;});}}
function drawBridgeFall(){const im=IMG.bridge_fall;if(!ready(im))return;const rm=DROOMS[46],W=1376,H=768;
  let i,a=1;if(GF.ph===1)i=Math.min(BF_N-1,Math.floor(GF.ct*BF_FPS));else{i=BF_N-1;a=1-Math.min(1,GF.ct/.9);}if(a<=0)return;
  if(GF.ph===1&&GF.ct<.3)a=GF.ct/.3;ctx.save();ctx.globalAlpha=a;ctx.drawImage(im,(i%6)*640,Math.floor(i/6)*360,640,360,0,0,W,H);ctx.restore();}
function drawBridgeDust(){const u=Math.min(1,GF.ct/3.2);if(u>=1)return;ctx.save();for(let k=0;k<14;k++){const x=560+k*27+Math.sin(k*2.3)*30,y=610+Math.cos(k*1.7)*40-u*40-k%3*14,r=40+k%4*16+u*40;
  ctx.globalAlpha=(1-u)*.38;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(170,150,120,1)');g.addColorStop(1,'rgba(170,150,120,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}ctx.restore();}
/* a glowing mark on the smith's map, where the Vault Key lies */
const GF_VKEY={x:945,y:572};   /* the Vault Key's glint in the treasure room's fallen gold (the designer's circled spot) */
function drawMapGlint(){const x=GF_VKEY.x,y=GF_VKEY.y,p=.6+.4*Math.sin(T*3.2);ctx.save();ctx.globalCompositeOperation='lighter';
  const g=ctx.createRadialGradient(x,y,0,x,y,26+6*p);g.addColorStop(0,'rgba(255,236,150,'+(.75*p)+')');g.addColorStop(.35,'rgba(255,200,80,'+(.35*p)+')');g.addColorStop(1,'rgba(255,180,60,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,34,0,TAU);ctx.fill();ctx.fillStyle='rgba(255,250,220,'+(.9*p)+')';ctx.beginPath();ctx.arc(x,y,3.5,0,TAU);ctx.fill();ctx.restore();}
/* the treasure room's gold: pulling at the heap brings it all down (the designer's animation gold_fall: 30 frames at 10 a second,
   640x360 each in a 6x5 sheet, drawn over the painting it was made from, then faded back to it); the gobos cry "Rock Dragon!" and
   race out of the room for good */
const GD_N=30,GD_FPS=10;
function gfGoldStart(){GF.cut=1;GF.ph=1;GF.ct=0;GF.snd=0;GF.c1=0;WEVENT.on=true;lum.vx=lum.vy=0;lum.state='idle';for(const g of GF.gobos)g.hide=1;}
function gfGoldStep(dt){GF.ct+=dt;const t=GF.ct;
  if(GF.ph===1){if(t>.4&&!GF.snd){GF.snd=1;try{sfxCrumble(1);sfxRumble(.5,.6);}catch(e){}}if(t>.4&&t<2.6){shake=Math.max(shake,6);if(Math.random()<dt*6)try{sfxPebble();}catch(e){}}
    if(t>=GD_N/GD_FPS){GF.ph=2;GF.ct=0;}return;}
  if(GF.ph===2&&t>.9&&!GF.c1){GF.c1=1;for(const g of GF.gobos){g.hide=0;g.face=g.x<640?1:-1;}
    talk([['Gobo',"Run! Rock Dragon attack!"],['Gobo',"It's bringing the whole place down! RUN!"]],false,()=>{gfLeave(GF.gobos,640,800);C3.gf_treasure=1;GF.cut=0;GF.ph=0;GF.c1=0;WEVENT.on=false;});}}
function drawGoldFall(){const im=IMG.gold_fall;if(!ready(im))return;let i,a=1;if(GF.ph===1)i=Math.min(GD_N-1,Math.floor(GF.ct*GD_FPS));else{i=GD_N-1;a=1-Math.min(1,GF.ct/.9);}if(a<=0)return;
  ctx.save();ctx.globalAlpha=a;ctx.drawImage(im,(i%6)*640,Math.floor(i/6)*360,640,360,0,0,1376,768);ctx.restore();}
/* the mess hall's crates: once the torches are out and the guards have fled, the Gobo Tunic is simply there; while they stand guard, the noise brings them running and they fight the party, and the tunic is found after the battle */
const gfAwake=()=>GF.gobos.filter(g=>!['gone','leave','daze','cut','sleep','trapped','caged'].includes(g.st)&&!g.deep&&(g.a??1)>0);
function gfRush(L,give){try{sfxCrumble&&sfxCrumble(.3);}catch(e){}WEVENT.on=true;lum.vx=lum.vy=0;for(const g of L){g.st='cut';g.alert=.6;g.q=1.2;}GF.rush={t:0,list:L,fought:0,give};}   /* the noise brings the awake gobos running; win the fight and give runs */
function gfCrateSearch(){const L=gfAwake(),give=()=>{C3.gf_tunic=1;giveItem('gftunic');};
  if(C3.gf_mess||!L.length){give();return;}gfRush(L,give);}
/* the kitchen's roast: with the cook and scullion asleep (the Snoozecap stew) it is taken unseen; while they are awake they fight for it, and it is the party's once they are beaten */
function gfRoastSteal(){const L=C3.gf_kitchen?[]:gfAwake(),give=()=>{C3.gf_roast=1;giveItem('gfroast');};
  if(!L.length){give();return;}gfRush(L,give);}
function gfCrateStep(dt){const R=GF.rush;if(!R)return;R.t+=dt;
  if(!R.fought){lum.vx=lum.vy=0;let near=false;R.list.forEach((g,i)=>{const side=g.x<lum.x?-1:1,tx=lum.x+side*(70+i*45),ty=lum.y+(i?18:-6);g.run=1;if(gfWalkTo(g,tx,ty,230,dt)||Math.hypot(g.x-tx,g.y-ty)<20)near=true;g.face=lum.x<g.x?-1:1;});
    if(R.t>.5&&(near||R.t>1.8)){R.fought=1;WEVENT.on=false;R.list.forEach(g=>g.mv=0);gfFight(R.list[0]);}return;}
  if(!BATTLE.on&&!BATTLE.pending&&R.list[0].st==='daze'){for(const g of R.list.slice(1))if(g.st==='cut')gfReturn(g);GF.rush=null;setTimeout(()=>R.give(),600);}}   /* won: the gobos sit dazed, and what they guarded is the party's */
function gfTorchesOut(){return GFR[44].torches.every((_,i)=>C3['gf_t'+i]);}
const GF_NIB_RUN=[[640,486],[730,462],[750,410]];   /* Winkl's run: out of the cell, to the foot of the back steps, up them */
function gfNibTalk(){if(BAG.includes('gfcellkey')){askChoice('Free Winkl?',[['Yes',gfFreeNib],['No',()=>{}]]);return;}
  gfNibTips();}
function gfFreeNib(){const i=BAG.indexOf('gfcellkey');if(i>=0)BAG.splice(i,1);C3.gf_nib=1;try{sfxPage&&sfxPage(.9);}catch(e){}
    talk([['Winkl',"Free! Thank you!"],['Winkl',"Listen: I know a crawlway up to a lookout in the chief's hall. I'll let down a rope ladder from there — it leads right out the far side of the mountain."],['Winkl',"Get rid of the guards and I'll drop it down for you. See you there!"]],false,()=>{if(GF.nib)GF.nib.out=1;hsGoal('Meet Winkl in the chief\'s throne room');});}
function gfNibTips(){const tips=[];if(!C3.gf_dungeon)tips.push(['Winkl',"Psst! Get me outta here! The jailer's got the key — he's down in the dungeon."]);
  if(!C3.gf_smash)tips.push(['Winkl',"That dragon goes mad for roast boar. Cook's got one turning on the spit right now…"]);
  tips.push(['Winkl',"Gobos can't see what's behind 'em. And a gobo always goes to look at a noise. Throw something and they'll always investigate."]);
  GF.tip=((GF.tip||0)+1)%tips.length;talk([tips[0],...(tips.length>1?[tips[1+((GF.tip)%(tips.length-1))]]:[])]);}

/* ---- drawing ---- */
/* the designer's sheet of sleeping (or fallen) Patchwork Gobos, cut into gobo_sleep1..13 (master art/hq/gobo_sleep_sheet.jpg):
   1–2 curled up, 3–4 lying on the front, 5–6 sprawled on the back, 7–8 slumped sitting, 9–12 hugging their knees, 13 lying on the side.
   Drawn at the scale where a standing gobo (about 330 sheet pixels) is h tall, bottom-centred on its feet / where it lies. */
const GOBO_POSE_PX=240;
function drawGoboPose(n,x,y,h,flip,a=1){const im=IMG['gobo_sleep'+n];if(!ready(im))return;const s=h/GOBO_POSE_PX,w=im.naturalWidth*s,hh=im.naturalHeight*s;
  ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(im,-w/2,-hh*.97,w,hh);ctx.restore();}
function drawGobo(g){if(g.hide||g.a<=0||g.st==='gone')return;const [sh,ch,fh,aS,aR,nS,nR]=GOBO_MAP[g.look],br=g.bridge,k=br?.5:goboK(g.x,g.y),Hh=GOBO_MAPH*k;ctx.save();ctx.globalAlpha=g.a;
  if(!br){ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(g.x,g.y,24*k,6*k,0,0,TAU);ctx.fill();}
  if(g.st==='sleep'&&g.look==='goblin')drawGoboPose(g.pose||(g.bed?13:8),g.x,g.y,Hh,g.face<0,g.a);   /* the designer's sleeping gobos */
  else if(g.st==='sleep'){ctx.translate(g.x,g.y);ctx.rotate(g.face*1.35);ctx.translate(-g.x,-g.y);c1Frame(ctx,sh,aS,0,g.x,g.y+6*k,Hh*ch/fh,g.face<0,g.a,0);}
  else if(g.st==='daze'){if(g.look==='goblin')drawGoboPose(7,g.x,g.y,Hh,g.face<0,g.a);   /* the Patchwork Gobo dazed: the designer's slumped sitting pose, at its true map size (the battle sheet's sitting frame drawn here was 1.7x too big) */
    else{ctx.translate(g.x,g.y);ctx.rotate(g.face*(.32+.06*Math.sin(T*3+g.id)));ctx.translate(-g.x,-g.y);c1Frame(ctx,sh,aS,0,g.x,g.y+4*k,Hh*ch/fh*.92,g.face<0,g.a,0);}}   /* archers and rock throwers have no sitting art: slumped over, swaying */
  else{const an=g.mv?(g.run?aR:aS):aS,n=an===aR?nR:nS,fi=g.look==='goblin'&&an===aS?(g.mv?[2,3][Math.floor(g.ph*5)%2]:3):g.mv?Math.floor(g.ph*(g.run?11:7))%n:stF(sh,an),   /* the patchwork gobo's walk row starts face-on: it walks on its two side frames only */wig=g.st==='trapped'?Math.sin(T*14+g.id)*3*k:0;c1Frame(ctx,sh,an,fi,g.x+wig,g.y,Hh*ch/fh,g.face<0,g.a,0);}
  ctx.restore();const bub=(t,c)=>{ctx.save();ctx.fillStyle=c;ctx.strokeStyle='#3a2a10';ctx.lineWidth=3;ctx.font=`900 ${Math.round(32*k+(br?8:0))}px Georgia,serif`;ctx.textAlign='center';ctx.strokeText(t,g.x,g.y-Hh-10*k);ctx.fillText(t,g.x,g.y-Hh-10*k);ctx.restore();};
  if(g.alert>0)bub('!','#ffd23a');else if(g.st==='inv'&&g.q>0)bub('?','#e8f0ff');
  if(g.st==='daze')drawDazeStars(g.x,g.y-Hh*(g.look==='goblin'?.86:1.12),k);
  if(g.st==='sleep'){ctx.save();ctx.fillStyle='rgba(235,240,255,.9)';ctx.font=`700 ${Math.round(20*k)}px Georgia,serif`;for(let i=0;i<3;i++){const u=(T*.5+i/3)%1;ctx.globalAlpha=Math.sin(u*Math.PI);ctx.fillText('z',g.x+10*k+u*26*k,g.y-Hh*.7-u*40*k);}ctx.restore();}}
function drawDazeStars(x,y,k){ctx.save();for(let i=0;i<3;i++){const a=T*3.2+i*TAU/3,sx=x+Math.cos(a)*22*k,sy=y+Math.sin(a)*7*k,r=(7+Math.sin(a)*1.5)*k;   /* little stars circling the head of a knocked-out gobo */
    ctx.globalAlpha=.75+.25*Math.sin(a);ctx.fillStyle='#ffe066';ctx.strokeStyle='#7a5a10';ctx.lineWidth=1.4;ctx.beginPath();
    for(let j=0;j<10;j++){const q=j*Math.PI/5-Math.PI/2,rr=j%2?r*.45:r;ctx.lineTo(sx+Math.cos(q)*rr,sy+Math.sin(q)*rr);}ctx.closePath();ctx.fill();ctx.stroke();}ctx.restore();}
function drawGoboSight(g){if(g.alert>0||g.a<1||(g.st!=='patrol'&&g.st!=='inv'&&g.st!=='back'))return;
  if(g.bridge){ctx.save();const a=.18+.06*Math.sin(T*3);ctx.translate(g.lx,g.ly);ctx.scale(1,34/95);const gr=ctx.createRadialGradient(0,0,10,0,0,95);gr.addColorStop(0,`rgba(255,226,140,${a+.08})`);gr.addColorStop(1,'rgba(255,226,140,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,95,0,TAU);ctx.fill();ctx.restore();
    ctx.save();ctx.globalAlpha=.08;ctx.fillStyle='#ffe28a';ctx.beginPath();ctx.moveTo(g.x,g.y);ctx.lineTo(g.lx-70,g.ly);ctx.lineTo(g.lx+70,g.ly);ctx.closePath();ctx.fill();ctx.restore();return;}
  drawSight(g);}
function drawNet(g,u){const k=goboK(g.x,g.y),w=78*k,h=92*k,x=g.x,y=g.y-(1-u)*300;ctx.save();ctx.fillStyle='rgba(60,44,24,.18)';ctx.beginPath();ctx.ellipse(x,y-h*.5,w*.55,h*.55,0,0,TAU);ctx.fill();ctx.strokeStyle='#e2cf9a';ctx.shadowColor='rgba(30,20,8,.9)';ctx.shadowBlur=2;ctx.lineWidth=1.6*k+.8;
  for(let i=0;i<=6;i++){const yy=y-h+i*h/6;ctx.beginPath();ctx.moveTo(x-w*.5-Math.sin(i)*3,yy);ctx.quadraticCurveTo(x,yy+6*k,x+w*.5,yy);ctx.stroke();}
  for(let i=0;i<=6;i++){const xx=x-w*.5+i*w/6;ctx.beginPath();ctx.moveTo(xx,y-h);ctx.quadraticCurveTo(xx+(i-3)*2,y-h*.5,xx+(i-3)*3,y);ctx.stroke();}ctx.restore();}
function drawShadowPools(){const R=GFR[DUN.room];ctx.save();for(const [x,y,rx,ry] of R.hides){ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);const gr=ctx.createRadialGradient(0,0,4,0,0,rx);gr.addColorStop(0,'rgba(10,8,22,.55)');gr.addColorStop(.7,'rgba(10,8,22,.32)');gr.addColorStop(1,'rgba(10,8,22,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,rx,0,TAU);ctx.fill();ctx.restore();}ctx.restore();}
function gfRoomDraw(L){const r=DUN.room;if(GF.room!==r)return;
  L.push([-9e3,drawShadowPools]);
  if(r===47&&GF.smA>0)L.push([-9e3+1,()=>{const im=IMG.dun47;if(!ready(im))return;ctx.save();ctx.globalAlpha=GF.smA;ctx.drawImage(im,0,0,1375,768);ctx.restore();}]);   /* the old wall, fading as the dust settles */
  for(const g of GF.gobos){L.push([g.bridge?-8e3:g.y-80,()=>drawGoboSight(g)]);L.push([g.bridge?-7e3:g.y,()=>drawGobo(g)]);
    if(r===49&&(g.st==='trapped'||GF.net>0&&g.x>540&&g.x<820&&g.y<575))L.push([g.y+.5,()=>drawNet(g,g.st==='trapped'?1:Math.min(1,GF.net))]);
    if(r===51&&g.st==='caged')L.push([GF_CELL.y1+4,drawCellShut]);}
  if(GF.nib){const n=GF.nib;L.push([n.y,()=>{const k=goboK(n.x,n.y),h=NIB_H*k;drawNib(n.x,n.y,h,n.out?(n.wp>=2?'up':'run'):'stand',n.a,n.out?false:undefined);
    if(!n.out){ctx.save();ctx.globalAlpha=n.a;ctx.strokeStyle='rgba(30,24,18,.8)';ctx.lineCap='round';ctx.lineWidth=2.6;   /* he stands just inside the cell door: a few of its bars cross him */
      for(const f of [-.3,-.02,.26]){ctx.beginPath();ctx.moveTo(n.x+h*f,n.y-h*1.05);ctx.lineTo(n.x+h*f,n.y+1);ctx.stroke();}ctx.restore();}}]);}
  if(GF.dr)L.push([GF.dr.y,()=>drawRockDragonMap(GF.dr)]);
  if(GF.roast)L.push([GF.roast.y,()=>{const im=IMG.gf_roast_boar,x=GF.roast.x,y=GF.roast.y,w=72,h=w*(im&&im.naturalHeight||90)/(im&&im.naturalWidth||135);ctx.save();ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x,y,w*.45,7,0,0,TAU);ctx.fill();   /* the kitchen's roast boar, cut from its painting (gf_roast_boar) */
    if(ready(im))ctx.drawImage(im,x-w/2,y-h+4,w,h);ctx.restore();}]);
  for(const f of GF.fly){if(f.rock){if(!f.done)L.push([f.y,()=>drawBoulder({x:f.x,y:f.y,z:f.z,s:f.s,rot:f.rot})]);continue;}
    L.push([f.y,()=>{const g=f.g;if(!g)return;ctx.save();ctx.translate(f.x,f.y-f.z);ctx.rotate(f.rot);ctx.translate(-f.x,-f.y);const [sh,ch,fh,aS]=GOBO_MAP[g.look],k=goboK(f.x,f.y);c1Frame(ctx,sh,aS,0,f.x,f.y,GOBO_MAPH*k*ch/fh,g.face<0,1,0);ctx.restore();}]);}
  for(const r_ of GF.rocks)L.push([r_.y,()=>drawBoulder(r_)]);
  for(const f of GF.falls){const u=Math.min(1,f.t/(f.max*.82));L.push([f.y-1,()=>{ctx.save();ctx.fillStyle=`rgba(0,0,0,${.12+.25*u})`;ctx.beginPath();ctx.ellipse(f.x,f.y,10+22*u,4+7*u,0,0,TAU);ctx.fill();ctx.restore();}]);
    L.push([f.y,()=>{if(f.t<f.max*.82)drawBoulder({x:f.x,y:f.y,z:(1-u)*520,s:34,rot:f.t*4});else drawBoulder({x:f.x,y:f.y,s:34,a:Math.max(0,1-(f.t-f.max*.82)/1.4)});}]);}
  for(const p of GF.peb){const u=Math.min(1,p.t),x=p.x0+(p.x1-p.x0)*u,y=p.y0+(p.y1-p.y0)*u-Math.sin(u*Math.PI)*90;L.push([9e3,()=>{ctx.save();ctx.fillStyle='#8d8a80';ctx.strokeStyle='#3b3832';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,5,4,0,0,TAU);ctx.fill();ctx.stroke();ctx.restore();}]);}
  for(const g of GF.rings){L.push([g.y-2,()=>{ctx.save();ctx.strokeStyle=`rgba(255,250,230,${(1-g.t/.9)*.8})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(g.x,g.y,8+g.t*60,3+g.t*20,0,0,TAU);ctx.stroke();ctx.restore();}]);}
  for(const c of GF.coins){if(c.t<0)continue;const u=Math.min(1,c.t/1.2),x=c.x0+(c.x1-c.x0)*u,y=c.y0+(c.y1-c.y0)*u-Math.abs(Math.sin(u*9+c.j))*10*(1-u);L.push([y,()=>{ctx.save();ctx.globalAlpha=1-Math.max(0,(c.t-1.2)/.4);ctx.fillStyle='#f2c64a';ctx.strokeStyle='#8a6414';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,y,4,3,0,0,TAU);ctx.fill();ctx.stroke();ctx.restore();}]);}
  if(r===44){const TT=GFR[44].torches,lit=i=>!C3.gf_mess&&!C3['gf_t'+i],out=TT.filter((_,i)=>!lit(i)).length;
    for(const [i,[tx,ty]] of TT.entries()){if(lit(i))L.push([9e3+1,()=>{drawFlames(ctx,tx,ty+2,22,.95);ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,tx,ty-8,70+6*Math.sin(T*8+i),'255,150,70',.35);ctx.restore();}]);   /* the sconces in the painting are unlit: the flames are drawn on */
      else L.push([9e3+1,()=>{ctx.save();for(let k=0;k<3;k++){const q=(T*.35+k/3+i*.17)%1;ctx.globalAlpha=(1-q)*.25;ctx.fillStyle='rgb(150,150,150)';ctx.beginPath();ctx.arc(tx+Math.sin(q*6+i)*5,ty-q*46,4+q*9,0,TAU);ctx.fill();}ctx.restore();}]);}   /* a thin curl of smoke from a doused torch */
    if(out)L.push([9e3+2,()=>{ctx.save();ctx.fillStyle=`rgba(6,6,14,${out*.1})`;ctx.fillRect(-2000,-500,5375,1800);ctx.restore();}]);}
  if(r===45)L.push([9e3+1,drawStewAroma]);
  if(r===49&&GF.wl)L.push([9e3+1,drawWarlordDust]);
  if(r===50&&GF.cut===1&&GF.ph>=1)L.push([-9.5e3,drawGoldFall]);if(r===50&&C3.gf_treasure&&!C3.gf_keys&&!GF.cut)L.push([9e3,drawMapGlint]);   /* the Vault Key glinting in the fallen gold */if(r===46&&GF.cut===1&&GF.ph>=1){L.push([-9.5e3,drawBridgeFall]);if(GF.ph===2)L.push([9e3+3,drawBridgeDust]);}
  if(r===46&&C3.gfBodies46)for(const b of C3.gfBodies46)L.push([GF_FLOOR+b[1]*1e-4,()=>drawGoboBody(b)]);
  if(r===52&&C3.gf_nib&&!C3.gfOut&&(C3.gf_wkDrop||C3.gf_rdBeat||GF.drop>0))L.push([C3.gf_rdBeat?(C3.gf_ladder?301:GF_SLAIN.base+2):-5e3,drawLadder]);
  if(r===52)gfThroneDraw(L);
  if(r===52&&C3.gf_nib&&!C3.gfOut)L.push([-6e3,()=>{ctx.save();ctx.beginPath();ctx.moveTo(900,-400);ctx.lineTo(1400,-400);ctx.lineTo(1400,GF_LIP(1400));ctx.lineTo(900,GF_LIP(900));ctx.closePath();ctx.clip();drawNib(GF_WINKL.x,GF_WINKL.y,NIB_H*.86,'stand',1);ctx.restore();}]);   /* Winkl, on his platform, his feet hidden behind the deck's front edge (clipped at GF_LIP) */   /* Winkl, up on the ledge by the ladder */
  if(gfHidden())L.push([9e3+5,()=>{const k=dunH(lum.y,lum.x)/151,y=lum.y-150*k;ctx.save();ctx.font='700 13px Georgia,serif';ctx.textAlign='center';ctx.fillStyle='rgba(16,12,30,.7)';ctx.beginPath();ctx.roundRect?ctx.roundRect(lum.x-30,y-14,60,20,10):ctx.rect(lum.x-30,y-14,60,20);ctx.fill();ctx.fillStyle='#d9d4ff';ctx.fillText('Hidden',lum.x,y+1);ctx.restore();}]);}
/* the designer's painting of the dungeon with both cells shut (dun51b): the jailer is drawn inside, then the cell door over him, half see-through, with its bars (dun51b_bars, cut from it) solid on top */
function drawCellShut(){const im=IMG.dun51b,bars=IMG.dun51b_bars;if(!ready(im))return;ctx.save();ctx.beginPath();ctx.rect(360,262,122,246);ctx.clip();ctx.globalAlpha=.55;ctx.drawImage(im,0,0,1375,768);ctx.restore();if(ready(bars))ctx.drawImage(bars,355,200);}
function drawCellBars(){ctx.save();ctx.strokeStyle='#3a2a1e';ctx.lineWidth=6;for(let x=382;x<=470;x+=15){ctx.beginPath();ctx.moveTo(x,300);ctx.lineTo(x,500);ctx.stroke();}ctx.lineWidth=7;for(const y of [330,420,494]){ctx.beginPath();ctx.moveTo(376,y);ctx.lineTo(476,y);ctx.stroke();}
  ctx.strokeStyle='#5a3e2a';ctx.lineWidth=2;for(let x=382;x<=470;x+=15){ctx.beginPath();ctx.moveTo(x-1.5,300);ctx.lineTo(x-1.5,500);ctx.stroke();}ctx.restore();}
function drawLadder(){const u=Math.max(GF.lad,0),x0=GF_LADX-16,x1=GF_LADX+16,y0=GF_LADY,y1=C3.gf_wkDrop||C3.gf_rdBeat?GF_LADHANG+(GF_SLAIN.lad-GF_LADHANG)*(C3.gf_rdBeat?u:0):y0+(GF_LADHANG-y0)*(GF.drop||0);   /* Winkl's rope ladder hangs from his platform, well above the party's heads; once the stone dragon lies beneath, it drops onto its back */ctx.save();ctx.strokeStyle='#6a4a2a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x0-2,y1);ctx.moveTo(x1,y0);ctx.lineTo(x1+2,y1);ctx.stroke();
  ctx.strokeStyle='#8a6640';ctx.lineWidth=4;for(let y=y0+18;y<y1;y+=22){ctx.beginPath();ctx.moveTo(x0-1,y);ctx.lineTo(x1+1,y);ctx.stroke();}ctx.restore();}

/* ---- the throne room's boss (room 52): blowing the war horn sends the two guards running for the door, but the Rock Dragon comes up
   from the forge tunnel and eats them both; Winkl, up by the ladder, throws his shrinking tonic into its mouth; the party fight the
   shrunken dragon; beaten, it slowly turns to stone where it fell, and Winkl drops the ladder onto its back so the party can climb up
   and out. A lost fight wakes the party back in the room with the dragon already shrunk, ready to fight again (C3.gf_rd). The stone
   corpse stays for good (C3.gf_rdBeat). Placeholder lines. ---- */
const GF_SLAIN={x:780,top:313,w:520,base:600,lad:345,climb:[930,630]},GF_WINKL={x:1062,y:150},GF_LIP=x=>179-.69*(x-997),GF_LADX=1032,GF_LADY=196,GF_LADHANG=330;   /* the dragon falls under Winkl's platform; his ladder hangs from its front edge, out of reach until the stone dragon's back is under it */   /* Winkl on the ledge by the ladder (drawn with the room, from the moment he's freed); the tonic is thrown from here */
function gfThroneStart(){GF.wk=null;GF.pot=null;GF.spk=[];GF.slain=null;GF.drop=0;
  if(C3.gf_nib&&!C3.gf_wkDrop&&!C3.gf_rdBeat){GF.cut=30;GF.ct=0;WEVENT.on=true;lum.vx=lum.vy=0;return;}   /* the first time in after freeing him: Winkl drops his ladder (it falls short) */
  if(C3.gf_rdBeat){GF.slain={st:1};GF.wk={a:1};if(!C3.gf_ladder){GF.lad=0;GF.cut=14;GF.ct=0;}}   /* left before the ladder came down: Winkl drops it now */
  else if(C3.gf_ladder){}   /* an old save from before the boss was built: the ladder already hangs to the floor */
  else if(C3.gf_rd){GF.gobos=[];GF.wk={a:1};GF.dr={x:900,y:618,face:-1,ph:0,mv:0,stomp:0,s:.5,a:1};GF.cut=20;GF.ct=0;}   /* back after a lost fight: it is still small, and still angry */
  else if(C3.gf_horn&&C3.gf_nib){GF.gobos=[];GF.cut=5;GF.ct=0;}}
function gfRDFight(){const d=GF.dr;WEVENT.on=false;GF.cut=11;startEncounter({kind:'rockdragon',scene:'dun',x:d.x,y:d.y,face:-1,s:1,pack:1,calm:0,boss:1,noFlee:1,
  onWin:()=>{C3.gf_rdBeat=1;GF.wk=GF.wk||{a:1};GF.ct=0;WEVENT.on=true;lum.vx=lum.vy=0;if(GF.dr){const d=GF.dr;d.mv=0;d.stomp=0;d.rot=0;d.a=1;d.face=-1;GF.cut=15;GF.f1=0;GF.f2=0;}else{GF.slain={st:0};GF.cut=12;}},
  onLose:()=>{ch2Respawn();}},'normal');}
function gfThroneUpdate(dt){const d=GF.dr;GF.ct+=dt;if(d){d.ph+=dt;d.stomp=Math.max(0,d.stomp-dt);}
  if(GF.wk&&GF.wk.a<1)GF.wk.a=Math.min(1,GF.wk.a+dt*1.5);
  if(GF.spl){GF.spl.t+=dt;if(GF.spl.t>1.2)GF.spl=null;}for(const p of GF.spk){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=40*dt;}GF.spk=GF.spk.filter(p=>p.t<p.max);
  const c=GF.cut;
  if(c===1){if(GF.ct>1.4&&!GF.c1){GF.c1=1;talk([['Gobo',"The war horn! To arms! TO ARMS!"],['Gobo',"Everyone to the yard! Move!"]],false,()=>{gfLeave(GF.gobos,1000,780);GF.cut=5;GF.ct=0;});}}
  else if(c===5){if(!GF.dr){GF.dr={x:1010,y:860,face:-1,ph:0,mv:1,stomp:0,s:.78,a:1};WEVENT.on=true;lum.vx=lum.vy=0;shake=10;try{sfxDragonRoar(1);sfxRumble(.5,.6);}catch(e){}}   /* up the forge tunnel, right into the fleeing guards */
    const d=GF.dr,prey=GF.gobos.filter(g=>g.st!=='gone');
    if(prey.length){const g=prey.reduce((a,b)=>Math.hypot(a.x-d.x,a.y-d.y)<Math.hypot(b.x-d.x,b.y-d.y)?a:b);gfWalkTo(d,g.x,g.y+10,95,dt);
      for(const g of prey)if(Math.hypot(g.x-d.x,g.y-d.y)<120||GF.ct>9){g.st='gone';g.a=0;d.stomp=.5;shake=9;try{sfxCrumble(.5);}catch(e){}   /* snap: one gulp */
        for(let i=0;i<10;i++)GF.spk.push({x:g.x+rnd(-20,20),y:g.y-rnd(10,50),vx:rnd(-70,70),vy:rnd(-90,-20),t:0,max:rnd(.4,.8),col:'200,180,150'});}}
    else if(gfWalkTo(d,900,618,70,dt)){d.face=-1;GF.cut=6;GF.ct=0;}}
  else if(c===6){if(GF.ct>.5&&!GF.c2){GF.c2=1;GF.dr.stomp=.6;shake=12;try{sfxDragonRoar(1);}catch(e){}
    talk([['Amroth',"Behind me, all of you! Stay together!"]],false,()=>{GF.cut=7;GF.ct=0;GF.wk={a:0};});}}
  else if(c===7){if(GF.ct>.7&&!GF.c3){GF.c3=1;talk([['Winkl',"OI! YOU GREAT LUMP O' ROCK! EYES UP HERE!"],['Winkl',"I've got just the thing for a beast your size! Winkl's shrinking tonic! OPEN WIDE!"]],false,()=>{GF.cut=8;GF.ct=0;GF.pot={t:0};});}}
  else if(c===8){const P=GF.pot;P.t+=dt;const q=gfPotPos();if(Math.random()<dt*40)GF.spk.push({x:q.x+rnd(-6,6),y:q.y+rnd(-6,6),vx:rnd(-20,20),vy:rnd(-10,30),t:0,max:rnd(.4,.8),col:'255,150,215',r:rnd(2,4)});   /* a pink sparkle trail behind the tumbling bottle */
    if(P.t>=GF_POT_T){GF.pot=null;C3.gf_rd=1;GF.cut=9;GF.ct=0;GF.s0=GF.dr.s;try{sfxSplash();}catch(e){}shake=8;   /* right down its throat: a pink splash */
      const m=rdMouth(GF.dr);GF.spl={x:m.x,y:m.y,t:0};for(let i=0;i<46;i++){const a=rnd(0,TAU),v=rnd(60,260);GF.spk.push({x:m.x,y:m.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:0,max:rnd(.6,1.3),col:i%3?'255,105,180':'255,190,225',r:rnd(3,8)});}}}
  else if(c===9){const u=clamp(GF.ct/1.6,0,1),d=GF.dr;d.s=GF.s0+(.5-GF.s0)*u*u*(3-2*u)+Math.sin(GF.ct*30)*.015*(1-u);   /* it shudders and shrinks */
    if(Math.random()<dt*30)GF.spk.push({x:d.x+rnd(-140,140),y:d.y-rnd(20,220),vx:rnd(-30,30),vy:rnd(-60,-10),t:0,max:rnd(.5,1),col:'255,140,205'});
    if(GF.ct>2&&!GF.c4){GF.c4=1;d.stomp=.5;try{sfxDragonRoar(.8);}catch(e){}talk([['Alma',"Look! It's getting smaller!"],['Winkl',"Aye! But the effects won't last! Take it down while ya can!"]],false,gfRDFight);}}
  else if(c===15){const d=GF.dr;   /* beaten: it shudders, then staggers over under Winkl's platform */
    if(!GF.f1){GF.f1=1;shake=6;try{sfxDragonGrowl();}catch(e){}}
    if(GF.ct<1){d.rot=Math.sin(GF.ct*26)*.03*(1-GF.ct);d.mv=0;}
    else{d.rot=0;const done=gfWalkTo(d,GF_FALL.x,GF_FALL.y,42,dt);if(Math.random()<dt*1.4){d.stomp=.25;shake=4;try{sfxDragonStep();}catch(e){}}if(done||GF.ct>9){d.mv=0;d.face=-1;GF.cut=16;GF.ct=0;GF.s0=d.s;try{sfxDragonRoar(.6);}catch(e){}}}}
  else if(c===16){const d=GF.dr,t=GF.ct;   /* the tonic wears off as it dies: it swells back to its full size, sways, and topples onto its side */
    if(t<1.3){const u=clamp(t/1.1,0,1);d.s=GF.s0+(GF_FALL.s-GF.s0)*u*u*(3-2*u);d.rot=Math.sin(t*18)*.02;if(Math.random()<dt*24)GF.spk.push({x:d.x+rnd(-150,150),y:d.y-rnd(30,260),vx:rnd(-20,20),vy:rnd(-70,-20),t:0,max:rnd(.6,1.1),col:'255,140,205'});}
    else if(t<1.9){d.rot=Math.sin((t-1.3)*9)*.06;}   /* it sways… */
    else if(d){const u=clamp((t-1.9)/.9,0,1);d.rot=-.55*u*u;if(!GF.slain)GF.slain={st:0,a:0};GF.slain.a=clamp((u-.45)/.55,0,1);d.a=1-GF.slain.a;   /* …and goes over, head first */
      if(u>=1&&!GF.f2){GF.f2=1;GF.dr=null;GF.slain.a=1;shake=16;try{sfxDragonStomp();sfxCrumble(.6);sfxRumble(.4,.8);}catch(e){}
        for(let i=0;i<40;i++)GF.spk.push({x:GF_SLAIN.x+rnd(.05,.95)*GF_SLAIN.w,y:GF_SLAIN.base-rnd(0,30),vx:rnd(-90,90),vy:rnd(-120,-20),t:0,max:rnd(.7,1.5),col:'186,160,122',r:rnd(3,7)});}}   /* a great crash and a burst of dust */
    if(GF.f2&&t>3.6){GF.cut=12;GF.ct=0;}}
  else if(c===12){if(GF.ct>.9&&!GF.c5){GF.c5=1;talk([['Lum',"We… we actually beat it!"]],false,()=>{GF.cut=13;GF.ct=0;try{sfxCrumble(.6);sfxRumble(.3,1.5);}catch(e){}});}}
  else if(c===13){const s=GF.slain;s.st=Math.min(1,s.st+dt/3.2);if(Math.random()<dt*14)GF.spk.push({x:GF_SLAIN.x+rnd(.1,.95)*GF_SLAIN.w,y:GF_SLAIN.top+rnd(.2,.8)*GF_SLAIN.w*700/1268,vx:rnd(-20,20),vy:rnd(-40,-10),t:0,max:rnd(.6,1.2),col:'170,165,155'});   /* slowly, it turns to stone */
    if(s.st>=1&&!GF.c6){GF.c6=1;talk([['Winkl',"Would ya look at that… it's gone all to stone!"],['Winkl',"Climb up its back and you'll reach me ladder! Hang on, I'll let out the last of the rope!"]],false,()=>{GF.cut=14;GF.ct=0;});}}
  else if(c===14){if(GF.ct>.3){if(!GF.lad)GF.lad=.001;GF.lad=Math.min(1,GF.lad+dt*.9);if(GF.lad>=1){GF.cut=0;C3.gf_ladder=1;WEVENT.on=false;try{sfxCrumble(.3);}catch(e){}}}}
  else if(c===30){if(GF.ct>.9&&!GF.w1){GF.w1=1;talk([['Winkl',"Oi! Up here!"],['Winkl',"You lot got me out of that cell. Now Winkl's returnin' the favor!"],['Winkl',"I'll help ya escape. Climb up the ladder! Hurry!"]],false,()=>{GF.cut=31;GF.ct=0;try{sfxCrumble(.3);}catch(e){}});}}
  else if(c===31){GF.drop=Math.min(1,GF.drop+dt*1.1);if(GF.drop>=1&&GF.ct>1.3){GF.cut=32;GF.ct=0;}}   /* the rope ladder unrolls… and stops well short of the floor */
  else if(c===32){if(!GF.w2){GF.w2=1;talk([['Lum',"Winkl, we can't reach it! It's far too high."],['Lum',"We need to find something to stand on…"]],false,()=>{C3.gf_wkDrop=1;GF.cut=0;WEVENT.on=false;});}}
  else if(c===20){if(GF.ct>1.2){WEVENT.on=true;lum.vx=lum.vy=0;GF.dr.stomp=.5;shake=8;try{sfxDragonRoar(.8);}catch(e){}GF.cut=21;talk([['Winkl',"It's still small! Go on, finish it!"]],false,gfRDFight);}}}
const GF_BACK=[[928,628],[908,566],[906,505],[952,458],[1002,408],[1032,356]],GF_BACKW=26;   /* the way up the stone dragon's back, from its head to the foot of Winkl's ladder (the designer's line) */
function gfOnBack(x,y){if(DUN.room!==52||typeof C3==='undefined'||!C3.gf_rdBeat||!C3.gf_ladder)return false;for(let i=0;i<GF_BACK.length-1;i++){const [ax,ay]=GF_BACK[i],[bx,by]=GF_BACK[i+1],dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);if(Math.hypot(x-ax-dx*t,y-ay-dy*t)<GF_BACKW)return true;}return false;}
const GF_POT_T=1.7,GF_FALL={x:1060,y:600,s:.78};   /* where the beaten dragon staggers to and topples, and the size it swells back to */   /* how long the tonic takes to fly */
function rdMouth(d){const k=goboK(d.x,d.y)*d.s,w=RD_MAPW*k,h=w*736/993;return {x:d.x+(d.face>0?1:-1)*w*.475,y:d.y-h*.725};}   /* the open mouth in rockdragon_hd (at 45,195 of 993x736), as drawn by drawRockDragonMap */
function gfPotPos(){const u=clamp(GF.pot.t/GF_POT_T,0,1),m=rdMouth(GF.dr),x0=GF_WINKL.x-14,y0=GF_WINKL.y-60;return {x:x0+(m.x-x0)*u,y:y0+(m.y-y0)*u-Math.sin(u*Math.PI)*150};}
function gfThroneDraw(L){
  if(GF.slain){const s=GF.slain,S=GF_SLAIN,h=S.w*700/1268;L.push([C3.gf_ladder?300:S.base,()=>{const a=IMG.rockdragon_slain,b=IMG.rockdragon_slain_stone;ctx.save();ctx.globalAlpha=s.a??1;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(S.x+S.w*.55,S.base+10,S.w*.42,26,0,0,TAU);ctx.fill();
    ctx.globalAlpha=s.a??1;if(ready(a)&&s.st<1)ctx.drawImage(a,S.x,S.top,S.w,h);if(ready(b)&&s.st>0){ctx.globalAlpha=s.st*(s.a??1);ctx.drawImage(b,S.x,S.top,S.w,h);}ctx.restore();}]);}   /* the slain dragon, crossfading to its stone copy */
  if(GF.pot&&GF.dr){const P=GF.pot,{x,y}=gfPotPos();   /* the tonic, tumbling in an arc from Winkl's hand down into its mouth */
    L.push([9e3,()=>{const im=IMG.icon9_bottle_violet;ctx.save();ctx.translate(x,y);ctx.globalAlpha=.45;const g=ctx.createRadialGradient(0,0,0,0,0,40);g.addColorStop(0,'rgba(255,150,215,.9)');g.addColorStop(1,'rgba(255,150,215,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,40,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.rotate(P.t*9);if(ready(im))ctx.drawImage(im,-26,-26,52,52);ctx.restore();}]);}
  if(GF.spl){const S=GF.spl,u=S.t/1.2;L.push([9e3+2,()=>{ctx.save();ctx.globalAlpha=Math.max(0,1-u*1.6)*.8;const g=ctx.createRadialGradient(S.x,S.y,0,S.x,S.y,150);g.addColorStop(0,'rgba(255,170,215,1)');g.addColorStop(1,'rgba(255,120,190,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(S.x,S.y,150,0,TAU);ctx.fill();   /* the pink flash */
    ctx.globalAlpha=Math.max(0,1-u);ctx.strokeStyle='rgba(255,110,185,.9)';ctx.lineWidth=10*(1-u)+2;ctx.beginPath();ctx.ellipse(S.x,S.y,30+u*170,16+u*90,0,0,TAU);ctx.stroke();ctx.lineWidth=5*(1-u)+1;ctx.beginPath();ctx.ellipse(S.x,S.y,14+u*95,8+u*50,0,0,TAU);ctx.stroke();ctx.restore();}]);}   /* splash rings spreading out from its mouth */
  if(GF.spk.length)L.push([9e3+1,()=>{ctx.save();for(const p of GF.spk){ctx.globalAlpha=Math.max(0,1-p.t/p.max);ctx.fillStyle=`rgb(${p.col})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r||3,0,TAU);ctx.fill();}ctx.restore();}]);}

/* the gobo who is speaking: the nearest one in the room still standing (sentries, the cook, the jailer…); the text box sits over him */
function gfSpeakerGobo(){if(SCENE!=='dun'||typeof GF==='undefined'||!GF.gobos)return null;let b=null,bd=1e9;for(const g of GF.gobos){if(g.gone||(g.a??1)<.2)continue;const d=Math.hypot(g.x-lum.x,g.y-lum.y);if(d<bd){bd=d;b=g;}}return b;}
