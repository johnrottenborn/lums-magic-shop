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
DROOMS[58]={name:'',dark:0,home:1,hk:1.3,floor:[[300,582],[440,506],[560,500],[830,500],[1000,540],[1100,560],[1150,600],[1040,612],[1030,700],[700,690],[300,606]],
  block:[{x0:548,y0:500,x1:732,y1:586},{x0:820,y0:520,x1:940,y1:586},{x0:915,y0:520,x1:1025,y1:600},{x0:940,y0:470,x1:1140,y1:556},{x0:828,y0:622,x1:1010,y1:668},{x0:1040,y0:600,x1:1170,y1:700},{x0:130,y0:460,x1:320,y1:600}],
  fg:[{y:586,poly:[[548,420],[732,420],[732,586],[548,586]]},{y:588,poly:[[822,440],[940,440],[940,588],[822,588]]},{y:668,poly:[[828,610],[1010,610],[1010,668],[828,668]]}]};   /* the historian's hall: display cases, globe, bench */
/* where each building's door leads, and where the party stand inside it */
const UH_ROOMS={inn:[54,1120,652,-1],shop:[55,330,592,1],home1:[56,1150,640,-1],home2:[59,1150,640,-1],museum:[58,500,530,1],boat:[57,480,592,1]};
const UH_ROOMDOOR={54:[1182,668],55:[298,590],56:[1192,650],59:[1192,650],57:[462,582],58:[487,514]};
function uhInsideGo(id){const r=UH_ROOMS[id];if(!r){say(id==='light'?"The lighthouse door is locked tight.":"Nobody answers.");return;}dunGo(r[0],r[1],r[2],r[3]);}
function uhLeave(room){const id=Object.keys(UH_ROOMS).find(k=>UH_ROOMS[k][0]===room);goScene(()=>{SCENE='thorn';let x,y;
  if(id==='boat'){x=UHX+UH_BOATDOOR[0];y=UHY+UH_BOATDOOR[1]+46;}else{const b=UH_B.find(b=>b.id===id);x=UHX+uhDoorX(b);y=UHY+uhDoorY(b)+52;}
  lum.x=x;lum.y=y;lum.face=1;lum.dir='down';lum.state='idle';lum.vx=lum.vy=0;cam.x=lum.x;cam.y=lum.y;THORN.t=99;UHT.t=99;if(typeof resetAmrFollow==='function')resetAmrFollow();});}
/* the townsfolk inside (drawn and spoken to like Breezevale's, BVNPC; talk:fn takes over the conversation) */
BVNPC.push({room:54,atlas:'breeze_girl',x:1015,y:630,name:'Innkeeper',talk:()=>uhInnTalk(),lines:[]},
  {room:55,atlas:'breeze_boy',x:470,y:548,name:'Shopkeeper',lines:[["Sea charts, rope, spyglasses… everything a sailor needs!"],["Off to Noma? Take something warm. The wind off that coast bites."]]},
  {room:56,atlas:'breeze_girl',x:700,y:600,name:'Townswoman',lines:[["Oh! Visitors. Come in, come in."],["The captain's ship has been the talk of the town all week."]]},
  {room:59,atlas:'breeze_boy',x:640,y:600,name:'Townsman',lines:[["Welcome to Undara! Have you seen the lighthouse? Best view on the coast."],["My grandfather said the western mountains were the end of the world. Nobody's ever crossed them."]]},
  {room:57,atlas:'breeze_girl',x:735,y:548,name:'Ticket Clerk',talk:()=>uhBoothTalk(),lines:[]},
  {room:58,atlas:'breeze_boy',x:760,y:632,name:'Historian',talk:()=>uhHistTalk(),lines:[]});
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
const UH_NPC=[{id:'cap',name:'Captain',x:2990,y:1700,h:CAPTAIN_H},{id:'jak',name:'Jak',x:2060,y:990},
  {id:'man',name:'Townsman',x:1250,y:560,look:'moss',lines:[["The inn up the street is the finest in Undara. Ask for a room with a sea view!"]]},
  {id:'fish',name:'Fisherman',x:2870,y:1598,look:'teal',lines:[["The captain's been loading his ship since dawn. Must be a long crossing."]]}];
