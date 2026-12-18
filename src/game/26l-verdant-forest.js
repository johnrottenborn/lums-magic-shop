/* ---------- Chapter 3: the Verdant Forest, through the east door of Amroth's home ----------
   About twice the size of Evergreen Grove. Lum comes in at the south-west corner. The grove's evergreens, bushes and flowers are
   scattered through it in clumps with open grass between; several small, shallow rivers wind through it (walkable: the party wade
   through) and all meet in the top-right corner, where a door leads on to the riverside trail (the Mountainside Trail, 26k).
   Built as another region of the Stranglethorn world, east of the Mountainside Trail. */
const VFX=MTX+4500,VFY=500,VFW=2600,VFH=3000,VFT={t:99};
const inVF=()=>lum.x>VFX-300&&lum.x<VFX+VFW+800;   /* (Evermist Ridge lies further east) */
const VFH_=(a,b)=>hash(a,b,5521);
const VF_IN={x:230,y:2830},VF_OUT={x:2440,y:330},VF_MEET={x:2300,y:560},VF_RW=36;   /* the way in (back to Amroth's home); the way on (the riverside trail); where the rivers meet */
/* the rivers, each winding to where they meet; the last runs out east past the door */
const VF_RIVERS=[[[-80,2360],[300,2280],[620,2050],[820,1720],[1180,1520],[1500,1220],[1760,980],[2040,720],[2300,560]],
  [[1560,3080],[1640,2700],[1900,2420],[2280,2150],[2420,1760],[2260,1380],[2380,1000],[2300,640],[2300,560]],
  [[-80,980],[300,1060],[620,880],[960,940],[1280,700],[1620,560],[1980,560],[2300,560]],
  [[860,190],[1000,300],[1300,370],[1640,320],[1980,420],[2140,500],[2300,560]],
  [[2300,560],[2460,500],[2700,470]]].map(r=>splinePts(r.map(([x,y])=>[x+VFX,y+VFY]),18));
/* each river's half width (the outflow past the door is the widest), and the pool where they meet: an uneven, lopsided shape, not a circle */
const VF_RWS=[34,30,32,28,104],VF_POOL=(()=>{const out=[],n=14;for(let i=0;i<n;i++){const a=i/n*TAU,r=1+.22*Math.sin(a*2+.7)+.13*Math.sin(a*3+2.1)+.08*Math.sin(a*5);out.push([VFX+VF_MEET.x+12+Math.cos(a)*92*r,VFY+VF_MEET.y+Math.sin(a)*58*r]);}return out;})();
/* distance from the water's edge, measured as if every river were VF_RW wide (so "< VF_RW" means standing in the water) */
function vfRiverDist(x,y){let best=1e9;VF_RIVERS.forEach((P,ri)=>{const ex=VF_RWS[ri]-VF_RW;for(let i=0;i<P.length-1;i++){const [ax,ay]=P[i],[bx,by]=P[i+1],dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1);best=Math.min(best,Math.hypot(x-ax-dx*t,y-ay-dy*t)-ex);}});
  const mx=VFX+VF_MEET.x+12,my=VFY+VF_MEET.y;best=Math.min(best,(Math.hypot(x-mx,(y-my)*1.55)-95)+VF_RW);return best;}
