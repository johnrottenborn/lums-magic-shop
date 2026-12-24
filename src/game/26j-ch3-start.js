/* ---------- Chapter 3 (no name yet): Lum leaves Undinia for Noma ----------
   Starts where Chapter 2 ends, at Sage Luma's altar in the Sanctuary of Water. Sage Luma sends Lum west to King Bramt in Noma and tells her to ask her
   new friends to come. Jak is away ("Gone Fishing"); back at Amroth's home the baby is already a boy who swings a wooden sword, and Amroth asks Lum inside.
   Placeholder lines throughout, for the designer to revise. */
/* the boy (the designer's sheets, masters in art/hq/boy_*): front walk, back walk, side walk and run (facing right), sword swings from the side (facing right),
   front and back, and two back frames holding the sword */
C1ATL.boysw={"cw":224,"ch":252,"rows":{"atk":[0,6],"atkf":[1,6],"atkb":[2,6],"fire":[3,18],"spin":[4,18],"walkb":[5,5],"walk":[6,4],"run":[7,6],"idle":[8,6]}};   /* young Sariel with his sword (tools/art-pipeline/cut_sariel_sword.py): atk/atkf/atkb slashes side (facing right), front and back; fire = the flame combo; spin = a spin attack saved for Chapter 4; walk/run/idle for battle only */
C1ATL.boy={"cw":175,"ch":183,"rows":{"down":[0,6],"up":[1,5],"side":[2,4],"run":[3,6],"swing":[4,6],"swingf":[5,6],"swingb":[6,4],"holdb":[7,2]}};
const BOY_H=80;   /* a little boy beside Lum's 104 */
/* Sariel after the night at Undara's inn (C3.sarielGrown): the designer's sheet of him grown, almost as tall as Lum, his clothes now too small
   (atlas boy2, cut from art/hq/boy2_sheet_original.jpg: down 6, up 5, side walk 4 and run 6 facing right; bottom-aligned at the feet) */
C1ATL.boy2={"cw":160,"ch":224,"rows":{"down":[0,6],"up":[1,5],"side":[2,4],"run":[3,6]}};
const BOY2_H=118;   /* just under Lum's height */
const sarGrown=()=>CH>=3&&typeof C3!=='undefined'&&!!C3.sarielGrown;
const C3={st:0,t:0,title:0,amrIn:0,narr:-1,na:0,card:0,fadeIn:0,camMid:0,boy:{x:0,y:0,face:1,mode:'idle',t:0,ph:0}};
/* where things stand in Amroth's yard (offsets from HOMEX/HOMEY) */
const C3YARD={tree:[1745,1090],amr:[1200,1120],boy:[1130,1135],swing:[1628,1096],cLum:[1590,1112],cAlma:[1696,1100],cAmr:[1738,1192]};   /* the practice tree stands by the east wall, beside the door to the Verdant Forest; the boy swings at it from its front left, in view of the yard */
const c3Pt=p=>[HOMEX+p[0],HOMEY+p[1]];
function startChapter3(noNarr){   /* noNarr (tests): skip the narration and fade, as the chapter started before they were added */
  startChapter2();c2Skip();WB10.st=2;chPlaytestBreezeway();CH=3;
  /* a finished Chapter 2: the rain is over, the ruins are open, Mai is with Lum, Jak has gone home, Amroth stayed with Alma */
  Object.assign(C2,{on:false,joined:0,lumaMet:1,rainDone:1,bvArrived:1,jak:0,jakLeft:1,ruinWay:1,ruinsIn:1,maiGlimpse:1,maiSeen:1,maiJoined:1,done:1,gsnakeBeat:1,wraithBeat:1,vaultGhosts:1,homeMai:1,babyGrow:1,babyN:7,isl:15,title:0});
  learnVenom(true);learnPotency(true);NIGHT.rain=false;
  PARTY_ORDER.length=0;PARTY_ORDER.push('lum');HEROES.lum.hp=HEROES.lum.maxHp;
  {const k=bestCh2Keepsake();if(k)PARTY.lum.charm=k.id;}   // Chapter 3 starts with the best Chapter 2 keepsake equipped
  Object.assign(C3,{st:1,t:0,title:.001,amrIn:0});Object.assign(C3.boy,{mode:'idle',t:0,ph:0});
  GOAL.tag='';GOAL.text='';HINT.goalT=99;SAVEC.finished=0;
  c3Ch2Pickups();
  Object.assign(ALMA,{on:1,sit:1,x:ALMASEAT.x,y:ALMASEAT.y,face:-1,dir:'side',moving:0,baby:0});   // Alma sits in her armchair by the fire until she joins the party
  enterDun(31,742,628,1);lum.dir='side';lum.face=-1;
  {const L=BVNPC.find(n=>n.room===31&&n.name==='Sage Luma');if(L){if(L.x0==null)L.x0=L.x;L.x=638;}}   /* the two stand either side of the altar's middle (x 690) for the opening; she is back in her usual place next time Lum comes in */   /* Lum stands to Sage Luma's right, the two facing each other */
  C3.title=0;C3.narr=0;C3.na=0;C3.fadeIn=0;C3.camMid=690;WCAM.x=C3.camMid;   /* the chapter opens on black narration (C3NARR), then fades in on the two, framed between them */
  WEVENT.on=true;if(noNarr){C3.narr=-1;C3.title=.001;setTimeout(c3LumaOpening,1600);}}
/* Chapter 3's opening narration on black, like Chapter 2's (tap to go on; each line also moves on by itself). Placeholder lines. */
const C3NARR=["At last, the rains that had drowned the southern coast fell silent.",
  "Within the island ruins, the spirit of Mai joined with Lum, awakening a power long forgotten.",
  "Sage Luma could tell her only so much. The rest, she said, lay with King Bramt, ruler of the northern empire across the sea.",
  "And somewhere out in the world, Cosmic remained a prisoner in his own body, held by the demon god Fokalur...",
  "Now, at the Sanctuary of Water, a new morning dawned."];
const c3NarrDur=L=>2.6+L.length*.045;
function c3NarrNext(){if(C3.narr<0||C3.na<.6)return;C3.narr++;C3.na=0;if(C3.narr>=C3NARR.length){C3.narr=-1;C3.card=.001;C3.fadeIn=1;}}   /* then "Chapter 3" on black (C3.card, 3 s), then the fade into the scene and Sage Luma's first line */
function c3NarrStep(dt){if(C3.narr>=0){C3.na+=dt;if(C3.na>c3NarrDur(C3NARR[C3.narr]))c3NarrNext();}else if(C3.card){C3.card+=dt;if(C3.card>3){C3.card=0;setTimeout(c3LumaOpening,1500);}}else if(C3.fadeIn>0)C3.fadeIn=Math.max(0,C3.fadeIn-dt/1.4);}
/* Chapter 2's one-time pickups in Chapter 3: each can still be found only if Lum didn't bring it from Chapter 2 (what she owns decides).
   The Serpent Charm (Hidden Grove stream), the Serpentskin Pouch (the Wraith Lord wakes again over the skeleton), the Taipan Hat (the Ghost
   Serpent rises again for its Copperhead Key, then the vault chest) and the Serpent Tunic (its chest waits in Worldbind room 10). The Snake
   Slippers were a trade and the Chapter 3 merchant no longer offers them. Run after the carry is applied and when a Chapter 3 save loads. */