function uhSpeaker(who){if(SCENE!=='thorn'||!inUH())return null;const n=UH_NPC.find(n=>n.name===who);return n?{x:UHX+n.x,y:UHY+n.y}:who==='Townswoman'?{x:UHX+uhWalker().x,y:UHY+uhWalker().y}:null;}
function uhNpcProps(P){for(const n of UH_NPC)P.push({t:'uh',k:'npc',n,x:UHX+n.x,y:UHY+n.y,w:60});}
function drawUHNpc(o){const n=o.n,talking=DLG.active&&DLG.lines&&DLG.lines.some(l=>l&&l[0]===n.name),side=Math.abs(lum.x-o.x)>30;
  ctx.save();ctx.fillStyle='rgba(10,10,20,.25)';ctx.beginPath();ctx.ellipse(o.x,o.y,22,7,0,0,TAU);ctx.fill();ctx.restore();
  if(n.id==='cap'){if(talking)drawCaptain(o.x,o.y,n.h,side?'side':lum.y<o.y?'up':'down',lum.x<o.x?-1:1,0);else drawCaptain(o.x,o.y,n.h,'spy',1,1);return;}   /* at rest he watches the sea through his spyglass */
  if(n.id==='fish'){const c=T%14,i=c<10?Math.floor(T*2.2)%4:c<12?4:5;c1Frame(ctx,folkSheet('folk_fisher',n.look),'fish',i,o.x,o.y,143,false,1,0);return;}
  const an=talking?(side?'side':lum.y<o.y?'up':'down'):'down';
  ctx.save();ctx.translate(o.x,0);ctx.scale(.86,1);ctx.translate(-o.x,0);
  if(n.id==='jak')c1Frame(ctx,'jak2',an,0,o.x,o.y,BVFOLK_H*.97,an==='side'&&lum.x<o.x,1,0);
  else c1Frame(ctx,folkSheet('breeze_boy',n.look),an,0,o.x,o.y,BVFOLK_H,an==='side'&&lum.x<o.x,1,0);ctx.restore();}
for(const n of UH_NPC)THINT.push({get x(){return UHX+n.x;},get y(){return UHY+n.y+10;},get reach(){return inUH()&&SCENE==='thorn'?85:-1;},onInteract:()=>{lum.face=lum.x<UHX+n.x?1:-1;
  if(n.id==='cap')uhCapTalk();else if(n.id==='jak')uhJakTalk();else talk(n.lines.map(l=>[n.name,l[0]]));}});
/* ---- the story ---- */
function uhArrive(){if(CH<3||!C3.party||C3.uhIn)return;C3.uhIn=1;setTimeout(()=>{if(!inUH())return;talk([
  ['Lum',"Undara Harbor! I've never seen so many houses in one place."],
  ['Alma',"Isn't it lovely? Let's explore the city before anything else."],
  ['Amroth',"Alma and I came here last summer, to rest for a while. It hasn't changed a bit."],
  ['Sariel',"Can we go and see the big ship?"],
  ['Lum',"First let's find out how we can cross the sea to Noma."]],false,()=>hsGoal('Explore Undara Harbor'));},1300);}
const uhAsked=()=>(C3.uhJak?1:0)+(C3.uhCap?1:0)+(C3.uhBooth?1:0)+(C3.uhHist?1:0);
function uhStep(){if(uhAsked()<4||C3.uhRestHint)return;C3.uhRestHint=1;setTimeout(()=>talk([
  ['Amroth',"We've learned all we can for one day. Let's find rest at the inn."],
  ['Alma',"A warm bed sounds wonderful. Things will look clearer in the morning."]],false,()=>hsGoal('Rest at the inn')),500);}