/* evergreens in clumps (a soft noise field), never on the water, the ways in and out kept open */
const VF_TRUNKS=[],VF_SPOTS=[],VF_SHRUBS=[];
const VF_TREEK=1.9,VF_NORTH=230;   /* VF_NORTH: the mountain wall along the whole north edge (like the Mountainside Trail's face that shows in the top-left corner); the forest floor starts below it */   /* the Verdant Forest's trees are old and tall: drawn 1.9x the grove's size, trunks a little wider */
{const field=(x,y)=>Math.sin(x*.0042+1.3)*Math.cos(y*.0037-.6)+.6*Math.sin((x+y)*.0061+2.1)+.4*Math.cos((x-y)*.0049);let k=0;
  for(let gy=80;gy<VFH;gy+=124)for(let gx=30;gx<VFW;gx+=136){k++;const lx=gx+(VFH_(k,1)-.5)*60,ly=gy+(VFH_(k,2)-.5)*50,x=lx+VFX,y=ly+VFY;
    if(Math.hypot(lx-VF_IN.x,ly-VF_IN.y)<300||Math.hypot(lx-VF_OUT.x,ly-VF_OUT.y)<300)continue;
    const rd=vfRiverDist(x,y);if(rd<VF_RW+40||ly<VF_NORTH+90||Math.hypot(lx-VF_MEET.x,(ly-VF_MEET.y)*1.3)<380||Math.abs(lx-VF_MEET.x)<460&&ly>VF_MEET.y&&ly<VF_MEET.y+820)continue;   /* the rivers' meeting stays open to see */const f=field(lx,ly);
    if(f>.35&&VFH_(k,3)<.62){const [img,w]=HTREES[Math.floor(VFH_(k,4)*HTREES.length)];VF_TRUNKS.push([lx,ly]);VF_SPOTS.push({lx,ly,img,w:w*VF_TREEK*(.75+VFH_(k,5)*.35),flip:VFH_(k,6)<.5});}
    else if(f>.05&&VFH_(k,7)<.22&&rd>VF_RW+55)VF_SHRUBS.push({lx,ly,k:[1,3,10,5][Math.floor(VFH_(k,8)*4)],s:.75+VFH_(k,9)*.3,flip:VFH_(k,10)<.5});}}
/* the south of the forest filled out: more old trees and shrubs across the whole bottom, right of the open glade at the way in */
{let k=9000;for(let gy=2380;gy<VFH-40;gy+=110)for(let gx=380;gx<VFW-60;gx+=118){k++;const lx=gx+(VFH_(k,1)-.5)*70,ly=gy+(VFH_(k,2)-.5)*56,x=lx+VFX,y=ly+VFY;
  if(Math.hypot(lx-VF_IN.x,(ly-VF_IN.y)*1.2)<430||vfRiverDist(x,y)<VF_RW+50)continue;let nt=1e9;for(const [tx,ty] of VF_TRUNKS)nt=Math.min(nt,Math.hypot(lx-tx,(ly-ty)*1.4));
  const h=VFH_(k,3);if(h<.16&&nt>320){const [img,w]=HTREES[Math.floor(VFH_(k,4)*HTREES.length)];VF_TRUNKS.push([lx,ly]);VF_SPOTS.push({lx,ly,img,w:w*VF_TREEK*(.75+VFH_(k,5)*.35),flip:VFH_(k,6)<.5});}
  else if(h>.55&&h<.82&&nt>70&&vfRiverDist(x,y)>VF_RW+55)VF_SHRUBS.push({lx,ly,k:[1,3,10,5][Math.floor(VFH_(k,8)*4)],s:.75+VFH_(k,9)*.3,flip:VFH_(k,10)<.5});}}
const vfNearTree=(lx,ly)=>{let b=1e9;for(const [tx,ty] of VF_TRUNKS)b=Math.min(b,Math.hypot(lx-tx,(ly-ty)*1.4));return b;};
/* berry bushes to forage, along the tree line */
const VF_FORAGE=[[500,2500,6],[900,2200,0],[1300,2600,4],[700,1400,6],[1150,1100,0],[1900,1900,4],[2100,2600,6],[1500,800,0],[600,500,4],[2000,1300,6],[1641,2341,'dry'],[104,2352,'dry'],[1750,650,'mint'],[2240,900,'mint'],[275,725,'mint']]
  .map(([x,y,k])=>dryF({x:x+VFX,y:y+VFY,k,id:FORAGE_MAP[k],n:2,picked:0}));
for(const f of VF_FORAGE){if(f.dry)continue;let best=null;   /* the dried and moonmint bushes are placed by hand */ for(let r=0;r<420&&!best;r+=12)for(let a=0;a<TAU;a+=TAU/24){const x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r,lx=x-VFX,ly=y-VFY,nt=vfNearTree(lx,ly);if(vfRiverDist(x,y)<VF_RW+60||nt<60||nt>130||lx<80||lx>VFW-80||ly<150||ly>VFH-120)continue;best=[x,y];break;}if(best)[f.x,f.y]=best;}
function vfFree(x,y){const lx=x-VFX,ly=y-VFY;
  if(lx<30||lx>VFW-30||ly<VF_NORTH+20||ly>VFH-60)return false;
  for(const [tx,ty] of VF_TRUNKS)if(Math.abs(lx-tx)<48&&ly-ty<18&&ty-ly<28)return false;   /* the grass and the shallow rivers are open; only the trunks are solid */
  for(const f of VF_FORAGE)if(((x-f.x)/40)**2+((y-f.y)/18)**2<1)return false;
  return true;}
