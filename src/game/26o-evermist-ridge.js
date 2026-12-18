/* ---------- Chapter 3: Evermist Ridge, the path down from the gobo fortress ----------
   Laid out from the designer's sketch (art/hq/sketch_falls_path.jpg). The rope ladder in the throne room (room 52) comes out at a door
   high on the mountain in the top-left corner. A ledge path (about as wide as the Coastal Breezeway's) runs right between mountain rock,
   passes behind a waterfall, turns back at the right edge (sky and the far sea beyond the cliff), passes behind the same waterfall a
   second time, turns again at the left and runs down through the forest to a door in the bottom-right corner (the next map, still to
   come). The waterfall falls into a pond whose river runs east. Up on the ledges the party keep to the path and no foes roam; lower
   down, by the pond, they can walk off the path among the trees below the pond and the river (neither can be waded). Fishermen by
   the pond, berry bushes, forest foes. Winkl leaves the fortress with the party, thanks them and runs off down the path.
   Built as another region of the Stranglethorn world, east of the Verdant Forest. Placeholder lines. */
const ERX=VFX+3700,ERY=500,ERW=3300,ERH=3500,ERT={t:99},ERS={nib:0,t:0};
const inER=()=>lum.x>ERX-300;
const ERH_=(a,b)=>hash(a,b,7717);
const ER_PR=70,ER_EDGE=3000,ER_SEAB=1760,ER_HZ=380;   /* walkable half width of the path; the cliff edge on the right (sky and sea beyond, down to ER_SEAB); the far horizon */
/* the path: ledge 1 left to right, the turn at the cliff edge, ledge 2 back to the left, the turn, then down through the forest */
const ER_CTRL=[[40,470],[700,480],[1400,500],[2100,525],[2550,560],[2800,625],[2905,775],[2830,915],[2600,975],[2100,1010],[1500,1070],[1000,1160],[620,1270],[410,1400],[350,1550],[460,1700],[800,1880],[1300,2150],[1800,2450],[2300,2780],[2700,3080],[2970,3300]];
const ER_P3I=15;   /* where the last stretch (down through the forest) begins in ER_CTRL */
const ER_PTS=splinePts(ER_CTRL.map(([x,y])=>[x+ERX,y+ERY]),18);let ERPATH=null;
const ER_GRASS_END=1220;let ER_GRASSP=null;   /* the grass runs to here along ledge 1; the dirt path starts beyond it */
const ER_IN={x:250,y:452},ER_OUT={x:2790,y:3150};   /* the door back into the fortress; the way on to Misty Shores: the lower end of the path through the forest (the designer's circled area), reached anywhere within ER_OUTR of it */
const ER_OUTR=190;
const ER_FALL={x:1500,w:170},ER_LAKE={x:1520,y:1560,rx:300,ry:150},ER_RW=46;   /* the falls, the pond under them, half the river's width */
const ER_RIVL=[[1760,1585],[2100,1680],[2450,1790],[2800,1880],[3150,1960],[3500,2020]];
const ER_RIV=splinePts(ER_RIVL.map(([x,y])=>[x+ERX,y+ERY]),18);
const erInterp=(L,lx)=>{if(lx<=L[0][0])return L[0][1];for(let i=0;i<L.length-1;i++){const [ax,ay]=L[i],[bx,by]=L[i+1];if(lx<=bx)return ay+(by-ay)*(lx-ax)/(bx-ax);}return L[L.length-1][1];};
const erP3Y=lx=>erInterp(ER_CTRL.slice(ER_P3I),lx),erRivY=lx=>erInterp(ER_RIVL,lx);
const erLedgeY=(lx,which)=>erInterp(which===1?ER_CTRL.slice(0,5):ER_CTRL.slice(8,14).slice().reverse(),lx);   /* the middle of ledge 1 or ledge 2 at x */
/* the right edge of the path where it turns at the left and runs down, between two heights (map coords): rock faces in front of it stop here */
function erTurnRight(y0,y1){let m=-1e9;for(const [px,py] of ER_PTS){const x=px-ERX,y=py-ERY;if(x<1100&&y>1150&&y>=y0-40&&y<=y1+40)m=Math.max(m,x+ER_PR+24);}return m;}
/* the highest back edge of the path below a height, between two x's (map coords): a rock face behind it must stand above this */
function erLowerTop(x0,x1,ymin){let m=1e9;for(const [px,py] of ER_PTS){const x=px-ERX,y=py-ERY;if(x>=x0&&x<=x1&&y>ymin+20)m=Math.min(m,y-ER_PR-8);}return m;}
function erPathD(x,y){let b=1e9;for(let i=0;i<ER_PTS.length-1;i++){const a=ER_PTS[i],c=ER_PTS[i+1];if(Math.abs(a[1]-y)>b+30&&Math.abs(c[1]-y)>b+30)continue;b=Math.min(b,segDist(x,y,a,c));}return b;}
/* past the path's outer edge round the right-hand turn there is nothing but sky and the sea far below (the designer's line): the region, in local coords */
let ERSEA=null,ERSEAP=null;
function erSeaPoly(){if(ERSEA)return ERSEA;const C=[2620,780],D=ER_PR+16,out=[];let started=0;
  for(let i=1;i<ER_PTS.length-1;i++){const lx=ER_PTS[i][0]-ERX,ly=ER_PTS[i][1]-ERY;if(!started){if(lx<2400)continue;started=1;}else if(ly>800&&lx<2640)break;
    const a=ER_PTS[i-1],b=ER_PTS[i+1],dl=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let nx=-(b[1]-a[1])/dl,ny=(b[0]-a[0])/dl;if(nx*(lx-C[0])+ny*(ly-C[1])<0){nx=-nx;ny=-ny;}out.push([lx+nx*D,ly+ny*D]);}
  let ai=0;out.forEach((q,i)=>{if(q[0]>out[ai][0])ai=i;});const [ax,ay]=out[ai];ERSEAOUT=out;
  /* under the path's tip the mountain drops into the sea: a cliff face whose right side falls straight from the tip, then flares out as it goes down (the designer's line) */
  ERCLIFF=[[ax,ay],[ax+4,ay+70],[ax-6,ay+250],[ax+30,ay+400],[ax+110,ay+590],[ax+210,ay+790],[ax+280,ER_SEAB]];
  ERUNDER=[...out.slice(ai),[out[out.length-1][0],ER_SEAB],...ERCLIFF.slice().reverse()];   /* the cliff face's whole area, below the path */
  /* above ledge 1 the mountain ends in a slope down to the path's edge near the tip (the designer's line): sky past it */
  let mi=0;out.forEach((q,i)=>{if(i<ai&&q[0]<=2830)mi=i;});
  ERLIPI=mi;ERSEA=[[2530,-700],[ERW+1000,-700],[ERW+1000,ER_SEAB],...ERCLIFF.slice().reverse(),...out.slice(mi,ai).reverse(),[2700,330],[2600,100]];return ERSEA;}
let ERLIPI=0,ERSEAOUT=null,ERCLIFF=null,ERUNDER=null;
const erUnder=(lx,ly)=>{erSeaPoly();return inPoly(lx,ly,ERUNDER);};
const erInSea=(lx,ly)=>inPoly(lx,ly,erSeaPoly());
function erSeaPath(){if(!ERSEAP){ERSEAP=new Path2D();erSeaPoly().forEach(([x,y],i)=>i?ERSEAP.lineTo(ERX+x,ERY+y):ERSEAP.moveTo(ERX+x,ERY+y));ERSEAP.closePath();}return ERSEAP;}
/* small grey stones along the river's banks and in its shallows, and round the pond (washed grey, like the Verdant Forest's) */
const ER_STONES=(()=>{const out=[],H=(a,b)=>ERH_(a,b);for(let i=2;i<ER_RIV.length-2;i+=2){if(H(i,181)>.7)continue;const [ax,ay]=ER_RIV[i],[bx,by]=ER_RIV[i+1],d=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/d,ny=(bx-ax)/d,side=H(i,182)<.5?-1:1,inw=H(i,183)<.3,o=ER_RW*(inw?H(i,184)*.7:1+H(i,184)*.3)*side;
    out.push({x:ax+nx*o,y:ay+ny*o,s:inw?11+H(i,185)*8:13+H(i,185)*16,img:['crockegg','crockpile','crockheap'][Math.floor(H(i,186)*3)],inw,flip:H(i,187)<.5});}
  for(let i=0;i<22;i++){const a=i/22*TAU+H(i,188)*.2;if(Math.sin(a)<-.55)continue;out.push({x:ERX+ER_LAKE.x+Math.cos(a)*(ER_LAKE.rx+8+H(i,189)*14),y:ERY+ER_LAKE.y+Math.sin(a)*(ER_LAKE.ry+6+H(i,189)*10),s:12+H(i,190)*16,img:['crockegg','crockpile','crockheap'][Math.floor(H(i,191)*3)],inw:0,flip:H(i,192)<.5});}
  return out;})();
function drawERStones(x0,y0,x1,y1){for(const st of ER_STONES){if(st.x<x0-60||st.x>x1+60||st.y<y0-60||st.y>y1+60)continue;const im=mtImg(st.img);if(!im)continue;const w=st.s*1.5,h=w*im.height/im.width;ctx.save();ctx.globalAlpha=st.inw?.8:.92;
    if(st.inw){const q=(T*.8+st.x*.01)%1;ctx.strokeStyle=`rgba(235,248,250,${.5-q*.35})`;ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(st.x+q*6,st.y,w*(.6+q*.25),w*(.2+q*.08),0,0,TAU);ctx.stroke();}   /* a little wake round stones in the water */
    ctx.translate(st.x,st.y);if(st.flip)ctx.scale(-1,1);ctx.drawImage(im,-w/2,-h+h*.12,w,h);ctx.restore();}}
