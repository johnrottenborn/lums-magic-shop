/* ---------- Chapter 3: Undara Harbor, the port town (first layout pass) ----------
   From the designer's sketch (art/hq/sketch_undara.jpg). The town stands on a raised, squared-off plateau laid out like a proper
   city: straight cobbled streets in a grid, the inn and the museum (the historian's hall) along the top street, the lighthouse on the
   plateau's top-right corner, two homes on the middle street and the shop below the inn. The party come in at the middle of the
   plateau's south side (the door back to Misty Shores). East of the plateau the ground drops to the sea: stone steps lead down from
   the end of the middle street to the ticket office (the boathouse on its rock, with its little jetty), a stepping rock leads on to
   the long boat dock, and the captain's ship is moored alongside it, ready to sail. Interiors are still to come.
   Built as another region of the Stranglethorn world, east of Misty Shores. */
const UHX=MSX+3500,UHY=500,UHW=3800,UHH=2500,UHT={t:99};
const inUH=()=>lum.x>UHX-300;
const UHH_=(a,b)=>hash(a,b,9137);
/* the raised plateau (local coords); everything east of its edge is the sea, far below */
const UH_PLAT=[[-400,-400],[2760,-400],[2760,420],[2620,660],[2420,940],[2330,1090],[2120,1260],[1820,1380],[1680,1560],[1620,1900],[1600,2900],[-400,2900]];
/* the streets: a neat grid of cobbles [x0,y0,x1,y1] */
const UH_STREETS=[[220,450,2660,620],[1300,450,1500,2900],[1300,900,2330,1060],[220,1220,1500,1380],[220,450,400,1380]];
/* the buildings: the designer's harbor watercolours (tinted where two would otherwise match); door = where its door is across the art */
const UH_B=[{id:'inn',img:'harbor_house_teal',cx:880,by:432,w:620,door:.175,flip:1,name:'the inn'},
  {id:'museum',img:'harbor_house_teal',tint:'slate',cx:1760,by:432,w:560,door:.175,name:"the historian's hall"},
  {id:'light',img:'harbor_lighthouse',cx:2480,by:446,w:620,door:.56,doorY:.822,flip:1,name:'the lighthouse'},   /* flipped so its door faces the other way, scaled so the door stands Lum's height; on its rock above the top street's east end, a way up the rock to the door */
  {id:'home1',img:'harbor_cottage_teal',cx:1397,by:822,w:590,door:.52,name:'the cottage'},
  {id:'home2',img:'harbor_cottage_teal',tint:'rose',cx:2047,by:822,w:570,door:.52,name:'the cottage'},
  {id:'shop',img:'harbor_cottage_navy',cx:790,by:1202,w:660,door:.45,name:'the shop'}];
const uhImg=b=>b.tint?bvTinted(b.img,b.tint):IMG[b.img];
const uhBH=b=>{const im=IMG[b.img];return ready(im)?b.w*im.naturalHeight/im.naturalWidth:b.w*.6;};
const uhDoorX=b=>b.cx+(b.flip?.5-b.door:b.door-.5)*b.w,uhDoorY=b=>b.doorY?b.by-uhBH(b)*(1-b.doorY):b.by;   /* where its door is (a door up on a rock has a way up to it) */
/* down by the water: the steps, the ticket office on its rock, its jetty, the stepping rock, the dock and the ship */
const UH_STEPS=[[2280,1010],[2440,1250]],UH_BOAT={x:2600,y:1565,w:560};   /* x,y = the bottom middle of the boathouse art */
/* a dirt landing on the ticket office's right, reaching across to the dock (the designer's shape): two broad dirt paths, feathered into the water */
const UH_LAND_A=[[2871,1227],[2927,1304],[2954,1387],[2938,1498],[2949,1636]],UH_LAND_B=[[2717,1487],[2827,1503],[2927,1514],[3010,1525]];let UHLAND=null;
function uhRockTone(c){try{const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height),D=d.data;let sL=0,n=0;for(let i=0;i<D.length;i+=4)if(D[i+3]>40){sL+=D[i]*.3+D[i+1]*.59+D[i+2]*.11;n++;}const mL=sL/Math.max(1,n);
  for(let i=0;i<D.length;i+=4){if(!D[i+3])continue;const k=Math.max(.7,Math.min(1.25,(D[i]*.3+D[i+1]*.59+D[i+2]*.11)/mL));D[i]=Math.min(255,190*k);D[i+1]=Math.min(255,181*k);D[i+2]=Math.min(255,166*k);}g.putImageData(d,0,0);}catch(e){}}   /* the landing takes the ticket office rock's pale warm grey, keeping the dirt art's texture */
/* the designer's shape: solid rocky ground filling the gap between the ticket office and the dock (no water), lapping a little over the office rock's right edge */
const UH_LANDPOLY=[[2891,1195],[2812,1252],[2760,1350],[2694,1434],[2688,1498],[2728,1545],[2797,1590],[2891,1624],[2960,1636],[2960,1185]];let UHLANDP=null;
function uhBakeLand(){const im=IMG.dirt_patches;if(!ready(im))return null;const P=splinePts(UH_LANDPOLY.concat([UH_LANDPOLY[0]]),12),xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),pad=40,x0=Math.min(...xs)-pad,y0=Math.min(...ys)-pad,x1=Math.max(...xs)+pad,y1=Math.max(...ys)+pad,SC=1;
  const cv=document.createElement('canvas');cv.width=Math.ceil(x1-x0);cv.height=Math.ceil(y1-y0);const c=cv.getContext('2d');c.translate(-x0,-y0);const path=()=>{c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();};
  c.save();c.filter='blur(10px)';path();c.fillStyle='rgba(70,52,30,.35)';c.fill();c.restore();c.save();c.filter='blur(4px)';path();c.fillStyle='#8a6a48';c.fill();c.restore();
  c.save();c.globalCompositeOperation='source-atop';const ps=im.naturalHeight,n=Math.max(1,Math.min(5,im.naturalWidth/ps|0));let k=0;for(let y=y0;y<y1;y+=58)for(let x=x0+((y/58|0)%2)*29;x<x1;x+=58){k++;const j=Math.floor(UHH_(k,61)*n),sz=96+UHH_(k,62)*40;c.save();c.translate(x+(UHH_(k,63)-.5)*20,y+(UHH_(k,64)-.5)*16);c.rotate((UHH_(k,65)-.5)*.9);if(UHH_(k,66)<.5)c.scale(-1,1);c.drawImage(im,j*ps,0,ps,ps,-sz/2,-sz/2,sz,sz);c.restore();}c.restore();
  uhRockTone(cv);return {c:cv,x:x0,y:y0};}
