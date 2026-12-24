/* ---- Undara Harbor: the town's interiors, townsfolk and story (Chapter 3).
   The interiors are the designer's cutaway paintings, set on a dimmed, blurred copy of themselves so every room fills the screen:
   54 the inn, 55 the shop, 56 the green-roofed cottage, 57 the ticket office, 58 the historian's hall, 59 the rose-roofed cottage (it reuses 56's painting).
   Story (C3 flags): arriving, the party want to explore the city (uhIn); four talks find out how to cross to Noma (Jak uhJak, the sea captain uhCap,
   the ticket office uhBooth, the historian and his map uhHist); then Amroth suggests the inn (uhRestHint), the innkeeper gives them a room, and in the
   morning Sariel has grown again (uhMorning, sarielGrown). All lines are placeholders written from the designer's outline. ---- */
try{Object.defineProperty(IMG,'dun59',{get(){return IMG.dun56;},configurable:true});}catch(e){}
DROOMS[54]={name:'',dark:0,home:1,hk:1.05,floor:[[395,612],[620,606],[770,606],[1110,612],[1150,638],[1205,658],[1190,684],[330,686],[292,650],[300,628]],
  block:[{x0:1096,y0:598,x1:1142,y1:640}]};   /* the inn: hearth on the left, stair to the loft of beds, kitchen, front door bottom-right */
DROOMS[55]={name:'',dark:0,home:1,hk:1.2,floor:[[300,580],[600,576],[690,548],[990,562],[1070,600],[1100,640],[1062,642],[1030,606],[820,606],[810,690],[580,690],[575,612],[300,602]],
  block:[{x0:338,y0:540,x1:596,y1:580},{x0:730,y0:540,x1:950,y1:600},{x0:528,y0:540,x1:690,y1:580}],
  fg:[{y:579,poly:[[340,478],[592,478],[592,579],[340,579]]}]};   /* the shop: the counter, in front of the shopkeeper */
DROOMS[56]={name:'',dark:0,home:1,hk:1.25,floor:[[340,555],[560,545],[800,545],[830,550],[1000,596],[1100,600],[1160,620],[1215,640],[1200,655],[340,655]],
  block:[{x0:165,y0:560,x1:338,y1:645}]};   /* the cottage: armchair and reading nook, hearth, kitchen, door on the far right */
DROOMS[59]=Object.assign({},DROOMS[56]);
DROOMS[57]={name:'',dark:0,home:1,hk:1.45,floor:[[410,585],[535,563],[668,560],[700,538],[800,523],[808,556],[700,598],[655,620],[650,690],[560,650],[420,604]]};   /* the ticket office: a small plank room, the ticket counter under the sea window */
DROOMS[58]={name:'',dark:0,home:1,hk:1.3,floor:[[335,602],[425,520],[548,510],[792,510],[792,598],[1030,606],[1034,694],[700,694],[330,614]],
  block:[{x0:548,y0:540,x1:734,y1:597},{x0:780,y0:520,x1:1032,y1:606},{x0:832,y0:656,x1:1008,y1:697},{x0:262,y0:566,x1:446,y1:640}],   /* the last block is the old map unrolled on the floor: no one walks on it */
  fg:[{y:596,poly:[[548,448],[612,418],[726,458],[734,470],[732,560],[724,596],[560,596],[550,560]]},
    {y:604,poly:[[782,526],[834,506],[840,456],[890,440],[942,470],[946,498],[1000,516],[1028,542],[1022,604],[930,608],[830,590],[782,578]]},
    {y:694,poly:[[828,626],[860,610],[1006,614],[1012,640],[1002,694],[984,694],[980,652],[862,652],[856,694],[838,694],[834,640]]}]};   /* the historian's hall: the open floorboards only; the display table, the globe and crates and the bench are traced round their outlines and drawn in front of anyone behind them */
/* where each building's door leads, and where the party stand inside it */
const UH_ROOMS={inn:[54,1120,652,-1],shop:[55,330,592,1],home1:[56,1150,640,-1],home2:[59,1150,640,-1],museum:[58,500,530,1],boat:[57,480,592,1]};
const UH_ROOMDOOR={54:[1182,668],55:[298,590],56:[1192,650],59:[1192,650],57:[462,582],58:[487,514]};
function uhInsideGo(id){if(id==='inn'&&!C3.uhRestHint){say("A sign on the door reads “Gone fishing. Be back before dark.”");return;}   /* the inn is locked until the evening, when Amroth suggests resting there */const r=UH_ROOMS[id];if(!r){say(id==='light'?"The lighthouse door is locked tight.":"Nobody answers.");return;}dunGo(r[0],r[1],r[2],r[3]);}
function uhLeave(room){const id=Object.keys(UH_ROOMS).find(k=>UH_ROOMS[k][0]===room);goScene(()=>{SCENE='thorn';let x,y;
  if(id==='boat'){const [ex,ey]=uhBoat(.56,.5);x=UHX+ex;y=UHY+ey;}   /* on the open rock just in front of the door: the house's own block reaches down to .45 of its height */else{const b=UH_B.find(b=>b.id===id);x=UHX+uhDoorX(b);y=UHY+uhDoorY(b)+52;}
  lum.x=x;lum.y=y;lum.face=1;lum.dir='down';lum.state='idle';lum.vx=lum.vy=0;cam.x=lum.x;cam.y=lum.y;THORN.t=99;UHT.t=99;if(typeof resetAmrFollow==='function')resetAmrFollow();});}
/* what the townsfolk say follows the story (placeholder lines): 0 arriving, 1 the evening (all four asked, off to the inn), 2 the morning after (Sariel grown, the Kappa), 3 passage won (the historian's room) */
function uhStage(){return C3.uhRoom?3:C3.uhMorning?2:C3.uhRestHint?1:0;}
const UH_SAY={
  man:[["The inn up the street is the finest in Undara. Ask for a room with a sea view!"],
    ["Turning in for the night? The inn has the softest beds on the coast."],
    ["Is that the same lad as yesterday? He's shot up like a beanstalk!","And the historian's got the whole town talking about the Kappa again."],
    ["Word is you're sailing on the captain's ship! Safe travels to Noma."]],
  fish:[["The captain's been loading his ship since dawn. Must be a long crossing."],
    ["The tide turns at dawn. The captain will want to be off soon after."],
    ()=>C3.kappa3Beat?["A Kappa? Something big splashed off the end of this dock yesterday. Haven't seen a ripple since."]:["A Kappa? Hah! Thirty years I've fished these docks…","Though some mornings the water by the dock ripples when there's no wind at all. Stand still long enough and you'd swear something's watching."],
    ["Fair winds to you! The crossing's calm this time of year."]],
  walker:[["Welcome to Undara Harbor."],
    ["Evening, travelers! They light the lamps along the avenue soon."],
    ["My, your young friend has grown! Was he that tall yesterday?"],
    ["Sailing today? Oh, I do envy you. I've always wanted to see Noma."]],
  wife:[["Oh! Visitors. Come in, come in.","The captain's ship has been the talk of the town all week."],
    ["Staying the night? The inn's just up the street."],
    ["The historian came by at dawn, raving about the Kappa again. He's chased that legend his whole life."],
    ["So the historian gave you his room on the ship? He must truly believe in you."]],
  husband:[["Welcome to Undara! Have you seen the lighthouse? Best view on the coast.","My grandfather said the western mountains were the end of the world. Nobody's ever crossed them."],
    ["Night falls fast on the coast. Mind the cliff edge after dark."],
    ["Kappa, eh? My grandfather swore one stole his sandals. Stand still near the water, he'd say, and it'll come to you."],
    ["Noma! Bring back a story or two, will you?"]]};