function uhCapTalk(){if(C3.uhCap){talk([['Captain',"You'll need a ticket to secure passage. The ticket office is down by the water."]]);return;}C3.uhCap=1;talk([
  ['Captain',"Ahoy there! Mind the ropes, we're loading."],
  ['Captain',"I'm preparing her to cross the sea to Noma. We sail as soon as she's stocked."],
  ['Lum',"To Noma? We need to get there too!"],
  ['Captain',"Then you'll need a ticket to secure passage. The ticket office is down by the water, at the foot of the steps."]],false,uhStep);}
function uhBoothTalk(){if(C3.uhBooth){talk([['Ticket Clerk',"All sold out, I'm afraid. And no small children aboard, captain's rules."]]);return;}C3.uhBooth=1;talk([
  ['Ticket Clerk',"Tickets to Noma? Oh, I'm so sorry, dear. I've just sold the last one."],
  ['Ticket Clerk',"And I should tell you, the captain allows no small children aboard. It's a rough crossing."],
  ['Sariel',"I'm not small!"],
  ['Alma',"No small children… Oh, Sariel."],
  ['Amroth',"Hm. That makes things difficult."]],false,uhStep);}
function uhJakTalk(){if(C3.uhJak){talk([['Jak',"Four tickets, eh? I'd give you mine if I could, but I've a father to find up north."]]);return;}C3.uhJak=1;talk([
  ['Jak',"Lum! Fancy meeting you here!"],
  ['Jak',"I took the scenic walk once the river waters went down. The path from Breezevale opened right back up."],
  ['Lum',"We weren't sure when that path would open again, so we followed the river… right through a gobo fortress. We nearly lost our lives!"],
  ['Jak',"Ha! Patience is a virtue, Lum."],
  ['Jak',"I already traded my sea serpent skin for the last ticket on the ship. I wish I could help."],
  ['Lum',"Then we'll need four tickets!"]],false,uhStep);}
/* the historian and his map of Undinia (map_undinia, shown over the room while he talks) */
const UHMAP={on:0,a:0};
function uhHistTalk(){if(C3.uhMorning&&!C3.uhHist2){C3.uhHist2=1;talk([
  ['Historian',"Good morning! Now, about that room on the ship… Wait. Who is this?"],
  ['Lum',"This is Sariel. He grew again overnight."],
  ['Historian',"Overnight?! In all my years I've never seen anything like it! Sariel, you are quite a wonder."],
  ['Historian',"You remind me of another of our local wonders: the Kappa. A creature of the old tales."],
  ['Historian',"There have been sightings on Evermist Ridge, of late. The fishermen there swear by them."]],false,()=>hsGoal('Find a way aboard the ship to Noma'));return;}   /* the morning after: the grown Sariel amazes him (placeholder lines; what comes of the room on the ship is still to come) */
  if(C3.uhHist2&&(BAG.includes('kappasaucer')||Object.values(PARTY).some(p=>p&&Object.values(p).includes('kappasaucer')))&&!C3.uhSaucer){C3.uhSaucer=1;talk([['Lum',"We met a Kappa on Evermist Ridge. It left this behind."],
    ['Historian',"The Kappa's saucer?! Truly? Oh, this is a treasure beyond words!"],
    ['Historian',"Keep it safe for me. This will go a long way toward that room aboard the ship."]]);return;}   /* the Kappa Saucer: part of what the historian asks for the room on the ship (placeholder; the rest of what he asks is still to come) */
  if(C3.uhSaucer){talk([['Historian',"The Kappa's saucer, here in my hall! Leave the matter of the ship with me."]]);return;}
  if(C3.uhHist2){talk([['Historian',"Sariel, a true wonder. Like the Kappa of Evermist Ridge!"]]);return;}
  if(C3.uhHist){talk([['Historian',"Leave it with me. I'll see what can be arranged about that room on the ship."]]);return;}
  talk([['Historian',"Welcome to the Historian's Hall! Have a look at the old map there, on the floor."]]);}