const UH_LAND_LINK=[[2730,1360],[2802,1428],[2930,1455]];   /* from the ticket office's rock and the jetty's end straight onto the landing */
const uhOnLand=(lx,ly)=>{if(inPoly(lx,ly,UH_LANDPOLY))return true;for(const [P,r] of [[UH_LAND_A,52],[UH_LAND_B,42],[UH_LAND_LINK,48]])for(let i=0;i<P.length-1;i++)if(segDist(lx,ly,P[i],P[i+1])<r)return true;return false;};
const UH_STONE={x:2640,y:1680,rx:62,ry:34},UH_DOCK={x:2990,w:230,y0:300,y1:2900,deck:66};
const UH_SHIP={x:3370,y:1350,len:1250};
const UH_IN={x:1400,y:2440};
const uhBoat=(fx,fy)=>{const h=UH_BOAT.w*667/766;return [UH_BOAT.x-UH_BOAT.w/2+fx*UH_BOAT.w,UH_BOAT.y-h+fy*h];};   /* a point on the boathouse art */
const UH_BOATDOOR=uhBoat(.6,.33);
/* the woods closing the town in: a ragged edge across the north and down the west side (nobody walks into them) */
const uhNorthY=lx=>300+28*Math.sin(lx*.0061+1.3)+16*Math.sin(lx*.019+.4)+9*Math.sin(lx*.047);
const uhWestX=ly=>150+22*Math.sin(ly*.0071+2.1)+12*Math.sin(ly*.023+.7)+7*Math.sin(ly*.053);
/* the night after the four talks (C3.uhRestHint) until the morning: the town grows dark, the townsfolk go indoors and a guard keeps the road to Misty Shores shut */
function uhNight(){return typeof C3!=='undefined'&&CH>=3&&!!C3.uhRestHint&&!C3.uhMorning;}
/* the windows painted on each building, as fractions of its image (x, y, half width, half height; lamp = the lighthouse's lantern), lit at night */
const UH_WIN={harbor_house_teal:[[.186,.468,.018,.047],[.330,.812,.018,.05],[.519,.557,.030,.054],[.670,.529,.018,.049],[.830,.468,.020,.07],[.519,.798,.030,.06],[.680,.798,.027,.06],[.090,.769,.013,.037]],
  harbor_cottage_teal:[[.154,.677,.026,.072],[.372,.711,.027,.065],[.650,.762,.0125,.058],[.800,.740,.023,.059]],
  harbor_cottage_navy:[[.145,.668,.026,.079],[.351,.71,.023,.068],[.611,.73,.0105,.047],[.730,.73,.019,.05],[.876,.699,.0215,.068]],
  harbor_lighthouse:[[.443,.131,.083,.025,1],[.52,.33,.018,.025],[.35,.41,.018,.025],[.53,.51,.018,.025],[.34,.742,.024,.028],[.79,.73,.024,.03],[.48,.76,.012,.02],[.63,.75,.012,.02]]};
const UH_GUARD={x:1478,y:2320},UHN={a:0};
function uhFree(x,y){const lx=x-UHX,ly=y-UHY;if(lx<30||ly<40||lx>UHW-20||ly>UHH-20)return false;if(uhNight()&&((lx-UH_GUARD.x)/30)**2+((ly-UH_GUARD.y)/14)**2<1)return false;
  for(const c of UH_CARGO)if(((lx-c.x)/(c.w*.42))**2+((ly-c.y+8)/16)**2<1)return false;   /* the crates and fish barrels */
  for(const b of UH_ROWB)if(!b.water&&((lx-b.x)/(b.w*.46))**2+((ly-b.y+b.w*.1)/(b.w*.16))**2<1)return false;   /* a boat pulled up on land */
  if(lx<2700&&ly<uhNorthY(lx)&&!(lx>UH_COBNX&&ly>UH_COBTOP)&&!inPoly(lx,ly,UH_COBN))return false;if(lx<uhWestX(ly)&&ly<2440)return false;
  if(inPoly(lx,ly,UH_LROCKS))return false;
  if(inPoly(lx,ly,UH_PLAT)&&inPoly(lx+28,ly,UH_PLAT)&&inPoly(lx,ly+20,UH_PLAT)){   /* on the plateau, kept back from its edge */
    for(const b of UH_B){const h=uhBH(b);if(b.doorY&&Math.abs(lx-uhDoorX(b))<32&&ly>uhDoorY(b)-6)continue;if(Math.abs(lx-b.cx)<b.w*.5+14&&ly>b.by-h*.42&&ly<b.by+(b.doorY?-4:16))return false;}   /* the whole house and the pots and planters along its front */
    for(const [tx,ty] of UH_TRUNKS)if(Math.abs(lx-tx)<34&&ly-ty<14&&ty-ly<22)return false;
    return true;}
  if(segDist(lx,ly,UH_STEPS[0],UH_STEPS[1])<52)return true;   /* the steps down */
  {const h=UH_BOAT.w*667/766,fx=(lx-UH_BOAT.x+UH_BOAT.w/2)/UH_BOAT.w,fy=(ly-UH_BOAT.y+h)/h;if(fx>.47&&fx<.88&&fy<.45||fx>.6&&fx<.9&&fy<.5)return false;}   /* the ticket office itself and its pots: nobody walks onto the house */
  {const [ax,ay]=uhBoat(.17,.5),[bx,by]=uhBoat(.56,.44);if(segDist(lx,ly,[ax,ay],[bx,by])<44)return true;}   /* the rock in front of the ticket office */
  {const [ax,ay]=uhBoat(.36,.52),[bx,by]=uhBoat(.86,.72);if(segDist(lx,ly,[ax,ay],[bx,by])<40)return true;}   /* its jetty */
  if(uhOnLand(lx,ly))return true;   /* the dirt landing */
  if(Math.abs(lx-UH_DOCK.x)<UH_DOCK.deck&&ly>UH_DOCK.y0+40)return true;   /* the dock */
  return false;}
const UH_TRUNKS=[];
/* the cobbles along the cliff: below the middle street and right of the avenue the cobbles run out to a line kept a set width of grass back from the cliff's edge */
const UH_CLIFFGAP=120;let UHCE=null;
function uhCobEdge(){if(UHCE)return UHCE;const pts=splinePts(UH_PLAT.slice(1,-1).reverse(),14),out=[];
  for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;let nx=-dy/L,ny=dx/L;if(nx>0){nx=-nx;ny=-ny;}out.push([pts[i][0]+nx*UH_CLIFFGAP,pts[i][1]+ny*UH_CLIFFGAP]);}   /* stepped in toward the land */
  return UHCE=out.filter(p=>p[1]>440).sort((p,q)=>p[1]-q[1]);}