const erRivD=(x,y)=>{let b=1e9;for(let i=0;i<ER_RIV.length-1;i++)b=Math.min(b,segDist(x,y,ER_RIV[i],ER_RIV[i+1]));return b;};
const erInLake=(lx,ly,m)=>((lx-ER_LAKE.x)/(ER_LAKE.rx+m))**2+((ly-ER_LAKE.y)/(ER_LAKE.ry+m*.7))**2<1;
/* the open ground lower down: below the pond and the river, never in the water; the crags below the path in the bottom-left stay closed */
function erOpen(lx,ly){if(ly<1600||lx<560||lx>ERW-50||ly>ERH-50)return false;
  if(lx<1650&&ly>erP3Y(lx)+90)return false;
  if(lx>ER_EDGE-40&&ly<ER_SEAB+20)return false;
  if(lx>1760&&ly<erRivY(lx)+ER_RW+24)return false;   /* the river, and the woods north of it */
  if(erInLake(lx,ly,26))return false;
  return true;}
const ER_TRUNKS=[],ER_TREES=[],ER_SHRUBS=[],ER_SOLID=[];   /* ER_SOLID: [lx, ly, rx, ry] for rocks and the fishermen */
/* fishermen by the pond (the designer's townsman sheet, recoloured); the fish row faces right */
/* the Kappa (Chapter 3, not placed yet): the designer's sheet, cut from the paper: down 6, up 5, side walk 5 and run 6 facing right (the up, side and run rows
   were drawn smaller on the sheet and are scaled to the front row); cells bottom-aligned at the feet. Also the painting kappa_hd and the portrait face_kappa */
C1ATL.kappa={"cw":200,"ch":262,"rows":{"down":[0,6],"up":[1,5],"side":[2,5],"run":[3,6]}};
const ER_FISH=[{x:1180,y:1612,look:'rose',face:1,off:0,lines:[["The fish have been biting like mad since all that rain."],["Undara Harbor? Just keep to the path. You'll smell the salt long before you see the sea."]]},
  {x:1830,y:1712,look:'teal',face:-1,off:5,lines:[["Mind your step up on the ridge. The mist never lifts up there."],["That's why we call it Evermist. The falls keep it wet all year round."],["And mind the Kappa. Folk say it shows itself on the trails behind the waterfalls, if you stand still long enough."]]},
  {x:2400,y:1862,look:'moss',face:-1,off:9,lines:[["A little green fellow came tearing down the path a while ago."],["Never seen anything run so fast in my life!"],["The Kappa? Oh, it's real. Stand still on the trail behind the falls and you might just see it."]]}];
for(const f of ER_FISH)ER_SOLID.push([f.x,f.y-4,30,14]);
/* old evergreens in clumps on the open ground, the path, the water and the fishermen kept clear */
{const field=(x,y)=>Math.sin(x*.0047+.4)*Math.cos(y*.0041-1.2)+.6*Math.sin((x+y)*.0057+1.1)+.4*Math.cos((x-y)*.0052);let k=0;
  for(let gy=1640;gy<ERH;gy+=118)for(let gx=600;gx<ERW-40;gx+=128){k++;const lx=gx+(ERH_(k,1)-.5)*60,ly=gy+(ERH_(k,2)-.5)*50,x=lx+ERX,y=ly+ERY;
    if(!erOpen(lx,ly)||erPathD(x,y)<170||ER_FISH.some(f=>Math.hypot(f.x-lx,(f.y-ly)*1.3)<190)||erInLake(lx,ly,120)||Math.abs(lx-ER_LAKE.x)<560&&ly<ER_LAKE.y+560||lx>1700&&erRivD(x,y)<ER_RW+110)continue;const f=field(lx,ly);   /* the pond and its fishermen stay in view */
    if(f>.25&&ERH_(k,3)<.6){const [img,w]=HTREES[Math.floor(ERH_(k,4)*HTREES.length)];ER_TRUNKS.push([lx,ly]);ER_TREES.push({lx,ly,img,w:w*1.6*(.75+ERH_(k,5)*.35),flip:ERH_(k,6)<.5,solid:1});}
    else if(f>-.1&&ERH_(k,7)<.2)ER_SHRUBS.push({lx,ly,k:[1,3,10,5][Math.floor(ERH_(k,8)*4)],s:.75+ERH_(k,9)*.3,flip:ERH_(k,10)<.5});}}
const erNearTree=(lx,ly)=>{let b=1e9;for(const [tx,ty] of ER_TRUNKS)b=Math.min(b,Math.hypot(lx-tx,(ly-ty)*1.4));return b;};
/* berry bushes to forage on the open ground */
const ER_FORAGE=[[900,1720,6],[1300,1880,0],[1700,2000,4],[2150,2150,6],[2700,2250,0],[2250,3150,4],[2700,2900,6],[1900,2800,0],[1350,2040,'dry'],[2457,3036,'dry'],[1666,2300,'mint'],[2910,2380,'mint']]
  .map(([x,y,k])=>dryF({x:x+ERX,y:y+ERY,k,id:FORAGE_MAP[k],n:2,picked:0}));
for(const f of ER_FORAGE){if(f.dry)continue;let best=null;   /* the dried and moonmint bushes are placed by hand */ for(let r=0;r<360&&!best;r+=12)for(let a=0;a<TAU;a+=TAU/24){const x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r,lx=x-ERX,ly=y-ERY;if(!erOpen(lx,ly)||erPathD(x,y)<120||erNearTree(lx,ly)<70||erInLake(lx,ly,60)||ER_FISH.some(q=>Math.hypot(q.x-lx,q.y-ly)<120))continue;best=[x,y];break;}if(best)[f.x,f.y]=best;}
function erFree(x,y){const lx=x-ERX,ly=y-ERY;if(erInSea(lx,ly))return false;if(ly<760&&lx<175)return false;   /* the rock wall on the left of the top ledge */
  if(lx<20||lx>ERW-20||ly<380||ly>ERH-30)return false;
  if(erPathD(x,y)<ER_PR)return true;   /* the path, all the way down */
  if(!erOpen(lx,ly))return false;
  for(const [tx,ty] of ER_TRUNKS)if(Math.abs(lx-tx)<44&&ly-ty<18&&ty-ly<26)return false;
  for(const f of ER_FORAGE)if(((x-f.x)/40)**2+((y-f.y)/18)**2<1)return false;
  for(const [cx,cy,rx,ry] of ER_SOLID)if(((lx-cx)/rx)**2+((ly-cy)/ry)**2<1)return false;
  if(CH>=3&&KST.st<6&&((lx-KST.x)/56)**2+((ly-KST.y)/20)**2<1)return false;   /* the stone Kappa */
  return true;}