function c3Ch2Pickups(){const own=id=>BAG.includes(id)||Object.values(PARTY).some(p=>p&&Object.values(p).includes(id));
  C2.serpentCharm=own('serpentcharm')?1:0;
  C2.serpentPouch=C2.wraithBeat=own('serpentpouch')?1:0;
  C2.taipan=C2.gsnakeBeat=own('taipanhat')?1:0;
  if(own('serpentarmor')){WB10.opened=1;WB10.chest=null;}else{WB10.opened=0;WB10.glowOn=1;WB10.glow=1;WB10.chest={x:WB10_CHEST.x,y:WB10_CHEST.y,a:1};}}
/* Sage Luma at the altar */
function c3LumaOpening(){if(C3.st!==1)return;lum.vx=lum.vy=0;lum.state='idle';lum.face=-1;WEVENT.on=true;
  talk([['Sage Luma',"Good morning, Lum. The tide has turned, just as I promised."],
    ['Lum',"Then it's time?"],
    ['Sage Luma',"Yes. Your path leads beyond these shores, across the great sea, to the continent of Noma."],
    ['Lum',"Noma... I've only ever seen it drawn on ancient maps. It feels like a world away."],
    ['Sage Luma',"It is. And the road ahead will not be gentle. Noma is a land of old kingdoms and guarded secrets. Its people may not welcome a stranger."],
    ['Sage Luma',"But somewhere there, you will find King Bramt. He knows the history of Fokalur... perhaps even the means to end his reign of darkness."],
    ['Lum',"Then I'll find him. Whatever it takes to stop that demon god and save Cosmic!"],
    ['Sage Luma',"I believe you will. But, Lum, there is something you must remember. Even the bravest heart was never meant to carry the world alone."],
    ['Sage Luma',"You have found something precious here. Friends who have stood beside you, who have shared in your struggles and come to care for you. Ask them to join you."],
    ['Lum',"I will. I don't think I could say goodbye without asking."],
    ['Sage Luma',"Then go with an open heart, Lum. The world is far greater than the shores you've known... and there are still so many souls waiting to cross your path."],
    ['Lum',"Thank you, Sage Luma. For everything."]],false,()=>{C3.st=2;C3.camMid=0;WEVENT.on=false;hsGoal('Ask your friends to join you on the journey to Noma');});}
function c3LumaTalk(){if(!C3.party)talk([['Sage Luma',"Your friends are waiting, Lum. Do not be afraid to ask them to share the road ahead."],
    ['Sage Luma',"The sea is vast, but you needn't face it alone. Gather your companions, then set your sights on Noma. King Bramt may hold the answers you seek."]]);   /* Chapter 3 (placeholder lines) */
  else talk([['Sage Luma',"Look at you... setting out with good friends at your side. There is strength in that, Lum. More than you may yet understand."],
    ['Sage Luma',"The waters ahead will test you, but remember this: the sea does not divide all things. Sometimes, it brings us exactly where we are meant to be."],
    ['Sage Luma',"Go now. Noma awaits, and so does your destiny."]]);}
/* Amroth's yard: Amroth and the boy outdoors; Lum walking up starts the talk */
function c3HomeActive(){return CH>=3&&C3.st>=2&&!C3.amrIn;}
function c3AmrPos(){return C3.walk?[AMR.x,AMR.y]:c3Pt(C3YARD.amr);}
function updateC3(dt){if(CH<3)return;C3.t+=dt;const b=C3.boy;b.t+=dt;
  if(!b.x){[b.x,b.y]=c3Pt(C3YARD.boy);}
  if(b.mode==='run'){const [tx,ty]=c3Pt(C3YARD.swing),dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy);if(d<3){b.x=tx;b.y=ty;b.mode='practice';b.t=0;b.face=1;}else{const m=Math.min(d,240*dt);b.x+=dx/d*m;b.y+=dy/d*m;b.ph+=m;b.face=dx<0?-1:1;}}
  /* Amroth in the yard, turning to Lum; after the talk he walks to the cottage door and goes in */
  if(SCENE==='thorn'&&inHome()&&!C3.amrIn&&!C3.out&&!C3.party){   /* only before he goes inside: once they come back out together he follows the party */if(C3.walk){if(amrWalk(HOMEX+HOME.cot.x+HOME.cot.door,HOMEY+HOME.cot.y+24,90,dt)){C3.walk=0;C3.amrIn=1;}}
    else{const [x,y]=c3Pt(C3YARD.amr);AMR.x=x;AMR.y=y;AMR.moving=0;AMR.dir='side';AMR.face=lum.x<x?-1:1;}}
  if(SCENE==='thorn'&&inHome()&&C3.st===5&&!C3.out&&!FADE.dir)c3OutsideStart();
  if(C3.lumGo&&SCENE==='thorn')c3LumGoStep(dt);
  if(C3.circ&&SCENE==='thorn')c3CircleStep(dt);
  updateC3Follow(dt);if(b.mode==='idle'&&C3.st>=5)b.face=lum.x<b.x?-1:1;
  if(SCENE==='thorn'&&inHome()&&C3.st===2&&!DLG.active&&!FADE.dir&&!WEVENT.on){const [ax,ay]=c3AmrPos();if(Math.hypot(lum.x-ax,lum.y-ay)<240)c3AmrTalk();}}
function c3AmrTalk(){if(C3.st!==2){if(C3.st===3)talk([['Amroth',"Go on inside, Lum. I'll join you shortly."]]);return;}
  C3.st=3;WEVENT.on=true;lum.state='idle';lum.vx=lum.vy=0;lum.face=lum.x<AMR.x?1:-1;C3.boy.mode='show';C3.boy.t=0;
  const [bx,by]=c3Pt(C3YARD.boy);C3.lumGo={x:bx-78,y:by+4};}   /* a little cutscene: Lum walks up to the left of Sariel, turns to face Amroth, then they talk (c3LumGoStep) */
function lumWalkTo(x,y,sp,dt){const dx=x-lum.x,dy=y-lum.y,L=Math.hypot(dx,dy);lum.vx=lum.vy=0;
  if(L>3){const m=Math.min(L,sp*dt);lum.x+=dx/L*m;lum.y+=dy/L*m;lum.state='walk';lum.dir=Math.abs(dx)>=Math.abs(dy)?'side':dy<0?'up':'down';if(Math.abs(dx)>1)lum.face=dx<0?-1:1;return false;}
  lum.x=x;lum.y=y;lum.state='idle';return true;}
function c3LumGoStep(dt){const G=C3.lumGo;if(!G)return;const dx=G.x-lum.x,dy=G.y-lum.y,L=Math.hypot(dx,dy);lum.vx=lum.vy=0;
  if(L>3){const m=Math.min(L,150*dt);lum.x+=dx/L*m;lum.y+=dy/L*m;lum.cwS=150;lum.cwT=T;lum.state='walk';lum.dir=Math.abs(dx)>=Math.abs(dy)?'side':dy<0?'up':'down';if(Math.abs(dx)>1)lum.face=dx<0?-1:1;return;}
  lum.x=G.x;lum.y=G.y;lum.state='idle';lum.dir='side';lum.face=1;C3.lumGo=null;c3AmrLines();}