function vfProps(P){const X=x=>x+VFX,Y=y=>y+VFY;
  for(const h of VF_SHRUBS)P.push({t:'shrub',k:h.k,x:X(h.lx),y:Y(h.ly),s:SHR[h.k].s*h.s,flip:h.flip,ph:h.lx*.01});
  for(const t of VF_SPOTS)P.push({t:'tree',img:t.img,x:X(t.lx),y:Y(t.ly),w:t.w,flip:t.flip,base:.95});
  for(let gy=0;gy<VFH+200;gy+=160){P.push({t:'tree',img:'hfir',x:X(gy>2300?-250:-60),y:Y(gy),w:260*VF_TREEK,flip:false,base:.95});if(gy>VF_MEET.y+520)P.push({t:'tree',img:'hbig',x:X(VFW+70),y:Y(gy),w:380*VF_TREEK,flip:true,base:.95});}   /* woods beyond the edges */
  for(let gx=-120,k=0;gx<VFW+200;gx+=150,k++){if(gx<560)continue;const [img,w]=HTREES[Math.floor(VFH_(k,71)*HTREES.length)];P.push({t:'tree',img,x:X(gx+(VFH_(k,72)-.5)*60),y:Y(VFH+150+VFH_(k,73)*50),w:w*(.85+VFH_(k,74)*.3),flip:VFH_(k,75)<.5,base:.95});P.push({t:'shrub',k:[1,3,10,5][k%4],x:X(gx+70),y:Y(VFH-30+VFH_(k,76)*30),s:SHR[[1,3,10,5][k%4]].s*1.1,flip:k%2===1,ph:gx*.01});}   /* low woods and bushes past the bottom edge (the glade at the way in left open) */
  for(let x=-380;x<VFW+600;x+=760)P.push({t:'mt',img:'worldbind_cliff',x:X(x),y:Y(VF_NORTH),w:1180,flip:(Math.round((x+380)/760))%2===1,solid:1});   /* the mountain wall along the top, the same grey face as the trail's */
  const KINDS=['lavender','rose','delph','magic','mint'];
  for(let i=0;i<420;i++){const lx=60+VFH_(i,81)*(VFW-120),ly=160+VFH_(i,82)*(VFH-260),x=X(lx),y=Y(ly);if(!vfFree(x,y)||vfRiverDist(x,y)<VF_RW+30||vfNearTree(lx,ly)>150)continue;
    const n=1+Math.floor(VFH_(i,83)*3);for(let j=0;j<n;j++)P.push({t:'plant',w:70,kind:KINDS[Math.floor(VFH_(i,84)*KINDS.length)],i:Math.floor(VFH_(i+j,85)*4),x:x+j*22-20,y:y+(j%2)*10,s:.8+VFH_(i+j,86)*.4,flip:VFH_(i+j,87)<.5,ph:VFH_(i+j,88)*TAU});}
  for(const f of VF_FORAGE)P.push({t:'shrub',k:f.k,x:f.x,y:f.y,s:SHR[f.k].s*.85,flip:f.x%2<1,ph:f.x*.01,...dryProp(f)});vfSeamProps(P);}
/* the rivers: muddy banks, the designer's stony-stream water, ripples running toward the meeting point; a ring round anyone wading */
function vfRibbon(P,off){const L=[],R=[];for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,[x,y]=P[i];L.push([x+nx*off,y+ny*off]);R.push([x-nx*off,y-ny*off]);}
  ctx.moveTo(...L[0]);for(const p of L)ctx.lineTo(...p);for(let i=R.length-1;i>=0;i--)ctx.lineTo(...R[i]);ctx.closePath();}
