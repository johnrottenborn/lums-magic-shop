/* ---------- Lum's battle kit: powders ---------- */
const POWDERS={frost:3,thorn:3,moon:3,venom:0};
/* Cantrip, Lum's passive power from Mai merging into her (end of Chapter 2, and every chapter after) */
function hasCantrip(){return CH>=2&&typeof C2!=='undefined'&&!!C2.maiJoined;}
const POWDER_LIST=[['spark','Sparkdust','Damage · unlimited',null],['frost','Frostbloom Powder','Freezes · enemy may lose a turn','frost'],['thorn','Thornbane Powder','Weakens enemy attacks','thorn'],['moon','Moonmint Powder','Calms · strong vs undead','moon']];
const POWICON={spark:'icon13_pouch_stars',frost:'icon13_pile_frost',thorn:'icon13_mortar_herb',moon:'icon13_bowl_moon',venom:'icon13_bowl_green'};   /* the designer's powder sheet (icon13); the rest of it is saved for later */
function drawPowderIcon(c,id,x,y,z){const im=IMG[POWICON[id]];if(ready(im)){c.drawImage(im,x-z/2,y-z/2,z,z);return true;}return false;}
const PCOL={spark:'255,230,140',frost:'170,225,255',thorn:'170,220,120',moon:'200,170,255',venom:'150,220,90'};
const WEAKTO={nymph:'spark',ffox:'thorn',gwisp:'frost',demon:'frost',bdemon:'frost',brute:'frost',rslime:'frost',rvixen:'thorn',bigspider:'thorn',slime:'frost',jelly:'frost',fslime:'frost',slug:'frost',slugking:'frost',wisp:'frost',flora:'frost',spider:'thorn',vixen:'thorn',bigvixen:'thorn',bat:'spark',mimic:'spark',rskel:'moon',reaper:'moon',skel:'moon'};
const weakKnown=(t,p)=>WEAKTO[t]===p&&C1.weak&&C1.weak[t];
function lumPowderHit(h,f,c){const B=BATTLE,S=bS(),st=heroStats(h.id),p=B.powder||'spark';let dmg=Math.max(1,st.atk+(c.nice?1:0)+almaVigor()-f.def);const tp=foeCenter(f).top;const weak=WEAKTO[f.type]===p;
  if(h.chill){dmg=Math.max(1,dmg-1);h.chill=0;}
  if(p==='frost'){dmg=Math.max(1,dmg-1);if(c.nice||weak||Math.random()<.4){f.skip=1;f.frozen=1;f.thawT=0;f.frostT=0;pop(f.x+f.ox,tp-80*S,'Frozen!','nice');}}
  else if(p==='venom'){dmg=1+Math.floor(Math.random()*3);f.poison=1+Math.floor(Math.random()*3);pop(f.x+f.ox,tp-80*S,'Poisoned!','nice');for(let i=0;i<10;i++)B.fx.push({k:'bub',x:f.x+f.ox+rnd(-25,25)*S,y:tp+rnd(0,60)*S,t:0,max:rnd(.5,.9)});}   /* Poison Powder (taught by Alma): 1-3 damage, then 1 poison damage on each of the foe's next 1-3 turns */
  else if(p==='thorn'){dmg=1;f.weak=3;f.vineT=0;pop(f.x+f.ox,tp-80*S,'Weakened!','nice');}
  else if(p==='moon'){if(UNDEAD(f.type)){dmg=Math.round(dmg*1.8);if(f.charged){f.charged=0;pop(f.x+f.ox,tp-80*S,'Interrupted!','nice');}else pop(f.x+f.ox,tp-80*S,'Soothed!','info');}else if(c.nice){f.skip=1;f.drowsy=1;pop(f.x+f.ox,tp-80*S,'Drowsy…','nice');}}
  if(weak&&p!=='venom'){if(!(p==='moon'&&UNDEAD(f.type)))dmg=Math.max(dmg+2,Math.ceil(dmg*1.6));(C1.weak=C1.weak||{})[f.type]=1;pop(f.x+f.ox+50*S,tp-45*S,'Weak!','weak');B.hitstop=Math.max(B.hitstop,.08);}
  if(p!=='spark'){if(hasCantrip()&&Math.random()<.5)pop(h.x,h.y-170*S,'Cantrip!','nice');else POWDERS[p]=Math.max(0,POWDERS[p]-1);}   /* Cantrip: half the time Lum's powder isn't used up */
  if(c.nice){C1.combo=Math.min(COMBO_MAX,(C1.combo||0)+1);if(C1.combo===COMBO_MAX)setTimeout(()=>{if(BATTLE.on)pop(h.x,h.y-210*S,'Starfall ready!','nice');},500);}
  spawnPowderFx(p,f);hurtFoe(f,dmg,c.nice);}


/* ---------- foe special moves ---------- */
/* foes whose hits can leave a hero stuck in goo: Chapter 1 on only, never in the prologue */
const SLIMEY=t=>CH>0&&(t==='slime'||t==='jelly'||t==='fslime'||t==='rslime');
function foeAbility(f,h,dmg,c){const B=BATTLE,S=bS(),t=f.type,fc=foeCenter(f),hx=h.x+h.ox,hy=h.y-90*S;
  if(t==='bat'&&dmg>0){const heal=Math.min(dmg,f.max-f.hp);f.hp+=heal;f.showHp=1;pop(fc.x,fc.top-50*S,'Life Leech!','info');if(heal>0)setTimeout(()=>{if(BATTLE.on)pop(fc.x+20*S,fc.y,'+'+heal,'heal');},350);
    for(let i=0;i<12;i++)B.fx.push({k:'drain',sx:hx+rnd(-14,14)*S,sy:hy+rnd(-30,30)*S,tx:fc.x,ty:fc.y,t:-i*.035,max:.6,a:rnd(-1,1)});}
  if(f.web){f.web=0;if(!c.guard&&!h.ko){h.stuck=1;pop(hx,h.y-230*S,'Webbed!','info');for(let i=0;i<10;i++)B.fx.push({k:'shard',x:hx,y:hy,vx:rnd(-120,120)*S,vy:rnd(-90,60)*S,rot:rnd(0,TAU),s:rnd(5,9)*S,t:0,max:rnd(.5,.8)});}}
  if((t==='spider'||t==='bigspider'||t==='viper')&&dmg>0&&!c.guard){h.poison=3;pop(hx,h.y-200*S,'Poisoned!','info');for(let i=0;i<10;i++)B.fx.push({k:'bub',x:hx+rnd(-20,20)*S,y:hy+rnd(0,40)*S,vy:-rnd(40,90)*S,s:rnd(3,6)*S,t:-rnd(0,.3),max:rnd(.6,1)});}
  if(SLIMEY(t)&&dmg>=1&&!h.stuckImm){h.stuck=1;pop(hx,h.y-200*S,'Stuck!','info');for(let i=0;i<12;i++)B.fx.push({k:'goo',x:hx+rnd(-10,10)*S,y:h.y-60*S,vx:rnd(-120,120)*S,vy:-rnd(60,200)*S,s:rnd(3,7)*S,t:0,max:rnd(.5,.8)});}
  if((t==='ffox'||t==='gwisp')&&dmg>0&&!c.guard&&!h.ko){h.poison=Math.min(6,(h.poison||0)+2);pop(hx,h.y-200*S,h.poison>2?'Poison ×'+h.poison+'!':'Poisoned!','info');for(let i=0;i<10;i++)B.fx.push({k:'bub',x:hx+rnd(-20,20)*S,y:hy+rnd(0,40)*S,vy:-rnd(40,90)*S,s:rnd(3,6)*S,t:-rnd(0,.3),max:rnd(.6,1)});}   /* the grove's foes: poison that stacks (2 turns a hit, up to 6) */
  if((t==='vixen'||t==='bigvixen'||t==='rvixen'||t==='ffox')&&!c.guard){const have=ING_ORDER.filter(id=>(MATS[id]||0)>0);
    if(!have.length){pop(fc.x,fc.top-50*S,'Nothing to steal!','info');}
    else{const id=have[(Math.random()*have.length)|0];MATS[id]--;if(MATS[id]<=0){delete MATS[id];const j=BAG.indexOf(id);if(j>=0)BAG.splice(j,1);}(f.stolen=f.stolen||[]).push(id);
      pop(hx,h.y-200*S,'Stole '+((ITEMS[id]&&ITEMS[id].name)||id)+'!','info');B.fx.push({k:'steal',id,sx:hx,sy:hy,tx:fc.x,ty:fc.y,t:.05,max:.75});}}}
/* ---------- battle juice: white flashes, impact bursts, per-powder effects ---------- */
let FXC=null,BSX=0,BSY=0;const FSHAPE={};
function foeBob(f){const S=bS(),t=f.type;if(t==='wisp'||t==='gwisp')return-(12*S+Math.sin(T*2.2+f.ph)*5*S);if(t==='rskel')return-(10*S+Math.sin(T*1.8+f.ph)*5*S);if(t==='bat')return-(70*S+Math.sin(T*3+f.ph)*8*S);if(t==='jelly'||t==='fslime')return-((22+Math.sin(f.ph*1.6)*7)*S+(f.z||0)*.5);if(t==='slime'||t==='slug'||t==='mimic')return-(f.z||0);return 0;}
function foeLayer(f){if(!FXC)FXC=document.createElement('canvas');if(FXC.width!==cv.width||FXC.height!==cv.height){FXC.width=cv.width;FXC.height=cv.height;}
  const c=FXC.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.filter='none';c.clearRect(0,0,FXC.width,FXC.height);c.setTransform(DPR,0,0,DPR,0,0);
  const old=ctx,hp=f.showHp;ctx=c;WHITEPASS=true;f.showHp=0;try{drawBattleFoe(f);}catch(e){}ctx=old;WHITEPASS=false;f.showHp=hp;return c;}
function foeTint(f,col,a){if(a<=.01)return;const c=foeLayer(f);c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.fillStyle=col;c.fillRect(0,0,FXC.width,FXC.height);c.globalCompositeOperation='source-over';
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=Math.min(1,a);ctx.drawImage(FXC,Math.round(BSX*DPR),Math.round(BSY*DPR));ctx.restore();}
/* the foe's silhouette, measured once per kind: bounding box, a width profile and points on its outline */
function foeShape(f){const k=f.type+'|'+(f.s||1);if(FSHAPE[k])return FSHAPE[k];if(f.dead)return null;const c=foeLayer(f);let d;try{d=c.getImageData(0,0,FXC.width,FXC.height).data;}catch(e){return null;}
  const Wd=FXC.width,Hd=FXC.height,S=bS(),ox=f.x+f.ox,oy=f.y+f.oy+foeBob(f),A=(x,y)=>(x<0||y<0||x>=Wd||y>=Hd)?0:d[(y*Wd+x)*4+3];let x0=1e9,y0=1e9,x1=-1,y1=-1;
  for(let y=0;y<Hd;y+=2)for(let x=0;x<Wd;x+=2)if(A(x,y)>110){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x1<0)return null;const NB=14,prof=[];
  for(let b=0;b<NB;b++){const yy=Math.round(y0+(y1-y0)*(b+.5)/NB);let l=1e9,r=-1;for(let x=x0;x<=x1;x+=2)if(A(x,yy)>110){if(x<l)l=x;if(x>r)r=x;}prof.push(r<0?null:[(l/DPR-ox)/S,(r/DPR-ox)/S]);}
  const edge=[],o=Math.round(5*DPR);for(let i=0;i<9000&&edge.length<80;i++){const x=(x0+Math.random()*(x1-x0))|0,y=(y0+Math.random()*(y1-y0))|0;if(A(x,y)>170&&(A(x+o,y)<30||A(x-o,y)<30||A(x,y-o)<30))edge.push([(x/DPR-ox)/S,(y/DPR-oy)/S]);}
  const sh={x0:(x0/DPR-ox)/S,x1:(x1/DPR-ox)/S,y0:(y0/DPR-oy)/S,y1:(y1/DPR-oy)/S,prof,edge};if(edge.length<6)return null;return FSHAPE[k]=sh;}
function foeCenter(f){const S=bS(),sh=foeShape(f),bx=f.x+f.ox,by=f.y+f.oy+foeBob(f);if(!sh)return{x:bx,y:by-60*S,l:bx-50*S,r:bx+50*S,top:by-110*S,bot:by,sh:null,bx,by};
  return{x:bx+(sh.x0+sh.x1)/2*S,y:by+(sh.y0+sh.y1)/2*S,l:bx+sh.x0*S,r:bx+sh.x1*S,top:by+sh.y0*S,bot:by+sh.y1*S,sh,bx,by};}
