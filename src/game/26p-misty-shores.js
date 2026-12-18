/* ---------- Chapter 3: Misty Shores, between the Coastal Breezeway, Evermist Ridge and Undara Harbor ----------
   First layout pass from the designer's sketch (art/hq/sketch_misty_shores.jpg). Lum comes in on a strip of sand at the bottom (the
   door back down the Breezeway's north side path), crosses a log bridge north over a river that runs from the left down into the sea,
   and a sand path climbs to the door to Undara Harbor at the top. Left of the path is open grass between two bands of trees (the door
   to Evermist Ridge on its far left); right of the path, a sand beach down to the sea. A townsman stands on the bridge.
   Built as another region of the Stranglethorn world, east of Evermist Ridge. Placeholder lines. */
const MSX=ERX+3700,MSY=500,MSW=3000,MSH=2750,MST={t:99};
const inMS=()=>lum.x>MSX-300;
const MSH_=(a,b)=>hash(a,b,8821);
const msInterp=(L,v,i0=0,i1=1)=>{if(v<=L[0][i0])return L[0][i1];for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];if(v<=b[i0])return a[i1]+(b[i1]-a[i1])*(v-a[i0])/(b[i0]-a[i0]);}return L[L.length-1][i1];};
/* the coast: x of the waterline at each y (the sea lies to the right) */
const MS_SHORE=[[2600,-300],[2530,250],[2460,750],[2410,1300],[2370,1850],[2335,2300],[2320,2600],[2330,3100]];
const msShoreX=ly=>msInterp(MS_SHORE,ly,1,0);
/* the river: from off the left edge down to the bridge and on into the sea */
const MS_RIVL=[[-200,1420],[300,1550],[800,1740],[1300,1930],[1790,2110],[2150,2165],[2700,2210]],MS_RW=95;
const MS_RIV=splinePts(MS_RIVL.map(([x,y])=>[x+MSX,y+MSY]),18);
const msRivY=lx=>msInterp(MS_RIVL,lx);
const MS_BR={x:1400,w:290,deck:78};   /* drawn large enough that its ends cover the river's banks */   /* the log bridge over the river, in the woods west of the beach */
/* dirt trails from it: north over the grass and into the trees at the top, to the town, and south through the woods to the way in */
const MS_TRAILN=[[1400,1880],[1445,1700],[1560,1420],[1690,1100],[1790,780],[1840,480],[1835,200],[1822,-40],[1815,-220]];
const MS_TRAILS=[[1400,2040],[1392,2250],[1412,2450],[1398,2650],[1400,2900]];
const MS_TN=splinePts(MS_TRAILN,14),MS_TS=splinePts(MS_TRAILS,14);let MSPATHS=null;
function msTrailD(lx,ly){let b=1e9;for(const L of [MS_TN,MS_TS])for(let i=0;i<L.length-1;i++)b=Math.min(b,segDist(lx,ly,L[i],L[i+1]));return b;}
function msOnTrail(lx,ly){for(const L of [MS_TN,MS_TS])for(let i=0;i<L.length-1;i++)if(segDist(lx,ly,L[i],L[i+1])<62)return true;return false;}
/* the sand path from the bridge up to the door to Undara Harbor */
const MS_PATHL=[[1790,1980],[1815,1800],[1880,1450],[1990,950],[2080,450],[2120,60],[2125,-200]],MS_PW=82;
const msPathX=ly=>msInterp(MS_PATHL.slice().reverse(),ly,1,0);
/* the edge of the trees: across the top-left, and south of the river (Lum's strip of sand runs east of it) */
const MS_TOPL=[[-200,560],[350,590],[750,660],[1150,690],[1450,600],[1650,380],[1790,120],[1860,-200]];
const msTopY=lx=>lx>1860?-1e9:msInterp(MS_TOPL,lx);
const msSouthX=ly=>1690+18*Math.sin(ly*.013)+10*Math.sin(ly*.041+1);
const MS_IN={x:1400,y:2690},MS_WEST={x:46,y:960},MS_TOP={x:1826,y:46};   /* the doors: back to the Breezeway, to Evermist Ridge, to Undara Harbor */
const MS_MAN={x:1432,y:msRivY(1432)-10,face:-1,talking:0};   /* the townsman on the bridge */
const msOnBridge=(lx,ly)=>Math.abs(lx-MS_BR.x)<MS_BR.deck&&Math.abs(ly-msRivY(MS_BR.x))<195;
const msInRiver=(lx,ly)=>Math.abs(ly-msRivY(lx))<MS_RW+10;
const MS_TRUNKS=[];
function msFree(x,y){const lx=x-MSX,ly=y-MSY;if(lx<20||lx>MSW-10||ly<24||ly>MSH-20)return false;
  if(lx>msShoreX(ly)+30)return false;   /* the sea */
  if(msInRiver(lx,ly))return msOnBridge(lx,ly);
  if(((lx-MS_MAN.x)/22)**2+((ly-MS_MAN.y)/12)**2<1)return false;
  if(msOnTrail(lx,ly))return true;   /* the trails to and from the bridge */
  if(ly<msTopY(lx)+40)return false;   /* the trees across the top-left */
  const ry=msRivY(lx);
  if(lx<1650&&ly<ry&&ly>ry-MS_RW-70)return false;   /* the tree line along the river's north bank */
  if(ly>ry&&lx<msSouthX(ly))return false;   /* the woods south of the river */
  for(const [tx,ty] of MS_TRUNKS)if(Math.abs(lx-tx)<40&&ly-ty<16&&ty-ly<24)return false;
  return true;}