/* the rivers drawn as round-jointed strokes, so where they meet they merge into one body of water with no seams or gaps; an uneven pool at the
   meeting, muddy pebbly banks, the designer's stony-stream water, ripples running downstream and little rocks along the banks and in the shallows */
const VF_STONES=(()=>{const out=[];VF_RIVERS.forEach((P,ri)=>{for(let i=3;i<P.length-3;i+=3){const h=VFH_(ri*97+i,5);if(h>.55)continue;const [ax,ay]=P[i],[bx,by]=P[i+1],d=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/d,ny=(bx-ax)/d,side=VFH_(ri*97+i,6)<.5?-1:1,inw=VFH_(ri*97+i,7)<.35,o=VF_RWS[ri]*(inw?VFH_(ri*97+i,8)*.7:1+VFH_(ri*97+i,8)*.25)*side;
  out.push({x:ax+nx*o,y:ay+ny*o,s:inw?12+VFH_(ri*97+i,9)*8:14+VFH_(ri*97+i,9)*14,img:['crockegg','crockpile','crockheap'][Math.floor(VFH_(ri*97+i,10)*3)],inw,flip:VFH_(ri*97+i,11)<.5});}});return out;})();
/* rocks heaped over every seam where two rivers' banks meet (and where a river meets the pool), so the joins never show a sharp corner
   (on phones the softened river shape can't be drawn, so these do the job); and a heap where the north stream leaves the mountain wall */