function spawnPowderFx(p,f){const B=BATTLE,S=bS(),c=foeCenter(f),w=c.r-c.l;
  if(p==='spark'){for(let i=0;i<28;i++)B.fx.push({k:'star',x:rnd(c.l-15*S,c.r+15*S),y:c.top-rnd(0,110)*S,vx:rnd(-25,25)*S,vy:rnd(60,170)*S,rot:rnd(0,TAU),vr:rnd(-7,7),s:rnd(8,14)*S,t:-rnd(0,.3),max:rnd(.8,1.15),ph:rnd(0,TAU)});
    B.fx.push({k:'flash',x:c.x,y:c.y,r:Math.max(60*S,w*.8),col:'255,220,120',t:0,max:.4});}
  else if(p==='frost'){B.fx.push({k:'flash',x:c.x,y:c.y,r:Math.max(60*S,w*.8),col:'180,230,255',t:0,max:.45});
    for(let i=0;i<14;i++){const a=rnd(0,TAU);B.fx.push({k:'shard',x:c.x,y:c.y,vx:Math.cos(a)*rnd(80,220)*S,vy:Math.sin(a)*rnd(60,180)*S,rot:a,s:rnd(4,8)*S,t:0,max:rnd(.4,.7)});}
    if(!f.frozen&&c.sh)for(let i=0;i<8;i++){const e=c.sh.edge[(i*37)%c.sh.edge.length],px=c.bx+e[0]*S,py=c.by+e[1]*S;B.fx.push({k:'crys',x:px,y:py,rot:Math.atan2(py-c.y,px-c.x),s:rnd(9,14)*S,t:-i*.03,max:1.1});}}
  else if(p==='thorn'){for(let i=0;i<10;i++)B.fx.push({k:'leaf',x:c.x+rnd(-w*.4,w*.4),y:c.bot-rnd(0,30)*S,vx:rnd(-90,90)*S,vy:-rnd(80,200)*S,rot:rnd(0,TAU),vr:rnd(-8,8),s:rnd(4,7)*S,t:0,max:rnd(.7,1.1)});}
  else if(p==='moon'){B.fx.push({k:'flash',x:c.x,y:c.y,r:Math.max(70*S,w),col:'200,170,255',t:0,max:.9,soft:1});
    for(let i=0;i<18;i++){let px=rnd(c.l,c.r),py=rnd(c.top,c.bot);if(c.sh){const e=c.sh.edge[(i*29)%c.sh.edge.length];px=c.bx+e[0]*S+rnd(-14,14)*S;py=c.by+e[1]*S;}
      B.fx.push({k:'mote',x:px,y:py,vx:rnd(-12,12)*S,vy:-rnd(22,50)*S,s:rnd(7,12)*S,t:-rnd(0,.5),max:rnd(1.6,2.4),ph:rnd(0,TAU),rot:rnd(-.6,.6)});}}}
function updateBattleFx(dt){const B=BATTLE;for(let i=B.fx.length-1;i>=0;i--){const p=B.fx[i];p.t+=dt;if(p.t>p.max){B.fx.splice(i,1);continue;}if(p.t<0)continue;
    if(p.k==='star'){p.vy+=380*bS()*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;}else if(p.k==='shard'){p.vx*=1-dt*4;p.vy*=1-dt*4;p.vy+=60*bS()*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
    else if(p.k==='leaf'){p.vy+=420*bS()*dt;p.vx*=1-dt*2;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;}else if(p.k==='mote'){p.x+=(p.vx+Math.sin(p.t*2.4+p.ph)*16*bS())*dt;p.y+=p.vy*dt;}else if(p.k==='bub'){p.y+=p.vy*dt;p.x+=Math.sin(p.t*8+p.s)*20*bS()*dt;}else if(p.k==='goo'){p.vy+=700*bS()*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}}
  for(const f of B.foes){if(f.type==='flora')f.bloomIn=(f.bloomIn||0)+dt;f.wfl=Math.max(0,(f.wfl||0)-dt);if(f.thawT>0){f.thawT-=dt;if(f.thawT<=0)f.frozen=0;}
    const k=Math.min(1,dt*7);f.frostA=(f.frostA||0)+(((f.frozen&&!f.dead)?1:0)-(f.frostA||0))*k;f.vineA=(f.vineA||0)+(((f.weak>0&&!f.dead)?1:0)-(f.vineA||0))*k;f.frostT=(f.frostT||0)+dt;f.vineT=(f.vineT||0)+dt;}}
function starPath(c,r){c.beginPath();for(let k=0;k<10;k++){const a=k/10*TAU-Math.PI/2,q=k%2?r*.45:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q);}c.closePath();}
function drawCrystal(c,x,y,s,rot,a){if(s<=.5||a<=.01)return;c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=a;c.fillStyle='rgba(232,250,255,.92)';c.strokeStyle='rgba(96,170,230,.95)';c.lineWidth=1.1;
  for(const [ang,len] of [[0,1],[.62,.66],[-.62,.66],[0.0,-.38]]){c.save();c.rotate(ang);const L=s*len,Wd=s*.2;c.beginPath();c.moveTo(0,0);c.lineTo(L*.55,-Wd);c.lineTo(L,0);c.lineTo(L*.55,Wd);c.closePath();c.fill();c.stroke();c.restore();}
  c.restore();c.save();c.globalCompositeOperation='lighter';drawGlow(c,x,y,s*1.1,'190,235,255',.35*a);c.restore();}
function crescent(c,x,y,r,rot){c.save();c.translate(x,y);c.rotate(rot);c.beginPath();c.moveTo(0,-r);c.arc(0,0,r,-Math.PI/2,Math.PI/2,true);c.quadraticCurveTo(-r*.55,0,0,-r);c.closePath();c.fill();c.restore();}
function drawVines(f,c,a){const S=bS(),sh=c.sh;if(!sh)return;const g=Math.min(1,f.vineT/.7),ease=1-Math.pow(1-g,3),NB=sh.prof.length,top=.88;
  const at=s=>{const fb=(1-s*top)*(NB-1);const i=clamp(Math.round(fb),0,NB-1);let pr=sh.prof[i];if(!pr){for(let j=1;j<NB&&!pr;j++)pr=sh.prof[clamp(i+j,0,NB-1)]||sh.prof[clamp(i-j,0,NB-1)];}return pr||[sh.x0,sh.x1];};
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  for(let v=0;v<2;v++){const ph=v*Math.PI+.4,turns=1.6+v*.2,N=60,pts=[];for(let i=0;i<=N*ease;i++){const s=i/N,pr=at(s),cx=c.bx+(pr[0]+pr[1])/2*S,hw=Math.max(14*S,(pr[1]-pr[0])/2*S*.92),ang=s*turns*TAU+ph;
      pts.push([cx+Math.cos(ang)*hw,c.by+(sh.y1-(sh.y1-sh.y0)*s*top)*S+Math.sin(ang)*5*S,Math.sin(ang)]);}
    for(const pass of [0,1])for(let i=1;i<pts.length;i++){const p0=pts[i-1],p1=pts[i],front=p1[2]>0;if(pass===0&&front||pass===1&&!front)continue;
      ctx.globalAlpha=a*(front?1:.45);ctx.strokeStyle=front?'#33561f':'#2a4119';ctx.lineWidth=(front?4.2:2.6)*S*(1-i/pts.length*.35);ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.lineTo(p1[0],p1[1]);ctx.stroke();
      if(front){ctx.strokeStyle='rgba(150,200,100,.75)';ctx.lineWidth=1.2*S;ctx.beginPath();ctx.moveTo(p0[0],p0[1]-1.2*S);ctx.lineTo(p1[0],p1[1]-1.2*S);ctx.stroke();
        if(i%5===0){const dx=p1[0]-p0[0],dy=p1[1]-p0[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,sg=i%10?1:-1,tl=5*S;ctx.fillStyle='#d9c58a';ctx.beginPath();ctx.moveTo(p1[0]-dx/l*2*S,p1[1]-dy/l*2*S);ctx.lineTo(p1[0]+nx*tl*sg,p1[1]+ny*tl*sg);ctx.lineTo(p1[0]+dx/l*2*S,p1[1]+dy/l*2*S);ctx.closePath();ctx.fill();}
        if(i%13===6){ctx.fillStyle='#5f9a3a';ctx.save();ctx.translate(p1[0],p1[1]);ctx.rotate(i*1.3);ctx.beginPath();ctx.ellipse(5*S,0,5*S,2.4*S,0,0,TAU);ctx.fill();ctx.restore();}}}}
  ctx.restore();ctx.globalAlpha=1;}
function drawFoeStatus(f){const S=bS();if(f.wfl>0&&f.wflMax)foeTint(f,'#ffffff',Math.min(1,f.wfl/f.wflMax*1.3));
  if(f.frostA>.01||f.vineA>.01){const c=foeCenter(f);
    if(f.frostA>.01){foeTint(f,'#cdeeff',.42*f.frostA);if(c.sh){const n=Math.min(11,c.sh.edge.length);for(let i=0;i<n;i++){const e=c.sh.edge[(i*13)%c.sh.edge.length],px=c.bx+e[0]*S,py=c.by+e[1]*S,gr=clamp((f.frostT-i*.05)/.35,0,1);
        drawCrystal(ctx,px,py,(8+hash(i,3,17)*8)*S*gr,Math.atan2(py-c.y,px-c.x)+(hash(i,4,17)-.5)*.6,f.frostA);}
      ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const tw=Math.max(0,Math.sin(T*3+i*2.1));const e=c.sh.edge[(i*31+7)%c.sh.edge.length];drawGlow(ctx,c.bx+e[0]*S,c.by+e[1]*S,10*S*tw,'235,250,255',.8*tw*f.frostA);}ctx.restore();}}
    if(f.vineA>.01)drawVines(f,c,f.vineA);}}
