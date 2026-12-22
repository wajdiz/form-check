import {REF, EX, BWBASE, GOALS, LEVELS, PLACES, PROGRAMS, tierOf, catOf, eqOf, noGear, eqLabel, CATS} from "./data.js";
import {smooth, metrics, normalize, track, pkeyOf, steadyOf, LIMB, progressOf, scoreRep, classify} from "./pose.js";
import {requestBody} from "../server/ai-relay/prompt.js";

const $ = id => document.getElementById(id);
const MODEL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
const VISION = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
const FACE_LIB = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/dist/face-api.esm.js";
const FACE_MODELS = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model";
const HKEY = "formcheck-history-v2";

const state = {ex:"squat", phase:"rest", work:null, reps:0, setScores:[], setEvents:[], frames:[], frameN:0,
  blocks:{}, running:false, facing:"user", stream:null, wake:null, voice:true, raf:0, sm:null,
  landmarker:null, trace:[], weight:null, faceOK:false, faceAt:0, faceBusy:false, profile:null, tick:0};
let faceapi=null;

/* ---------- storage, people, coach settings ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ls={
  get(k,d){ try{ const v=JSON.parse(localStorage.getItem(k)); return v===null||v===undefined?d:v; }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
};
function people(){
  let p=ls.get("formcheck-people",null);
  if(!Array.isArray(p)||!p.length){ p=[{id:"local",name:"Me"}]; ls.set("formcheck-people",p); }
  return p;
}
function pid(){
  if(state.user) return state.user.id;
  const p=people(), id=ls.get("formcheck-person","local");
  return p.some(x=>x.id===id) ? id : p[0].id;
}
function personName(){ return state.user ? state.user.name : people().find(x=>x.id===pid()).name; }
const DEFAULTS={goal:"general", level:"beginner", place:"gym", style:"encouraging", voice:true, count:true, tempo:true, range:"full", autoRest:true, face:false, three:false, commands:false, onboarded:false};
function coach(){ return {...DEFAULTS, ...ls.get("formcheck-coach-"+pid(),{})}; }
function setCoach(patch){ ls.set("formcheck-coach-"+pid(), {...coach(), ...patch}); }
function histOf(id,isUser){
  const h=ls.get(HKEY+"-"+id,null);
  if(h!==null) return h;
  return (isUser || id==="local") ? ls.get(HKEY,[]) : [];
}
function hist(){ return histOf(pid(), !!state.user); }
function saveHistory(entries){ ls.set(HKEY+"-"+pid(), [...entries, ...hist()].slice(0,400)); }
function weights(){ return ls.get("formcheck-w-"+pid(),{}); }
function myProgram(){ return ls.get("formcheck-myprog-"+pid(),[]).filter(k=>EX[k]); }
function setMyProgram(a){ ls.set("formcheck-myprog-"+pid(),a); }

function dose(){
  const c=coach(), g=GOALS[c.goal];
  const sets=Math.max(2, g.sets+(c.level==="beginner"?-1:c.level==="advanced"?1:0));
  return {sets, reps:g.reps, rest:g.rest, minRep:g.minRep};
}
function planFor(keys){ const d=dose(); return keys.map(k=>({ex:k, sets:d.sets, reps:d.reps, rest:d.rest})); }
function minutesFor(plan){ return Math.max(1, Math.round(plan.reduce((a,s)=>a+s.sets*(s.reps*3+s.rest),0)/60)); }

/* ---------- drawing helpers ---------- */
function figureSVG(p, ground, label, props, front){
  const seg=(a,b,cls="")=>a&&b?`<line class="${cls}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`:"";
  let s="";
  if(ground) s+=`<line class="gr" x1="6" y1="${ground}" x2="214" y2="${ground}"/>`;
  for(const q of props||[]) s+=`<line class="prop" x1="${q[0]}" y1="${q[1]}" x2="${q[2]}" y2="${q[3]}"/>`;
  if(front){
    s+=seg(p.S,p.S2)+seg(p.P,p.P2)+seg(p.S,p.P)+seg(p.S2,p.P2)
      +seg(p.S,p.E)+seg(p.E,p.W)+seg(p.S2,p.E2)+seg(p.E2,p.W2)
      +seg(p.P,p.K)+seg(p.K,p.A)+seg(p.P2,p.K2)+seg(p.K2,p.A2);
  }else{
    if(p.K2) s+=seg(p.P,p.K2,"far")+seg(p.K2,p.A2,"far");
    if(p.E2) s+=seg(p.S,p.E2,"far")+seg(p.E2,p.W2,"far");
    s+=seg(p.S,p.P)+seg(p.P,p.K)+seg(p.K,p.A)+seg(p.S,p.E)+seg(p.E,p.W);
  }
  s+=`<circle cx="${p.H[0]}" cy="${p.H[1]}" r="11"/>`;
  return `<svg viewBox="0 0 220 200" role="img" aria-label="${label}">${s}</svg>`;
}
function thumbs(key){
  const r=REF[key], n=EX[key].name;
  return `<div class="pair">
    <figure>${figureSVG(r.start,r.ground,n+": "+r.startLabel,r.props,r.front)}<figcaption>${r.startLabel}</figcaption></figure>
    <figure>${figureSVG(r.work,r.ground,n+": "+r.workLabel,r.props,r.front)}<figcaption>${r.workLabel}</figcaption></figure>
  </div>`;
}
function drawPose(ctx,W,H,p,bad){
  const px=q=>[q[0]*W,q[1]*H], isBad=k=>bad.has(k.replace("2",""));
  const segs=[["S","E"],["E","W"],["S","P"],["P","K"],["K","A"],["S2","E2"],["E2","W2"],["S2","P2"],["P2","K2"],["K2","A2"],["S","S2"],["P","P2"]];
  ctx.lineCap="round"; ctx.lineWidth=W*0.012;
  for(const [a,b] of segs){
    if(!p[a]||!p[b]) continue;
    const [x1,y1]=px(p[a]), [x2,y2]=px(p[b]);
    ctx.strokeStyle=(isBad(a)||isBad(b))?"#FFC046":"#5BE08F";
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  }
  for(const k of Object.keys(p)){
    const [x,y]=px(p[k]);
    ctx.fillStyle=isBad(k)?"#FFC046":"#FFFFFF";
    ctx.beginPath(); ctx.arc(x,y,W*(isBad(k)?0.02:0.012),0,Math.PI*2); ctx.fill();
  }
}
function draw(pn,bad){
  const cv=$("overlay"), ctx=cv.getContext("2d");
  ctx.clearRect(0,0,cv.width,cv.height);
  if(pn) drawPose(ctx,cv.width,cv.height,pn,bad);
}