function uhSay(id,name){let L=UH_SAY[id][uhStage()];if(typeof L==='function')L=L();talk(L.map(l=>[name,l]));}
/* the townsfolk inside (drawn and spoken to like Breezevale's, BVNPC; talk:fn takes over the conversation) */
BVNPC.push({room:54,atlas:'breeze_girl',x:1015,y:630,name:'Innkeeper',talk:()=>uhInnTalk(),lines:[]},
  {room:55,atlas:'breeze_boy',x:470,y:548,name:'Shopkeeper',talk:()=>uhMerchant(true),lines:[["Sea charts, rope, spyglasses… everything a sailor needs!"],["Off to Noma? Take something warm. The wind off that coast bites."]]},
  {room:56,atlas:'breeze_girl',x:700,y:600,name:'Townswoman',talk:()=>uhSay('wife','Townswoman'),lines:[]},
  {room:59,atlas:'breeze_boy',x:640,y:600,name:'Townsman',talk:()=>uhSay('husband','Townsman'),lines:[]},
  {room:57,atlas:'breeze_girl',x:735,y:548,name:'Ticket Clerk',talk:()=>uhBoothTalk(),lines:[]},
  {room:58,atlas:'breeze_boy',x:760,y:632,name:'Historian',sc:.745,talk:()=>uhHistTalk(),lines:[]});
for(const n of BVNPC)if(n.room>=54&&n.room<=59&&!n.look){n.look=1;const L={Innkeeper:['breeze_girl','rose'],Shopkeeper:['breeze_boy','moss'],Townswoman:['breeze_girl','plum'],Townsman:['breeze_boy','rust'],'Ticket Clerk':['breeze_girl','sky'],Historian:['breeze_boy','slate']}[n.name];
  if(L)Object.defineProperty(n,'atlas',{get(){return folkSheet(L[0],L[1]);},configurable:true});}
/* a room's doors, its townsfolk and its hearth (called from setupDun in 26) */
function uhSetupRoom(r){if(r<54||r>59)return;const d=UH_ROOMDOOR[r];DUNINT.push({x:d[0],y:d[1],reach:95,door:true,onInteract:()=>uhLeave(r)});
  for(const n of BVNPC)if(n.room===r)DUNINT.push({x:n.x,y:n.y+10,reach:105,onInteract:()=>bvNpcTalk(n)});
  const fire={54:[345,630,"A crackling fire, with a kettle warming beside it."],55:[1040,600,"A snug little hearth."],56:[500,560,"A warm hearth with a pile of logs beside it."],59:[500,560,"A warm hearth with a pile of logs beside it."]}[r];
  if(fire)DUNINT.push({x:fire[0],y:fire[1],reach:95,fire:true,onInteract:()=>{if(canLumMix())openMix();else say(fire[2]);}});
  if(r===58)DUNINT.push({x:352,y:600,reach:100,onInteract:uhMapLook});   /* the old map unrolled on the floor */
  if(r===54)DUNINT.push({x:680,y:612,reach:80,onInteract:()=>say("The stair climbs to a loft of quilted beds.")});
  if(r===57)DUNINT.push({x:640,y:470,reach:90,onInteract:()=>say("A calendar marked TIDE hangs by the window.")});}
/* ---- the townsfolk outdoors: the sea captain on the dock, Jak, a townsman and a fisherman ---- */
const UH_NPC=[{id:'guard',name:'Guard',x:UH_GUARD.x,y:UH_GUARD.y,look:'slate',night:1},{id:'cap',name:'Captain',x:2990,y:1700,h:CAPTAIN_H},{id:'jak',name:'Jak',x:2060,y:990},
  {id:'man',name:'Townsman',x:1250,y:560,look:'moss',lines:[["The inn up the street is the finest in Undara. Ask for a room with a sea view!"]]},
  {id:'fish',name:'Fisherman',x:3068,y:2150,look:'teal',lines:[["The captain's been loading his ship since dawn. Must be a long crossing."]]},
  /* two more fishermen on the boat dock, rods out over the water: one on its west edge facing west, one on its east edge below the ship (placeholder lines) */
  {id:'fish3',name:'Fisherman',x:3060,y:2790,look:'gold',fishing:1,lines:[["Best spot on the whole dock, this. Don't tell anyone."],["When the ship sails, the fish come right up to the pilings."]]},
  /* a young couple out in the park in the south-west: between them they give the Kappa clues, one per talk, in turn (C3.uhClue), whichever of them is spoken to */
  {id:'hikm',name:'Young Man',x:350,y:1850,look:'rust',face:1,clue:1},{id:'hikw',name:'Young Woman',x:432,y:1850,look:'sky',base:'breeze_girl',face:-1,clue:1}];
const UH_CLUES=["When we were hiking Evermist there seemed to be a creature that kept its distance. It only ever approached us when we were standing still.",
  "We heard a strange sound under the bridge to Breezevale. I wonder if something lives under that bridge!",
  "The docks are a great place to watch sunsets. Occasionally we see something swimming below, north of the docks…"];