function drawBattleFx(){const B=BATTLE,S=bS();ctx.save();
  for(const p of B.fx){if(p.t<0)continue;const u=p.t/p.max;
    if(p.k==='burst'){const big=p.big,R=(big?70:46)*S*(1-Math.pow(1-u,2.4));ctx.globalCompositeOperation='lighter';drawGlow(ctx,p.x,p.y,(big?70:44)*S*(1-u*.4),p.col,(big?.9:.6)*(1-u));
      ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1-u;ctx.strokeStyle=`rgb(${p.col})`;ctx.lineWidth=(big?5:3)*S*(1-u)+.5;ctx.beginPath();ctx.arc(p.x,p.y,R,0,TAU);ctx.stroke();
      ctx.strokeStyle='#fffaf0';ctx.lineWidth=(big?3.4:2.2)*S;ctx.lineCap='round';const n=big?10:7;for(let k=0;k<n;k++){const a=k/n*TAU+hash(k,p.x|0,3),r0=R*.55,r1=R*(1.05+.35*hash(k,2,9));ctx.beginPath();ctx.moveTo(p.x+Math.cos(a)*r0,p.y+Math.sin(a)*r0);ctx.lineTo(p.x+Math.cos(a)*r1,p.y+Math.sin(a)*r1);ctx.stroke();}ctx.globalAlpha=1;}
    else if(p.k==='healglow'){const S_=bS();drawGlow(ctx,p.x,p.y-70*S_,90*S_*(.6+u*.6),'150,240,210',.5*(1-u));for(let i=0;i<7;i++){const a_=i/7*TAU+u*3,r_=30*S_*(1-u*.3);drawGlow(ctx,p.x+Math.cos(a_)*r_,p.y-20*S_-u*120*S_-i*6*S_,7*S_,'210,255,235',.8*(1-u));}}   /* Alma's healing: a soft glow and rising motes */
    else if(p.k==='flame'){drawFlames(ctx,p.x,p.y,p.h*Math.min(1,u*4)*(1-Math.max(0,u-.6)*1.5),1-Math.max(0,u-.7)/.3);}
    else if(p.k==='flash'){ctx.globalCompositeOperation='lighter';drawGlow(ctx,p.x,p.y,p.r*(p.soft?1+u*.3:1-u*.3),p.col,(p.soft?.45:.75)*(p.soft?Math.sin(Math.PI*u):1-u));}
    else if(p.k==='star'){const a=Math.min(1,(1-u)*3)*(.75+.25*Math.sin(p.t*18+p.ph));ctx.globalCompositeOperation='lighter';drawGlow(ctx,p.x,p.y,p.s*2.6,'255,214,110',.55*a);ctx.globalCompositeOperation='source-over';
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.globalAlpha=a;ctx.fillStyle='#ffe58a';ctx.strokeStyle='rgba(170,110,20,.8)';ctx.lineWidth=1;starPath(ctx,p.s);ctx.fill();ctx.stroke();ctx.fillStyle='#fffbe6';starPath(ctx,p.s*.42);ctx.fill();ctx.restore();}
    else if(p.k==='shard'){ctx.globalCompositeOperation='source-over';ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.globalAlpha=1-u;ctx.fillStyle='#eafaff';ctx.strokeStyle='#7fbfec';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-p.s,0);ctx.lineTo(0,-p.s*.3);ctx.lineTo(p.s,0);ctx.lineTo(0,p.s*.3);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
    else if(p.k==='crys'){ctx.globalCompositeOperation='source-over';const gr=Math.min(1,p.t/.3),fade=u>.6?1-(u-.6)/.4:1;drawCrystal(ctx,p.x,p.y,p.s*gr,p.rot,fade);}
    else if(p.k==='leaf'){ctx.globalCompositeOperation='source-over';ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.globalAlpha=1-u;ctx.fillStyle=u<.5?'#6ea544':'#4f7f30';ctx.beginPath();ctx.ellipse(0,0,p.s,p.s*.45,0,0,TAU);ctx.fill();ctx.restore();}
    else if(p.k==='bolt'){const e=Math.min(1,p.t/.22),fa=p.t<.35?1:Math.max(0,1-(p.t-.35)/.35),ex=p.sx+(p.tx-p.sx)*e,ey=p.sy+(p.ty-p.sy)*e;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=fa;ctx.strokeStyle='rgba(170,215,255,.9)';ctx.lineWidth=5*S;ctx.lineCap='round';
      for(let pass=0;pass<2;pass++){ctx.beginPath();ctx.moveTo(p.sx,p.sy);const n=9;for(let i=1;i<=n;i++){const u=i/n*e,jx=(hash(p.seed|0,i+pass*20,7)-.5)*26*S*(i<n?1:0),jy=(hash(p.seed|0,i+pass*20,9)-.5)*26*S*(i<n?1:0);ctx.lineTo(p.sx+(p.tx-p.sx)*u+jx,p.sy+(p.ty-p.sy)*u+jy);}ctx.stroke();ctx.lineWidth=2*S;ctx.strokeStyle='rgba(240,250,255,.95)';}
      drawGlow(ctx,ex,ey,46*S,'150,200,255',.8*fa);drawGlow(ctx,p.sx,p.sy,30*S,'200,230,255',.6*fa);ctx.globalAlpha=1;}
    else if(p.k==='drain'){const e=u*u*(3-2*u),x=p.sx+(p.tx-p.sx)*e,y=p.sy+(p.ty-p.sy)*e-Math.sin(Math.PI*e)*(40+30*p.a)*S;ctx.globalCompositeOperation='lighter';drawGlow(ctx,x,y,9*S,'255,70,90',.9*(1-u*.5));drawGlow(ctx,x,y,4*S,'255,200,200',.9);}
    else if(p.k==='bub'){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1-u;ctx.strokeStyle='#a6e070';ctx.fillStyle='rgba(140,210,90,.35)';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,TAU);ctx.fill();ctx.stroke();ctx.globalAlpha=1;}
    else if(p.k==='goo'){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1-u;ctx.fillStyle='rgba(130,210,120,.85)';ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,TAU);ctx.fill();ctx.globalAlpha=1;}
    else if(p.k==='steal'){const e=Math.min(1,u*1.15),x=p.sx+(p.tx-p.sx)*e,y=p.sy+(p.ty-p.sy)*e-Math.sin(Math.PI*e)*70*S;ctx.globalCompositeOperation='source-over';ctx.globalAlpha=u>.85?(1-u)/.15:1;drawIcon(ctx,p.id,x,y,30*S);ctx.globalAlpha=1;}
    else if(p.k==='mote'){const a=Math.sin(Math.PI*Math.min(1,u))*.95;ctx.globalCompositeOperation='lighter';drawGlow(ctx,p.x,p.y,p.s*3.2,'196,168,255',.5*a);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=a;ctx.fillStyle='#e6d9ff';crescent(ctx,p.x,p.y,p.s,p.rot+Math.sin(p.t*1.5+p.ph)*.25);ctx.globalAlpha=1;}}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.restore();}
function drawPowderPuff(){const B=BATTLE,P=B.puff;if(!P)return;P.t+=1/60;if(P.t>.9){B.puff=null;return;}const S=bS(),col=PCOL[P.p];ctx.save();ctx.globalCompositeOperation='lighter';
  for(let k=0;k<14;k++){const a=k/14*TAU+P.t*2,r=P.t*120*S*(.6+hash(k,1,5)*.6);drawGlow(ctx,P.x+Math.cos(a)*r,P.y+Math.sin(a)*r*.7,(9-P.t*6)*S,col,.9*(1-P.t));}drawGlow(ctx,P.x,P.y,50*S*(1-P.t*.5),col,.5*(1-P.t));ctx.restore();}
function drawPowderMenu(){const B=BATTLE;if(B.phase!=='powders')return;B.itemHits=[];const w=Math.min(W-40,330),x=(W-w)/2,y=H*.52,h_=POWDER_LIST.length*48+64;
  ctx.save();ctx.fillStyle='rgba(20,10,10,.3)';rr(x+2,y+4,w,h_,14);ctx.fill();ctx.fillStyle='#f6ecd2';rr(x,y,w,h_,14);ctx.fill();ctx.strokeStyle='#c49a4e';ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle='#6a4a28';ctx.font='700 14px "Alegreya SC", Georgia, serif';ctx.textAlign='center';ctx.fillText("Lum's Powders",W/2,y+24);
  POWDER_LIST.forEach(([id,name,short,key],i)=>{const yy=y+36+i*48,n=key?POWDERS[key]:Infinity,dis=n<=0;ctx.globalAlpha=dis?.45:1;ctx.fillStyle='rgba(120,86,40,.12)';rr(x+12,yy,w-24,42,10);ctx.fill();
    if(!TOUCHUI()&&i===(B.itemSel||0)){ctx.strokeStyle='#e0a83a';ctx.lineWidth=2;ctx.stroke();}
    if(!drawPowderIcon(ctx,id,x+34,yy+21,36)){drawGlow(ctx,x+34,yy+21,16,PCOL[id],.7);ctx.fillStyle=`rgb(${PCOL[id]})`;ctx.beginPath();ctx.arc(x+34,yy+21,7,0,TAU);ctx.fill();}
    ctx.fillStyle='#4a3420';ctx.textAlign='left';ctx.font='700 14px "Alegreya SC", Georgia, serif';ctx.fillText(name,x+54,yy+18);ctx.font='italic 12px Alegreya, Georgia, serif';ctx.fillStyle='#7a6040';ctx.fillText(short,x+54,yy+34);
    ctx.textAlign='right';ctx.font='700 13px "Alegreya SC", Georgia, serif';ctx.fillStyle='#6a4a28';ctx.fillText(key?'×'+n:'∞',x+w-24,yy+26);if(aliveFoes().some(f=>weakKnown(f.type,id))){ctx.fillStyle='#c8442e';ctx.font='700 11px "Alegreya SC", Georgia, serif';ctx.fillText('WEAK!',x+w-24,yy+12);}ctx.globalAlpha=1;
    if(!dis)B.itemHits.push({x:x+12,y:yy,w:w-24,h:42,act:()=>{B.powder=id;sfxPage(.5);B.part='body';B.aimed=0;if(aliveFoes().length>1||aliveFoes().some(f=>f.type==='kappa')){B.phase='target';B.target=B.foes.indexOf(aliveFoes()[0]);}else{B.target=B.foes.indexOf(aliveFoes()[0]);startBonk();}}});});
  ctx.font='italic 12px Alegreya, Georgia, serif';ctx.fillStyle='#8a7050';ctx.textAlign='center';ctx.fillText(tw('tap outside to go back','click outside or press Esc to go back'),W/2,y+h_-10);ctx.restore();}
/* ---------- drawing Lum and the new foes in battle ---------- */
function drawBattleLum(h){const S=bS(),sp=.6*S,x=h.x+h.ox,y=h.y+h.oy,B=BATTLE,me=B.heroes[B.cur]===h,ph=B.phase;if(!ready(atlas))return;
  let fr=30;if(me&&(ph==='bonkRun'||ph==='bonkBack'||ph==='run'||ph==='fled'))fr=27+(Math.floor(B.t*10)%4);else if(me&&ph==='bonkWind')fr=32;else if(me&&ph==='bonkHit')fr=35;
  ctx.save();ctx.translate(x,y+3);if(h.hurt>0)ctx.translate(Math.sin(h.hurt*60)*4,0);if(h.face<0)ctx.scale(-1,1);if(fr===30){const b=Math.sin(T*2.3);ctx.scale(1-.004*b,1+.009*b);}
  const dw=FW*sp,dh=FH*sp;ctx.drawImage(atlas,fr*FW,0,FW,FH,-dw/2,-dh*(274/280),dw,dh);ctx.restore();
  if(h.chill){ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,x,y-80*S,50*S,'160,210,255',.25+.1*Math.sin(T*4));ctx.restore();}
  if(me&&ph==='bonkWind'){const p=B.powder||'spark';ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,x+40*S,y-90*S,22*S,PCOL[p],.7);ctx.restore();}
  drawHeroStatus(h);}