/* ---------- coach voice and cues ---------- */
function setCue(text,kind){ const el=$("cue"); el.textContent=text; el.className="cue "+(kind||""); }
let voiceObj=null, coachN=0;
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function voiceList(){
  if(!("speechSynthesis" in window)) return [];
  const vs=speechSynthesis.getVoices(), en=vs.filter(v=>/^en/i.test(v.lang));
  return en.length ? en : vs;
}
/* Ranks the phone's voices so the most natural one is the default. Novelty and compact voices go last. */
function voiceScore(v){
  let n=0;
  if(/premium/i.test(v.name)) n+=50;
  if(/enhanced|natural|neural/i.test(v.name)) n+=40;
  if(/siri/i.test(v.name)) n+=30;
  if(/Ava|Evan|Zoe|Samantha|Nathan|Joelle|Noelle|Google US English|Aria|Jenny|Guy|Daniel|Karen/i.test(v.name)) n+=15;
  if(/en[-_]US/i.test(v.lang)) n+=5;
  if(/compact|eloquence|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Wobble|Zarvox|Trinoids|Whisper|Jester|Organ|Superstar|Fred|Junior|Ralph|Kathy|Grandma|Grandpa|Rocko|Shelley|Sandy|Flo|Eddy|Reed/i.test(v.name)) n-=60;
  return n;
}
function pickVoice(){
  const vs=voiceList(), want=ls.get("formcheck-voice","");
  voiceObj = vs.find(v=>v.name===want) || [...vs].sort((x,y)=>voiceScore(y)-voiceScore(x))[0] || null;
  fillVoices();
}
function fillVoices(){
  const sel=$("cVoiceSel"), vs=[...voiceList()].sort((x,y)=>voiceScore(y)-voiceScore(x));
  sel.innerHTML = vs.length ? vs.map(v=>`<option value="${esc(v.name)}"${voiceObj&&v.name===voiceObj.name?" selected":""}>${esc(v.name)}</option>`).join("") : `<option value="">No voices found on this device</option>`;
}
if("speechSynthesis" in window){ pickVoice(); speechSynthesis.onvoiceschanged=pickVoice; }
const PRAISE=["Nice rep.","Strong.","Clean, keep that.","Good control.","That's the one.","Smooth.","Just like that.","Looking good."];
const FIXES=["Next rep, ","One thing: ","Try this: ",""];
const SETDONE=["Set done.","That's the set.","Good set.","Nice work, set done."];
function restWords(sec){
  const m=Math.floor(sec/60), r=sec%60;
  if(!m) return sec+" seconds";
  if(!r) return m===1 ? "one minute" : m+" minutes";
  if(r===30) return m===1 ? "a minute and a half" : m+" and a half minutes";
  return (m===1 ? "a minute " : m+" minutes ")+r;
}
/* iPhone Safari only lets speech start from a tap. Speaking a silent phrase inside the tap unlocks later coaching. */
function unlockVoice(){
  if(!("speechSynthesis" in window)) return;
  const u=new SpeechSynthesisUtterance(" "); u.volume=0;
  speechSynthesis.speak(u);
}
/* Each sentence is spoken as its own utterance, which gives natural pauses between them. */
function say(t){
  if(!state.voice || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  for(const part of (t.match(/[^.!?]+[.!?]*/g)||[t])){
    const txt=part.trim(); if(!txt) continue;
    const u=new SpeechSynthesisUtterance(txt);
    if(voiceObj){ u.voice=voiceObj; u.lang=voiceObj.lang; }
    u.rate=1.03; u.pitch=1; u.volume=1;
    speechSynthesis.speak(u);
  }
}
/* Speaks a live correction mid-rep. Throttled so it does not repeat every frame or talk over itself. */
let liveLast={text:"",at:0};
function liveSpeak(text){
  if(!state.voice || !("speechSynthesis" in window)) return;
  const now=performance.now();
  if(text===liveLast.text && now-liveLast.at<12000) return;
  if(now-liveLast.at<4000 || speechSynthesis.speaking) return;
  liveLast={text, at:now};
  say(text);
}
function repSpeech(n,bad){
  const c=state.coach, parts=[];
  if(c.count) parts.push(n+".");
  if(bad.length) parts.push((c.style==="direct" ? "" : rnd(FIXES))+bad[0].text+".");
  else if(c.style==="encouraging" && (!c.count || n%3===0)) parts.push(rnd(PRAISE));
  const left=target()-n;
  if(c.count && left===2) parts.push("Two more.");
  if(c.count && left===1) parts.push("Last one.");
  if(parts.length) say(parts.join(" "));
}

/* ---------- workout engine ---------- */
function target(){ return state.plan[state.step].reps; }
function updateHud(){
  const st=state.plan[state.step];
  $("reps").textContent=state.reps;
  $("target").textContent="/"+st.reps;
  $("counter").style.setProperty("--p", Math.min(100, state.reps/st.reps*100));
  $("setNo").textContent = state.setIdx<st.sets ? `Set ${state.setIdx+1} of ${st.sets}` : "Extra set";
  $("exSelect").value=state.ex;
  $("tip").textContent=EX[state.ex].tip;
  if(!$("refBox").hidden) $("refBox").innerHTML=thumbs(state.ex);
}
function resetSet(){
  state.reps=0; state.setScores=[]; state.phase="rest"; state.work=null; state.setEvents=[];
  state.peaks=[]; state.durs=[]; state.peak=0; state.fatigueSaid=false; state.repLog=[]; state.confSum=0; state.confN=0;
  $("feedback").textContent=""; $("feedback").className="feedback";
  updateHud();
}
function ensureBlock(k){ if(!state.blocks[k]) state.blocks[k]={sets:[]}; return state.blocks[k]; }
function logSet(){
  if(state.reps===0) return null;
  const f=state.setScores.length ? state.setScores.reduce((a,b)=>a+b,0)/state.setScores.length : null;
  const blk=ensureBlock(state.ex); blk.planned=state.plan[state.step].sets;
  const set={reps:state.reps, form:f, frames:state.frames, events:state.setEvents, target:target(), log:state.repLog,
    conf:state.confN ? state.confSum/state.confN : null, rir:null};
  blk.sets.push(set);
  state.frames=[]; state.setEvents=[];
  return set;
}
function recordFrame(pn,bad,prog){
  if(!state.running) return;
  state.frameN++;
  if(state.frameN%3!==0 || state.frames.length>=3000) return;
  state.frames.push({t:performance.now(), p:pn, bad:[...bad], v:prog});
}
/* Scores one rep. Each check has a weight; checks whose measurement was not visible are left out and listed as not judged. */
function finishRep(){
  const ex=EX[state.ex], c=state.coach, w=state.work;
  const dur=(performance.now()-state.workAt)/1000;
  state.phase="rest"; state.work=null;
  if(dur<0.3 || state.peak<0.5){ state.peak=0; return; }
  const {items, unseen:unseenNow}=scoreRep(ex, w, {peak:state.peak, dur, asym:state.asymPeak, range:c.range, cal:state.cal[state.ex], tempo:c.tempo, minRep:state.dose.minRep});
  const unseen=state.unseen[state.ex]=state.unseen[state.ex]||{};
  for(const t of unseenNow) unseen[t]=state.repView;
  const bad=items.filter(x=>!x.ok);
  const tot=items.reduce((a,x)=>a+x.wt,0);
  const score=tot ? items.reduce((a,x)=>a+(x.ok?x.wt:0),0)/tot : 1;
  state.reps++;
  state.setScores.push(score);
  const kinds={};
  for(const it of items){ const k=kinds[it.kind]=kinds[it.kind]||[0,0]; k[0]+=it.ok?1:0; k[1]++; }
  state.repLog.push({n:state.reps, score:Math.round(score*100), notes:bad.map(x=>x.text), dur:+dur.toFixed(2), peak:+state.peak.toFixed(2),
    asym:state.asymPeak===null?null:Math.round(state.asymPeak), view:state.repView, f:state.repFrame, kinds});
  const tally=state.issues[state.ex]=state.issues[state.ex]||{};
  for(const b of bad) tally[b.text]=(tally[b.text]||0)+1;
  const text = bad.length ? `Rep ${state.reps}: ${bad.map(x=>x.text).join(". ")}.` : `Rep ${state.reps}: good form.`;
  if(bad.length) state.setEvents.push({idx:Math.max(0,state.frames.length-1), text});
  const fb=$("feedback"); fb.textContent=text; fb.className="feedback "+(bad.length?"warn":"good");
  state.peaks.push(state.peak); state.durs.push(dur); state.peak=0;
  updateHud();
  if(c.autoRest && state.reps>=target() && state.setIdx<state.plan[state.step].sets){ endSet(); return; }
  /* Fatigue: range has dropped, or reps have slowed a lot, compared with the first two reps. */
  const p=state.peaks, d=state.durs, n=p.length;
  if(!state.fatigueSaid && n>=4){
    const shorter=(p[n-1]+p[n-2]) < 0.8*(p[0]+p[1]), slower=(d[n-1]+d[n-2]) > 1.6*(d[0]+d[1]);
    if(shorter || slower){
      state.fatigueSaid=true;
      const msg = shorter ? "Your range is getting shorter. End the set if you can't keep full reps." : "Your reps are slowing down. One or two more good ones, then rest.";
      fb.textContent=msg; fb.className="feedback warn"; say(msg);
      return;
    }
  }
  repSpeech(state.reps,bad);
}
function endSet(){
  if(state.reps===0){ setCue("No reps yet in this set.",""); return; }
  const st=state.plan[state.step];
  state.lastSet=logSet(); state.setIdx++;
  let next;
  if(state.setIdx<st.sets){
    next=`Next: ${EX[state.ex].name}, set ${state.setIdx+1} of ${st.sets}, ${st.reps} reps`;
  }else if(state.step<state.plan.length-1){
    state.step++; state.setIdx=0;
    const n=state.plan[state.step]; state.ex=n.ex;
    next=`Next exercise: ${EX[n.ex].name}, ${n.sets} sets of ${n.reps}`;
  }else if(state.plan.length>1){
    say("That's the workout. Great work today.");
    stopWorkout(); return;
  }else{
    next="Planned sets done. Keep going after the rest, or tap Finish.";
  }
  resetSet();
  say(`${rnd(SETDONE)} Take ${restWords(st.rest)}.`);
  startRest(st.rest, next);
}
function startRest(sec,label){
  state.resting=true; state.restEnd=Date.now()+sec*1000; state.restSaid=false;
  $("restNext").textContent=label; $("rest").hidden=false;
  $("rirRow").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed","false"));
  tickRest();
}
function tickRest(){
  if(!state.resting || state.paused) return;
  const left=Math.ceil((state.restEnd-Date.now())/1000);
  $("restNum").textContent=Math.max(0,left);
  if(left<=5 && left>0 && !state.restSaid){ state.restSaid=true; say(rnd(["Get ready.","Almost time.","Set up for the next one."])); }
  if(left<=0){ endRest(); return; }
  state.restT=setTimeout(tickRest,250);
}
function endRest(){
  clearTimeout(state.restT);
  if(!state.resting) return;
  state.resting=false; $("rest").hidden=true;
  const st=state.plan[state.step];
  setCue("Start when you are ready.","");
  say(state.setIdx<st.sets ? `${EX[state.ex].name}, set ${state.setIdx+1}. ${rnd(["Let's go.","Off you go.","Start when you're set."])}` : "Go when you're ready.");
}

function pauseWorkout(){
  if(!state.running || state.paused) return;
  state.paused=true; state.pausedAt=Date.now();
  clearTimeout(state.restT);
  if(state.resting) state.restLeft=state.restEnd-Date.now();
  if("speechSynthesis" in window) speechSynthesis.cancel();
  const st=state.plan[state.step];
  $("pauseInfo").textContent = state.resting ? `${EX[state.ex].name}. Your rest timer is on hold.` : `${EX[state.ex].name}, ${state.reps} of ${st.reps} reps. Your count is kept.`;
  $("pauseBox").hidden=false;
  if(state.fileUrl) $("video").pause();
  releaseWake();
}
function resumeWorkout(){
  if(!state.paused) return;
  const gap=Date.now()-state.pausedAt;
  state.paused=false; $("pauseBox").hidden=true;
  state.startedAt+=gap; state.startAt+=gap; state.faceAt+=gap;
  state.phase="rest"; state.work=null; state.sm=null;
  requestWake();
  if(state.fileUrl) $("video").play().catch(()=>{});
  if(state.resting){ state.restEnd=Date.now()+state.restLeft; tickRest(); }
  else{ setCue("Start when you are ready.",""); say("Back to it."); }
}
/* Detect-my-exercise mode: watch a few seconds of movement, then pick the pattern and start counting. */
function autoStep(m,pn){
  draw(pn,new Set());
  const now=performance.now(), P=m.pts;
  state.autoBuf.push({t:now, knee:m.knee, elbow:m.elbow, hip:m.hip, raise:m.raise, lean:m.lean, lift:m.lift, drift:m.drift, wristUp:P.W&&P.S ? (P.W.y<P.S.y?1:0) : null});
  while(state.autoBuf.length && now-state.autoBuf[0].t>6000) state.autoBuf.shift();
  const guess=classify(state.autoBuf);
  if(!state.autoT0){
    if(guess) state.autoT0=now;
    setCue("Start your exercise. I'll work out which one it is.","");
    return;
  }
  if(now-state.autoT0<3000){ setCue("Watching your movement.","good"); return; }
  if(guess){
    state.auto=false; state.plan[0]={...state.plan[0], ex:guess}; state.ex=guess; state.title=EX[guess].name;
    resetSet();
    setCue(`Looks like: ${EX[guess].name}. Counting from now.`,"good");
    say(`Looks like ${EX[guess].name.replace(/\s*\(.*\)/,"")}. Counting from now. Change it at the top if I'm wrong.`);
  }else if(now-state.autoT0>12000){
    state.auto=false; resetSet();
    setCue("I can't tell which exercise this is. Pick it at the top.","warn");
  }
}
function positionHint(m,pn){
  const xs=Object.values(pn).map(q=>q[0]), ys=Object.values(pn).map(q=>q[1]);
  if(Math.min(...xs)<0.02 || Math.max(...xs)>0.98 || Math.min(...ys)<0.02 || Math.max(...ys)>0.98) return ["Part of you is at the edge of the picture. Step back a little.","warn"];
  if(m.conf<0.65) return ["Tracking is weak. Add light or clear the background.","warn"];
  return [`Good position, ${m.view} view. Start when you are ready.`,"good"];
}
function onResults(res){
  if(state.faceOn && performance.now()-state.faceAt>8000){
    draw(null,new Set());
    const stalled=performance.now()-state.startAt>20000;
    setCue(stalled ? "Face not matched. Turn off the face check in the Profile tab, or set up your face again." : "Look at the camera so I can confirm it's you.","warn");
    return;
  }
  const lm=res.landmarks&&res.landmarks[0];
  if(!lm){ state.sm=null; state.w3=null; draw(null,new Set()); if(!state.resting) setCue("Step into view.","warn"); return; }
  state.sm=smooth(state.sm,lm);
  const wl=state.coach.three && res.worldLandmarks && res.worldLandmarks[0];
  state.w3 = wl ? wl.map((q,i)=>{ const o=state.w3&&state.w3[i]; return o ? {x:o.x+(q.x-o.x)*0.5, y:o.y+(q.y-o.y)*0.5, z:o.z+(q.z-o.z)*0.5} : {x:q.x,y:q.y,z:q.z}; }) : null;
  const cv=$("overlay"); const asp=cv.width/cv.height;
  const m=metrics(state.sm,state.w3,asp);
  if(!m){ draw(null,new Set()); if(!state.resting) setCue("I need to see your shoulders and hips. Step back or move the camera.","warn"); return; }
  const pn=normalize(m.pts,asp);
  if(m.far){ draw(pn,new Set()); if(!state.resting) setCue("Move closer to the camera.","warn"); return; }
  if(state.resting){ draw(pn,new Set()); return; }
  if(state.auto){ autoStep(m,pn); return; }
  const ex=EX[state.ex], pk=pkeyOf(state.ex);
  const v=ex.primary(m);
  if(v===null || v===undefined || Number.isNaN(v)){
    draw(pn,new Set());
    setCue(`I can't see your ${LIMB[pk]||"body"} clearly. Move the camera so they are in view.`,"warn");
    return;
  }
  const prog=progressOf(ex,v);
  $("rom").style.height=Math.round(prog*100)+"%";
  state.confSum+=m.conf; state.confN++;
  /* A rep starts at 45% of the range and ends back at 20%, so short reps are counted and flagged instead of ignored. */
  if(state.phase==="rest" && prog>=0.45){
    state.phase="work"; state.work={min:{},max:{}}; state.workAt=performance.now();
    state.peak=0; state.asymPeak=null; state.repFrame=state.frames.length; state.repView=m.view;
  }
  if(state.phase==="work"){
    track(state.work,m);
    if(prog>=state.peak){ state.peak=prog; const a=m.asym[pk]; state.asymPeak = (a===null||a===undefined) ? null : a; }
  }
  let live=ex.live(m) || (m.view==="front" && m.tilt>12 ? {text:"Keep your shoulders level", joints:[]} : null);
  const st=steadyOf(ex.checks), wk=state.work;
  if(!live && st && wk && wk.max.lean!==undefined && wk.max.lean-wk.min.lean>st.deg) live={text:st.text, joints:["S","P"]};
  const bad=new Set(live?live.joints:[]);
  draw(pn,bad);
  recordFrame(pn,bad,prog);
  if(state.phase==="work" && prog<=0.2){ finishRep(); return; }
  if(live){ setCue(live.text,"warn"); liveSpeak(live.text); }
  else if(state.phase==="work") setCue("Good. Finish the rep.","good");
  else if(state.reps===0) setCue(...positionHint(m,pn));
  else setCue("Next rep when ready.","");
}

/* ---------- voice commands (experimental) ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null;
const NUMS={zero:0,none:0,no:0,one:1,two:2,three:3,four:4,five:4};
function handleCommand(t){
  if("speechSynthesis" in window && speechSynthesis.speaking) return;   /* don't react to the coach's own voice */
  if(/\b(finish|stop|end) (the )?workout\b/.test(t)) return stopWorkout();
  if(state.paused){ if(/\b(resume|continue|go on|carry on)\b/.test(t)) resumeWorkout(); return; }
  if(/\bpause\b|\bhold on\b/.test(t)) return pauseWorkout();
  if(state.resting){
    const n=t.match(/\b(zero|none|no|one|two|three|four|five|[0-5])\b.*\b(left|more|reserve|tank)\b/);
    if(n && state.lastSet){
      const v=Math.min(4, n[1] in NUMS ? NUMS[n[1]] : Number(n[1]));
      state.lastSet.rir=v;
      $("rirRow").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed", String(Number(x.dataset.rir)===v)));
      return;
    }
    if(/\b(minute|more time|longer)\b/.test(t)){ state.restEnd+=60000; state.restSaid=false; return; }
    if(/\b(skip|next set|start|ready|go)\b/.test(t)) return endRest();
    return;
  }
  if(/\b(end|finish|stop) (the |my )?set\b|\bset done\b|\bnext set\b/.test(t)) return endSet();
  if(/\b(what did i do wrong|last rep|repeat)\b/.test(t)){ const f=$("feedback").textContent; say(f || "Nothing flagged yet."); }
}
function startListening(){
  if(!SR || !state.coach.commands || state.file) return;
  stopListening();
  try{
    rec=new SR(); rec.continuous=true; rec.interimResults=false; rec.lang="en-US";
    rec.onresult=e=>{ for(let i=e.resultIndex;i<e.results.length;i++) if(e.results[i].isFinal) handleCommand(e.results[i][0].transcript.toLowerCase().trim()); };
    rec.onerror=e=>{ if(e.error==="not-allowed" || e.error==="service-not-allowed"){ const r=rec; rec=null; try{ r.abort(); }catch(x){} $("tip").textContent="Voice commands are off: the microphone was not allowed."; } };
    rec.onend=()=>{ const r=rec; if(r && state.running) setTimeout(()=>{ if(rec===r) try{ r.start(); }catch(x){} }, 400); };
    rec.start();
  }catch(e){ rec=null; }
}
function stopListening(){ const r=rec; rec=null; if(r) try{ r.abort(); }catch(e){} }