function uhClueTalk(n){const i=(C3.uhClue||0)%UH_CLUES.length;C3.uhClue=i+1;talk([[n.name,UH_CLUES[i]]]);}
function uhSpeaker(who){if(SCENE!=='thorn'||!inUH())return null;let n=null,bd=1e9;for(const q of UH_NPC.map(q=>({name:q.name,x:q.x,y:q.y})).concat(UH_FWALK.map(f=>({name:f.name,...uhFWalk(f)}))))if(q.name===who){const d=Math.hypot(UHX+q.x-lum.x,UHY+q.y-lum.y);if(d<bd){bd=d;n=q;}}return n?{x:UHX+n.x,y:UHY+n.y}:who==='Townswoman'?{x:UHX+uhWalker().x,y:UHY+uhWalker().y}:null;}
/* Jak roams the middle street and the avenue: walks from point to point over the cobbles, stops a while at each, and stands still facing Lum while anyone is talking */
const UH_JAKR=[[2060,990],[2270,1005],[1820,1020],[1560,975],[1760,1060],[1760,1330],[1780,1180],[1950,960]];
const JKR={i:0,x:2060,y:990,wait:3,dir:'down',face:1,mv:0,ph:0};   /* stepped from 21's updateThorn */
function uhJakStep(dt){if(!inUH()||SCENE!=='thorn')return;dt=Math.min(.1,dt||0);JKR.mv=0;
  if(DLG.active||UHBOARD&&UHBOARD.on)return;if(JKR.wait>0){JKR.wait-=dt;return;}
  const [tx,ty]=UH_JAKR[(JKR.i+1)%UH_JAKR.length],dx=tx-JKR.x,dy=ty-JKR.y,d=Math.hypot(dx,dy),sp=42;
  if(d<=sp*dt){JKR.x=tx;JKR.y=ty;JKR.i=(JKR.i+1)%UH_JAKR.length;JKR.wait=2+((JKR.i*7)%5)*.6;return;}
  JKR.x+=dx/d*sp*dt;JKR.y+=dy/d*sp*dt;JKR.mv=1;JKR.ph+=dt;JKR.dir=Math.abs(dx)>Math.abs(dy)*.8?'side':dy<0?'up':'down';if(Math.abs(dx)>1)JKR.face=dx>0?1:-1;}
/* the captain paces up and down the dock and now and then stops at an end to look out to sea through his spyglass */
const CAPR={y:1700,to:2060,x:3018,wait:1.5,spy:0,mv:0,dir:'down'};
function uhCapStep(dt){if(!inUH()||SCENE!=='thorn')return;dt=Math.min(.1,dt||0);CAPR.mv=0;if(DLG.active)return;
  if(CAPR.spy>0){CAPR.spy-=dt;return;}if(CAPR.wait>0){CAPR.wait-=dt;if(CAPR.wait<=0&&Math.random()<.55)CAPR.spy=4+Math.random()*3;return;}
  const d=CAPR.to-CAPR.y,sp=34;CAPR.dir=d<0?'up':'down';if(Math.abs(d)<=sp*dt){CAPR.y=CAPR.to;CAPR.to=CAPR.to>1880?1700:2060;CAPR.wait=1.2+Math.random()*1.8;return;}CAPR.y+=Math.sign(d)*sp*dt;CAPR.mv=1;}
{const c=UH_NPC.find(n=>n.id==='cap');Object.defineProperty(c,'x',{get(){return CAPR.x;},configurable:true});Object.defineProperty(c,'y',{get(){return CAPR.y;},configurable:true});}
{const j=UH_NPC.find(n=>n.id==='jak');Object.defineProperty(j,'x',{get(){return JKR.x;},configurable:true});Object.defineProperty(j,'y',{get(){return JKR.y;},configurable:true});}
function uhNpcProps(P){for(const n of UH_NPC)P.push({t:'uh',k:'npc',n,get x(){return UHX+n.x;},get y(){return UHY+n.y;},w:60});P.push({t:'uh',k:'ukp',get x(){return UHX+UKP.x;},get y(){return UHY+UKP.y;},w:80});}
function drawUHNpc(o){const n=o.n,talking=DLG.active&&DLG.lines&&DLG.lines.some(l=>l&&l[0]===n.name),side=Math.abs(lum.x-o.x)>30;
  ctx.save();ctx.fillStyle='rgba(10,10,20,.25)';ctx.beginPath();ctx.ellipse(o.x,o.y,22,7,0,0,TAU);ctx.fill();ctx.restore();
  if(n.id==='cap'){if(talking)drawCaptain(o.x,o.y,n.h,side?'side':lum.y<o.y?'up':'down',lum.x<o.x?-1:1,0);else if(CAPR.mv)drawCaptain(o.x,o.y,n.h,CAPR.dir,1);else if(CAPR.spy>0){const q=CAPR.spy;drawCaptain(o.x,o.y,n.h,'spy',1,q>1&&Math.floor(q/1.3)%2?2:1);}else drawCaptain(o.x,o.y,n.h,CAPR.dir,1,0);return;}   /* pacing the dock (up/down rows), standing a moment at each end, and sometimes looking out to sea through his spyglass, squinting now and then */
  if(n.id==='fish'||n.fishing){const c=(T+(n.x%7))%14,i=c<10?Math.floor(T*2.2)%4:c<12?4:5;c1Frame(ctx,folkSheet('folk_fisher',n.look),'fish',i,o.x,o.y,143,!!n.flip,1,0);return;}
  const an=talking?(side?'side':lum.y<o.y?'up':'down'):'down';
  ctx.save();ctx.translate(o.x,0);ctx.scale(.86,1);ctx.translate(-o.x,0);
  if(n.id==='jak'){if(!talking&&JKR.mv){const a=JKR.dir,nf=C1ATL.jak2.rows[a][1];c1Frame(ctx,'jak2',a,Math.floor(JKR.ph*7)%nf,o.x,o.y,BVFOLK_H*.97,a==='side'&&JKR.face<0,1,0);}   /* walking: side frames face right */
    else c1Frame(ctx,'jak2',an,stF('jak2',an),o.x,o.y,BVFOLK_H*.97,an==='side'&&lum.x<o.x,1,0);}
  else{   /* both townsfolk sheets' side frames face left: flip to face right */
    if(n.face&&!talking)c1Frame(ctx,folkSheet(n.base||'breeze_boy',n.look),'side',stF(n.base||'breeze_boy','side'),o.x,o.y,BVFOLK_H,n.face>0,1,0);   /* the couple face each other at rest */
    else c1Frame(ctx,folkSheet(n.base||'breeze_boy',n.look),an,stF(n.base||'breeze_boy',an),o.x,o.y,BVFOLK_H,an==='side'&&lum.x>o.x,1,0);}ctx.restore();}
for(const n of UH_NPC)THINT.push({get x(){return UHX+n.x;},get y(){return UHY+n.y+10;},get reach(){return inUH()&&SCENE==='thorn'&&!!n.night===uhNight()?85:-1;},onInteract:()=>{lum.face=lum.x<UHX+n.x?1:-1;
  if(n.id==='guard')uhGuardTalk();else if(n.id==='cap')uhCapTalk();else if(n.id==='jak')uhJakTalk();else if(n.clue)uhClueTalk(n);else if(UH_SAY[n.id])uhSay(n.id,n.name);else{n.i=(n.i||0)+1;talk(n.lines[(n.i-1)%n.lines.length].map(l=>[n.name,l]));}}});
