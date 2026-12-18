/* ---------- carrying the satchel from chapter to chapter ----------
   When a chapter is finished (`finishChapter`), everything Lum's party owns is remembered in progress under that chapter
   (`p.carry[id]`: satchel, ingredients, powder counts, each hero's gear, satchel size). Starting the next chapter from chapter
   select adds what was carried out of the chapter before it (`applyCarry(prev,next)`), so a replayed chapter only ever has what
   could be found before it. Left behind: key items and quest objects, and gear that belongs to someone who isn't in the next
   chapter (`CARRY_OWNER`, `CH_HEROES`). The Prologue's things are Cosmic's and stay with him (only its keepsake carries, as before).
   The satchel's size (`SATCAP`, starts at 8) grows through the story with `growSatchel(n)`; it counts only the Satchel tab's
   items. Weapons and armour have their own tabs (`bagCat`). */
let SATCAP=8;
const CH_HEROES={ch1:['lum','spar'],ch2:['lum','amroth','jak'],ch3:['lum','amroth','alma','spar']};
const CARRY_OWNER={jakaxe:'jak',jakstick:'jak',jakcoat:'jak',staff:'cosmic',cloak:'cosmic',boots:'cosmic',bucket:'cosmic',blade:'cosmic',shroud:'cosmic',gboots:'cosmic',slimering:'cosmic',amrothsword:'amroth',amrothshield:'amroth',sparsword:'spar',woodsword:'spar',dryadstaff:'alma',advrobe:'alma',advstaff:'alma',shellshield:'amroth',fangsword:'amroth',fangdagger:'spar'};
/* which tab of the satchel an item lives in: Satchel (things to use, trade goods, key items), Weapons, Armor (shields, clothes, boots, charms), Ingredients */
function bagCat(id){const it=ITEMS[id];if(!it)return 'bag';if(id==='bucket'&&CH===0)return 'bag';if(it.slot==='main')return 'wpn';if(it.slot)return 'arm';if(it.kind==='mat')return 'ing';return 'bag';}
function saveCarry(id,p){if(!CH_HEROES[id])return;const gear={};for(const h in PARTY){if(!HEROES[h])continue;gear[h]={};for(const s in PARTY[h])if(PARTY[h][s])gear[h][s]=PARTY[h][s];}
  p.carry=p.carry||{};p.carry[id]={bag:BAG.slice(),mats:Object.assign({},MATS),powders:Object.assign({},POWDERS),gear,cap:SATCAP};}
function applyCarry(prev,next){SATCAP=8;let c=null;try{c=(readProg().carry||{})[prev];}catch(e){}if(!c)return false;const keep=CH_HEROES[next]||['lum'];
  const ok=id=>{const it=ITEMS[id];if(!it||it.kind==='key')return false;const o=CARRY_OWNER[id];return !o||keep.includes(o);};
  for(const h in c.gear||{}){const G=c.gear[h];for(const s in G){const id=G[s];if(!ok(id))continue;
    if(!keep.includes(h)||!PARTY[h]){BAG.push(id);continue;}   /* someone who isn't coming: their things go in the satchel (if anyone can use them) */
    const cur=PARTY[h][s];if(cur===id)continue;if(s==='charm'&&cur){BAG.push(id);continue;}   /* the chapter's keepsake stays on; the old charm goes in the Armor tab */
    if(cur)BAG.push(cur);PARTY[h][s]=id;}}
  for(const id of c.bag||[]){if(!ok(id))continue;if(ITEMS[id].kind==='mat'){if(!BAG.includes(id))BAG.push(id);continue;}BAG.push(id);}
  for(const k in c.mats||{})MATS[k]=(MATS[k]||0)+c.mats[k];
  for(const k in c.powders||{})POWDERS[k]=Math.max(POWDERS[k]||0,c.powders[k]);
  /* each piece of gear is one of a kind: drop copies the chapter's own kit already gave */
  const seen=new Set();for(const h in PARTY)for(const s in PARTY[h])if(PARTY[h][s])seen.add(PARTY[h][s]);
  for(let i=0;i<BAG.length;i++){const id=BAG[i];if(!ITEMS[id]||!ITEMS[id].slot)continue;if(seen.has(id)){BAG.splice(i,1);i--;}else seen.add(id);}
  for(const h of keep)if(HEROES[h])try{syncMaxHp(h);}catch(e){}
  SATCAP=Math.max(8,c.cap||8);return true;}
/* the story widens the satchel (a bigger pouch, a gift…): call with how many more kinds of item it holds */
function growSatchel(n){SATCAP+=n;try{learnBanner(`Lum's satchel can now hold ${SATCAP} items!`);}catch(e){}}