function uhCobEdgeX(ly){const E=uhCobEdge();for(let i=0;i<E.length-1;i++)if(ly>=E[i][1]&&ly<=E[i+1][1]){const t=(ly-E[i][1])/((E[i+1][1]-E[i][1])||1);return E[i][0]+(E[i+1][0]-E[i][0])*t;}return ly<E[0][1]?E[0][0]:E[E.length-1][0];}
const UH_COBTOP=290,UH_COBNX=2150;
/* north of the top street the cobbles run all the way across behind the houses, curving down at the west end into the west street's edge (the designer's line) */
const UH_COBN=[[220,520],[230,450],[256,390],[300,342],[360,308],[430,292],[700,288],[1100,296],[1500,290],[1900,296],[2200,290],[2200,620],[220,620]];
/* a cobbled lane across the grass from the cobbles to the top of the stone steps, running the way the steps run */
const UH_LANE=(()=>{const dx=.55,dy=.83,px=.83,py=-.55,X0=2331,Y0=1088,w=65,f=40,b=250;return [[X0+w*px+f*dx,Y0+w*py+f*dy],[X0+w*px-b*dx,Y0+w*py-b*dy],[X0-w*px-b*dx,Y0-w*py-b*dy],[X0-w*px+f*dx,Y0-w*py+f*dy]];})();
const UH_COBW=[[396,616],[1304,616],[1304,1224],[396,1224]];   /* the block between the inn and the shop, cobbled over */
/* the avenue's left side curves out into the street above it, mirroring the right side's curve */
function uhCobAveL(){const L=[[1300,1370]];for(let ly=1370;ly<=1960;ly+=15)L.push([Math.min(1300,2800-uhCobEdgeX(ly)),ly]);return L;}
/* the south-west corner of the streets is rounded like the north-west one: the cobbles cut back to an arc, grass beyond it */
const UH_SWR=320,UH_SWC=[220+UH_SWR,1380-UH_SWR];
const uhSWArc=()=>{const A=[];for(let i=0;i<=24;i++){const t=i/24*Math.PI/2;A.push([UH_SWC[0]-UH_SWR*Math.cos(t),UH_SWC[1]+UH_SWR*Math.sin(t)]);}return A;};
/* the block under the two cottages between the top and middle streets, cobbled over out to the cliff-side line (the designer's ask) */
function uhCobHomes(){const L=[[1296,616]];for(let ly=616;ly<=904;ly+=24)L.push([uhCobEdgeX(ly),ly]);L.push([uhCobEdgeX(904),904],[1296,904]);return L;}
const uhCobPolys=()=>[uhCobPoly(),UH_COBN,UH_LANE,UH_COBW,uhCobAveL(),uhCobHomes()];
const UH_LROCKS=[[2731,90],[2681,140],[2689,234],[2707,307],[2655,359],[2571,422],[2563,459],[2603,522],[2650,574],[2671,611],[2718,605],[2775,527],[2790,203]];   /* the designer's outline: rocks fill it between the lighthouse's rock and the cliff */   /* the cobbles run on north of the top street, east of the historian's hall, up past the lighthouse's rock */
function uhCobPoly(){const top=UH_COBTOP,L=[[UH_COBNX,top],[uhCobEdgeX(top),top]];for(const p of uhCobEdge())if(p[1]>top)L.push(p);L.push([uhCobEdgeX(2950),2950],[1500,2950],[1500,1060],[2330,1060],[2330,620],[UH_COBNX,620]);return L;}   /* from north of the top street down past the steps, out to the even band of grass along the cliff */
function uhLandClip(g){const E=uhCobEdge().slice().sort((a,b)=>a[1]-b[1]);g.beginPath();g.moveTo(-400,-400);g.lineTo(E[0][0]+6,-400);for(const [x,y] of E)g.lineTo(x+6,y);g.lineTo(-400,E[E.length-1][1]);g.closePath();let L=UH_LANE,a=0;for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length];a+=p[0]*q[1]-q[0]*p[1];}if(a<0)L=L.slice().reverse();L.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();}   /* ...except the lane out to the steps */   /* nothing cobbled past the even band of grass along the cliff (the kerb straddles the line, hence +6) */
function uhPlatX(ly){let x=-1e9;for(let i=0;i<UH_PLAT.length-1;i++){const a=UH_PLAT[i],b=UH_PLAT[i+1];if((a[1]-ly)*(b[1]-ly)<=0&&a[1]!==b[1]){const t=(ly-a[1])/(b[1]-a[1]);x=Math.max(x,a[0]+(b[0]-a[0])*t);}}return x;}   /* the plateau's east edge at a height */
/* the designer's cargo, placed round the town, the landing and the boat dock: a crate of rope and nets (harbor_rope_crate) and a barrel of fish (harbor_fish_barrel); x,y = the foot of the piece, w its drawn width, solid in uhFree */
const UH_CARGO=[
  {k:'crate',x:2948,y:900,w:122},{k:'barrel',x:3034,y:1030,w:68},   /* the dock north of the landing */
  {k:'crate',x:2832,y:1268,w:122,flip:1},{k:'barrel',x:2946,y:1596,w:68},   /* the landing by the ticket office */
  {k:'barrel',x:2944,y:1880,w:68},{k:'crate',x:2950,y:2290,w:122,flip:1},{k:'barrel',x:3040,y:2430,w:68},   /* along the dock below the ship */
  {k:'crate',x:560,y:470,w:122},{k:'barrel',x:628,y:478,w:68},   /* outside the inn */
  {k:'crate',x:1392,y:1086,w:118},{k:'crate',x:1500,y:1080,w:124,flip:1},   /* a cluster of six crates where the avenue meets the middle street (the designer's spot) */
  {k:'crate',x:1338,y:1134,w:122,flip:1},{k:'crate',x:1450,y:1140,w:126},{k:'crate',x:1560,y:1128,w:116,flip:1},{k:'crate',x:1508,y:1190,w:120},
  {k:'crate',x:640,y:660,w:120},{k:'crate',x:752,y:652,w:126,flip:1},{k:'barrel',x:840,y:668,w:68},{k:'crate',x:700,y:716,w:122,flip:1},{k:'crate',x:812,y:722,w:118},{k:'barrel',x:600,y:722,w:66}];   /* shipping crates on the cobbled block between the inn and the shop (the designer's spot) */
/* the designer's rowing boat (harbor_rowboat): moored in the water round the dock, bobbing, its lower hull faded into the sea (harbor_rowboat_water) */
const UH_ROWB=[{x:2765,y:1980,w:270,water:1},{x:3215,y:2320,w:270,water:1,flip:1},{x:2765,y:2720,w:260,water:1,flip:1},{x:3520,y:2160,w:220,water:1}];
/* fishermen walking about the town, back and forth along the streets with a pause at each end; they stop to talk (placeholder lines) */
const UH_FWALK=[{name:'Fisherman',look:'slate',a:[420,540],b:[1090,540],sp:44,lines:[["Fresh catch for the inn! Mind the smell."],["Mackerel's running thick this season."]]},
  {name:'Fisherman',look:'moss',a:[1560,985],b:[2240,985],sp:40,lines:[["Up before the gulls, as always."],["The nets don't mend themselves, more's the pity."]]},
  {name:'Fisherman',look:'gold',a:[420,1300],b:[1260,1300],sp:46,lines:[["Taking this lot down to the docks before the tide turns."],["Ever smelled a barrel of herring in the sun? Don't."]]}];
for(const f of UH_FWALK){f.t=Math.random()*20;f.last=0;f.talk=0;f.i=0;}
function uhFWalk(f){const now=T;if(!(f.talk&&DLG.active))f.t+=Math.min(.1,Math.max(0,now-(f.last||now)));if(!DLG.active)f.talk=0;f.last=now;
  const L=Math.hypot(f.b[0]-f.a[0],f.b[1]-f.a[1]),pause=2.5*f.sp,u=(f.t*f.sp)%(2*L+2*pause);let k,dir;
  if(u<L){k=u/L;dir=1;}else if(u<L+pause){k=1;dir=0;}else if(u<2*L+pause){k=1-(u-L-pause)/L;dir=-1;}else{k=0;dir=0;}
  if(dir)f.face=dir*(f.b[0]>=f.a[0]?1:-1);return {x:f.a[0]+(f.b[0]-f.a[0])*k,y:f.a[1]+(f.b[1]-f.a[1])*k,dir};}
/* a townsperson strolling up and down the avenue; stops to talk */
const UHW_={t:0,last:0,talk:0,face:1};
function uhWalker(){const now=T;if(!(UHW_.talk&&DLG.active))UHW_.t+=Math.min(.1,Math.max(0,now-UHW_.last));else UHW_.talk=1;if(!DLG.active)UHW_.talk=0;UHW_.last=now;
  const L=760,sp=38,u=(UHW_.t*sp)%(2*L+6*sp),pause=3*sp;let y,dir;   /* walk down, stand a while, walk back up, stand */
  if(u<L){y=1540+u;dir='down';}else if(u<L+pause){y=1540+L;dir='idle';}else if(u<2*L+pause){y=1540+L-(u-L-pause);dir='up';}else{y=1540;dir='idle';}
  return {x:1452,y,dir};}