/* ---- the story ---- */
function uhArrive(){if(CH<3||!C3.party||C3.uhIn)return;C3.uhIn=1;setTimeout(()=>{if(!inUH())return;talk([['Alma',"Isn't Undara lovely?"],
    ['Amroth',"Alma and I came here last summer, to rest for a while. It hasn't changed a bit."],
    ['Lum',"First let's find out how we can cross the sea to Noma."]],false,()=>hsGoal('Explore Undara Harbor'));},1300);}
const uhAsked=()=>(C3.uhJak?1:0)+(C3.uhCap?1:0)+(C3.uhBooth?1:0)+(C3.uhHist?1:0);
/* the night guard at the road to Misty Shores, and Amroth's word the first time the party step out into the dark (placeholder lines) */
function uhGuardTalk(){talk([['Guard',"Halt! The road out of town is closed after dark."],['Guard',"No one passes until morning. Find yourselves a bed at the inn."]]);}
function uhNightStep(){if(!uhNight()||C3.uhNightSeen||SCENE!=='thorn'||!inUH()||DLG.active||WEVENT.on)return;C3.uhNightSeen=1;
  setTimeout(()=>talk([['Amroth',"It's getting dark. The townsfolk have all gone indoors."],['Amroth',"We should stay the night at the inn."]]),1800);}
function uhStep(){if(uhAsked()<4||C3.uhRestHint)return;C3.uhRestHint=1;if(SCENE==='thorn'&&inUH())C3.uhNightSeen=1;setTimeout(()=>talk([
  ['Amroth',"We've learned all we can for one day. Let's find rest at the inn."],
  ['Alma',"A warm bed sounds wonderful. Things will look clearer in the morning."]],false,()=>hsGoal('Rest at the inn')),500);}
/* the end of Chapter 3: with the historian's room on the ship, the captain takes them aboard (placeholder lines) */
/* the end of Chapter 3: checked in at the ticket office, the party walk from its door across the landing to the dock and the ship, talking on the way (placeholder lines) */
const UH_BOARD_PATH=()=>{const [ex,ey]=uhBoat(.56,.5);return [[ex,ey],...UH_LAND_LINK,[UH_DOCK.x-20,1460],[UH_DOCK.x+10,1400]].map(([x,y])=>[UHX+x,UHY+y]);};
const UHB_SPD=105;   /* Lum's walking pace in the boarding scene (27 animates her walk from lum.cwS/cwT) */
const UHBOARD={on:0,i:0,pts:null,talked:0,done:0};
function uhBoardStart(){goScene(()=>{SCENE='thorn';const P=UH_BOARD_PATH();lum.x=P[0][0];lum.y=P[0][1];lum.dir='down';lum.state='idle';lum.vx=lum.vy=0;cam.x=lum.x;cam.y=lum.y;THORN.t=99;UHT.t=99;
  if(typeof resetAmrFollow==='function')resetAmrFollow();C3.uhBoard=1;Object.assign(UHBOARD,{on:1,i:1,pts:P,talked:0,done:0,line:0,said:0});WEVENT.on=true;});}
/* at the dock the party line up along its right edge, all facing the ship, for their departure speeches */
const UH_BOARD_LINE=[['lum',3036,1330],['amr',3036,1420],['alma',3036,1505],['boy',3036,1590]];
function uhBoardSpeech(){talk([['Amroth',"Well... here we are. After all this time, we're finally setting sail."],
    ['Amroth',"Alma, do you remember when we first built our cottage? Just the two of us, a little patch of land, and a dream of a quiet life together."],
    ['Amroth',"I laid every stone with my own hands. I planted those firs, tended the pond... I thought I'd spend the rest of my days there."],
    ['Alma',"And you nearly drove yourself mad making sure every last stone was perfectly placed!"],
    ['Amroth',"Ha! I wanted it to be just right."],
    ['Amroth',"I never imagined I'd leave it behind. But I've come to realize something. Home isn't the cottage, or the pond, or the land beneath our feet. It's the people we share it with."],
    ['Alma',"Oh, Amroth... We'll find our way home again."],
    ['Sariel',"Well, I don't know about the rest of you, but I'm looking forward to seeing what's beyond the sea."],
    ['Sariel',"Though I really must find some new clothes!"],
    ['Amroth',"Ha! I think you've outgrown half the continent by now, lad!"],
    ['Lum',"There's so much of the world I've yet to see..."],
    ['Lum',"But none of that matters now. Noma is within reach."],
    ['Lum',"Hold on, Cosmic. Whatever it takes, I'm coming to bring you home."],
    ['Amroth',"Then let's be off. Whatever awaits us across that sea, we'll face it together."]],false,()=>{UHBOARD.talked=1;});}
function uhBoardStep(dt){const B=UHBOARD;if(!B.on)return;if(SCENE!=='thorn'||!inUH()){if(B.done)B.on=0;return;}WEVENT.on=true;lum.vx=lum.vy=0;
  const P=B.pts[B.i];if(P){const dx=P[0]-lum.x,dy=P[1]-lum.y,L=Math.hypot(dx,dy);if(L>3){const m=Math.min(L,UHB_SPD*dt);lum.x+=dx/L*m;lum.y+=dy/L*m;lum.cwS=UHB_SPD;lum.cwT=T;lum.dir=Math.abs(dx)>=Math.abs(dy)*1.2?'side':dy<0?'up':'down';if(Math.abs(dx)>1)lum.face=dx<0?-1:1;}else B.i++;return;}
  if(!B.line){B.line=1;B.lt=0;}   /* the walk is done: everyone steps to the dock's right edge */
  if(B.line===1){B.lt+=dt;let all=true;const F={amr:AMR,alma:ALMF,boy:C3.boy};
    for(const [who,x,y] of UH_BOARD_LINE){const tx=UHX+x,ty=UHY+y;
      if(who==='lum'){const dx=tx-lum.x,dy=ty-lum.y,L=Math.hypot(dx,dy);if(L>3){all=false;const m=Math.min(L,UHB_SPD*dt);lum.x+=dx/L*m;lum.y+=dy/L*m;lum.cwS=UHB_SPD;lum.cwT=T;lum.dir=Math.abs(dx)>=Math.abs(dy)*1.2?'side':dy<0?'up':'down';if(Math.abs(dx)>1)lum.face=dx<0?-1:1;}else{lum.state='idle';lum.dir='side';lum.face=1;}}
      else{const f=F[who];if(!f)continue;const d=Math.hypot(tx-f.x,ty-f.y);if(d>3){all=false;stepTo(f,tx,ty,Math.min(120,50+d*2),dt);}else{f.x=tx;f.y=ty;f.ltx=null;f.moving=0;f.dir='side';f.face=1;}}}
    if(all||B.lt>9){B.line=2;for(const f of [AMR,ALMF,C3.boy]){f.moving=0;f.dir='side';f.face=1;}lum.state='idle';lum.dir='side';lum.face=1;setTimeout(uhBoardSpeech,400);}
    return;}
  lum.state='idle';lum.dir='side';lum.face=1;for(const f of [AMR,ALMF,C3.boy]){f.moving=0;f.dir='side';f.face=1;}   /* lined up at the ship's side, all looking at her */
  if(B.talked&&!B.done){B.done=1;C3.done=1;setTimeout(()=>{finishChapter('ch3');startCh1Results('ch3');},700);}}   /* B.on stays set, so everyone keeps facing the ship through the fade; it clears once the scene leaves Undara */