function drawHeroStatus(h){const S=bS(),x=h.x+h.ox,y=h.y+h.oy;if(!h.ko&&(h.ward>0||h.vigor>0||h.renew>0||h.shelter)){ctx.save();let k=0;for(const [on,col] of [[h.ward>0,'150,195,255'],[h.vigor>0,'255,195,110'],[h.renew>0,'150,240,170'],[h.shelter,'225,245,255']]){if(!on)continue;ctx.strokeStyle=`rgba(${col},${(.55+.2*Math.sin(T*4+k)).toFixed(2)})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y+2,(36+k*7)*S,(10+k*2)*S,0,0,TAU);ctx.stroke();k++;}ctx.restore();}   /* Alma's blessings: a faint ring at the feet for each */
  if(h.poison>0&&!h.ko){ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,x,y-80*S,55*S,'140,230,80',.3+.08*Math.sin(T*5));ctx.restore();ctx.save();ctx.strokeStyle='#5f9e34';ctx.fillStyle='rgba(150,225,95,.55)';ctx.lineWidth=1.5;for(let k=0;k<6;k++){const u=(T*.55+k/6)%1;ctx.globalAlpha=1-u;ctx.beginPath();ctx.arc(x+Math.sin(k*2.3+T*1.3)*24*S,y-50*S-u*110*S,(4.5+k%2*2.5)*S,0,TAU);ctx.fill();ctx.stroke();}ctx.restore();}
  if(h.stuck&&!h.ko){ctx.save();ctx.fillStyle='rgba(120,200,110,.72)';ctx.strokeStyle='rgba(60,120,60,.6)';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(x,y,38*S,10*S,0,0,TAU);ctx.fill();ctx.stroke();for(let k=0;k<5;k++){const bx=x+(k-2)*13*S,bh=(10+hash(k,7,3)*16)*S*(.9+.1*Math.sin(T*3+k));ctx.beginPath();ctx.ellipse(bx,y-bh/2,5*S,bh/2+3*S,0,0,TAU);ctx.fill();}ctx.globalCompositeOperation='lighter';drawGlow(ctx,x-10*S,y-12*S,8*S,'230,255,220',.5);ctx.restore();}
}
function c1FoeFrame(f){const B=BATTLE,me=B.foes[B.foeI]===f,ph=B.phase,t=B.t;
  if(f.type==='spider'||f.type==='bigspider'){if(f.dead||f.hit>0)return['jump',3];if(me&&ph==='foeWind')return['attack',Math.min(1,Math.floor(t*5))];if(me&&ph==='foeLeap')return B.t/B.leapD<.5?['jump',1]:['attack',2];if(me&&ph==='foeBack')return['crawl',Math.floor(t*12)%5];return['idle',Math.floor(T*4+f.ph)%4];}
  if(f.type==='vixen'||f.type==='bigvixen'||f.type==='rvixen'||f.type==='ffox'){if(f.dead)return['hurt',0];if(f.hit>0)return['hurt',0];if(me&&ph==='foeWind')return['attack',Math.min(3,Math.floor(t*8))];if(me&&ph==='foeLeap')return f.type==='bigvixen'?['attack',4+Math.min(3,Math.floor(B.t/B.leapD*4))]:['jattack',0];if(me&&ph==='foeBack')return['run',Math.floor(t*14)%12];return['run',0];}
  if(f.type==='bat'){if(f.dead)return['recover',1];if(f.hit>0)return['recover',0];if(me&&ph==='foeWind')return['fly',Math.floor(t*12)%3];if(me&&ph==='foeLeap')return['swoop',Math.min(2,Math.floor(B.t/B.leapD*3))];if(me&&ph==='foeBack')return['recover',Math.floor(t*6)%2];return['fly',Math.floor(T*9+f.ph)%3];}
  if(f.type==='wisp'||f.type==='gwisp'){if(f.dead)return['die',Math.floor(f.dead/.15)];if(f.hit>0)return['hurt',Math.floor((.4-f.hit)/.14)];if(me&&ph==='foeWind')return['spin',Math.floor(t*14)];if(me&&ph==='foeLeap')return B.t/B.leapD>.7?['thorn',2]:['roll',Math.floor(t*20)];if(me&&ph==='foeBack')return['thorn',3];if(me&&ph==='foeJiggle')return['taunt',Math.floor(t*6)];return['idle',Math.floor(T*5+f.ph)];}
  if(f.type==='rskel'){if(f.dead)return['die',Math.floor(f.dead/.18)];if(f.hit>0)return['hurt',1+Math.floor((.4-f.hit)/.14)];if(me&&ph==='foeWind')return['cast',Math.min(1,Math.floor(f.wind*2))];if(me&&ph==='foeLeap')return['cast',2];if(me&&ph==='foeBack')return['cast',3];if(me&&ph==='foeJiggle')return['hover',Math.floor(t*6)];return['idle',Math.floor(T*5+f.ph)];}
  if(f.type==='flora'){if(f.dead)return['bloom',Math.max(0,7-Math.floor(f.dead/.12))];if(f.hit>0)return['hurt',Math.min(3,Math.floor((.4-f.hit)/.1))];if(me&&ph==='foeRegrow'){const k=t<.6?7-t/.6*5:t<1.2?2+(t-.6)/.6*5:7;return['bloom',Math.round(k)];}if(me&&ph==='foeWind')return['attack',Math.min(5,Math.floor(f.wind*6))];if(me&&ph==='foeLeap')return['attack',6];if(me&&ph==='foeBack')return['attack',6];if(f.bloomIn<.9)return['bloom',Math.min(7,Math.floor((f.bloomIn||0)/.9*8))];return['idle',Math.floor(T*6+f.ph*3)%6];}
  if(f.type==='reaper'){if(f.dead)return['hurt',2];if(f.hit>0)return['hurt',Math.floor((.4-f.hit)/.14)];
    if(me&&f.heavyNow&&ph==='foeWind')return['cast',3+Math.min(1,Math.floor(f.wind*2))];if(me&&f.heavyNow&&ph==='foeLeap')return['cast',5];if(me&&ph==='foeCharge')return['cast',Math.min(2,Math.floor(t*3))];
    if(me&&ph==='foeWind')return['strike',0];if(me&&ph==='foeLeap')return['strike',1+Math.min(2,Math.floor(B.t/B.leapD*3))];if(me&&ph==='foeBack')return['strike',4];if(f.charged)return['cast',2];return['idle',Math.floor(T*5+f.ph)];}
  return['idle',0];}
/* Fokalur in battle: the prologue's Demon God art, large */
function drawBattleFok(f){const S=bS(),B=BATTLE,x=f.x+f.ox,y=f.y+f.oy,h=(CH>0?Math.min(580*S,W*1.3/FOKA_W,(f.y+f.oy)-24*S):Math.min(430*S,W*.95/FOKA_W))*(f.s||1),me=B.foes[B.foeI]===f,ph=B.phase;let n=Math.floor(T*4)%4;if(me&&ph==='foeWind')n=6;else if(me&&(ph==='foeLeap'||ph==='foeBack'))n=7;else if(me&&ph==='fokSpell')n=5;
  bshadow(x,y,h*.28,h*.05,.4);ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,x,y-h*.5,h*.6,'160,30,80',.2+.06*Math.sin(T*3));ctx.restore();
  drawFokFrame(ctx,n,x+(f.hit>0?Math.sin(f.hit*50)*5:0),y,h,false,1);}
function drawBattleC1Foe(f){const S=bS(),B=BATTLE,x=f.x+f.ox,y=f.y+f.oy,sh=f.type,H_={gwisp:130,ffox:150,wisp:120,rskel:205,reaper:200,bat:150,vixen:150,bigvixen:185,spider:120,flora:175,rvixen:150,bigspider:250}[sh]*S*f.s;const __s=sh==='vixen'||sh==='bigvixen'?'fox':sh==='rvixen'?'fox_red':sh==='ffox'?'fox_forest':sh==='gwisp'?'wisp_grove':sh==='bigspider'?'spider_dark':sh;
  let al=1;if(f.dead){const lim=(sh==='wisp'||sh==='gwisp')||sh==='rskel'||sh==='flora'?1.1:.12;if(f.dead>lim)al=Math.max(0,1-(f.dead-lim)/.6);if(al<=0)return;}
  bshadow(x,y-2,H_*((sh==='wisp'||sh==='gwisp')?.32:sh==='bat'?.16:.22),H_*.05,(sh==='bat'?.22:.32)*al);
  const [an,fi]=c1FoeFrame(f);let yy=y;if((sh==='wisp'||sh==='gwisp'))yy-=12*S+Math.sin(T*2.2+f.ph)*5*S;if(sh==='rskel')yy-=10*S+Math.sin(T*1.8+f.ph)*5*S;if(sh==='bat'){yy-=70*S+Math.sin(T*3+f.ph)*8*S;if(f.dead)yy+=Math.min(1,f.dead/.8)*70*S;}
  ctx.save();if(sh==='reaper'&&f.dead){const u=Math.min(1,f.dead/1.4);ctx.translate(0,u*30*S);ctx.globalAlpha=1-u*.6;}
  c1Frame(ctx,__s,an,fi,x+(f.hit>0?Math.sin(f.hit*50)*4:0),yy,H_,(sh==='wisp'||sh==='gwisp')||((sh==='spider'||sh==='bigspider')&&an==='idle')||((sh==='rskel'||sh==='reaper')&&(an==='cast'||an==='strike'||an==='hover')),al,f.hit);ctx.restore();
  if(sh==='reaper'&&f.dead){ctx.save();ctx.globalCompositeOperation='lighter';for(let k=0;k<10;k++){const u=(f.dead*.8+k*.1)%1;drawGlow(ctx,x+Math.sin(k*2.1+f.dead*3)*40*S,y-u*180*S,(10-u*8)*S,'190,140,255',.6*(1-u)*al);}ctx.restore();}
  if(sh==='reaper'&&!f.dead){ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,x-30*S,y-H_*.82,(f.charged?40:20)*S,f.charged?'190,120,255':'210,240,210',.35+.15*Math.sin(T*5));ctx.restore();}
  // ranged spells fly from caster to hero
  const me=B.foes[B.foeI]===f;if(me&&B.phase==='foeLeap'&&B.t>=0&&f.tgt&&sh==='flora'){const u=Math.min(1,B.t/B.leapD),sx=x-H_*.15,sy=y-H_*.72,tx=f.tgt.x+f.tgt.ox,ty=f.tgt.y-85*S,px=sx+(tx-sx)*u,py=sy+(ty-sy)*u-Math.sin(Math.PI*u)*40*S;ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,px,py,40*S,'255,120,110',.45);ctx.restore();ctx.save();ctx.translate(px,py);ctx.rotate(Math.atan2(ty-sy,tx-sx)-Math.PI+Math.cos(Math.PI*u)*.4);c1Frame(ctx,'flora','shot',0,0,30*S,90*S,true,1,0);ctx.restore();}
  if(me&&B.phase==='foeLeap'&&B.t>=0&&f.tgt&&(sh==='rskel'||(sh==='reaper'&&f.heavyNow))){const u=Math.min(1,B.t/B.leapD),sx=x-H_*.25,sy=y-H_*.55,tx=f.tgt.x+f.tgt.ox,ty=f.tgt.y-80*S,px=sx+(tx-sx)*u,py=sy+(ty-sy)*u-Math.sin(Math.PI*u)*30*S,col=sh==='rskel'?'170,160,255':'160,240,170';
    ctx.save();ctx.globalCompositeOperation='lighter';for(let k=0;k<6;k++){const v=u-k*.05;if(v<0)continue;drawGlow(ctx,sx+(tx-sx)*v,sy+(ty-sy)*v-Math.sin(Math.PI*v)*30*S,(18-k*2.5)*S,col,.7-k*.1);}drawGlow(ctx,px,py,(sh==='reaper'?34:24)*S,'235,235,255',.9);ctx.restore();}
  if(f.showHp>0&&!f.dead){const bw=(sh==='reaper'?80:56)*S,bx=x-bw/2,by=y+16*S;ctx.save();ctx.globalAlpha=Math.min(1,f.showHp*3);ctx.fillStyle='rgba(20,20,30,.55)';rr(bx-2,by-2,bw+4,10,5);ctx.fill();ctx.fillStyle='#7ee08a';rr(bx,by,bw*f.hp/f.max,6,3);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='700 10px "Alegreya SC", Georgia, serif';ctx.textAlign='center';ctx.fillText(`${f.hp}/${f.max}`,bx+bw/2,by+20);ctx.restore();}
  if(B.phase==='target'&&B.foes[B.target]===f)tutArrow(ctx,f.x,f.y-H_*.95,1);}


/* Worldbind demons: the designer's art (faces left), breathing, rearing back to wind up, then hurling a ball of fire at a hero */
function drawBattleDemon(f){const S=bS(),B=BATTLE,isBrute=f.type==='brute',bg=f.type==='bdemon'||isBrute,im=isBrute?IMG.demon_brute:demonArt(bg);   /* the Demon Brute (room 8's mini boss) has its own art */
  if(!ready(im))return;const x=f.x+f.ox,y=f.y+f.oy,h=Math.min(235*S*(bg?1.5:1),W*(bg?.58:.4))*(f.s||1)*(B.foes.length>=3?.8:1),   /* a pack of three is drawn a little smaller so it fits */w=h*im.width/im.height,me=B.foes[B.foeI]===f;
  let al=1;if(f.dead){al=Math.max(0,1-f.dead/.7);if(al<=0)return;}
  const wind=me&&B.phase==='foeWind'?(f.wind||0):0,br=1+.015*Math.sin(T*2.4+f.ph);
  bshadow(x,y,h*.22,h*.05,.35*al);
  ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,x,y-h*.5,h*.55,'200,40,30',(.12+.05*Math.sin(T*3+f.ph))*al);ctx.restore();
  ctx.save();ctx.globalAlpha=al;ctx.translate(x+(f.hit>0?Math.sin(f.hit*50)*5:0)+wind*10*S,y);ctx.rotate(wind*.08);ctx.scale(1,br);ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();
  /* fire gathers in the jaws as it winds up */
  const mx=x-w*.2+wind*10*S,my=y-h*.8;if(wind>0){ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,mx,my,(16+40*wind)*S,'255,140,50',.5+.3*wind);drawGlow(ctx,mx,my,(6+14*wind)*S,'255,230,160',.8);ctx.restore();}
  if(me&&B.phase==='foeLeap'&&B.t>=0&&f.tgt&&f.mode!=='double'){   /* (the Brute's double attack is a charge, not a fireball) */const u=Math.min(1,B.t/B.leapD),tx=f.tgt.x+f.tgt.ox,ty=f.tgt.y-85*S,px=mx+(tx-mx)*u,py=my+(ty-my)*u-Math.sin(Math.PI*u)*40*S;
    ctx.save();ctx.globalCompositeOperation='lighter';for(let k=0;k<8;k++){const v=u-k*.045;if(v<0)continue;drawGlow(ctx,mx+(tx-mx)*v,my+(ty-my)*v-Math.sin(Math.PI*v)*40*S,(26-k*2.8)*S,k<3?'255,170,70':'230,80,30',.75-k*.08);}
    drawGlow(ctx,px,py,30*S,'255,235,170',.95);ctx.restore();drawFlames(ctx,px,py+16*S,70*S,.9);}
  if(f.showHp>0&&!f.dead){const bw=60*S,bx=x-bw/2,by=y+16*S;ctx.save();ctx.globalAlpha=Math.min(1,f.showHp*3);ctx.fillStyle='rgba(20,20,30,.55)';rr(bx-2,by-2,bw+4,10,5);ctx.fill();ctx.fillStyle='#7ee08a';rr(bx,by,bw*f.hp/f.max,6,3);ctx.fill();ctx.restore();}}

/* the Water Nymph (designer's art): stands in her casting pose; on her turn water gathers in her raised hand and two water bolts fly at a hero */
/* the Ghost: drawn see-through with a pale glow; it fades out on the wind-up, is gone through the attack, and appears at its target only at the last instant */
function ghostAlpha(f){const B=BATTLE,me=B.foes[B.foeI]===f;if(!me)return 1;
  if(f.type==='ghost'){if(B.phase==='foeWind')return Math.max(0,1-B.t/1.1);if(B.phase==='foeLeap')return Math.min(1,B.t/Math.max(.1,B.leapD-.1));if(B.phase==='foeBack')return B.t<.6?Math.max(0,1-B.t/.6):Math.min(1,(B.t-.6)/.8);return 1;}   /* the ruins' Ghost fades out slowly, slowly takes shape beside its target, then fades home */
  if(B.phase==='foeWind')return Math.max(0,1-B.t/.55);if(B.phase==='foeLeap')return B.t>B.leapD-.15?1:0;if(B.phase==='foeBack')return B.t<.25?Math.max(0,1-B.t/.2):Math.min(1,(B.t-.25)/.3);return 1;}
/* the ruins' Ghost in battle: the designer's still art at full detail (ghost_hd), no walking or bobbing; it only fades in and out */
function drawBattleGhost(f){const S=bS(),B=BATTLE,me=B.foes[B.foeI]===f,x=f.x+f.ox,h=Math.min(250*S,W*.46)*(f.s||1),y=f.y+f.oy-14*S,im=IMG.ghost_hd;let al=ghostAlpha(f);if(f.dead)al*=Math.max(0,1-f.dead/1.4);if(al<=0||!ready(im))return;const w=h*im.width/im.height;
  bshadow(f.x+f.ox,f.y+f.oy,h*.16,h*.035,.18*al);ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,x,y-h*.5,h*.55,'190,200,255',.13*al);ctx.restore();
  ctx.save();ctx.globalAlpha=al*.8;ctx.drawImage(im,x-w/2+(f.hit>0?Math.sin(f.hit*50)*4:0),y-h,w,h);if(f.hit>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al*Math.min(1,f.hit*3)*.5;ctx.drawImage(im,x-w/2,y-h,w,h);}ctx.restore();}
/* the Wraith Lord (room 6 of the underground ruins): the designer's art in the ghosts' pale colours, about three ghosts tall, see-through and glowing; it teleports like them */
function drawBattleGhostLord(f){const S=bS(),B=BATTLE,x=f.x+f.ox,h=Math.min(250*S*2.5,H*.66,f.y-40*S,W*.6*1.05),y=f.y+f.oy-10*S+Math.sin(T*1.3+f.ph)*10*S,im=IMG.ghost_lord;let al=ghostAlpha(f);if(f.dead)al*=Math.max(0,1-f.dead/1.2);if(al<=0||!ready(im))return;const w=h*im.width/im.height;
  bshadow(f.x+f.ox,f.y+f.oy,h*.12,h*.025,.2*al);ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,x,y-h*.5,h*.5,'190,200,255',(.14+.05*Math.sin(T*2+f.ph))*al);ctx.restore();
  ctx.save();ctx.globalAlpha=al*.74;ctx.translate(x+(f.hit>0?Math.sin(f.hit*50)*5:0),y);ctx.drawImage(im,-w*.55,-h,w,h);if(f.hit>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,f.hit*3)*.5*al;ctx.drawImage(im,-w*.55,-h,w,h);}ctx.restore();
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al*.15;ctx.drawImage(im,x-w*.55+Math.sin(T*2.6)*4*S,y-h*1.01,w,h*1.01);ctx.restore();
  if(B.foes[B.foeI]===f&&B.phase==='foeLeap'&&B.t>B.leapD-.15){ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,x,y-h*.5,h*.55,'220,225,255',.35);ctx.restore();}}
function drawBattleSnake(f){const S=bS(),x=f.x+f.ox,y=f.y+f.oy,h=Math.min(320*S,W*.56)*(f.s||1),gh=f.type==='gsnake',im=gh?IMG.seasnake_ghost:IMG.seasnake;let al=gh?.72:1;   /* the Ghost Serpent (gsnake): the same art washed pale and see-through, glowing like the ghosts */if(f.dead){al*=Math.max(0,1-f.dead/.7);if(al<=0)return;}if(gh){ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,x,y-h*.5,h*.5,'190,200,255',(.12+.05*Math.sin(T*2+f.ph))*al);ctx.restore();}   /* the Sea Snake (the designer's art, facing left), swaying up out of a ring of water */
  bshadow(x,y,h*.24,h*.05,.3*al);if(!ready(im))return;const w=h*im.width/im.height,sw=Math.sin(T*1.5+f.ph);
  ctx.save();ctx.strokeStyle=`rgba(200,230,250,${(.35*al).toFixed(3)})`;ctx.lineWidth=2*S;for(let i=0;i<2;i++){const q=(T*.6+i/2)%1;ctx.globalAlpha=1-q;ctx.beginPath();ctx.ellipse(x,y,h*(.12+q*.18),h*(.03+q*.04),0,0,TAU);ctx.stroke();}ctx.restore();
  ctx.save();ctx.globalAlpha=al*(f.hit>0&&Math.floor(f.hit*20)%2?.5:1);ctx.translate(x+(f.hit>0?Math.sin(f.hit*50)*5:0),y-h*.04);ctx.rotate(sw*.03);ctx.scale(1+sw*.02,1-sw*.02);ctx.drawImage(im,-w*.5,-h,w,h);ctx.restore();}
function drawBattleNymph(f){const S=bS(),B=BATTLE,me=B.foes[B.foeI]===f,x=f.x+f.ox,y=f.y+f.oy,h=Math.min(230*S,W*.42)*(f.s||1);let al=1;if(f.dead){al=Math.max(0,1-f.dead/.7);if(al<=0)return;}
  bshadow(x,y,h*.2,h*.05,.3*al);ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,x,y-h*.5,h*.5,'90,170,255',(.07+.03*Math.sin(T*2+f.ph))*al);ctx.restore();
  const wind=me&&B.phase==='foeWind'?(f.wind||0):0;ctx.save();ctx.globalAlpha=al;c1Frame(ctx,'nymph','idle',Math.floor(T*5+f.ph)%6,x+(f.hit>0?Math.sin(f.hit*50)*4:0),y+Math.sin(T*1.6+f.ph)*3*S,h,false,al,f.hit>0?Math.min(1,f.hit*3):0);ctx.restore();
  const hx=x-h*.27,hy=y-h*.66;if(wind>0){ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,hx,hy,(14+36*wind)*S,'120,200,255',.6);drawGlow(ctx,hx,hy,(5+12*wind)*S,'230,248,255',.8);ctx.restore();}
  if(me&&B.phase==='foeLeap'&&B.t>=0&&f.tgt){const u=Math.min(1,B.t/B.leapD),tx=f.tgt.x+f.tgt.ox,ty=f.tgt.y-85*S;ctx.save();ctx.globalCompositeOperation='lighter';
    for(let k=0;k<8;k++){const v=u-k*.045;if(v<0)continue;const px=hx+(tx-hx)*v,py=hy+(ty-hy)*v-Math.sin(Math.PI*v)*50*S;drawGlow(ctx,px,py,(22-k*2.4)*S,k<3?'150,215,255':'70,140,230',.75-k*.08);}
    const px=hx+(tx-hx)*u,py=hy+(ty-hy)*u-Math.sin(Math.PI*u)*50*S;drawGlow(ctx,px,py,26*S,'235,250,255',.95);ctx.restore();}
  if(f.showHp>0&&!f.dead){const bw=60*S,bx=x-bw/2,by=y+16*S;ctx.save();ctx.globalAlpha=Math.min(1,f.showHp*3);ctx.fillStyle='rgba(20,20,30,.55)';rr(bx-2,by-2,bw+4,10,5);ctx.fill();ctx.fillStyle='#7ee08a';rr(bx,by,bw*f.hp/f.max,6,3);ctx.fill();ctx.restore();}}

/* ---- the turtle (the designer's watercolour sheet, kept at full detail: atlas `turtle`, 320x200 cells, facing right so flipped to face left;
   and the large painting `turtle_hd`, which already faces left, for its idle pose). Placeholder name and stats; not placed on a map yet ---- */
C1ATL.turtle={"cw":320,"ch":200,"rows":{"swim":[0,5],"walk":[1,6],"lunge":[2,5],"shell":[3,5]}};
FOE_TYPES.turtle={name:'Tidegold Turtle',hp:30,atk:5,def:3,drop:'tideshell',dropP:.33};
function drawBattleTurtle(f){const S=bS(),B=BATTLE,me=B.foes[B.foeI]===f,x=f.x+f.ox,y=f.y+f.oy,Hb=Math.min(190*S,W*.34)*(f.s||1);let al=1;if(f.dead){al=Math.max(0,1-f.dead/.7);if(al<=0)return;}
  const ph=B.phase,bob=Math.sin(T*1.3+(f.ph||0))*4*S,fl=f.hit>0?Math.min(1,f.hit*3):0;bshadow(x,y,Hb*.55,Hb*.1,.3*al);
  let an=null,fi=0;
  if(me&&ph==='foeLeap'){an='lunge';fi=Math.min(4,Math.floor(Math.min(1,B.t/(B.leapD||.4))*5));}
  else if(me&&(ph==='foeWind'||ph==='foeCharge')){an='swim';fi=Math.floor(T*8)%5;}
  else if(me&&ph==='foeBack'){an='walk';fi=Math.floor(T*10)%6;}
  else if(f.hit>.05){an='shell';fi=Math.min(4,Math.floor((.4-f.hit)*12));}   /* struck: it pulls into its shell */
  ctx.save();ctx.globalAlpha=al;
  if(an)c1Frame(ctx,'turtle',an,fi,x,y+(an==='shell'?0:bob),Hb*200/170,true,al,fl);   /* sheet rows face right: flipped to face the heroes */
  else{const im=IMG.turtle_hd;if(ready(im)){const w=Hb*im.naturalWidth/im.naturalHeight;if(fl)ctx.filter='brightness(1.8)';ctx.drawImage(im,x-w/2,y-Hb-6*S+bob,w,Hb);ctx.filter='none';}}
  ctx.restore();
  if(f.showHp>0&&!f.dead){const bw=70*S,bx=x-bw/2,by=y+14*S;ctx.save();ctx.globalAlpha=Math.min(1,f.showHp*3);ctx.fillStyle='rgba(20,20,30,.55)';rr(bx-2,by-2,bw+4,10,5);ctx.fill();ctx.fillStyle='#7ee08a';rr(bx,by,bw*f.hp/f.max,6,3);ctx.fill();ctx.restore();}}

/* ---- the Jade Viper (placeholder name and stats; not on a map yet; its bite poisons like a spider's). The designer's watercolours kept at full detail:
   the coiled painting `viper_coil` (faces left) at rest, the slithering painting `viper_slither` (faces left) for later map use, and the sheet `viper`
   (`C1ATL.viper`, 400x190 cells: slide, slide2 face left; slider faces right; coil rears up facing right, frame 3 the open-mouthed strike) ---- */
C1ATL.viper={"cw":400,"ch":190,"rows":{"slide":[0,4],"slide2":[1,4],"slider":[2,4],"coil":[3,5]}};
FOE_TYPES.viper={name:'Jade Viper',hp:16,atk:5,def:1,drop:'viperfang',dropP:.33};
function drawBattleViper(f){const S=bS(),B=BATTLE,me=B.foes[B.foeI]===f,x=f.x+f.ox,y=f.y+f.oy,Hb=Math.min(165*S,W*.3)*(f.s||1);let al=1;if(f.dead){al=Math.max(0,1-f.dead/.7);if(al<=0)return;}
  const ph=B.phase,fl=f.hit>0?Math.min(1,f.hit*3):0;bshadow(x,y,Hb*.6,Hb*.1,.3*al);let an=null,fi=0,flip=false;
  if(me&&ph==='foeWind'){an='coil';fi=Math.floor(T*5)%3;flip=true;}   /* rearing up, ready to strike */
  else if(me&&ph==='foeLeap'){an='coil';fi=3;flip=true;}   /* the strike: jaws open */
  else if(me&&ph==='foeBack'){an='slide2';fi=Math.floor(T*8)%4;}
  ctx.save();ctx.globalAlpha=al;
  if(an)c1Frame(ctx,'viper',an,fi,x,y,Hb*1.25,flip,al,fl);
  else{const im=IMG.viper_coil;if(ready(im)){const w=Hb*im.naturalWidth/im.naturalHeight,sw=Math.sin(T*1.8+(f.ph||0));ctx.translate(x,y);ctx.transform(1,0,sw*.03,1,0,0);if(fl)ctx.filter='brightness(1.8)';ctx.drawImage(im,-w/2,-Hb*(1+.01*sw),w,Hb*(1+.01*sw));ctx.filter='none';}}   /* a slow sway while it waits */
  ctx.restore();
  if(f.showHp>0&&!f.dead){const bw=60*S,bx=x-bw/2,by=y+14*S;ctx.save();ctx.globalAlpha=Math.min(1,f.showHp*3);ctx.fillStyle='rgba(20,20,30,.55)';rr(bx-2,by-2,bw+4,10,5);ctx.fill();ctx.fillStyle='#7ee08a';rr(bx,by,bw*f.hp/f.max,6,3);ctx.fill();ctx.restore();}}

/* ---- the Patchwork Goblin (placeholder name and stats; not on a map yet). The designer's watercolours kept at full detail: the standing painting
   `goblin_hd` (faces right, so flipped) at rest, and the sheet `goblin` (`C1ATL.goblin`, 260x250 cells, all facing right so flipped:
   walk 4, run 4, act 6 = two dagger slashes, a lunge, a startled flinch, knocked back, sitting dazed) ---- */
C1ATL.goblin={"cw":260,"ch":250,"rows":{"walk":[0,4],"run":[1,4],"act":[2,6]}};
FOE_TYPES.goblin={name:'Patchwork Gobo',hp:14,atk:4,def:1,drop:null};
FOE_TYPES.gwarlord={name:'Gobo Warlord',hp:150,atk:9,def:4,drop:null};   /* the armory's statue come to life (26n): a very hard fight (placeholder numbers) */
C1ATL.gwarlord={"cw":224,"ch":189,"rows":{"up":[0,6],"side":[1,6],"run":[2,6],"down":[3,6]}};
C1ATL.gwarlord_atk={"cw":224,"ch":189,"rows":{"back":[0,6],"slash1":[1,6],"slash2":[2,6],"spin":[3,6]}};   /* the designer's sword attacks: two side slashes (facing right, flipped) and a spinning sweep from the front; the back row is saved for later */   /* the designer's sheet: side and run face right, so flipped to face the party */
/* The Gobo Warlord in battle: the painting (gwarlord_hd) at rest, flipped so he faces the party, breathing; the sheet's side frame
   as he winds up, its run row as he charges in, then the attack sheet's swings (gwarlord_atk), its side walk (unflipped, walking away) as he goes back. Each turn a Double Slash on
   one hero or a Cleaving Sweep across the whole party; below half his HP he is Enraged (+3 ATK) for the rest of the fight. */
function drawBattleWarlord(f){const S=bS(),B=BATTLE,me=B.foes[B.foeI]===f,x=f.x+f.ox,y=f.y+f.oy,Hb=Math.min(112*S,W*.27)*1.8;const ph=B.phase,fl=f.hit>0?Math.min(1,f.hit*3):0;
  let an=null,fi=0,flip=true,al=1;
  if(f.dead){al=Math.max(0,1-f.dead/1.1);if(al<=0)return;}
  else if(me&&ph==='foeWind'){an='side';fi=0;}
  else if(me&&ph==='foeLeap'){const u=Math.max(0,Math.min(1,B.t/(B.leapD||.4)));const row=f.mode==='sweep'?'spin':f.second?'slash2':'slash1';f.lastRow=row;
    if(u<.55&&!f.second){an='run';fi=Math.floor(B.t*14)%6;}else{an=row;fi=1+Math.min(2,Math.floor((f.second?u:(u-.55)/.45)*3));}}   /* charges in, then winds up and swings: the blade's arc lands as the blow does */
  else if(me&&ph==='foeBack'&&B.t<.3&&f.lastRow){an=f.lastRow;fi=B.t<.15?4:5;}   /* the follow-through */
  else if(me&&ph==='foeBack'){an='side';fi=Math.floor(T*10)%6;flip=false;}
  bshadow(x,y,Hb*.3,Hb*.06,.35*al);ctx.save();ctx.globalAlpha=al;
  if(f.enraged){ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,x,y-Hb*.5,Hb*.6,'255,70,40',.18+.06*Math.sin(T*6));ctx.restore();}   /* a red glow once he is enraged */
  if(an)c1Frame(ctx,['slash1','slash2','spin','back'].includes(an)?'gwarlord_atk':'gwarlord',an,fi,x,y,Hb*1.05,an==='spin'?false:flip,al,fl);
  else{const im=IMG.gwarlord_hd;if(ready(im)){const Hi=Hb*1.17,w=Hi*im.naturalWidth/im.naturalHeight,br=Math.sin(T*1.8+(f.ph||0))*.012;ctx.translate(x,y);ctx.scale(-1,1+br);if(fl)ctx.filter='brightness(1.8)';ctx.drawImage(im,-w/2,-Hi,w,Hi);ctx.filter='none';}}
  ctx.restore();
  if(f.showHp>0&&!f.dead){const bw=80*S,bx=x-bw/2,by=y+14*S;ctx.save();ctx.globalAlpha=Math.min(1,f.showHp*3);ctx.fillStyle='rgba(20,20,30,.55)';rr(bx-2,by-2,bw+4,10,5);ctx.fill();ctx.fillStyle='#7ee08a';rr(bx,by,bw*f.hp/f.max,6,3);ctx.fill();ctx.restore();}}
function drawBattleGoblin(f){const S=bS(),B=BATTLE,me=B.foes[B.foeI]===f,x=f.x+f.ox,y=f.y+f.oy,Hb=Math.min(112*S,W*.27)*(f.s||1);const ph=B.phase,fl=f.hit>0?Math.min(1,f.hit*3):0;
  let an=null,fi=0,flip=true,al=1;
  if(f.dead){an='act';fi=f.dead<.25?4:5;al=Math.max(0,1-Math.max(0,f.dead-.35)/.6);if(al<=0)return;}   /* knocked back, then sits down dazed and fades */
  else if(me&&ph==='foeWind'){an='act';fi=2;}
  else if(me&&ph==='foeLeap'){const u=Math.min(1,B.t/(B.leapD||.4));an=u<.75?'run':'act';fi=u<.75?Math.floor(B.t*12)%4:(u<.9?0:1);}   /* dashes in, then two dagger slashes */
  else if(me&&ph==='foeBack'){an='walk';fi=Math.floor(T*10)%4;flip=false;}   /* walking back to its place, away from the heroes */
  else if(f.hit>.05){an='act';fi=3;}   /* startled when struck */
  bshadow(x,y,Hb*.28,Hb*.07,.3*al);ctx.save();ctx.globalAlpha=al;
  if(an)c1Frame(ctx,'goblin',an,fi,x,y,Hb*250/236,flip,al,fl);
  else{const im=IMG.goblin_hd;if(ready(im)){const w=Hb*im.naturalWidth/im.naturalHeight,br=Math.sin(T*2.2+(f.ph||0))*.012;ctx.translate(x,y);ctx.scale(1,1+br);if(fl)ctx.filter='brightness(1.8)';ctx.drawImage(im,-w/2,-Hb,w,Hb);ctx.filter='none';}}   /* breathing, shifting from foot to foot */
  ctx.restore();
  if(f.showHp>0&&!f.dead){const bw=56*S,bx=x-bw/2,by=y+14*S;ctx.save();ctx.globalAlpha=Math.min(1,f.showHp*3);ctx.fillStyle='rgba(20,20,30,.55)';rr(bx-2,by-2,bw+4,10,5);ctx.fill();ctx.fillStyle='#7ee08a';rr(bx,by,bw*f.hp/f.max,6,3);ctx.fill();ctx.restore();}}

/* ---- the Forest Dryad (placeholder name and stats; not on a map yet). The designer's watercolours: the large painting `dryad_hd` (front, floating)
   at rest with a slow drift and sway, and the sheet `dryad` (`C1ATL.dryad`, 272x196 cells, side frames face right, so flipped:
   idle 9 front, walk 9, run 6, jump 4 (the last one kneeling, used as she falls), cast 8 = arms raised, gathering, then a burst of flowers
   from her outstretched hand). She casts from where she stands, like the nymph. Masters `art/hq/dryad_*` ---- */
C1ATL.dryad={"cw":272,"ch":196,"rows":{"idle":[0,9],"walk":[1,9],"run":[2,6],"jump":[3,4],"cast":[4,8]}};
FOE_TYPES.dryad={name:'Forest Dryad',hp:20,atk:4,def:1,drop:'oakspirit',dropP:.33,dropOnce:'oakGot'};
const DRYAD_TALL=2;   /* Forest Dryads are drawn twice as tall but no wider (the designer's call), on the map and in battle */
function drawBattleDryad(f){const S=bS(),B=BATTLE,me=B.foes[B.foeI]===f,x=f.x+f.ox,y=f.y+f.oy,Hb=Math.min(150*S,W*.34)*(f.s||1);const ph=B.phase,fl=f.hit>0?Math.min(1,f.hit*3):0;
  let an=null,fi=0,flip=true,al=1;
  if(f.dead){an='jump';fi=3;al=Math.max(0,1-f.dead/.8);if(al<=0)return;}   /* sinks to her knees and fades */
  else if(me&&ph==='foeWind'){an='cast';fi=Math.min(2,Math.floor(B.t*6));}   /* arms raised, gathering the magic */
  else if(me&&ph==='foeLeap'){const u=clamp(B.t/(B.leapD||.4),0,1);an='cast';fi=3+Math.min(4,Math.floor(u*5));}   /* the flowers burst from her hand */
  else if(me&&ph==='foeBack'){an='cast';fi=B.t<.2?7:1;}
  bshadow(x,y,Hb*.26,Hb*.06,.28*al);ctx.save();ctx.globalAlpha=al;ctx.translate(x,y);ctx.scale(1,DRYAD_TALL);ctx.translate(-x,-y);   /* twice as tall, no wider */
  if(!an){an='walk';fi=0;const ph2=T*1.3+(f.ph||0);ctx.translate(0,-4*S+Math.sin(ph2)*3*S);}   /* at rest she faces the party (the front-facing painting looked past them), floating gently */
  if(an)c1Frame(ctx,'dryad',an,fi,x,y,Hb*196/178,flip,al,fl);
  else{const im=IMG.dryad_hd;if(ready(im)){const w=Hb*im.naturalWidth/im.naturalHeight,ph2=T*1.3+(f.ph||0),bob=Math.sin(ph2)*3*S,sw=Math.sin(ph2*.7)*.025,lean=f.hit>.05?-.06:0;
    ctx.translate(x,y-4*S+bob);ctx.transform(1,0,sw+lean,1,0,0);ctx.scale(-1,1);if(fl)ctx.filter='brightness(1.8)';ctx.drawImage(im,-w/2,-Hb,w,Hb);ctx.filter='none';}}   /* floats, her branches swaying */
  ctx.restore();
  if(f.showHp>0&&!f.dead){const bw=56*S,bx=x-bw/2,by=y+14*S;ctx.save();ctx.globalAlpha=Math.min(1,f.showHp*3);ctx.fillStyle='rgba(20,20,30,.55)';rr(bx-2,by-2,bw+4,10,5);ctx.fill();ctx.fillStyle='#7ee08a';rr(bx,by,bw*f.hp/f.max,6,3);ctx.fill();ctx.restore();}}

/* ---- the Rock Dragon (placeholder stats; meant for the goblin fortress, not placed yet). The designer's watercolours: the large
   painting `rockdragon_hd` (faces left) at rest, breathing slowly, and the sheet `rockdragon` (three 700x660 cells drawn by `rdFrame`, all
   facing right, so flipped: rear = rearing up and roaring, pounce = leaping, stomp = landing in a burst of shattered rock). Each turn it
   either bashes one hero or stomps, shaking the whole party (`f.mode` 'bash'/'stomp' in 11's foeLeap). Masters `art/hq/rockdragon_*` ---- */
FOE_TYPES.rockdragon={name:'Rock Dragon',hp:80,atk:7,def:3,drop:'luckyshroom',dropOnce:'shroomGot'};   /* beaten, it leaves the Lucky Shroom (once) */
function rdFrame(i,x,y,h,al,fl){const im=IMG.rockdragon;if(!ready(im))return;const cw=700,ch=660,w=h*cw/ch;ctx.save();ctx.globalAlpha=al;ctx.translate(x,y);ctx.scale(-1,1);if(fl)ctx.filter=`brightness(${1+fl*.9})`;ctx.drawImage(im,i*cw,0,cw,ch,-w/2,-h*.985,w,h);ctx.filter='none';ctx.restore();}   /* flipped to face left */
function drawBattleRockDragon(f){const S=bS(),B=BATTLE,me=B.foes[B.foeI]===f,x=f.x+f.ox,y=f.y+f.oy,ph=B.phase,fl=f.hit>0?Math.min(1,f.hit*3):0;
  const Wd=Math.min(W*.56,380*S)*(f.s||1),im=IMG.rockdragon_hd,Hb=ready(im)?Wd*im.naturalHeight/im.naturalWidth:Wd*.74,hs=Wd*1.08;
  let al=1;if(f.dead){al=Math.max(0,1-f.dead/1.1);if(al<=0)return;}
  bshadow(x,y,Wd*.34,Wd*.06,.3*al);
  if(!f.dead&&me&&ph==='foeWind'){const sh=Math.sin(T*40)*2*S;rdFrame(0,x+sh,y,hs*1.04,al,fl);}   /* rears up and roars */
  else if(!f.dead&&me&&ph==='foeLeap'){const u=clamp(B.t/(B.leapD||.4),0,1);rdFrame(u<.85?1:2,x,y-Math.sin(Math.PI*u)*30*S,hs,al,fl);}   /* leaps, and crashes down */
  else if(!f.dead&&me&&ph==='foeBack'&&B.t<.35)rdFrame(2,x,y,hs,al,fl);   /* the stomp, rock flying */
  else if(ready(im)){const br=1+Math.sin(T*1.6+(f.ph||0))*.012;ctx.save();ctx.globalAlpha=al;ctx.translate(x,y);ctx.scale(1,br);if(fl)ctx.filter=`brightness(${1+fl*.9})`;ctx.drawImage(im,-Wd*.52,-Hb*.99,Wd,Hb);ctx.filter='none';ctx.restore();}   /* at rest: faces left, breathing */
  if(f.showHp>0&&!f.dead){const bw=90*S,bx=x-bw/2,by=y+14*S;ctx.save();ctx.globalAlpha=Math.min(1,f.showHp*3);ctx.fillStyle='rgba(20,20,30,.55)';rr(bx-2,by-2,bw+4,10,5);ctx.fill();ctx.fillStyle='#7ee08a';rr(bx,by,bw*f.hp/f.max,6,3);ctx.fill();ctx.restore();}}

/* ---- the Goblin Archer (placeholder name and stats; not on a map yet; `drawBattleGoblinArcher`; about Lum's height). The designer's
   watercolours: the painting `goblinarcher_hd` (drawing the bow, faces right, so flipped) at rest with a little breathing; the sheet `goblinarcher`
   (`C1ATL.goblinarcher`, 320x380 cells, facing right so flipped: shoot 6 = ready, reaching back to the quiver, nocking, drawing, the loose,
   lowering the bow); it shoots from where it stands (ranged, like the nymph): an arrow flies to its target. The map sheet `goblinarcher_map`
   (`C1ATL.goblinarcher_map`, 220x240 cells: up 5, side 4 and run 6 facing right, down 6) is saved for when it roams a map.
   Masters `art/hq/goblinarcher_*` ---- */
C1ATL.goblinarcher={"cw":320,"ch":380,"rows":{"shoot":[0,6]}};
C1ATL.goblinarcher_map={"cw":220,"ch":240,"rows":{"up":[0,5],"side":[1,4],"run":[2,6],"down":[3,6]}};
FOE_TYPES.garcher={name:'Gobo Archer',hp:12,atk:4,def:0,drop:null};
function drawBattleGoblinArcher(f){const S=bS(),B=BATTLE,me=B.foes[B.foeI]===f,x=f.x+f.ox,y=f.y+f.oy,Hb=Math.min(128*S,W*.29)*(f.s||1),fl=f.hit>0?Math.min(1,f.hit*3):0;
  let al=1;if(f.dead){al=Math.max(0,1-f.dead/.8);if(al<=0)return;}
  const hs=Hb*380/345,sh=f.hit>0?Math.sin(f.hit*50)*4:0;bshadow(x,y,Hb*.2,Hb*.05,.28*al);
  let fi=-1;
  if(!f.dead&&me&&B.phase==='foeWind')fi=Math.min(3,Math.floor(B.t*5));   /* reaches back, nocks, draws */
  else if(!f.dead&&me&&B.phase==='foeLeap')fi=B.t<0?3:4;   /* the loose */
  else if(!f.dead&&me&&B.phase==='foeBack')fi=B.t<.25?5:-1;
  if(fi>=0)c1Frame(ctx,'goblinarcher','shoot',fi,x+sh,y,hs,true,al,fl);
  else{const im=IMG.goblinarcher_hd;if(ready(im)){const w=Hb*im.naturalWidth/im.naturalHeight*1.08,h=Hb*1.08,br=1+Math.sin(T*1.8+(f.ph||0))*.012;ctx.save();ctx.globalAlpha=al;ctx.translate(x+sh,y);ctx.scale(-1,br);if(fl)ctx.filter=`brightness(${1+fl*.9})`;ctx.drawImage(im,-w/2,-h*.985,w,h);ctx.filter='none';ctx.restore();}}   /* at rest: the painting, flipped to face left */
  if(me&&B.phase==='foeLeap'&&B.t>=0&&f.tgt){const u=Math.min(1,B.t/B.leapD),sx=x-Hb*.42,sy=y-Hb*.66,tx=f.tgt.x+f.tgt.ox+18*S,ty=f.tgt.y-70*S,ax=sx+(tx-sx)*u,ay=sy+(ty-sy)*u-Math.sin(Math.PI*u)*24*S,an=Math.atan2(ty-sy-Math.cos(Math.PI*u)*24*S*Math.PI*.5,tx-sx);   /* the arrow, in a shallow arc */
    ctx.save();ctx.translate(ax,ay);ctx.rotate(an);ctx.strokeStyle='#6b4a2a';ctx.lineWidth=2.4*S;ctx.beginPath();ctx.moveTo(-34*S,0);ctx.lineTo(6*S,0);ctx.stroke();
    ctx.fillStyle='#8a8f96';ctx.beginPath();ctx.moveTo(12*S,0);ctx.lineTo(3*S,-4*S);ctx.lineTo(3*S,4*S);ctx.closePath();ctx.fill();
    ctx.fillStyle='#c8463c';for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(-34*S,0);ctx.lineTo(-26*S,s*5*S);ctx.lineTo(-22*S,0);ctx.closePath();ctx.fill();}ctx.restore();}
  if(f.showHp>0&&!f.dead){const bw=56*S,bx=x-bw/2,by=y+14*S;ctx.save();ctx.globalAlpha=Math.min(1,f.showHp*3);ctx.fillStyle='rgba(20,20,30,.55)';rr(bx-2,by-2,bw+4,10,5);ctx.fill();ctx.fillStyle='#7ee08a';rr(bx,by,bw*f.hp/f.max,6,3);ctx.fill();ctx.restore();}}

/* ---- the Goblin Rock Thrower (`grock`, placeholder name and stats; not on a map yet; `drawBattleGoblinRock`; a little smaller than Lum,
   like the Patchwork Goblin). The designer's watercolours: the sheet `goblinrock` (`C1ATL.goblinrock`, 720x380 cells, used as drawn, since its
   rock already flies to the left: throw 6 = holding the rock (its stance at rest, with a little breathing), swinging it back, heaving it
   overhead, the throw, the follow-through, recovering); it throws from where it stands, the rock (cut from the painting) tumbling in an arc
   to its target. The painting `goblinrock_hd` (mid-throw) is saved for scenes; its rock is cut out as `goblinrock_stone`; the map sheet `goblinrock_map`
   (`C1ATL.goblinrock_map`, 240x250 cells: up 4, side 4 and run 6 facing right, down 6) is saved for when it roams a map.
   Masters `art/hq/goblinrock_*` ---- */
C1ATL.goblinrock={"cw":720,"ch":380,"rows":{"throw":[0,6]}};
C1ATL.goblinrock_map={"cw":240,"ch":250,"rows":{"up":[0,4],"side":[1,4],"run":[2,6],"down":[3,6]}};
FOE_TYPES.grock={name:'Gobo Rock Thrower',hp:14,atk:5,def:0,drop:null};
function drawBattleGoblinRock(f){const S=bS(),B=BATTLE,me=B.foes[B.foeI]===f,x=f.x+f.ox,y=f.y+f.oy,Hb=Math.min(112*S,W*.27)*(f.s||1),fl=f.hit>0?Math.min(1,f.hit*3):0;
  let al=1;if(f.dead){al=Math.max(0,1-f.dead/.8);if(al<=0)return;}
  const hs=Hb*380/300,sh=f.hit>0?Math.sin(f.hit*50)*4:0;bshadow(x,y,Hb*.26,Hb*.06,.28*al);
  let fi=0,u=0;const lp=!f.dead&&me&&B.phase==='foeLeap';if(lp)u=B.t<0?0:Math.min(1,B.t/B.leapD);
  if(!f.dead&&me&&B.phase==='foeWind')fi=1+Math.min(1,Math.floor(B.t*3));   /* swings the rock back, heaves it overhead */
  else if(lp)fi=u<.12?3:4;   /* the throw, then the follow-through */
  else if(!f.dead&&me&&B.phase==='foeBack')fi=B.t<.3?5:0;
  ctx.save();if(fi===0){ctx.translate(x,y);ctx.scale(1,1+Math.sin(T*1.9+(f.ph||0))*.012);ctx.translate(-x,-y);}   /* at rest: holding the rock, breathing */
  c1Frame(ctx,'goblinrock','throw',fi,x+sh+72*hs/380,y,hs,true,al,fl);   /* (the sheet faces right, so it is flipped to face the heroes; its feet sit off the cell's centre) */ctx.restore();
  if(lp&&u>=.12&&f.tgt&&ready(IMG.goblinrock_stone)){const im=IMG.goblinrock_stone,v=(u-.12)/.88,k=hs/380,sx=x-150*k,sy=y-250*k,tx=f.tgt.x+f.tgt.ox+10*S,ty=f.tgt.y-60*S,rx=sx+(tx-sx)*v,ry=sy+(ty-sy)*v-Math.sin(Math.PI*v)*60*S,w=64*S,h=w*im.naturalHeight/im.naturalWidth;   /* the rock (cut from the painting, with its trail of dust) arcing to its target */
    ctx.save();ctx.translate(rx,ry);ctx.rotate(Math.sin(v*9)*.18);ctx.drawImage(im,-w*.35,-h*.4,w,h);ctx.restore();}
  if(f.showHp>0&&!f.dead){const bw=56*S,bx=x-bw/2,by=y+14*S;ctx.save();ctx.globalAlpha=Math.min(1,f.showHp*3);ctx.fillStyle='rgba(20,20,30,.55)';rr(bx-2,by-2,bw+4,10,5);ctx.fill();ctx.fillStyle='#7ee08a';rr(bx,by,bw*f.hp/f.max,6,3);ctx.fill();ctx.restore();}}
/* ---- the Kappa (Chapter 3; found behind the falls on Evermist Ridge, 26o): a river creature a little tougher than the Rock Dragon (placeholder stats).
   Each turn a water attack: a Torrent (one heavy hit, ATK+4) or a Twin Splash (two lighter hits, ATK-2 each); when hurt it now and then drinks
   from the dish on its head and heals (KAPPA_HEAL, phase foeRegrow), and a hero who strikes it is sometimes splashed back (KAPPA_COUNTER, never
   below 1 HP). Drawn from the designer's art: the painting kappa_hd at rest (faces left), the sheet kappa (side and run rows, flipped to face left)
   for winding up and casting, a ball of water flying to its target. Beaten, it gives the Kappa Shell ---- */
FOE_TYPES.kappa={name:'Kappa',hp:96,atk:8,def:3,drop:null};
const KAPPA_HEAL=14,KAPPA_REFILL=6,KAPPA_COUNTER=.25,KAPPA_BODY=.3;
/* its head or its body can be targeted (body by default; while its dish is full, blows to the body do little (KAPPA_BODY, and the first time Amroth says it's strong and they must find a weak point); B.part, set in the target phase: tap the head or body, or W/S, arrow up/down). A blow to the
   head spills the dish on it (f.spilled): the Kappa is weakened (ATK -3, DEF -2, it can't drink to heal) until it refills the dish (kappaTurn:
   a small heal, KAPPA_REFILL, and the weakness gone). The first head strike, Amroth says where its strength lives (drawBattleSay) */
function kappaZones(f){const S=bS(),x=f.x+f.ox,y=f.y+f.oy,h=Math.min(200*S,H*.3)*(f.s||1)*1.08,hy=y-h*.8;   /* from the painting's drawn size: the head and its dish are the top fifth */
  return {c:{x,l:x-h*.3,r:x+h*.3,top:y-h,bot:y},hy,head:{x:x-h*.05,y:y-h*.9},body:{x:x-h*.05,y:y-h*.5}};}
function kappaAimArrow(x,y){const b=Math.abs(Math.sin(T*4))*6;ctx.save();ctx.translate(x-b,y);ctx.fillStyle='#e8aa3c';ctx.strokeStyle='#6b4318';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-13,-10);ctx.lineTo(-13,-4);ctx.lineTo(-26,-4);ctx.lineTo(-26,4);ctx.lineTo(-13,4);ctx.lineTo(-13,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
function kappaPartTap(x,y){const B=BATTLE;for(let i=0;i<B.foes.length;i++){const f=B.foes[i];if(f.type!=='kappa'||f.dead)continue;const {c,hy}=kappaZones(f),pad=20*bS();if(x<c.l-pad||x>c.r+pad||y<c.top-pad||y>c.bot+pad)continue;const pt=y<hy?'head':'body';if(B.aimed&&B.target===i&&B.part===pt){startBonk();return true;}B.target=i;B.part=pt;B.aimed=1;try{sfxPage(.4);}catch(e){}return true;}return false;}   /* the first tap moves the arrow to that part, a second tap on it confirms the attack */
function kappaHeadHit(f,dmg){const B=BATTLE;if(/^foe/.test(B.phase)||f.dead)return dmg;
  if(B.part!=='head'){if(f.spilled)return dmg;dmg=Math.max(1,Math.round(dmg*KAPPA_BODY));   /* its body shrugs off blows while its dish is full */
    if(!B.kappaBody&&B.heroes.some(h=>h.id==='amroth'&&!h.ko)){B.kappaBody=1;B.say={who:'Amroth',text:"He's strong! We must find a weak point!",t:0};}return dmg;}dmg=Math.max(1,Math.round(dmg*.75));   /* the dish is a small mark: a little less damage, but the water spills */
  if(!f.spilled){f.spilled=1;f.atk-=3;f.def=Math.max(0,f.def-2);pop(f.x+f.ox,foeCenter(f).top-60*bS(),'Weakened!','nice');B.fx.push({k:'flash',x:f.x+f.ox,y:foeCenter(f).top+20*bS(),r:120*bS(),col:'120,190,255',t:0,max:.5,soft:1});
    if(!B.kappaTold&&B.heroes.some(h=>h.id==='amroth'&&!h.ko)){B.kappaTold=1;B.say={who:'Amroth',text:"That dish on its head is where its strength lives. The moment it spills, the Kappa is weakened.",t:0};}}
  return dmg;}
function kappaRefill(f){if(f.spilled){f.spilled=0;f.atk+=3;f.def+=2;}}
/* a speech bubble over a hero in battle (B.say: who, text), for a line or two said mid-fight */
function drawBattleSay(){const B=BATTLE,s=B.say;if(!s)return;s.t+=1/60;if(s.t>5.5){B.say=null;return;}const h=B.heroes.find(h=>h.id===s.who.toLowerCase());if(!h)return;const S=bS(),a=Math.min(1,s.t*4,(5.5-s.t)*2);
  ctx.save();ctx.globalAlpha=a;ctx.font=`600 ${Math.round(Math.max(12,13*Math.min(1.2,S*1.1)))}px Georgia,serif`;const mw=Math.min(W*.62,300),L=wrapText(ctx,s.text,mw-24),lh=18,bw=Math.min(mw,Math.max(...L.map(l=>ctx.measureText(l).width))+24),bh=L.length*lh+30;
  let bx=clamp(h.x+h.ox-bw*.3,8,W-bw-8),by=Math.max(70,h.y-200*S-bh);ctx.fillStyle='rgba(252,247,236,.96)';rr(bx,by,bw,bh,10);ctx.fill();ctx.strokeStyle='rgba(80,60,40,.5)';ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle='#4d5d8f';ctx.font=`700 ${11}px Georgia,serif`;ctx.textAlign='left';ctx.fillText(s.who.toUpperCase(),bx+12,by+16);ctx.fillStyle='#2a2320';ctx.font=`600 ${Math.round(Math.max(12,13*Math.min(1.2,S*1.1)))}px Georgia,serif`;L.forEach((l,i)=>ctx.fillText(l,bx+12,by+32+i*lh));ctx.restore();}
function kappaTurn(f){const B=BATTLE;f.turn=(f.turn||0)+1;
  if(f.spilled&&Math.random()<.5){f.refill=1;B.phase='foeRegrow';B.t=0;B.regrew=0;pop(f.x,foeCenter(f).top-40*bS(),'Refills the dish on its head!','info');return true;}   /* the water back in its dish: a small heal, and no longer weakened */
  if(!f.spilled&&f.hp<f.max*.6&&f.turn-(f.healT??-9)>=3&&Math.random()<.55){f.healT=f.turn;B.phase='foeRegrow';B.t=0;B.regrew=0;pop(f.x,foeCenter(f).top-40*bS(),'Drinks from the dish on its head…','info');return true;}
  f.mode=Math.random()<.5?'torrent':'splash';pop(f.x,foeCenter(f).top-40*bS(),f.mode==='torrent'?'Torrent!':'Twin Splash!','info');return false;}
function kappaCounter(f,h){const B=BATTLE;if(!B.on||f.dead||f.hp<=0||h.ko)return;const S=bS(),H_=HEROES[h.id],d=Math.max(1,f.atk-1-heroStats(h.id).def);H_.hp=Math.max(1,H_.hp-d);h.hurt=.5;
  pop(f.x+f.ox,foeCenter(f).top-40*S,'Counter!','info');pop(h.x,h.y-120*S,String(d),'hurt');B.fx.push({k:'flash',x:h.x+h.ox,y:h.y-80*S,r:140*S,col:'120,190,255',t:0,max:.45,soft:1});try{sfxSlimeHit(.8);}catch(e){}shake=6;}
function KSH(){return BATTLE.kappaRed?'kappa_red':BATTLE.kappaGreen?'kappa_green':BATTLE.kappaBlue?'kappa_blue':'kappa';}
function drawBattleKappa(f){const S=bS(),B=BATTLE,me=B.foes[B.foeI]===f,x=f.x+f.ox,y=f.y+f.oy,ph=B.phase,Hb=Math.min(200*S,H*.3)*(f.s||1),fl=f.hit>0?Math.min(1,f.hit*3):0;
  let al=1;if(f.dead){al=Math.max(0,1-f.dead/.9);if(al<=0)return;}bshadow(x,y,Hb*.26,Hb*.06,.3*al);const CH_=Hb*1.31,ky=y+CH_*8/262;   /* the sheet drawn so the Kappa stands exactly as tall as its painting (its figure is about 210 of the sheet's 262-high cells, the painting's 874 of 900), feet on the same line */
  /* every pose is the painting itself, leaned, crouched or bobbing about its feet, so its head and body keep the painting's proportions
     (the sheet's frames were drawn with a bigger head; the designer asked for it to look the same whether it moves or not) */
  let rot=0,sy_=1,dx=0,dy=0;
  if(!f.dead&&me&&ph==='foeWind'){const u=clamp(B.t/.5,0,1);rot=.09*u;sy_=1-.05*u;dx=6*S*u;}   /* rears back, gathering water */
  else if(!f.dead&&me&&ph==='foeLeap'){const u=clamp(B.t/(B.leapD||.42),0,1);rot=-.13*Math.sin(Math.PI*Math.min(1,u*1.6));dx=-14*S*Math.sin(Math.PI*u);sy_=1+.03*Math.sin(Math.PI*u);
    const tg=f.tgt;if(tg){const sx=x-Hb*.25,sy=y-Hb*.75,ex=tg.x+tg.ox,ey=tg.y-80*S,px=sx+(ex-sx)*u,py=sy+(ey-sy)*u-Math.sin(Math.PI*u)*60*S,r=(f.mode==='torrent'?24:15)*S;
      ctx.save();const g=ctx.createRadialGradient(px,py,1,px,py,r);g.addColorStop(0,'rgba(230,248,255,.95)');g.addColorStop(.6,'rgba(120,190,255,.8)');g.addColorStop(1,'rgba(80,140,220,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,r,0,TAU);ctx.fill();ctx.restore();}}   /* a ball of water flies at its target */
  else if(!f.dead&&me&&ph==='foeRegrow'){rot=.07+Math.sin(T*5)*.02;sy_=1+Math.sin(T*6)*.015;}   /* tips its head back and drinks from its dish */
  else if(!f.dead&&me&&ph==='foeBack'){dy=-Math.abs(Math.sin(T*9))*6*S;rot=Math.sin(T*9)*.03;}   /* hops back to its place */
  {const im=BATTLE.kappaRed?IMG.kappa_red_hd:BATTLE.kappaGreen?IMG.kappa_green_hd:BATTLE.kappaBlue?IMG.kappa_blue_hd:IMG.kappa_hd;if(ready(im)){const h=Hb*1.08,w=h*im.naturalWidth/im.naturalHeight,br=1+Math.sin(T*1.7+(f.ph||0))*.012;ctx.save();ctx.globalAlpha=al;ctx.translate(x+dx,y+dy);ctx.rotate(rot);ctx.scale(1,br*sy_);if(fl)ctx.filter=`brightness(${1+fl*.9})`;ctx.drawImage(im,-w*.5,-h,w,h);ctx.filter='none';ctx.restore();}}   /* at rest: the painting, facing left, breathing */
  if(f.showHp>0&&!f.dead){const bw=90*S,bx=x-bw/2,by=y+14*S;ctx.save();ctx.globalAlpha=Math.min(1,f.showHp*3);ctx.fillStyle='rgba(20,20,30,.55)';rr(bx-2,by-2,bw+4,10,5);ctx.fill();ctx.fillStyle='#7ee08a';rr(bx,by,bw*f.hp/f.max,6,3);ctx.fill();ctx.restore();}
  if(f.spilled&&!f.dead){ctx.save();ctx.font=`700 ${Math.round(12*Math.min(1.2,S*1.1))}px Georgia,serif`;ctx.textAlign='center';ctx.fillStyle='#9fd0ff';ctx.strokeStyle='rgba(10,20,40,.7)';ctx.lineWidth=3;const ty=y+34*S;ctx.strokeText('Weakened',x,ty);ctx.fillText('Weakened',x,ty);ctx.restore();}   /* its dish has spilled */
  if(B.phase==='target'&&B.foes[B.target]===f&&!f.dead){const z=kappaZones(f),P=B.part==='head'?z.head:z.body;kappaAimArrow(P.x-30*S,P.y);}}   /* aim at its head or its body */