function uhFolkTalk(){UHW_.talk=1;uhSay('walker','Townswoman');}   /* her lines follow the story (UH_SAY in 26r) */
/* scenery */
function uhProps(P){const X=x=>x+UHX,Y=y=>y+UHY;
  for(const b of UH_B)P.push({t:'uh',k:'bld',b,x:X(b.cx),y:Y(b.doorY?uhDoorY(b)-12:b.by),w:b.w,solid:1});   /* a door up on a rock sorts at the door, so whoever climbs to it stands in front */
  /* tidy rows of trees: along the plateau's west side, and a small park in the south-west */
  const tree=(lx,ly,k,s)=>{const [img,w]=HTREES[Math.floor(UHH_(k,1)*HTREES.length)];{const im=IMG[img],tw=w*s,th=tw*(ready(im)?im.naturalHeight/im.naturalWidth:1.5),sh=UH_B.find(b=>b.id==='shop');if(ly>sh.by&&ly-th<sh.by+20&&Math.abs(lx-sh.cx)<sh.w*.5+tw*.4)return;{const yt=Math.max(1380,ly-th*.85);if(ly>1380&&yt<1960&&lx+tw*.32>Math.min(1300,2800-uhCobEdgeX(yt)))return;}}   /* none standing in front of the shop, or hanging over the avenue's curved left side */
  UH_TRUNKS.push([lx,ly]);P.push({t:'tree',img,x:X(lx),y:Y(ly),w:w*s,flip:UHH_(k,2)<.5,base:.95});};
  /* the woods: scattered, never in rows, thick across the north and down the west side; deeper trees stand further back */
  {const wild=(lx,ly,k,s)=>{const [img,w]=HTREES[Math.floor(UHH_(k,1)*HTREES.length)];P.push({t:'tree',img,x:X(lx),y:Y(ly),w:w*s,flip:UHH_(k,2)<.5,base:.95});};
   let k=3000;for(let gy=-320;gy<UHH+120;gy+=78)for(let gx=-300;gx<2760;gx+=92){k++;const lx=gx+(UHH_(k,3)-.5)*88,ly=gy+(UHH_(k,4)-.5)*70;
     const dN=uhNorthY(lx)-ly,dW=uhWestX(ly)-lx,d=Math.max(lx<2700?dN:-1e9,ly<2440?dW:-1e9);if(d<18||UH_B.some(b=>b.doorY&&Math.abs(lx-b.cx)<b.w*.5&&ly>b.by-uhBH(b)*.55))continue;   /* none in front of the lighthouse; only inside the woods, the front row a little back from the edge */
     if(UHH_(k,5)<(d<120?.38:.2))continue;   /* gaps, more of them along the edge */
     wild(lx,ly,k,(d<110?.72:.9)+UHH_(k,6)*.4);}
   /* bushes and grass along the edge of the woods */
   for(let i=0;i<90;i++){const t=UHH_(i,7),north=i<58;const lx=north?-100+t*2780:uhWestX(400+t*2000)+8+UHH_(i,8)*40,ly=north?uhNorthY(lx)+6+UHH_(i,8)*34:400+t*2000;
     if(north&&lx>2680)continue;if(UH_B.some(b=>Math.abs(lx-b.cx)<b.w*.5&&ly<b.by+10&&ly>b.by-uhBH(b)))continue;
     if(UHH_(i,9)<.45){const sk=Math.floor(UHH_(i,10)*SHR.length);P.push({t:'shrub',k:sk,x:X(lx),y:Y(ly),s:SHR[sk].s*(.55+UHH_(i,11)*.3),flip:UHH_(i,12)<.5,ph:lx*.01});}
     for(let j=0;j<2+Math.floor(UHH_(i,13)*3);j++)P.push({t:'ms',k:'tuft',x:X(lx+(UHH_(i*5+j,14)-.5)*70),y:Y(ly+(UHH_(i*5+j,15)-.2)*24),w:30,n:4+Math.floor(UHH_(i*5+j,16)*4),h:24+UHH_(i*5+j,17)*26,hue:UHH_(i*5+j,18),lean:(UHH_(i*5+j,19)-.5)*.3});}}
  for(let r=0;r<2;r++)for(let c=0;c<3;c++){const lx=470+c*300+(r%2)*150,ly=1700+r*420,k=30+r*4+c;
    if(r===0&&c===0){const [img,w]=HTREES[Math.floor(UHH_(k,1)*HTREES.length)];for(const dx of [-30,0,30])UH_TRUNKS.push([lx+dx,ly]);P.push({t:'tree',img,x:X(lx),y:Y(ly),w:w*.8*2.5,flip:UHH_(k,2)<.5,base:.95});continue;}   /* the park's big old tree, 2.5x the others (the designer's call), its trunk wider */
    tree(lx,ly,k,.8);}
  /* left of the avenue a thick, natural stand of big trees; right of it, between the avenue and the cliff, flowers */
  {let k=4000;for(let gy=1420;gy<2520;gy+=64)for(let gx=860;gx<1250;gx+=82){k++;const lx=gx+(UHH_(k,3)-.5)*70,ly=gy+(UHH_(k,4)-.5)*56;if(lx>1238||UHH_(k,5)<.3+(1238-lx)/1100)continue;tree(lx,ly,k,.95+UHH_(k,6)*.45);}}
  {const KF=['lavender','rose','delph','magic','mint'];for(let i=0;i<120;i++){const ly=1420+UHH_(i,51)*1060,x1=Math.min(1620,uhPlatX(ly)-36),x0=Math.max(1522,uhCobEdgeX(ly)+22),lx=x0+UHH_(i,52)*Math.max(0,x1-x0);if(lx>x1)continue;
    P.push({t:'plant',w:70,kind:KF[Math.floor(UHH_(i,53)*KF.length)],i:Math.floor(UHH_(i,54)*4),x:X(lx),y:Y(ly),s:.75+UHH_(i,55)*.35,flip:UHH_(i,56)<.5,ph:i*.7});}
   for(let i=0;i<26;i++){const ly=1430+UHH_(i,57)*1040,lx=Math.max(1524,uhCobEdgeX(ly)+20)+UHH_(i,58)*50;if(lx>uhPlatX(ly)-30)continue;P.push({t:'ms',k:'tuft',x:X(lx),y:Y(ly),w:30,n:4+Math.floor(UHH_(i,59)*3),h:20+UHH_(i,60)*18,hue:UHH_(i,61),lean:0});}}
  if(typeof uhNpcProps==='function')uhNpcProps(P);   /* the captain, Jak and the townsfolk (26r) */
  P.push({t:'uh',k:'folk',get x(){return UHX+uhWalker().x;},get y(){return UHY+uhWalker().y;},w:60});   /* the townsperson strolling the avenue */
  for(const c of UH_CARGO)P.push({t:'uh',k:'cargo',c,x:X(c.x),y:Y(c.y),w:c.w});
  for(const b of UH_ROWB)P.push({t:'uh',k:'rowb',b,x:X(b.x),y:Y(b.y)-(b.water?400:0),w:b.w});   /* boats in the water sort behind anyone on the dock beside them */
  for(const f of UH_FWALK)P.push({t:'uh',k:'fwalk',f,get x(){return UHX+uhFWalk(f).x;},get y(){return UHY+uhFWalk(f).y;},w:60});   /* the walking fishermen */
  /* flowerbeds and bushes in front of the houses, kept off the streets */
  const KINDS=['lavender','rose','delph','magic','mint'];
  for(const b of UH_B){if(b.id==='light')continue;for(let i=0;i<6;i++){const s=i<3?-1:1,lx=b.cx+s*(b.w*.5+20+(i%3)*28),ly=b.by-10-(i%3)*18;if(lx<30)continue;
    P.push({t:'plant',w:70,kind:KINDS[Math.floor(UHH_(i,b.cx)*KINDS.length)],i:Math.floor(UHH_(i,b.cx+1)*4),x:X(lx),y:Y(ly),s:.8+UHH_(i,b.cx+2)*.3,flip:i%2===0,ph:i});}}
  for(let i=0;i<70;i++){const lx=430+UHH_(i,41)*820,ly=1440+UHH_(i,42)*1000;if(UH_TRUNKS.some(([tx,ty])=>Math.hypot(tx-lx,ty-ly)<90))continue;P.push({t:'plant',w:70,kind:KINDS[Math.floor(UHH_(i,43)*KINDS.length)],i:Math.floor(UHH_(i,44)*4),x:X(lx),y:Y(ly),s:.8+UHH_(i,45)*.3,flip:UHH_(i,46)<.5,ph:i});}
  {const CS=uhCobPolys();for(let i=P.length-1;i>=0;i--){const o=P[i];if((o.t==='plant'||o.t==='shrub'||o.k==='tuft'||o.t==='tree')&&CS.some(C=>inPoly(o.x-UHX,o.y-UHY,C)))P.splice(i,1);}}   /* nothing grows on the cobbles */
  UH_TRUNKS.push([1180,1600]);P.push({t:'tree',img:'hfir',x:X(1180),y:Y(1600),w:320,flip:false,base:.95});   /* a fir on the grass where the avenue's left curve begins, covering the corner */
  {const walk=(L,step,f)=>{let k=0;for(let i=0;i<L.length-1;i++){const [ax,ay]=L[i],[bx,by]=L[i+1],n=Math.max(1,Math.round(Math.hypot(bx-ax,by-ay)/step));for(let j=0;j<n;j++){k++;f(ax+(bx-ax)*j/n,ay+(by-ay)*j/n,k);}}};
   walk([[2694,1470],[2688,1498],[2728,1545],[2797,1590],[2891,1624],[2965,1640]],26,(lx,ly,k)=>{for(const o of [0,1]){const q=k*2+o;if(lx>2838)continue;P.push({t:'ms',k:'img',img:'beach_grass'+(1+Math.floor(UHH_(q,81)*8)),x:X(lx+(UHH_(q,82)-.5)*22),y:Y(ly+6+o*10+(UHH_(q,83)-.3)*10),w:54+UHH_(q,84)*30,flip:UHH_(q,85)<.5,ph:ly*.01});}});   /* beach grass along the landing's foot, hiding where it meets the water */
   for(const [cx,cy] of [[2562,1520],[2479,1757],[2662,1785],[2744,1702],[2750,1785],[2822,1691],[2816,1802],[2600,1650]]){const k=Math.round(cx+cy);for(let j=0;j<3;j++){const q=k*3+j,cat=UHH_(q,91)<.6;P.push({t:'ms',k:'img',img:(cat?'beach_cattail':'beach_grass')+(1+Math.floor(UHH_(q,92)*8)),x:X(cx+(UHH_(q,93)-.5)*40),y:Y(cy+(UHH_(q,94)-.5)*24),w:(cat?50:46)+UHH_(q,95)*26,flip:UHH_(q,96)<.5,ph:cy*.01});}}   /* cattails and grass standing in the shallows below the ticket office */
   walk([[2960,1188],[2891,1195],[2812,1252],[2785,1300]],44,(lx,ly,k)=>{if(lx>2850)return;const r=UHH_(k,86),img=r<.6?'crockegg':'crockpile';P.push({t:'mt',img,x:X(lx+(UHH_(k,87)-.5)*16),y:Y(ly+4),w:(img==='crockegg'?30:46)*(.8+UHH_(k,88)*.5),flip:UHH_(k,89)<.5,tint:1});});}   /* small rocks along its top edge */
  {let k=6000;for(let gy=110;gy<640;gy+=42)for(let gx=2540;gx<2800;gx+=50){k++;const lx=gx+(UHH_(k,1)-.5)*40+(Math.floor(gy/42)%2)*25,ly=gy+(UHH_(k,2)-.5)*30;if(!inPoly(lx,ly,UH_LROCKS))continue;   /* a tumble of rocks filling the corner where the lighthouse's rock meets the cliff */
    const r=UHH_(k,3),img=r<.45?'crockheap':r<.8?'crockpile':'crockegg',w=(img==='crockegg'?44:img==='crockpile'?78:104)*(.75+UHH_(k,4)*.5)*(ly>440?1.15:1);P.push({t:'mt',img,x:X(lx),y:Y(ly),w,flip:UHH_(k,5)<.5,tint:1});}}
  for(const [lx,ly,w,img,f] of [[2386,1296,120,'crockheap',0],[2352,1270,64,'crockpile',1],[2418,1312,46,'crockegg',0],[2506,1236,104,'crockpile',1],[2532,1258,58,'crockegg',0],[2480,1214,44,'crockegg',1]])P.push({t:'mt',img,x:X(lx),y:Y(ly),w,flip:!!f,tint:1});   /* rocks either side of the foot of the steps, hiding where they meet the rock and jetty below */
  P.push({t:'uh',k:'stone',x:X(UH_STONE.x),y:Y(UH_STONE.y-30),w:150});}