function c3AmrLines(){
  talk([['Amroth',"Lum! Welcome back."],
    ['Lum',"Is that... the baby?"],
    ['Amroth',"Aye. Sariel. That's the name Alma chose for him. We wanted you to be the first to know."],
    ['Lum',"Sariel... what a beautiful name."],
    ['Amroth',"And look at him now! Walking about as though he's been doing it all his life."],
    ['Amroth',"He's taken quite a liking to that wooden sword, too. Watch this!"],
    ['Amroth',"Would you believe he's already better with a blade than I am? And I've guarded the Worldbind Gate for twenty years!"],
    ['Amroth',"There's something remarkable about that boy. I've never seen the like."],
    ['Amroth',"Come inside, Lum. There's something I'd like to discuss with you. Best leave this little warrior to his training."],
    ['Amroth',"Sariel! Back to your practice. Fifty more swings! And mind your footwork."]],false,()=>{
      C3.boy.mode='run';C3.boy.t=0;C3.walk=1;WEVENT.on=false;hsGoal('Speak with Amroth inside');});}
/* inside, beside Alma's chair: what he tells Lum is still to be written with the designer */
function c3AmrInside(){lum.state='idle';lum.vx=lum.vy=0;lum.face=lum.x<AMR.x?1:-1;
  if(C3.st>=5){talk([['Amroth',"Did you hear that?! Come, Lum! Quickly!"]]);return;}
  if(C3.st!==3){talk([['Amroth',"Rest a moment, Lum. There's something I've been meaning to discuss with you."]]);return;}
  C3.st=4;WEVENT.on=true;
  talk([['Amroth',"Lum... there's something about that boy I cannot explain."],
    ['Amroth',"Just days ago, he was a helpless babe. Now he's walking and swinging a sword as though he'd trained for years."],
    ['Amroth',"I've seen my share of strange things guarding the Worldbind Gate. But this... I cannot shake the feeling there's more to him than we know."],
    ['Alma',"Amroth, there is only kindness in his eyes."],
    ['Amroth',"Aye... I see it, Alma. There's not a wicked bone in that little body."],
    ['Amroth',"Still, I've never heard of a child growing so quickly."],
    ['Lum',"I met your sister, Alma. Sage Luma."],
    ['Alma',"You did? Oh, how is she? It's been far too long."],
    ['Lum',"She's well. She says my path leads across the sea to Noma. I must find King Bramt. He may know how to stop Fokalur."],
    ['Alma',"All the way to Noma? That's a long journey, Lum. And a dangerous one."],
    ['Amroth',"Then you shouldn't have to make it alone. We can follow the river to Undara Harbor. It's the safest way to reach the coast."],
    ['Alma',"The river will carry us almost to the port. And besides, I'd rather see you off myself than have you disappear over the horizon without a proper goodbye."],
    ['Amroth',"Ha! It's been years since I've seen the open sea. Perhaps it's time I stretched my legs beyond that old gate."]],false,c3Commotion);}
/* a crash outside: the boy has felled the trees */
function c3Commotion(){C3.felled=1;try{sfxCrumble();setTimeout(()=>{try{sfxCrumble();}catch(e){}},380);setTimeout(()=>{try{sfxCrumble();}catch(e){}},760);}catch(e){}if(typeof shake!=='undefined')shake=14;
  setTimeout(()=>talk([['Amroth',"What in the heavens was that?!"],['Alma',"Sariel! Quick!"]],false,()=>{C3.st=5;WEVENT.on=false;hsGoal('See what happened outside');}),1100);}
function c3AlmaTalk(){if(C3.st===3)talk([['Alma',"Amroth has something he'd like to discuss with you, dear. Go on. I'll be right here."]]);else if(C3.st>=5&&C3.st<7)talk([['Alma',"Quickly, Lum! Something's happened outside!"]]);else talk([['Alma',"Sariel is a blessing, Lum. Whatever mysteries surround him, I know there's goodness in his heart."]]);}
/* outside again: Amroth and Alma come out with Lum and see what he has done */
function c3OutsideStart(){if(C3.st!==5||C3.out)return;C3.out=1;C3.amrIn=0;HST.amrOut=0;ALMA.on=0;
  const dx=lum.x,dy=lum.y;lum.alpha=0;AMR.x=dx;AMR.y=dy;AMR.dir='down';AMR.face=1;AMR.moving=0;AMR.a=0;Object.assign(ALMF,{x:dx,y:dy,dir:'down',moving:0,face:1,on:1,a:0,ltx:null});lum.dir='down';   /* Alma and Amroth wait unseen inside the door */
  const b=C3.boy;b.mode='idle';[b.x,b.y]=c3Pt([C3YARD.swing[0]+20,C3YARD.swing[1]+40]);
  WEVENT.on=true;lum.state='idle';lum.vx=lum.vy=0;
  /* a little cutscene: Lum, then Alma, then Amroth come out of the front door one after another, step down off the doorstep and walk over to stand round Sariel and the fallen trees, then talk (c3CircleStep) */
  const mid=[dx+45,dy+121];C3.circ={t:0,lum:c3Pt(C3YARD.cLum),alma:c3Pt(C3YARD.cAlma),amr:c3Pt(C3YARD.cAmr),mid,door:[dx,dy],gone:{lum:0,alma:0,amr:0}};}
const C3_OUT_T={lum:.25,alma:1.15,amr:2.05};   /* when each comes through the door */
function c3CircleStep(dt){const C=C3.circ;if(!C)return;C.t+=dt;const b=C3.boy;
  const fade=k=>clamp((C.t-C3_OUT_T[k])/.35,0,1),leg=k=>C.gone[k]?C[k]:C.mid;   /* first down off the doorstep, then over to their spot */
  let l=false,m=false,a=false;
  lum.alpha=fade('lum');if(C.t<C3_OUT_T.lum){lum.state='idle';}else{const [x,y]=leg('lum');const r=lumWalkTo(x,y,130,dt);if(r&&!C.gone.lum)C.gone.lum=1;else l=r&&C.gone.lum;}
  ALMF.a=fade('alma');if(C.t<C3_OUT_T.alma){ALMF.moving=0;ALMF.ltx=null;}else{const [x,y]=leg('alma'),d=Math.hypot(ALMF.x-x,ALMF.y-y);if(d<3){if(!C.gone.alma){C.gone.alma=1;ALMF.ltx=null;}else{a=true;ALMF.moving=0;}}else stepTo(ALMF,x,y,125,dt);}
  AMR.a=fade('amr');if(C.t<C3_OUT_T.amr)AMR.moving=0;else{const [x,y]=leg('amr'),r=amrWalk(x,y,125,dt);if(r&&!C.gone.amr)C.gone.amr=1;else m=r&&C.gone.amr;}
  if(!(l&&m&&a)&&C.t<14)return;ALMF.a=1;AMR.a=1;lum.alpha=1;
  C3.circ=null;for(const F of [AMR,ALMF]){F.moving=0;F.dir='side';F.face=F.x<b.x?1:-1;}lum.dir='side';lum.face=lum.x<b.x?1:-1;b.face=-1;
  setTimeout(()=>talk([['Lum',"Oh... my goodness."],
    ['Amroth',"Those trees... He brought them down with a wooden sword."],
    ['Alma',"Sariel! Oh, darling, are you hurt?!"],
    ['Sariel',"Hyah!"],
    ['Amroth',"Ha...! Well, I've seen grown men struggle to fell a tree with an axe."],
    ['Amroth',"There's something extraordinary about you, Sariel!"],
    ['Alma',"He's all right, Amroth. That's what matters."],
    ['Amroth',"Aye. And whatever this means, we'll face it together."],
    ['Amroth',"Lum, I've made up my mind. We're coming with you. I won't have you facing the unknown alone. And Sariel... well, I think the world has a few things in store for this boy."],
    ['Alma',"Then it's settled. We'll follow the river to Undara Harbor, together."],
    ['Amroth',"Best gather your things. It seems we've got a journey ahead of us!"]],false,c3PartyJoins),400);}
