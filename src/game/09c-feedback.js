/* ---------- playtest: build label, feedback reports, and a friendly screen if the game stops ----------
   BUILD_ID (00-boot, filled in by build.mjs: date · commit) shows at the foot of the title screen and in Settings.
   Feedback (Settings ▸ Feedback, openFeedback): a small window with a note box; Send shares a screenshot of the
   game plus a report (build, chapter, area, task, party, device) through the phone's share sheet; where files
   can't be shared (most desktops) it copies the report, saves the screenshot, and opens an email when
   FEEDBACK_EMAIL is set. Errors are kept in ERRLOG; if one stops the frame loop (no frame for over a second),
   the crash window offers Send report and Reload (progress is kept up to the last save). */
const FEEDBACK_EMAIL='';
const ERRLOG=[];let FBCRASH=0;   /* tests set it (crashTest) to make the next frame throw */
function crashTest(){FBCRASH=1;}
function drawTitleFooter(){ctx.save();ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle='rgba(47,42,58,.38)';ctx.font='12px Alegreya, Georgia, serif';
  const y=H-14;ctx.fillText('Playtest build '+BUILD_ID,W/2,y);
  if(LOAD.done<LOAD.n){const bw=Math.min(160,W*.4),bx=(W-bw)/2,by=y-22;ctx.fillStyle='rgba(47,42,58,.1)';rr(bx,by,bw,4,2);ctx.fill();ctx.fillStyle='rgba(196,154,78,.85)';rr(bx,by,Math.max(4,bw*LOAD.done/LOAD.n),4,2);ctx.fill();}
  ctx.restore();}
function fbArea(){try{
  if(SCENE==='dun'){const r=DROOMS[DUN.room]||{};return 'room '+DUN.room+(r.name?' ('+r.name+')':'');}
  if(SCENE==='thorn'){const L=[[()=>inUH(),'Undara Harbor'],[()=>inMS(),'Misty Shores'],[()=>inER(),'Evermist Ridge'],[()=>inMT(),'Mountainside Trail'],[()=>inVF(),'Verdant Forest'],[()=>inIS(),'Island Ruins'],[()=>inBV(),'Breezevale Cove'],[()=>inBW(),'Coastal Breezeway'],[()=>inGrove(),'Evergreen Grove'],[()=>inHome(),"Amroth's home"]];
    for(const [f,n] of L){try{if(f())return n;}catch(e){}}return 'Stranglethorn';}
  return SCENE;}catch(e){return '?';}}
function fbReport(note,err){const s=[];const add=(k,v)=>s.push(k+': '+v);
  add("Lum's Magic Shop",BUILD_ID);
  try{add('Chapter',CH===0?'Prologue':'Chapter '+CH);}catch(e){}
  add('Where',fbArea());
  try{add('Position',Math.round(lum.x)+', '+Math.round(lum.y));}catch(e){}
  try{if(GOAL&&GOAL.text)add('Task',GOAL.text);}catch(e){}
  try{if(typeof PARTY_ORDER!=='undefined')add('Party',PARTY_ORDER.join(', '));}catch(e){}
  try{if(BATTLE.on)add('In battle with',BATTLE.foes.map(f=>f.kind).join(', '));}catch(e){}
  add('Screen',W+'x'+H+(TOUCHUI()?' touch':''));add('Device',navigator.userAgent);
  const errs=err?[err,...ERRLOG.filter(e=>e!==err)]:ERRLOG;if(errs.length)s.push('','Errors:',...errs.slice(-5).map(e=>'- '+e));
  return (note?note.trim()+'\n\n':'')+'---\n'+s.join('\n');}