const VF_SEAMS=(()=>{const out=[],segD=(x,y,P)=>{let b=1e9;for(let i=0;i<P.length-1;i++)b=Math.min(b,segDist(x,y,P[i],P[i+1]));return b;},
    mx=VFX+VF_MEET.x+12,my=VFY+VF_MEET.y,inPool=(x,y,m)=>Math.hypot(x-mx,(y-my)*1.55)<95+m;
  VF_RIVERS.forEach((A,ai)=>{for(let i=1;i<A.length-1;i++){const a=A[i-1],b=A[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d;
    for(const sd of [-1,1]){const x=A[i][0]+nx*sd*VF_RWS[ai],y=A[i][1]+ny*sd*VF_RWS[ai];let hit=false,inside=false;
      VF_RIVERS.forEach((B,bi)=>{if(bi===ai)return;const dd=segD(x,y,B)-VF_RWS[bi];if(Math.abs(dd)<9)hit=true;else if(dd<-9)inside=true;});
      const pd=Math.hypot(x-mx,(y-my)*1.55)-95;if(Math.abs(pd)<9)hit=true;else if(pd<-9)inside=true;
      if(hit&&!inside&&!out.some(p=>Math.hypot(p[0]-x,p[1]-y)<70))out.push([x,y]);}}});
  return out;})();
function vfSeamProps(P){VF_SEAMS.forEach(([x,y],i)=>{const R=[['crockpile',84,0,0],['crockheap',58,-34,12],['crockegg',44,36,8],['crockegg',30,-12,26],['crockegg',24,22,-14]];
    R.forEach(([img,w,ox,oy],j)=>P.push({t:'mt',img,x:x+ox*(VFH_(i,j+20)<.5?1:-1),y:y+oy,w:w*(.85+VFH_(i,j+30)*.35),flip:VFH_(i,j+40)<.5,tint:1}));});
  const S=VF_RIVERS[3];let k=0;while(k<S.length-1&&S[k][1]<VFY+VF_NORTH+12)k++;const [sx,sy]=S[k];   /* the north stream, where it comes out from under the mountain */
  [['crockpile',150,0,4],['crockheap',110,-80,-2],['crockheap',96,84,0],['crockpile',80,-40,22],['crockegg',54,50,24],['crockegg',40,-104,18],['crockegg',34,112,18],['crockegg',26,8,34]]
    .forEach(([img,w,ox,oy],j)=>P.push({t:'mt',img,x:sx+ox,y:sy+oy,w,flip:j%2===1,tint:1}));}
/* The rivers' shape is drawn once, then softened (blurred and cut back to a hard edge) so every fork and join is a smooth, rounded
   curve instead of the sharp V two crossing strokes leave. The banks are baked into one picture at half size; the water is the
   designer's water_rocks art, laid over the screen each frame and cut to the softened shape, so it stays crisp. */
const VFRA={};
function vfRiverArt(strokeAll){const im=IMG.water_rocks;if(!ready(im))return false;const S=.5,bx=VFX-200,by=VFY,bw=VFW+400,bh=VFH,cw=Math.ceil(bw*S),ch=Math.ceil(bh*S);
  if(!VFRA.water){const mask=extra=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d');g.setTransform(S,0,0,S,-bx*S,-by*S);g.lineJoin='round';g.lineCap='round';
      const keep=ctx;ctx=g;strokeAll(extra,'#fff');ctx=keep;   /* the same river strokes and pool, white */
      const b=document.createElement('canvas');b.width=cw;b.height=ch;const h=b.getContext('2d');h.filter='blur('+Math.round(13*S)+'px)';h.drawImage(c,0,0);h.filter='none';
      const d=h.getImageData(0,0,cw,ch),a=d.data;for(let i=3;i<a.length;i+=4){const v=clamp((a[i]-104)*5.3,0,255);a[i-3]=a[i-2]=a[i-1]=255;a[i]=v;}h.putImageData(d,0,0);return b;};
    const tint=(m,style)=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d');g.drawImage(m,0,0);g.globalCompositeOperation='source-in';g.fillStyle=style;g.fillRect(0,0,cw,ch);return c;};
    const banks=document.createElement('canvas');banks.width=cw;banks.height=ch;const g=banks.getContext('2d');
    g.drawImage(tint(mask(16),'rgba(84,74,52,.42)'),0,0);g.drawImage(tint(mask(7),'rgba(150,132,96,.55)'),0,0);g.drawImage(tint(mask(1.6),'rgba(40,32,20,.55)'),0,0);
    VFRA.banks=banks;VFRA.water=mask(0);VFRA.tmp=document.createElement('canvas');}
  ctx.drawImage(VFRA.banks,bx,by,bw,bh);
  const t=VFRA.tmp,M=ctx.getTransform();if(t.width!==ctx.canvas.width||t.height!==ctx.canvas.height){t.width=ctx.canvas.width;t.height=ctx.canvas.height;}
  const g=t.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,t.width,t.height);g.setTransform(M);
  g.fillStyle=waterPattern(g,'water_rocks',.5)||'#4d7b86';g.fillRect(bx,by,bw,bh);g.globalCompositeOperation='destination-in';g.drawImage(VFRA.water,bx,by,bw,bh);g.globalCompositeOperation='source-over';
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(t,0,0);ctx.restore();return true;}
function drawVFGround(x0,y0,x1,y1){if(x1<VFX-300)return;ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  const strokeAll=(extra,style)=>{ctx.strokeStyle=style;VF_RIVERS.forEach((P,ri)=>{ctx.lineWidth=(VF_RWS[ri]+extra)*2;ctx.beginPath();ctx.moveTo(...P[0]);for(const p of P)ctx.lineTo(...p);ctx.stroke();});
    ctx.fillStyle=style;ctx.beginPath();const Q=VF_POOL;for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];i?ctx.quadraticCurveTo(a[0],a[1],m[0],m[1]):ctx.moveTo(m[0],m[1]);}
    {const a=Q[0],b=Q[1];ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}ctx.closePath();if(extra)ctx.lineWidth=extra*2;else ctx.lineWidth=.1;ctx.fill();ctx.stroke();};
  if(!vfRiverArt(strokeAll)){strokeAll(16,'rgba(84,74,52,.42)');strokeAll(7,'rgba(150,132,96,.55)');strokeAll(1.6,'rgba(40,32,20,.5)');const wp=waterPattern(ctx,'water_rocks',.5)||'#4d7b86';strokeAll(0,wp);}
  ctx.save();ctx.strokeStyle='rgba(232,246,250,.34)';ctx.lineWidth=1.4;
  for(const [ri,P] of VF_RIVERS.entries())for(let i=0;i<(ri===4?18:28);i++){const q=(T*.85+VFH_(ri,i+40))%1,j=Math.min(P.length-2,Math.floor(((VFH_(ri,i+60)+1-q*.08)%1)*(P.length-1))),[ax,ay]=P[j+1],[bx,by]=P[j],d=Math.hypot(bx-ax,by-ay)||1,ux=(bx-ax)/d,uy=(by-ay)/d,o=(VFH_(ri,i+80)-.5)*VF_RWS[ri]*1.2,L_=16+VFH_(ri,i+90)*14;
    ctx.globalAlpha=Math.sin(q*Math.PI)*.9;ctx.beginPath();ctx.moveTo(ax-uy*o,ay+ux*o);ctx.quadraticCurveTo(ax-uy*o+ux*L_*.5-uy*3,ay+ux*o+uy*L_*.5+ux*3,ax-uy*o+ux*L_,ay+ux*o+uy*L_);ctx.stroke();}   /* ripples running downstream (the water runs against the order of each river's points, toward the south-west, as the designer asked) */
  /* foam flecks and long glints carried downstream at a steady pace, so the water visibly runs */
  ctx.lineCap='round';for(const [ri,P] of VF_RIVERS.entries()){const len=(P.length-1)*18,n=ri===4?14:Math.round(len/55);
    for(let i=0;i<n;i++){const f=1-((T*(ri===4?52:78))/len+VFH_(ri,i+200))%1,u=f*(P.length-1),j=Math.min(P.length-2,Math.floor(u)),t=u-j,[ax,ay]=P[j],[bx,by]=P[j+1],d=Math.hypot(bx-ax,by-ay)||1,ux=(bx-ax)/d,uy=(by-ay)/d,o=(VFH_(ri,i+300)-.5)*VF_RWS[ri]*1.3,x=ax+(bx-ax)*t-uy*o,y=ay+(by-ay)*t+ux*o,L_=VFH_(ri,i+400)<.5?26:10;
      ctx.globalAlpha=Math.min(1,f*8,(1-f)*8)*(L_>20?.32:.7);ctx.strokeStyle=L_>20?'rgba(236,248,252,1)':'rgba(250,252,252,1)';ctx.lineWidth=L_>20?2.2:3;ctx.beginPath();ctx.moveTo(x-ux*L_/2,y-uy*L_/2);ctx.lineTo(x+ux*L_/2,y+uy*L_/2);ctx.stroke();}}
  ctx.lineWidth=1.4;ctx.strokeStyle='rgba(232,246,250,.34)';
  {const mx=VFX+VF_MEET.x+12,my=VFY+VF_MEET.y;for(let i=0;i<4;i++){const q=(T*.35+i/4)%1;ctx.globalAlpha=(1-q)*.45;ctx.beginPath();ctx.ellipse(mx+Math.sin(i*2.3)*30,my+Math.cos(i*1.7)*14,10+q*46,4+q*18,0,0,TAU);ctx.stroke();}}   /* slow rings where the waters swirl together */
  ctx.restore();
  for(const st of VF_STONES){if(st.x<x0-60||st.x>x1+60||st.y<y0-60||st.y>y1+60)continue;const im=mtImg(st.img);if(!im)continue;const w=st.s*1.5,h=w*im.height/im.width;ctx.save();ctx.globalAlpha=st.inw?.8:.92;
    if(st.inw){ctx.strokeStyle='rgba(235,248,250,.45)';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(st.x,st.y,w*.62,w*.22,0,0,TAU);ctx.stroke();}   /* a little wake round stones in the water */
    ctx.translate(st.x,st.y);if(st.flip)ctx.scale(-1,1);ctx.drawImage(im,-w/2,-h+h*.12,w,h);ctx.restore();}
  for(const p of [lum,AMR,ALMF,C3.boy])if(p&&p.x>x0&&p.x<x1&&vfRiverDist(p.x,p.y)<VF_RW){const q=(T*1.3+(p===lum?0:.4))%1;ctx.globalAlpha=(1-q)*.6;ctx.strokeStyle='rgba(240,250,252,.9)';ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(p.x,p.y,16+q*26,5+q*8,0,0,TAU);ctx.stroke();}   /* wading */
  ctx.restore();}
