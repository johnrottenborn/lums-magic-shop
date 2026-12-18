/* =====================================================================
   EQUIPMENT & THE SPELLBOOK
   Every hero can wear five things: main hand, off hand, head, chest, boots.
   ===================================================================== */
const SLOTS=[['head','Head'],['chest','Body'],['boots','Boots'],['main','Main Hand'],['off','Off Hand'],['charm','Charm']];
const ITEMS={
  jakaxe:{name:"Simple Axe",slot:'main',range:'melee',stats:{atk:1},desc:"A woodsman's axe, notched and well loved. It has cleared more thorns than any blade should."},
  jakstick:{name:'Walking Stick',slot:'off',desc:"A gnarled branch worn smooth by long roads. Good for leaning on, and for the odd spark when Jak calls on it."},
  jakcoat:{name:"Traveller's Coat",slot:'chest',stats:{def:1},desc:"Heavy, patched and smelling of woodsmoke. Every pocket holds something useful."},
  staff:{name:"Apprentice's Staff",slot:'main',range:'melee',stats:{atk:1},desc:"A crooked willow staff with a crystal tied on with string. It sparkles… sometimes."},
  cloak:{name:'Apprentice Cloak',slot:'chest',stats:{def:1},desc:"Hand-stitched by Master Lum. The sleeves are still much too long."},
  boots:{name:'Old Boots',slot:'boots',stats:{spd:1},desc:"Scuffed, patched and very comfy. Excellent for running away from slugs."},
  bucket:{name:'Wooden Bucket',slot:'head',stats:{def:2},desc:"Smells faintly of well water. Surprisingly sturdy, and it only covers your eyes a little."},
  blade:{name:'Ancient Blade',slot:'main',range:'melee',stats:{atk:50},desc:"A sword older than the garden itself, given by a voice in the dark. Its blade is the color of old blood, and it hums when you hold it."},
  shroud:{name:"Undine's Shroud",slot:'chest',stats:{def:2},desc:"A faded blue shroud, frayed at every edge and very much past its prime. Still, the water spirits' blessing clings to it."},
  baby:{name:'Baby',kind:'key',desc:"A tiny baby found in Spar's ashes, bundled in a soft striped blanket with little bear ears. Sleeping soundly, for now."},
  shedkey:{name:'Garden Shed Key',kind:'key',desc:"A little brass key with a leaf-shaped bow. The last garden slug was hiding it. Slugs love shiny things."},
  gboots:{name:'Garden Boots',slot:'boots',stats:{spd:2},desc:"Sturdy green boots for squelching through flowerbeds. They smell faintly of mint and rain."},
  slimering:{name:'Slime Ring',slot:'charm',stats:{def:1},hp:2,desc:"The Slug King's royal ring: a little green slime orb held in a twist of living vine. Still warm. Still a bit squishy. +1 DEF, +2 max HP."},
  potion:{name:'Healing Potion',kind:'use',heal:[5,7],short:'Restores 5\u20137 HP',desc:"One of Lum's own brews: swirling violet and green, with a little starlight in every sip. Restores 5 to 7 HP."},
  lumpouch:{name:"Lum's Powder Pouch",slot:'main',range:'ranged',stats:{atk:1},desc:"A sealed leather pouch packed with Lum's handmade powders. Sparkdust for striking, and a few rarer blends for tricky foes."},
  lumrobe:{name:"Starry Shop Cape",slot:'chest',stats:{def:1},desc:"Lum's favorite cape, dusted with embroidered moons and stars. She claims it's just for keeping warm."},
  serpentarmor:{name:'Serpent Tunic',slot:'chest',stats:{def:2},desc:"A tunic sewn with green serpent scales, from a hidden chest beneath the serpent gate. Light enough for Lum to wear. (Placeholder stats.)"},
  serpentcharm:{name:'Serpent Charm',slot:'charm',stats:{atk:1,spd:1},desc:"A little stone serpent, coiled and moss-flecked, found glinting in the stream of the Hidden Grove. +1 ATK +1 SPD, and attacks have a 50% chance to poison."},
  muddyobj:{name:'Muddy Object',kind:'key',act:'Clean',onAct:()=>{const i=BAG.indexOf('muddyobj');if(i<0)return;BAG.splice(i,1);sfxLearn&&sfxLearn();giveItem('oldkey');},desc:"Something hard and heavy, caked in pool mud, dropped by the Ghost Serpent. Maybe it would clean off…"},
  oldkey:{name:'Copperhead Key',kind:'key',desc:"A copper key with a coiled serpent for its bow, found under the mud of the Ghost Serpent's pool. What does it open?"},
  shroomsprout:{name:'Lucky Shroom Sprout',slot:'charm',stats:{spd:1},desc:"A tiny lucky shroom on a cord, earned by finishing Chapter 3 with 3 stars. +1 SPD."},
  shroompendant:{name:'Lucky Shroom Pendant',slot:'charm',stats:{spd:1,mag:1},desc:"A cluster of lucky shrooms set in a little pendant, earned by finishing Chapter 3 with 4 stars. +1 SPD, +1 MAG."},
  shroomgold:{name:'Golden Lucky Shroom',slot:'charm',stats:{spd:1,mag:1},desc:"A gleaming golden shroom, earned by finishing Chapter 3 with 5 stars. +1 SPD, +1 MAG. The wearer's hits sometimes put a foe to sleep."},
  luckyshroom:{name:'Lucky Shroom',slot:'charm',stats:{def:1,spd:1},desc:"A spotted red mushroom the Rock Dragon left behind, strung on a cord. The wearer's hits sometimes put a foe to sleep."},
  kappasaucer:{name:'Kappa Saucer',slot:'head',stats:{def:2},desc:"The dish from a Kappa's head, worn like a little cap and still wet. The historian of Undara Harbor would surely want to see it. (Placeholder: +2 DEF.)"},
  gfcellkey:{name:'Cell Key',kind:'key',desc:"The jailer's key on its cord, dropped when he was locked in. It opens the mess-hall cell, where someone wants out."},
  gfvaultkey:{name:'Vault Key',kind:'key',desc:"A heavy iron key, found on the smith's map of the fortress where a glowing mark showed the treasure vault. It opens the vault and the armory's weapon cage."},
  gfjar:{name:'Snoozecaps',kind:'key',desc:"Sleepy little mushrooms picked by the falls on the Mountainside Trail. One whiff and you're out like a snuffed candle. Best keep them away from anything you plan to eat…"},
  gfroast:{name:'Roast Boar',kind:'key',desc:"A whole roast boar off the gobo kitchen spit, still warm. Heavy, and it smells wonderful. Something big and hungry might come running for it."},
  gfhammer:{name:"Smith's Hammer",kind:'key',desc:"The gobo smith's hammer, borrowed while his back was turned. He won't be forging anything without it."},
  /* the gobo gear, Chapter 3's four pieces to collect in the Gobo Fortress for its results card (GOBO4: pouch, hood, tunic, booties), plus the Gobo Shortsword and Alma's staff */
  flamelick:{name:'Flame Lick',slot:'main',range:'melee',stats:{atk:3},desc:"The Jeweled Dagger, woken by the Gobo Warlord's fall. Its ruby burns: after each attack it strikes again, a timed burst of fire. (+3 ATK, placeholder.)"},
  gfdagger:{name:'Jeweled Dagger',slot:'main',range:'melee',stats:{atk:3},desc:"A gilded dagger set with a ruby, left on a shelf in the gobos' vault. (Placeholder name and stats: +3 ATK.)"},
  gfsword:{name:'Gobo Shortsword',slot:'main',range:'melee',stats:{atk:2},desc:"A rusty gobo blade with a bone crossguard, from the armory's locked cage. Chipped, but it bites. +2 ATK. (Placeholder stats.)"},
  gfpouch:{name:'Gobo Pouch',slot:'main',range:'ranged',stats:{atk:3,mag:2},desc:"A gobo coin pouch stitched from a dozen scraps, left in a sack of coins in the chief's vault. It holds a surprising amount of powder. +3 ATK, +2 MAG. (Placeholder stats.)"},
  gfhood:{name:'Gobo Hood',slot:'head',stats:{def:1},desc:"A pointed gobo hood, all patches and loose stitches, left in a barracks bunk. (Placeholder: +1 DEF.)"},
  kappasoles:{name:'Kappa Soles',slot:'boots',stats:{def:1,spd:2},desc:"Webbed soles left behind by the green Kappa of Undara Harbor. Light and quick, even on wet planks. (Placeholder: +1 DEF +2 SPD.)"},
  kappashell:{name:'Kappa Shell',slot:'chest',stats:{def:3},desc:"The Kappa's own shell, left behind on Evermist Ridge. Hard as river stone. (Placeholder: +3 DEF.)"},
  gftunic:{name:'Gobo Tunic',slot:'chest',stats:{def:2},desc:"A ragged gobo tunic sewn from scraps, stuffed behind the mess-hall crates. (Placeholder: +2 DEF.)"},
  gfboots:{name:'Gobo Booties',slot:'boots',stats:{def:1,spd:1},desc:"Worn gobo boots bound with cord, pulled off a gobo the Rock Dragon left lying in the fortress hall. Quieter than they look. (Placeholder: +1 DEF, +1 SPD.)"},
  gfstaff:{name:'Sprouting Staff',slot:'main',range:'melee',stats:{mag:2},desc:"A twisted staff of living vine with a glowing crystal at its tip, hung among the weapons on the gobo chief's wall. Only Alma can wield it. +2 MAG. (Placeholder stats.)"},
  woodsword:{name:'Wooden Sword',slot:'main',range:'melee',stats:{atk:1},desc:"A child's practice sword, carved from a single plank. In Sariel's hands it fells trees. +1 ATK."},
  taipanhat:{name:'Taipan Hat',slot:'head',stats:{def:1},desc:"A snakeskin hat with a serpent's head on the brim, locked away in a chest deep in the ruins. (Placeholder: +1 DEF.)"},
  demonstone:{name:'Demon Stone',kind:'key',desc:"A warm red stone torn from the Demon Brute in the Worldbind Passage. A slitted eye seems to turn inside it, watching."},
  wbboots:{name:'Snake Slippers',slot:'boots',stats:{def:1,spd:1},desc:"Soft slippers of shed snakeskin from the Breezevale Merchant, traded for a Demon Stone. They make no sound at all."},
  foxboots:{name:'Vixenstep Boots',slot:'boots',stats:{def:1,spd:2},desc:"Light as a fox's step, dropped by the Elder Vixen in the watching dark. +1 DEF, +2 SPD."},
  amrothsword:{name:"Gatekeeper's Sword",slot:'main',range:'melee',stats:{atk:1},desc:"A long, well-kept blade with a cross hilt. Amroth has carried it on every patrol of the pass. +1 ATK."},
  amrothshield:{name:"Lion Shield",slot:'off',stats:{def:1},desc:"A steel kite shield worked with a rampant lion in violet enamel. +1 DEF."},
  sparsword:{name:"Spar's Sword",slot:'main',range:'melee',stats:{atk:1},desc:"A bright steel sword with a silver crossguard. Spar never lets it out of reach. +1 ATK."},
  foxtails:{name:'Fox Tail Charm',slot:'charm',stats:{spd:1},desc:"Three soft tails bound with leather, earned by finishing Chapter 1 with 3 stars. They twitch a little when danger is near. +1 SPD."},
  foxpendant:{name:'Fox Pendant',slot:'charm',stats:{spd:1,mag:1},desc:"A pale fox face on a braided cord, earned by finishing Chapter 1 with 4 stars. It hums faintly when Lum mixes. +1 SPD, +1 MAG."},
  serpentcord:{name:'Serpent Cord',slot:'charm',stats:{spd:1},desc:"A braided cord with a little snake knotted into it, earned by finishing Chapter 2 with 3 stars. +1 SPD."},
  serpentcameo:{name:'Jade Serpent Cameo',slot:'charm',stats:{spd:1,mag:1},desc:"A cool jade cameo of a coiled serpent, earned by finishing Chapter 2 with 4 stars. +1 SPD, +1 MAG."},
  serpentmedal:{name:'Serpent Medallion',slot:'charm',stats:{spd:1,mag:1},desc:"A heavy medallion of the island's serpent, earned by finishing Chapter 2 with 5 stars. +1 SPD, +1 MAG. The wearer's hits poison half the time."},
  foxtotem:{name:'Carved Fox Totem',slot:'charm',stats:{spd:1,mag:1},desc:"A rune-carved fox, earned by finishing Chapter 1 with 5 stars. The forest's foxes seem to bow to whoever carries it. +1 SPD, +1 MAG. On a First Strike, a 50% chance to steal an ingredient."},
  foxsuit:{name:'Fox Suit',slot:'chest',stats:{def:2,spd:1},desc:"Soft leather trimmed with fox fur, pulled from the Spider Lair once its keeper fell. Light on the shoulders, quick on the feet. +2 DEF, +1 SPD."},
  foxhood:{name:'Fox Hood',slot:'head',stats:{def:1,mag:2},desc:"A soft little hood with a fox's face, left behind in the Briar Den. Warm, quiet, and it makes every powder feel a touch more alive. +1 DEF, +2 MAG."},
  foxring:{name:'Fox Ring',slot:'charm',stats:{atk:2},desc:"A little gold ring with a sleeping fox curled around it, found behind the roots in Gaia's Hollow. Light fingers come with it. +2 ATK. On a First Strike, a 50% chance to steal an ingredient."},
  serpentpouch:{name:'Serpentskin Pouch',slot:'main',range:'ranged',stats:{atk:3,mag:1},desc:"A pouch of shimmering serpent skin, found on an old explorer's skeleton deep in the underground ruins. Powders thrown from it strike harder. +3 ATK, +1 MAG. (Placeholder stats.)"},
  crystalpouch:{name:'Foxfire Pouch',slot:'main',range:'ranged',stats:{atk:2,mag:1},desc:"A soft fox-fur pouch, found in a cobwebbed chest beneath the old oak. Powders thrown from it sting a little more. +2 ATK, +1 MAG."},
  vanecharm:{name:"Cross Necklace",slot:'charm',stats:{def:1,mag:1},desc:"Worn wooden beads and a little carved cross, polished smooth by years of thumbs. Someone must be missing it. +1 DEF, +1 MAG."},
  lantern:{name:"Gravekeeper's Lantern",kind:'key',desc:"Vane's old lantern. It has never once gone out. It will light the dark paths ahead."},
  venomvine:{name:'Venomvine',kind:'mat',desc:"A dark, thorny vine from Evergreen Grove. Its sap stings. Careful handling needed."},
  duskberry:{name:'Duskberries',kind:'mat',desc:"Dark, sweet berries from Lum's garden. With a little heat they become a Healing Potion."},
  dewberry:{name:'Dewberries',kind:'mat',desc:"Blue berries that stay cold with morning dew, even at noon. Their chill goes into Frostbloom Powder."},
  emberberry:{name:'Emberberries',kind:'mat',desc:"Warm to the touch and sharp on the tongue. Their bite goes into Thornbane Powder."},
  moonleaf:{name:'Moonmint Leaves',kind:'mat',desc:"Cool, calming leaves from the moonmint beds. The heart of Moonmint Powder."},
  foxtail:{name:'Fox Tail',kind:'mat',desc:"A soft russet tail-tuft left behind by a Forest Fox."},
  wispsilk:{name:'Wisp Silk',kind:'mat',desc:"Fine green threads that drift from a Verdant Wisp."},
  oakspirit:{name:'Oak Spirit',kind:'mat',desc:"A small green spirit of the old oaks, freed from a Forest Dryad. Only one will ever come to Lum."},
  tideshell:{name:'Tidegold Shell',kind:'mat',desc:"A golden shell plate shed by a Tidegold Turtle. Hard and light."},
  viperfang:{name:'Viper Fang',kind:'mat',desc:"A long curved fang from a Jade Viper, still faintly green at the tip."},
  advstaff:{name:"Adventurer's Staff",slot:'main',range:'ranged',only:['alma'],stats:{mag:1},desc:"A sturdy walking crook bound with moss and twine, packed away in a chest in the cottage basement. Only Alma can wield it. (Placeholder: +1 MAG.)"},
  advrobe:{name:"Adventurer's Robe",slot:'chest',only:['alma'],stats:{def:2},desc:"A hooded travelling robe, folded away in a chest in the cottage basement. Only Alma can wear it. (Placeholder: +2 DEF.)"},
  kappastick:{name:'Kappa Stick',slot:'main',range:'ranged',only:['alma'],stats:{atk:2,mag:2},desc:"A smooth river stick the red Kappa of Misty Shores carried under the log bridge, still damp. Only Alma can wield it. (Placeholder: +2 ATK +2 MAG.)"},
  dryadstaff:{name:'Dryad Staff',slot:'main',range:'ranged',stats:{mag:3},desc:"A slender leafing branch that still grows in the hand. Only Alma can wield it. (Placeholder: +3 MAG.)"},
  shellshield:{name:'Shell Shield',slot:'off',only:['amroth'],stats:{def:2},desc:"A shield faced with Tidegold shell. Only Amroth can carry it. (Placeholder: +2 DEF.)"},
  shellarmor:{name:'Shell Armor',slot:'chest',only:['amroth','spar'],stats:{def:3},desc:"Overlapping Tidegold plates on a leather jerkin. For Amroth or Sariel. (Placeholder: +3 DEF.)"},
  fangdagger:{name:'Fang',slot:'main',range:'melee',only:['spar'],stats:{atk:2},desc:"A Jade Viper's fang bound to a short grip. A dagger for Sariel. (Placeholder: +2 ATK.)"},
  fangsword:{name:'Fang Sword',slot:'main',range:'melee',only:['amroth'],stats:{atk:3},desc:"A sword edged with Jade Viper fangs. For Amroth. (Placeholder: +3 ATK.)"},
  seagem:{name:'Sea Gem',kind:'mat',desc:"A tear-shaped gem the colour of deep water, held by the Water Nymphs."},
  snakeskin:{name:'Sea Snake Skin',kind:'mat',desc:"A shimmering blue-green skin shed by the Sea Snake under the Breezevale bridge."},
  seabait:{name:'Sea Bait',kind:'key',desc:"A twist of briny bait from the Breezevale Merchant, traded for two Sea Gems."},
  antidote:{name:'Antidote',kind:'use',cure:1,short:'Cures poison, then restores 3\u20135 HP',desc:"A bitter green tonic from Breezevale. In battle it draws out poison, and the relief restores 3 to 5 HP."},
  thornsprig:{name:'Thorn Sprigs',kind:'mat',desc:"Prickly twigs snapped from dried bushes, or shed by a Bramble Wisp. Lum could grind these into a powder that saps an enemy's strength."},
  mooncharm:{name:"Lum's Moon Charm",slot:'charm',stats:{atk:1,def:1},hp:2,desc:"A crescent moon on a silver chain, earned for a legendary Prologue. +1 ATK, +1 DEF, +2 max HP."},
  moonmint:{name:'Silver Moonmint Sprig',slot:'charm',stats:{def:1},hp:2,desc:"A sprig of moonmint pressed into a moonstone ring. +1 DEF, +2 max HP."},
  duskflower:{name:'Pressed Duskberry Blossom',slot:'charm',stats:{def:1},desc:"A tiny duskberry blossom set in a heart-shaped charm. +1 DEF."},
  spark:{name:'Spark Powder',kind:'use',dmg:3,short:'Throw for 3 damage',desc:"A pinch of crackling stardust. Thrown in battle, it bursts for 3 damage (more with Magic)."}};