/* ---------- model and camera ---------- */
async function loadModel(){
  if(state.landmarker) return;
  const {PoseLandmarker, FilesetResolver} = await import(VISION+"/+esm");
  const fileset = await FilesetResolver.forVisionTasks(VISION+"/wasm");
  const opts = delegate => ({
    baseOptions:{modelAssetPath:MODEL, delegate},
    runningMode:"VIDEO", numPoses:1,
    minPoseDetectionConfidence:0.7, minPosePresenceConfidence:0.7, minTrackingConfidence:0.5
  });
  try{ state.landmarker = await PoseLandmarker.createFromOptions(fileset, opts("GPU")); }
  catch(e){ state.landmarker = await PoseLandmarker.createFromOptions(fileset, opts("CPU")); }
}
function stopStream(){
  if(state.stream){ state.stream.getTracks().forEach(t=>t.stop()); state.stream=null; }
  if(state.fileUrl){ const v=$("video"); v.pause(); v.removeAttribute("src"); v.load(); URL.revokeObjectURL(state.fileUrl); state.fileUrl=null; }
}
async function openCamera(){
  stopStream();
  const video0=$("video");
  if(state.file){
    /* Recorded video: play the file through the same analysis as the live camera. */
    video0.srcObject=null; video0.src=state.fileUrl=URL.createObjectURL(state.file);
    video0.onended=()=>{ if(state.running) stopWorkout(); };
    await video0.play();
    const cv0=$("overlay"); cv0.width=video0.videoWidth; cv0.height=video0.videoHeight;
    $("stage").classList.remove("mirror"); $("stage").classList.add("fit");
    return;
  }
  video0.onended=null;
  state.stream = await navigator.mediaDevices.getUserMedia({
    video:{facingMode:state.facing, width:{ideal:1280}, height:{ideal:720}}, audio:false
  });
  const video=$("video");
  video.srcObject=state.stream;
  await video.play();
  const cv=$("overlay");
  cv.width=video.videoWidth; cv.height=video.videoHeight;
  $("stage").classList.toggle("mirror", state.facing==="user");
}
function loop(){
  if(!state.running) return;
  const video=$("video");
  state.tick++;
  if(state.faceOn && state.tick%15===0) checkFace();
  if(!state.paused && !tour.on && video.readyState>=2){
    try{ onResults(state.landmarker.detectForVideo(video, performance.now())); }
    catch(e){ /* skip this frame */ }
  }
  state.raf=requestAnimationFrame(loop);
}
async function requestWake(){ try{ state.wake=await navigator.wakeLock.request("screen"); }catch(e){} }
function releaseWake(){ try{ state.wake&&state.wake.release(); }catch(e){} state.wake=null; }

async function startSession(plan,title,opt={}){
  unlockVoice();
  state.coach=coach(); state.dose=dose(); state.voice=state.coach.voice;
  state.file=opt.file||null; state.auto=!!opt.auto; state.autoBuf=[]; state.autoT0=0; state.w3=null;
  if(state.file){ state.coach={...state.coach, autoRest:false, face:false}; state.voice=false; }
  $("stage").classList.toggle("fit", !!state.file); $("fitBtn").textContent=state.file?"Fill screen":"Full view";
  $("switchCam").hidden=!!state.file;
  state.plan=plan.map(s=>({...s})); state.step=0; state.setIdx=0; state.title=title; state.ex=plan[0].ex;
  state.blocks={}; state.issues={}; state.unseen={}; state.lastSet=null; state.cal=ls.get("formcheck-cal-"+pid(),{}); state.frames=[]; state.sm=null; state.frameN=0; state.resting=false; state.paused=false; $("pauseBox").hidden=true;
  state.faceAt=0; state.startAt=performance.now(); state.startedAt=Date.now();
  state.profile=loadProfile(); state.faceOn=!!(state.coach.face && state.profile);
  $("active").classList.remove("enroll","bare"); $("panelToggle").textContent="Hide";
  $("rest").hidden=true; $("refBox").hidden=true; $("refBtn").textContent="Show position";
  $("voiceBtn").textContent=state.voice?"Voice on":"Voice off";
  $("loading").textContent="Loading pose model"; $("loading").hidden=false;
  showScreen("active");
  resetSet(); setCue("","");
  try{ await loadModel(); }
  catch(e){ showScreen("app"); toast("The pose model could not load. Check your connection and try again. Detail: "+((e&&e.message)||String(e)), true); return; }
  if(state.faceOn){
    try{ await loadFace(); }
    catch(e){ state.faceOn=false; }
  }
  try{ await openCamera(); }
  catch(e){ stopStream(); showScreen("app"); toast("Camera access was blocked. Allow the camera for this site in your browser settings, then try again.", true); return; }
  $("loading").hidden=true;
  state.running=true;
  ensureGuard();
  autoTour("workout");
  const st=state.plan[0];
  setCue("Get in position.","");
  startListening();
  if(state.auto){ say("Start your exercise. I'll work out which one it is."); loop(); requestWake(); return; }
  say(`${rnd(["Alright.","Okay.","Here we go."])} ${EX[st.ex].name}, ${st.sets} sets of ${st.reps}. Get in position and start when you're ready.`);
  loop(); requestWake();
}
function changeExercise(next){
  if(state.reps>0) logSet();
  state.plan[state.step]={...state.plan[state.step], ex:next};
  state.ex=next;
  resetSet();
  setCue("Start when you are ready.","");
}
function stopWorkout(){
  state.running=false; state.resting=false; state.paused=false; $("pauseBox").hidden=true;
  clearTimeout(state.restT); $("rest").hidden=true;
  cancelAnimationFrame(state.raf);
  stopStream(); releaseWake(); stopListening();
  logSet();
  showSummary();
}

/* ---------- accounts (Atlas account server) ---------- */
const API_BASE="https://atlas-api.wajdizaghouani.com";
const PROFILE_COL="formcheck_profiles";
function getAuth(){ return ls.get("formcheck-auth",null); }
async function pbFetch(path, opt={}){
  const a=getAuth();
  const r=await fetch(API_BASE+path, {...opt, headers:{"Content-Type":"application/json", ...(a?{Authorization:a.token}:{}), ...(opt.headers||{})}});
  const j=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(j.message||("Request failed ("+r.status+")"));
  return j;
}
async function signIn(email, password){
  const j=await pbFetch("/api/collections/users/auth-with-password", {method:"POST", body:JSON.stringify({identity:email, password})});
  ls.set("formcheck-auth", {token:j.token, user:{id:j.record.id, email:j.record.email, name:j.record.name||j.record.email}});
}
async function signUp(name, email, password){
  await pbFetch("/api/collections/users/records", {method:"POST", body:JSON.stringify({name, email, password, passwordConfirm:password})});
  await signIn(email, password);
}
function signOut(){
  localStorage.removeItem("formcheck-auth");
  state.user=null; state.me=null; state.profile=null;
  enterApp();
}
async function loadMe(){
  const a=getAuth(); if(!a) return null;
  state.user=a.user;
  try{
    const q=encodeURIComponent('user="'+a.user.id+'"');
    const j=await pbFetch(`/api/collections/${PROFILE_COL}/records?filter=${q}&perPage=1`);
    state.me = (j.items && j.items[0]) ? j.items[0]
      : await pbFetch(`/api/collections/${PROFILE_COL}/records`, {method:"POST", body:JSON.stringify({user:a.user.id, name:a.user.name})});
  }catch(e){ state.me=null; }
  return state.me;
}
async function afterAuth(){
  $("lPass").value=""; $("sPass2").value=""; $("loginMsg").textContent="";
  await loadMe();
  enterApp();
}
$("showSignupBtn").addEventListener("click", ()=>{ $("signupBox").hidden=false; $("showSignupBtn").hidden=true; });
$("signupBtn").addEventListener("click", async ()=>{
  const btn=$("signupBtn"), email=$("lEmail").value.trim(), pass=$("lPass").value, pass2=$("sPass2").value, name=$("sName").value.trim();
  if(!name){ $("loginMsg").textContent="Enter your name."; return; }
  if(!email){ $("loginMsg").textContent="Enter your email above."; return; }
  if(pass.length<8){ $("loginMsg").textContent="The password needs at least 8 characters."; return; }
  if(pass!==pass2){ $("loginMsg").textContent="The two passwords do not match."; return; }
  btn.disabled=true; $("loginMsg").textContent="Creating account...";
  try{ await signUp(name, email, pass); await afterAuth(); }
  catch(e){ $("loginMsg").textContent="Could not create the account. "+((e&&e.message)||String(e)); }
  btn.disabled=false;
});
$("loginBtn").addEventListener("click", async ()=>{
  const btn=$("loginBtn"); btn.disabled=true; $("loginMsg").textContent="Signing in...";
  try{ await signIn($("lEmail").value.trim(), $("lPass").value); await afterAuth(); }
  catch(e){ $("loginMsg").textContent="Sign-in failed. "+((e&&e.message)||String(e)); }
  btn.disabled=false;
});
$("loginBack").addEventListener("click", ()=>enterApp());

/* ---------- face confirmation (optional) ---------- */
function faceKey(){ return "formcheck-face-"+pid(); }
async function loadFace(){
  if(faceapi) return;
  const lib = await import(FACE_LIB);
  await Promise.all([
    lib.nets.tinyFaceDetector.loadFromUri(FACE_MODELS),
    lib.nets.faceLandmark68Net.loadFromUri(FACE_MODELS),
    lib.nets.faceRecognitionNet.loadFromUri(FACE_MODELS)
  ]);
  faceapi=lib;
}
function loadProfile(){
  const p=ls.get(faceKey(),null);
  return Array.isArray(p) ? Float32Array.from(p) : null;
}
async function detectFace(){
  return faceapi.detectSingleFace($("video"), new faceapi.TinyFaceDetectorOptions({inputSize:416, scoreThreshold:0.3}))
    .withFaceLandmarks().withFaceDescriptor();
}
async function checkFace(){
  if(!faceapi || !state.profile || state.faceBusy) return;
  state.faceBusy=true;
  try{
    const det=await detectFace();
    if(det && faceapi.euclideanDistance(det.descriptor, state.profile) < 0.6) state.faceAt=performance.now();
  }catch(e){}
  state.faceBusy=false;
}
async function enrollFace(){
  const btn=$("enrollBtn"); btn.disabled=true;
  $("active").classList.add("enroll"); $("rest").hidden=true;
  $("loading").textContent="Loading face check"; $("loading").hidden=false;
  showScreen("active"); setCue("","");
  let msg;
  try{
    await loadFace();
    await openCamera();
    $("loading").hidden=true;
    setCue("Look at the camera and hold still.","");
    const samples=[], start=performance.now();
    while(samples.length<8 && performance.now()-start<25000){
      const det=await detectFace();
      if(det){ samples.push(det.descriptor); setCue(`Hold still. ${samples.length} of 8.`,"good"); }
      await new Promise(r=>setTimeout(r,400));
    }
    if(samples.length<5) throw new Error("Not enough clear frames. Try again with better light and your whole face in view.");
    const avg=new Float32Array(128);
    for(const d of samples) for(let i=0;i<128;i++) avg[i]+=d[i]/samples.length;
    ls.set(faceKey(), Array.from(avg));
    setCoach({face:true});
    msg="Face saved. The coach now counts only when it sees you. You can turn this off in the Profile tab.";
  }catch(e){
    msg="Face setup failed. "+((e&&e.message)||String(e));
  }
  stopStream();
  $("active").classList.remove("enroll");
  btn.disabled=false;
  showScreen("app"); renderAll();
  toast(msg, true);
}