function drawUHProp(o,alpha){
  if((o.k==='npc'&&!!o.n.night!==uhNight())||((o.k==='folk'||o.k==='fwalk')&&uhNight()))return;   /* at night the townsfolk are all indoors; only the guard is out */
  if(o.k==='npc'){drawUHNpc(o);return;}
  if(o.k==='ukp'){drawUKP(o);return;}
  if(o.k==='bld'){const b=o.b,im=uhImg(b);if(!im)return;const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,h=b.w*ih/iw;
    const by=UHY+b.by;ctx.save();ctx.fillStyle='rgba(20,30,20,.22)';ctx.beginPath();ctx.ellipse(o.x,by-6,b.w*.48,18,0,0,TAU);ctx.fill();ctx.restore();
    if(b.flip){ctx.save();ctx.translate(o.x,0);ctx.scale(-1,1);ctx.drawImage(im,-b.w/2,by-h,b.w,h);ctx.restore();}else ctx.drawImage(im,o.x-b.w/2,by-h,b.w,h);return;}
  if(o.k==='folk'){const w=uhWalker(),talking=UHW_.talk&&DLG.active,an=talking?(Math.abs(lum.x-o.x)>30?'side':(lum.y<o.y?'up':'down')):w.dir==='idle'?'idle':w.dir,fi=an==='idle'?0:talking?stF('breeze_girl',an):Math.floor(T*7)%(an==='down'?6:an==='up'?5:4);
    ctx.save();ctx.fillStyle='rgba(10,10,20,.25)';ctx.beginPath();ctx.ellipse(o.x,o.y,22,7,0,0,TAU);ctx.fill();ctx.restore();
    ctx.save();ctx.translate(o.x,0);ctx.scale(.86,1);ctx.translate(-o.x,0);c1Frame(ctx,folkSheet('breeze_girl','teal'),an,fi,o.x,o.y,BVFOLK_H,an==='side'&&lum.x>o.x,1,0);ctx.restore();return;}
  if(o.k==='rowb'){const b=o.b,im=IMG[b.water?'harbor_rowboat_water':'harbor_rowboat'];if(!ready(im))return;const h=b.w*im.naturalHeight/im.naturalWidth,bx=UHX+b.x,by=UHY+b.y,ph=T*1.3+b.x*.01;
    if(b.water){for(let i=0;i<2;i++){const q=((T*.35+i*.5+b.x*.001)%1);ctx.strokeStyle=`rgba(235,245,250,${(.32*(1-q)).toFixed(3)})`;ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(bx,by-h*.12,b.w*(.48+.22*q),h*(.2+.1*q),0,0,TAU);ctx.stroke();}}   /* soft rings spreading round the hull */
    ctx.save();ctx.translate(bx,by+(b.water?Math.sin(ph)*2.5:0));if(b.water)ctx.rotate(Math.sin(ph*.8)*.025);if(b.flip)ctx.scale(-1,1);ctx.drawImage(im,-b.w/2,-h*(b.water?.86:.96),b.w,h);ctx.restore();return;}
  if(o.k==='cargo'){const c=o.c,im=IMG[c.k==='crate'?'harbor_rope_crate':'harbor_fish_barrel'];if(!ready(im))return;const h=c.w*im.naturalHeight/im.naturalWidth;
    ctx.save();ctx.translate(o.x,o.y);if(c.flip)ctx.scale(-1,1);ctx.drawImage(im,-c.w/2,-h*.94,c.w,h);ctx.restore();return;}   /* the art's own soft shadow sits at its foot */
  if(o.k==='fwalk'){const f=o.f,p=uhFWalk(f),talking=f.talk&&DLG.active,an=talking?(Math.abs(lum.x-o.x)>30?'side':(lum.y<o.y?'up':'down')):p.dir?'side':'idle',fi=an==='idle'?0:talking?stF('breeze_boy',an):Math.floor(T*7)%4,
      fl=an==='side'&&(talking?lum.x>o.x:f.face>0);   /* the townsfolk sheets' side frames face left */
    ctx.save();ctx.fillStyle='rgba(10,10,20,.25)';ctx.beginPath();ctx.ellipse(o.x,o.y,22,7,0,0,TAU);ctx.fill();ctx.restore();
    ctx.save();ctx.translate(o.x,0);ctx.scale(.86,1);ctx.translate(-o.x,0);c1Frame(ctx,folkSheet('breeze_boy',f.look),an,fi,o.x,o.y,BVFOLK_H,fl,1,0);ctx.restore();return;}
  if(o.k==='boat'){const im=IMG.harbor_boathouse;if(!ready(im))return;const w=UH_BOAT.w,h=w*im.naturalHeight/im.naturalWidth;ctx.drawImage(im,UHX+UH_BOAT.x-w/2,UHY+UH_BOAT.y-h,w,h);return;}
  if(o.k==='stone'){const im=mtImg('crockheap');if(!im)return;const w=o.w,h=w*im.height/im.width;ctx.save();ctx.globalAlpha=.25;ctx.fillStyle='#1d3640';ctx.beginPath();ctx.ellipse(o.x,o.y+30,w*.55,w*.16,0,0,TAU);ctx.fill();ctx.restore();ctx.drawImage(im,o.x-w/2,o.y+40-h,w,h);}}