const STAT_NAME={atk:'Attack',def:'Defense',mag:'Magic',spd:'Speed'};
const PARTY={amroth:{main:'amrothsword',off:'amrothshield',head:null,chest:null,boots:null,charm:null},spar:{main:'sparsword',off:null,head:null,chest:null,boots:null,charm:null},jak:{main:'jakaxe',off:'jakstick',head:null,chest:'jakcoat',boots:null,charm:null},cosmic:{main:'staff',off:null,head:null,chest:'cloak',boots:'boots',charm:null},
             lum:{main:'lumpouch',off:null,head:null,chest:'lumrobe',boots:null,charm:null}};
const BAG=[];let bucketTaken=false,gotEquip=false;
const MENU={open:false,a:0,sel:null,hits:[],S:1,ox:0,oy:0,note:'',noteT:0,newItems:0};
const TUT={stage:0,t:0};        // 1: open the book  2: tap the item  3: tap Equip  4: close the book
const TOAST={t:99,name:''};
// where Cosmic's head is in each atlas frame: [centre x, top of hair, head width]
const CHEAD_NEW=[[119,67,51],[120,67,53],[121,68,52],[119,66,53],[120,63,50],[118,63,50],[119,62,54],[120,62,54],[118,64,51],[120,63,54],[118,62,53],[119,61,53],[120,61,57],[120,61,59],[121,61,56],[120,62,57],[120,62,59],[121,61,56],[120,66,52],[119,66,52],[120,66,52],[119,66,52],[120,68,52],[120,67,52],[120,68,52],[120,69,52],[120,63,52],[120,62,52],[119,62,52],[120,62,52],[119,62,52],[120,60,52],[120,60,52],[119,60,52],[120,62,52],[119,62,52],[119,60,52],[120,56,52],[120,59,52],[119,58,52],[120,60,52],[119,59,52],[119,59,52],[120,59,52],[120,59,52]];
const HEADS=[[117,66],[120,64],[118,66],[118,64],[121,65],[119,64],[118,67],[119,65],[116,57],[115,55],[119,52],[118,57],[115,56],[118,56],[116,56],[115,58],[118,59],[122,59],[121,60],[113,61],[121,61],[122,67],[119,68],[120,68],[121,69],[119,67],[119,64],[119,64],[119,63],[119,63],[119,65],[119,64],[118,63],[119,62],[121,62],[120,62],[121,62],[120,63],[120,63],[121,62],[119,66],[120,66],[120,66],[119,65],[120,68],[119,67],[120,68],[120,69],[119,63],[119,62],[119,62],[119,62],[119,62],[120,60],[119,60],[119,60],[119,62],[120,61],[119,60],[120,56],[120,59],[119,59],[119,59],[119,59],[119,59],[119,59],[120,59]];
const CHEAD=[[117,66,54],[120,65,53],[118,66,53],[118,65,54],[120,65,54],[119,65,54],[118,67,54],[118,65,55],[116,57,50],[115,55,51],[118,52,51],[118,57,51],[115,56,49],[118,57,51],[116,56,50],[114,58,52],[117,59,55],[122,59,56],[120,60,55],[113,61,54],[121,62,56],[123,68,54]];