/* ---------- screens ---------- */
let toastT=0;
function toast(msg,sticky){
  const t=$("toast"); t.textContent=msg; t.hidden=false;
  clearTimeout(toastT);
  toastT=setTimeout(()=>{ t.hidden=true; }, sticky?12000:4500);
}
$("toast").addEventListener("click", ()=>{ $("toast").hidden=true; });
function showScreen(id){
  window.scrollTo(0,0);
  if(id!=="app") $("toast").hidden=true;
  document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("active", s.id===id));
}
/* ---------- navigation: sections, back button and the phone's back gesture ---------- */
const TABNAME={train:"Train", programs:"Programs", progress:"Progress", coach:"Profile", help:"Help"};
const nav={tab:"train", stack:[], guard:false};
/* One extra history entry is kept so the phone's back gesture lands in the app, which then goes back one step itself. */
function ensureGuard(){ if(!nav.guard){ history.pushState({fc:1},""); nav.guard=true; } }
function showTab(name,opt={}){
  if(!opt.back && nav.tab!==name){ nav.stack.push(nav.tab); if(nav.stack.length>20) nav.stack.shift(); }
  nav.tab=name;
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("on", t.id==="tab-"+name));
  document.querySelectorAll(".tabs button").forEach(b=>b.setAttribute("aria-selected", String(b.dataset.tab===name)));
  const prev=nav.stack[nav.stack.length-1];
  $("navBack").hidden=!prev;
  if(prev){ $("navBack").textContent=TABNAME[prev]; $("navBack").setAttribute("aria-label","Back to "+TABNAME[prev]); }
  $("helpBtn").hidden = name==="help";
  window.scrollTo(0,0);
  renderAll();
  ensureGuard();
  autoTour(name);
}
/* Goes back one step. Returns false when there is nowhere left to go inside the app. */
function goBack(){
  if(tour.on){ endTour(); return true; }
  if(!$("qrBack").hidden){ $("qrBack").hidden=true; return true; }
  if(!$("sheetBack").hidden){ keepWeight(); closeSheet(); return true; }
  const scr=document.querySelector(".screen.active").id;
  if(scr==="active"){
    if(state.running && !state.paused){ pauseWorkout(); toast("Workout paused. Tap Resume, or Finish workout to see your report.", true); }
    return true;
  }
  if(scr==="summary"){ $("againBtn").click(); return true; }
  if(scr==="login"){ enterApp(); return true; }
  if(scr==="app"){
    if(nav.stack.length){ showTab(nav.stack.pop(),{back:true}); return true; }
    if(nav.tab!=="train"){ showTab("train",{back:true}); return true; }
  }
  return false;
}
window.addEventListener("popstate", ()=>{
  nav.guard=false;
  if(goBack()) ensureGuard();
});

/* ---------- guided tours ---------- */
const TOURS={
  welcome:[
    {title:"Welcome to Form check", text:"Your phone's camera watches you train, counts your reps and tells you how to fix your form, out loud. This tour takes about a minute. Skip it any time; Help can replay it."},
    {sel:".tabs", title:"Four sections", text:"Train: start a workout or a single exercise. Programs: guided workouts. Progress: your history. Profile: your goal and how the coach works. Tap a section to switch."},
    {sel:"#helpBtn", title:"Help is always here", text:"Guides, camera tips, fixes for common problems, and these tours. The back gesture on your phone also works: it takes you to where you were."},
    {sel:"#whoBtn", title:"Your profile", text:"Who is training, your goal and your coach settings. Trainers can add one profile per client here."},
    {sel:"#pickBox", title:"The quickest start", text:"The coach's pick is a workout chosen for your goal. Tap Start, allow the camera, prop the phone about 2 metres away, and step into view."},
    {sel:".helpq", title:"Lost? Tap the question mark", text:"Every section has one. It runs a short tour of that section. That's it, you're ready to train."}
  ],
  train:[
    {sel:"#trainStats", title:"Your week", text:"Sessions, streak, reps and your recent form score."},
    {sel:"#pickBox", title:"Coach's pick", text:"A workout picked for your goal and where you train. It changes from session to session."},
    {sel:"#autoBtn", title:"Not sure what to pick?", text:"Detect my exercise watches your first reps and names the movement. Analyse a video scores a clip you recorded earlier."},
    {sel:"#search", title:"Find an exercise", text:"Search by name, body area or equipment, for example \"row\" or \"no equipment\"."},
    {sel:"#eqChips", title:"Filters", text:"Narrow the list by body area, equipment, or plate. Plate 1 marks the most effective moves for most goals."},
    {sel:"#exList .exrow", title:"Open an exercise", text:"Shows how to do it, your targets and your last result. From there you can start it, add it to your program, analyse a video or get a QR code."}
  ],
  programs:[
    {sel:"#progList .panel", title:"My program", text:"Your own workout. Add exercises from the Train tab. You can send it to someone as a link or QR code."},
    {sel:"#progList .panel:nth-child(2)", title:"Guided programs", text:"The coach takes you through each exercise in order, ends each set at your target, and times your rest. Sets and reps follow your goal."}
  ],
  progress:[
    {sel:"#progStats", title:"Your numbers", text:"Sessions and reps this week, your streak and your average form score."},
    {sel:"#weekBars", title:"Last 7 days", text:"Reps per day, so you can see how regular you are."},
    {sel:"#histBody .panel", title:"Per exercise", text:"Each session with reps, load and form. A yellow tag marks your best set."},
    {sel:"#csvBtn", title:"Take it with you", text:"Download your history as a spreadsheet file."}
  ],
  coach:[
    {sel:"#whoBox", title:"Who is training", text:"Your name, other people on this phone, and sign-in. Each person keeps their own history."},
    {sel:"#cGoal", title:"Your plan", text:"Goal and experience set your sets, reps, rest and how slowly each rep should go. Change them any time."},
    {sel:"#cStyle", title:"How the coach talks", text:"Encouraging, direct or quiet. Pick the voice and test it here. On iPhone, check the silent switch if you hear nothing."},
    {sel:"#cRange", title:"What the coach checks", text:"Full range pushes you to full depth. My own range judges you against your best reps. Comfortable range checks posture only."},
    {sel:"#cFace", title:"Optional extras", text:"Rest automatically, tempo, face check, voice commands and 3D angles. Each one says what it does."}
  ],
  workout:[
    {title:"Your first workout", text:"Prop the phone about 2 metres away so your whole body fits. The coach counts and speaks. This tour holds the count until you finish it."},
    {sel:"#counter", title:"Rep counter", text:"Reps done out of your target, and which set you're on. A rep counts when you come back to the start."},
    {sel:"#cue", title:"Live coaching", text:"What to fix right now, then a verdict on each rep. Yellow means a correction, green means good."},
    {sel:".rom", title:"Range bar", text:"How far through the movement you are. Fill it every rep."},
    {sel:"#finishSet", title:"End set", text:"Ends the set early and starts your rest timer. With Rest automatically on, this happens by itself at your target."},
    {sel:"#pauseBtn", title:"Pause", text:"Holds your count and the rest timer. Leaving the app or using the back gesture also pauses."},
    {sel:"#switchCam", title:"Camera and view", text:"Flip camera, zoom out to fit your whole body, switch the voice, or show the position to aim for."},
    {sel:"#stopBtn", title:"Finish", text:"Ends the workout and opens your report. Start moving when you're ready."}
  ],
  summary:[
    {sel:".score", title:"Technique score", text:"The share of checks your reps passed. Things the camera could not see are left out, not guessed."},
    {sel:"#sumBody .dose", title:"What was measured", text:"Range, posture, tempo, left and right balance, consistency and how well you were tracked."},
    {sel:"#sumBody details", title:"Every rep", text:"Open a set to see each rep's score. Tap one to watch it in the skeleton replay, or compare your best and weakest rep."},
    {sel:"#sumBody .note", title:"Next time", text:"What to change for your next session, based on your form and how many reps you had left."},
    {sel:"#againBtn", title:"Done", text:"Back to the app. This session is saved in Progress."}
  ]
};
const tour={on:false, name:"", steps:[], i:0, el:null};
function toursSeen(){ return ls.get("formcheck-tours",{}); }
function markSeen(...names){ const t=toursSeen(); for(const n of names) t[n]=true; ls.set("formcheck-tours",t); }
function autoToursOn(){ return ls.get("formcheck-autotours",true); }
function autoTour(name){
  if(!TOURS[name] || tour.on || !autoToursOn() || toursSeen()[name]) return;
  if(name!=="welcome" && name!=="workout" && name!=="summary" && !toursSeen().welcome) return;
  setTimeout(()=>{ if(!tour.on && !toursSeen()[name]) runTour(name); }, 450);
}
function visible(el){ if(!el) return false; const r=el.getBoundingClientRect(); return r.width>0 && r.height>0; }
function runTour(name){
  const steps=TOURS[name].filter(st=>!st.sel || visible(document.querySelector(st.sel)));
  if(!steps.length) return;
  if(!$("sheetBack").hidden){ keepWeight(); closeSheet(); }
  tour.on=true; tour.name=name; tour.steps=steps; tour.i=0;
  $("tour").hidden=false;
  ensureGuard();
  showStep();
}
function showStep(){
  const st=tour.steps[tour.i], el=st.sel ? document.querySelector(st.sel) : null;
  tour.el=el;
  $("tStep").textContent=`${tour.i+1} of ${tour.steps.length}`;
  $("tTitle").textContent=st.title; $("tText").textContent=st.text;
  $("tPrev").hidden=tour.i===0;
  $("tNext").textContent = tour.i===tour.steps.length-1 ? "Done" : "Next";
  $("tSkip").hidden = tour.i===tour.steps.length-1;
  if(el && !el.closest(".tabs,.hud-top,.hud-bottom,.counter,.rom")) el.scrollIntoView({block:"center"});
  requestAnimationFrame(placeTour);
  $("tNext").focus({preventScroll:true});
}
function placeTour(){
  if(!tour.on) return;
  const spot=$("tSpot"), card=$("tCard"), el=tour.el, vh=innerHeight;
  if(!el || !visible(el)){
    spot.className="tspot none"; spot.removeAttribute("style");
    card.style.top=Math.max(12,(vh-card.offsetHeight)/2)+"px"; return;
  }
  const r=el.getBoundingClientRect(), pad=6;
  spot.className="tspot";
  Object.assign(spot.style,{left:(r.left-pad)+"px", top:(r.top-pad)+"px", width:(r.width+pad*2)+"px", height:(r.height+pad*2)+"px"});
  const h=card.offsetHeight, below=r.bottom+pad+12, above=r.top-pad-12-h;
  card.style.top = (below+h<=vh-8 ? below : above>=8 ? above : Math.max(8,vh-h-8))+"px";
}
function nextStep(d){
  const n=tour.i+d;
  if(n<0) return;
  if(n>=tour.steps.length){ endTour(); return; }
  tour.i=n; showStep();
}
function endTour(){
  if(!tour.on) return;
  tour.on=false; $("tour").hidden=true;
  markSeen(tour.name, ...(tour.name==="welcome" ? ["train"] : []));
  if(tour.name==="workout") setCue("Start when you are ready.","");
}
$("tNext").addEventListener("click", ()=>nextStep(1));
$("tPrev").addEventListener("click", ()=>nextStep(-1));
$("tSkip").addEventListener("click", endTour);
document.addEventListener("keydown", e=>{
  if(!tour.on) return;
  if(e.key==="Escape") endTour();
  else if(e.key==="ArrowRight") nextStep(1);
  else if(e.key==="ArrowLeft") nextStep(-1);
});
addEventListener("resize", ()=>requestAnimationFrame(placeTour));
addEventListener("scroll", ()=>requestAnimationFrame(placeTour), {passive:true});
document.addEventListener("click", e=>{
  const b=e.target.closest("[data-tour]"); if(!b || b.closest("#tour")) return;
  if(b.dataset.go){ showTab(b.dataset.go); markSeen(b.dataset.go); }
  setTimeout(()=>runTour(b.dataset.tour), 60);
});
function enterApp(){
  if(!coach().onboarded){
    const n=personName();
    $("oName").value = n==="Me" ? "" : n;
    $("oGoal").value=coach().goal; $("oLevel").value=coach().level; $("oPlace").value=coach().place;
    showScreen("onboard"); return;
  }
  flt.eq = coach().place==="home" ? "Bodyweight" : "";
  showScreen("app"); renderAll();
  ensureGuard();
  if(!state.linkEx && !state.shared) autoTour("welcome");
  if(state.linkEx){ const k=state.linkEx; state.linkEx=null; showTab("train"); openSheet(k); }
}