function uhCapTalk(){if(C3.uhRoom){talk([['Captain',"Ah, you've secured passage, then? Report to the ticket office. I've still a ship to ready."]]);return;}
  if(C3.uhCap){C3.uhCapN=(C3.uhCapN||0)+1;talk([['Captain',C3.uhCapN%2?"Tickets are sold at the booth below. I've no time to haggle.":"Mind the ropes! I've a vessel to ready, and no time to spare."]]);return;}C3.uhCap=1;talk([['Lum',"Greetings, Captain. Are you bound for Noma?"],
    ['Captain',"I don't bargain with passengers. If you're looking for passage, buy a ticket at the booth by the water, at the foot of the steps."],
    ['Captain',"Whether there's a seat left is another matter. Now, if you'll excuse me, I've a ship to prepare."]],false,uhStep);}
function uhBoothTalk(){if(C3.uhRoom&&!C3.done){talk([['Ticket Clerk',"The historian's cabin! Yes, he sent word. I have it here in the ledger: four passengers to Noma."],['Ticket Clerk',"You're all checked in."]],false,()=>setTimeout(()=>askChoice('Are you prepared to board the ship?',[['Yes',uhBoardStart],['No',()=>talk([['Ticket Clerk',"Take your time, dears. But the captain won't wait forever!"]])]]),200));return;}   /* checking in for the ship: the end of Chapter 3 */
  if(C3.uhBooth||C3.uhRoom){const st=uhStage();talk(st===3?[['Ticket Clerk',"The historian's own cabin on the ship! Well, that settles it. Enjoy the crossing, dears."]]
    :st===2?[['Ticket Clerk',"Welcome back, dear! I'm afraid we're still all sold out."]]
    :[['Ticket Clerk',"I'm terribly sorry, dear. Not a ticket left. And the captain won't bend his rule about young children. Not on a crossing like this."]]);return;}C3.uhBooth=1;talk([['Ticket Clerk',"Passage to Noma? Oh, dear. I'm afraid you've just missed out. I sold the very last ticket."],
    ['Ticket Clerk',"There's one other thing. The captain doesn't allow young children aboard. He's quite fond of children, actually, which is why he won't risk taking them on such a perilous crossing."],
    ['Alma',"No young children... Oh, Sariel."],
    ['Amroth',"Hm. That does complicate matters."]],false,uhStep);}
function uhJakTalk(){if(C3.uhJak){const st=uhStage();talk(st===3?[['Jak',"You found passage? Ha! I knew you'd manage it!"],['Jak',"Looks like we'll be shipmates after all. I'll see you on deck!"]]
    :st===2?[['Jak',"Well, I'll be! Sariel? You're nearly as tall as me! What in the world have they been feeding you?"],['Jak',"Still no tickets, eh? Don't fret, Lum. The sea has a way of bringing things ashore when you least expect it."]]
    :[['Jak',"I'd gladly give you mine, but I have a father to find. Can't very well turn back now."]]);return;}C3.uhJak=1;talk([['Jak',"Lum! Well, fancy meeting you here!"],
    ['Jak',"I took the scenic route once the river subsided. The path from Breezevale has finally opened up again."],
    ['Lum',"We weren't sure when it would reopen, so we followed the river instead... straight through a Gobo fortress. We nearly lost our lives!"],
    ['Jak',"Ha! A little patience would have saved you quite the ordeal."],
    ['Lum',"Yes. But I was anxious to find Undara and secure passage to Noma."],
    ['Jak',"Noma, eh? I traded that sea serpent hide for a ticket aboard the ship."],
    ['Lum',"They're sold out. And we need four tickets."],
    ['Jak',"I'd gladly give you mine, but I have a father to find. Can't very well turn back now."]],false,uhStep);}