function c3PartyJoins(){C3.st=7;WEVENT.on=false;C3.party=1;
  PARTY_ORDER.length=0;PARTY_ORDER.push('lum','amroth','alma','spar');for(const id of PARTY_ORDER){syncMaxHp(id);HEROES[id].hp=HEROES[id].maxHp;}
  PARTY.spar.main='woodsword';   /* his wooden sword: +1 ATK, as strong as Amroth with his */
  C2.joined=1;resetAmrFollow();c3ResetFollow();C3.boy.mode='follow';hsGoal('Set out for the river with your companions');}
/* Alma and the boy follow Lum on the map, further back along the same trail as Amroth */
const ALMF={x:0,y:0,dir:'down',face:1,moving:0,ph:0,on:0};
function c3ResetFollow(){Object.assign(ALMF,{x:lum.x,y:lum.y,moving:0,face:lum.face});const b=C3.boy;b.x=lum.x;b.y=lum.y;}
function trailPt(dist){let acc=0,px=lum.x,py=lum.y;for(let i=AMRCRUMB.length-1;i>=0;i--){const [cx,cy]=AMRCRUMB[i],s=Math.hypot(cx-px,cy-py);if(acc+s>=dist){const t=s>0?(dist-acc)/s:0;return [px+(cx-px)*t,py+(cy-py)*t];}acc+=s;px=cx;py=cy;}return null;}   /* the exact point that far back along Lum's trail, sliding smoothly between breadcrumbs (it used to hop crumb to crumb, so followers walked in stop-start jerks) */
function stepTo(F,tx,ty,sp,dt){const dx=tx-F.x,dy=ty-F.y,d=Math.hypot(dx,dy),tmv=F.ltx==null?0:Math.hypot(tx-F.ltx,ty-F.lty);F.ltx=tx;F.lty=ty;
  if(d<2&&tmv<.25){F.stillT=(F.stillT||0)+dt;if(F.stillT>.18)F.moving=0;return;}if(d<.05){F.ph+=tmv;F.moving=1;F.stillT=0;return;}   /* a follower keeps its walk going while its target is still moving, even when it is right on it */   /* a follower who has just caught up keeps walking a moment, so it never flickers between its walk and its standing pose */
  const m=Math.min(d,sp*dt);followMove(F,dx/d*m,dy/d*m);F.ph+=m;const was=F.moving;F.moving=1;F.stillT=0;
  const nd=Math.abs(dy)>Math.abs(dx)*1.2?(dy>0?'down':'up'):'side';
  if(nd!==F.dir&&was){F.dirT=(F.dirT||0)+dt;if(F.dirT>=.16){F.dir=nd;F.dirT=0;}}else{F.dir=nd;F.dirT=0;}   /* the view only turns once the new direction has held a moment, so diagonals don't flip between side and front */
  if(F.dir==='side'&&Math.abs(dx)>.5)F.face=dx<0?-1:1;}
function updateC3Follow(dt){if(!C3.party||(SCENE!=='thorn'&&SCENE!=='dun')||(typeof UHBOARD!=='undefined'&&UHBOARD.on&&UHBOARD.line)||(typeof GF!=='undefined'&&GF.ln))return;   /* the barracks scene places the party itself (GF.ln) */
  if(typeof UHMORN!=='undefined'&&UHMORN.on){if(UHMORN.st&&!DLG.active&&UHMORN.talked)UHMORN.on=0;else{if(DLG.active)UHMORN.talked=1;return;}}if(AMRCRUMB.length>80)return;
  for(const [F,dist] of [[ALMF,118],[C3.boy,170]]){const p=trailPt(dist);if(!p){F.moving=0;continue;}const d=Math.hypot(p[0]-F.x,p[1]-F.y);stepTo(F,p[0],p[1],Math.min(260,70+d*3),dt);}}
function drawAlmaOW(k,al=1){const F=ALMF,an=F.moving?(F.dir==='side'?'side':F.dir):(F.dir==='up'?'up':F.dir==='side'?'side':'idle'),n=C1ATL.alma.rows[an][1],fi=F.moving?Math.floor(F.ph/16)%n:stF('alma',an);
  ctx.save();ctx.translate(F.x,F.y);ctx.scale(k,k);ctx.fillStyle='rgba(10,10,20,.25)';ctx.beginPath();ctx.ellipse(0,2,26,8,0,0,TAU);ctx.fill();c1Frame(ctx,'alma',an,fi,0,0,ALMA_H,an==='side'&&F.face<0,al,0);ctx.restore();}
function c3DunProps(L){if(!C3.party||CH<3)return;const ka=dunH(ALMF.y,ALMF.x)/151,kb=dunH(C3.boy.y,C3.boy.x)/151;L.push([ALMF.y-2,()=>drawAlmaOW(ka)]);L.push([C3.boy.y-3,()=>{ctx.save();ctx.translate(C3.boy.x,C3.boy.y);ctx.scale(kb,kb);ctx.translate(-C3.boy.x,-C3.boy.y);drawBoyOW();ctx.restore();}]);}
function c3BoyTalk(){const b=C3.boy;b.face=lum.x<b.x?-1:1;talk([['Lum',"Hello, Sariel! You've grown so much!"],['Sariel',"Hyah! Hyah!"]],false,()=>{if(b.mode==='practice')b.face=1;});}   /* he turns to Lum while they talk, then back to his tree */
/* the practice tree and the boy, sorted into the Stranglethorn draw list (22) */
const C3TREES=[[1745,1090,240,0],[1680,1050,215,1],[1790,1150,225,0]];   /* the practice tree and two neighbours; the boy fells all three */
function c3Props(L){if(CH<3)return;
  if(inHome())for(const [x,y,w,f] of C3TREES){const [tx,ty]=c3Pt([x,y]);if(C3.felled)L.push([ty-420,{t:'c3fell',x:tx,y:ty,w,f}]);else L.push([ty,{t:'tree',img:'hfir',x:tx,y:ty,w,base:.95,flip:!!f,solid:1,keep:1}]);}
  if(inHome()||C3.party)L.push([C3.boy.y-2,{t:'c3boy'}]);
  if(ALMF.on||C3.party)L.push([ALMF.y-1,{t:'c3alma'}]);}