/* shells and starfish lying on the sand (drawn flat, under everyone) */
const MS_DECALS=(()=>{const out=[];let k=0;
  for(let i=0;i<150;i++){const ly=60+MSH_(i,1)*(MSH-100);let x0,x1;if(ly<msRivY(2000)-MS_RW-30){x0=msPathX(ly)+MS_PW+20;x1=msShoreX(ly)+40;}else if(ly>msRivY(2000)+MS_RW+30){x0=msSouthX(ly)+60;x1=msShoreX(ly)+40;}else continue;if(x1-x0<40)continue;
    const near=MSH_(i,2)**.6,lx=x1-(x1-x0)*near*(1-MSH_(i,3)*.5),star=MSH_(i,4)<.4;   /* more of them near the water */
    if(msOnTrail(lx,ly))continue;   /* not on the trails */
    out.push({x:lx,y:ly,img:star?'beach_star'+(1+Math.floor(MSH_(i,5)*18)):'beach_shell'+(1+Math.floor(MSH_(i,5)*16)),w:star?34+MSH_(i,6)*14:22+MSH_(i,6)*10,r:(MSH_(i,7)-.5)*2.4});k++;}
  return out;})();
/* two spots on the beach where a Tidegold Shell lies in the sand (Chapter 3, once each; C3.msShell0/1) */
const MS_SHELLS=[[760,.55],[msRivY(2000)+MS_RW+260,.6]].map(([ly,f],i)=>{const x0=(ly<msRivY(2000)?msPathX(ly)+MS_PW:msSouthX(ly))+40,x1=msShoreX(ly)-30;let lx=x0+(x1-x0)*f;if(msOnTrail(lx,ly))lx=x1-40;return {i,x:lx,y:ly};});
function msShellPick(s){const k='msShell'+s.i;if(C3[k])return;C3[k]=1;MATS.tideshell=(MATS.tideshell||0)+1;if(!BAG.includes('tideshell'))BAG.push('tideshell');TOAST.t=0;TOAST.name=ITEMS.tideshell.name;TOAST.id='tideshell';MENU.newItems++;sfxItem&&sfxItem();if(typeof SAVEC!=='undefined')SAVEC.t=99;}
function drawMSShells(){for(const s of MS_SHELLS){if(C3['msShell'+s.i])continue;const x=MSX+s.x,y=MSY+s.y,im=IMG.beach_shell12;if(ready(im)){const w=30,h=w*im.naturalHeight/im.naturalWidth;ctx.drawImage(im,x-w/2,y-h/2,w,h);}
  const tw=.5+.5*Math.sin(T*3+s.i*2);ctx.save();ctx.globalAlpha=.35+.55*tw;ctx.fillStyle='#fff6d0';ctx.translate(x+8,y-8);ctx.beginPath();for(let k=0;k<8;k++){const r=k%2?2:7+3*tw,a=k*Math.PI/4;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.fill();ctx.restore();}}   /* a little twinkle so they can be found */
/* scenery */
function msProps(P){const X=x=>x+MSX,Y=y=>y+MSY,P0=P.length;
  const tree=(lx,ly,k,s=1)=>{const [img,w]=HTREES[Math.floor(MSH_(k,11)*HTREES.length)];P.push({t:'tree',img,x:X(lx),y:Y(ly),w:w*1.35*s*(.82+MSH_(k,12)*.32),flip:MSH_(k,13)<.5,base:.95});};
  /* the woods across the top-left: rows from off the top down to their front edge */
  {let k=0;for(let ly=-260;ly<760;ly+=95)for(let lx=-160+((ly/95|0)%2)*65;lx<1900;lx+=130){k++;const x=lx+(MSH_(k,1)-.5)*60,y=ly+(MSH_(k,2)-.5)*40;if(y>msTopY(x)+20||msTrailD(x,y)<120)continue;tree(x,y,k);}}
  /* trees along the river's north bank, ending a little short of the bridge */
  {let k=500;for(let lx=-140;lx<1600;lx+=130+MSH_(k,3)*60){k++;const x=lx+(MSH_(k,1)-.5)*30,y=msRivY(x)-MS_RW-30+(MSH_(k,2)-.5)*16;if(Math.abs(x-MS_BR.x)<170)continue;tree(x,y,k,.7);}}   /* a gap where the bridge comes ashore */
  /* the woods south of the river */
  {let k=1000;for(let ly=1600;ly<MSH+260;ly+=100)for(let lx=-160+((ly/100|0)%2)*60;lx<1800;lx+=125){k++;const x=lx+(MSH_(k,1)-.5)*55,y=ly+(MSH_(k,2)-.5)*40;if(y<msRivY(x)+MS_RW+70||x>msSouthX(y)-(y>msRivY(1700)+300?170:110)||Math.abs(x-MS_BR.x)<MS_PW+75)continue;tree(x,y,k);}}   /* clear of the trail through them */
  tree(1595,2345,1901,.95);tree(1565,2700,1902,1);   /* two more on the trail's right, south of the bridge (the designer's sketch) */
  /* a band of trees between the trail south of the bridge and the beach */
  {let k=1600;for(let ly=msRivY(1600)+MS_RW+110;ly<MSH+240;ly+=130){k++;const x=1615+(k%2?-18:22)+(MSH_(k,1)-.5)*16,y=ly+(MSH_(k,2)-.5)*30;tree(x,y,k,.58);}}
  /* a few trees, bushes and flowers out in the open grass */
  {const T_=[[520,900],[980,980],[1320,940],[760,1180],[300,1150],[1180,1250]];T_.forEach(([lx,ly],i)=>{if(msFree(X(lx),Y(ly))){MS_TRUNKS.push([lx,ly]);tree(lx,ly,2000+i,.9);}});}
  for(let i=0;i<14;i++){const lx=150+MSH_(i,21)*1500,ly=msTopY(lx)+70+MSH_(i,22)*560;if(!msFree(X(lx),Y(ly))||ly>msRivY(lx)-MS_RW-250)continue;const k=Math.floor(MSH_(i,23)*SHR.length);P.push({t:'shrub',k,x:X(lx),y:Y(ly),s:SHR[k].s*(.6+MSH_(i,24)*.25),flip:MSH_(i,25)<.5,ph:lx*.01});}
  const KINDS=['lavender','rose','delph','magic','mint'];
  for(let i=0;i<170;i++){const lx=120+MSH_(i,31)*1700,ly=msTopY(Math.min(lx,1850))+60+MSH_(i,32)*800,x=X(lx),y=Y(ly);if(!msFree(x,y)||msOnTrail(lx,ly)||lx>msPathX(ly)-MS_PW-40)continue;const n=1+Math.floor(MSH_(i,33)*3);
    for(let j=0;j<n;j++)P.push({t:'plant',w:70,kind:KINDS[Math.floor(MSH_(i,34)*KINDS.length)],i:Math.floor(MSH_(i+j,35)*4),x:x+j*22-20,y:y+(j%2)*10,s:.8+MSH_(i+j,36)*.4,flip:MSH_(i+j,37)<.5,ph:MSH_(i+j,38)*TAU});}
  for(let i=0;i<300;i++){const lx=60+MSH_(i,41)*1800,ly=msTopY(Math.min(lx,1850))+40+MSH_(i,42)*860;if(!msFree(X(lx),Y(ly))||msOnTrail(lx,ly)||lx>msPathX(ly)-MS_PW-10)continue;P.push({t:'ms',k:'tuft',x:X(lx),y:Y(ly),w:30,n:4+Math.floor(MSH_(i,43)*4),h:22+MSH_(i,44)*22,hue:MSH_(i,45),lean:(MSH_(i,46)-.5)*.3});}
  /* beach grass where the grass meets the sand path, and in dunes on the beach and along the woods' edge */
  for(let ly=40,i=0;ly<1950;ly+=70+MSH_(i,51)*50,i++){if(MSH_(i,52)<.25)continue;P.push({t:'ms',k:'img',img:'beach_grass'+(1+Math.floor(MSH_(i,53)*8)),x:X(msPathX(ly)-MS_PW-14+(MSH_(i,54)-.5)*24),y:Y(ly),w:62+MSH_(i,55)*30,flip:MSH_(i,56)<.5,ph:ly*.01});}
  for(let i=0;i<44;i++){const ly=80+MSH_(i,61)*1900,x0=msPathX(ly)+MS_PW+40,x1=msShoreX(ly)-190;if(x1<x0)continue;const lx=x0+MSH_(i,62)*(x1-x0);if(Math.abs(ly-msRivY(lx))<MS_RW+60)continue;P.push({t:'ms',k:'img',img:'beach_grass'+(1+Math.floor(MSH_(i,63)*8)),x:X(lx),y:Y(ly),w:58+MSH_(i,64)*34,flip:MSH_(i,65)<.5,ph:ly*.01});}
  for(let ly=2250,i=0;ly<MSH+40;ly+=60+MSH_(i,71)*30,i++)P.push({t:'ms',k:'img',img:'beach_grass'+(1+Math.floor(MSH_(i,72)*8)),x:X(msSouthX(ly)+12+MSH_(i,73)*20),y:Y(ly),w:60+MSH_(i,74)*30,flip:MSH_(i,75)<.5,ph:ly*.01});
  /* cattails along both banks of the river */
  for(let lx=-80,i=0;lx<2250;lx+=60+MSH_(i,81)*70,i++){if(Math.abs(lx-MS_BR.x)<150)continue;for(const sd of [-1,1]){if(MSH_(i*2+sd,82)<.45)continue;if(sd<0&&lx<1640&&MSH_(i,89)<.5)continue;
      P.push({t:'ms',k:'img',img:'beach_cattail'+(1+Math.floor(MSH_(i*2+sd,83)*8)),x:X(lx+(MSH_(i,84)-.5)*30),y:Y(msRivY(lx)+sd*(MS_RW+6+MSH_(i*2+sd,85)*14)),w:50+MSH_(i*2+sd,86)*26,flip:MSH_(i*2+sd,87)<.5,ph:lx*.01});}}
  /* bushes and cattails either side of the bridge's ends, so the bank doesn't run straight into it */
  for(const [dx,dy,img,w] of [[-150,-120,'beach_cattail8',74],[150,-118,'beach_cattail2',66],[-150,128,'beach_cattail1',70],[150,124,'beach_grass6',70]])P.push({t:'ms',k:'img',img,x:X(MS_BR.x+dx),y:Y(msRivY(MS_BR.x+dx)+dy*.8),w,flip:dx>0,ph:dx});
  P.push({t:'ms',k:'man',x:X(MS_MAN.x),y:Y(MS_MAN.y),w:80,solid:1});
  P.push({t:'ms',k:'mkp',get x(){return MSX+MKP.x;},get y(){return MSY+MKP.y;},w:80});   /* the red Kappa (msKappaUpdate) */
  /* nothing stands in the water */
  for(let i=P.length-1;i>=P0;i--){const o=P[i];if(o.k==='man')continue;const lx=o.x-MSX,ly=o.y-MSY;if(lx>msShoreX(ly)-20||(o.t!=='ms'&&msInRiver(lx,ly)))P.splice(i,1);}
  msMouthProps(P,X,Y);}
/* where the river meets the sea: the two sand corners are rounded off (water fills the corner outside a quarter circle), and small beach
   grass and little grey rocks line both banks across the beach and sit on the rounded corners, hiding the seams (the designer's ask) */
const MS_MOUTH_R=78;
function msMouth(){const sx=msShoreX(msRivY(2340)),ry=msRivY(sx);return {sx,n:ry-MS_RW,s:ry+MS_RW};}
function msMouthFillets(){const M=msMouth(),R=MS_MOUTH_R,X0=MSX+M.sx+30;ctx.save();ctx.beginPath();
  for(const [by,d] of [[M.n,-1],[M.s,1]]){const cx=MSX+M.sx+30-R,cy=MSY+by+d*R;ctx.moveTo(X0-R-2,MSY+by);ctx.lineTo(X0+2,MSY+by);ctx.lineTo(X0+2,MSY+by+d*(R+2));ctx.lineTo(X0,cy);
    ctx.arc(cx,cy,R,0,d<0?Math.PI/2:-Math.PI/2,d>0);ctx.closePath();}
  ctx.fillStyle=waterPattern(ctx,'water_rocks',.55)||'#4d7b86';ctx.fill();ctx.restore();
  ctx.save();ctx.strokeStyle='rgba(176,160,124,.55)';ctx.lineWidth=7;ctx.beginPath();for(const [by,d] of [[M.n,-1],[M.s,1]]){const cx=MSX+M.sx+30-R,cy=MSY+by+d*R;ctx.moveTo(cx,MSY+by);ctx.arc(cx,cy,R,d<0?Math.PI/2:-Math.PI/2,0,d<0);}ctx.stroke();ctx.restore();}   /* a soft wet-sand rim round each curve */
/* past the rounded corners, between them and the sea, only water: the sea fills the gap where the beach's edge showed as sand (the designer's ask),
   its top and bottom edges sloping out to the shoreline, with a soft line of foam along them */
function msMouthSea(){const M=msMouth(),R=MS_MOUTH_R,X0=MSX+M.sx+28,top=M.n-R-6,bot=M.s+R+6,xs=y=>MSX+msShoreX(y)+70;
  const pts=[[X0,MSY+top],[xs(top-70),MSY+top-70],[xs(bot+70),MSY+bot+70],[X0,MSY+bot]];
  ctx.save();ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=waterPattern(ctx,'water_tile',.6)||'#4d8aa0';ctx.fill();
  ctx.lineCap='round';ctx.strokeStyle='rgba(250,252,255,.45)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(...pts[0]);ctx.lineTo(...pts[1]);ctx.moveTo(...pts[3]);ctx.lineTo(...pts[2]);ctx.stroke();ctx.restore();}
function msMouthProps(P,X,Y){const M=msMouth(),R=MS_MOUTH_R;let i=0;
  for(let lx=1880;lx<M.sx-R+10;lx+=34+MSH_(i,301)*30,i++)for(const sd of [-1,1]){const by=msRivY(lx)+sd*(MS_RW+4+MSH_(i*2+sd,302)*10),r=MSH_(i*2+sd,303);if(r<.3)continue;
    P.push(r<.62?{t:'ms',k:'img',img:'beach_grass'+(1+Math.floor(MSH_(i*2+sd,304)*8)),x:X(lx),y:Y(by),w:30+MSH_(i*2+sd,305)*16,flip:MSH_(i,306)<.5,ph:lx*.01}
                :{t:'ms',k:'rock',img:['crockegg','crockpile','crockheap'][Math.floor(MSH_(i*2+sd,307)*3)],x:X(lx),y:Y(by+sd*4),w:22+MSH_(i*2+sd,308)*20,flip:MSH_(i,309)<.5});}
  for(const [by,d] of [[M.n,-1],[M.s,1]])for(let k=0;k<7;k++){const a=(k+.5)/7*Math.PI/2,cx=M.sx+30-R,cy=by+d*R,x=cx+Math.cos(a)*(R+6),y=cy-d*Math.sin(a)*(R+6);   /* along each rounded corner */
    P.push(k%2?{t:'ms',k:'rock',img:k%3?'crockegg':'crockpile',x:X(x),y:Y(y),w:20+MSH_(k+d*9,311)*18,flip:k%4<2}:{t:'ms',k:'img',img:'beach_grass'+(1+Math.floor(MSH_(k+d*9,312)*8)),x:X(x-4),y:Y(y),w:28+MSH_(k+d*9,313)*14,flip:k%4<2,ph:k});}}
function drawMSProp(o,alpha){
  if(o.k==='rock'){const im=mtImg(o.img)||IMG[o.img];if(!ready(im))return;const w=o.w,h=w*(im.naturalHeight||im.height)/(im.naturalWidth||im.width);ctx.save();ctx.globalAlpha*=alpha??1;ctx.translate(o.x,o.y);if(o.flip)ctx.scale(-1,1);ctx.drawImage(im,-w/2,-h*.9,w,h);ctx.restore();return;}
  if(o.k==='tuft'){drawTuft(o);return;}
  if(o.k==='img'){const im=IMG[o.img];if(!ready(im))return;const w=o.w,h=w*im.naturalHeight/im.naturalWidth,sw=Math.sin(T*1.3+o.ph)*.05;ctx.save();ctx.translate(o.x,o.y);ctx.transform(1,0,sw,1,0,0);if(o.flip)ctx.scale(-1,1);ctx.globalAlpha*=alpha??1;ctx.drawImage(im,-w/2,-h*.96,w,h);ctx.restore();return;}
  if(o.k==='mkp'){drawMKP(o);return;}
  if(o.k==='man'){const M=MS_MAN,talking=DLG.active&&M.talking,an=talking&&Math.abs(lum.x-o.x)>30?'side':'down';
    ctx.save();ctx.fillStyle='rgba(10,10,20,.25)';ctx.beginPath();ctx.ellipse(o.x,o.y,22,7,0,0,TAU);ctx.fill();ctx.restore();
    ctx.save();ctx.translate(o.x,0);ctx.scale(.86,1);ctx.translate(-o.x,0);c1Frame(ctx,folkSheet('breeze_boy','gold'),an,0,o.x,o.y,BVFOLK_H,an==='side'&&lum.x>o.x,1,0);ctx.restore();if(!DLG.active)M.talking=0;}}
/* the sand, with a soft edge where it meets the grass: its shape is baked once at half size into a feathered mask, and each frame
   the designer's sand tile is laid over the screen and cut to it */
const MSS={mask:null,tmp:null,strip:null};
function msSandPoly(){const L=[];for(let ly=1980;ly>=-300;ly-=30)L.push([msPathX(ly)-MS_PW,ly]);
  L.push([MSW+600,-300],[MSW+600,MSH+300]);for(let ly=MSH+300;ly>=msRivY(1700)+20;ly-=30)L.push([msSouthX(ly),ly]);L.push([1700,msRivY(1700)],[1708,msRivY(1790)]);return L;}
function msMask(){if(MSS.mask)return MSS.mask;const k=.5,W_=(MSW+600)*k,H_=(MSH+600)*k,a=document.createElement('canvas');a.width=W_;a.height=H_;const q=a.getContext('2d');
  q.setTransform(k,0,0,k,300*k,300*k);q.fillStyle='#fff';q.beginPath();msSandPoly().forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();q.fill();
    let src=a;for(const r of [3,6]){const b=document.createElement('canvas');b.width=W_;b.height=H_;const p=b.getContext('2d');const n=12;for(let i=0;i<n;i++){p.globalAlpha=1/(i+1);p.drawImage(src,Math.cos(i/n*TAU)*r,Math.sin(i/n*TAU)*r);}src=b;}   /* a blur that works everywhere (no canvas filters on phones) */
  return MSS.mask=src;}
function drawMSSand(){const m=msMask(),cv=ctx.canvas;if(!MSS.tmp)MSS.tmp=document.createElement('canvas');const t=MSS.tmp;if(t.width!==cv.width||t.height!==cv.height){t.width=cv.width;t.height=cv.height;}
  const q=t.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,t.width,t.height);q.setTransform(ctx.getTransform());q.globalCompositeOperation='source-over';
  const vw=W/zoom,vh=H/zoom;q.fillStyle=waterPattern(q,'sand_tile',.7)||'#e0cfa4';q.fillRect(cam.x-vw/2-20,cam.y-vh/2-20,vw+40,vh+40);
  q.globalCompositeOperation='destination-in';q.drawImage(m,MSX-300,MSY-300,MSW+600,MSH+600);q.globalCompositeOperation='source-over';
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(t,0,0);ctx.restore();}
/* the shoreline strip, its water side faded so it runs into the open sea */
function msStrip(){if(MSS.strip)return MSS.strip;const im=IMG.shore_strip;if(!ready(im))return null;const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const q=c.getContext('2d');q.drawImage(im,0,0);
  q.globalCompositeOperation='destination-out';const t=q.createLinearGradient(0,0,0,250);t.addColorStop(0,'rgba(0,0,0,1)');t.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=t;q.fillRect(0,0,c.width,250);   /* its sand fades into the beach */
  const g=q.createLinearGradient(0,c.height-130,0,c.height);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');q.fillStyle=g;q.fillRect(0,c.height-130,c.width,130);return MSS.strip=c;}
const MS_SH=splinePts(MS_SHORE.map(([x,y])=>[x+MSX,y+MSY]),20).reverse();   /* from the bottom up, so the strip's sand side faces the land */
function drawMSShore(y0,y1){const s=msStrip();if(!s)return;const k=.55,WL=310;let u=0;
  for(let i=0;i<MS_SH.length-1;i++){const [ax,ay]=MS_SH[i],[bx,by]=MS_SH[i+1],L=Math.hypot(bx-ax,by-ay);if(Math.max(ay,by)<y0-300||Math.min(ay,by)>y1+300){u+=L;continue;}
    ctx.save();ctx.translate(ax,ay);ctx.rotate(Math.atan2(by-ay,bx-ax));let done=0;while(done<L){const sx=((u+done)/k)%s.width,len=Math.min(L-done,(s.width-sx)*k);ctx.drawImage(s,sx,0,len/k+1,s.height,done,-WL*k,len+1.2,s.height*k);done+=len;}ctx.restore();u+=L;}}
function drawMSGround(x0,y0,x1,y1){if(x1<MSX-300)return;const gx=Math.max(x0,MSX-300);
  drawGround(gx,y0,x1,y1);   /* grass everywhere */
  drawMSSand();
  if(!MSPATHS)MSPATHS=[buildPath(MS_TRAILN.map(([x,y])=>[x+MSX,y+MSY]),150,3.1),buildPath(MS_TRAILS.map(([x,y])=>[x+MSX,y+MSY]),150,5.3)];for(const P_ of MSPATHS)drawPath(P_,x0,x1);   /* the dirt trails to and from the bridge, feathered into the grass and the trees */
  /* the river (the designer's stony-stream water), its banks, and the bridge */
  if(y1>MSY+700&&x0<MSX+2700){ctx.save();erRibbon(MS_RIV,MS_RW+18);ctx.fillStyle='rgba(84,74,58,.4)';ctx.fill();erRibbon(MS_RIV,MS_RW+7);ctx.fillStyle='rgba(150,132,100,.55)';ctx.fill();
    erRibbon(MS_RIV,MS_RW);ctx.fillStyle=waterPattern(ctx,'water_rocks',.55)||'#4d7b86';ctx.fill();ctx.strokeStyle='rgba(40,32,22,.45)';ctx.lineWidth=2;ctx.stroke();
    ctx.save();erRibbon(MS_RIV,MS_RW);ctx.clip();const N=MS_RIV.length-1;for(let i=0;i<90;i++){const f=(MSH_(i,201)*N+T*(1.2+MSH_(i,202)*.6))%N,j=Math.floor(f),u=f-j,[ax,ay]=MS_RIV[j],[bx,by]=MS_RIV[j+1],d=Math.hypot(bx-ax,by-ay)||1,o=(MSH_(i,203)-.5)*1.7*MS_RW,x=ax+(bx-ax)*u-(by-ay)/d*o,y=ay+(by-ay)*u+(bx-ax)/d*o;
      if(i%3){ctx.globalAlpha=.55;ctx.fillStyle='#f4fafc';ctx.beginPath();ctx.ellipse(x,y,2.2,1.3,0,0,TAU);ctx.fill();}else{ctx.globalAlpha=.4*Math.sin(u*Math.PI);ctx.strokeStyle='#fafcff';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x-16,y-3);ctx.lineTo(x+16,y+3);ctx.stroke();}}ctx.restore();   /* foam flecks and glints carried downstream */
    const im=IMG.ms_bridge;if(ready(im)){const w=MS_BR.w,h=w*im.naturalHeight/im.naturalWidth,bx=MSX+MS_BR.x,by=MSY+msRivY(MS_BR.x);
      ctx.fillStyle='rgba(20,34,40,.3)';ctx.beginPath();ctx.ellipse(bx+18,by+8,w*.5,MS_RW*1.05,0,0,TAU);ctx.fill();   /* its shadow on the water */
      ctx.drawImage(im,bx-w/2,by-h/2,w,h);}
    ctx.restore();}
  /* the sea, the shoreline strip, and waves washing up the sand */
  if(x1>MSX+2200){ctx.save();ctx.beginPath();MS_SHORE.forEach(([x,y],i)=>i?ctx.lineTo(MSX+x+60,MSY+y):ctx.moveTo(MSX+x+60,MSY+y));ctx.lineTo(MSX+MSW+900,MSY+MSH+400);ctx.lineTo(MSX+MSW+900,MSY-400);ctx.closePath();
    ctx.fillStyle=waterPattern(ctx,'water_tile',.6)||'#4d8aa0';ctx.fill();ctx.restore();
    drawMSShore(y0,y1);
    {ctx.save();ctx.beginPath();for(let ly=1900;ly<2500;ly+=20)ctx.lineTo(MSX+msShoreX(ly)+30,MSY+ly);ctx.lineTo(MSX+1950,MSY+2500);ctx.lineTo(MSX+1950,MSY+1900);ctx.closePath();ctx.clip();   /* the river runs on over the beach into the sea */
     erRibbon(MS_RIV,MS_RW+7);ctx.fillStyle='rgba(176,160,124,.5)';ctx.fill();erRibbon(MS_RIV,MS_RW);ctx.fillStyle=waterPattern(ctx,'water_rocks',.55)||'#4d7b86';ctx.fill();ctx.restore();
     msMouthFillets();msMouthSea();
     const mx=MSX+msShoreX(msRivY(2350)),my=MSY+msRivY(2350);ctx.save();ctx.fillStyle='#f6fbfc';for(let i=0;i<14;i++){const q=(T*.5+MSH_(i,221))%1;ctx.globalAlpha=(1-q)*.6;ctx.beginPath();ctx.ellipse(mx-10+q*70,my+(MSH_(i,222)-.5)*MS_RW*1.8,6+q*10,3+q*4,0,0,TAU);ctx.fill();}ctx.restore();}   /* foam where it meets the waves */
    ctx.save();ctx.lineCap='round';for(let w=0;w<3;w++){const q=(T*.22+w/3)%1,off=70-q*95,a=Math.sin(q*Math.PI)*.55;ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=3-q*1.5;ctx.beginPath();
      for(let ly=Math.max(-300,y0-MSY-40);ly<Math.min(MSH+300,y1-MSY+40);ly+=24){const x=MSX+msShoreX(ly)+off+6*Math.sin(ly*.02+w*2),y=MSY+ly;ly===Math.max(-300,y0-MSY-40)?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();}ctx.restore();}   /* waves washing in and drawing back */
  /* shells and starfish on the sand */
  for(const d of MS_DECALS){const x=MSX+d.x,y=MSY+d.y;if(x<x0-60||x>x1+60||y<y0-60||y>y1+60)continue;const im=IMG[d.img];if(!ready(im))continue;const h=d.w*im.naturalHeight/im.naturalWidth;ctx.save();ctx.translate(x,y);ctx.rotate(d.r);ctx.globalAlpha=.95;ctx.drawImage(im,-d.w/2,-h/2,d.w,h);ctx.restore();}
  if(CH>=3)drawMSShells();}   /* the Tidegold Shells waiting in the sand */
/* drifting mist off the sea, and gulls wheeling over it */
const MSGULLS=[];let MSGCRY=4;
function drawMSFx(){if(!inMS()||SCENE!=='thorn')return;ctx.save();
  for(let i=0;i<18;i++){const sp=10+MSH_(i,130)*14,x=MSX+((MSH_(i,131)*MSW+T*sp)%(MSW+1400))-700,ly=-100+MSH_(i,132)*(MSH+200),y=MSY+ly+Math.sin(T*.2+i)*30,r=280+MSH_(i,133)*260,a=.13;
    ctx.save();ctx.translate(x,y);ctx.scale(1,.34);const gr=ctx.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,`rgba(238,242,246,${a})`);gr.addColorStop(.6,`rgba(238,242,246,${a*.4})`);gr.addColorStop(1,'rgba(238,242,246,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.restore();}
  if(!MSGULLS.length)for(let i=0;i<5;i++)MSGULLS.push({cx:2650+MSH_(i,141)*300,cy:200+MSH_(i,142)*1800,rx:120+MSH_(i,143)*180,ry:30+MSH_(i,144)*50,w:(.16+MSH_(i,145)*.16)*(i%2?1:-1),ph:MSH_(i,146)*TAU,s:.34+MSH_(i,147)*.16,spr:BIRD_SPR[i%BIRD_SPR.length],flap:0});
  const dt=1/60;for(const g of MSGULLS){g.ph+=g.w*dt;g.flap+=dt*(Math.sin(g.ph*3)>0?7:1.5);const x=MSX+g.cx+Math.cos(g.ph)*g.rx,y=MSY+g.cy+Math.sin(g.ph)*g.ry,dir=-Math.sin(g.ph)*Math.sign(g.w)>0?1:-1,[idx,native]=g.spr,im=seabirdImg(idx);if(!im)continue;
    const w=im.width*g.s,h=im.height*g.s,beat=Math.sin(g.flap);ctx.save();ctx.globalAlpha=.92;ctx.translate(x,y+beat);ctx.rotate(Math.sin(g.ph)*.18*dir);if(dir!==native)ctx.scale(-1,1);ctx.scale(1,.85+.15*beat);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();}
  if(msSeaNear()>.3){MSGCRY-=dt;if(MSGCRY<=0){MSGCRY=5+Math.random()*9;try{sfxGull();}catch(e){}}}
  ctx.restore();}
/* how close Lum is to the sea (0 far, 1 at the water): the sea breeze (erBreezeVol in 26o) swells nearer the shore */
function msSeaNear(){if(!inMS()||SCENE!=='thorn')return 0;const lx=lum.x-MSX,ly=lum.y-MSY;return Math.max(0,Math.min(1,1-(msShoreX(ly)-lx)/900));}
function drawMSTitle(){if(!inMS()||MST.t>=4.5||SCENE!=='thorn')return;MST.t+=1/60;const a=Math.min(1,MST.t*1.5,(4.5-MST.t)*1.2);ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=a;ctx.textAlign='center';
  ctx.fillStyle='rgba(20,16,12,.55)';ctx.fillRect(0,H*.3-40,W,80);ctx.fillStyle='#f6ecd8';ctx.font=`600 ${Math.round(Math.min(30,W/13))}px Georgia,serif`;ctx.fillText('Misty Shores',W/2,H*.3+10);ctx.restore();}
function msCam(vw,vh){cam.x=vw>=MSW?MSX+MSW/2:clamp(cam.x,MSX+vw/2,MSX+MSW-vw/2);cam.y=vh>=MSH?MSY+MSH/2:clamp(cam.y,MSY+vh/2,MSY+MSH-vh/2);}
/* in from the Breezeway's north side path (south door) or from Evermist Ridge (west door) */
function enterMS(from){SCENE='thorn';const s=from==='west',t=from==='top';MS.from=from;lum.x=MSX+(s?MS_WEST.x+80:t?MS_TOP.x:MS_IN.x);lum.y=MSY+(s?MS_WEST.y+6:t?MS_TOP.y+90:MS_IN.y-80);lum.face=1;lum.dir=s?'side':t?'down':'up';lum.state='idle';lum.vx=lum.vy=0;
  cam.x=lum.x;cam.y=lum.y-50;THORN.t=99;MST.t=0;if(typeof resetAmrFollow==='function')resetAmrFollow();}
const MS={from:'south'};
/* back down the Breezeway's north side path: Lum arrives at its top, by the door */
function enterBWNorth(){SCENE='thorn';lum.x=BWX+BNORTH.x;lum.y=BWY+BNORTH.y-BNORTH.len+70;lum.face=1;lum.dir='down';lum.state='idle';lum.vx=lum.vy=0;cam.x=lum.x;cam.y=lum.y;THORN.t=99;BWT.t=99;if(typeof resetAmrFollow==='function')resetAmrFollow();}
function msManTalk(){MS_MAN.talking=1;lum.face=lum.x<MSX+MS_MAN.x?1:-1;talk([['Townsman',"All the rain flooded the path, but this bridge is still standing!"]]);}
THINT.push({get x(){return MSX+MS_IN.x;},get y(){return MSY+MS_IN.y;},get reach(){return inMS()?90:-1;},door:true,onInteract:()=>goScene(enterBWNorth)},   /* back to the Coastal Breezeway */
  {get x(){return MSX+MS_WEST.x;},get y(){return MSY+MS_WEST.y;},get reach(){return inMS()?90:-1;},door:true,onInteract:()=>goScene(()=>enterER(false))},   /* to Evermist Ridge */
  {get x(){return MSX+MS_TOP.x;},get y(){return MSY+MS_TOP.y;},get reach(){return inMS()?230:-1;},door:true,onInteract:()=>goScene(enterUH)},   /* on to Undara Harbor (26q); its emote shows well down the trail (the designer asked for a bigger area) */
  ...MS_SHELLS.map(sh=>({x:MSX+sh.x,y:MSY+sh.y,get reach(){return inMS()&&CH>=3&&!C3['msShell'+sh.i]?70:-1;},grab:()=>true,onInteract:()=>msShellPick(sh)})),   /* Tidegold Shells in the sand: hand emote, toast only */
  {get x(){return MSX+MS_MAN.x;},get y(){return MSY+MS_MAN.y+10;},get reach(){return inMS()?85:-1;},onInteract:msManTalk});

/* the red Kappa (Chapter 3, once the party has formed): stand still near the river by the bridge for MKP_WAIT seconds and it comes out from under
   the bridge, only its head showing above the water as it swims up the river toward the party, then leaps out onto the bank beside Lum and attacks:
   the same fight as the other Kappas, in red (BATTLE.kappaRed; kappa_red/kappa_red_hd from tools/art-pipeline/make_kappa_variants.py). Beaten,
   C3.kappa4Beat (no reward yet). A lost fight sends it back under the bridge. Placeholder lines. */
const MKP_WAIT=2,MKP_SWIM=170;
const MKP={st:0,t:0,x:MS_BR.x,y:0,dy:0,sp:0,sx:0,sy:0,tx:0,ty:0,wx:0,wy:0,lx:0,ly:0};
function mkpOn(){return CH>=3&&typeof C3!=='undefined'&&C3.party&&!C3.kappa4Beat;}
function mkpNearRiver(lx,ly){return Math.abs(lx-MS_BR.x)<760&&Math.abs(ly-msRivY(lx))<MS_RW+170;}
function msKappaUpdate(dt){if(!inMS()||SCENE!=='thorn')return;if(!mkpOn()){MKP.st=C3&&C3.kappa4Beat?6:0;return;}
  if(MKP.sp>0)MKP.sp=Math.max(0,MKP.sp-dt);
  if(MKP.st===1){MKP.t+=dt;if(MKP.t>.7){MKP.st=2;MKP.t=0;}return;}   /* its head breaks the surface under the bridge */
  if(MKP.st===2){const dx=MKP.wx-MKP.x,L=Math.abs(dx);   /* swimming along the river toward the party, only its head showing */
    if(L>4){const m=Math.min(L,MKP_SWIM*dt);MKP.x+=Math.sign(dx)*m;MKP.y=msRivY(MKP.x);return;}
    MKP.st=3;MKP.t=0;MKP.sx=MKP.x;MKP.sy=MKP.y;MKP.sp=1;try{sfxSplash();}catch(e){}return;}
  if(MKP.st===3){MKP.t+=dt;const u=Math.min(1,MKP.t/.85);MKP.x=MKP.sx+(MKP.tx-MKP.sx)*u;MKP.y=MKP.sy+(MKP.ty-MKP.sy)*u;MKP.dy=-Math.sin(Math.PI*u)*210;
    if(u>=1){MKP.st=3.5;MKP.dy=0;MKP.sp=1;shake=Math.max(shake,14);try{sfxSplash();sfxRumble(.5,.5);}catch(e){}mkpLand();}return;}
  if(MKP.st!==0)return;
  const lx=lum.x-MSX,ly=lum.y-MSY,moved=Math.hypot(lx-MKP.lx,ly-MKP.ly)>1.5;MKP.lx=lx;MKP.ly=ly;
  if(moved||!mkpNearRiver(lx,ly)||DLG.active||WEVENT.on||BATTLE.on||FADE.dir||MENU.open){MKP.t=0;return;}
  MKP.t+=dt;if(MKP.t<MKP_WAIT)return;
  /* it surfaces just past the bridge's edge on Lum's side, swims along the river (always far enough to be seen swimming) to a little past her, then leaps out onto her bank beside her */
  const side=lx>MS_BR.x?1:-1,x0=MS_BR.x+side*MS_BR.w*.35,wx=MS_BR.x+side*Math.max(Math.abs(lx-MS_BR.x)+110,MS_BR.w*.35+260);
  Object.assign(MKP,{st:1,t:0,sp:1,x:x0,y:msRivY(x0),dy:0,wx,tx:lx+(wx>lx?110:-110),ty:ly});WEVENT.on=true;lum.face=wx>lx?1:-1;lum.dir='side';try{sfxSplash();}catch(e){}}
function mkpLand(){talk([['Lum',"Look out!"],['Alma',"Another Kappa! And this one's red!"],['Sariel',"It came out from under the bridge!"],['Amroth',"Steady now. Remember the dish on its head!"]],false,()=>{WEVENT.on=false;MKP.st=4;
  BATTLE.kappaBlue=0;BATTLE.kappaGreen=0;BATTLE.kappaRed=1;startEncounter({kind:'kappa',scene:'thorn',x:MSX+MKP.x,y:MSY+MKP.y,face:-1,s:1,pack:1,calm:0,boss:1,noFlee:1,
    onWin:()=>{C3.kappa4Beat=1;MKP.st=6;BATTLE.kappaRed=0;setTimeout(()=>talk([['Lum',"It's gone… it dropped something on the bank."],['Alma',"A stick from the river… it hums in my hand."]],false,()=>{sfxPage&&sfxPage(.8);giveItem('kappastick');}),700);},
    onLose:()=>{Object.assign(MKP,{st:0,t:0,x:MS_BR.x,dy:0});BATTLE.kappaRed=0;ch2Respawn();}},'normal');});}
function drawMKP(o){if(!mkpOn()||MKP.st===0||MKP.st===4||MKP.st===6)return;const x=o.x,y=o.y,h=KAPPA_MAPH;
  if(MKP.st===1||MKP.st===2){   /* only its head above the water, rising out of the dark under the bridge; a wake behind it as it swims */
    const k=MKP.st===1?Math.min(1,MKP.t/.6):1,under=Math.max(0,1-Math.abs(o.x-MSX-MS_BR.x)/(MS_BR.w*.45)),a=k*(1-under*.75),bob=Math.sin(T*3)*3,wl=y-h*.12+bob,fy=y+h*.36+bob;
    ctx.save();ctx.beginPath();ctx.rect(x-h,wl-h*1.2,h*2,h*1.2);ctx.clip();c1Frame(ctx,'kappa_red','down',0,x,fy,h,false,a,0);ctx.restore();   /* its head above the water line */
    ctx.save();ctx.beginPath();ctx.rect(x-h,wl,h*2,h*.3);ctx.clip();c1Frame(ctx,'kappa_red','down',0,x,fy,h,false,a*.22,0);ctx.restore();   /* a faint shape just under it */
    ctx.save();ctx.strokeStyle=`rgba(225,240,255,${.5*a})`;ctx.lineWidth=2;for(let r=0;r<2;r++){const p=(T*.9+r*.5)%1;ctx.beginPath();ctx.ellipse(x,wl,26+p*34,7+p*7,0,0,TAU);ctx.stroke();}
    if(MKP.st===2){const d=Math.sign(MKP.wx-MKP.x)||1;ctx.strokeStyle=`rgba(240,248,255,${.55*a})`;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x-d*14,wl);ctx.quadraticCurveTo(x-d*60,wl-14,x-d*110,wl-22);ctx.moveTo(x-d*14,wl+4);ctx.quadraticCurveTo(x-d*60,wl+16,x-d*110,wl+26);ctx.stroke();}
    ctx.restore();}
  else{const g=MKP.st===3?1-Math.sin(Math.PI*Math.min(1,MKP.t/.85))*.5:1;
    ctx.save();ctx.globalAlpha=.25*g;ctx.fillStyle='#0a0a14';ctx.beginPath();ctx.ellipse(x,y,46*g,13*g,0,0,TAU);ctx.fill();ctx.restore();
    c1Frame(ctx,'kappa_red',MKP.st===3?'run':'down',MKP.st===3?3:Math.floor(T*5)%6,x,y+MKP.dy,h,MKP.st===3&&MKP.tx<MKP.sx,1,0);}
  if(MKP.sp>0){const k=1-MKP.sp;ctx.save();ctx.strokeStyle=`rgba(225,240,255,${MKP.sp*.8})`;ctx.lineWidth=3;for(let r=0;r<3;r++){ctx.beginPath();ctx.ellipse(x,y,(30+r*26)*(.4+k),(9+r*7)*(.4+k),0,0,TAU);ctx.stroke();}
    ctx.fillStyle=`rgba(235,245,255,${MKP.sp*.9})`;for(let n=0;n<14;n++){const a=n/14*Math.PI,d=k*90;ctx.beginPath();ctx.arc(x+Math.cos(a)*d*(n%2?1:-1),y-Math.sin(a)*d*.9+k*k*60,3,0,TAU);ctx.fill();}ctx.restore();}}
