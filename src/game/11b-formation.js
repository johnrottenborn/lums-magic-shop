/* ---------- battle formation: front row and back row ----------
   Set in the spellbook (the row tag beside each hero's name on the character page; Prologue and every chapter), saved in
   `lum_form`. Front row: melee attacks hit harder and the hero takes more damage. Back row: melee attacks hit softer and the hero
   takes less damage. Ranged attacks (Lum's powders and pouches, Thunderfury's lightning, Starfall) are the same from either row.
   Each weapon says whether it is melee or ranged (`range` in ITEMS); a hero with no weapon fights melee, except Lum. */
const FORM_DEF={cosmic:'front',amroth:'front',spar:'front',jak:'front',lum:'back',alma:'back'};
let FORM={};try{FORM=JSON.parse(localStorage.getItem('lum_form')||'{}')||{};}catch(e){FORM={};}
function rowOf(id){return FORM[id]||FORM_DEF[id]||'front';}
function setRow(id,r){FORM[id]=r;try{localStorage.setItem('lum_form',JSON.stringify(FORM));}catch(e){}}
const HERO_RANGE={lum:'ranged'};
function heroRange(id){const w=PARTY[id]&&PARTY[id].main,it=w&&ITEMS[w];return (it&&it.range)||HERO_RANGE[id]||'melee';}
const ROWK={front:{deal:1.25,take:1.25},back:{deal:.75,take:.75}};
/* damage a hero deals: changed by row only for melee */
function rowDeal(id,d,melee){if(melee===undefined)melee=heroRange(id)==='melee';if(!melee||d<=0)return d;return Math.max(1,Math.round(d*ROWK[rowOf(id)].deal));}
/* damage a hero takes, from any foe attack */
function rowTake(id,d){if(d<=0)return d;return Math.max(1,Math.round(d*ROWK[rowOf(id)].take));}
/* the row tag on the character page: tap to switch rows */
function drawRowTag(c,x,y,MH){const r=rowOf(MH),lab=r==='front'?'Front Row':'Back Row',w=104,h=28,col=HCOL[MH]||'#5a3d22';
  c.save();c.fillStyle=r==='front'?col:'#efe0bc';rr(x-w,y,w,h,14);c.fill();c.strokeStyle=col;c.lineWidth=2;c.stroke();
  c.fillStyle=r==='front'?'#fbf3dd':col;c.font='700 13.5px "Alegreya SC", Georgia, serif';c.textAlign='center';c.fillText(lab+'  ⇄',x-w/2,y+19);c.restore();
  hit(x-w,y,w,h,()=>{setRow(MH,r==='front'?'back':'front');try{sfxPage(.8);}catch(e){}});}