function uhMapLook(){UHMAP.on=1;if(C3.uhHist){talk([['Historian',"Undinia, the southern continent. And beyond those western mountains… your forest, if you say so!"]],false,()=>{UHMAP.on=0;});return;}C3.uhHist=1;talk([
  ['Historian',"Ah, you've found it. This is the southern continent of Undinia."],
  ['Historian',"The old stories say the western mountains were made in a single day."],
  ['Lum',"I live on the other side of those mountains."],
  ['Historian',"Beyond the mountains? Remarkable! There's no record of anything beyond them. Not one."],
  ['Lum',"There's a vast forest there called Stranglethorn. My magic shop sits on the edge of the world."],
  ['Lum',"It's a quiet place. Other than Cosmic and an old gravekeeper, I haven't seen anyone there in ages. As long as I can remember."],
  ['Historian',"Fascinating… And what brings you all the way to Undara?"],
  ['Lum',"A demon has awakened. I must travel to Noma to stop him, and rescue my apprentice."],
  ['Historian',"Then perhaps I can help. I believe I can secure you not just one ticket, but a room on the ship."],
  ['Historian',"But remember, the sea captain does not allow children aboard."]],false,()=>{UHMAP.on=0;setTimeout(()=>talk([
  ['Amroth',"We won't leave Sariel behind."],
  ['Alma',"And we're coming with you, Lum, as far as we can go. You can't do this alone."],
  ['Lum',"Thank you. Both of you."]],false,uhStep),350);});}
function drawUHMap(){const tgt=UHMAP.on&&SCENE==='dun'&&DUN.room===58?1:0;UHMAP.a+=(tgt-UHMAP.a)*.12;if(UHMAP.a<.01)return;const im=IMG.map_undinia;if(!ready(im))return;
  ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=UHMAP.a;ctx.fillStyle='rgba(12,9,6,.72)';ctx.fillRect(0,0,W,H);
  const k=Math.min(W*.94/im.naturalWidth,H*.6/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,x=(W-w)/2,y=Math.max(10,H*.06);
  ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=24;ctx.drawImage(im,x,y,w,h);ctx.restore();}
/* the inn: a room for the night once the day's asking is done; in the morning Sariel has grown again */
function uhInnTalk(){if(!C3.uhRestHint||C3.uhMorning){talk([['Innkeeper',C3.uhMorning?"Good morning! Sleep well?":"Welcome to the inn! See the town first, dears. A room will be waiting tonight."]]);return;}
  talk([['Innkeeper',"You all look worn out. There's a room upstairs, stay the night."]],false,()=>setTimeout(()=>askChoice('Rest for the night?',[['Yes',()=>restLullaby(uhMorning)],['No',()=>{}]]),200));}
function uhMorning(){for(const id of PARTY_ORDER)HEROES[id].hp=HEROES[id].maxHp;lum.x=740;lum.y=640;lum.state='idle';lum.face=-1;lum.vx=lum.vy=0;WEVENT.on=false;if(typeof resetAmrFollow==='function')resetAmrFollow();
  C3.uhMorning=1;C3.sarielGrown=1;setTimeout(()=>talk([
  ['Alma',"Good morning, everyone… Sariel?"],
  ['Amroth',"By the gods… he's grown again! Overnight!"],
  ['Lum',"He's growing at an alarming rate…"],
  ['Sariel',"Why is everyone staring at me?"],
  ['Alma',"Oh, Sariel, look at you. You've outgrown your clothes again!"],
  ['Amroth',"Ha! Those sleeves barely reach your elbows, lad."],
  ['Lum',"Hee hee… they really don't fit at all."],
  ['Alma',"But you don't look like a child anymore. Maybe now you can board the ship!"],
  ['Sariel',"I'm ready for anything! I want to fight!"],
  ['Amroth',"Easy now. Let's see if the historian will help us, now that Sariel no longer looks like a child."]],false,()=>hsGoal("Ask the historian for help")),700);}