/* a screenshot of the game as it stands (the settings panel left out) */
function fbSnap(){return new Promise(res=>{try{const wasSet=SETUI.on;SETUI.on=false;try{if(BATTLE.on)renderBattle();else render();}catch(e){}SETUI.on=wasSet;cv.toBlob(b=>res(b),'image/jpeg',.85);}catch(e){res(null);}});}
const FB={el:null};
function fbBuild(){if(FB.el)return FB.el;const d=document.createElement('div');d.id='fb';
  d.innerHTML=`<div class="fb-card"><div class="fb-title">Send Feedback</div>
  <div class="fb-sub" id="fb-sub">Tell us what happened, what confused you, or what you loved. A screenshot and details about where you are in the game are added for you.</div>
  <textarea id="fb-note" rows="5" placeholder="What happened?"></textarea>
  <div class="fb-msg" id="fb-msg"></div>
  <div class="fb-row"><button id="fb-cancel" class="fb-b2">Cancel</button><button id="fb-send" class="fb-b1">Send</button></div></div>`;
  const st=document.createElement('style');st.textContent=`#fb{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(10,8,16,.72);z-index:50;padding:16px;box-sizing:border-box}
  #fb .fb-card{background:#fbf3dd;border:3px solid #c49a4e;border-radius:20px;max-width:380px;width:100%;padding:20px 20px 18px;box-shadow:0 8px 24px rgba(0,0,0,.35);font-family:Alegreya,Georgia,serif;color:#3b2a1c;box-sizing:border-box}
  #fb .fb-title{font:700 24px "Alegreya SC",Georgia,serif;color:#5a2e22;text-align:center;margin-bottom:8px}
  #fb .fb-sub{font-size:15px;line-height:1.35;margin-bottom:12px;text-align:center}
  #fb textarea{width:100%;box-sizing:border-box;border:1.5px solid #d6c39a;border-radius:12px;background:#fffaf0;padding:10px 12px;font:16px Alegreya,Georgia,serif;color:#3b2a1c;resize:vertical}
  #fb .fb-msg{font-size:14px;min-height:18px;margin:8px 2px 4px;color:#5a3478;text-align:center}
  #fb .fb-row{display:flex;gap:10px;margin-top:6px}
  #fb button{flex:1;height:44px;border-radius:12px;font:700 17px "Alegreya SC",Georgia,serif;cursor:pointer}
  #fb .fb-b1{background:#7a4f9a;color:#fbf3dd;border:none}#fb .fb-b2{background:#efe2c2;color:#5a3d22;border:1.5px solid #d6c39a}`;
  document.head.appendChild(st);document.body.appendChild(d);FB.el=d;
  for(const ev of ['keydown','keyup','pointerdown','touchstart','wheel'])d.addEventListener(ev,e=>e.stopPropagation());
  d.querySelector('#fb-cancel').onclick=()=>fbClose();d.querySelector('#fb-send').onclick=()=>fbSend();return d;}
function openFeedback(err){const d=fbBuild();FB.err=err||null;FB.crash=!!err;fbSnap().then(b=>FB.shot=b);
  d.querySelector('.fb-title').textContent=err?'Something went wrong':'Send Feedback';
  d.querySelector('#fb-sub').textContent=err?"Sorry! The game hit a problem and stopped. Your progress is kept up to your last save. Sending a report helps us fix it.":'Tell us what happened, what confused you, or what you loved. A screenshot and details about where you are in the game are added for you.';
  d.querySelector('#fb-note').placeholder=err?'What were you doing when it stopped? (optional)':'What happened?';
  d.querySelector('#fb-cancel').textContent=err?'Reload':'Cancel';d.querySelector('#fb-msg').textContent='';d.querySelector('#fb-send').textContent=err?'Send report':'Send';
  d.style.display='flex';try{sfxPage&&sfxPage(.4);}catch(e){}}
function fbClose(){if(!FB.el)return;if(FB.crash){location.reload();return;}FB.el.style.display='none';FB.el.querySelector('#fb-note').value='';}
async function fbSend(){const d=FB.el,msg=d.querySelector('#fb-msg'),note=d.querySelector('#fb-note').value,text=fbReport(note,FB.err);
  const blob=FB.shot||await fbSnap();const file=blob?new File([blob],'lums-magic-shop-report.jpg',{type:'image/jpeg'}):null;
  try{if(file&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Lum's Magic Shop feedback",text});fbDone();return;}}
  catch(e){if(e&&e.name==='AbortError'){msg.textContent='Not sent. You can try again.';return;}}
  let copied=false;try{await navigator.clipboard.writeText(text);copied=true;}catch(e){}
  if(file){try{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.appendChild(a);a.click();a.remove();}catch(e){}}
  if(FEEDBACK_EMAIL){location.href='mailto:'+FEEDBACK_EMAIL+'?subject='+encodeURIComponent("Lum's Magic Shop feedback ("+BUILD_ID+')')+'&body='+encodeURIComponent(text+'\n\n(Please attach the screenshot that just downloaded.)');msg.textContent='Your email app is opening. Please attach the screenshot that just downloaded.';return;}
  msg.textContent=copied?'Report copied, and a screenshot saved. Paste the report into a message to the designer and attach the screenshot.':'A screenshot was saved. Please send it to the designer with a note.';}
function fbDone(){const d=FB.el;d.querySelector('#fb-msg').textContent='Thank you! Your feedback was sent.';d.querySelector('#fb-note').value='';if(!FB.crash)setTimeout(()=>{if(d.style.display!=='none')fbClose();},1400);}
/* errors: kept for reports; if the game has stopped drawing, show the crash window */
function fbErr(m){ERRLOG.push(String(m).slice(0,400));if(ERRLOG.length>20)ERRLOG.shift();
  setTimeout(()=>{if(document.visibilityState!=='visible'||(FB.el&&FB.el.style.display==='flex'))return;if(performance.now()-LASTFRAME>1200)openFeedback(ERRLOG[ERRLOG.length-1]);},1500);}
addEventListener('error',e=>fbErr((e.message||'error')+(e.lineno?' @'+e.lineno+':'+e.colno:'')+(e.error&&e.error.stack?' | '+e.error.stack.split('\n').slice(0,3).join(' / '):'')));
addEventListener('unhandledrejection',e=>fbErr('promise: '+((e.reason&&(e.reason.stack||e.reason.message))||e.reason)));