function drawVFTitle(){if(!inVF()||VFT.t>=4.5||SCENE!=='thorn')return;VFT.t+=1/60;const a=Math.min(1,VFT.t*1.5,(4.5-VFT.t)*1.2);ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=a;ctx.textAlign='center';
  ctx.fillStyle='rgba(20,16,12,.55)';ctx.fillRect(0,H*.3-40,W,80);ctx.fillStyle='#f6ecd8';ctx.font=`600 ${Math.round(Math.min(30,W/13))}px Georgia,serif`;ctx.fillText('Verdant Forest',W/2,H*.3+10);ctx.restore();}
function enterVF(fromTrail){SCENE='thorn';const p=fromTrail?VF_OUT:VF_IN;lum.x=VFX+p.x+(fromTrail?-80:60);lum.y=VFY+p.y+(fromTrail?60:-60);lum.face=fromTrail?-1:1;lum.dir=fromTrail?'down':'up';lum.state='idle';lum.vx=lum.vy=0;cam.x=lum.x;cam.y=lum.y-50;THORN.t=99;VFT.t=fromTrail?99:0;}
/* the way back to Amroth's home can be taken anywhere along a strip of the left edge of the glade (the designer's circled area): the door
   point slides along it to the spot nearest Lum */
const VF_INSTRIP=[110,2380,2870];
const vfInY=()=>clamp(lum.y-VFY,VF_INSTRIP[1],VF_INSTRIP[2]);
THINT.push({get x(){return VFX+VF_INSTRIP[0];},get y(){return VFY+vfInY();},get reach(){return inVF()?150:-1;},door:true,onInteract:()=>goScene(enterHomeFromMT)},   /* back to Amroth's home */
  {get x(){return VFX+VFW-44;},get y(){return clamp(lum.y,VFY+VF_NORTH+40,VFY+VF_OUT.y+160);},get reach(){return inVF()&&lum.x>VFX+VFW-150&&lum.y<VFY+VF_OUT.y+200?110:-1;},door:true,onInteract:()=>goScene(()=>enterMT(false))});   /* on to the riverside trail: only in the top-right corner, by the wide river (the designer's call) */