/* ---------- library: categories, tiers, filters ---------- */
const flt={cat:"", eq:"", tier:""};
function filteredKeys(){
  const q=$("search").value.trim().toLowerCase();
  return Object.keys(EX).filter(k=>{
    if(flt.cat && catOf(k)!==flt.cat) return false;
    if(flt.eq==="None" ? !noGear(k) : (flt.eq && eqOf(k)!==flt.eq)) return false;
    if(flt.tier && String(tierOf(k))!==flt.tier) return false;
    if(q){
      const hay=(EX[k].name+" "+catOf(k)+" "+eqOf(k)+" "+eqLabel(k)+" "+(EX[k].tip||"")).toLowerCase();
      if(!q.split(/\s+/).every(w=>hay.includes(w))) return false;
    }
    return true;
  }).sort((a,b)=>tierOf(a)-tierOf(b) || EX[a].name.localeCompare(EX[b].name));
}
const chip=(attr,val,label,on)=>`<button class="chip" data-${attr}="${esc(val)}" aria-pressed="${on}">${esc(label)}</button>`;
function renderList(){
  $("catChips").innerHTML = chip("cat","","All areas",flt.cat==="") + CATS.map(c=>chip("cat",c,c,flt.cat===c)).join("");
  $("eqChips").innerHTML = chip("eq","None","No equipment",flt.eq==="None") + ["Bodyweight","Dumbbell","Barbell","Cable","Kettlebell","Band","Machine"].map(e=>chip("eq",e,e,flt.eq===e)).join("")
    + ["1","2","3"].map(t=>chip("tier",t,"Plate "+t,flt.tier===t)).join("");
  const keys=filteredKeys();
  $("count").textContent = keys.length ? keys.length+" exercises" : "No exercises match. Clear a filter or shorten the search.";
  $("exList").innerHTML = keys.map(k=>{
    const t=tierOf(k);
    return `<button class="exrow" data-ex="${k}"><span class="plate t${t}" aria-label="Plate ${t}">${t}</span><span class="nm">${esc(EX[k].name)}<small>${catOf(k)}, ${eqLabel(k)}</small></span><span class="go" aria-hidden="true">+</span></button>`;
  }).join("");
}