/* a felled fir: a stump, and the tree lying on the grass beside it */
function drawFelled(o){const im=IMG.hfir;if(!ready(im))return;const w=o.w*.82,h=w*im.naturalHeight/im.naturalWidth,dir=o.f?1:-1;
  ctx.save();ctx.translate(o.x+dir*14,o.y+6);ctx.rotate(dir*1.42);ctx.globalAlpha=.97;ctx.drawImage(im,-w/2,-h*.95,w,h);ctx.restore();
  ctx.save();ctx.fillStyle='rgba(10,10,20,.25)';ctx.beginPath();ctx.ellipse(o.x,o.y+3,22,7,0,0,TAU);ctx.fill();ctx.fillStyle='#6a4a30';ctx.fillRect(o.x-12,o.y-18,24,20);
  ctx.fillStyle='#c8a070';ctx.beginPath();ctx.ellipse(o.x,o.y-18,12,4.5,0,0,TAU);ctx.fill();ctx.strokeStyle='rgba(120,80,40,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(o.x,o.y-18,7,2.6,0,0,TAU);ctx.stroke();ctx.restore();}
function drawBoyOW(){const b=C3.boy;let an='down',i=0;const fps=9;
  if(b.mode==='follow'){an=b.moving?(b.dir==='side'?'run':b.dir==='up'?'up':'down'):(b.dir==='up'?'up':b.dir==='side'?'side':'down');i=b.moving?Math.floor(b.ph/(an==='run'?14:16))%C1ATL[sarGrown()?'boy2':'boy'].rows[an][1]:stF(sarGrown()?'boy2':'boy',an);}
  else if(b.mode==='run'){an='run';i=Math.floor(b.ph/14)%6;}
  else if(b.mode==='show'){an='swingf';i=Math.floor(b.t*fps)%6;}   /* showing off with the sword, facing Lum */
  else if(b.mode==='practice'){const c=b.t%1.3;an='swing';i=c<6/fps?Math.floor(c*fps):0;}   /* a swing at the tree, a breath, another */
  else{an='down';i=stF(sarGrown()?'boy2':'boy','down');}
  ctx.save();ctx.fillStyle='rgba(10,10,20,.25)';ctx.beginPath();ctx.ellipse(b.x,b.y,18,6,0,0,TAU);ctx.fill();ctx.restore();
  if(sarGrown()){const a2=C1ATL.boy2.rows[an]?an:'down';c1Frame(ctx,'boy2',a2,a2===an?i:0,b.x,b.y,BOY2_H,(a2==='run'||a2==='side')&&b.face<0,1,0);return;}   /* grown: no sword-swing art yet, so he stands */
  c1Frame(ctx,'boy',an,i,b.x,b.y,BOY_H,(an==='swing'||an==='run'||an==='side')&&b.face<0,1,0);}
THINT.push({get x(){return C3.boy.x;},get y(){return C3.boy.y+8;},get reach(){return CH>=3&&inHome()&&C3.boy.mode==='practice'&&!C3.felled&&!DLG.active?80:0;},onInteract:c3BoyTalk});
/* the chapter's title band as it opens (no subtitle) */
function drawC3UI(){if(CH<3)return;
  if(C3.narr>=0||C3.card||C3.fadeIn>0){c3NarrStep(1/60);ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);
    if(C3.narr>=0){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);const L=C3NARR[C3.narr],dur=c3NarrDur(L),a=Math.min(1,C3.na*1.5,Math.max(0,(dur-C3.na)*1.6));
      ctx.globalAlpha=a;ctx.fillStyle='#e9dfc8';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='italic 18px Alegreya, Georgia, serif';
      const words=L.split(' '),lines=[];let cur='';const mw=Math.min(W-60,520);for(const w of words){const tt=cur?cur+' '+w:w;if(ctx.measureText(tt).width>mw){lines.push(cur);cur=w;}else cur=tt;}lines.push(cur);
      lines.forEach((l,i)=>ctx.fillText(l,W/2,H*.45+(i-(lines.length-1)/2)*28));ctx.globalAlpha=.4;ctx.font='12px Alegreya, Georgia, serif';ctx.fillText('tap to continue',W/2,H-40);}
    else if(C3.card){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);const t=C3.card;ctx.globalAlpha=Math.max(0,Math.min(1,t*1.4,(3-t)*1.6));ctx.fillStyle='#f3e6c8';ctx.textAlign='center';ctx.textBaseline='alphabetic';
      ctx.font=`600 ${Math.round(Math.min(40,W/9))}px "Alegreya SC", Georgia, serif`;ctx.fillText('Chapter 3',W/2,H*.46);ctx.fillStyle='rgba(196,154,78,.8)';ctx.fillRect(W/2-46,H*.46+20,92,1.5);}
    else{ctx.fillStyle=`rgba(0,0,0,${C3.fadeIn})`;ctx.fillRect(0,0,W,H);}
    ctx.restore();if(C3.narr>=0||C3.card)return;}
  if(!C3.title)return;C3.title+=1/60;const t=C3.title;if(t>5){C3.title=0;return;}const a=Math.min(1,t*1.2,(5-t)*1.2);
  ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=a;ctx.fillStyle='rgba(20,14,30,.55)';ctx.fillRect(0,H*.3-46,W,92);ctx.textAlign='center';ctx.fillStyle='#f6ecd8';
  ctx.font=`600 ${Math.round(Math.min(34,W/11))}px Georgia,serif`;ctx.fillText('Chapter 3',W/2,H*.3+12);ctx.restore();}