/* the historian and his map of Undinia (map_undinia, shown over the room while he talks) */
const UHMAP={on:0,a:0};
function uhHistTalk(){if(C3.uhMorning&&!C3.uhHist2&&uhKappaProof()){C3.uhHist2=1;const kp=uhKappaProof(),nm=ITEMS[kp].name;talk(   /* the morning after, already holding proof of a Kappa: he goes straight to the trade */[['Historian',"Good morning! Now, about that room aboard the ship... Oh! Who is this young fellow?"],
    ['Lum',"This is Sariel. He grew again overnight."],
    ['Historian',"Overnight?! Great heavens! I've spent a lifetime studying the unexplained, and here you are, growing before my very eyes!"],
    ['Amroth',"He hardly looks like a child anymore. We were hoping you might let us have your cabin aboard the ship."],
    ['Lum',"As it happens, we have something that might interest you. We encountered a Kappa ourselves! Look at this: the "+nm+"."],
    ['Historian',"The "+nm+"?! You found one?!"],
    ['Historian',"A real Kappa! After all these years... I knew there was something to those old accounts!"],
    ['Historian',"Oh, forgive me. I must compose myself. A scholar should remain impartial... but this is rather difficult!"],
    ['Historian',"Tell me, would you consider trading that piece of the Kappa for my cabin aboard the ship to Noma?"]],false,()=>setTimeout(()=>askChoice('Trade the '+nm+' for the room?',[['Yes',()=>uhRoomTrade(kp)],['No',()=>{hsGoal('Find proof of the Kappa');talk([['Historian',"Quite all right! I wouldn't part with such a treasure either. My offer stands should you change your mind."]]);}]]),200));return;}
  if(C3.uhMorning&&!C3.uhHist2){C3.uhHist2=1;talk([['Historian',"Good morning! Now, about that room aboard the ship... Oh! Who is this young fellow?"],
    ['Lum',"This is Sariel. He grew again overnight."],
    ['Historian',"Overnight?! Great heavens! I've spent a lifetime studying the unexplained, and here you are, growing before my very eyes!"],
    ['Amroth',"He hardly looks like a child anymore. We were hoping you might let us have your cabin aboard the ship."],
    ['Historian',"Ah, yes! About the room. As it happens, I've had a change of plans. I may stay here and continue my research after all."],
    ['Historian',"These recent rains have stirred up all manner of curious creatures. And there's one in particular I've long hoped to find... the Kappa!"],
    ['Lum',"The Kappa?"],
    ['Historian',"Oh, a most fascinating creature! I've spent years studying the old accounts. Strange sightings, peculiar tracks, stories passed down through generations... yet not a shred of undeniable proof!"],
    ['Historian',"Most scholars dismiss them as bedtime tales. But I remain convinced there's something to the stories. Why, the very thought of seeing one sends a shiver down my spine!"],
    ['Lum',"Have there been any recent sightings?"],
    ['Historian',"Indeed! The latest was near Evermist Ridge. They're said to dwell near water, though precious little else is known about them."],
    ['Historian',"A fisherman recently claimed one crept up beside him while he was dozing by the river!"],
    ['Lum',"And you believe him?"],
    ['Historian',"Believe him? My dear, I'm a historian! I believe in evidence. Though I confess, his account was rather compelling..."],
    ['Historian',"I've a theory that Kappa are terribly curious creatures. Perhaps they'll approach if they think no one's watching. Try standing perfectly still near the water. Not a sound, not a twitch!"],
    ['Historian',"Bring me proof that they exist, and my cabin aboard the ship is yours!"],
    ['Historian',"Imagine it! A genuine Kappa! Oh, I might finally put an end to centuries of speculation!"]],false,()=>hsGoal('Find proof of the Kappa'));return;}   /* the morning after: the grown Sariel amazes him; he will give up his room on the ship for proof of the Kappa (placeholder lines) */
  const kp=uhKappaProof();
  if(C3.uhHist2&&!C3.uhRoom&&kp){const nm=ITEMS[kp].name;talk([['Lum',"We found a Kappa! And we brought back something for you. Look: the "+nm+"."],
    ['Historian',"The "+nm+"?! Then it's true! The Kappa is real!"],
    ['Historian',"My word... to hold proof of a creature I've studied for so long!"],
    ['Historian',"Would you consider trading it for my cabin aboard the ship to Noma?"]],false,()=>setTimeout(()=>askChoice('Trade the '+nm+' for the room?',[['Yes',()=>uhRoomTrade(kp)],['No',()=>talk([['Historian',"Quite all right! I wouldn't part with such a treasure either. My offer stands should you change your mind."]])]]),200));return;}
  if(C3.uhRoom){talk([['Historian',"The Kappa is real! I can hardly believe it! Now go on, enjoy my cabin, and may fair winds carry you safely to Noma!"]]);return;}
  if(C3.uhHist2){talk([['Historian',"Remember, perfectly still near the water! And do keep your eyes open. I'd hate for a Kappa to sneak up on you... though I'd be rather jealous if it did!"]]);return;}
  if(C3.uhHist){talk([['Historian',"Leave the arrangements to me. A discovery like yours deserves a proper welcome. I'll see what I can do about that cabin!"]]);return;}
  talk([['Historian',"Welcome to the Historian's Hall!"]]);}
/* proof of the Kappa: any of the three Kappas' leavings, in the satchel or worn */
const UH_KPROOF=['kappasaucer','kappashell','kappasoles'];
function uhKappaProof(){return UH_KPROOF.find(k=>BAG.includes(k)||Object.values(PARTY).some(p=>p&&Object.values(p).includes(k)));}
function uhRoomTrade(kp){const nm=ITEMS[kp].name;talk([['Historian',"Hmm... my cabin aboard the ship, in exchange for a piece of the Kappa itself..."],
    ['Historian',"No, no. I simply can't do it!"],
    ['Lum',"You don't want to trade?"],
    ['Historian',"Oh, I want to! But think of it... after all these years, I finally know the Kappa exists. No trinket could be worth more than that!"],
    ['Historian',"Keep it, my friends. The room is yours. I've already notified the ticket clerk. And do tell me everything about your travels when you return!"]],false,()=>{C3.uhRoom=1;C3.uhSaucer=1;learnBanner('Awarded passage on the ship to Noma!');hsGoal('Check in at the ticket office');});}
function uhMapLook(){UHMAP.on=1;if(C3.uhHist){talk([['Historian',"Undinia... what a mysterious land! I believe there's more to learn about the Worldbind Mountains. All this time, and we never knew! Imagine what else lies beyond the edges of our maps..."]],false,()=>{UHMAP.on=0;});return;}C3.uhHist=1;talk([['Historian',"Ah! You've found the map of Undinia, the southern continent."],
    ['Historian',"According to the oldest accounts, the western mountains rose in a single day. Quite a feat, even for the gods!"],
    ['Lum',"I live beyond those mountains."],
    ['Historian',"Beyond them?! You mean... you've crossed the mountains?"],
    ['Lum',"I live on the other side. My magic shop stands at the very edge of the world."],
    ['Historian',"Great heavens! A settlement beyond the western mountains... All these years, we've assumed the land beyond was nothing but the Worldbind Mountains."],
    ['Historian',"Tell me, are there others? Villages? Cities? Other people living out there?"],
    ['Lum',"Not that I've seen. It's a quiet place. Aside from my apprentice, Cosmic, and an old gravekeeper, I've hardly seen another soul in all my years there."],
    ['Historian',"Extraordinary... untouched by our histories! Oh, I hardly know what to ask first!"],
    ['Historian',"But forgive me. What brings you all the way to Undara?"],
    ['Lum',"An ancient demon god has awakened. I must reach Noma to stop him... and rescue my apprentice."],
    ['Historian',"Then we must get you there! In fact, I may be able to arrange more than passage. I believe I can secure you a cabin aboard the ship."],
    ['Historian',"Though I should warn you, the captain forbids young children aboard."]],false,()=>{UHMAP.on=0;setTimeout(()=>talk([
  ['Amroth',"We won't leave Sariel behind."],
  ['Alma',"Nor will we leave you to face this alone, Lum."],
  ['Lum',"Thank you. Both of you."]],false,uhStep),350);});}