function statLine(who){return heroStats(who);}
const NEWEQ={on:0,t0:0};   /* the Prologue's "New equipment!" prompt for every piece of gear Cosmic finds after the bucket (ring, boots, body, sword); it clears when the spellbook opens */
function giveItem(id){BAG.push(id);if(CH===0&&ITEMS[id]&&ITEMS[id].slot&&id!=='bucket'){NEWEQ.on=1;NEWEQ.t0=performance.now();}if(typeof SAVEC!=='undefined')SAVEC.t=99;if(HIDDEN.some(([k])=>k===id))STATS.found[id]=1;TOAST.t=0;TOAST.name=ITEMS[id].name;TOAST.id=id;MENU.newItems++;sfxItem();}
/* weapons belong to their fighters: powder pouches are Lum's alone, and Lum can't take up a sword (or axe) */
const isPouch=id=>/pouch/.test(id);
function canWear(who,id){const it=ITEMS[id];if(it&&it.only)return it.only.includes(who);if(!it||it.slot!=='main')return true;if(/staff/.test(id))return who==='alma';return isPouch(id)?who==='lum':who!=='lum';}
function wearNote(who,id){const o=ITEMS[id]&&ITEMS[id].only;if(o)return 'Only '+o.map(h=>HEROES[h]?HEROES[h].name:h).join(' or ')+' can use this.';return /staff/.test(id)?"Only Alma can wield this staff.":isPouch(id)?"Only Lum can use a powder pouch.":"Lum fights with powders, not blades.";}
function equip(who,id){if(!canWear(who,id)){MENU.note=wearNote(who,id);MENU.noteT=2.5;try{sfxBlip&&sfxBlip();}catch(e){}return;}if((SCENE==='shop'||SCENE==='bed')&&id==='blade'){MENU.note="Cosmic: Not in here! I don't want Master Lum to find out about the sword…";MENU.noteT=3;return;}const it=ITEMS[id],cur=PARTY[who][it.slot];const i=BAG.indexOf(id);if(i<0)return;BAG.splice(i,1);if(cur)BAG.splice(i,0,cur);PARTY[who][it.slot]=id;syncMaxHp(who);sfxEquip();
  MENU.sel={kind:'slot',slot:it.slot};if(TUT.stage===3&&id==='bucket'){TUT.stage=4;TUT.t=0;}}