/* the cobbled streets, baked once */
let UHCOB=null;
function uhCobbles(){if(UHCOB)return UHCOB;const im=IMG.cobble_strip;if(!ready(im))return null;const K=.6,x0=0,y0=200,W_=2800,H_=2800,c=document.createElement('canvas');c.width=W_*K;c.height=H_*K;const g=c.getContext('2d');
  g.setTransform(K,0,0,K,-x0*K,-y0*K);g.save();uhLandClip(g);
  for(const [a,b,cx,d] of UH_STREETS){g.save();g.beginPath();g.rect(a,b,cx-a,d-b);g.clip();g.fillStyle='#8f8b78';g.fillRect(a,b,cx-a,d-b);
    const vert=d-b>cx-a;if(vert)for(let x=a-20,r=0;x<cx+40;x+=COB_W*.8,r++)drawStrip(g,im,smoothPath([[x,b-80-(r%2)*37],[x,d+80]]),false);
    else for(let y=b-20,r=0;y<d+40;y+=COB_W*.8,r++)drawStrip(g,im,smoothPath([[a-80-(r%2)*37,y],[cx+80,y]]),false);g.restore();}
  for(const C of uhCobPolys()){const xs=C.map(p=>p[0]),ys=C.map(p=>p[1]),ax=Math.min(...xs),bx=Math.max(...xs),ay=Math.min(...ys),by=Math.max(...ys);g.save();g.beginPath();C.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();g.fillStyle='#8f8b78';g.fillRect(ax-20,ay-20,bx-ax+40,by-ay+40);
   for(let y=ay-30,r=0;y<by+40;y+=COB_W*.8,r++)drawStrip(g,im,smoothPath([[ax-100-(r%2)*37,y],[bx+100,y]]),false);g.restore();}
  {const k=document.createElement('canvas');k.width=c.width;k.height=c.height;const q=k.getContext('2d');q.setTransform(K,0,0,K,-x0*K,-y0*K);   /* a kerb only where the cobbles meet grass: every cobbled shape outlined, then everything cobbled cut away again, so no line runs where two cobbled areas join */
   const each=f=>{for(const [a,b,cx,d] of UH_STREETS){q.beginPath();q.rect(a,b,cx-a,d-b);f();}for(const C of uhCobPolys()){q.beginPath();C.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();f();}};
   q.strokeStyle='rgba(70,62,50,.55)';q.lineWidth=12;q.lineJoin='round';each(()=>q.stroke());q.globalCompositeOperation='destination-out';q.fillStyle='#000';each(()=>q.fill());
   g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(k,0,0);g.restore();}
  {const A=uhSWArc();g.save();g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(196,1040);A.forEach(([x,y])=>g.lineTo(x,y));g.lineTo(560,1404);g.lineTo(196,1404);g.closePath();g.fill();g.restore();   /* round off the south-west corner, with its kerb along the arc */
   g.save();g.strokeStyle='rgba(70,62,50,.55)';g.lineWidth=6;g.lineCap='round';g.beginPath();A.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.restore();}
  g.restore();return UHCOB={c,x0,y0,K};}
/* the plateau's edge: the designer's cliff strip, turned to face the sea */
function drawUHCliff(){const im=IMG.cliff_edge;if(!ready(im))return;const BAND=230,k=BAND/im.naturalHeight,iw=im.naturalWidth,pts=splinePts(UH_PLAT.slice(1,-1).reverse().map(([x,y])=>[x+UHX,y+UHY]),14);let u=0;
  for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,ox=-dy/L,oy=dx/L;let left=(L+10)/k,du=-5/k;
    ctx.save();ctx.translate(ax,ay);ctx.transform(dx/L,dy/L,ox,oy,0,0);while(left>0){const sw=Math.min(left,iw-u);ctx.drawImage(im,u,0,sw,im.naturalHeight,du*k,-26,sw*k,BAND);du+=sw;left-=sw;u=(u+sw)%iw;}u=(u-10/k+iw*4)%iw;ctx.restore();}}
/* the sea against the cliff: the cliff's edge points, splashes where the surf breaks at its foot, swells rolling in, and the sound of the waves */
let UH_EDGE=null,UH_SURF=null,UHWT=3;const UHSPL=[];
function uhEdge(){if(UH_EDGE)return UH_EDGE;const pts=splinePts(UH_PLAT.slice(1,-1).reverse().map(([x,y])=>[x+UHX,y+UHY]),14),out=[];for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1;out.push({x:ax,y:ay,nx:-dy/L,ny:dx/L});}return UH_EDGE=out;}   /* (nx,ny) points out to sea, as in drawUHCliff */
function uhSurfPts(){const out=[];for(const e of uhEdge())for(const f of [.68,.82]){const x=e.x+e.nx*230*f,y=e.y+e.ny*230*f;if(!uhFree(x,y)&&Math.abs(x-(UHX+UH_DOCK.x))>UH_DOCK.w*.5+70)out.push([x,y]);}return out;}   /* no surf splashes over the boat dock (the designer's call) */
function uhSeaNear(){if(!inUH()||SCENE!=='thorn')return 0;let b=1e9;for(const e of uhEdge())b=Math.min(b,Math.hypot(lum.x-e.x,lum.y-e.y));return Math.max(0,Math.min(1,1-(b-120)/1100));}
function drawUHSwells(){const E=uhEdge();ctx.save();ctx.lineCap='round';for(let k=0;k<6;k++){const q=((T*.045+k/6)%1),d=980-q*780,a=Math.sin(q*Math.PI)*.34;if(a<.02)continue;   /* long swells rolling in toward the cliff */
    ctx.strokeStyle=`rgba(236,246,250,${a.toFixed(3)})`;ctx.lineWidth=2.4+q*2.2;for(let i=0;i<E.length-1;i++){const e=E[i],n=E[i+1],br=Math.sin(i*1.7+k*2.3+T*.4);if(br<-.15)continue;ctx.beginPath();ctx.moveTo(e.x+e.nx*d,e.y+e.ny*d+Math.sin(i+T)*4);ctx.lineTo(n.x+n.nx*d,n.y+n.ny*d+Math.sin(i+1+T)*4);ctx.stroke();}}ctx.restore();}