/* ---------- history maths ---------- */
const dayKey=d=>new Date(d).toDateString();
function statsOf(h){
  const now=Date.now(), week=h.filter(e=>now-new Date(e.date).getTime()<7*864e5);
  const days=new Set(h.map(e=>dayKey(e.date)));
  let streak=0, d=new Date();
  if(!days.has(dayKey(d))) d.setDate(d.getDate()-1);
  while(days.has(dayKey(d))){ streak++; d.setDate(d.getDate()-1); }
  const forms=h.slice(0,30).filter(e=>e.form!==null&&e.form!==undefined).map(e=>e.form);
  return {
    sessions:new Set(week.map(e=>e.date)).size,
    streak,
    weekReps:week.reduce((a,e)=>a+(e.reps||0),0),
    form:forms.length ? Math.round(forms.reduce((a,b)=>a+b,0)/forms.length) : null
  };
}
function statTiles(el){
  const s=statsOf(hist());
  el.innerHTML = [[s.sessions,"sessions this week"],[s.streak,s.streak===1?"day streak":"days streak"],[s.weekReps,"reps this week"],[s.form===null?"-":s.form+"%","recent form"]]
    .map(([v,l])=>`<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");
}
const lastFor=k=>hist().find(e=>e.key===k || (!e.key && e.exercise===EX[k].name));
function advice(e){
  if(!e) return "";
  const planned = Array.isArray(e.sets) ? e.sets.slice(0,e.planned||e.sets.length) : [];
  const hit = planned.length && e.target && planned.every(r=>r>=e.target);
  const form = e.form===null||e.form===undefined ? null : e.form;
  const rirs = Array.isArray(e.rir) ? e.rir.filter(x=>x!==null&&x!==undefined) : [];
  const rir = rirs.length ? rirs[rirs.length-1] : null;
  const fix = e.issue ? ` Main fix: ${e.issue}.` : "";
  if(form!==null && form<70) return `Keep the same load until form improves.${fix}`;
  if(form!==null && form>=85 && hit){
    if(rir===0) return "You hit every set, but with nothing left. Repeat this once more before adding load.";
    const big = rir!==null && rir>=3;
    if(e.weight){ const up=Math.max(e.weight+1, Math.round(e.weight*(big?1.08:1.04)*2)/2); return `You hit every set with clean form${big?" and reps to spare":""}. Try about ${up} kg next time.`; }
    return `You hit every set with clean form${big?" and reps to spare":""}. Add ${big?"2 or 3":"1 or 2"} reps per set, or pick a harder variation.`;
  }
  if(!hit && e.target) return `Stay at this level and aim for all ${e.target} reps in every set.${fix}`;
  return `Repeat this target and aim for cleaner reps.${fix}`;
}

/* ---------- train, programs, progress, coach tabs ---------- */
const stepsHTML=(plan,rm)=>`<ul class="steps">${plan.map((s,i)=>`<li><span>${esc(EX[s.ex].name)}${rm?` <button class="x" data-rm="${i}">Remove</button>`:""}</span><b>${s.sets} x ${s.reps}</b></li>`).join("")}</ul>`;
/* Photo used for each program (Unsplash, credited in Help). */
const PHOTO={push:"pushup-coach", pull:"dumbbells", legs:"squat", fullgym:"gym", fullhome:"pushup-coach", lowerhome:"squat", upperhome:"pushup-coach", starter:"trainer", cardio:"abwheel"};
function renderTrain(){
  $("hello").textContent = personName()==="Me" ? "Train" : "Train, "+personName();
  statTiles($("trainStats"));
  renderShared();
  const c=coach(), list=PROGRAMS.filter(p=>p.place===c.place);
  const sessions=new Set(hist().map(e=>e.date)).size;
  const p=list[sessions%list.length], plan=planFor(p.ex);
  $("pickBox").innerHTML=`<div class="panel pick"><img class="banner" src="img/${PHOTO[p.id]||"gym"}.jpg" alt="" loading="lazy">
    <p class="muted small" style="margin:0">Coach's pick for your goal: ${esc(GOALS[c.goal].label.toLowerCase())}</p>
    <h3 style="font-size:30px">${p.name}</h3>
    ${stepsHTML(plan)}
    <div class="row"><button class="btn primary" data-prog="${p.id}">Start, about ${minutesFor(plan)} min</button><button class="btn dark" data-tabgo="programs">All programs</button></div>
  </div>`;
  renderList();
}
function renderPrograms(){
  const c=coach(), mine=myProgram();
  let html=`<div class="panel"><h3>My program</h3>`;
  if(mine.length){
    const plan=planFor(mine);
    html+=`${stepsHTML(plan,true)}<div class="stack"><button class="btn primary wide" data-prog="mine">Start, about ${minutesFor(plan)} min</button><button class="btn wide" data-prog="sharemine">Send to a client: link and QR code</button></div>`;
  }else{
    html+=`<p class="muted" style="margin:0">Build your own. Open any exercise in the Train tab and tap "Add to my program".</p>`;
  }
  html+=`</div>`;
  const sorted=[...PROGRAMS].sort((a,b)=>(a.place===c.place?0:1)-(b.place===c.place?0:1));
  for(const p of sorted){
    const plan=planFor(p.ex);
    html+=`<div class="panel"><img class="banner" src="img/${PHOTO[p.id]||"gym"}.jpg" alt="" loading="lazy"><h3>${p.name}</h3><p class="muted small" style="margin:0">${p.about} ${p.place==="gym"?"Gym.":"Home."}</p>${stepsHTML(plan)}
      <button class="btn wide" data-prog="${p.id}">Start, about ${minutesFor(plan)} min</button></div>`;
  }
  $("progList").innerHTML=html;
}
function renderProgress(){
  statTiles($("progStats"));
  const h=hist();
  const days=[]; for(let i=6;i>=0;i--){ const d=new Date(); d.setDate(d.getDate()-i); days.push(d); }
  const reps=days.map(d=>h.filter(e=>dayKey(e.date)===dayKey(d)).reduce((a,e)=>a+(e.reps||0),0));
  const mx=Math.max(1,...reps);
  $("weekBars").innerHTML=days.map((d,i)=>`<div title="${reps[i]} reps"><i style="height:${Math.round(reps[i]/mx*100)}%"></i><span>${d.toLocaleDateString(undefined,{weekday:"short"})}</span></div>`).join("");
  $("csvBtn").hidden=!h.length;
  $("aiHistBox").hidden=!h.length;
  if(!h.length){ $("histBody").innerHTML=`<div class="panel"><img class="banner" src="img/squat.jpg" alt="" loading="lazy"><p style="margin:0">No sessions yet. Finish one set and your history, form trend and personal bests show up here.</p></div>`; return; }
  const byEx={};
  for(const e of h){ (byEx[e.exercise]=byEx[e.exercise]||[]).push(e); }
  $("histBody").innerHTML = Object.keys(byEx).map(name=>{
    const best=Math.max(0,...byEx[name].map(e=>e.best||0));
    const rows=byEx[name].slice(0,6).map(e=>{
      const d=new Date(e.date).toLocaleDateString(undefined,{day:"numeric",month:"short"});
      const f=e.form===null||e.form===undefined?0:e.form;
      return `<tr><td>${d}</td><td>${Array.isArray(e.sets)?e.sets.join(", "):e.reps}</td><td>${e.weight??"-"}</td>
        <td><div class="bar" aria-label="Form ${f} percent"><span style="width:${f}%"></span></div></td><td>${f}%</td></tr>`;
    }).join("");
    return `<div class="panel"><h3>${esc(name)}${best?`<span class="pb">Best set ${best}</span>`:""}</h3><table><tr><th>Date</th><th>Reps</th><th>kg</th><th>Form</th><th></th></tr>${rows}</table></div>`;
  }).join("");
}
function renderCoach(){
  const c=coach(), d=dose();
  $("cGoal").value=c.goal; $("cLevel").value=c.level; $("cPlace").value=c.place; $("cStyle").value=c.style; $("cRange").value=c.range;
  $("cVoice").checked=c.voice; $("cCount").checked=c.count; $("cTempo").checked=c.tempo; $("cAuto").checked=c.autoRest; $("cThree").checked=c.three; $("cCmd").checked=c.commands && !!SR;
  if(!SR) $("cmdState").textContent="This browser does not support voice commands.";
  fillVoices();
  renderAIState();
  const hasFace=!!loadProfile();
  $("cFace").checked=c.face && hasFace;
  $("faceState").textContent = hasFace ? "Face saved on this phone. Useful when other people walk through the frame." : "Optional. Set up your face first with the button below.";
  $("enrollBtn").textContent = hasFace ? "Set up my face again" : "Set up my face";
  $("doseNote").textContent=`Your targets: ${d.sets} sets of ${d.reps} reps, ${d.rest} seconds rest, each rep at least ${d.minRep} seconds.`;
  if(state.user){
    $("whoBox").innerHTML=`<p>Signed in as <b>${esc(state.user.name)}</b> (${esc(state.user.email||"")}). Your goal, coach settings, history and program below belong to this account on this phone.</p><button class="btn small" id="signOutBtn">Sign out</button>`;
  }else{
    const ps=people();
    $("whoBox").innerHTML=`<label class="field">Person on this phone<select id="personSel">${ps.map(p=>`<option value="${esc(p.id)}"${p.id===pid()?" selected":""}>${esc(p.name)}</option>`).join("")}</select></label>
      <div class="row" style="grid-template-columns:1fr auto;margin-bottom:12px"><input class="inp" id="personRename" type="text" value="${esc(personName()==="Me"?"":personName())}" placeholder="Your name" aria-label="Your name" style="margin:0"><button class="btn" id="personSave">Save name</button></div>
      <p class="muted small">Each person gets their own goal, history and program. Trainers can add one profile per client.</p>
      <div class="row" style="grid-template-columns:1fr auto"><input class="inp" id="personNew" type="text" placeholder="Name" aria-label="New person's name" style="margin:0"><button class="btn" id="personAdd">Add person</button></div>
      <button class="btn quiet wide" id="goLogin" style="margin-top:10px">Sign in with an Atlas account</button>
      ${ps.length>1 ? `<h3 style="margin-top:18px">Everyone on this phone</h3><table><tr><th>Name</th><th>This week</th><th>Last session</th><th>Form</th></tr>${ps.map(p=>{
        const h=histOf(p.id,false), st=statsOf(h);
        return `<tr><td>${esc(p.name)}</td><td>${st.sessions} session${st.sessions===1?"":"s"}</td><td>${h.length?new Date(h[0].date).toLocaleDateString(undefined,{day:"numeric",month:"short"}):"-"}</td><td>${st.form===null?"-":st.form+"%"}</td></tr>`;
      }).join("")}</table>` : ""}`;
  }
}
function renderWho(){
  const n=personName(), c=coach();
  $("whoAv").textContent=(n==="Me"?"?":n).trim().charAt(0).toUpperCase();
  $("whoName").textContent = n==="Me" ? "Your profile" : n;
  $("whoSub").textContent = state.user ? "Signed in" : "Profile";
}
function renderAll(){
  renderWho();
  const on=document.querySelector(".tab.on").id;
  if(on==="tab-train") renderTrain();
  else if(on==="tab-programs") renderPrograms();
  else if(on==="tab-progress") renderProgress();
  else if(on==="tab-help") $("autoTours").checked=autoToursOn();
  else renderCoach();
}

/* ---------- AI coach (Claude) ----------
   Two ways to reach Claude, both sending only workout numbers:
   1. The Form check relay on our server (AI_RELAY). It holds the API key; users sign in with Atlas.
   2. A user's own API key, kept on this phone and sent straight to Anthropic. */
const AI_RELAY="";   /* set to the relay's address once it is deployed, for example "https://ai.example.com/feedback" */
const aiKey=()=>ls.get("formcheck-aikey","");
function aiMode(){ if(AI_RELAY && getAuth()) return "relay"; if(aiKey()) return "own"; return null; }
async function askAI(kind,data,followUps=[]){
  const mode=aiMode();
  if(mode==="relay"){
    const r=await fetch(AI_RELAY,{method:"POST", headers:{"Content-Type":"application/json", Authorization:getAuth().token}, body:JSON.stringify({kind,data,followUps})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok) throw new Error(j.error||("The AI service answered "+r.status));
    return j.text;
  }
  if(mode==="own"){
    const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",
      headers:{"content-type":"application/json","x-api-key":aiKey(),"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
      body:JSON.stringify(requestBody(kind,data,followUps))});
    const j=await r.json().catch(()=>({}));
    if(r.status===401) throw new Error("Anthropic did not accept the API key. Check it in Profile.");
    if(!r.ok) throw new Error((j.error&&j.error.message)||("Anthropic answered "+r.status));
    return (j.content||[]).filter(c=>c.type==="text").map(c=>c.text).join("\n").trim();
  }
  throw new Error(AI_RELAY ? "Sign in with your Atlas account in Profile, or add your own Claude API key there." : "AI feedback is not set up yet. Add your own Claude API key in Profile.");
}
/* Turns Claude's plain text into safe HTML: headings, bullet lists and paragraphs. */
function aiHTML(text){
  const out=[]; let list=[];
  const flush=()=>{ if(list.length){ out.push(`<ul>${list.map(x=>`<li>${x}</li>`).join("")}</ul>`); list=[]; } };
  const inline=t=>esc(t).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");
  for(const raw of String(text).split("\n")){
    const line=raw.trim();
    if(!line){ flush(); continue; }
    const li=line.match(/^[-*•]\s+(.*)/) || line.match(/^\d+[.)]\s+(.*)/);
    if(li){ list.push(inline(li[1])); continue; }
    flush();
    const h=line.match(/^#{1,4}\s*(.+)$/) || line.match(/^\*\*(.+?)\*\*:?$/) || line.match(/^(What went well|What to fix|Next session)\b.*$/i);
    out.push(h ? `<h4>${inline(h[1]||h[0])}</h4>` : `<p>${inline(line)}</p>`);
  }
  flush();
  return out.join("");
}
const pct=x=>x===null||x===undefined ? null : Math.round(x*100);
/* What one finished workout looks like to Claude. Numbers only: no video, no name. */
function sessionData(){
  const c=state.coach||coach(), w=weights();
  return {goal:GOALS[c.goal].label, experience:LEVELS[c.level], trains:PLACES[c.place], rangeSetting:c.range, workout:state.title,
    minutes:Math.max(1,Math.round((Date.now()-state.startedAt)/60000)),
    exercises:Object.keys(state.blocks).filter(k=>state.blocks[k].sets.length).map(k=>{
      const b=state.blocks[k], tally=state.issues[k]||{};
      return {name:EX[k].name, judgedAs:BWBASE[k]?EX[BWBASE[k]].name:EX[k].name, equipment:eqLabel(k), loadKg:w[k]??null, plannedSets:b.planned||b.sets.length,
        sets:b.sets.map(s=>({reps:s.reps, target:s.target, techniquePct:pct(s.form), trackingConfidencePct:pct(s.conf), repsLeftReported:s.rir,
          repDetail:s.log.slice(0,20).map(r=>({rep:r.n, score:r.score, faults:r.notes, seconds:r.dur, rangeReached:r.peak, view:r.view, leftRightGapDeg:r.asym}))})),
        faultCounts:tally, notJudged:Object.keys(state.unseen[k]||{})};
    })};
}
function historyData(){
  const c=coach();
  return {goal:GOALS[c.goal].label, experience:LEVELS[c.level], trains:PLACES[c.place],
    sessions:hist().slice(0,40).map(e=>({date:e.date.slice(0,10), exercise:e.exercise, setsReps:e.sets, loadKg:e.weight??null, techniquePct:e.form??null, mainFault:e.issue||null, repsLeft:e.rir||null}))};
}
let aiThread=null;
function resetAI(){
  aiThread=null; $("aiOut").hidden=true; $("aiOut").innerHTML=""; $("aiAsk").hidden=true; $("aiQ").value="";
  $("aiReview").hidden=false; $("aiReview").disabled=false; $("aiReview").textContent="Get AI feedback on this workout";
}
function aiError(box,e){ box.hidden=false; box.insertAdjacentHTML("beforeend",`<p class="err">${esc(e.message||String(e))}</p>`); }
async function runReview(){
  const btn=$("aiReview"), box=$("aiOut");
  btn.disabled=true; btn.textContent="Asking the AI coach...";
  try{
    const data=sessionData(), text=await askAI("session",data);
    aiThread={data, answers:[text], questions:[]};
    box.innerHTML=aiHTML(text); box.hidden=false; btn.hidden=true; $("aiAsk").hidden=false;
  }catch(e){ box.innerHTML=""; aiError(box,e); btn.disabled=false; btn.textContent="Try again"; }
}
async function runFollowUp(ev){
  ev.preventDefault();
  const q=$("aiQ").value.trim(); if(!q || !aiThread) return;
  if(aiThread.questions.length>=4){ aiError($("aiOut"),new Error("That's the limit of follow-up questions for this workout.")); return; }
  const btn=$("aiAskBtn"); btn.disabled=true; btn.textContent="Asking...";
  const box=$("aiOut");
  box.insertAdjacentHTML("beforeend",`<p class="aiq">You: ${esc(q)}</p>`);
  try{
    aiThread.questions.push(q);
    const fu=aiThread.questions.map((qq,i)=>({answer:aiThread.answers[i], question:qq}));
    const text=await askAI("session",aiThread.data,fu);
    aiThread.answers.push(text);
    box.insertAdjacentHTML("beforeend",aiHTML(text)); $("aiQ").value="";
  }catch(e){ aiThread.questions.pop(); aiError(box,e); }
  btn.disabled=false; btn.textContent="Ask";
}
async function runHistoryReview(){
  const btn=$("aiHist"), box=$("aiHistOut");
  btn.disabled=true; btn.textContent="Asking the AI coach...";
  try{ const text=await askAI("history",historyData()); box.innerHTML=aiHTML(text); box.hidden=false; }
  catch(e){ box.innerHTML=""; aiError(box,e); }
  btn.disabled=false; btn.textContent="Review my recent training";
}
function renderAIState(){
  const m=aiMode();
  $("aiState").textContent = m==="relay" ? "Ready. Uses the Form check AI service with your Atlas account, up to 20 reviews a day."
    : m==="own" ? "Ready. Uses your own Claude API key on this phone."
    : AI_RELAY ? "Sign in with your Atlas account above to use it, or add your own API key below."
    : "Not set up yet. The Form check AI service is coming; for now you can add your own Claude API key below.";
  $("aiKey").value=""; $("aiKey").placeholder = aiKey() ? "Key saved. Type a new one to replace it." : "sk-ant-...";
  $("aiKeyDel").hidden=!aiKey();
}

/* ---------- links, QR codes and shared workouts ---------- */
const BASE_URL=location.origin+location.pathname;
function planLink(keys,name){
  const d=dose();
  return `${BASE_URL}?plan=${keys.join(".")}&s=${d.sets}&r=${d.reps}&t=${d.rest}&n=${encodeURIComponent(name)}`;
}
async function showQR(title,help,url){
  $("qrTitle").textContent=title; $("qrHelp").textContent=help; $("qrUrl").textContent=url;
  $("qrBox").innerHTML=""; $("qrCopy").textContent="Copy link"; $("qrBack").hidden=false;
  try{
    const lib=await import("https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm");
    const qr=(lib.default||lib)(0,"M"); qr.addData(url); qr.make();
    $("qrBox").innerHTML=qr.createSvgTag({cellSize:6, margin:2, scalable:true});
  }catch(e){ $("qrBox").innerHTML=`<p class="muted small">The QR code could not load. The link still works.</p>`; }
}
/* A link can open one exercise (?ex=key) or carry a whole workout (?plan=a.b.c&s=3&r=10&t=60&n=Name). */
function readLink(){
  const q=new URLSearchParams(location.search);
  const ex=q.get("ex"); if(ex && EX[ex]) state.linkEx=ex;
  const keys=(q.get("plan")||"").split(".").filter(k=>EX[k]).slice(0,12);
  if(keys.length){
    const num=(k,d,lo,hi)=>{ const v=parseInt(q.get(k),10); return Number.isFinite(v) ? Math.min(hi,Math.max(lo,v)) : d; };
    const d=dose();
    state.shared={name:(q.get("n")||"Shared workout").slice(0,60), plan:keys.map(k=>({ex:k, sets:num("s",d.sets,1,8), reps:num("r",d.reps,1,50), rest:num("t",d.rest,10,600)}))};
  }
  if(ex||keys.length) history.replaceState(null,"",location.pathname);
}
function renderShared(){
  const sh=state.shared;
  $("sharedBox").innerHTML = sh ? `<div class="panel" style="border:2px solid var(--blue)">
    <p class="muted small" style="margin:0">Workout sent to you</p><h3>${esc(sh.name)}</h3>
    ${stepsHTML(sh.plan)}
    <div class="row"><button class="btn primary" data-prog="shared">Start, about ${minutesFor(sh.plan)} min</button><button class="btn quiet" data-prog="dismiss">Dismiss</button></div></div>` : "";
}

/* ---------- exercise sheet ---------- */
let sheetKey=null;
function openSheet(k){
  sheetKey=k;
  const t=tierOf(k), d=dose(), last=lastFor(k);
  $("shPlate").className="plate t"+t; $("shPlate").textContent=t;
  $("shName").textContent=EX[k].name;
  $("shMeta").textContent=`${catOf(k)}, ${eqLabel(k)}`;
  $("shFig").innerHTML=thumbs(k);
  $("shTip").textContent=EX[k].tip + (BWBASE[k] ? ` Form checks for this move are the ones for the ${EX[BWBASE[k]].name.toLowerCase()} pattern.` : "");
  $("shDose").innerHTML=[[d.sets,"sets"],[d.reps,"reps"],[d.rest+" s","rest"]].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join("");
  const a=advice(last);
  $("shAdvice").hidden=!a;
  if(a){
    const when=new Date(last.date).toLocaleDateString(undefined,{day:"numeric",month:"short"});
    $("shAdvice").textContent=`Last time (${when}): ${Array.isArray(last.sets)?last.sets.join(", "):last.reps} reps${last.weight?` at ${last.weight} kg`:""}, form ${last.form??"-"}%. ${a}`;
  }
  $("shWeightField").hidden = eqOf(k)==="Bodyweight";
  $("shWeight").value = weights()[k] ?? "";
  $("shAdd").textContent = myProgram().includes(k) ? "Remove from my program" : "Add to my program";
  $("sheetBack").hidden=false;
  $("shStart").focus();
}
function closeSheet(){ $("sheetBack").hidden=true; sheetKey=null; }
function keepWeight(){
  if(!sheetKey || $("shWeightField").hidden) return;
  const w=parseFloat($("shWeight").value), m=weights();
  if(isNaN(w)||w<=0) delete m[sheetKey]; else m[sheetKey]=w;
  ls.set("formcheck-w-"+pid(), m);
}

/* ---------- summary, replay ---------- */
const rp={frames:[],events:[],idx:0,pos:0,last:0,playing:false,speed:1,raf:0};
function openReplay(frames,events,title,at){
  stopPlay();
  rp.frames=frames; rp.events=events; rp.idx=0;
  $("replayTitle").textContent=title;
  $("seek").max=Math.max(0,frames.length-1); $("seek").value=0;
  $("replay").hidden=false;
  const box=$("events");
  box.innerHTML = events.length ? events.map(e=>`<button class="btn small quiet" data-jump="${e.idx}">${esc(e.text)}</button>`).join("")
    : `<p class="muted" style="margin:0">No form problems flagged in this set.</p>`;
  if(frames.length) drawReplay(Math.min(frames.length-1, at||0));
  $("replay").scrollIntoView({behavior:"smooth"});
}
function drawReplay(i){
  const f=rp.frames[i]; const cv=$("replayCanvas"), ctx=cv.getContext("2d");
  ctx.clearRect(0,0,cv.width,cv.height);
  if(!f) return;
  /* Trail: the path of the wrist and hip over the last 30 stored frames. */
  for(const key of ["W","P"]){
    ctx.strokeStyle="rgba(255,255,255,.4)"; ctx.lineWidth=2; ctx.beginPath(); let on=false;
    for(let j=Math.max(0,i-30); j<=i; j++){ const q=rp.frames[j].p[key]; if(!q) continue; on?ctx.lineTo(q[0]*cv.width,q[1]*cv.height):ctx.moveTo(q[0]*cv.width,q[1]*cv.height); on=true; }
    ctx.stroke();
  }
  drawPose(ctx,cv.width,cv.height,f.p,new Set(f.bad||[]));
  rp.idx=i; $("seek").value=i;
  $("replayInfo").textContent = f.v!=null ? "Range of motion "+Math.round(f.v*100)+"%" : "";
}
function stopPlay(){
  rp.playing=false; rp.last=0;
  cancelAnimationFrame(rp.raf);
  $("playBtn").textContent="Play";
}
function replayStep(ts){
  if(!rp.playing) return;
  const f=rp.frames;
  const dt = rp.last ? ts-rp.last : 0; rp.last=ts;
  rp.pos += dt*rp.speed;
  let i=rp.idx;
  while(i<f.length-1 && f[i+1].t<=rp.pos) i++;
  drawReplay(i);
  if(i>=f.length-1){ stopPlay(); return; }
  rp.raf=requestAnimationFrame(replayStep);
}
function togglePlay(){
  if(rp.playing){ stopPlay(); return; }
  if(!rp.frames.length) return;
  if(rp.idx>=rp.frames.length-1) rp.idx=0;
  rp.pos=rp.frames[rp.idx].t;
  rp.last=0; rp.playing=true;
  $("playBtn").textContent="Pause";
  rp.raf=requestAnimationFrame(replayStep);
}
const mean=a=>a.length ? a.reduce((x,y)=>x+y,0)/a.length : 0;
const sdev=a=>{ const m=mean(a); return Math.sqrt(mean(a.map(x=>(x-m)*(x-m)))); };
function showSummary(){
  showScreen("summary");
  $("replay").hidden=true;
  const keys=Object.keys(state.blocks).filter(k=>state.blocks[k].sets.length);
  $("shareBtn").hidden=$("dataBtn").hidden=$("aiBox").hidden=!keys.length;
  if(!keys.length){
    $("sumBody").innerHTML=`<div class="panel" style="margin-top:14px"><p style="margin:0">No reps were counted. Check that the body parts you are training are in view and the light is good, then try again.</p></div>`;
    return;
  }
  const old=hist(), w=weights(), now=new Date().toISOString(), entries=[], cal={...state.cal};
  let html="", total=0, nsets=0; const allForms=[];
  for(const k of keys){
    const sets=state.blocks[k].sets, all=sets.flatMap(s=>s.log);
    const reps=sets.reduce((a,s)=>a+s.reps,0);
    const avg=all.length ? Math.round(mean(all.map(r=>r.score))) : null;
    if(avg!==null) allForms.push(avg);
    total+=reps; nsets+=sets.length;
    const best=Math.max(...sets.map(s=>s.reps));
    const prev=Math.max(0,...old.filter(e=>e.key===k).map(e=>e.best||0));
    const tally=state.issues[k]||{};
    const issue=Object.keys(tally).sort((a,b)=>tally[b]-tally[a])[0]||null;
    const planned=state.blocks[k].planned||sets.length;
    const entry={date:now, key:k, exercise:EX[k].name, reps, sets:sets.map(s=>s.reps), best, target:sets[0].target, planned, form:avg, weight:w[k]??null, issue, rir:sets.map(s=>s.rir)};
    entries.push(entry);
    if(all.length) cal[k]=Math.max(Math.min(1.1,Math.max(...all.map(r=>r.peak))), (cal[k]||0)*0.95);
    /* measures */
    const pct=kind=>{ let a=0,b=0; for(const r of all){ const q=r.kinds[kind]; if(q){ a+=q[0]; b+=q[1]; } } return b ? Math.round(a/b*100) : null; };
    const peaks=all.map(r=>r.peak);
    const consistency = peaks.length>=3 ? Math.max(0, Math.round(100*(1-2*sdev(peaks)/(mean(peaks)||1)))) : null;
    const slows=sets.filter(s=>s.log.length>=4).map(s=>{ const d=s.log.map(r=>r.dur), n=d.length; return (d[n-1]+d[n-2])/(d[0]+d[1])-1; });
    const slow = slows.length ? Math.round(mean(slows)*100) : null;
    const confs=sets.map(s=>s.conf).filter(x=>x!==null);
    const meas=[["Technique",avg],["Range",pct("range")],["Posture",pct("posture")],["Tempo",pct("tempo")],["Left/right",pct("symmetry")],["Consistency",consistency],["Tracking",confs.length?Math.round(mean(confs)*100):null]]
      .filter(x=>x[1]!==null).map(([l,v])=>`<div><b>${v}%</b><span>${l}</span></div>`).join("")
      + (slow!==null ? `<div><b>${slow>0?"+":""}${slow}%</b><span>Rep time, last vs first</span></div>` : "");
    /* coach note: where form dropped */
    let note="";
    sets.forEach((s,si)=>{
      if(note || s.log.length<5) return;
      const base=mean(s.log.slice(0,3).map(r=>r.score));
      const drop=s.log.find((r,i)=>i>=3 && r.score<=base-15);
      if(drop) note=`In set ${si+1} your form dropped from rep ${drop.n}${drop.notes[0]?`: ${drop.notes[0].toLowerCase()}`:""}. Compare that rep with your first three in the replay.`;
    });
    if(!note && all.length>=5 && consistency!==null && consistency>=85) note="Your reps stayed consistent from first to last.";
    const un=state.unseen[k]||{};
    const unNote=["side","front"].map(view=>{
      const t=Object.keys(un).filter(x=>un[x]===view).map(x=>x.toLowerCase());
      return t.length ? `Not judged in your ${view}-view reps: ${t.join("; ")}. Film from the ${view==="side"?"front":"side"} to check ${t.length>1?"these":"this"}.` : "";
    }).filter(Boolean).join(" ");
    const bestSet=sets.reduce((a,s)=>s.reps>a.reps?s:a, sets[0]);
    const e1 = entry.weight && bestSet.reps<=12 ? Math.round(entry.weight*(1+bestSet.reps/30)) : null;
    html+=`<div class="panel"><h3>${esc(EX[k].name)}${prev&&best>prev?`<span class="pb">New best set</span>`:""}</h3>
      <p class="muted small">${reps} reps in ${sets.length} set${sets.length===1?"":"s"}${entry.weight?`, ${entry.weight} kg`:""}.${e1?` Estimated one-rep max about ${e1} kg.`:""}</p>
      <div class="dose">${meas}</div>` +
      sets.map((s,i)=>{
        const sorted=[...s.log].sort((a,b)=>a.score-b.score), worst=sorted[0], top=sorted[sorted.length-1];
        return `<details class="setd"${sets.length===1?" open":""}><summary>Set ${i+1}${i>=planned?" (extra)":""}: ${i>=planned?s.reps:s.reps+" of "+s.target} reps, form ${s.form===null?"-":Math.round(s.form*100)+"%"}${s.rir!==null?`, ${s.rir===4?"4 or more":s.rir} left in the tank`:""}</summary>
          <div class="events">${s.log.map(r=>`<button class="btn small quiet" data-k="${k}" data-s="${i}" data-f="${r.f}">Rep ${r.n}: ${r.score}. ${esc(r.notes.join(". ")||"Good form")}</button>`).join("")}</div>
          <div class="row" style="margin-bottom:8px">
            <button class="btn small" data-k="${k}" data-s="${i}" data-f="${top?top.f:0}">Replay best rep${top?` (${top.n})`:""}</button>
            <button class="btn small" data-k="${k}" data-s="${i}" data-f="${worst?worst.f:0}">Replay weakest rep${worst?` (${worst.n})`:""}</button>
          </div></details>`;
      }).join("") +
      `${note?`<p style="margin:10px 0 0">${esc(note)}</p>`:""}
      ${issue?`<p style="margin:10px 0 0">Most common fix: ${esc(issue)} (${tally[issue]} rep${tally[issue]===1?"":"s"}).</p>`:""}
      ${unNote?`<p class="muted small" style="margin:10px 0 0">${esc(unNote)}</p>`:""}
      <p class="note" style="margin-bottom:0">${esc(advice(entry))}</p></div>`;
  }
  ls.set("formcheck-cal-"+pid(), cal);
  const overall=allForms.length?Math.round(mean(allForms)):null;
  const mins=Math.max(1,Math.round((Date.now()-state.startedAt)/60000));
  $("sumBody").innerHTML=`<div class="score"><div class="ring" style="--p:${overall??0}"><div>${overall===null?"-":overall+"%"}</div></div>
    <div><h3>${esc(state.title||"Workout")}</h3><p style="margin:0">${total} reps, ${nsets} set${nsets===1?"":"s"}, ${mins} min.</p><p class="muted small" style="margin:0">Technique score. Posture and range count double, tempo and left/right balance count once. Anything the camera could not see is left out, not guessed.</p></div></div>`+html;
  state.shareText=`Form check, ${new Date().toLocaleDateString()}\n${state.title||"Workout"}: ${total} reps, technique ${overall===null?"-":overall+"%"}\n`+
    entries.map(e=>`${e.exercise}: ${e.sets.join(", ")} reps${e.weight?` at ${e.weight} kg`:""}, technique ${e.form===null?"-":e.form+"%"}`).join("\n");
  saveHistory(entries);
  state.aiEntries=entries;
  resetAI();
  autoTour("summary");
}

/* ---------- events ---------- */
document.querySelector(".tabs").addEventListener("click", e=>{ const b=e.target.closest("[data-tab]"); if(b) showTab(b.dataset.tab); });
$("search").addEventListener("input", renderList);
function onChip(e){
  const b=e.target.closest(".chip"); if(!b) return;
  for(const a of ["cat","eq","tier"]) if(a in b.dataset) flt[a] = (a!=="cat" && flt[a]===b.dataset[a]) ? "" : b.dataset[a];
  renderList();
}
$("catChips").addEventListener("click", onChip);
$("eqChips").addEventListener("click", onChip);
$("exList").addEventListener("click", e=>{ const b=e.target.closest("[data-ex]"); if(b) openSheet(b.dataset.ex); });
$("shClose").addEventListener("click", ()=>{ keepWeight(); closeSheet(); });
let videoFor=null;
function pickVideo(k){ videoFor=k; $("videoFile").value=""; $("videoFile").click(); }
$("videoFile").addEventListener("change", e=>{
  const f=e.target.files&&e.target.files[0]; if(!f) return;
  if(videoFor) startSession(planFor([videoFor]), EX[videoFor].name+" (video)", {file:f});
  else startSession(planFor(["squat"]), "Video analysis", {file:f, auto:true});
});
$("autoBtn").addEventListener("click", ()=>startSession(planFor(["squat"]), "Detected exercise", {auto:true}));
$("videoBtn").addEventListener("click", ()=>pickVideo(null));
$("shVideo").addEventListener("click", ()=>{ const k=sheetKey; keepWeight(); closeSheet(); pickVideo(k); });
$("shLink").addEventListener("click", ()=>{ const k=sheetKey; keepWeight(); closeSheet(); showQR(EX[k].name, "Print this code and put it on the machine or station. Scanning it opens this exercise with the person's own targets and last result.", `${BASE_URL}?ex=${k}`); });
$("qrClose").addEventListener("click", ()=>{ $("qrBack").hidden=true; });
$("qrBack").addEventListener("click", e=>{ if(e.target===$("qrBack")) $("qrBack").hidden=true; });
$("qrCopy").addEventListener("click", async ()=>{ try{ await navigator.clipboard.writeText($("qrUrl").textContent); $("qrCopy").textContent="Link copied"; }catch(e){ $("qrCopy").textContent="Copy failed: select the link above"; } });
$("sheetBack").addEventListener("click", e=>{ if(e.target===$("sheetBack")){ keepWeight(); closeSheet(); } });
$("shStart").addEventListener("click", ()=>{ const k=sheetKey; keepWeight(); closeSheet(); startSession(planFor([k]), EX[k].name); });
$("shAdd").addEventListener("click", ()=>{
  const k=sheetKey, m=myProgram(), has=m.includes(k);
  setMyProgram(has ? m.filter(x=>x!==k) : [...m,k]);
  keepWeight(); closeSheet();
  toast(has ? `${EX[k].name} removed from your program.` : `${EX[k].name} added. Find it in the Programs tab.`);
});
function onProg(e){
  const go=e.target.closest("[data-tabgo]"); if(go){ showTab(go.dataset.tabgo); return; }
  const rm=e.target.closest("[data-rm]");
  if(rm){ const m=myProgram(); m.splice(Number(rm.dataset.rm),1); setMyProgram(m); renderPrograms(); return; }
  const b=e.target.closest("[data-prog]"); if(!b) return;
  if(b.dataset.prog==="shared"){ startSession(state.shared.plan, state.shared.name); return; }
  if(b.dataset.prog==="dismiss"){ state.shared=null; renderShared(); return; }
  if(b.dataset.prog==="sharemine"){ showQR("Share my program","Anyone who opens this link or scans the code gets this workout with the same sets, reps and rest. Send it to a client, or print it.", planLink(myProgram(),"Workout from "+(personName()==="Me"?"your trainer":personName()))); return; }
  if(b.dataset.prog==="mine"){ startSession(planFor(myProgram()), "My program"); return; }
  const p=PROGRAMS.find(x=>x.id===b.dataset.prog);
  startSession(planFor(p.ex), p.name);
}
$("pickBox").addEventListener("click", onProg);
$("sharedBox").addEventListener("click", onProg);
$("progList").addEventListener("click", onProg);

$("whoBtn").addEventListener("click", ()=>showTab("coach"));
$("helpBtn").addEventListener("click", ()=>showTab("help"));
$("aiReview").addEventListener("click", runReview);
$("aiAsk").addEventListener("submit", runFollowUp);
$("aiHist").addEventListener("click", runHistoryReview);
$("aiKeySave").addEventListener("click", ()=>{
  const k=$("aiKey").value.trim();
  if(!/^sk-ant-[\w-]{20,}$/.test(k)){ toast("That doesn't look like a Claude API key. It starts with sk-ant-."); return; }
  ls.set("formcheck-aikey",k); renderAIState(); toast("Key saved on this phone.");
});
$("aiKeyDel").addEventListener("click", ()=>{ localStorage.removeItem("formcheck-aikey"); renderAIState(); toast("Key removed from this phone."); });
$("navBack").addEventListener("click", goBack);
$("wHelp").addEventListener("click", ()=>runTour("workout"));
$("autoTours").addEventListener("change", e=>ls.set("formcheck-autotours", e.target.checked));
$("resetTours").addEventListener("click", ()=>{ ls.set("formcheck-tours",{}); ls.set("formcheck-autotours",true); $("autoTours").checked=true; toast("Tours will show again as you open each section."); });
$("stopBtn").addEventListener("click", stopWorkout);
$("pauseBtn").addEventListener("click", pauseWorkout);
$("restPause").addEventListener("click", pauseWorkout);
$("resumeBtn").addEventListener("click", ()=>{ unlockVoice(); resumeWorkout(); });
$("pauseFinish").addEventListener("click", stopWorkout);
document.addEventListener("visibilitychange", ()=>{ if(document.hidden) pauseWorkout(); });
$("cVoiceSel").addEventListener("change", e=>{ ls.set("formcheck-voice", e.target.value); pickVoice(); });
$("voiceTest").addEventListener("click", ()=>{ const was=state.voice; state.voice=true; unlockVoice(); say("Nice rep. Two more. Next rep, keep your chest up."); state.voice=was; });
$("finishSet").addEventListener("click", endSet);
$("restSkip").addEventListener("click", endRest);
$("rirRow").addEventListener("click", e=>{
  const b=e.target.closest("[data-rir]"); if(!b) return;
  if(state.lastSet) state.lastSet.rir=Number(b.dataset.rir);
  $("rirRow").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed", String(x===b)));
});
$("dataBtn").addEventListener("click", ()=>{
  const data={app:"Form check", exported:new Date().toISOString(), title:state.title, settings:state.coach,
    note:"Points are normalised image coordinates (x, y from 0 to 1) of the tracked joints: S shoulder, E elbow, W wrist, P hip, K knee, A ankle, N nose. A trailing 2 marks the right side in front view. v is progress through the range of motion.",
    exercises:Object.keys(state.blocks).map(k=>({key:k, name:EX[k].name, sets:state.blocks[k].sets.map(s=>({reps:s.reps, target:s.target, technique:s.form, trackingConfidence:s.conf, repsInReserve:s.rir, repLog:s.log, frames:s.frames}))}))};
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:"application/json"}));
  a.download="form-check-session.json"; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
});
$("restAdd").addEventListener("click", ()=>{ state.restEnd+=15000; state.restSaid=false; });
$("fitBtn").addEventListener("click", e=>{
  const s=$("stage"); s.classList.toggle("fit");
  e.currentTarget.textContent = s.classList.contains("fit") ? "Fill screen" : "Full view";
});
$("panelToggle").addEventListener("click", ()=>{
  const a=$("active"); a.classList.toggle("bare");
  $("panelToggle").textContent = a.classList.contains("bare") ? "Show" : "Hide";
});
$("exSelect").addEventListener("change", e=>changeExercise(e.target.value));
$("switchCam").addEventListener("click", async ()=>{
  state.facing = state.facing==="user" ? "environment" : "user";
  state.sm=null;
  try{ await openCamera(); }catch(e){ setCue("Could not switch camera.","warn"); }
});
$("voiceBtn").addEventListener("click", e=>{
  state.voice=!state.voice; setCoach({voice:state.voice});
  e.currentTarget.textContent = state.voice ? "Voice on" : "Voice off";
  if(state.voice){ unlockVoice(); say("Coach voice on."); } else if("speechSynthesis" in window) speechSynthesis.cancel();
});
$("refBtn").addEventListener("click", e=>{
  const box=$("refBox");
  box.innerHTML=thumbs(state.ex);
  box.hidden=!box.hidden;
  e.currentTarget.textContent = box.hidden ? "Show position" : "Hide position";
});

$("againBtn").addEventListener("click", ()=>{ stopPlay(); showScreen("app"); renderAll(); ensureGuard(); });
$("sumProfile").addEventListener("click", ()=>{ stopPlay(); showScreen("app"); showTab("coach"); });
$("shareBtn").addEventListener("click", async ()=>{
  try{
    if(navigator.share) await navigator.share({text:state.shareText});
    else{ await navigator.clipboard.writeText(state.shareText); $("shareBtn").textContent="Summary copied"; }
  }catch(e){}
});
$("sumBody").addEventListener("click", e=>{
  const b=e.target.closest("[data-k]"); if(!b) return;
  const set=state.blocks[b.dataset.k].sets[Number(b.dataset.s)];
  openReplay(set.frames, set.events, EX[b.dataset.k].name+", set "+(Number(b.dataset.s)+1), Number(b.dataset.f||0));
});
$("events").addEventListener("click", e=>{ const b=e.target.closest("[data-jump]"); if(b){ stopPlay(); drawReplay(Number(b.dataset.jump)); } });
$("playBtn").addEventListener("click", togglePlay);
$("seek").addEventListener("input", e=>{ stopPlay(); drawReplay(Number(e.target.value)); });
$("speed").addEventListener("change", e=>{ rp.speed=Number(e.target.value); });
$("closeReplay").addEventListener("click", ()=>{ stopPlay(); $("replay").hidden=true; });
$("csvBtn").addEventListener("click", ()=>{
  const q=v=>`"${String(v??"").replace(/"/g,'""')}"`;
  const rows=[["date","exercise","total reps","reps per set","kg","form %"], ...hist().map(e=>[e.date, e.exercise, e.reps, Array.isArray(e.sets)?e.sets.join(" "):"", e.weight??"", e.form??""])];
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(q).join(",")).join("\n")],{type:"text/csv"}));
  a.download="form-check-history.csv"; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
});