function satchelSlots(){return new Set(BAG.filter(b=>ITEMS[b]&&bagCat(b)==='bag'&&ITEMS[b].kind!=='mat')).size;}   /* only the Satchel tab counts toward its size; weapons and armour have their own tabs */
function unequip(who,slot){const id=PARTY[who][slot];if(!id)return;PARTY[who][slot]=null;syncMaxHp(who);BAG.push(id);MENU.sel={kind:'bag',i:BAG.length-1};sfxPage(.5);}
function openMenu(){if(MENU.open||DLG.active||FADE.dir||INTRO.on||INTRO.waiting||busy())return;MENU.open=true;MENU.sel=null;MENU.newItems=0;NEWEQ.on=0;MENU.who=HERO;MENU.tab="bag";MENU.pick=null;sfxBook(true);lum.vx=lum.vy=0;stick.id=null;
  if(TUT.stage===1){TUT.stage=2;TUT.t=0;}MENU.page=TUT.stage>=2?'bag':'char';}
function closeMenu(){if(!MENU.open)return;MENU.open=false;SAVEC.t=99;sfxBook(false);
  if(TUT.stage===4){TUT.stage=0;setTimeout(()=>say("How do I look? Very heroic, I bet. …Is it on backwards?"),450);}
  else if(TUT.stage>=2&&!PARTY[HERO].head){TUT.stage=1;TUT.t=0;}}