function drawUHMap(){const tgt=UHMAP.on&&SCENE==='dun'&&DUN.room===58?1:0;UHMAP.a+=(tgt-UHMAP.a)*.12;if(UHMAP.a<.01)return;const im=IMG.map_undinia;if(!ready(im))return;
  ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=UHMAP.a;ctx.fillStyle='rgba(12,9,6,.72)';ctx.fillRect(0,0,W,H);
  const k=Math.min(W*.94/im.naturalWidth,H*.6/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,x=(W-w)/2,y=Math.max(10,H*.06);
  ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=24;ctx.drawImage(im,x,y,w,h);ctx.restore();}
/* the inn: a room for the night once the day's asking is done; in the morning Sariel has grown again */
function uhInnTalk(){if(!C3.uhRestHint||C3.uhMorning){talk([['Innkeeper',C3.uhRoom?"Off to Noma on the captain's ship? Safe travels, dears. Come back and tell me all about it!":C3.uhMorning?"Good morning! Sleep well? My, your young friend has grown overnight!":"Welcome to the inn! See the town first, dears. A room will be waiting tonight."]]);return;}
  talk([['Innkeeper',"You all look worn out. There's a room upstairs, stay the night."]],false,()=>setTimeout(()=>askChoice('Rest for the night?',[['Yes',()=>restLullaby(uhMorning)],['No',()=>{}]]),200));}
/* the morning at the inn: the party stand in a little circle for the talk, Lum and Sariel on the left facing right, Amroth and Alma on the right facing left (UHMORN holds the followers in place until the talk is over) */
const UHMORN={on:0,st:0},UHM_POS={lum:[664,632],boy:[676,674],amr:[806,632],alma:[794,674]};
function uhMorningCircle(){const P=UHM_POS;lum.x=P.lum[0];lum.y=P.lum[1];lum.dir='side';lum.face=1;lum.state='idle';
  for(const [F,k,f] of [[AMR,'amr',-1],[ALMF,'alma',-1],[C3.boy,'boy',1]]){if(!F)continue;F.x=P[k][0];F.y=P[k][1];F.moving=0;F.dir='side';F.face=f;}UHMORN.on=1;UHMORN.st=0;UHMORN.talked=0;if(typeof followSnap!=='undefined'){followSnap.x=lum.x;followSnap.y=lum.y;}}   /* so placing Lum isn't taken for a jump that snaps the followers back onto her */
function uhMorning(){for(const id of PARTY_ORDER)HEROES[id].hp=HEROES[id].maxHp;lum.x=740;lum.y=640;lum.state='idle';lum.face=-1;lum.vx=lum.vy=0;WEVENT.on=false;if(typeof resetAmrFollow==='function')resetAmrFollow();uhMorningCircle();
  C3.uhMorning=1;C3.sarielGrown=1;UHMORN.st=1;setTimeout(()=>talk([['Alma',"Good morning! Did you all sleep well? Oh... Sariel!"],
    ['Amroth',"By the gods! You've grown again!"],
    ['Lum',"It's happening so quickly... I've never seen anything like it."],
    ['Sariel',"What? Why is everyone looking at me?"],
    ['Alma',"Oh, sweetheart... look at your clothes!"],
    ['Amroth',"Ha! Those sleeves barely reach your elbows!"],
    ['Lum',"Hee hee! You'll need a whole new wardrobe at this rate!"],
    ['Alma',"My goodness... you hardly look like a little boy anymore. Perhaps the captain will let you aboard now!"],
    ['Lum',"Perhaps there's a reason for all this. Maybe we're meant to cross the sea together."],
    ['Amroth',"Then let it be a good omen! Whatever lies ahead, we'll face it together."],
    ['Sariel',"I'm ready! Let me at whatever comes our way!"],
    ['Amroth',"Ha! I admire your spirit, lad. But one thing at a time. Let's see if the historian has managed to secure us that room aboard the ship."]],false,()=>hsGoal("Ask the historian about the room on the ship")),700);}

/* ---- the green Kappa in the harbor (Chapter 3, once the party has formed): very faint, barely visible in the water just above the top of the
   boat dock (UKP_HOME). Standing still on the dock or the landing near it for 4 seconds (UKP_WAIT), it rises out of the water with a splash,
   leaps onto the dock beside the party and attacks: the same fight as Evermist Ridge's Kappas (BATTLE.kappaGreen picks the green art,
   kappa_green / kappa_green_hd, the designer's Kappa recoloured in tools/art-pipeline/make_kappa_variants.py). Beaten (C3.kappa3Beat) it
   dies and leaves the Kappa Soles (boots); a lost fight sends it back under the water to be found again.
   st: 0 hidden in the water, 1 rising, 2 leaping, 3 landed (lines), 4 fighting, 6 gone. Placeholder lines ---- */
const UKP_HOME={x:3150,y:230},UKP_WAIT=4,UKP_NEAR=560;
const UKP={st:0,t:0,x:UKP_HOME.x,y:UKP_HOME.y,dy:0,a:0,sx:0,sy:0,tx:0,ty:0,sp:0,lx:0,ly:0};
function ukpOn(){return CH>=3&&typeof C3!=='undefined'&&C3.party&&!C3.kappa3Beat;}
function ukpUpdate(dt){if(!inUH()||SCENE!=='thorn')return;if(!ukpOn()){UKP.st=C3&&C3.kappa3Beat?6:0;return;}
  if(UKP.sp>0)UKP.sp=Math.max(0,UKP.sp-dt);
  if(UKP.st===1){UKP.t+=dt;UKP.dy=-Math.min(1,UKP.t/.9)*60;if(UKP.t>1.1){UKP.st=2;UKP.t=0;UKP.sx=UKP.x;UKP.sy=UKP.y+UKP.dy;}return;}
  if(UKP.st===2){UKP.t+=dt;const u=Math.min(1,UKP.t/.85);UKP.x=UKP.sx+(UKP.tx-UKP.sx)*u;UKP.y=UKP.sy+(UKP.ty-UKP.sy)*u;UKP.dy=-Math.sin(Math.PI*u)*230;
    if(u>=1){UKP.st=3;UKP.dy=0;UKP.sp=1;shake=Math.max(shake,14);try{sfxSplash();sfxRumble(.5,.5);}catch(e){}ukpLand();}return;}
  if(UKP.st!==0)return;
  const lx=lum.x-UHX,ly=lum.y-UHY,moved=Math.hypot(lx-UKP.lx,ly-UKP.ly)>1.5;UKP.lx=lx;UKP.ly=ly;
  if(moved||Math.hypot(lx-UKP_HOME.x,ly-UKP_HOME.y)>UKP_NEAR||DLG.active||WEVENT.on||BATTLE.on||FADE.dir||MENU.open){UKP.t=0;return;}
  UKP.t+=dt;if(UKP.t<UKP_WAIT)return;
  /* it rises, then leaps onto the dock a little up from Lum (or below her if she stands at the very top) */
  UKP.st=1;UKP.t=0;UKP.sp=1;UKP.x=UKP_HOME.x;UKP.y=UKP_HOME.y;WEVENT.on=true;try{sfxSplash();}catch(e){}
  UKP.tx=UH_DOCK.x+(lx>UH_DOCK.x?-34:34);UKP.ty=ly-170<UH_DOCK.y0+70?ly+170:ly-170;lum.face=UKP.tx>lx?1:-1;lum.dir=UKP.ty<ly?'up':'down';}
function ukpLand(){talk([['Lum',"Look out!"],['Sariel',"It was hiding in the harbor the whole time!"],['Amroth',"Steady now."]],false,()=>{WEVENT.on=false;UKP.st=4;
  BATTLE.kappaBlue=0;BATTLE.kappaGreen=1;startEncounter({kind:'kappa',scene:'thorn',x:UHX+UKP.x,y:UHY+UKP.y,face:-1,s:1,pack:1,calm:0,boss:1,noFlee:1,
    onWin:()=>{C3.kappa3Beat=1;UKP.st=6;BATTLE.kappaGreen=0;setTimeout(()=>talk([['Lum',"It's gone… it left something behind on the planks."]],false,()=>{sfxPage&&sfxPage(.8);giveItem('kappasoles');}),700);},
    onLose:()=>{UKP.st=0;UKP.t=0;UKP.x=UKP_HOME.x;UKP.y=UKP_HOME.y;UKP.dy=0;BATTLE.kappaGreen=0;ch2Respawn();}},'normal');});}
function drawUKP(o){if(!ukpOn()||UKP.st===4||UKP.st===6)return;const x=o.x,y=o.y,h=KAPPA_MAPH;
  if(UKP.st===0||UKP.st===1){   /* in the water: only its head and shoulders, a faint shape under the surface, bobbing; rising, it comes clear */
    const k=UKP.st===1?Math.min(1,UKP.t/.8):0,bob=Math.sin(T*1.3)*5,wl=y-h*.42+bob+UKP.dy;
    ctx.save();ctx.beginPath();ctx.rect(x-h,wl-h*1.2,h*2,h*1.2);ctx.clip();c1Frame(ctx,'kappa_green','down',0,x,y+bob+UKP.dy,h,false,.2+.8*k,0);ctx.restore();   /* above the water line: faint */
    ctx.save();ctx.beginPath();ctx.rect(x-h,wl,h*2,h);ctx.clip();c1Frame(ctx,'kappa_green','down',0,x,y+bob+UKP.dy,h,false,.08+.5*k,0);ctx.restore();   /* under it: fainter still */
    ctx.save();ctx.strokeStyle=`rgba(220,240,255,${.14+.4*k})`;ctx.lineWidth=2;for(let r=0;r<2;r++){const p=(T*.5+r*.5)%1;ctx.beginPath();ctx.ellipse(x,wl,(40+p*40),(9+p*8),0,0,TAU);ctx.stroke();}ctx.restore();}
  else{const g=UKP.st===2?1-Math.sin(Math.PI*Math.min(1,UKP.t/.85))*.5:1;
    ctx.save();ctx.globalAlpha=.25*g;ctx.fillStyle='#0a0a14';ctx.beginPath();ctx.ellipse(x,y,46*g,13*g,0,0,TAU);ctx.fill();ctx.restore();
    c1Frame(ctx,'kappa_green',UKP.st===2?'run':'down',UKP.st===2?3:stF('kappa','down'),x,y+UKP.dy,h,UKP.st===2&&UKP.tx<UKP.sx,1,0);}
  if(UKP.sp>0){const k=1-UKP.sp,sy=UKP.st===1?y-60:y;ctx.save();ctx.strokeStyle=`rgba(225,240,255,${UKP.sp*.8})`;ctx.lineWidth=3;for(let r=0;r<3;r++){ctx.beginPath();ctx.ellipse(x,sy,(30+r*26)*(.4+k),(9+r*7)*(.4+k),0,0,TAU);ctx.stroke();}
    ctx.fillStyle=`rgba(235,245,255,${UKP.sp*.9})`;for(let n=0;n<14;n++){const a=n/14*Math.PI,d=k*90;ctx.beginPath();ctx.arc(x+Math.cos(a)*d*(n%2?1:-1),sy-Math.sin(a)*d*.9+k*k*60,3,0,TAU);ctx.fill();}ctx.restore();}}   /* the splash */

/* the Undara Shopkeeper trades gear for what the forest creatures leave behind (Oak Spirit, Tidegold Shell, Viper Fang); same list layout as the Breezevale Merchant */
function uhMerchant(intro){const have=id=>MATS[id]||0,
  M=[['Oak Spirit','oakspirit',1,'dryadstaff','Dryad Staff','Alma'],['Tidegold Shell','tideshell',1,'shellshield','Shell Shield','Amroth'],['Tidegold Shell','tideshell',2,'shellarmor','Shell Armor','Amroth or Sariel'],['Viper Fang','viperfang',1,'fangdagger','Fang','Sariel'],['Viper Fang','viperfang',2,'fangsword','Fang Sword','Amroth']];
  const sold=g=>(C3.uhBuy||{})[g]||owns(g);   /* each piece is one of a kind: once bought it leaves the list (C3.uhBuy) */
  const opts=M.filter(m=>!sold(m[3])).map(([nm,id,n,get,gn,who])=>[gn,()=>{if(have(id)<n){talk([['Shopkeeper',n>1?`Bring me ${n} ${nm}s and it's yours.`:`Bring me a ${nm} and it's yours.`]],false,()=>uhMerchant());return;}bvTakeMat(id,n);(C3.uhBuy=C3.uhBuy||{})[get]=1;giveItem(get);setTimeout(()=>uhMerchant(),350);},[id,n,get,`for ${who} \u00b7 you have ${have(id)}`,have(id)<n]]);
  opts.push(['Leave',()=>{}]);
  const go=()=>opts.length>1?askChoice('Shopkeeper \u00b7 Trades',opts):talk([['Shopkeeper',"You've bought out everything I had! Fair winds to you."]]);
  if(intro)talk(C3.uhRoom?[['Shopkeeper',"Sailing for Noma! Last chance to trade before you go."]]
    :C3.uhMorning?[['Shopkeeper',"Back again! Bring me anything the wild things left behind?"]]
    :[['Shopkeeper',"Sea charts, rope, spyglasses… and I'll trade for what the wild things leave behind."],['Shopkeeper',"Dryad spirits, turtle shell, viper fangs. Bring them here and I'll make you a trade."]],false,go);else go();}