/* coach tab */
const bind=(id,key,val)=>$(id).addEventListener("change", e=>{ setCoach({[key]:val(e.target)}); renderCoach(); });
bind("cGoal","goal",t=>t.value); bind("cLevel","level",t=>t.value); bind("cPlace","place",t=>t.value);
bind("cStyle","style",t=>t.value); bind("cRange","range",t=>t.value);
bind("cVoice","voice",t=>t.checked); bind("cCount","count",t=>t.checked); bind("cTempo","tempo",t=>t.checked); bind("cAuto","autoRest",t=>t.checked); bind("cThree","three",t=>t.checked); bind("cCmd","commands",t=>t.checked && !!SR);
$("cPlace").addEventListener("change", e=>{ flt.eq = e.target.value==="home" ? "Bodyweight" : ""; });
$("cFace").addEventListener("change", e=>{
  if(e.target.checked && !loadProfile()){ e.target.checked=false; toast("Set up your face first with the button below."); return; }
  setCoach({face:e.target.checked});
});
$("enrollBtn").addEventListener("click", enrollFace);
$("whoBox").addEventListener("click", e=>{
  if(e.target.id==="signOutBtn") signOut();
  if(e.target.id==="goLogin") showScreen("login");
  if(e.target.id==="personSave"){
    const name=$("personRename").value.trim();
    if(!name){ toast("Type a name first."); return; }
    const ps=people(); ps.find(x=>x.id===pid()).name=name; ls.set("formcheck-people",ps);
    renderAll(); toast("Name saved.");
  }
  if(e.target.id==="personAdd"){
    const name=$("personNew").value.trim();
    if(!name){ toast("Type the person's name first."); return; }
    const ps=people(), id="p"+Date.now().toString(36);
    ps.push({id,name}); ls.set("formcheck-people",ps); ls.set("formcheck-person",id);
    enterApp();
  }
});
$("whoBox").addEventListener("change", e=>{ if(e.target.id==="personSel"){ ls.set("formcheck-person", e.target.value); enterApp(); } });