/* the bucket, the right way up (for icons) or upside down (for wearing) */
function bucketShape(c,rw,cw,h,lip){c.beginPath();c.moveTo(-rw,0);c.lineTo(-cw,-h);c.quadraticCurveTo(0,-h-lip,cw,-h);c.lineTo(rw,0);c.quadraticCurveTo(0,lip*1.6,-rw,0);c.closePath();}
const CHEMS={33:243,34:245,35:244,22:243,23:242,24:239,25:239,26:242,27:241,28:236,29:235,30:235,31:238,32:242};
/* Cosmic's legs for the up/down walks: two little boots that take turns stepping, tucked under his cloak */
function drawSideLegs(c,fr,ph,moving){const hem=CHEMS[fr]||244,ground=262;
  const legs=[-1,1].map(sd=>{const p=ph+(sd>0?Math.PI:0);return {sd,x:116-(moving?Math.sin(p)*13:0),lift:moving?Math.max(0,Math.cos(p))*7:0,near:sd>0};});
  legs.sort((a,b)=>a.near-b.near);
  for(const L of legs){const by=ground-L.lift-5,hx=116+(L.near?3:-3),top=hem-8,shade=L.near?1:.78;
    c.fillStyle=L.near?'#4a5c7e':'#3b4a68';c.strokeStyle='#232c45';c.lineWidth=2;c.beginPath();c.moveTo(hx-7,top);c.lineTo(hx+7,top);c.lineTo(L.x+6,by-3);c.lineTo(L.x-6,by-3);c.closePath();c.fill();c.stroke();
    const g=c.createLinearGradient(0,by-6,0,by+5);g.addColorStop(0,L.near?'#5e3f27':'#4a311e');g.addColorStop(1,'#3a2414');c.fillStyle=g;c.strokeStyle='#2b1a0d';
    c.beginPath();c.moveTo(L.x+6,by-6);c.lineTo(L.x+7,by+3);c.lineTo(L.x-13,by+3);c.quadraticCurveTo(L.x-14,by-3,L.x-6,by-5);c.closePath();c.fill();c.stroke();
    c.fillStyle='#2b1a0d';c.fillRect(L.x-13,by+3,20,2);}}
function drawWalkLegs(c,fr,ph,moving,back){if(fr>=33){drawSideLegs(c,fr,ph,moving);return;}const hem=CHEMS[fr]||238,ground=262;
  const feet=[-1,1].map(sd=>{const p=ph+(sd>0?Math.PI:0),lift=moving?Math.max(0,Math.sin(p))*8:0,fwd=moving?Math.cos(p)*4:0;return {sd,x:120+sd*12+(moving?Math.sin(p)*1.2:0),y:ground-lift+(back?-fwd:fwd)*.7,lift};});
  feet.sort((a,b)=>a.y-b.y);   // the foot further back is drawn first
  for(const f of feet){const top=hem-6,by=f.y-5;
    c.fillStyle='#4a5c7e';c.strokeStyle='#232c45';c.lineWidth=2;c.beginPath();c.moveTo(f.x-7,top);c.lineTo(f.x+7,top);c.quadraticCurveTo(f.x+8,(top+by)/2,f.x+6,by-2);c.lineTo(f.x-6,by-2);c.quadraticCurveTo(f.x-8,(top+by)/2,f.x-7,top);c.closePath();c.fill();c.stroke();
    c.fillStyle='rgba(255,255,255,.12)';c.fillRect(f.x-4,top+2,3,Math.max(0,by-top-6));
    const g=c.createLinearGradient(0,by-6,0,by+5);g.addColorStop(0,'#5e3f27');g.addColorStop(1,'#3a2414');c.fillStyle=g;c.strokeStyle='#2b1a0d';c.lineWidth=2;
    c.beginPath();c.ellipse(f.x,by,back?8:9,back?6:6.5,0,0,TAU);c.fill();c.stroke();
    if(!back){c.fillStyle='rgba(255,230,190,.16)';c.beginPath();c.ellipse(f.x-2,by-2,3,1.6,0,0,TAU);c.fill();}
    c.fillStyle='#2b1a0d';c.fillRect(f.x-7,by+3.5,14,2);}}
function drawBucketHat(c,fr){const im=IMG.bucket_worn;if(!ready(im))return;const hd=HEADS[fr]||HEADS[16],cx=hd[0],top=hd[1],hw=52;
  // the very bucket from the well, turned upside down
  const w=hw*1.45,h=w*im.naturalHeight/im.naturalWidth,rimY=top+41;
  c.save();c.translate(cx,rimY);c.rotate(-.08);
  c.drawImage(im,-w/2,-h+3,w,h);
  c.restore();}