function uhPlatPath(){ctx.beginPath();UH_PLAT.forEach(([x,y],i)=>i?ctx.lineTo(UHX+x,UHY+y):ctx.moveTo(UHX+x,UHY+y));ctx.closePath();}
function drawUHGround(x0,y0,x1,y1){if(x1<UHX-300)return;const gx=Math.max(x0,UHX-300);
  ctx.save();ctx.fillStyle=waterPattern(ctx,'water_tile',.6)||'#4d8aa0';ctx.fillRect(gx,y0,x1-gx,y1-y0);ctx.restore();   /* the sea */
  drawUHSwells();
  {ctx.save();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1.5;for(let i=0;i<40;i++){const x=UHX+2400+UHH_(i,91)*1500,y=UHY+UHH_(i,92)*UHH,q=(T*.3+UHH_(i,93))%1;ctx.globalAlpha=Math.sin(q*Math.PI)*.6;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+14,y+1);ctx.stroke();}ctx.restore();}   /* glints on the water */
  /* the ship's shadow, and the dock's posts' shadows */
  {ctx.save();ctx.fillStyle='rgba(16,34,44,.16)';ctx.beginPath();ctx.ellipse(UHX+UH_SHIP.x+24,UHY+UH_SHIP.y+24,UH_SHIP.len*.17,UH_SHIP.len*.44,0,0,TAU);ctx.fill();ctx.restore();}
  /* the plateau: grass, then the streets */
  ctx.save();uhPlatPath();ctx.clip();drawGround(gx,y0,x1,y1);const C=uhCobbles();if(C)ctx.drawImage(C.c,UHX+C.x0,UHY+C.y0,C.c.width/C.K,C.c.height/C.K);ctx.restore();
  ctx.save();ctx.beginPath();ctx.rect(UHX-500,UHY-500,UHW+1000,UHH+1000);UH_LANE.forEach(([x,y],i)=>i?ctx.lineTo(UHX+x,UHY+y):ctx.moveTo(UHX+x,UHY+y));ctx.closePath();ctx.clip('evenodd');drawUHCliff();ctx.restore();   /* no cliff lip across the lane to the steps */
  /* the steps down to the ticket office: stone treads */
  {const [a,b]=UH_STEPS,ax=UHX+a[0],ay=UHY+a[1],bx=UHX+b[0],by=UHY+b[1],im=IMG.harbor_steps;if(ready(im)){const A=[233,130],B=[803,520],k=Math.hypot(bx-ax,by-ay)/Math.hypot(B[0]-A[0],B[1]-A[1]),rot=Math.atan2(by-ay,bx-ax)-Math.atan2(B[1]-A[1],B[0]-A[0]);   /* the designer's stone steps down the bank, laid so their top step meets the street and their foot the rock below */
    ctx.save();ctx.beginPath();ctx.rect(UHX-500,UHY-500,UHW+1000,UHH+1000);UH_PLAT.slice().reverse().forEach(([x,y],i)=>i?ctx.lineTo(UHX+x,UHY+y):ctx.moveTo(UHX+x,UHY+y));ctx.closePath();ctx.clip('evenodd');   /* only below the cliff's top edge: the steps start where the grass ends */
    ctx.translate(ax,ay);ctx.rotate(rot);ctx.scale(k,k);ctx.drawImage(im,-A[0],-A[1]);ctx.restore();
    {const nx=-.86,ny=-.51,X0=UHX+2331,Y0=UHY+1088;for(const sd of [14,28,42,56]){ctx.save();ctx.beginPath();UH_LANE.forEach(([x,y],i)=>i?ctx.lineTo(UHX+x,UHY+y):ctx.moveTo(UHX+x,UHY+y));ctx.closePath();ctx.clip();   /* the top steps fade softly up into the cobbled lane, no hard seam at the cliff's edge */
      ctx.beginPath();ctx.moveTo(X0+ny*900-nx*60,Y0-nx*900-ny*60);ctx.lineTo(X0-ny*900-nx*60,Y0+nx*900-ny*60);ctx.lineTo(X0-ny*900+nx*sd,Y0+nx*900+ny*sd);ctx.lineTo(X0+ny*900+nx*sd,Y0-nx*900+ny*sd);ctx.closePath();ctx.clip();
      ctx.globalAlpha=.26;ctx.translate(ax,ay);ctx.rotate(rot);ctx.scale(k,k);ctx.drawImage(im,-A[0],-A[1]);ctx.restore();}}}}
  {const im=IMG.harbor_boathouse;if(ready(im)){const w=UH_BOAT.w,h=w*im.naturalHeight/im.naturalWidth;ctx.drawImage(im,UHX+UH_BOAT.x-w/2,UHY+UH_BOAT.y-h,w,h);}}   /* the ticket office is part of the ground: everyone walks on top of its rock and jetty */
  if(!UHLAND)UHLAND=[buildPath(UH_LAND_A.map(([x,y])=>[x+UHX,y+UHY]),125,2.3),buildPath(UH_LAND_B.map(([x,y])=>[x+UHX,y+UHY]),105,4.7),buildPath(UH_LAND_LINK.slice(1).map(([x,y])=>[x+UHX,y+UHY]),110,6.1)];for(const P_ of UHLAND){if(P_.bake&&!P_.rock){uhRockTone(P_.bake.c);P_.rock=1;}drawPath(P_,x0,x1);}
  if(!UHLANDP)UHLANDP=uhBakeLand();if(UHLANDP)ctx.drawImage(UHLANDP.c,UHX+UHLANDP.x,UHY+UHLANDP.y);   /* the filled-in rocky ground between the ticket office and the dock */
  /* the dock: the designer's plank dock, laid end to end */
  {const im=IMG.harbor_dock_straight;if(ready(im)){const w=UH_DOCK.w,h=w*im.naturalHeight/im.naturalWidth;for(let y=UH_DOCK.y0;y<UH_DOCK.y1;y+=h-2){if(UHY+y>y1||UHY+y+h<y0)continue;ctx.drawImage(im,UHX+UH_DOCK.x-w/2,UHY+y,w,h);}}}
  /* the ship, moored alongside the dock, bow to the north */
  {const im=IMG.harbor_ship_top;if(ready(im)){const L=UH_SHIP.len,wd=L*im.naturalHeight/im.naturalWidth,bob=Math.sin(T*.8)*3;ctx.save();ctx.translate(UHX+UH_SHIP.x,UHY+UH_SHIP.y+bob);ctx.rotate(-Math.PI/2);ctx.rotate(Math.sin(T*.6)*.004);ctx.drawImage(im,-L/2,-wd/2,L,wd);ctx.restore();
    ctx.save();ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=2;for(let k=0;k<2;k++){const q=(T*.25+k/2)%1;ctx.globalAlpha=(1-q)*.5;ctx.beginPath();ctx.ellipse(UHX+UH_SHIP.x,UHY+UH_SHIP.y,wd*.5+8+q*30,L*.5+8+q*30,0,0,TAU);ctx.stroke();}ctx.restore();}}}   /* ripples round the hull */