/* scenery */
const ER_ROCKS=['crockspire','crockheap','crockpile','crockegg'],ER_PINES=[['htwist',250],['hfir',240],['htwist',230],['hfir',220]];
const ER_SNOOZE=[[480,-30],[790,40],[1060,-20]];   /* Snoozecap patches on the grassy top (scenery: the jar was used up in the fortress) */
const erNearFall=lx=>Math.abs(lx-ER_FALL.x)<ER_FALL.w/2+150;
function erProps(P){const X=x=>x+ERX,Y=y=>y+ERY,P0=P.length;
  /* the mountain above ledge 1 */
  for(let x=-300;x+590<=ER_EDGE-30;x+=640)P.push({t:'mt',img:'worldbind_cliff',x:X(x),y:Y(erLedgeY(Math.max(40,x),1)-ER_PR-14),noSh:1,w:1180,erClip:1,flip:(Math.round((x+300)/640))%2===1,solid:1});   /* drawn over the grass band so its own ragged foot edges the grass; no foot shadow on the grass */
  /* the rock face between the ledges, sized so it never reaches up over ledge 1; it stops either side of the falls */
  const face=(x,top,base,k,avoid,cap)=>{let b=base,r=0;if(cap)b=Math.min(b,erLowerTop(x-260,x+260,top));while(b-top>80&&r<4){const h=Math.min(300,b-top),w=h*940/400;let cx=x+(ERH_(x,k+r)-.5)*60;if(cap&&b>erLowerTop(cx-w/2,cx+w/2,top)){b-=20;continue;}if(avoid){const m=erTurnRight(b-h,b);if(cx-w/2<m)cx=m+w/2;}P.push({t:'mt',img:'worldbind_cliff',x:X(cx),y:Y(b),w,flip:ERH_(x,k+r+9)<.5,solid:1,erClip:1});b-=h*.78;r++;}};   /* stacked rows of rock face fill the drop from one level to the next */
  for(let x=80;x<2700;x+=230){if(erNearFall(x))continue;face(x,erLedgeY(x,1)+ER_PR+16,erLedgeY(x,2)-ER_PR-8,1,0,1);}   /* never deeper than the path below it, where it turns down on the left */
  /* twisted pines along the back of ledge 2 on the right, as in the sketch */
  for(let x=1800;x<2650;x+=150){if(erNearFall(x))continue;const [img,w]=ER_PINES[Math.floor(ERH_(x,3)*4)];P.push({t:'tree',img,x:X(x+(ERH_(x,4)-.5)*50),y:Y(erLedgeY(x,2)-ER_PR-12),w:w*.7,flip:ERH_(x,5)<.5,base:.95});}
  /* the drop below ledge 2: a rock face from the path's front edge down to the forest (not under the falls) */
  for(let x=640;x<2700;x+=240){if(erNearFall(x))continue;face(x,erLedgeY(x,2)+ER_PR+14,x<1300?Math.min(1560,erP3Y(x)-ER_PR-30):1470,20,1);}   /* kept clear of the path where it turns down on the left, so nobody walks behind the rock */
  /* big old trees and brush along the foot of the cliff under the path's tip (and up its left side), so its straight edges never show */
  {erSeaPoly();const xl=ERSEAOUT[ERSEAOUT.length-1][0],xr=ERCLIFF[ERCLIFF.length-1][0];
   for(let x=xl-40,k=0;x<xr+40;x+=95+ERH_(k,151)*50,k++){const [img,w]=HTREES[Math.floor(ERH_(k,152)*HTREES.length)];P.push({t:'tree',img,x:X(x),y:Y(ER_SEAB+18+ERH_(k,153)*40),w:w*(1.25+ERH_(k,154)*.35),flip:ERH_(k,155)<.5,base:.95,keepER:1});
     const sk=Math.floor(ERH_(k,156)*SHR.length);P.push({t:'shrub',k:sk,x:X(x+45),y:Y(ER_SEAB+40+ERH_(k,157)*24),s:SHR[sk].s*(.8+ERH_(k,158)*.3),flip:ERH_(k,159)<.5,ph:x*.01,keepER:1});}
   for(let y=1180,k=0;y<ER_SEAB;y+=105,k++){const [img,w]=HTREES[Math.floor(ERH_(k,161)*HTREES.length)];P.push({t:'tree',img,x:X(xl-25+(ERH_(k,162)-.5)*40),y:Y(y),w:w*(1.15+ERH_(k,163)*.3),flip:ERH_(k,164)<.5,base:.95,keepER:1});}}
  /* tall grass along both banks of the river */
  for(let i=2;i<ER_RIV.length-1;i++){const [ax,ay]=ER_RIV[i],[bx,by]=ER_RIV[i+1],d=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/d,ny=(bx-ax)/d;
    for(const sd of [-1,1]){if(ERH_(i*2+sd,171)<.35)continue;const o=(ER_RW+10+ERH_(i*2+sd,172)*18)*sd;P.push({t:'er',k:'tuft',x:ax+nx*o+(ERH_(i,173)-.5)*20,y:ay+ny*o,w:30,n:4+Math.floor(ERH_(i*2+sd,174)*4),h:30+ERH_(i*2+sd,175)*30,hue:ERH_(i*2+sd,176),lean:(ERH_(i*2+sd,177)-.5)*.3});}}
  /* the woods north of the river, below the drop */
  for(let i=0;i<70;i++){const lx=1850+ERH_(i,11)*1100,ly=1300+ERH_(i,12)*520;if(ly>erRivY(lx)-ER_RW-50||ly<erLedgeY(Math.min(lx,2600),2)+300||lx>ER_EDGE-60)continue;
    const [img,w]=HTREES[Math.floor(ERH_(i,13)*HTREES.length)];P.push({t:'tree',img,x:X(lx),y:Y(ly),w:w*1.4*(.8+ERH_(i,14)*.3),flip:ERH_(i,15)<.5,base:.95});}
  /* inside the left turn, and the crags beside it */
  for(let i=0;i<24;i++){const lx=470+ERH_(i,21)*620,ly=1330+ERH_(i,22)*300,x=X(lx),y=Y(ly);if(erPathD(x,y)<ER_PR+60||erInLake(lx,ly,140)||ly>erP3Y(lx)-ER_PR-40)continue;
    if(ERH_(i,23)<.4)P.push({t:'mt',img:ER_ROCKS[Math.floor(ERH_(i,24)*3)],x,y,w:140+ERH_(i,25)*120,flip:ERH_(i,26)<.5,tint:1});
    else{const [img,w]=ER_PINES[Math.floor(ERH_(i,27)*4)];P.push({t:'tree',img,x,y,w:w*(.8+ERH_(i,28)*.3),flip:ERH_(i,29)<.5,base:.95});}}
  for(let ly=1250;ly<2100;ly+=150)P.push({t:'mt',img:ER_ROCKS[(ly/150|0)%3],x:X(120+ERH_(ly,31)*80),y:Y(ly),w:260+ERH_(ly,32)*100,flip:ERH_(ly,33)<.5,tint:1});   /* the mountain's foot west of the turn */
  /* the crags below the path in the bottom-left (peaks in the sketch) */
  for(let i=0;i<40;i++){const lx=40+ERH_(i,41)*1650,ly=1900+ERH_(i,42)*1600;if(ly<erP3Y(lx)+230)continue;P.push({t:'mt',img:ER_ROCKS[Math.floor(ERH_(i,43)*3)],x:X(lx),y:Y(ly),w:240+ERH_(i,44)*220,flip:ERH_(i,45)<.5,tint:1});}
  /* the cliff edge on the right, over the sea */
  /* a big rock standing out of the sea far below */
  P.push({t:'er',k:'searock',x:X(3330),y:Y(1150),w:300});
  /* little stones along the outer lip of the ledges */
  for(let i=0;i<ER_PTS.length;i+=4){const [x,y]=ER_PTS[i],ly=y-ERY;if(ly>1500)break;const a=ER_PTS[Math.max(0,i-1)],b=ER_PTS[Math.min(ER_PTS.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d;if(ny<0){nx=-nx;ny=-ny;}
    if(ERH_(i,61)<.55)P.push({t:'mt',img:'crockegg',x:x+nx*(ER_PR+10),y:y+ny*(ER_PR+6),w:24+ERH_(i,62)*22,flip:ERH_(i,63)<.5,tint:1});}
  /* the forest below */
  for(const h of ER_SHRUBS)P.push({t:'shrub',k:h.k,x:X(h.lx),y:Y(h.ly),s:SHR[h.k].s*h.s,flip:h.flip,ph:h.lx*.01});
  for(const t of ER_TREES)P.push({t:'tree',img:t.img,x:X(t.lx),y:Y(t.ly),w:t.w,flip:t.flip,base:.95});
  for(let gy=2050;gy<ERH+200;gy+=170)P.push({t:'tree',img:'hfir',x:X(ERW+60),y:Y(gy),w:380,flip:true,base:.95});   /* woods past the right edge */
  for(let gx=1700,k=0;gx<ERW+200;gx+=150,k++){const [img,w]=HTREES[Math.floor(ERH_(k,71)*HTREES.length)];P.push({t:'tree',img,x:X(gx+(ERH_(k,72)-.5)*60),y:Y(ERH+130+ERH_(k,73)*50),w:w*(.85+ERH_(k,74)*.3),flip:ERH_(k,75)<.5,base:.95});}   /* and past the bottom */
  const KINDS=['lavender','rose','delph','magic','mint'];
  for(let i=0;i<320;i++){const lx=600+ERH_(i,81)*(ERW-660),ly=1620+ERH_(i,82)*(ERH-1700),x=X(lx),y=Y(ly);if(!erFree(x,y)||erPathD(x,y)<ER_PR+20||erNearTree(lx,ly)>160)continue;
    const n=1+Math.floor(ERH_(i,83)*3);for(let j=0;j<n;j++)P.push({t:'plant',w:70,kind:KINDS[Math.floor(ERH_(i,84)*KINDS.length)],i:Math.floor(ERH_(i+j,85)*4),x:x+j*22-20,y:y+(j%2)*10,s:.8+ERH_(i+j,86)*.4,flip:ERH_(i+j,87)<.5,ph:ERH_(i+j,88)*TAU});}
  for(const f of ER_FORAGE)P.push({t:'shrub',k:f.k,x:f.x,y:f.y,s:SHR[f.k].s*.85,flip:f.x%2<1,ph:f.x*.01,...dryProp(f)});
  for(const f of ER_FISH)P.push({t:'er',k:'fish',f,x:X(f.x),y:Y(f.y),w:200,solid:1});
  /* rocks where the river leaves the pond, so the corner reads as a shore */
  for(const [ox,oy,w,img] of [[1745,1520,90,'crockpile'],[1790,1515,46,'crockegg'],[1760,1660,70,'crockheap'],[1812,1668,36,'crockegg']])P.push({t:'mt',img,x:X(ox),y:Y(oy),w,flip:ox%2===1,tint:1});
  for(let k=0;k<9;k++){const g=(-8+k*5.6)*Math.PI/180,j=ERH_(k,197),ox=ER_LAKE.x+Math.cos(g)*(ER_LAKE.rx+2),oy=ER_LAKE.y+Math.sin(g)*(ER_LAKE.ry+2);P.push({t:'mt',img:['crockpile','crockegg','crockheap'][k%3],x:X(ox+(j-.5)*8),y:Y(oy),w:k%3===1?34+j*14:52+j*22,flip:k%2===1,tint:1});}   /* a line of rocks along the curved seam where the pond meets the river */
  P.push({t:'er',k:'fall',x:X(ER_FALL.x),y:Y(ER_LAKE.y-ER_LAKE.ry+20),w:420,solid:1});
  /* the cracked opening in the mountain where the fortress comes out (the designer's mock-up, er_cave), drawn over the rock face behind the ledge */
  /* a band of grass laid over the foot of the mountain, so the rock's soft lower edge doesn't show as curved dark patches on the grass */
  for(let x=-300;x<ER_GRASS_END+140;x+=40)P.push({t:'er',k:'gband',x:X(x),y:Y(erLedgeY(Math.max(40,x),1)-ER_PR-50),w:40});   /* before the mountain, so the rock's ragged foot lies over the grass */
  /* the cracked opening in the mountain where the fortress comes out (the designer's mock-up, er_cave): it stands behind everyone on the ledge */
  /* a craggy wall closing the ridge on the left: grey rock spires stacked from the cliff top down to the drop */
  for(const [lx,dly,w,img,f] of [[-40,-430,400,'crockspire',0],[20,-360,360,'crockheap',1],[-40,-330,380,'crockspire',0],[30,-250,330,'crockheap',1],[-30,-160,360,'crockspire',1],[40,-80,300,'crockspire',0],[-20,-10,330,'crockheap',0],[30,60,280,'crockpile',1],[-50,110,320,'crockspire',1]])
    P.push({t:'mt',img,x:X(lx),y:Y(erLedgeY(40,1)-ER_PR-9+dly*.001),dy:dly+ER_PR+9,w,flip:!!f,tint:1,noSh:1,solid:1});   /* all sorted just after the mountain face (dy draws each at its own height) */
  P.push({t:'er',k:'cave',x:X(ER_IN.x),y:Y(erLedgeY(ER_IN.x,1)-ER_PR-8),w:250});
  /* rocks of every size heaped along the foot of the mountain on ledge 1, so its bottom edge never reads as a straight line (not beside the cave or behind the falls) */
  for(let x=170,i=0;x<2520;i++){const w=34+ERH_(i,91)**1.6*150;x+=w*.4+ERH_(i,92)*25;if(Math.abs(x-ER_IN.x)<150||erNearFall(x)&&Math.abs(x-ER_FALL.x)<ER_FALL.w/2+40)continue;
    const c=erLedgeY(Math.min(Math.max(40,x),2900),1)-ER_PR;P.push({t:'mt',img:ER_ROCKS[Math.floor(ERH_(i,93)*4)],x:X(x),y:Y(c-12+ERH_(i,94)*12),w,flip:ERH_(i,95)<.5,tint:1,noSh:1});
    if(ERH_(i,96)<.5)P.push({t:'mt',img:'crockegg',x:X(x+w*.45+8),y:Y(c-2+ERH_(i,97)*8),w:18+ERH_(i,98)*22,flip:ERH_(i,99)<.5,tint:1,noSh:1});   /* a pebble or two at its feet */
    if(x<ER_GRASS_END)for(let j=0;j<3;j++)P.push({t:'er',k:'tuft',x:X(x+(ERH_(i*3+j,101)-.5)*w),y:Y(c+2+ERH_(i*3+j,102)*10),w:30,n:4+Math.floor(ERH_(i*3+j,103)*4),h:30+ERH_(i*3+j,104)*28,hue:ERH_(i*3+j,105),lean:(ERH_(i*3+j,106)-.5)*.3});}   /* tall grass growing up against the rocks */
  /* bushes along the back of the grassy ledge, and patches of Snoozecaps among them */
  for(let x=330,i=0;x<ER_GRASS_END-60;x+=150+ERH_(i,111)*110,i++){if(Math.abs(x-ER_IN.x)<170)continue;const k=Math.floor(ERH_(i,112)*SHR.length);P.push({t:'shrub',k,x:X(x),y:Y(erLedgeY(x,1)-ER_PR+10+ERH_(i,113)*14),s:SHR[k].s*(.55+ERH_(i,114)*.2),flip:ERH_(i,115)<.5,ph:x*.01});}
  for(const [lx,dy] of ER_SNOOZE)P.push({t:'er',k:'snooze',x:X(lx),y:Y(erLedgeY(lx,1)+dy),n:lx});
  /* tall grass all over the top of the ridge, from the cave to near the first pass behind the falls */
  for(let i=0;i<460;i++){const lx=190+ERH_(i,61)*(ER_GRASS_END-140),c=erLedgeY(Math.max(40,lx),1),ly=c-ER_PR+8+ERH_(i,62)*(2*ER_PR+4);if(lx>ER_GRASS_END-120&&ERH_(i,67)<(lx-(ER_GRASS_END-120))/160)continue;
    P.push({t:'er',k:'tuft',x:X(lx),y:Y(ly),w:30,n:4+Math.floor(ERH_(i,63)*4),h:26+ERH_(i,64)*26,hue:ERH_(i,65),lean:(ERH_(i,66)-.5)*.3});}
  /* nothing stands out over the sea: drop any rock, tree, bush or flower past the edge (the mountain and the rock faces are clipped instead) */
  /* around the left turn, nothing standing below the path may reach up over it (a tree's crown or a crag would hide whoever walks there) */
  for(let i=P.length-1;i>=P0;i--){const o=P[i];if(!(o.t==='tree'||o.t==='mt'||o.t==='shrub')||o.img==='worldbind_cliff'||o.keepER||o.dy)continue;const lx=o.x-ERX,ly=o.y-ERY;if(lx>1400||ly<1150||erPathD(o.x,o.y)<ER_PR)continue;
    const h=o.t==='tree'?(o.w||200)*1.4:o.t==='shrub'?60:(o.w||100)*.6,hw=o.t==='tree'?(o.w||200)*.3:o.t==='shrub'?30:(o.w||100)*.4;
    if([.3,.55,.8,1].some(f=>[-hw,0,hw].some(dx=>erPathD(o.x+dx,o.y-h*f)<ER_PR+8)))P.splice(i,1);}
  for(let i=P.length-1;i>=P0;i--){const o=P[i];if(o.img==='worldbind_cliff'||o.k==='searock'||o.k==='fall'||o.keepER)continue;const lx=o.x-ERX,ly=o.y-ERY,r=o.t==='tree'?(o.w||200)*.3:o.w?o.w*.35:20;if(erInSea(lx,ly)||erInSea(lx+r,ly)||erInSea(lx-r,ly)||erUnder(lx,ly))P.splice(i,1);}}   /* the falls: in front of anyone on the ledges behind them */
/* the grass laid over the foot of the mountain, baked once into a canvas: a feathered top edge into the rock, following the ledge,
   and a soft fade on the right where the dirt path takes over; drawn in 40-wide slices (gband props) so each slice sorts with the
   mountain above it */
let ERGB=null;
function erGrassBand(){if(ERGB)return ERGB;const g=IMG.ground;if(!ready(g))return null;const x0=ERX-300,x1=ERX+ER_GRASS_END+140,y0=ERY+erLedgeY(40,1)-ER_PR-60,H=ER_PR*2+120,W=x1-x0;
  const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d'),tw=g.naturalWidth*GS,th=g.naturalHeight*GS;
  for(let ty=Math.floor(y0/th)*th;ty<y0+H;ty+=th)for(let tx=Math.floor(x0/tw)*tw;tx<x1;tx+=tw)q.drawImage(g,tx-x0,ty-y0,tw+.6,th+.6);
  q.globalCompositeOperation='destination-in';const fade=ERX+ER_GRASS_END-140;
  for(let x=0;x<W;x+=4){const wx=x0+x,top=ERY+erLedgeY(Math.max(40,wx-ERX),1)-ER_PR-48-y0+Math.round(12*Math.sin(wx*.011)+8*Math.sin(wx*.037+1.3)+5*Math.sin(wx*.09+.4)),   /* a ragged edge, not a straight line */ra=Math.max(0,Math.min(1,(fade-wx)/200)),gr=q.createLinearGradient(0,top,0,top+40);
    gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(0,0,0,${ra})`);q.fillStyle=gr;q.fillRect(x,0,4,top+40);q.fillStyle=`rgba(0,0,0,${ra})`;q.fillRect(x,top+40,4,H);}
  return ERGB={c,x:x0,y:y0};}
function drawERProp(o,alpha){if(o.k==='fall'){drawERFall(o);return;}
  if(o.k==='tuft'){drawTuft(o);return;}
  if(o.k==='searock'){const im=mtImg('crockspire');if(!ready(im))return;const w=o.w,h=w*(im.naturalHeight||im.height)/(im.naturalWidth||im.width);ctx.save();
    ctx.globalAlpha=.25;ctx.fillStyle='#2c4a58';ctx.beginPath();ctx.ellipse(o.x,o.y+4,w*.5,w*.08,0,0,TAU);ctx.fill();ctx.globalAlpha=1;   /* its shadow in the water */
    ctx.drawImage(im,o.x-w/2,o.y-h*.97,w,h);
    ctx.strokeStyle='rgba(255,255,255,.75)';for(let k=0;k<3;k++){const q=(T*.35+k/3)%1;ctx.globalAlpha=(1-q)*.7;ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(o.x,o.y-2,w*(.42+q*.3),w*(.06+q*.04),0,0,TAU);ctx.stroke();}   /* surf rings round its foot */
    ctx.restore();return;}
  if(o.k==='snooze'){const im=IMG.icon22_mush_sleepy;if(!ready(im))return;ctx.save();ctx.globalCompositeOperation='lighter';drawGlow(ctx,o.x,o.y-12,50,'200,230,190',.14+.05*Math.sin(T*1.6+o.n));ctx.restore();
    for(const [ox,oy,h,f] of [[-26,-4,44,0],[2,4,58,1],[30,-2,40,0],[-8,-14,34,1]]){const b=1+Math.sin(T*1.3+ox+o.n)*.03;ctx.save();ctx.translate(o.x+ox,o.y+oy);if(f)ctx.scale(-1,1);ctx.drawImage(im,-h*b/2,-h*b,h*b,h*b);ctx.restore();}return;}
  if(o.k==='gband'){const B=erGrassBand();if(!B)return;const sx=o.x-B.x;if(sx>=B.c.width)return;ctx.drawImage(B.c,sx,0,Math.min(o.w,B.c.width-sx),B.c.height,o.x,B.y,Math.min(o.w,B.c.width-sx),B.c.height);return;}
  if(o.k==='cave'){const im=IMG.er_cave;if(!ready(im))return;const w=o.w,h=w*im.naturalHeight/im.naturalWidth;ctx.drawImage(im,o.x-w/2,o.y-h*.93,w,h);return;}
  if(o.k==='fish'){const f=o.f,sheet=folkSheet('folk_fisher',f.look),c=(T+f.off)%14,i=c<10?Math.floor(T*2.2)%4:c<12?4:5;
    ctx.save();ctx.fillStyle='rgba(0,0,0,.24)';ctx.beginPath();ctx.ellipse(o.x,o.y,26,7,0,0,TAU);ctx.fill();ctx.restore();c1Frame(ctx,sheet,'fish',i,o.x,o.y,143,f.face<0,alpha??1,0);return;}
  if(o.k==='kappa'){drawERKappa(o);return;}
  if(o.k==='kstat'){drawKStat(o);return;}
  if(o.k==='nib'){const a=ERS.nibA??1;if(a<=0)return;if(ERS.nib===2)c1Frame(ctx,'nib','run',Math.floor(T*12)%6,o.x,o.y,ER_NIBH*232/223,false,a,0);else if(ERS.nib===4&&ERS.mv)drawNib(o.x,o.y,ER_NIBH,ERS.dir,a,ERS.dir==='side'?!ERS.fr:false);else drawNib(o.x,o.y,ER_NIBH,'stand',a,ERS.fr);}}
/* the waterfall, from off the top of the map down into the pond: the designer's water art scrolling down, white streaks, foam,
   spray where it pours over each ledge; see-through while Lum is behind it */
function drawERFall(o){const top=ERY-300,bot=o.y,w=ER_FALL.w,x0=o.x-w/2;ctx.save();
  ctx.beginPath();ctx.moveTo(x0+6,top);ctx.lineTo(x0+w-6,top);ctx.quadraticCurveTo(x0+w+4,(top+bot)/2,x0+w+16,bot);ctx.lineTo(x0-16,bot);ctx.quadraticCurveTo(x0-4,(top+bot)/2,x0+6,top);ctx.closePath();
  const pat=waterPattern(ctx,'water_tile',.6);if(pat){try{pat.setTransform(new DOMMatrix().translateSelf(0,(T*260)%2000).scaleSelf(.6,1.8));}catch(e){}}
  const behind=lum.y<o.y&&Math.abs(lum.x-o.x)<w;ctx.globalAlpha=behind?.48:.74;ctx.fillStyle=pat||'#5f8fa0';ctx.fill();ctx.save();ctx.clip();ctx.globalAlpha=1;
  ctx.strokeStyle='rgba(240,248,252,.55)';ctx.lineCap='round';for(let i=0;i<22;i++){const sx=x0+8+ERH_(i,71)*(w-16),len=70+ERH_(i,72)*140,y=top+((T*(320+ERH_(i,73)*120)+ERH_(i,74)*1600)%(bot-top+len))-len;ctx.lineWidth=2+ERH_(i,75)*4;ctx.beginPath();ctx.moveTo(sx,y);ctx.lineTo(sx+(sx-o.x)*.05,y+len);ctx.stroke();}
  const sh=ctx.createLinearGradient(x0,0,x0+w,0);sh.addColorStop(0,'rgba(20,40,50,.25)');sh.addColorStop(.5,'rgba(255,255,255,.06)');sh.addColorStop(1,'rgba(20,40,50,.25)');ctx.fillStyle=sh;ctx.fillRect(x0-20,top,w+40,bot-top);ctx.restore();
  ctx.fillStyle='rgba(245,250,252,.75)';for(const [k,yy] of [[0,ERY+erLedgeY(ER_FALL.x,1)+ER_PR+4],[1,ERY+erLedgeY(ER_FALL.x,2)+ER_PR+4],[2,bot-4]])for(let i=0;i<(k===2?18:10);i++){const q=(T*.9+ERH_(i+k*40,81))%1,r=(k===2?10:7)+ERH_(i+k*40,83)*(k===2?18:10);ctx.globalAlpha=(1-q)*(k===2?.8:.55);ctx.beginPath();ctx.ellipse(o.x+(ERH_(i+k*40,84)-.5)*(w+50),yy-q*22,r*(1+q),r*.45*(1+q),0,0,TAU);ctx.fill();}   /* foam where it hits the pond, and where it breaks over each ledge */
  ctx.globalAlpha=1;const mg=ctx.createRadialGradient(o.x,bot-30,10,o.x,bot-30,w*1.5);mg.addColorStop(0,'rgba(240,246,250,.38)');mg.addColorStop(1,'rgba(240,246,250,0)');ctx.fillStyle=mg;ctx.fillRect(o.x-w*1.6,bot-w*1.6,w*3.2,w*2.2);ctx.restore();}
/* ground: grey stone high up fading to the forest floor, the sky and far sea past the cliff edge, the path, the pond and the river */
function erRibbon(P,off){const L=[],R=[];for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,[x,y]=P[i];L.push([x+nx*off,y+ny*off]);R.push([x-nx*off,y-ny*off]);}
  ctx.beginPath();ctx.moveTo(...L[0]);for(const p of L)ctx.lineTo(...p);for(let i=R.length-1;i>=0;i--)ctx.lineTo(...R[i]);ctx.closePath();}
/* the mountain under the path's tip, falling away into the sea: rows of the rock face art clipped to its shape, hazier toward the bottom */
function drawERCliff(){const im=IMG.worldbind_cliff;if(!ready(im))return;erSeaPoly();ctx.save();ctx.beginPath();ERUNDER.forEach(([x,y],i)=>i?ctx.lineTo(ERX+x,ERY+y):ctx.moveTo(ERX+x,ERY+y));ctx.closePath();ctx.clip();
  const w=560,h=w*im.naturalHeight/im.naturalWidth,y0=ERSEAOUT[ERSEAOUT.length-1][1]-300;
  for(let r=0,y=ER_SEAB+40;y>y0;y-=h*.62,r++)for(let x=2520+(r%2)*230;x<3500;x+=430){ctx.save();ctx.translate(ERX+x,ERY+y);if((r+Math.round(x/430))%2)ctx.scale(-1,1);ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();}
  const g=ctx.createLinearGradient(0,ERY+900,0,ERY+ER_SEAB);g.addColorStop(0,'rgba(214,222,226,0)');g.addColorStop(1,'rgba(214,222,226,.55)');ctx.fillStyle=g;ctx.fillRect(ERX+2400,ERY+800,1300,ER_SEAB-780);   /* it falls away into the haze */
  ctx.restore();
  ctx.save();ctx.strokeStyle='rgba(60,54,46,.45)';ctx.lineWidth=4;ctx.lineJoin='round';ctx.beginPath();ERCLIFF.forEach(([x,y],i)=>i?ctx.lineTo(ERX+x,ERY+y):ctx.moveTo(ERX+x,ERY+y));ctx.stroke();ctx.restore();}   /* its outline against the sea */
function drawERGround(x0,y0,x1,y1){if(x1<ERX-300)return;if(!ERPATH)ERPATH=buildPath(ER_CTRL.map(([x,y])=>[x+ERX,y+ERY]),150,8.7);const gx=Math.max(x0,ERX-300);
  {ctx.save();ctx.globalCompositeOperation='multiply';const g=ctx.createLinearGradient(0,ERY+1350,0,ERY+1750);g.addColorStop(0,'rgb(176,172,160)');g.addColorStop(1,'rgb(255,255,255)');ctx.fillStyle=g;ctx.fillRect(gx,y0,x1-gx,y1-y0);ctx.restore();}   /* grey stone up on the mountain */
  {ctx.save();ctx.globalAlpha=.3;const g=ctx.createLinearGradient(0,ERY+1350,0,ERY+1750);g.addColorStop(0,'rgba(190,186,172,1)');g.addColorStop(1,'rgba(190,186,172,0)');ctx.fillStyle=g;ctx.fillRect(gx,y0,x1-gx,y1-y0);ctx.restore();}
  /* past the cliff edge: the sky and the far-off sea */
  if(x1>ERX+2300){ctx.save();ctx.clip(erSeaPath());
    const sky=ctx.createLinearGradient(0,ERY-600,0,ERY+ER_HZ);sky.addColorStop(0,'#8fb4d0');sky.addColorStop(.7,'#d9dfe0');sky.addColorStop(1,'#f0e4cf');ctx.fillStyle=sky;ctx.fillRect(ERX+2300,ERY-600,ERW+1000,ER_HZ+600);
    ctx.fillStyle=waterPattern(ctx,'water_tile',.32)||'#5d8ea2';ctx.fillRect(ERX+2300,ERY+ER_HZ,ERW+1000,ER_SEAB-ER_HZ+10);
    const hz=ctx.createLinearGradient(0,ERY+ER_HZ,0,ERY+ER_SEAB);hz.addColorStop(0,'rgba(238,236,228,.85)');hz.addColorStop(.35,'rgba(226,232,234,.4)');hz.addColorStop(1,'rgba(200,214,220,.12)');ctx.fillStyle=hz;ctx.fillRect(ERX+2300,ERY+ER_HZ,ERW+1000,ER_SEAB-ER_HZ+10);   /* haze: it is far away */
    ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1.4;for(let i=0;i<26;i++){const y=ERY+ER_HZ+30+ERH_(i,91)*(ER_SEAB-ER_HZ-60),x=ERX+2600+((ERH_(i,92)*1300+T*(6+ERH_(i,93)*6))%1300),q=(T*.25+ERH_(i,94))%1;ctx.globalAlpha=Math.sin(q*Math.PI)*.7;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+10+(y-ERY)*.02,y);ctx.stroke();}   /* glints of distant waves */
    ctx.globalAlpha=1;const fb=ctx.createLinearGradient(0,ERY+ER_SEAB-220,0,ERY+ER_SEAB);fb.addColorStop(0,'rgba(48,66,52,0)');fb.addColorStop(1,'rgba(48,66,52,.9)');ctx.fillStyle=fb;ctx.fillRect(ERX+2300,ERY+ER_SEAB-220,ERW+1000,230);   /* the treetops far below */
    ctx.restore();
}   /* the cliff's lip */
  if(x1>ERX+2500)drawERCliff();
  drawPath(ERPATH,x0,x1);
  if(x1>ERX+2300){erSeaPoly();ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='rgba(74,64,52,.7)';ctx.lineWidth=6;ctx.beginPath();ERSEAOUT.forEach(([x,y],i)=>{if(i<ERLIPI)return;ctx.lineTo(ERX+x,ERY+y);});ctx.stroke();ctx.restore();}   /* a dark rocky lip along the path's edge round the tip */
  /* the top of the ridge is all grass, from the cave to near the first pass behind the falls, where the dirt path begins */
  if(x0<ERX+ER_GRASS_END+120&&y0<ERY+700){if(!ER_GRASSP)ER_GRASSP=[[ERX-320,ER_PTS[0][1]],...ER_PTS.slice(0,ER_PTS.findIndex(([x])=>x>ERX+ER_GRASS_END+140))];
    const fx0=ERX+ER_GRASS_END-140,fx1=ERX+ER_GRASS_END+120;
    for(const [off,la] of [[ER_PR+40,1]]){   /* one solid layer: stacked see-through layers showed their edges as curved bands */ctx.save();erRibbon(ER_GRASSP,off);ctx.clip();   /* soft edges: wider, fainter layers under the full one */
      for(let gx=Math.max(x0,ERX-300);gx<Math.min(x1,fx1);gx+=20){const a=gx<fx0?1:Math.max(0,1-(gx-fx0)/(fx1-fx0));if(a<=0)break;ctx.save();ctx.globalAlpha=a*la;ctx.beginPath();ctx.rect(gx,ERY+250,20.5,400);ctx.clip();drawGround(gx,ERY+250,gx+21,ERY+650);ctx.restore();}
      ctx.restore();}}
  /* the river (the designer's stony-stream water) and the pond (open water) */
  if(y1>ERY+1300){ctx.save();erRibbon(ER_RIV,ER_RW+20);ctx.fillStyle='rgba(84,74,58,.5)';ctx.fill();erRibbon(ER_RIV,ER_RW+8);ctx.fillStyle='rgba(140,124,96,.55)';ctx.fill();
    const lx=ERX+ER_LAKE.x,ly=ERY+ER_LAKE.y,pond=o=>{ctx.beginPath();ctx.ellipse(lx,ly,ER_LAKE.rx+o,ER_LAKE.ry+o*.8,0,0,TAU);};
    pond(26);ctx.fillStyle='rgba(84,74,58,.5)';ctx.fill();pond(11);ctx.fillStyle='rgba(140,124,96,.55)';ctx.fill();
    erRibbon(ER_RIV,ER_RW);ctx.fillStyle=waterPattern(ctx,'water_rocks',.55)||'#4d7b86';ctx.fill();ctx.strokeStyle='rgba(40,32,22,.5)';ctx.lineWidth=2;ctx.stroke();
    ctx.save();erRibbon(ER_RIV,ER_RW);ctx.clip();ctx.strokeStyle='rgba(230,244,248,.3)';ctx.lineWidth=1.5;for(let i=0;i<36;i++){const j=Math.floor(ERH_(i,95)*(ER_RIV.length-2)),[px,py]=ER_RIV[j],q=(T*.5+ERH_(i,96))%1;ctx.globalAlpha=1-q;ctx.beginPath();ctx.moveTo(px-10+q*34,py+(ERH_(i,97)-.5)*60);ctx.lineTo(px+20+q*34,py+(ERH_(i,97)-.5)*60);ctx.stroke();}ctx.restore();   /* ripples running downstream (east) */
    pond(0);ctx.fillStyle=waterPattern(ctx,'water_tile',.6)||'#3c6a78';ctx.fill();
    ctx.save();pond(0);ctx.clip();ctx.strokeStyle='rgba(235,246,250,.4)';ctx.lineWidth=1.6;for(let i=0;i<10;i++){const q=(T*.6+i/10)%1;ctx.globalAlpha=1-q;ctx.beginPath();ctx.ellipse(ERX+ER_FALL.x,ly-ER_LAKE.ry+34,40+q*210,14+q*70,0,0,TAU);ctx.stroke();}ctx.restore();   /* rings spreading from the falls */
    pond(0);ctx.strokeStyle='rgba(40,32,22,.5)';ctx.lineWidth=2;ctx.stroke();
    ctx.save();erRibbon(ER_RIV,ER_RW);ctx.clip();const N=ER_RIV.length-1;for(let i=0;i<70;i++){const f=(ERH_(i,201)*N+T*(1.1+ERH_(i,202)*.6))%N,j=Math.floor(f),u=f-j,[ax,ay]=ER_RIV[j],[bx,by]=ER_RIV[j+1],d=Math.hypot(bx-ax,by-ay)||1,o=(ERH_(i,203)-.5)*1.7*ER_RW,x=ax+(bx-ax)*u-(by-ay)/d*o,y=ay+(by-ay)*u+(bx-ax)/d*o;
      if(i%3){ctx.globalAlpha=.55;ctx.fillStyle='rgba(244,250,252,1)';ctx.beginPath();ctx.ellipse(x,y,2.2,1.3,0,0,TAU);ctx.fill();}else{ctx.globalAlpha=.4*Math.sin(u*Math.PI);ctx.strokeStyle='rgba(250,252,255,1)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x-14,y);ctx.lineTo(x+14,y+3);ctx.stroke();}}ctx.restore();   /* foam flecks and glints carried downstream */
    drawERStones(x0,y0,x1,y1);
    ctx.save();erRibbon(ER_RIV,ER_RW-1);ctx.clip();pond(0);ctx.strokeStyle=waterPattern(ctx,'water_tile',.6)||'#3c6a78';ctx.lineWidth=8;ctx.stroke();ctx.restore();   /* no rim line across the river's mouth */
    ctx.restore();}}
/* Evermist: drifting banks of mist, thickest up on the ridge, and spray rising off the falls */
function drawERFx(){if(!inER()||SCENE!=='thorn')return;ctx.save();
  for(let i=0;i<22;i++){const sp=8+ERH_(i,30)*14,x=ERX+((ERH_(i,31)*ERW+T*sp)%(ERW+1400))-700,ly=-100+ERH_(i,32)*2300,y=ERY+ly+Math.sin(T*.22+i)*30,r=300+ERH_(i,33)*280,a=ly<1500?.2:.11;
    ctx.save();ctx.translate(x,y);ctx.scale(1,.34);const gr=ctx.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,`rgba(238,240,244,${a})`);gr.addColorStop(.6,`rgba(238,240,244,${a*.4})`);gr.addColorStop(1,'rgba(238,240,244,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.restore();}
  for(let i=0;i<10;i++){const q=(T*.12+i/10)%1,x=ERX+ER_FALL.x+Math.sin(i*2.1+T*.3)*120,y=ERY+ER_LAKE.y-ER_LAKE.ry-q*700,r=120+q*160;ctx.save();ctx.translate(x,y);ctx.scale(1,.5);const gr=ctx.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,`rgba(244,248,250,${.22*(1-q)})`);gr.addColorStop(1,'rgba(244,248,250,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.restore();}   /* spray climbing off the falls */
  drawERGulls();ctx.restore();}
/* seagulls wheeling over the sea past the cliff edge, crying now and then */
const ERGULLS=[];let ERGCRY=3;
function drawERGulls(){if(!ERGULLS.length)for(let i=0;i<6;i++)ERGULLS.push({cx:2950+ERH_(i,141)*500,cy:350+ERH_(i,142)*800,rx:140+ERH_(i,143)*200,ry:30+ERH_(i,144)*50,w:(.16+ERH_(i,145)*.16)*(i%2?1:-1),ph:ERH_(i,146)*TAU,s:.34+ERH_(i,147)*.16,spr:BIRD_SPR[i%BIRD_SPR.length],flap:0});
  const dt=1/60;for(const g of ERGULLS){g.ph+=g.w*dt;g.flap+=dt*(Math.sin(g.ph*3)>0?7:1.5);const x=ERX+g.cx+Math.cos(g.ph)*g.rx,y=ERY+g.cy+Math.sin(g.ph)*g.ry,dir=-Math.sin(g.ph)*Math.sign(g.w)>0?1:-1,[idx,native]=g.spr,im=seabirdImg(idx);if(!im)continue;
    const w=im.width*g.s,h=im.height*g.s,beat=Math.sin(g.flap);ctx.save();ctx.globalAlpha=.92;ctx.translate(x,y+beat);ctx.rotate(Math.sin(g.ph)*.18*dir);if(dir!==native)ctx.scale(-1,1);ctx.scale(1,.85+.15*beat);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();}
  if(erSeaNear()>.3){ERGCRY-=dt;if(ERGCRY<=0){ERGCRY=4+Math.random()*8;try{sfxGull();}catch(e){}}}}
/* how close Lum is to the cliff edge over the sea (0 far, 1 right at it) */
function erSeaNear(){if(!inER()||SCENE!=='thorn')return 0;const lx=lum.x-ERX,ly=lum.y-ERY;if(ly>ER_SEAB+200)return 0;return Math.max(0,Math.min(1,(lx-1900)/700));}
/* a soft sea breeze, a filtered hiss that swells in gusts, heard near the cliff edge (05's ambient bus) */
const ERB={src:null,g:null,f:null};
function erBreezeVol(){if(!SND.ready)return;const v=BATTLE.on?0:Math.max(erSeaNear(),msSeaNear(),typeof uhSeaNear==='function'?uhSeaNear():0)*.16;if(!ERB.src){if(v<=0)return;const c=SND.ctx,s=c.createBufferSource();s.buffer=SND.white;s.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=520;f.Q.value=.7;const g=c.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(SND.amb);s.start();Object.assign(ERB,{src:s,g,f});}
  const c=SND.ctx,gust=.65+.35*Math.sin(T*.37)*Math.sin(T*.13+1)+.12*Math.sin(T*1.1);ERB.g.gain.setTargetAtTime(v*gust,c.currentTime,.4);ERB.f.frequency.setTargetAtTime(420+260*gust,c.currentTime,.5);}
function drawERTitle(){if(!inER()||ERT.t>=4.5||SCENE!=='thorn')return;ERT.t+=1/60;const a=Math.min(1,ERT.t*1.5,(4.5-ERT.t)*1.2);ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=a;ctx.textAlign='center';
  ctx.fillStyle='rgba(20,16,12,.55)';ctx.fillRect(0,H*.3-40,W,80);ctx.fillStyle='#f6ecd8';ctx.font=`600 ${Math.round(Math.min(30,W/13))}px Georgia,serif`;ctx.fillText('Evermist Ridge',W/2,H*.3+10);ctx.restore();}
/* out of the fortress: the party come out by the top-left door; the first time, Winkl thanks them and runs off down the path (placeholder lines) */
const ER_NIBH=NIB_H;
function enterER(fromFortress){SCENE='thorn';if(typeof kstatInit==='function'&&typeof C3!=='undefined')kstatInit();if(typeof C3!=='undefined')C3.erSeen=1;   /* the stream on the Coastal Breezeway's side path has stopped by now */const p=fromFortress?ER_IN:ER_OUT;lum.x=ERX+p.x+(fromFortress?70:-70);lum.y=ERY+p.y+(fromFortress?8:-40);lum.face=fromFortress?1:-1;lum.dir='side';lum.state='idle';lum.vx=lum.vy=0;
  cam.x=lum.x;cam.y=lum.y-50;THORN.t=99;ERT.t=fromFortress?0:99;if(typeof resetAmrFollow==='function')resetAmrFollow();
  if(fromFortress&&CH>=3&&!C3.erIn){ERS.nib=1;ERS.t=0;ERS.nibA=1;ERS.nx=lum.x+120;ERS.ny=lum.y+4;WEVENT.on=true;}else if(CH>=3&&typeof C3!=='undefined'&&C3.erIn&&C3.gfOut)erNibHome();}   /* every later visit: Winkl is still up by the crack in the mountain */
function leaveERToFortress(){dunGo(52,1030,364,-1);}   /* back down the ladder onto the stone dragon's back */
function updateER(dt){if(!inER()||SCENE!=='thorn')return;erNibWander(dt);kappaWatch(dt);kstatUpdate(dt);
  if(ERS.nib===1){ERS.t+=dt;if(ERS.t>1.4&&!DLG.active&&!FADE.dir){ERS.nib=1.5;lum.face=1;
      talk([['Winkl',"Fresh air! I can smell the sea!"],['Winkl',"Thank you, all of you, for helping me break out. I'd still be rotting in that cell."],['Lum',"Where will you go now, Winkl?"],['Winkl',"Me? I think I'll stay right here a while and breathe this sweet air. Good luck, friends!"]],false,()=>{ERS.nib=4;C3.erIn=1;erNibHome();ERS.wt=1.5;talk([['Amroth',"We made it through the whole fortress… well, nearly without a fight."],['Alma',"Look how high up we are. Is that the sea out there?"],['Lum',"Undara Harbor must be somewhere below us. Let's follow the path down."]],false,()=>{WEVENT.on=false;hsGoal('Follow the path down Evermist Ridge');});});}return;}
  if(ERS.nib===2){const q=ER_PTS[Math.min(ER_PTS.length-1,ERS.i+1)],dx=q[0]-ERS.nx,dy=q[1]-ERS.ny,L=Math.hypot(dx,dy),st=300*dt;if(L<st)ERS.i++;else{ERS.nx+=dx/L*st;ERS.ny+=dy/L*st;}ERS.run+=st;
    if(ERS.run>420)ERS.nibA=Math.max(0,1-(ERS.run-420)/260);   /* he vanishes into the mist along the ledge */
    if(ERS.nibA<=0){ERS.nib=3;C3.erIn=1;talk([['Amroth',"We made it through the whole fortress… well, nearly without a fight."],['Alma',"Look how high up we are. Is that the sea out there?"],['Lum',"Undara Harbor must be somewhere below us. Let's follow the path down."]],false,()=>{WEVENT.on=false;hsGoal('Follow the path down Evermist Ridge');});}}}
/* Winkl, sorted into the Stranglethorn draw list (22) while he is on the map */
/* Winkl stays by the crack in the mountain, pottering about on the grass (the designer's call: he no longer runs off) */
const ER_NIBHOME={x:480,y:500,r:140};
function erNibHome(){ERS.nibA=1;if(ERS.nx==null||ERS.nib!==4){ERS.nx=ERX+ER_NIBHOME.x;ERS.ny=ERY+ER_NIBHOME.y;}ERS.nib=4;ERS.tx=null;ERS.wt=rnd(1,3);ERS.mv=0;}
function erNibWander(dt){if(ERS.nib!==4)return;if(ERS.talk){ERS.mv=0;return;}
  if(ERS.tx==null){ERS.wt-=dt;ERS.mv=0;if(ERS.wt<=0){for(let k=0;k<12;k++){const a=rnd(0,TAU),d=rnd(40,ER_NIBHOME.r),x=ERX+ER_NIBHOME.x+Math.cos(a)*d,y=ERY+ER_NIBHOME.y+Math.sin(a)*d*.5;if(erFree(x,y)&&Math.hypot(x-ERX-ER_IN.x,y-ERY-ER_IN.y)>170){ERS.tx=x;ERS.ty=y;break;}}if(ERS.tx==null)ERS.wt=1;}return;}
  const dx=ERS.tx-ERS.nx,dy=ERS.ty-ERS.ny,L=Math.hypot(dx,dy),st=62*dt;ERS.mv=1;ERS.dir=Math.abs(dy)>Math.abs(dx)*1.2?(dy<0?'up':'down'):'side';if(Math.abs(dx)>1)ERS.fr=dx>0;
  if(L<=st){ERS.nx=ERS.tx;ERS.ny=ERS.ty;ERS.tx=null;ERS.wt=rnd(1.5,4);ERS.mv=0;}else{ERS.nx+=dx/L*st;ERS.ny+=dy/L*st;}}
function erNibTalk(){ERS.talk=1;ERS.tx=null;ERS.mv=0;ERS.fr=lum.x>ERS.nx;talk([['Winkl',C3.uhIn?"Back again? Winkl's not going anywhere. The air's too sweet up here!":"Off you go, down the path! The harbor's that way, past the falls."]],false,()=>{ERS.talk=0;ERS.wt=rnd(1,2.5);});}
function erList(L){if(inER()&&CH>=3&&KST.st<6)L.push([ERY+KST.y,{t:'er',k:'kstat',x:ERX+KST.x,y:ERY+KST.y,w:180}]);if(inER()&&KAP.st>=1&&KAP.st<3)L.push([KAP.st>=1.5?1e7:KAP.y,{t:'er',k:'kappa',x:KAP.x,y:KAP.y,w:240}]);if(inER()&&(ERS.nib===1||ERS.nib===1.5||ERS.nib===2||ERS.nib===4))L.push([ERS.ny,{t:'er',k:'nib',x:ERS.nx,y:ERS.ny,w:120,solid:1}]);}
THINT.push({get x(){return ERX+ER_IN.x;},get y(){return ERY+ER_IN.y-10;},get reach(){return inER()&&!WEVENT.on?80:-1;},door:true,onInteract:leaveERToFortress},   /* back down the ladder into the fortress */
  {get x(){return ERX+ER_OUT.x;},get y(){return ERY+ER_OUT.y;},get reach(){return inER()?ER_OUTR:-1;},door:true,onInteract:()=>goScene(()=>enterMS('west'))});   /* on to Misty Shores (26p) */
forageOffPath(ER_FORAGE,erPathD,81,(x,y)=>{const lx=x-ERX,ly=y-ERY;return erOpen(lx,ly)&&erFree(x-55,y)&&erFree(x+55,y)&&!erInLake(lx,ly,60)&&erNearTree(lx,ly)>=60&&!ER_FISH.some(q=>Math.hypot(q.x-lx,q.y-ly)<120);});   /* wholly off the path (25) */
for(const f of ER_FORAGE)THINT.push({x:f.x,y:f.y,get reach(){return inER()?76:-1},forage:f,onInteract:()=>pickForage(f)});
THINT.push({get x(){return ERS.nx||0;},get y(){return ERS.ny||0;},get reach(){return inER()&&ERS.nib===4&&!WEVENT.on?80:-1;},onInteract:()=>erNibTalk()});   /* talk to Winkl by the crack */
for(const f of ER_FISH)THINT.push({x:ERX+f.x,y:ERY+f.y,get reach(){return inER()?84:-1},onInteract:()=>talk(f.lines.map(l=>['Fisherman',l[0]]))});
/* roaming foes, only on the open ground lower down (ids 5800+, kept dead in C1.thDead): Jade Vipers, Forest Foxes, Forest Dryads, and Tidegold Turtles by the water */
const ER_FOES=[[900,1690,'ffox',1],[1560,1860,'turtle',1],[2100,1820,'viper',1],[2600,2000,'dryad',1],[2000,2220,'ffox',2],[3260,2070,'turtle',1],[2300,3260,'viper',1],[1900,3000,'dryad',1],[2900,2700,'ffox',1]];
function addERFoes(){if(CH<3||typeof ERX==='undefined'||THFOES.some(g=>g.er))return;let id=5800;const dead=new Set(C1.thDead||[]);
  for(const [lx,ly,kind,pack] of ER_FOES){const myid=id++;let x=ERX+lx,y=ERY+ly;for(let k=0;k<30&&!erFree(x,y);k++){x=ERX+lx+Math.cos(k)*k*10;y=ERY+ly+Math.sin(k)*k*10;}if(dead.has(myid)||!erFree(x,y))continue;
    THFOES.push({kind,er:1,scene:'thorn',x,y,hx:x,hy:y,tx:x,ty:y,cx:x-TCW/2,cy:y-TCH/2,s:1,pack,calm:1,dead:0,t:rnd(0,4),ph:rnd(0,TAU),face:-1,id:myid,bl:0});}}

/* ---- the Kappa: spend 7 seconds on the trail behind the falls (either pass, ledge 1 or ledge 2; moving or standing, KAPPA_WAIT) and it drops out
   of the falling water from above, off screen, lands beside the party with a splash and the fight starts (KAP: st 1 falling, 1.5 landed, 2 fight,
   3 beaten). Once the party has formed in Chapter 3, whether or not the historian has told them of it yet (its lines differ, C3.uhHist2), until it
   is beaten (C3.kappaBeat). Battle kit in 23; beaten, it leaves the Kappa Shell. Placeholder lines. A lost fight wakes the party at the top door
   and the Kappa can be found again ---- */
const KAPPA_MAPH=236;   /* the Kappa on the map: about twice a person's size (in battle it keeps its own size) */
const KAP={st:0,t:0,x:0,y:0,a:0,face:-1,dy:0,vy:0,sp:0},KAPPA_WAIT=7;
function kappaBehindFalls(){const lx=lum.x-ERX,ly=lum.y-ERY;if(Math.abs(lx-ER_FALL.x)>ER_FALL.w/2+10)return false;return Math.abs(ly-erLedgeY(lx,1))<ER_PR+20||Math.abs(ly-erLedgeY(lx,2))<ER_PR+20;}
function kappaWatch(dt){if(CH<3||!C3.party||C3.kappaBeat)return;
  if(KAP.sp>0)KAP.sp=Math.max(0,KAP.sp-dt);
  if(KAP.st===1){KAP.vy+=1900*dt;KAP.dy=Math.min(0,KAP.dy+KAP.vy*dt);if(KAP.dy>=0){KAP.st=1.5;KAP.sp=1;shake=Math.max(shake,14);try{sfxSplash();sfxRumble(.5,.5);}catch(e){}kappaLand();}return;}
  if(KAP.st!==0)return;
  if(!kappaBehindFalls()||DLG.active||WEVENT.on||BATTLE.on||FADE.dir){KAP.t=0;return;}
  KAP.t+=dt;if(KAP.t<KAPPA_WAIT)return;
  const lx=ER_FALL.x+ERX,side=lum.x<lx?1:-1;KAP.st=1;KAP.a=1;KAP.x=clamp(lum.x+side*150,lx-ER_FALL.w/2-20,lx+ER_FALL.w/2+20);KAP.y=lum.y+6;KAP.face=lum.x<KAP.x?-1:1;
  KAP.dy=-(H/zoomK()+300);KAP.vy=0;WEVENT.on=true;lum.face=KAP.x>lum.x?1:-1;}   /* it starts above the top of the screen, inside the water */
function zoomK(){return typeof zoom==='number'&&zoom>0?zoom:1;}
function kappaLand(){const knew=C3.uhHist2;
  talk(knew?[['Lum',"Look out!"],['Alma',"It's the Kappa! The fishermen were right!"],['Sariel',"Finally, a real fight!"],['Amroth',"Stay sharp. It doesn't look friendly."]]
           :[['Lum',"Look out!"],['Alma',"What in the world is that?!"],['Sariel',"It came down with the water!"],['Amroth',"Whatever it is, it doesn't look friendly. Ready yourselves!"]],false,()=>{WEVENT.on=false;KAP.st=2;
    BATTLE.kappaBlue=0;BATTLE.kappaGreen=0;startEncounter({kind:'kappa',scene:'thorn',x:KAP.x,y:KAP.y,face:-1,s:1,pack:1,calm:0,boss:1,noFlee:1,
      onWin:()=>{C3.kappaBeat=1;KAP.st=3;setTimeout(()=>talk([['Lum',"It's gone… and it left its shell behind!"],['Amroth',"Now that's a story for the historian."]],false,()=>{sfxPage&&sfxPage(.8);giveItem('kappashell');}),700);},
      onLose:()=>{KAP.st=0;KAP.t=0;ch2Respawn();}},'normal');});}
function drawERKappa(o){if(KAP.a<=0)return;const y=o.y+KAP.dy,g=KAP.st===1?Math.max(0,1+KAP.dy/500):1;
  ctx.save();ctx.globalAlpha=.25*g;ctx.fillStyle='#0a0a14';ctx.beginPath();ctx.ellipse(o.x,o.y,46*(.4+.6*g),13*(.4+.6*g),0,0,TAU);ctx.fill();ctx.restore();   /* its shadow grows as it falls */
  if(KAP.sp>0){const k=1-KAP.sp;ctx.save();ctx.strokeStyle=`rgba(225,240,255,${KAP.sp*.8})`;ctx.lineWidth=3;for(let r=0;r<3;r++){ctx.beginPath();ctx.ellipse(o.x,o.y,(30+r*26)*(.4+k),(9+r*7)*(.4+k),0,0,TAU);ctx.stroke();}
    ctx.fillStyle=`rgba(235,245,255,${KAP.sp*.9})`;for(let n=0;n<14;n++){const a=n/14*Math.PI,d=k*90;ctx.beginPath();ctx.arc(o.x+Math.cos(a)*d*(n%2?1:-1),o.y-Math.sin(a)*d*.9+k*k*60,3,0,TAU);ctx.fill();}ctx.restore();}   /* the splash */
  c1Frame(ctx,'kappa',KAP.st===1?'run':KAP.st===2?'side':'down',KAP.st===1?3:0,o.x,y,KAPPA_MAPH,(KAP.st<=2&&KAP.st!==1.5)?KAP.face<0:false,KAP.a,0);}

/* ---- the stone Kappa on the river's south bank, east of the pond (KST; Chapter 3, once the party has formed): a Kappa turned to stone, looking
   down (the sheet's front frame washed to grey, kappa_stone). Inspected, the party marvel at how lifelike it is and Amroth wonders about using a
   Stonebane Elixir (yes/no). Yes: Amroth walks up and pours it on, the stone fades into a blue Kappa (kappa_blue / kappa_blue_hd, the designer's
   Kappa recoloured) and it attacks: the same fight as the waterfall's Kappa (BATTLE.kappaBlue picks the blue art). Beaten (C3.kappa2Beat) it
   drops the Kappa Saucer. A lost fight leaves it standing awake by the river to be fought again. st: 0 stone, 1 Amroth walking, 2 the elixir,
   3 awake (lines, then the fight), 5 awake after a loss, 6 gone. Placeholder lines ---- */
C1ATL.kappa_stone={"cw":200,"ch":262,"rows":{"down":[0,1]}};C1ATL.kappa_blue=C1ATL.kappa;C1ATL.kappa_green=C1ATL.kappa;C1ATL.kappa_red=C1ATL.kappa;
const KST={x:2935,y:2018,st:0,t:0};
function kstatInit(){KST.st=C3.kappa2Beat?6:KST.st===5?5:0;KST.t=0;}
function kstatUpdate(dt){if(CH<3)return;if(C3.kappa2Beat){KST.st=6;return;}
  if(KST.st===1){const tx=ERX+KST.x+110,ty=ERY+KST.y+24;if(amrWalk(tx,ty,110,dt)){amrFace(ERX+KST.x);KST.st=2;KST.t=0;try{sfxJingle&&sfxPage(.9);}catch(e){}}return;}
  if(KST.st===2){KST.t+=dt;if(KST.t>2.6){KST.st=3;KST.t=0;kstatWake();}return;}}
function kstatAmrStep(){return CH>=3&&KST.st>=1&&KST.st<=2;}   /* Amroth isn't following Lum while he walks up with the elixir */
function kstatInspect(){if(!C3.party)return talk([['Lum',"A statue of some strange creature… it looks so lifelike."]]);
  if(KST.st===5)return kstatFight();
  const ask=()=>askChoice('Use the Stonebane Elixir?',[['Yes',()=>{WEVENT.on=true;KST.st=1;KST.t=0;}],['No',()=>talk([['Amroth',"Perhaps it's best left as it is… for now."]])]]);
  if(C3.kstatSeen)return talk([['Amroth',"I wonder… should I use a Stonebane Elixir on it?"]],false,ask);
  C3.kstatSeen=1;talk([['Lum',"What a strange statue… it looks so lifelike!"],['Alma',"Every strand of hair, every scale… as if it turned to stone mid-step."],['Sariel',"It's looking right at us!"],
    ['Amroth',"I wonder… Stonebane freed you from the stone once, Lum. Should I use one on this?"]],false,ask);}
function kstatWake(){talk([['Lum',"It's moving!"],['Amroth',"It's alive! Everyone, get back!"]],false,()=>{WEVENT.on=false;kstatFight();});}
function kstatFight(){KST.st=5;BATTLE.kappaBlue=1;BATTLE.kappaGreen=0;startEncounter({kind:'kappa',scene:'thorn',x:ERX+KST.x,y:ERY+KST.y,face:-1,s:1,pack:1,calm:0,boss:1,noFlee:1,
  onWin:()=>{C3.kappa2Beat=1;KST.st=6;BATTLE.kappaBlue=0;setTimeout(()=>talk([['Lum',"It's gone… and it left its saucer behind!"]],false,()=>{sfxPage&&sfxPage(.8);giveItem('kappasaucer');}),700);},
  onLose:()=>{KST.st=5;BATTLE.kappaBlue=0;ch2Respawn();}},'normal');}
function drawKStat(o){const x=o.x,y=o.y,h=KAPPA_MAPH,k=KST.st===2?clamp((KST.t-.6)/1.6,0,1):KST.st>=3?1:0;
  ctx.save();ctx.globalAlpha=.3;ctx.fillStyle='#0a0a14';ctx.beginPath();ctx.ellipse(x,y,48,14,0,0,TAU);ctx.fill();ctx.restore();
  if(k<1&&ready(IMG.kappa_stone)){const w=h*200/262;ctx.save();ctx.globalAlpha*=1-k;ctx.drawImage(IMG.kappa_stone,x-w/2,y-h*.985,w,h);ctx.restore();}
  if(k>0)c1Frame(ctx,'kappa_blue','down',KST.st>=3?Math.floor(T*5)%6:0,x,y,h,false,k,0);
  if(KST.st===2){const g=Math.min(1,KST.t/.6)*(1-clamp((KST.t-2)/.6,0,1));ctx.save();ctx.globalCompositeOperation='lighter';
    const rg=ctx.createRadialGradient(x,y-100,6,x,y-100,170);rg.addColorStop(0,`rgba(170,220,255,${.55*g})`);rg.addColorStop(1,'rgba(170,220,255,0)');ctx.fillStyle=rg;ctx.fillRect(x-190,y-280,380,380);
    for(let i=0;i<14;i++){const a=i*2.4+KST.t*2,r=30+((i*17+KST.t*60)%50);ctx.fillStyle=`rgba(220,240,255,${.8*g})`;ctx.beginPath();ctx.arc(x+Math.cos(a)*r*1.3,y-100+Math.sin(a)*r*1.8-KST.t*14%40,2.5,0,TAU);ctx.fill();}ctx.restore();}}   /* the elixir's light */
THINT.push({x:0,y:0,get reach(){return inER()&&CH>=3&&(KST.st===0||KST.st===5)&&!WEVENT.on?90:-1},onInteract:()=>kstatInspect()});
Object.defineProperties(THINT[THINT.length-1],{x:{get(){return ERX+KST.x}},y:{get(){return ERY+KST.y}}});