/* little painted icons for the book */
const IMGICON={advstaff:'icon24_staff_crook_moss',kappastick:'icon24_staff_turtle_gourd',luckyshroom:'icon22_mush_redcap',shroomsprout:'icon22_mush_button',shroompendant:'icon22_mush_cluster',shroomgold:'icon22_mush_yellow',advrobe:'icon_cloak_green',oakspirit:'icon16_wisp_green',tideshell:'beach_shell12',viperfang:'icon14_fang_tied',dryadstaff:'icon21_wand_leaf2',shellshield:'icon_shield_tidegold',shellarmor:'icon12_vest_scale',fangdagger:'icon18_sword_venom_saw',fangsword:'icon18_sword_venom_cleaver',gfdagger:'icon18_sword_rune_gold',flamelick:'icon18_sword_rune_gold',kappasoles:'icon23_kappa_soles',kappashell:'icon23_kappa_shell',kappasaucer:'icon23_kappa_saucer',gfcellkey:'icon20_key_tag',gfvaultkey:'icon20_key_ornate',gfjar:'icon22_mush_sleepy',gfroast:'icon20_roast_boar',gfhammer:'icon20_hammer',gfsword:'icon19_sword_rusty',gfpouch:'icon19_pouch_patch',gfhood:'icon19_hood_green',gftunic:'icon19_tunic_vest',gfboots:'icon19_boots_tall',gfstaff:'icon19_staff_crystal',woodsword:'icon18_sword_wood_plain',serpentcord:'icon14_cord_snake',serpentcameo:'icon14_jade_cameo',serpentmedal:'icon14_snake_medallion',taipanhat:'icon12_hat_snake',muddyobj:'icon15_mud_ball',oldkey:'icon15_key_copperhead',serpentcharm:'icon14_serpent_stone',wbboots:'icon12_slippers_snake',demonstone:'icon11_demonstone_eye',serpentpouch:'icon10_pouch_serpentskin',seabait:'icon9_bait_tin',snakeskin:'icon8_snakeskin_scales',foxtail:'icon7_foxtail_red',wispsilk:'icon16_silkworm_leaf2',seagem:'icon7_seagem_pearl',antidote:'icon9_bottle_green',venomvine:'ing_venomvine',serpentarmor:'icon12_tunic_scale',baby:'icon6_baby_bear',jakcoat:'icon_cloak_grey',jakaxe:'icon_axe_bearded',jakstick:'icon_stick',foxboots:'icon4_boots_fur',vanecharm:'icon2_cross_wood',shedkey:'icon2_key_gold',crystalpouch:'icon5_pouch_foxfur',foxring:'icon5_ring_fox',foxhood:'icon5_hood_fox',foxsuit:'icon5_suit_fox',sparsword:'icon_spar_sword',amrothsword:'icon_amroth_sword',amrothshield:'icon_amroth_shield',foxtails:'icon5_tails_fox',foxpendant:'icon5_pendant_fox',foxtotem:'icon5_totem_fox',lantern:'tool_lantern',duskberry:'ing_duskberry',dewberry:'ing_dewberry',emberberry:'ing_emberberry',moonleaf:'ing_leavesB5',thornsprig:'ing_twig',potion:'icon_potion',lumpouch:'icon_pouch_seal',lumrobe:'icon_cape_stars',mooncharm:'acc_moon_necklace',moonmint:'acc_moonstone_ring',duskflower:'acc_heart_ring'};
function drawIcon(c,id,x,y,s,ghost){c.save();c.translate(x,y);const G=ghost?'rgba(110,84,52,.22)':null;c.lineJoin='round';c.lineCap='round';
  if(!G&&IMGICON[id]&&ready(IMG[IMGICON[id]])){const im=IMG[IMGICON[id]],h=s*1.15,w=h*im.naturalWidth/im.naturalHeight,sc=Math.min(1,s*1.15/w);c.drawImage(im,-w*sc/2,-h*sc/2,w*sc,h*sc);c.restore();return;}
  if(id==='lantern'){c.strokeStyle='#3a2a18';c.lineWidth=s*.05;c.fillStyle=G||'#5a4428';c.beginPath();c.arc(0,-s*.38,s*.09,Math.PI,0);c.stroke();c.fillRect(-s*.2,-s*.32,s*.4,s*.08);c.fillRect(-s*.18,s*.3,s*.36,s*.08);
    if(!G){drawGlow(c,0,0,s*.45,'255,200,120',.5+.15*Math.sin(T*6));c.fillStyle='rgba(255,215,140,.9)';}c.beginPath();c.moveTo(-s*.16,-s*.24);c.lineTo(s*.16,-s*.24);c.lineTo(s*.14,s*.3);c.lineTo(-s*.14,s*.3);c.closePath();c.fill();c.stroke();c.restore();return;}
  if(id==='thornsprig'){c.strokeStyle=G||'#6a4a28';c.lineWidth=s*.06;for(const [a,l] of [[-.5,.45],[.3,.5],[1.1,.4]]){c.save();c.rotate(a);c.beginPath();c.moveTo(0,s*.3);c.lineTo(0,-s*l);c.stroke();for(let k=0;k<3;k++){c.beginPath();c.moveTo(0,-s*l*(k+1)/4);c.lineTo(s*.08,-s*l*(k+1)/4-s*.06);c.stroke();}c.restore();}c.restore();return;}
  if(id==='bucket'){const im=IMG.bucket_hat;if(ready(im)){const w=s*1.05,h=w*im.naturalHeight/im.naturalWidth;if(G){c.globalAlpha=.25;c.filter='grayscale(1) brightness(.8)';}c.drawImage(im,-w/2,-h/2,w,h);c.filter='none';c.globalAlpha=1;}}
  else if(id==='staff'&&!G&&ready(IMG.icon_staff_crystal)){const im=IMG.icon_staff_crystal,h=s*1.5,w=h*im.naturalWidth/im.naturalHeight;drawGlow(c,w*.24,-h*.32,s*.32,'190,150,255',.35+.12*Math.sin(T*2.2));c.drawImage(im,-w/2,-h/2,w,h);}
  else if(id==='staff'){c.rotate(.6);c.strokeStyle=G||'#6d4826';c.lineWidth=s*.11;c.beginPath();c.moveTo(0,s*.62);c.quadraticCurveTo(s*.06,0,-s*.02,-s*.42);c.stroke();
    c.lineWidth=s*.06;c.beginPath();c.moveTo(-s*.02,-s*.4);c.quadraticCurveTo(-s*.2,-s*.5,-s*.1,-s*.62);c.moveTo(-s*.02,-s*.4);c.quadraticCurveTo(s*.16,-s*.52,s*.08,-s*.64);c.stroke();
    if(!G){drawGlow(c,0,-s*.58,s*.45,'170,225,255',.55+.2*Math.sin(T*3));c.fillStyle='#e8f8ff';c.strokeStyle='#5d86b5';c.lineWidth=s*.03;c.beginPath();c.moveTo(0,-s*.78);c.lineTo(s*.09,-s*.6);c.lineTo(0,-s*.46);c.lineTo(-s*.09,-s*.6);c.closePath();c.fill();c.stroke();}}
  else if((id==='cloak'||id==='shroud')&&!G&&ready(IMG[id==='cloak'?'icon_cloak_apprentice':'icon_cloak_undine'])){const im=IMG[id==='cloak'?'icon_cloak_apprentice':'icon_cloak_undine'],h=s*1.32,w=h*im.naturalWidth/im.naturalHeight;if(id==='shroud')drawGlow(c,0,0,s*.6,'140,220,255',.25+.1*Math.sin(T*2));c.drawImage(im,-w/2,-h/2,w,h);}
  else if(id==='cloak'||id==='shroud'){c.beginPath();c.moveTo(-s*.16,-s*.42);c.quadraticCurveTo(0,-s*.66,s*.16,-s*.42);c.lineTo(s*.5,s*.52);c.quadraticCurveTo(0,s*.62,-s*.5,s*.52);c.closePath();
    if(G){c.fillStyle=G;c.fill();}else{const g=c.createLinearGradient(-s*.5,0,s*.5,0);g.addColorStop(0,'#2e477d');g.addColorStop(.45,'#5a7dc0');g.addColorStop(1,'#2a3f70');c.fillStyle=g;c.fill();c.strokeStyle='#1f2c4f';c.lineWidth=s*.04;c.stroke();
      c.strokeStyle='rgba(20,30,60,.45)';c.lineWidth=s*.03;c.beginPath();c.moveTo(-s*.08,-s*.2);c.lineTo(-s*.22,s*.5);c.moveTo(s*.1,-s*.2);c.lineTo(s*.24,s*.5);c.stroke();
      c.fillStyle='#e2b84e';c.beginPath();c.arc(0,-s*.3,s*.07,0,TAU);c.fill();}}
  else if(id==='boots'&&!G&&ready(IMG.icon_boots_leather)){const im=IMG.icon_boots_leather,h=s*1.12,w=h*im.naturalWidth/im.naturalHeight;c.drawImage(im,-w/2,-h/2,w,h);}
  else if(id==='boots'){for(const [dx,dy,k] of [[-s*.12,-s*.06,.85],[s*.1,s*.06,1]]){c.save();c.translate(dx,dy);c.scale(k,k);c.beginPath();c.moveTo(-s*.18,-s*.48);c.lineTo(s*.1,-s*.48);c.lineTo(s*.12,s*.08);c.quadraticCurveTo(s*.44,s*.1,s*.44,s*.3);c.lineTo(-s*.22,s*.3);c.closePath();
      if(G){c.fillStyle=G;c.fill();}else{const g=c.createLinearGradient(0,-s*.5,0,s*.3);g.addColorStop(0,'#8a5a32');g.addColorStop(1,'#5a361a');c.fillStyle=g;c.fill();c.strokeStyle='#3a220f';c.lineWidth=s*.04;c.stroke();c.fillStyle='#a87a4c';c.fillRect(-s*.2,-s*.48,s*.32,s*.08);c.fillStyle='#3a220f';c.fillRect(-s*.22,s*.24,s*.66,s*.06);}c.restore();}}
  else if(id==='blade'&&!G&&ready(IMG.icon_blade_dark)){const im=IMG.icon_blade_dark,h=s*1.45,w=h*im.naturalWidth/im.naturalHeight;drawGlow(c,0,0,s*.75,'220,30,40',.4+.15*Math.sin(T*3));c.drawImage(im,-w/2,-h/2,w,h);c.save();c.globalCompositeOperation='lighter';drawGlow(c,-w*.12,h*.13,s*.12,'255,60,70',.6+.3*Math.sin(T*3));c.restore();}
  else if(id==='blade'){const eq=!G;c.rotate(-.75);
    if(eq)drawGlow(c,0,-s*.1,s*.75,'220,30,40',.45+.15*Math.sin(T*3));
    const g=c.createLinearGradient(-s*.07,0,s*.07,0);if(G){g.addColorStop(0,G);g.addColorStop(1,G);}else if(eq){g.addColorStop(0,'#5a0a10');g.addColorStop(.5,'#e0303a');g.addColorStop(1,'#7a0d16');}else{g.addColorStop(0,'#6d7076');g.addColorStop(.5,'#c9ccd2');g.addColorStop(1,'#7c7f86');}
    c.fillStyle=g;c.beginPath();c.moveTo(0,-s*.62);c.lineTo(s*.075,-s*.48);c.lineTo(s*.065,s*.18);c.lineTo(-s*.065,s*.18);c.lineTo(-s*.075,-s*.48);c.closePath();c.fill();
    if(!G){c.strokeStyle=eq?'#3a0508':'#3b3d42';c.lineWidth=s*.025;c.stroke();c.strokeStyle=eq?'rgba(255,170,170,.7)':'rgba(255,255,255,.5)';c.beginPath();c.moveTo(0,-s*.55);c.lineTo(0,s*.14);c.stroke();}
    c.fillStyle=G||(eq?'#2a0a0c':'#6b5232');c.fillRect(-s*.24,s*.17,s*.48,s*.07);c.fillStyle=G||'#3e2a18';c.fillRect(-s*.045,s*.24,s*.09,s*.26);
    c.fillStyle=G||(eq?'#ff4a55':'#8fa3b8');c.beginPath();c.arc(0,s*.54,s*.065,0,TAU);c.fill();if(eq)drawGlow(c,0,s*.54,s*.16,'255,60,70',.8);}
  else if(id==='shedkey'){c.rotate(-.6);c.strokeStyle=G||'#b8892e';c.fillStyle=G||'#d9ad4a';c.lineWidth=s*.08;
    c.beginPath();c.ellipse(0,-s*.28,s*.18,s*.22,0,0,TAU);c.stroke();if(!G){c.fillStyle='#7fae55';c.beginPath();c.ellipse(0,-s*.28,s*.07,s*.12,0,0,TAU);c.fill();c.fillStyle='#d9ad4a';}
    c.fillRect(-s*.035,-s*.06,s*.07,s*.56);c.fillRect(0,s*.3,s*.14,s*.06);c.fillRect(0,s*.42,s*.1,s*.06);if(!G)drawGlow(c,0,-s*.28,s*.3,'255,220,140',.35);}
  else if(id==='gboots'&&!G&&ready(IMG.icon_boots_rubber_green)){const im=IMG.icon_boots_rubber_green,h=s*1.12,w=h*im.naturalWidth/im.naturalHeight;c.drawImage(im,-w/2,-h/2,w,h);}
  else if(id==='gboots'){for(const [dx,dy,k] of [[-s*.12,-s*.06,.85],[s*.1,s*.06,1]]){c.save();c.translate(dx,dy);c.scale(k,k);c.beginPath();c.moveTo(-s*.18,-s*.48);c.lineTo(s*.1,-s*.48);c.lineTo(s*.12,s*.08);c.quadraticCurveTo(s*.44,s*.1,s*.44,s*.3);c.lineTo(-s*.22,s*.3);c.closePath();
      if(G){c.fillStyle=G;c.fill();}else{const g=c.createLinearGradient(0,-s*.5,0,s*.3);g.addColorStop(0,'#6fae4e');g.addColorStop(1,'#3d6e2c');c.fillStyle=g;c.fill();c.strokeStyle='#22401a';c.lineWidth=s*.04;c.stroke();c.fillStyle='#9fd27a';c.fillRect(-s*.2,-s*.48,s*.32,s*.08);c.fillStyle='#22401a';c.fillRect(-s*.22,s*.24,s*.66,s*.06);}c.restore();}}
  else if(id==='slimering'&&!G&&ready(IMG.acc_slime_ring)){const im=IMG.acc_slime_ring,h=s*1.05,w=h*im.naturalWidth/im.naturalHeight;drawGlow(c,s*.05,-s*.12,s*.4,'140,230,160',.3+.1*Math.sin(T*2.5));c.drawImage(im,-w/2,-h/2,w,h);}
  else if(id==='charmghost'){c.strokeStyle=G||'#b58a3e';c.lineWidth=s*.05;c.beginPath();c.moveTo(-s*.2,-s*.38);c.quadraticCurveTo(0,-s*.12,s*.2,-s*.38);c.stroke();c.fillStyle=G||'#c9953e';c.beginPath();c.moveTo(0,-s*.14);c.lineTo(s*.2,s*.1);c.lineTo(0,s*.38);c.lineTo(-s*.2,s*.1);c.closePath();c.fill();}
  else if(id==='potion'){c.fillStyle=G||'rgba(235,110,150,.9)';c.beginPath();c.arc(0,s*.12,s*.36,0,TAU);c.fill();if(!G){c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(-s*.12,0,s*.08,0,TAU);c.fill();c.fillStyle='#e8eef4';c.fillRect(-s*.1,-s*.46,s*.2,s*.26);c.fillStyle='#8a5a32';c.fillRect(-s*.13,-s*.56,s*.26,s*.12);}}
  else if(id==='spark'){c.fillStyle=G||'#b78a5a';c.beginPath();c.moveTo(-s*.32,s*.4);c.quadraticCurveTo(-s*.42,-s*.1,-s*.12,-s*.22);c.lineTo(s*.12,-s*.22);c.quadraticCurveTo(s*.42,-s*.1,s*.32,s*.4);c.closePath();c.fill();if(!G){c.strokeStyle='#e2c068';c.lineWidth=s*.05;c.beginPath();c.moveTo(-s*.14,-s*.2);c.lineTo(s*.14,-s*.2);c.stroke();for(let k=0;k<4;k++)drawGlow(c,Math.sin(T*3+k*2)*s*.25,-s*.35-k*s*.08,s*.12,'255,230,140',.8);}}
  else if(id==='shield'){c.beginPath();c.moveTo(0,-s*.5);c.quadraticCurveTo(s*.32,-s*.38,s*.42,-s*.42);c.quadraticCurveTo(s*.44,s*.2,0,s*.55);c.quadraticCurveTo(-s*.44,s*.2,-s*.42,-s*.42);c.quadraticCurveTo(-s*.32,-s*.38,0,-s*.5);c.fillStyle=G||'#8a7a6a';c.fill();}
  else if(id==='hat'){c.beginPath();c.moveTo(-s*.5,s*.3);c.quadraticCurveTo(0,s*.12,s*.5,s*.3);c.quadraticCurveTo(s*.2,s*.12,s*.12,-s*.1);c.lineTo(-s*.1,-s*.6);c.lineTo(-s*.18,-s*.05);c.quadraticCurveTo(-s*.24,s*.14,-s*.5,s*.3);c.fillStyle=G||'#6a5a8a';c.fill();}
  c.restore();}