/* ---- Alma in the party: a healer ---- */
HEROES.alma={id:'alma',name:'Alma',hp:16,maxHp:16,base:{atk:1,def:1,mag:3,spd:2}};
PARTY.alma={main:null,off:null,head:null,chest:null,boots:null,charm:null};
HCOL.alma='#3f8a86';HSUB.alma="Amroth's wife  ·  healer";HCOMBO.alma='Mending Tide';FACEIMG.alma='face_alma';
Object.defineProperty(FACEIMG,'spar',{get(){return CH>=3?(sarGrown()?'face_boy2':'face_boy'):'face_spar';},enumerable:true});   /* from Chapter 3 Spar is the boy */
Object.defineProperty(HSUB,'spar',{get(){return CH>=3?"A boy who grows too fast  ·  wooden sword":"Young swordsman  ·  fire blade";},enumerable:true});
/* from Chapter 3 the boy is Sariel (Alma's name for him; his true identity comes out later): no fire, a wooden sword, Amroth's strength and a multi-hit combo Amroth taught him */
Object.defineProperty(HEROES.spar,'name',{get(){return CH>=3?'Sariel':'Spar';},set(){},enumerable:true});
/* young Sariel's combo is Cub's Fury (cubFinish below); once grown at the Undara inn it is Blazing Edge, the flaming sweep (the 'sflame' phase in 11) */
{const D=MOVEDESC.spar;MOVEDESC.spar={get atk(){return CH>=3?"A swing of his wooden sword, as strong as Amroth's.":D.atk;},get combo(){return CH>=3?"Five rapid strikes Amroth taught him (tap as each ring meets the star), then Amroth steps in with one heavy blow.":D.combo;}};}
MOVEDESC.alma={atk:"Roots and thorny vines burst up under one foe (her magic, the same from either row). A well-timed tap hits harder.",combo:"A wave of healing water washes over the whole party and cures poison."};
const MENU_OPTS_AL=[['heal','Heal'],['bonk','Attack'],['items','Items'],['run','Run']]   /* Bless (['bless','Bless'], ALMA_BLESS) is saved for later: the code stays, it just isn't offered */,MENU_OPTS_ALB=[['burst','Mending Tide'],...MENU_OPTS_AL];
/* ---------- Alma's battle kit ----------
   Heal: pick a friend, then a ring closes over them; tap as it meets the star. Heals more the more hurt they are; a perfect tap heals half again
   and Shelters them (their next hit is halved). Bless: Renew (2 HP at the start of each round), Ward (take less damage) or Vigor (+2 damage),
   each for 3 rounds, Cleanse (cures poison, +3 HP), or Revive a fallen friend. Attack: roots and vines from the ground under a foe (MAG, ranged).
   Alma's Grace: once a battle, while she stands, a friend who would fall is left on 1 HP. Amroth and Alma: her heals and blessings on him earn
   him a combo star, and his perfect guards mend her a little. Every heal or blessing earns her a combo star. */
const ALMA_BLESS=[['renew','Renew','icon21_wand_leaf','Heals 2 HP at the start of each round, for 3 rounds'],['ward','Ward','icon16_crystal_swirl','Takes less damage for 3 rounds'],
  ['vigor','Vigor','icon21_wand_star','Hits deal 2 more damage for 3 rounds'],['cleanse','Cleanse','icon9_bottle_crystal','Cures poison and mends 3 HP']];
const almaUp=()=>BATTLE.heroes.find(h=>h.id==='alma'&&!h.ko);
function almaStar(tg){C1.comboAl=Math.min(COMBO_MAX,(C1.comboAl||0)+1);const a=BATTLE.heroes.find(h=>h.id==='alma');if(C1.comboAl===COMBO_MAX&&a)setTimeout(()=>{if(BATTLE.on)pop(a.x,a.y-230*bS(),'Mending Tide ready!','nice');},500);
  if(tg&&tg.id==='amroth'&&(C1.comboA||0)<COMBO_MAX){C1.comboA=(C1.comboA||0)+1;pop(tg.x+50*bS(),tg.y-205*bS(),'Combo +1','nice');if(C1.comboA===COMBO_MAX)setTimeout(()=>{if(BATTLE.on)pop(tg.x,tg.y-235*bS(),"Lion's Fury ready!",'nice');},600);}}   /* her care for Amroth fuels his Lion's Fury */
/* Heal: the target is chosen, then the ring */
function almaHeal(i){const B=BATTLE;B.hr={i,done:false,nice:false};B.phase='hring';B.t=0;B.windD=.95;}
function almaRingPress(){const B=BATTLE;if(B.phase!=='hring'||!B.hr||B.hr.done)return false;B.hr.done=true;const w=B.t/B.windD;B.hr.nice=w>.8&&w<=1.02;return true;}
function almaRingUpdate(){const B=BATTLE,r=B.hr;if(!(B.t>=B.windD+.08||(r.done&&B.t>=B.windD)))return;const h=B.heroes[r.i],st=heroStats('alma'),H_=HEROES[h.id],miss=(H_.maxHp-H_.hp)/H_.maxHp;
  let n=Math.round((2+st.mag+Math.floor(Math.random()*3))*(1+miss));if(r.nice){n=Math.round(n*1.5);h.shelter=1;STATS.nice++;}n=Math.min(H_.maxHp-H_.hp,n);H_.hp+=n;
  pop(h.x,h.y-150*bS(),n>0?'+'+n:'Full health','heal');if(r.nice){pop(h.x-40*bS(),h.y-200*bS(),'Sheltered!','nice');shake=4;}
  B.fx.push({k:'healglow',x:h.x,y:h.y,t:0,max:1});try{sfxNice();}catch(e){}almaStar(h);B.phase='pause';B.t=0;B.after='nextHero';}
