/* ---------- the spellbook itself ----------
   Party portraits along the top, then either a two-page spread (wide screens)
   or a single page that flips between Character and Satchel (phones).
   Everything is drawn in "book space" and scaled to fit the screen. */
const HCOL={lum:'#7a4f9a',jak:'#7a5a32',cosmic:'#4a6fb5',spar:'#9a2f2f',amroth:'#4d5d8f'};
const HSUB={lum:"Keeper of the magic shop  ·  powder-maker",jak:"Lost traveller  ·  axeman",spar:"Young swordsman  ·  fire blade",amroth:"Gatekeeper of the Worldbind  ·  sword and shield",cosmic:"Lum's apprentice  ·  aspiring wizard"};
const HCOMBO={lum:'Starfall',jak:'Thunderfury',get spar(){return sparCub()?"Cub's Fury":'Blazing Edge';},amroth:'Lion\'s Fury'};
const FACEIMG={lum:'face_lum',jak:'face_jak',cosmic:'face_cosmic',spar:'face_spar',amroth:'face_amroth'};
const STATIMG={atk:'stat_atk',def:'stat_def',mag:'stat_mag',spd:'stat_spd'};
const BK={spread:false,W:380,H:590,top:108,bot:104,r:30};
function menuLayout(){const sp=W>H*1.15&&W>=640;BK.spread=sp;if(sp)Object.assign(BK,{W:780,H:500,top:92,bot:46,r:22});else Object.assign(BK,{W:380,H:590,top:88,bot:104,r:21});BK.task=0;}   /* the party sits on the book as tabs; the task stays on the HUD */
function wrapText(c,text,maxW){const words=text.split(' '),out=[];let cur='';for(const w_ of words){const t=cur?cur+' '+w_:w_;if(c.measureText(t).width>maxW&&cur){out.push(cur);cur=w_;}else cur=t;}out.push(cur);return out;}
let HX=null;   /* set while an inline item card is drawn scaled, so its tap areas scale with it */
function hit(x,y,w,h,act){if(HX){x=HX.px+(x-HX.px)*HX.s;y=HX.py+(y-HX.py)*HX.s;w*=HX.s;h*=HX.s;}MENU.hits.push({x,y,w,h,act});}
function tutRing(c,x,y,r){const p=.5+.5*Math.sin(T*6);c.save();c.strokeStyle=`rgba(232,170,60,${(.6+.4*p).toFixed(3)})`;c.lineWidth=3;c.beginPath();c.arc(x,y,r+4+p*3,0,TAU);c.stroke();c.restore();}
function tutBox(c,x,y,w,h,r){const p=.5+.5*Math.sin(T*6);c.save();c.strokeStyle=`rgba(232,170,60,${(.6+.4*p).toFixed(3)})`;c.lineWidth=3;rr(x-5-p*2,y-5-p*2,w+10+p*4,h+10+p*4,r+4);c.stroke();c.restore();}
function tutArrow(c,x,y,dir){const b=Math.abs(Math.sin(T*4))*7;c.save();c.translate(x,y+dir*b);c.scale(1,dir);c.fillStyle='#e8aa3c';c.strokeStyle='#6b4318';c.lineWidth=1.5;c.beginPath();c.moveTo(0,0);c.lineTo(10,-13);c.lineTo(4,-13);c.lineTo(4,-26);c.lineTo(-4,-26);c.lineTo(-4,-13);c.lineTo(-10,-13);c.closePath();c.fill();c.stroke();c.restore();}
function drawStar5(c,x,y,r,on){c.beginPath();for(let k=0;k<10;k++){const a=k/10*TAU-Math.PI/2,q=k%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();if(on){c.fillStyle='#e0b24a';c.fill();c.strokeStyle='#a87a22';}else c.strokeStyle='#c4ad7e';c.lineWidth=1.5;c.stroke();}
function hpCol(f){return f>.5?'#6a9a4a':f>.25?'#d9a03a':'#c8642e';}
function drawParch(c,x,y,w,h,rad){const g=c.createRadialGradient(x+w/2,y+h*.45,40,x+w/2,y+h/2,Math.max(w,h)*.68);g.addColorStop(0,'#fbf3dd');g.addColorStop(.75,'#f3e5c2');g.addColorStop(1,'#e2cc9c');c.fillStyle=g;rr(x,y,w,h,rad);c.fill();
  const gp=paperGrain(c);if(gp){c.save();rr(x,y,w,h,rad);c.clip();c.fillStyle=gp;c.fillRect(x,y,w,h);c.restore();}}
/* a fine, even paper grain (made once) */
let PGRAIN=null;
function paperGrain(c){if(PGRAIN&&PGRAIN.c===c)return PGRAIN.p;const cv=document.createElement('canvas');cv.width=cv.height=96;const g=cv.getContext('2d'),d=g.createImageData(96,96);
  for(let i=0;i<d.data.length;i+=4){const v=hash(i,7,31),dk=v<.5;d.data[i]=dk?120:255;d.data[i+1]=dk?86:250;d.data[i+2]=dk?40:235;d.data[i+3]=Math.floor(Math.abs(v-.5)*2*22);}
  g.putImageData(d,0,0);for(let k=0;k<40;k++){g.strokeStyle=`rgba(140,100,50,${(.03+hash(k,3,9)*.04).toFixed(3)})`;g.lineWidth=.6;const y_=hash(k,1,9)*96,x_=hash(k,2,9)*96;g.beginPath();g.moveTo(x_,y_);g.lineTo(x_+8+hash(k,4,9)*18,y_+hash(k,5,9)*2-1);g.stroke();}
  PGRAIN={c,p:c.createPattern(cv,'repeat')};return PGRAIN.p;}
/* stacked page edges peeking out under a page: side -1 = left, 1 = right */
function pageEdges(c,x,y,w,h,side){for(let k=3;k>=1;k--){const o=k*2.2;c.fillStyle=k%2?'#d9c49a':'#eadbb6';rr(x+(side>0?o:-o),y+o*.6,w,h,8);c.fill();}
  c.strokeStyle='rgba(120,85,45,.25)';c.lineWidth=.8;for(let k=1;k<=3;k++){const o=k*2.2,ex=side>0?x+w+o:x-o;c.beginPath();c.moveTo(ex,y+12);c.lineTo(ex,y+h-8+o*.6);c.stroke();}
  c.beginPath();c.moveTo(x+12,y+h+6.6);c.lineTo(x+w-12,y+h+6.6);c.stroke();}
/* the shadow where a page curves into the spine: side -1 = gutter on the page's left, 1 = on its right */
function gutter(c,x,y,h,side,wd){const g=c.createLinearGradient(x,0,x-side*wd,0);g.addColorStop(0,'rgba(70,40,15,.38)');g.addColorStop(.35,'rgba(90,55,20,.14)');g.addColorStop(1,'rgba(90,55,20,0)');c.fillStyle=g;c.fillRect(side<0?x:x-wd,y,wd,h);}
/* use a potion (or anything that heals) on one party member */
function useOn(who){const P=MENU.pick;if(!P)return;const it=ITEMS[P.id],H_=HEROES[who],i=BAG.indexOf(P.id);if(i<0||!it){MENU.pick=null;MENU.sel=null;return;}
  if(H_.hp>=H_.maxHp){MENU.note=H_.name+' is already feeling great!';MENU.noteT=2;return;}
  const amt=healRoll(it);H_.hp=Math.min(H_.maxHp,H_.hp+amt);BAG.splice(i,1);STATS.items++;sfxItem();MENU.note=`${H_.name} healed ${amt} HP!`;MENU.noteT=1.8;MENU.pick=null;MENU.sel=null;}
/* round portraits for everyone in the party; the open page's hero glows */
/* the current task, like the in-game TASK banner, above the party */
function drawMenuTask(c){if(!BK.task)return;const w=Math.min(BK.W-20,360),x=BK.W/2-w/2,y=-BK.top+4,h=44;c.save();c.fillStyle='rgba(24,26,22,.82)';rr(x,y,w,h,12);c.fill();c.textAlign='center';c.textBaseline='alphabetic';
  c.fillStyle='#e2c27a';c.font='700 11px "Alegreya SC", Georgia, serif';c.fillText('TASK',BK.W/2,y+16);c.fillStyle='#f4ecdc';c.font='15px Alegreya, Georgia, serif';let t=GOAL.text;while(c.measureText(t).width>w-24&&t.length>4)t=t.slice(0,-2);if(t!==GOAL.text)t=t.trimEnd()+'…';c.fillText(t,BK.W/2,y+35);c.restore();}
/* the party as leather tabs tucked into the top of the book: the open hero's tab stands taller in their colour */
function drawParty(c,members,MH){const pick=!!MENU.pick,tw=BK.spread?66:62,gap=6;let x=(BK.spread?40:30)+tw/2;
  for(const id of members){const H_=HEROES[id],on=id===MH,col=HCOL[id]||'#666',th=on?66:54,ty=-th,r=BK.r,fx=x,fy=ty+r+7;
    if(pick)drawGlow(c,fx,fy,r*2.2,'255,215,120',.35+.2*Math.sin(T*5));
    c.fillStyle='rgba(0,0,0,.3)';rr(x-tw/2+2,ty+3,tw,th+20,12);c.fill();
    {const g=c.createLinearGradient(0,ty,0,0);if(on){g.addColorStop(0,col);g.addColorStop(1,'#2e1812');}else{g.addColorStop(0,'#6a3a2a');g.addColorStop(1,'#3a1d15');}c.fillStyle=g;rr(x-tw/2,ty,tw,th+20,12);c.fill();}
    c.strokeStyle=on?'rgba(240,205,130,.8)':'rgba(220,180,110,.4)';c.setLineDash([4,3]);c.lineWidth=1.2;rr(x-tw/2+4,ty+4,tw-8,th+12,9);c.stroke();c.setLineDash([]);
    c.fillStyle='#f3e6c4';c.beginPath();c.arc(fx,fy,r,0,TAU);c.fill();
    const im=IMG[FACEIMG[id]];if(ready(im)){c.save();c.beginPath();c.arc(fx,fy,r-1,0,TAU);c.clip();if(!on&&!pick)c.globalAlpha=.8;c.drawImage(im,fx-r,fy-r,r*2,r*2);c.restore();}
    c.lineWidth=2.5;c.strokeStyle=on?'#e8c060':pick?`rgba(240,190,80,${(.7+.3*Math.sin(T*5)).toFixed(3)})`:'rgba(200,160,100,.7)';c.beginPath();c.arc(fx,fy,r,0,TAU);c.stroke();
    if(on||pick){const bw=tw-18,by=fy+r+6,f=clamp(H_.hp/H_.maxHp,0,1);c.fillStyle='rgba(20,10,10,.6)';rr(x-bw/2,by,bw,5,2.5);c.fill();if(f>0){c.fillStyle=hpCol(f);rr(x-bw/2,by,Math.max(5,bw*f),5,2.5);c.fill();}}
    if(pick){c.fillStyle='#fdf6e3';c.font='700 13px "Alegreya SC", Georgia, serif';c.textAlign='center';c.fillText(`${H_.hp}/${H_.maxHp}`,x,ty-8);}
    hit(x-tw/2,ty-(pick?22:6),tw,th+(pick?26:10),()=>{if(MENU.pick){useOn(id);return;}if(!on){MENU.who=id;MENU.sel=null;sfxPage(.4);}});
    x+=tw+gap;}}
/* the hero standing in a slowly turning magic circle */
function drawDoll(c,MH,fx,fy,k){c.save();c.translate(fx,fy);c.scale(k,k);
  c.save();c.translate(0,-6);c.scale(1,.3);c.strokeStyle='rgba(90,120,190,.35)';c.lineWidth=2;c.beginPath();c.arc(0,0,74,0,TAU);c.stroke();c.lineWidth=1;c.beginPath();c.arc(0,0,62,0,TAU);c.stroke();c.rotate(T*.25);for(let q=0;q<12;q++){c.rotate(TAU/12);c.fillStyle='rgba(90,120,190,.4)';c.fillRect(64,-2,8,4);}c.restore();
  drawGlow(c,0,-90,90,'180,210,255',.18+.05*Math.sin(T*1.6));const b=Math.sin(T*2.2);c.scale(1-.004*b,1+.009*b);
  /* sizes are all set against Alma (her art stands ~184 tall here): Lum exactly her height, Jak and Amroth taller, Sariel a child */
  if(MH==='lum'&&ready(atlas)){const sp=.83,dw=FW*sp,dh=FH*sp;c.drawImage(atlas,37*FW,0,FW,FH,-dw/2,-dh*(274/280),dw,dh);}
  else if(MH==='jak'){c1Frame(c,'jak2','down',0,0,0,240,false,1,0);}
  else if(MH==='spar'){if(CH>=3&&sarGrown())c1Frame(c,'boy2','down',0,0,0,185,false,1,0);else if(CH>=3)c1Frame(c,'boy','down',0,0,0,162,false,1,0);else c1Frame(c,'spar','bidle',0,0,0,200,false,1,0);}
  else if(MH==='alma'){c1Frame(c,'alma','idle',0,0,0,196,false,1,0);}
  else if(MH==='amroth'){c1Frame(c,'amroth','down',0,0,0,246,false,1,0);}
  else if(ready(catlas)){const sp=.74,dw=CFW*sp,dh=CFH*sp,fr=bladeFr(16);c.translate(-dw/2,-dh*(264/270));c.drawImage(cosSheet(),fr*CFW,0,CFW,CFH,0,0,dw,dh);c.scale(sp,sp);if(PARTY[MH].head==='bucket')drawBucketHat(c,fr);}
  c.restore();}
function drawSlot(c,MH,k,label,x,y,s){const id=PARTY[MH][k],sel=MENU.sel&&MENU.sel.kind==='slot'&&MENU.sel.slot===k;
  if(sel)drawGlow(c,x+s/2,y+s/2,s*.85,'255,215,120',.45);
  c.fillStyle=id?'#f3e6c4':'rgba(243,230,196,.4)';rr(x,y,s,s,12);c.fill();
  if(id){c.strokeStyle='#c49a4e';c.lineWidth=2;}else{c.strokeStyle='#d6c39a';c.lineWidth=2;c.setLineDash([5,4]);}rr(x,y,s,s,12);c.stroke();c.setLineDash([]);
  if(sel){c.strokeStyle='#e0a83a';c.lineWidth=3;rr(x-2,y-2,s+4,s+4,13);c.stroke();}
  c.save();if(!id)c.globalAlpha=.7;drawIcon(c,id||SLOT_GHOST[k],x+s/2,y+s*.42,s*.56,!id);c.restore();
  c.fillStyle=id?'#5a3d22':'#9a8060';c.font=`700 ${Math.round(s*.16)}px "Alegreya SC", Georgia, serif`;c.textAlign='center';c.fillText(label,x+s/2,y+s-7);
  hit(x,y,s,s,()=>{MENU.sel={kind:'slot',slot:k};MENU.pick=null;sfxPage(.35);});}
function previewDelta(MH){if(!MENU.sel||MENU.sel.kind!=='bag')return null;const id=BAG[MENU.sel.i],it=ITEMS[id];if(!it||!it.slot)return null;const cur=PARTY[MH][it.slot],cs=(cur&&ITEMS[cur]&&ITEMS[cur].stats)||{},ns=it.stats||{},d={};let any=0;for(const k of ['atk','def','mag','spd']){const v=(ns[k]||0)-(cs[k]||0);if(v){d[k]=v;any=1;}}return any?d:null;}
function drawCharPage(c,x,y,w,h,MH,prev){const col=HCOL[MH]||'#5a3d22',H_=HEROES[MH],st=statLine(MH);
  c.textAlign='left';c.fillStyle=col;c.font='700 30px "Alegreya SC", Georgia, serif';c.fillText(H_.name,x+18,y+42);drawRowTag(c,x+w-74,y+20,MH);   /* battle formation (11b) */
  c.font='italic 13.5px Alegreya, Georgia, serif';c.fillStyle='#7a5a3a';c.fillText(HSUB[MH]||'',x+18,y+62);
  const s=Math.min(BK.spread?70:80,Math.floor((h*.5-24)/3)),g=12,top=y+78,colH=s*3+g*2;
  [['main','Main'],['off','Off-hand'],['charm','Charm']].forEach(([k,l],i)=>drawSlot(c,MH,k,l,x+16,top+i*(s+g),s));
  [['head','Head'],['chest','Body'],['boots','Boots']].forEach(([k,l],i)=>drawSlot(c,MH,k,l,x+w-16-s,top+i*(s+g),s));
  const ax=x+16+s+12,aw=w-2*(16+s+12),ar=Math.min(aw/2,colH*.45);c.fillStyle='rgba(226,206,160,.5)';c.beginPath();c.moveTo(ax,top+colH);c.lineTo(ax,top+ar);c.quadraticCurveTo(ax,top,ax+aw/2,top);c.quadraticCurveTo(ax+aw,top,ax+aw,top+ar);c.lineTo(ax+aw,top+colH);c.closePath();c.fill();
  drawDoll(c,MH,ax+aw/2,top+colH-8,Math.min((colH-16)/205,aw/140));
  let yy=top+colH+28;
  c.font='700 15px "Alegreya SC", Georgia, serif';c.fillStyle='#4a3420';c.textAlign='left';c.fillText('Health',x+18,yy);c.textAlign='right';c.fillText(`${H_.hp} / ${H_.maxHp}`,x+w-18,yy);
  yy+=8;const f=clamp(H_.hp/H_.maxHp,0,1);c.fillStyle='#e6d6b0';rr(x+18,yy,w-36,10,5);c.fill();if(f>0){c.fillStyle=hpCol(f);rr(x+18,yy,Math.max(10,(w-36)*f),10,5);c.fill();}
  yy+=24;const tw_=(w-36-18)/4,th=56;
  ['atk','def','mag','spd'].forEach((k,i)=>{const tx=x+18+i*(tw_+6),d=prev&&prev[k];c.fillStyle='#f3e6c4';rr(tx,yy,tw_,th,10);c.fill();if(d){c.strokeStyle=d>0?'#6a9a4a':'#c0604a';c.lineWidth=2;rr(tx,yy,tw_,th,10);c.stroke();}
    const im=IMG[STATIMG[k]],is=Math.min(30,tw_*.42);if(ready(im))c.drawImage(im,tx+6,yy+6,is,is);
    c.textAlign='center';c.fillStyle='#8a6a42';c.font='700 10.5px "Alegreya SC", Georgia, serif';c.fillText(k.toUpperCase(),tx+6+is/2,yy+th-8);
    c.textAlign='right';c.fillStyle='#3b2a1c';c.font='700 24px "Alegreya SC", Georgia, serif';c.fillText(st[k]+(d||0),tx+tw_-8,yy+(d?28:36));
    if(d){c.font='700 13px "Alegreya SC", Georgia, serif';c.fillStyle=d>0?'#3f7a2e':'#a8402e';c.fillText((d>0?'+':'')+d,tx+tw_-8,yy+46);}});
  yy+=th+30;if(CH>0&&HCOMBO[MH]){c.textAlign='left';c.font='700 15px "Alegreya SC", Georgia, serif';c.fillStyle='#4a3420';c.fillText('Combo · '+HCOMBO[MH],x+18,yy);const n=comboOf(MH);for(let i=0;i<COMBO_MAX;i++)drawStar5(c,x+w-27-(COMBO_MAX-1-i)*22,yy-5,9,i<n);}}
/* the satchel grid: everything but mixing ingredients (those have their own tab); trade goods like Fox Tail, Wisp Silk and Sea Gems show here with their count */
function bagVis(MH,tb='bag'){const VIS=[],seen={};BAG.forEach((b,i)=>{if(MH!=='cosmic'&&!(ITEMS[b]&&(ITEMS[b].kind!=='mat'||!ING_ORDER.includes(b))))return;{const k=bagCat(b);if(!(k===tb||(tb==='bag'&&k==='ing')))return;}if(seen[b]!==undefined)return;seen[b]=i;VIS.push(i);});return VIS;}
function drawBagPage(c,x,y,w,h,MH){const col=HCOL[MH]||'#7a4f9a',showIng=MH!=='cosmic',mv=BK.spread&&CH>0;let tb=showIng?(MENU.tab||'bag'):'bag';if(tb==='moves'&&!mv)tb='bag';
  const ty=y+22;let tx=x+18;const tabs=[['bag',`Satchel  ${satchelSlots()}/${SATCAP}`],['wpn','Weapons'],['arm','Armor']];if(showIng)tabs.push(['ing','Ingredients']);if(mv)tabs.push(['moves','Moves']);
  /* the tabs shrink to fit the page: Satchel, Weapons, Armor, Ingredients (and Moves on a desktop spread) */
  let fz=16,pad=30;const fit=()=>{c.font=`700 ${fz}px "Alegreya SC", Georgia, serif`;return tabs.reduce((s,[k,l])=>s+c.measureText(l).width+pad+6,0)-6;};const avail=BK.spread?w-30:w-78;while(fit()>avail&&fz>10.5){fz-=.5;pad=Math.max(14,pad-1.5);}tx=x+15+(avail-fit())/2;   /* (on the phone, clear of the bookmark ribbon) */
  for(const [k,l] of tabs){const tw2=c.measureText(l).width+pad,on=tb===k;
    if(on){c.fillStyle=col;rr(tx,ty,tw2,40,20);c.fill();}else{c.strokeStyle='#d6c39a';c.lineWidth=2;rr(tx+1,ty+1,tw2-2,38,19);c.stroke();}
    c.fillStyle=on?'#fbf3dd':'#5a3d22';c.textAlign='center';c.fillText(l,tx+tw2/2,ty+26);hit(tx,ty-4,tw2,48,()=>{MENU.tab=k;MENU.sel=null;MENU.pick=null;sfxPage(.35);});tx+=tw2+6;}
  const gy=ty+58;
  if(tb==='ing'){drawIngTab(c,x,w,gy,y+h-10);return;}
  if(tb==='moves'){drawMoves(c,x,w,gy-6,y+h-12,MH);return;}
  /* every item is shown: a satchel pushed past 8 (pickups, swapping gear) grows extra rows instead of hiding things */
  const VIS=bagVis(MH,tb),bagN=id=>BAG.filter(b=>b===id).length,gap=10,rows=Math.max(2,Math.ceil(VIS.length/4)),cs=Math.min(84,(w-36-gap*3)/4,(y+h-gy-48-gap*(rows-1))/rows),gx=x+(w-(cs*4+gap*3))/2;
  for(let i=0;i<rows*4;i++){const cx=gx+(i%4)*(cs+gap),cy=gy+Math.floor(i/4)*(cs+gap),bi=VIS[i],id=bi===undefined?undefined:BAG[bi],sel=bi!==undefined&&MENU.sel&&MENU.sel.kind==='bag'&&MENU.sel.i===bi;
    if(!id){c.strokeStyle='#e3d3ab';c.lineWidth=2;c.setLineDash([5,4]);rr(cx,cy,cs,cs,12);c.stroke();c.setLineDash([]);continue;}
    if(sel)drawGlow(c,cx+cs/2,cy+cs/2,cs*.85,'255,215,120',.45);
    c.fillStyle='#f3e6c4';rr(cx,cy,cs,cs,12);c.fill();c.strokeStyle=sel?col:'#d6c39a';c.lineWidth=sel?3:2;rr(cx,cy,cs,cs,12);c.stroke();
    drawIcon(c,id,cx+cs/2,cy+cs/2+1,cs*.6);
    {const nn=ITEMS[id].kind==='mat'?(MATS[id]||0):bagN(id);if(nn>1||ITEMS[id].kind==='mat'){c.fillStyle='#3b2a1c';c.font='700 15px "Alegreya SC", Georgia, serif';c.textAlign='right';c.fillText('×'+nn,cx+cs-6,cy+cs-6);}}
    hit(cx,cy,cs,cs,()=>{MENU.sel={kind:'bag',i:bi};MENU.pick=null;sfxPage(.35);if(TUT.stage===2&&id==='bucket'){TUT.stage=3;TUT.t=0;}});
    if(TUT.stage===2&&id==='bucket'){tutRing(c,cx+cs/2,cy+cs/2,cs*.55);tutArrow(c,cx+cs/2,cy-6,1);}}
  if(!BK.spread)BK.inl={top:gy+cs*rows+gap*(rows-1)+14,bottom:y+h-10};
  c.font='italic 14px Alegreya, Georgia, serif';c.fillStyle='#8a7050';c.textAlign='center';c.fillText(VIS.length?tw('Tap an item to read about it.','Click an item to read about it.'):tb==='wpn'?'No spare weapons… for now.':tb==='arm'?'No spare armor… for now.':'Your satchel is empty… for now.',x+w/2,gy+cs*rows+gap*(rows-1)+34);}
/* what each hero can do in battle: Lum's powders, Jak's trap, everyone's attack, combo and guard */
const PDESC={spark:"A pinch of starlight that stings a foe. It never runs out.",frost:"Light damage that can freeze a foe, so it loses its turn.",thorn:"Thorns wrap a foe and weaken its attacks for three turns.",moon:"Strong against the undead and breaks their spells. A well-timed throw can make other foes drowsy.",venom:"1–3 damage, then poisons the foe for 1–3 of its turns."};
const MOVEDESC={
  jak:{atk:"A swing of his axe.",combo:"Lightning gathers on his axe and leaps to every foe.",guard:"A perfect guard strikes back half the time."},
  spar:{atk:"A quick slash of his sword.",get combo(){return sparCub()?"Five quick slashes. Tap as each ring meets the star; then Amroth steps in with a heavy finishing blow.":"A sweeping fire slash that burns through every foe.";}},
  amroth:{atk:"A heavy blow of the Gatekeeper's Sword.",combo:"Ten rapid strikes. Tap as each ring meets the star; the last is a crushing blow.",guard:"A perfect guard earns him a combo star (and mends Alma 2 HP when she fights beside him)."},
  lum:{combo:"Stars rain down on every foe."},cosmic:{atk:"A swing of his blade."}};
function moveList(MH){const L=[],D=MOVEDESC[MH]||{},im=k=>(c,x,y,z)=>{const i=IMG[k];if(ready(i))c.drawImage(i,x-z/2,y-z/2,z,z);};
  if(MH==='lum')for(const [id,name,,key] of POWDER_LIST)L.push({icon:(c,x,y,z)=>drawPowderIcon(c,id,x,y,z),title:name,tag:key?'×'+(POWDERS[key]||0):'∞',dim:key&&!(POWDERS[key]>0),desc:PDESC[id]||''});
  else{const wpn=PARTY[MH]&&PARTY[MH].main;L.push({icon:wpn?(c,x,y,z)=>drawIcon(c,wpn,x,y,z):im('stat_atk'),title:'Attack',desc:(D.atk||'A strike at one foe.')+' Tap as the ring touches the star for extra damage.'});}
  if(MH==='alma'){L.push({icon:im('icon9_bottle_heart'),title:'Heal',desc:"Mends one friend, more the more hurt they are. Tap as the ring meets the star to heal half again and Shelter them (their next hit is halved)."});
    if(0)L.push({icon:im('icon21_staff_vine_glow'),title:'Bless',desc:"Renew (2 HP each round), Ward (less damage) or Vigor (+2 damage) for 3 rounds; Cleanse (cures poison, +3 HP); or Revive a fallen friend. Every heal and blessing earns a combo star, and those on Amroth earn him one too."});
    L.push({icon:im('icon16_wisp_lantern'),title:"Alma's Grace",desc:"Once a battle, while Alma stands, a friend who would fall is left on 1 HP."});}
  if(MH==='lum'&&hasCantrip())L.push({icon:im('icon21_wand_swirl'),title:'Cantrip',tag:'passive',desc:"Mai's gift. Half the time, a powder Lum throws isn't used up."});
  if(MH==='jak')L.push({icon:im('icon17_trap_beast'),title:'Beast Trap',desc:"Set a trap at a friend's feet. The next foe to attack them springs it, taking damage and losing its attack. One trap at a time."});
  if(HCOMBO[MH]&&CH>0)L.push({icon:(c,x,y,z)=>{c.fillStyle='#e8b84a';c.strokeStyle='#8a5a1a';c.lineWidth=2;drawStar5(c,x,y,z*.42,true);},title:HCOMBO[MH],stars:comboOf(MH),desc:D.combo+' Fill all five stars with well-timed hits to use it.'});
  L.push({icon:im('stat_def'),title:'Guard',desc:'Tap just before a foe hits to take less damage.'+(D.guard?' '+D.guard:'')});
  return L;}
function drawMoves(c,x,w,y0,y1,MH){const L=moveList(MH);let k=1,rows;
  for(;k>.7;k-=.06){c.font=`${(13.5*k).toFixed(1)}px Alegreya, Georgia, serif`;const tile=44*k,dw=w-36-tile-12;rows=L.map(m=>{const ln=wrapText(c,m.desc,dw);return{m,ln,h:Math.max(tile+12,(26+ln.length*17)*k+8)};});if(rows.reduce((a,r)=>a+r.h,0)<=y1-y0)break;}
  const tile=44*k,lh=17*k;let yy=y0;
  rows.forEach((r,i)=>{const m=r.m,ix=x+18,tx=ix+tile+12;c.globalAlpha=m.dim?.5:1;
    c.fillStyle='#f3e6c4';rr(ix,yy+6,tile,tile,10);c.fill();c.strokeStyle='#d6c39a';c.lineWidth=1.6;rr(ix,yy+6,tile,tile,10);c.stroke();m.icon(c,ix+tile/2,yy+6+tile/2,tile*.78);
    c.textAlign='left';c.fillStyle='#3b2a1c';c.font=`700 ${(16*k).toFixed(1)}px "Alegreya SC", Georgia, serif`;c.fillText(m.title,tx,yy+21*k+2);
    if(m.tag){c.textAlign='right';c.fillStyle='#6a5038';c.fillText(m.tag,x+w-18,yy+21*k+2);}
    if(m.stars!==undefined)for(let s_=0;s_<COMBO_MAX;s_++)drawStar5(c,x+w-24-(COMBO_MAX-1-s_)*17*k,yy+16*k+2,7*k,s_<m.stars);
    c.textAlign='left';c.fillStyle='#6a5038';c.font=`${(13.5*k).toFixed(1)}px Alegreya, Georgia, serif`;r.ln.forEach((t,j)=>c.fillText(t,tx,yy+(40+j*17)*k+2));
    c.globalAlpha=1;yy+=r.h;if(i<rows.length-1){c.strokeStyle='rgba(150,110,60,.2)';c.lineWidth=1;c.beginPath();c.moveTo(x+18,yy);c.lineTo(x+w-18,yy);c.stroke();}});}
function drawMovesPage(c,x,y,w,h,MH){const col=HCOL[MH]||'#5a3d22';c.textAlign='left';c.fillStyle=col;c.font='700 30px "Alegreya SC", Georgia, serif';c.fillText(HEROES[MH].name,x+18,y+42);
  c.font='italic 13.5px Alegreya, Georgia, serif';c.fillStyle='#7a5a3a';c.fillText('Moves in battle',x+18,y+62);drawMoves(c,x,w,y+76,y+h-12,MH);}
/* the parchment card for whatever is selected */
function drawItemCard(c,cx,cy,cw,MH,members,inl){let id=null,fromSlot=null;if(MENU.sel.kind==='bag')id=BAG[MENU.sel.i];else{fromSlot=MENU.sel.slot;id=PARTY[MH][fromSlot];}
  const it=id?ITEMS[id]:null,pick=!!MENU.pick;
  c.font='italic 14.5px Alegreya, Georgia, serif';const lines=wrapText(c,it?it.desc:'Nothing is worn here yet.',cw-44);
  // gear in the satchel that fits this slot, so it can be equipped right here
  const opts=fromSlot&&!pick?[...new Set(BAG.filter(b=>ITEMS[b]&&ITEMS[b].slot===fromSlot&&canWear(MH,b)))]:[],ots=54,ogap=10,operRow=Math.max(1,Math.floor((cw-36+ogap)/(ots+ogap))),orows=Math.ceil(opts.length/operRow),optH=fromSlot&&!pick?34+(opts.length?orows*(ots+30):24):0;
  const cmp=previewDelta(MH),nm=it?it.name:'Empty '+SLOTS.find(s=>s[0]===fromSlot)[1];
  const cnt=it&&!fromSlot?(it.kind==='mat'?(MATS[id]||0):BAG.filter(b=>b===id).length):0;
  const lab=pick?null:fromSlot&&id?'Unequip':it&&it.slot&&!fromSlot?'Equip':it&&it.heal?'Use':it&&it.act&&!fromSlot?it.act:null;   /* act: a satchel action of the item's own (e.g. Clean the Muddy Object) */
  const chH=22+80+40+20+lines.length*19+(cmp?44:0)+(pick?58:0)+optH+74;const x0=cx-cw/2;let y0;
  /* on the phone's satchel page the card sits in the empty space under the grid (shrunk a little if needed); otherwise it pops up over the book */
  if(inl&&(inl.bottom-inl.top)/chH<.74)inl=null;
  if(inl){const sc=Math.min(1,(inl.bottom-inl.top)/chH);y0=inl.top;c.save();c.translate(cx,y0);c.scale(sc,sc);c.translate(-cx,-y0);HX={px:cx,py:y0,s:sc};}
  else{c.fillStyle='rgba(20,12,24,.35)';rr(0,0,BK.W,BK.H,20);c.fill();hit(-5000,-5000,10000,10000,()=>{MENU.sel=null;MENU.pick=null;});y0=Math.max(-BK.top+BK.task+90,cy-chH/2);}
  c.fillStyle='rgba(20,10,10,.35)';rr(x0+3,y0+8,cw,chH,18);c.fill();c.fillStyle='#fbf3dd';rr(x0,y0,cw,chH,18);c.fill();c.strokeStyle='#c49a4e';c.lineWidth=3;c.stroke();
  hit(x0,y0,cw,chH,()=>{});
  let yy=y0+22;c.fillStyle='#f3e6c4';c.beginPath();c.arc(cx,yy+40,40,0,TAU);c.fill();if(id){drawGlow(c,cx,yy+40,46,'255,225,150',.3);drawIcon(c,id,cx,yy+41,52);}else{c.save();c.globalAlpha=.7;drawIcon(c,SLOT_GHOST[fromSlot],cx,yy+40,50,true);c.restore();}
  yy+=80+30;c.textAlign='center';c.fillStyle='#5a2e22';let fs=24;c.font=`700 ${fs}px "Alegreya SC", Georgia, serif`;const full=nm+(cnt>1?'  ×'+cnt:'');while(c.measureText(full).width>cw-30&&fs>15){fs--;c.font=`700 ${fs}px "Alegreya SC", Georgia, serif`;}c.fillText(full,cx,yy);
  yy+=22;if(it){const sl=it.slot?SLOTS.find(s=>s[0]===it.slot)[1]:it.kind==='mat'?'Ingredient':it.kind==='key'?'Key Item':'Potion & Powder';const parts=[sl.toUpperCase()];if(it.range)parts.push(it.range==='melee'?'MELEE':'RANGED');for(const s in (it.stats||{}))parts.push(`+${it.stats[s]} ${STAT_NAME[s].toUpperCase()}`);if(it.hp)parts.push(`+${it.hp} MAX HP`);c.font='700 11.5px "Alegreya SC", Georgia, serif';c.fillStyle='#8a6a42';c.fillText(parts.join('  ·  '),cx,yy);}
  yy+=24;c.font='italic 14.5px Alegreya, Georgia, serif';c.fillStyle='#5a4630';lines.forEach((l,i)=>c.fillText(l,cx,yy+i*19));yy+=lines.length*19;
  if(cmp){yy+=8;const ks=Object.keys(cmp),uw=74,sx=cx-ks.length*uw/2;ks.forEach((k,i)=>{const ux=sx+i*uw,im=IMG[STATIMG[k]];if(ready(im))c.drawImage(im,ux+6,yy,28,28);c.textAlign='left';c.font='700 17px "Alegreya SC", Georgia, serif';c.fillStyle=cmp[k]>0?'#3f7a2e':'#a8402e';c.fillText((cmp[k]>0?'+':'')+cmp[k],ux+38,yy+21);});c.textAlign='center';yy+=36;}
  if(optH){yy+=18;c.strokeStyle='rgba(196,154,78,.5)';c.lineWidth=1;c.beginPath();c.moveTo(x0+24,yy-8);c.lineTo(x0+cw-24,yy-8);c.stroke();
    c.fillStyle='#8a6a42';c.font='700 12px "Alegreya SC", Georgia, serif';c.textAlign='center';c.fillText('FROM YOUR SATCHEL',cx,yy+8);yy+=20;
    if(!opts.length){c.font='italic 14px Alegreya, Georgia, serif';c.fillStyle='#8a7050';c.fillText('Nothing in your satchel fits here.',cx,yy+12);yy+=24;}
    else{opts.forEach((oid,i)=>{const r=Math.floor(i/operRow),q=i%operRow,inRow=Math.min(operRow,opts.length-r*operRow),rowW=inRow*ots+(inRow-1)*ogap,ox=cx-rowW/2+q*(ots+ogap),oy=yy+r*(ots+30);
        c.fillStyle='#f3e6c4';rr(ox,oy,ots,ots,10);c.fill();c.strokeStyle='#c49a4e';c.lineWidth=2;rr(ox,oy,ots,ots,10);c.stroke();drawIcon(c,oid,ox+ots/2,oy+ots/2,ots*.66);
        const st=ITEMS[oid].stats||{},sk=Object.keys(st)[0];c.font='700 10.5px "Alegreya SC", Georgia, serif';c.fillStyle='#6a5034';c.textAlign='center';c.fillText(sk?`+${st[sk]} ${{atk:'ATK',def:'DEF',mag:'MAG',spd:'SPD'}[sk]}`:'—',ox+ots/2,oy+ots+14);
        hit(ox,oy,ots,ots+18,()=>{equip(MH,oid);MENU.sel={kind:'slot',slot:fromSlot};MENU.pick=null;sfxPage(.45);});});
      yy+=orows*(ots+30);}}
  if(pick){yy+=14;c.fillStyle='#3b2a1c';c.font='700 18px "Alegreya SC", Georgia, serif';c.fillText('Who is this for?',cx,yy);c.font='italic 14px Alegreya, Georgia, serif';c.fillStyle='#8a6a42';c.fillText(tw('Tap a glowing portrait above','Click a glowing portrait above'),cx,yy+20);yy+=44;}
  const by=y0+chH-62,bh=46,gap=10;const btns=[];if(lab)btns.push([lab,true]);btns.push([pick?'Cancel':'Close',false]);const bw=(cw-36-gap*(btns.length-1))/btns.length;
  btns.forEach(([l,pri],i)=>{const bx=x0+18+i*(bw+gap);if(pri){c.fillStyle='rgba(60,30,10,.22)';rr(bx+1,by+3,bw,bh,12);c.fill();c.fillStyle=fromSlot?'#8a7258':(HCOL[MH]||'#7a4f9a');rr(bx,by,bw,bh,12);c.fill();c.fillStyle='#fbf3dd';}else{c.strokeStyle='#c49a4e';c.lineWidth=2;rr(bx+1,by+1,bw-2,bh-2,12);c.stroke();c.fillStyle='#5a3d22';}
    c.font='700 17px "Alegreya SC", Georgia, serif';c.textAlign='center';c.fillText(l,bx+bw/2,by+29);
    hit(bx,by,bw,bh,()=>{if(!pri){MENU.sel=null;MENU.pick=null;sfxPage(.3);return;}
      if(l==='Unequip'){unequip(MH,fromSlot);MENU.sel=null;}
      else if(l==='Equip'){if(!canWear(MH,id)){equip(MH,id);}else{equip(MH,id);MENU.sel=null;if(!BK.spread)MENU.page='char';}}   /* a weapon this member can't use: show why and stay on the card */
      else if(l==='Use'){MENU.pick={id};if(members.length===1)useOn(members[0]);}
      else if(it&&it.act&&l===it.act){MENU.sel=null;it.onAct();}});
  if(inl){c.restore();HX=null;}
    if(pri&&TUT.stage===3&&id==='bucket'){tutBox(c,bx,by,bw,bh,12);tutArrow(c,bx+bw/2,by-8,1);}});}
function drawMenu(dt){const members=CH>0?PARTY_ORDER:[HERO];const MH=(MENU.who&&members.includes(MENU.who))?MENU.who:HERO;MENU.a=clamp(MENU.a+(MENU.open?dt*5:-dt*6),0,1);if(MENU.a<=0)return;MENU.noteT=Math.max(0,MENU.noteT-dt);
  const e=1-Math.pow(1-MENU.a,3);MENU.hits=[];menuLayout();BK.inl=null;const BW=BK.W,BH=BK.H,col=HCOL[MH]||'#7a4f9a';
  if(MENU.sel&&MENU.sel.kind==='bag'&&BAG[MENU.sel.i]===undefined)MENU.sel=null;
  ctx.save();ctx.fillStyle=`rgba(10,8,16,${(.82*e).toFixed(3)})`;ctx.fillRect(0,0,W,H);
  const S=Math.min((W-16)/BW,(H-12)/(BH+BK.top+BK.bot),1.35);const ox=(W-BW*S)/2,oy=(H-(BH+BK.top+BK.bot)*S)/2+BK.top*S+(1-e)*40;MENU.S=S;MENU.ox=ox;MENU.oy=oy;
  ctx.globalAlpha=e;ctx.translate(ox,oy);ctx.scale(S,S);const c=ctx;
  drawParty(c,members,MH);
  // leather cover
  c.fillStyle='rgba(20,10,10,.4)';rr(4,8,BW,BH,20);c.fill();
  {const g=c.createLinearGradient(0,0,BW,BH);g.addColorStop(0,'#6e3b2c');g.addColorStop(.5,'#5a2e22');g.addColorStop(1,'#43211a');c.fillStyle=g;rr(0,0,BW,BH,20);c.fill();}
  c.strokeStyle='rgba(230,190,110,.55)';c.setLineDash([5,4]);c.lineWidth=1.4;rr(7,7,BW-14,BH-14,15);c.stroke();c.setLineDash([]);
  for(const [cx,cy,sx,sy] of [[0,0,1,1],[BW,0,-1,1],[0,BH,1,-1],[BW,BH,-1,-1]]){c.save();c.translate(cx,cy);c.scale(sx,sy);c.strokeStyle='#d8b060';c.fillStyle='#d8b060';c.lineWidth=2.4;c.beginPath();c.moveTo(10,34);c.quadraticCurveTo(10,10,34,10);c.stroke();c.beginPath();c.arc(17,17,3.4,0,TAU);c.fill();c.restore();}
  const prev=previewDelta(MH);let card=null;
  if(BK.spread){const pw=(BW-52)/2,ph=BH-40,lx=20,rx=BW/2+6,py=16;
    {const g=c.createLinearGradient(BW/2-9,0,BW/2+9,0);g.addColorStop(0,'#3a1c14');g.addColorStop(.5,'#6a3626');g.addColorStop(1,'#3a1c14');c.fillStyle=g;c.fillRect(BW/2-9,4,18,BH-8);}   /* the spine */
    pageEdges(c,lx,py,pw,ph,-1);pageEdges(c,rx,py,pw,ph,1);drawParch(c,lx,py,pw,ph,8);drawParch(c,rx,py,pw,ph,8);gutter(c,lx+pw,py,ph,1,46);gutter(c,rx,py,ph,-1,46);
    drawCharPage(c,lx,py,pw,ph,MH,prev);drawBagPage(c,rx,py,pw,ph,MH);card=[rx+pw/2,BH/2,Math.min(pw-16,340)];}
  else{const page=(MENU.page==='moves'&&CH<1)?'char':(MENU.page||'char'),px=26,pw=BW-px-16,py=16,ph=BH-38;
    {const g=c.createLinearGradient(0,0,22,0);g.addColorStop(0,'#2e160f');g.addColorStop(.6,'#5e2f22');g.addColorStop(1,'#43211a');c.fillStyle=g;rr(0,0,22,BH,20);c.fill();c.fillRect(12,0,10,BH);
      c.strokeStyle='rgba(230,190,110,.35)';c.lineWidth=1.4;for(const yy of [BH*.18,BH*.5,BH*.82]){c.beginPath();c.moveTo(3,yy);c.lineTo(20,yy);c.stroke();}}   /* a sliver of the spine on the left */
    pageEdges(c,px,py,pw,ph,1);drawParch(c,px,py,pw,ph,8);gutter(c,px,py,ph,-1,30);
    if(page==='char')drawCharPage(c,px,py,pw,ph,MH,prev);else if(page==='moves')drawMovesPage(c,px,py,pw,ph,MH);else drawBagPage(c,px,py,pw,ph,MH);card=[px+pw/2,BH/2,pw-16];
    const navs=CH>0?[['char','Character'],['moves','Moves'],['bag','Satchel']]:[['char','Character'],['bag','Satchel']],ny=BH-4,gp=8,x0n=30,nw=(BW-x0n-16-gp*(navs.length-1))/navs.length;navs.forEach(([k,l],i)=>{const nx=x0n+i*(nw+gp),on=page===k,th=on?54:44;
      c.fillStyle='rgba(0,0,0,.3)';rr(nx+2,ny+4,nw,th,12);c.fill();
      {const g=c.createLinearGradient(0,ny,0,ny+th);if(on){g.addColorStop(0,'#2e1812');g.addColorStop(.35,col);g.addColorStop(1,col);}else{g.addColorStop(0,'#2a140e');g.addColorStop(1,'#5a3022');}c.fillStyle=g;rr(nx,ny,nw,th,12);c.fill();}
      c.strokeStyle=on?'rgba(240,205,130,.8)':'rgba(220,180,110,.4)';c.setLineDash([4,3]);c.lineWidth=1.2;rr(nx+4,ny+8,nw-8,th-12,9);c.stroke();c.setLineDash([]);
      c.fillStyle=on?'#fbf3dd':'#e6d6be';c.font=`700 ${on?18:17}px "Alegreya SC", Georgia, serif`;c.textAlign='center';c.fillText(l,nx+nw/2,ny+th/2+10);
      hit(nx,ny,nw,th+6,()=>{if(!on){MENU.page=k;MENU.sel=null;MENU.pick=null;sfxPage(.6);}});
      if(k==='bag'&&!on&&TUT.stage===2)tutBox(c,nx,ny+4,nw,th,12);});}
  // ribbon bookmark in the hero's colour
  {const rx=BK.spread?BW/2-64:BW-74;c.fillStyle='rgba(0,0,0,.25)';c.fillRect(rx+3,-4,26,6);c.fillStyle=col;c.beginPath();c.moveTo(rx,-6);c.lineTo(rx+26,-6);c.lineTo(rx+26,64);c.lineTo(rx+13,54);c.lineTo(rx,64);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.15)';c.fillRect(rx+4,-6,3,64);}
  // wax-seal close button
  {const sx=BW-14,sy=14;c.fillStyle='rgba(40,10,10,.35)';c.beginPath();c.arc(sx+1.5,sy+2.5,17,0,TAU);c.fill();const g=c.createRadialGradient(sx-5,sy-5,2,sx,sy,17);g.addColorStop(0,'#d0504a');g.addColorStop(1,'#8a1e22');c.fillStyle=g;c.beginPath();for(let k=0;k<14;k++){const a=k/14*TAU,r_=k%2?15.5:17;c.lineTo(sx+Math.cos(a)*r_,sy+Math.sin(a)*r_);}c.closePath();c.fill();
    c.strokeStyle='#f6d2c4';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(sx-5,sy-5);c.lineTo(sx+5,sy+5);c.moveTo(sx+5,sy-5);c.lineTo(sx-5,sy+5);c.stroke();
    hit(sx-22,sy-22,44,44,closeMenu);if(TUT.stage===4)tutRing(c,sx,sy,17);}
  if(MENU.sel){drawItemCard(c,card[0],card[1],card[2],MH,members,BK.inl&&MENU.sel.kind==='bag'?BK.inl:null);if(MENU.pick){drawParty(c,members,MH);}}
  // tutorial words, written in the margin like a note from Lum
  const tip=TUT.stage===2?tw('Tap the Wooden Bucket in your satchel.','Click the Wooden Bucket in your satchel.'):TUT.stage===3?tw('Now tap Equip to wear it on your head.','Now click Equip to wear it on your head.'):TUT.stage===4?tw('Perfect fit! Tap the wax seal to close the book.','Perfect fit! Click the wax seal (or press I) to close the book.'):MENU.noteT>0?MENU.note:'';
  if(tip){c.textAlign='center';c.font='italic 15px Alegreya, Georgia, serif';const w=c.measureText(tip).width+30,ty=BH+(BK.spread?8:72);c.fillStyle='rgba(30,38,30,.85)';rr(BW/2-w/2,ty,w,30,15);c.fill();c.fillStyle='#fdf8ec';c.fillText(tip,BW/2,ty+20);}
  ctx.restore();}
function menuTap(x,y){const bx=(x-MENU.ox)/MENU.S,by=(y-MENU.oy)/MENU.S;for(let i=MENU.hits.length-1;i>=0;i--){const h=MENU.hits[i];if(bx>=h.x&&bx<=h.x+h.w&&by>=h.y&&by<=h.y+h.h){h.act();return;}}
  if(bx<-10||bx>BK.W+10||by<-BK.top||by>BK.H+BK.bot)closeMenu();}

/* sounds for all of the above */
/* a short rising jingle for learning something new (powders, potions, powers): distinct from the item chime */
/* a ~4 second uplifting, magical jingle for learning something new: a rising bell arpeggio, a warm swelling chord and a sprinkle of high sparkles */
function sfxJingle(){if(!SND.ready)return;const c=SND.ctx,t=c.currentTime,out=SND.sfxVerb||SND.sfx;
  [[72,0],[76,.12],[79,.24],[84,.36],[88,.5],[91,.64]].forEach(([n,d],i)=>bell(t+d,NOTE(n),.085,1.4,SND.sfx,(i-2.5)*.2));
  [60,64,67,72,76].forEach((n,i)=>{const o=c.createOscillator(),g=c.createGain();o.type=i%2?'triangle':'sine';o.frequency.value=NOTE(n);o.detune.value=(i-2)*4;g.gain.setValueAtTime(0,t+.6);g.gain.linearRampToValueAtTime(.035,t+1.3);g.gain.setValueAtTime(.035,t+2.6);g.gain.exponentialRampToValueAtTime(.0005,t+4);o.connect(g);g.connect(out);o.start(t+.6);o.stop(t+4.05);});
  [84,88,91,96].forEach((n,i)=>bell(t+.78+i*.015,NOTE(n),.07,2.8,out,(i-1.5)*.3));
  [100,103,108,103,105,110,108,112].forEach((n,i)=>bell(t+1.1+i*.28+Math.random()*.06,NOTE(n),.028,1.4,out,Math.random()*1.2-.6));
  [96,100,103,108].forEach((n,i)=>bell(t+3.2+i*.06,NOTE(n),.03,1.2,out,(i-1.5)*.3));}
/* the "learned" banner: centred on screen, text centred, no icon */
const LEARN={t:9,text:''};
function learnBanner(text){LEARN.t=0;LEARN.text=text;try{sfxJingle();}catch(e){}}
function drawLearn(dt){if(LEARN.t>4.2)return;LEARN.t+=dt;const t=LEARN.t,a=Math.min(1,t*3,(4.2-t)*2.2);if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';ctx.textBaseline='middle';
  const maxW=Math.min(W-40,460);let fs=21;ctx.font=`700 ${fs}px "Alegreya SC", Georgia, serif`;let lines=[LEARN.text];
  if(ctx.measureText(LEARN.text).width>maxW-44){const w_=LEARN.text.split(' ');let best=1,bd=1e9;for(let i=1;i<w_.length;i++){const d=Math.abs(ctx.measureText(w_.slice(0,i).join(' ')).width-ctx.measureText(w_.slice(i).join(' ')).width);if(d<bd){bd=d;best=i;}}lines=[w_.slice(0,best).join(' '),w_.slice(best).join(' ')];}
  while(fs>14&&Math.max(...lines.map(l=>ctx.measureText(l).width))>maxW-44){fs--;ctx.font=`700 ${fs}px "Alegreya SC", Georgia, serif`;}
  const tw_=Math.max(...lines.map(l=>ctx.measureText(l).width)),bw=Math.min(maxW,tw_+56),lh=fs*1.25,bh=lines.length*lh+34,cx=W/2,cy=H*.3+(1-Math.min(1,t*3))*10;
  drawGlow(ctx,cx,cy,bw*.62,'255,225,150',.35+.12*Math.sin(t*5));
  ctx.fillStyle='rgba(40,20,10,.3)';rr(cx-bw/2+2,cy-bh/2+4,bw,bh,16);ctx.fill();ctx.fillStyle='#f8efd8';rr(cx-bw/2,cy-bh/2,bw,bh,16);ctx.fill();ctx.strokeStyle='#c49a4e';ctx.lineWidth=2;ctx.stroke();
  ctx.strokeStyle='rgba(196,154,78,.45)';ctx.lineWidth=1;rr(cx-bw/2+5,cy-bh/2+5,bw-10,bh-10,12);ctx.stroke();
  for(let k=0;k<6;k++){const u=(t*.5+k/6)%1,px=cx-bw/2+bw*((k*.37+.1)%1),py=cy-bh/2-4-u*26;ctx.globalAlpha=a*(1-u);ctx.fillStyle='#ffe7a0';ctx.beginPath();ctx.arc(px,py,2.2*(1-u)+.6,0,TAU);ctx.fill();}
  ctx.globalAlpha=a;ctx.fillStyle='#4a3420';lines.forEach((l,i)=>ctx.fillText(l,cx,cy+(i-(lines.length-1)/2)*lh));ctx.restore();}
function sfxLearn(){if(!SND.ready)return;const t=SND.ctx.currentTime;[[72,0],[76,.11],[79,.22],[84,.33]].forEach(([n,d],i)=>bell(t+d,NOTE(n),.08,1.2,SND.sfx,(i-1.5)*.25));[84,88,91].forEach((n,i)=>bell(t+.5+i*.012,NOTE(n),.07,2.6,SND.sfxVerb||SND.sfx,(i-1)*.3));[96,100,103,108].forEach((n,i)=>bell(t+.62+i*.07,NOTE(n),.035,1.6,SND.sfxVerb||SND.sfx,(i-1.5)*.3));}
function sfxItem(){if(!SND.ready)return;const t=SND.ctx.currentTime;[84,88,91,96,100].forEach((n,i)=>bell(t+i*.07,NOTE(n),.07,1.4,SND.sfx,(i-2)*.2));bell(t+.42,NOTE(103),.05,2.2,SND.sfxVerb||SND.sfx,0);}
function sfxEquip(){if(!SND.ready)return;const t=SND.ctx.currentTime;noiseHit(t,.12,'bandpass',700,1.4,.18,SND.sfx);pluck(t+.02,NOTE(60),.12,.25,SND.sfx,0,.3);[91,96].forEach((n,i)=>bell(t+.08+i*.08,NOTE(n),.05,1,SND.sfx,0));}
function sfxPage(v=.5){if(!SND.ready)return;const t=SND.ctx.currentTime;noiseHit(t,.18,'bandpass',2600,.8,.05*v,SND.sfx,1400);}
function sfxBook(open){if(!SND.ready)return;const t=SND.ctx.currentTime;noiseHit(t,.32,'bandpass',open?1800:1200,.7,.09,SND.sfx,900);noiseHit(t+.12,.1,'lowpass',300,1,.12,SND.sfx);if(open)bell(t+.1,NOTE(88),.03,1.2,SND.sfx,0);}