/* onboarding */
const opts=o=>Object.keys(o).map(k=>`<option value="${k}">${typeof o[k]==="string"?o[k]:o[k].label}</option>`).join("");
for(const id of ["oGoal","cGoal"]) $(id).innerHTML=opts(GOALS);
for(const id of ["oLevel","cLevel"]) $(id).innerHTML=opts(LEVELS);
for(const id of ["oPlace","cPlace"]) $(id).innerHTML=opts(PLACES);
$("oDone").addEventListener("click", ()=>{
  unlockVoice();
  const name=$("oName").value.trim();
  if(name && !state.user){
    const ps=people(), me=ps.find(p=>p.id===pid()); me.name=name; ls.set("formcheck-people",ps);
  }
  setCoach({goal:$("oGoal").value, level:$("oLevel").value, place:$("oPlace").value, onboarded:true});
  if(!$("oTour").checked) ls.set("formcheck-autotours", false);
  enterApp();
});

/* start */
$("exSelect").innerHTML = Object.keys(EX).sort((a,b)=>EX[a].name.localeCompare(EX[b].name)).map(k=>`<option value="${k}">${esc(EX[k].name)}</option>`).join("");
const auth0=getAuth();
if(auth0 && auth0.user){ state.user=auth0.user; loadMe(); }
readLink();
enterApp();