const SLOT_GHOST={head:'hat',chest:'cloak',boots:'boots',main:'staff',off:'shield',charm:'charmghost'};

/* ---------- HUD: the spellbook button and the "you found something" toast ---------- */
const BOOKBTN={x:30,y:30,r:19};
function drawBookBtn(){if(INTRO.on||INTRO.waiting||!PLAYER())return;const {x,y,r}=BOOKBTN;const tut=(TUT.stage===1||(NEWEQ.on&&CH===0))&&!MENU.open;
  ctx.save();ctx.globalAlpha=UI_FADE;
  if(tut){drawGlow(ctx,x,y,46+Math.sin(T*5)*6,'255,220,140',.55);}
  ctx.fillStyle='rgba(30,44,30,.35)';ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
  ctx.translate(x,y);ctx.rotate(-.12);
  ctx.fillStyle='#f3e6c4';ctx.fillRect(-9,-11,19,22);
  ctx.fillStyle='#6b3a5a';rr(-11,-12,19,24,3);ctx.fill();ctx.strokeStyle='#e6c068';ctx.lineWidth=1.2;rr(-9,-10,15,20,2);ctx.stroke();
  ctx.fillStyle='#f2d58a';ctx.beginPath();for(let k=0;k<10;k++){const a=k/10*TAU-Math.PI/2,rr_=k%2?2:5;ctx.lineTo(-1.5+Math.cos(a)*rr_,Math.sin(a)*rr_);}ctx.closePath();ctx.fill();
  ctx.fillStyle='#c8a050';ctx.fillRect(7,-3,4,6);
  ctx.restore();
  {const H_=HEROES[HERO];if(SCENE!=='garden'||H_.hp<H_.maxHp){ctx.save();ctx.globalAlpha=UI_FADE*.9;ctx.fillStyle='rgba(30,44,30,.35)';rr(x+24,y-12,78,24,12);ctx.fill();const hx=x+36,hy=y+1;ctx.fillStyle='#ff8a84';ctx.beginPath();ctx.moveTo(hx,hy+5);ctx.bezierCurveTo(hx-10,hy-2,hx-5,hy-8,hx,hy-3);ctx.bezierCurveTo(hx+5,hy-8,hx+10,hy-2,hx,hy+5);ctx.fill();ctx.fillStyle='#fdf8ec';ctx.font='700 12px "Alegreya SC", Georgia, serif';ctx.textAlign='left';ctx.fillText(`${H_.hp}/${H_.maxHp}`,hx+12,y+5);ctx.restore();}}
  if(MENU.newItems>0){ctx.save();ctx.globalAlpha=UI_FADE;drawGlow(ctx,x+14,y-13,12,'255,230,150',.6+.3*Math.sin(T*4));ctx.fillStyle='#ffe7a0';ctx.beginPath();ctx.arc(x+14,y-13,4,0,TAU);ctx.fill();ctx.restore();}
  if(tut&&!DLG.active){const by=y+r+18+Math.abs(Math.sin(T*4))*8;ctx.save();ctx.fillStyle='#fdf0c8';ctx.strokeStyle='rgba(60,40,20,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,by-10);ctx.lineTo(x+9,by+4);ctx.lineTo(x+3,by+4);ctx.lineTo(x+3,by+14);ctx.lineTo(x-3,by+14);ctx.lineTo(x-3,by+4);ctx.lineTo(x-9,by+4);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
    const txt=tw('New equipment! Tap the spellbook to wear it','New equipment! Click the spellbook (or press I) to wear it'),a=Math.min(1,TUT.stage===1?TUT.t*2:(performance.now()-NEWEQ.t0)/500);ctx.save();ctx.globalAlpha=a;ctx.font='500 15px Alegreya, Georgia, serif';ctx.textAlign='center';const w=ctx.measureText(txt).width+32,yy=H*.62;ctx.fillStyle='rgba(30,38,30,.55)';rr(W/2-w/2,yy-18,w,34,17);ctx.fill();ctx.fillStyle='#fdf8ec';ctx.fillText(txt,W/2,yy+5);
    ctx.font='italic 12px Alegreya, Georgia, serif';ctx.fillStyle='rgba(253,248,236,.7)';ctx.fillText('(or press I on a keyboard)',W/2,yy+32);ctx.restore();}}
function drawToast(){if(TOAST.t>3.6)return;const a=Math.min(1,TOAST.t*3,(3.6-TOAST.t)*2),y=H*.2-(1-Math.min(1,TOAST.t*3))*12;ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';
  const w=Math.min(W-40,250);ctx.fillStyle='rgba(60,40,20,.25)';rr(W/2-w/2+2,y-30,w,62,14);ctx.fill();ctx.fillStyle='#f6ecd2';rr(W/2-w/2,y-32,w,62,14);ctx.fill();ctx.strokeStyle='#c49a4e';ctx.lineWidth=1.5;ctx.stroke();
  drawGlow(ctx,W/2-w/2+32,y-1,26,'255,225,150',.5);drawIcon(ctx,TOAST.id||'bucket',W/2-w/2+32,y-1,34);
  ctx.fillStyle='#8a6a3a';ctx.font='700 10px "Alegreya SC", Georgia, serif';ctx.fillText('ADDED TO YOUR SATCHEL',W/2+20,y-11);ctx.fillStyle='#4f3c22';ctx.font='700 18px "Alegreya SC", Georgia, serif';ctx.fillText(TOAST.name,W/2+20,y+11);ctx.restore();}