for(const f of VF_FORAGE)THINT.push({x:f.x,y:f.y,get reach(){return inVF()?76:-1},forage:f,onInteract:()=>pickForage(f)});
/* roamers: Forest Foxes, Verdant Wisps and a Forest Dryad (ids 5700+, kept dead in C1.thDead) */
function addVFFoes(){if(CH<3||typeof VFX==='undefined'||THFOES.some(g=>g.vf))return;let id=5700;const dead=new Set(C1.thDead||[]);
  for(const [lx,ly,kind,pack] of [[700,2300,'ffox',1],[1300,2000,'gwisp',1],[1900,2600,'ffox',2],[600,1500,'gwisp',2],[1500,1500,'dryad',1],[1100,600,'ffox',1],[1900,1100,'gwisp',1],[2100,700,'dryad',1],[620,2050,'turtle',1],[1640,2700,'turtle',1],[2380,1000,'turtle',1],[960,940,'turtle',1]]){
    const x=VFX+lx,y=VFY+ly,myid=id++;if(dead.has(myid)||!vfFree(x,y))continue;
    THFOES.push({kind,vf:1,scene:'thorn',x,y,hx:x,hy:y,tx:x,ty:y,cx:x-TCW/2,cy:y-TCH/2,s:1,pack,calm:1,dead:0,t:rnd(0,4),ph:rnd(0,TAU),face:-1,id:myid,bl:0});}}
/* the first time the party reach one of the little rivers, Alma sees the rains have flooded the forest (placeholder lines) */
function updateVF(){if(!inVF()||SCENE!=='thorn'||CH<3||!C3.party||C3.vfFlood||DLG.active||FADE.dir||BATTLE.on||BATTLE.pending||WEVENT.on||MENU.open)return;
  if(vfRiverDist(lum.x,lum.y)<VF_RW+110){C3.vfFlood=1;lum.vx=lum.vy=0;talk([['Alma',"Oh my… look at all these little streams running through the trees."],['Alma',"The heavy rains must have flooded the forest. These were never here before."]]);}}