/* gulls over the harbour */
const UHGULLS=[];let UHGCRY=4;let UHCRK=2,UHBELL=5;
function uhDockNear(){const lx=lum.x-UHX,ly=lum.y-UHY;if(ly<300)return 0;return clamp(1-(Math.abs(lx-UH_DOCK.x)-80)/320,0,1);}   /* 1 on the boat dock, fading out across the landing */
function drawUHFx(){if(!inUH()||SCENE!=='thorn')return;ctx.save();
  if(!UHGULLS.length)for(let i=0;i<6;i++)UHGULLS.push({cx:2600+UHH_(i,141)*900,cy:200+UHH_(i,142)*2000,rx:120+UHH_(i,143)*200,ry:30+UHH_(i,144)*50,w:(.16+UHH_(i,145)*.16)*(i%2?1:-1),ph:UHH_(i,146)*TAU,s:.34+UHH_(i,147)*.16,spr:BIRD_SPR[i%BIRD_SPR.length],flap:0});
  const dt=1/60;for(const g of UHGULLS){g.ph+=g.w*dt;g.flap+=dt*(Math.sin(g.ph*3)>0?7:1.5);const x=UHX+g.cx+Math.cos(g.ph)*g.rx,y=UHY+g.cy+Math.sin(g.ph)*g.ry,dir=-Math.sin(g.ph)*Math.sign(g.w)>0?1:-1,[idx,native]=g.spr,im=seabirdImg(idx);if(!im)continue;
    const w=im.width*g.s,h=im.height*g.s,beat=Math.sin(g.flap);ctx.save();ctx.globalAlpha=.92;ctx.translate(x,y+beat);ctx.rotate(Math.sin(g.ph)*.18*dir);if(dir!==native)ctx.scale(-1,1);ctx.scale(1,.85+.15*beat);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();}
  {const dk=uhDockNear(),q=!BATTLE.on&&!DLG.active;   /* the sound of the harbor: gulls everywhere, more of them and creaking timbers out on the docks, and a distant bell on the swell */
   UHGCRY-=dt;if(UHGCRY<=0){UHGCRY=dk>.5?1.8+Math.random()*3.2:6+Math.random()*10;if(q)try{sfxGull(dk>.5?.8+Math.random()*.5:1);if(dk>.5&&Math.random()<.4)setTimeout(()=>{try{sfxGull(.5);}catch(e){}},500+Math.random()*700);}catch(e){}}
   if(dk>.25){UHCRK-=dt;if(UHCRK<=0){UHCRK=2.2+Math.random()*4;if(q)try{sfxCreak(dk);}catch(e){}}}
   UHBELL-=dt;if(UHBELL<=0){UHBELL=13+Math.random()*12;if(!BATTLE.on)try{sfxHarborBell(.35+.65*Math.max(dk,uhSeaNear()));}catch(e){}}}
  {const vw=W/zoom,vh=H/zoom,x0=cam.x-vw/2-40,x1=cam.x+vw/2+40,y0=cam.y-vh/2-40,y1=cam.y+vh/2+40;if(!UH_SURF)UH_SURF=uhSurfPts();   /* splashes where the surf breaks against the foot of the cliff */
    for(const [x,y] of UH_SURF){if(x<x0||x>x1||y<y0||y>y1||Math.random()>.0035)continue;const sx=x+rnd(-14,14),sy=y+rnd(-6,6),n=Math.random()*3|0;UHSPL.push({k:'ring',x:sx,y:sy,t:0,life:1.6});for(let j=0;j<n;j++)UHSPL.push({k:'drop',x:sx+rnd(-5,5),y:sy,z:0,vx:rnd(-25,25),vz:rnd(50,95),t:0,life:rnd(.5,.75),r:rnd(2,3.4)});}   /* gentle lapping, not crashing (the designer's call) */
    for(let i=UHSPL.length-1;i>=0;i--){const p=UHSPL[i];p.t+=dt;if(p.t>=p.life){UHSPL.splice(i,1);continue;}const q=p.t/p.life;
      if(p.k==='ring'){drawGlow(ctx,p.x,p.y-6,26+18*q,'235,245,250',.14*(1-q));ctx.strokeStyle=`rgba(240,248,252,${(.32*(1-q)).toFixed(3)})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y,12+30*q,(12+30*q)*.38,0,0,TAU);ctx.stroke();}
      else{p.x+=p.vx*dt;p.vz-=330*dt;p.z+=p.vz*dt;if(p.z<0)p.z=0;ctx.fillStyle=`rgba(245,250,255,${(.5*(1-q*q)).toFixed(3)})`;ctx.beginPath();ctx.arc(p.x,p.y-p.z,p.r,0,TAU);ctx.fill();}}
    UHWT-=dt;if(UHWT<=0){UHWT=6+Math.random()*4;const v=uhSeaNear();if(v>0&&!BATTLE.on)try{sfxWave(v*.6);}catch(e){}}}   /* a soft wave every several seconds, louder nearer the cliff */
  {const tg=uhNight()?1:0;UHN.a+=(tg-UHN.a)*Math.min(1,dt*.45);if(Math.abs(tg-UHN.a)<.005)UHN.a=tg;   /* dusk falls over a few seconds once the day's talks are done */
   if(UHN.a>.01){const vw=W/zoom,vh=H/zoom;ctx.globalAlpha=1;ctx.fillStyle=`rgba(14,20,52,${(.62*UHN.a).toFixed(3)})`;ctx.fillRect(cam.x-vw/2-60,cam.y-vh/2-60,vw+120,vh+120);
     ctx.globalCompositeOperation='lighter';for(const b of UH_B){const W_=UH_WIN[b.img];if(!W_)continue;const h=uhBH(b),x0=UHX+b.cx-b.w/2,y0=UHY+b.by-h;
       W_.forEach(([fx,fy,rx,ry,lamp],i)=>{const x=x0+(b.flip?1-fx:fx)*b.w,y=y0+fy*h,fl=.85+.15*Math.sin(T*(1.3+i*.37)+b.cx)*Math.sin(T*.7+i),a=UHN.a*fl*(lamp?1.4:1);
         const hw=rx*b.w,hh=ry*h,r=Math.min(hw,hh);drawGlow(ctx,x,y,Math.max(hw,hh)*2,'255,176,92',.05*a);ctx.fillStyle=`rgba(255,190,110,${(.32*a).toFixed(3)})`;ctx.beginPath();   /* the pane's own shape: arched windows, the lighthouse's square lantern glass */
         if(lamp)ctx.rect(x-hw,y-hh,hw*2,hh*2);else{ctx.moveTo(x-hw,y+hh);ctx.lineTo(x-hw,y-hh+r);ctx.arc(x,y-hh+r,hw,Math.PI,0);ctx.lineTo(x+hw,y+hh);ctx.closePath();}ctx.fill();});}
     ctx.globalCompositeOperation='source-over';}}   /* a low, warm glow from the houses' windows (and the lighthouse lamp), flickering a little like candlelight */
  ctx.restore();}
function drawUHTitle(){if(!inUH()||UHT.t>=4.5||SCENE!=='thorn')return;UHT.t+=1/60;const a=Math.min(1,UHT.t*1.5,(4.5-UHT.t)*1.2);ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=a;ctx.textAlign='center';
  ctx.fillStyle='rgba(20,16,12,.55)';ctx.fillRect(0,H*.3-40,W,80);ctx.fillStyle='#f6ecd8';ctx.font=`600 ${Math.round(Math.min(30,W/13))}px Georgia,serif`;ctx.fillText('Undara Harbor',W/2,H*.3+10);ctx.restore();}
function uhCam(vw,vh){cam.x=vw>=UHW?UHX+UHW/2:clamp(cam.x,UHX+vw/2,UHX+UHW-vw/2);cam.y=vh>=UHH+100?UHY+UHH/2-50:clamp(cam.y,UHY-100+vh/2,UHY+UHH-vh/2);}
/* in from Misty Shores, at the middle of the plateau's south side */
function enterUH(){SCENE='thorn';UHN.a=uhNight()?1:0;lum.x=UHX+UH_IN.x;lum.y=UHY+UH_IN.y-90;lum.face=1;lum.dir='up';lum.state='idle';lum.vx=lum.vy=0;cam.x=lum.x;cam.y=lum.y-50;THORN.t=99;UHT.t=0;if(typeof resetAmrFollow==='function')resetAmrFollow();if(typeof uhArrive==='function')uhArrive();}
const uhInside=b=>uhInsideGo(b.id);   /* the interiors are in 26r */
THINT.push({get x(){return UHX+UH_IN.x;},get y(){return UHY+UH_IN.y;},get reach(){return inUH()?90:-1;},door:true,onInteract:()=>uhNight()?uhGuardTalk():goScene(()=>enterMS('top'))},   /* back to Misty Shores */
  {get x(){return UHX+UH_BOATDOOR[0];},get y(){return UHY+UH_BOATDOOR[1]+14;},get reach(){return inUH()?80:-1;},door:true,onInteract:()=>uhInsideGo('boat')});
THINT.push({get x(){return UHX+uhWalker().x;},get y(){return UHY+uhWalker().y+10;},get reach(){return inUH()&&!uhNight()?85:-1;},onInteract:uhFolkTalk});   /* the townsperson on the avenue */
for(const f of UH_FWALK)THINT.push({get x(){return UHX+uhFWalk(f).x;},get y(){return UHY+uhFWalk(f).y+10;},get reach(){return inUH()&&!uhNight()?85:-1;},onInteract:()=>{f.talk=1;const L=f.lines[f.i++%f.lines.length];talk(L.map(l=>[f.name,l]));}});
for(const b of UH_B)THINT.push({get x(){return UHX+uhDoorX(b);},get y(){return UHY+uhDoorY(b)+8;},get reach(){return inUH()?80:-1;},door:true,onInteract:()=>uhInside(b)});