function drawHealRing(){const B=BATTLE;if(B.phase!=='hring'||!B.hr)return;const S=bS(),h=B.heroes[B.hr.i],cx=h.x+h.ox,cy=h.y+h.oy-80*S,w=B.t/B.windD,r=Math.max(18*S,(1-w)*110*S+18*S),on=w>.8&&w<=1.02;
  ctx.save();ctx.strokeStyle=`rgba(170,255,215,${(.4+.6*Math.min(1,w)).toFixed(3)})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);ctx.stroke();drawGlow(ctx,cx,cy,on?40*S:24*S,'150,240,200',on?.9:.4);
  ctx.fillStyle=on?'#f2fff6':'#8fdcb0';ctx.beginPath();for(let k=0;k<10;k++){const a=k/10*TAU-Math.PI/2,q=k%2?7*S:16*S;ctx.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q);}ctx.closePath();ctx.fill();ctx.restore();
  tutText(tw('Tap as the ring meets the star for a stronger heal','Press Space as the ring meets the star for a stronger heal'));}
/* Bless: the list, then (except Revive) pick a friend */
function almaBlessOpts(){const B=BATTLE,L=ALMA_BLESS.map(([k,name,icon,short])=>({k,name,icon,short}));for(const h of B.heroes)if(h.ko&&!h.stone)L.push({k:'revive',name:'Revive '+HEROES[h.id].name,icon:'icon16_wisp_lantern',short:'Brings a fallen friend back with a third of their health',h});return L;}
function almaBlessPick(o){const B=BATTLE;if(o.k==='revive'){almaBless('revive',B.heroes.indexOf(o.h));return;}B.phase='tpick';B.tpFor='bless:'+o.k;const al=B.heroes.map((h,i)=>i).filter(i=>!B.heroes[i].ko);B.tpick=al.find(i=>B.heroes[i].poison>0&&o.k==='cleanse')??al[0];}
function almaBless(k,i){const B=BATTLE,S=bS(),h=B.heroes[i],H_=HEROES[h.id];
  if(k==='renew'){h.renew=3;pop(h.x,h.y-170*S,'Renew','nice');}
  if(k==='ward'){h.ward=3;pop(h.x,h.y-170*S,'Ward','nice');}
  if(k==='vigor'){h.vigor=3;pop(h.x,h.y-170*S,'Vigor','nice');}
  if(k==='cleanse'){h.poison=0;h.chill=0;const n=Math.min(H_.maxHp-H_.hp,3);H_.hp+=n;pop(h.x,h.y-170*S,'Cleansed','nice');if(n)pop(h.x,h.y-130*S,'+'+n,'heal');}
  if(k==='revive'){h.ko=0;h.koT=0;h.burn=0;h.poison=0;H_.hp=Math.max(1,Math.ceil(H_.maxHp/3));pop(h.x,h.y-170*S,'Revived!','nice');pop(h.x,h.y-130*S,'+'+H_.hp,'heal');}
  B.fx.push({k:'healglow',x:h.x,y:h.y,t:0,max:1.1});B.fx.push({k:'flash',x:h.x+h.ox,y:h.y-80*S,r:130*S,col:k==='ward'?'160,200,255':k==='vigor'?'255,200,120':'170,255,210',t:0,max:.6,soft:1});
  try{sfxNice();}catch(e){}almaStar(h);B.phase='pause';B.t=0;B.after='nextHero';}
function drawBlessMenu(){const B=BATTLE;if(B.phase!=='blessings')return;const L=almaBlessOpts(),w=Math.min(W-40,320),x=(W-w)/2,h_=L.length*46+70,y=Math.min(H*.5,H-h_-20);B.itemHits=[];
  ctx.save();ctx.fillStyle='rgba(20,10,10,.3)';rr(x+2,y+4,w,h_,14);ctx.fill();ctx.fillStyle='#f6ecd2';rr(x,y,w,h_,14);ctx.fill();ctx.strokeStyle='#c49a4e';ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle='#6a4a28';ctx.font='700 14px "Alegreya SC", Georgia, serif';ctx.textAlign='center';ctx.fillText("Alma's Blessings",W/2,y+26);
  L.forEach((o,i)=>{const yy=y+40+i*46;ctx.fillStyle='rgba(120,86,40,.12)';rr(x+12,yy,w-24,40,10);ctx.fill();if(!TOUCHUI()&&i===(B.itemSel||0)){ctx.strokeStyle='#e0a83a';ctx.lineWidth=2;ctx.stroke();}
    const im=IMG[o.icon];if(ready(im))ctx.drawImage(im,x+21,yy+7,26,26);ctx.fillStyle='#4a3420';ctx.textAlign='left';ctx.font='700 14px "Alegreya SC", Georgia, serif';ctx.fillText(o.name,x+58,yy+18);ctx.font='italic 12px Alegreya, Georgia, serif';ctx.fillStyle='#7a6040';ctx.fillText(o.short,x+58,yy+33);
    B.itemHits.push({x:x+12,y:yy,w:w-24,h:40,act:()=>almaBlessPick(o)});});
  ctx.font='italic 12px Alegreya, Georgia, serif';ctx.fillStyle='#8a7050';ctx.textAlign='center';ctx.fillText(tw('tap outside to go back','click outside or press Esc to go back'),W/2,y+h_-12);ctx.restore();}
/* blessings tick down at the start of each round; Renew mends 2 */
function almaRoundTick(){const B=BATTLE;for(const h of B.heroes){if(h.ko){h.renew=h.ward=h.vigor=0;continue;}if(h.renew>0){h.renew--;const H_=HEROES[h.id],n=Math.min(2,H_.maxHp-H_.hp);if(n){H_.hp+=n;pop(h.x,h.y-150*bS(),'+'+n,'heal');}}if(h.ward>0)h.ward--;if(h.vigor>0)h.vigor--;}}
/* damage taken: Shelter halves one hit, Ward takes off a third */
function almaShield(h,dmg){if(dmg<=0)return dmg;if(h.shelter){h.shelter=0;dmg=Math.ceil(dmg/2);}if(h.ward>0)dmg=Math.max(1,Math.round(dmg*.67));return dmg;}
/* damage dealt: Vigor adds 2 to the hero's own strikes */
function almaVigor(){const B=BATTLE,h=B.heroes[B.cur];return h&&h.vigor>0&&B.phase==='bonkWind'?2:0;}
/* Alma's Grace: once a battle, while she stands, a friend who would fall is left on 1 HP */
function almaGrace(h){const B=BATTLE;if(B.graceUsed)return false;const a=B.heroes.find(o=>o.id==='alma');if(!a||(a.ko&&a!==h))return false;B.graceUsed=1;HEROES[h.id].hp=1;
  pop(h.x,h.y-200*bS(),"Alma's Grace!",'nice');B.fx.push({k:'healglow',x:h.x,y:h.y,t:0,max:1.2});B.fx.push({k:'flash',x:h.x+h.ox,y:h.y-80*bS(),r:160*bS(),col:'190,255,220',t:0,max:.7,soft:1});return true;}
/* Amroth's perfect guard mends Alma a little */
function almaLinkGuard(tg){if(tg.id!=='amroth')return;const a=almaUp();if(!a)return;const H_=HEROES.alma,n=Math.min(2,H_.maxHp-H_.hp);if(n){H_.hp+=n;pop(a.x,a.y-150*bS(),'+'+n,'heal');B_glow(a);}}
function B_glow(h){BATTLE.fx.push({k:'healglow',x:h.x,y:h.y,t:0,max:.8});}
/* her Attack: roots and thorny vines burst up under the foe; a perfect tap hits harder */
function almaRoots(h,f,c){const st=heroStats('alma'),S=bS(),c_=foeCenter(f),dmg=Math.max(1,st.mag+(c.nice?2:0)+almaVigor()-(f.def||0));
  for(let i=0;i<16;i++)BATTLE.fx.push({k:'leaf',x:c_.x+rnd(-40,40)*S,y:c_.bot-rnd(0,20)*S,vx:rnd(-80,80)*S,vy:-rnd(140,260)*S,rot:rnd(0,TAU),vr:rnd(-6,6),s:rnd(5,9)*S,t:0,max:rnd(.6,1)});
  BATTLE.fx.push({k:'flash',x:c_.x,y:c_.bot-30*S,r:140*S,col:'120,200,110',t:0,max:.5,soft:1});hurtFoe(f,dmg,c.nice);}   /* no entangling: the designer took the hold (and its label) out */

function almaTide(){const B=BATTLE,st=heroStats('alma');C1.comboAl=0;for(const h of B.heroes){if(h.ko)continue;const H_=HEROES[h.id],n=Math.min(H_.maxHp-H_.hp,5+st.mag);H_.hp+=n;h.poison=0;pop(h.x,h.y-150*bS(),'+'+n,'heal');B.fx.push({k:'healglow',x:h.x,y:h.y,t:0,max:1.2});}
  try{sfxNice();}catch(e){}B.phase='pause';B.t=0;B.after='nextHero';}
/* in battle: Alma stands side-on facing the foes, glows while she heals, and steps in for an attack; Spar in Chapter 3 is the boy with his wooden sword */
function drawBattleAlma(h){const S=bS(),B=BATTLE,x=h.x+h.ox,y=h.y+h.oy,me=B.heroes[B.cur]===h,ph=B.phase;let an='side',fi=3,flip=false;
  if(me&&(ph==='bonkRun'||ph==='bonkBack'||ph==='run'||ph==='fled')){an='side';fi=Math.floor(B.t*10)%4;flip=ph!=='bonkRun';}
  const glow=B.fx.some(f=>f.k==='healglow'&&Math.abs(f.x-h.x)<1&&f.t<f.max)||(me&&(ph==='tpick'||ph==='blessings'||ph==='hring'||ph==='bonkWind'));
  bshadow(x,y+2,34*S,10*S,.35);if(glow)drawGlow(ctx,x,y-70*S,80*S,'150,240,210',.35+.15*Math.sin(T*6));
  ctx.save();ctx.translate(x,y+3);if(h.hurt>0)ctx.translate(Math.sin(h.hurt*60)*4,0);c1Frame(ctx,'alma',an,fi,0,0,ALMA_H*1.29*S,flip,1,h.hurt>.3?1:0);ctx.restore();}
function drawBattleBoy(h){const S=bS(),B=BATTLE,x=h.x+h.ox,y=h.y+h.oy,me=B.heroes[B.cur]===h,ph=B.phase,t=B.t;let an='swing',fi=0,flip=false;
  if(me&&(ph==='bonkRun'||ph==='bonkBack'||ph==='run'||ph==='fled')){an='run';fi=Math.floor(t*12)%6;flip=ph!=='bonkRun';}
  else if(me&&ph==='bonkWind'){an='swing';fi=t<B.windD*.5?2:3;}
  else if(me&&ph==='bonkHit'){an='swing';fi=t<.12?4:5;}
  else if(me&&ph==='aflurry'){const a=B.af||{};an='swing';fi=a.swing>.18?4:a.swing>.08?5:a.swing>0?3:0;}   /* Cub's Fury: a fresh slash each beat */
  bshadow(x,y+2,30*S,9*S,.35);ctx.save();ctx.translate(x,y+3);if(h.hurt>0)ctx.translate(Math.sin(h.hurt*60)*4,0);
  if(sarGrown()&&IMG.boysw){   /* grown Sariel (after the Undara inn): the designer's sword sheets (boysw) of him in his outgrown clothes: side stance, run, slash, and the flame combo */
    let a='atk',f=0,fl=false;
    if(me&&(ph==='bonkRun'||ph==='bonkBack'||ph==='run'||ph==='fled')){a='run';f=Math.floor(t*12)%6;fl=ph!=='bonkRun';}
    else if(me&&ph==='bonkWind')f=1;
    else if(me&&ph==='bonkHit')f=t<.1?2:t<.22?3:t<.34?4:5;
    else if(me&&ph==='sflame'){a='fire';f=t<.62?Math.min(10,Math.floor(t/.062)):Math.min(17,11+Math.floor((t-.62)/.2));}   /* raise, swing the burning blade, hurl the fire; then it smoulders out */
    c1Frame(ctx,'boysw',a,f,0,2*S,148*S,fl,1,h.hurt>.3?1:0);ctx.restore();return;}   /* sized to his grown map sheet (boy2) */
  if(sarGrown()){const a2=an==='run'?'run':(an==='swing'&&fi>=4)?'run':'side',f2=an==='run'?fi:a2==='run'?3:(an==='swing'&&fi>=2?1:0);c1Frame(ctx,'boy2',a2,f2,0,0,127*S,flip,1,h.hurt>.3?1:0);}   /* grown: walking and running poses stand in until he has an attack sheet */
  else{if(me&&ph==='sflame'){an='swing';fi=t<.62?Math.min(3,Math.floor(t/.16)):Math.min(5,4+Math.floor((t-.62)/.3));}c1Frame(ctx,'boy',an,fi,0,0,97*S,flip,1,h.hurt>.3?1:0);}ctx.restore();   /* the little boy with his wooden sword (atlas boy), a child beside Lum, until he grows at the Undara inn */
}

/* Chapter 3: the woods east of the cottage have been cleared (stumps left), and a new way east opens there for the party of four */
const C3CLEAR={x0:1560,x1:1960,y0:480,y1:1240},C3EAST=[1850,1000];
/* in Chapter 3 the flowers on the way from the cottage's front corner to the east door are trodden flat, so the way on reads as a path */
const C3WAY=[[1600,1085],[1890,990]];
function c3WayPlant(o){if(o.c3way===undefined){const [[ax,ay],[bx,by]]=C3WAY,lx=o.x-HOMEX,ly=o.y-HOMEY,dx=bx-ax,dy=by-ay,t=clamp(((lx-ax)*dx+(ly-ay)*dy)/(dx*dx+dy*dy),0,1);o.c3way=Math.hypot(lx-ax-dx*t,(ly-ay-dy*t)*1.3)<95;}return o.c3way;}
function c3Cleared(o){if(o.keep)return false;if(o.c3cut===undefined){const lx=o.x-HOMEX,ly=o.y-HOMEY;o.c3cut=['hfir','hbig','htwist'].includes(o.img)&&lx>C3CLEAR.x0&&lx<C3CLEAR.x1&&ly>C3CLEAR.y0&&ly<C3CLEAR.y1;}return o.c3cut;}
function drawStump(o){const r=Math.max(9,o.w*.05);ctx.save();ctx.fillStyle='rgba(10,10,20,.22)';ctx.beginPath();ctx.ellipse(o.x,o.y+3,r*1.8,r*.6,0,0,TAU);ctx.fill();
  ctx.fillStyle='#6a4a30';ctx.fillRect(o.x-r,o.y-r*1.4,r*2,r*1.5);ctx.fillStyle='#c8a070';ctx.beginPath();ctx.ellipse(o.x,o.y-r*1.4,r,r*.38,0,0,TAU);ctx.fill();
  ctx.strokeStyle='rgba(120,80,40,.55)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(o.x,o.y-r*1.4,r*.55,r*.2,0,0,TAU);ctx.stroke();ctx.restore();}
function c3EastDoor(){goScene(()=>enterVF(false));}   /* the way east: the Verdant Forest (26l), then the riverside trail (26k) */
THINT.push({get x(){return HOMEX+C3EAST[0];},get y(){return HOMEY+C3EAST[1];},get reach(){return CH>=3&&C3.party&&inHome()?85:0;},door:true,onInteract:c3EastDoor});

/* Cub's Fury: after Sariel's five beats, Amroth dashes in and lands one heavy blow (if he can still stand), then steps back; returns true while it plays */
function cubFinish(dt){const B=BATTLE,a=B.af,f=aflurryTarget(),am=B.heroes.find(h=>h.id==='amroth'&&!h.ko);if(!f||!am||a.finDone){if(am)am.cubT=0;return false;}
  if(!a.fin){a.fin={t:0,hit:0,dx:Math.max(0,foeCenter(f).x-am.x-110*bS())};pop(am.x,am.y-200*bS(),'Amroth!','info');}
  const F=a.fin;F.t+=dt;am.cubT=F.t;const go=Math.min(1,F.t/.22),back=Math.max(0,Math.min(1,(F.t-.7)/.3));am.ox=F.dx*(go-back);
  if(F.t>.3&&!F.hit){F.hit=1;const st=heroStats('amroth'),dmg=rowDeal('amroth',Math.max(4,st.atk*2+2-(f.def||0)),true);hurtFoe(f,dmg,true,"CUB'S FURY!");shake=12;B.hitstop=.14;B.fx.push({k:'flash',x:W/2,y:H*.45,r:W*.6,col:'255,225,150',t:0,max:.6,soft:1});try{sfxGuard();}catch(e){}}
  if(F.t>=1){am.ox=0;am.cubT=0;a.finDone=1;return false;}return true;}
