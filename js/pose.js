/* Pose maths and rep scoring. Pure functions: no page state, so they can be tested in Node. */
import {IDX, TRACK, EX, ROM, FAST} from "./data.js";

/* ---------- pose maths ---------- */
export function angle(a,b,c){
  const v1={x:a.x-b.x,y:a.y-b.y,z:(a.z||0)-(b.z||0)}, v2={x:c.x-b.x,y:c.y-b.y,z:(c.z||0)-(b.z||0)};
  const d=v1.x*v2.x+v1.y*v2.y+v1.z*v2.z, m=Math.hypot(v1.x,v1.y,v1.z)*Math.hypot(v2.x,v2.y,v2.z)+1e-9;
  return Math.acos(Math.max(-1,Math.min(1,d/m)))*180/Math.PI;
}
/* Returns the smoothed landmarks. A bad value from one frame must not stick, so non-finite numbers fall back to the new reading. */
export function smooth(prev,lm){
  const fin=Number.isFinite;
  if(!prev || prev.length!==lm.length) return lm.map(p=>({x:p.x, y:p.y, v:fin(p.x)&&fin(p.y) ? (p.visibility??0) : 0}));
  return lm.map((p,i)=>{
    const q=prev[i];
    const x=fin(q.x)&&fin(p.x) ? q.x+(p.x-q.x)*0.6 : p.x, y=fin(q.y)&&fin(p.y) ? q.y+(p.y-q.y)*0.6 : p.y;
    return {x, y, v:fin(x)&&fin(y) ? (p.visibility??0) : 0};
  });
}
export const VIS=0.5;
export const angOf=(a,b,c)=>a&&b&&c ? angle(a,b,c) : null;
export function sidePts(sm,w3,asp,I){
  const J={S:I.s,E:I.e,W:I.w,P:I.h,K:I.k,A:I.a}, p={}, q={}; let vis=0, n=0;
  for(const k in J) if(sm[J[k]].v>=VIS){
    p[k]={x:sm[J[k]].x*asp, y:sm[J[k]].y};
    if(w3 && w3[J[k]]) q[k]=w3[J[k]];
    vis+=sm[J[k]].v; n++;
  }
  return {p, q:w3?q:null, n, conf:n?vis/n:0};
}
/* Metrics for one side. Anything that needs a joint the camera cannot see is null, not a guess.
   p holds image points. q, when given, holds 3D points in metres and is used for the joint angles and torso lean. */
export function sideVals(p,q){
  const torso = p.S&&p.P ? Math.hypot(p.S.x-p.P.x,p.S.y-p.P.y) : null;
  const a = q || p;
  let lean = torso ? Math.atan2(Math.abs(p.S.x-p.P.x),Math.abs(p.S.y-p.P.y))*180/Math.PI : null;
  if(q && q.S && q.P) lean=Math.atan2(Math.hypot(q.S.x-q.P.x,q.S.z-q.P.z), Math.abs(q.S.y-q.P.y))*180/Math.PI;
  return {torso,
    knee:angOf(a.P,a.K,a.A), elbow:angOf(a.S,a.E,a.W), hip:angOf(a.S,a.P,a.K), body:angOf(a.S,a.P,a.A),
    raise:angOf(a.P,a.S,a.E), lean,
    lift:torso&&p.A ? (p.A.y-p.P.y)/torso : null,
    drift:torso&&p.E ? Math.abs(p.E.x-p.S.x)/torso : null};
}
/* Picks the view from the body in frame. Side view: one side is used, knee caving and shoulder tilt are not observable.
   Front view: left and right are measured separately, torso lean is not observable. */
export function metrics(sm,w3,asp){
  const L=sidePts(sm,w3,asp,IDX.L), R=sidePts(sm,w3,asp,IDX.R), lv=sideVals(L.p,L.q), rv=sideVals(R.p,R.q);
  const N = sm[0].v>=VIS ? {x:sm[0].x*asp, y:sm[0].y} : null;
  const front = lv.torso && rv.torso && Math.hypot(L.p.S.x-R.p.S.x, L.p.S.y-R.p.S.y) > 0.5*(lv.torso+rv.torso)/2;
  if(front){
    const tor=(lv.torso+rv.torso)/2;
    const avg=k=>lv[k]!==null&&rv[k]!==null ? (lv[k]+rv[k])/2 : (lv[k]!==null ? lv[k] : rv[k]);
    const diff=k=>lv[k]!==null&&rv[k]!==null ? lv[k]-rv[k] : null;
    const mid=(L.p.P.x+R.p.P.x)/2;
    const valg=q=>q.K&&q.A ? Math.max(0, Math.abs(q.A.x-mid)-Math.abs(q.K.x-mid))/(Math.hypot(q.P.x-q.A.x,q.P.y-q.A.y)+1e-9) : null;
    const vl=valg(L.p), vr=valg(R.p);
    const pts={...L.p}; for(const k in R.p) pts[k+"2"]=R.p[k]; if(N) pts.N=N;
    return {view:"front", far:tor<0.15, pts, conf:(L.conf*L.n+R.conf*R.n)/(L.n+R.n),
      knee:avg("knee"), elbow:avg("elbow"), hip:avg("hip"), body:avg("body"), raise:avg("raise"), lift:avg("lift"), drift:avg("drift"),
      lean:w3 ? avg("lean") : null,
      tilt:Math.atan2(Math.abs(L.p.S.y-R.p.S.y), Math.abs(L.p.S.x-R.p.S.x))*180/Math.PI,
      valgus: vl===null&&vr===null ? null : Math.max(vl||0, vr||0),
      asym:{knee:diff("knee"), elbow:diff("elbow"), raise:diff("raise"), hip:diff("hip")}};
  }
  const use = (lv.torso&&rv.torso) ? (L.conf*L.n>=R.conf*R.n ? L : R) : lv.torso ? L : rv.torso ? R : null;
  if(!use) return null;
  const vals = use===L ? lv : rv, pts={...use.p}; if(N) pts.N=N;
  return {view:"side", far:vals.torso<0.15, pts, conf:use.conf, ...vals, tilt:null, valgus:null, asym:{}};
}
export function normalize(pts,asp){
  const o={};
  for(const k of Object.keys(pts)) o[k]=[pts[k].x/asp, pts[k].y];
  return o;
}
export function track(w,m){
  for(const k of TRACK){
    const v=m[k];
    if(v===null || v===undefined || Number.isNaN(v)) continue;
    w.min[k]=Math.min(w.min[k]??Infinity, v);
    w.max[k]=Math.max(w.max[k]??-Infinity, v);
  }
}
/* Which measurement an exercise counts on (knee, elbow, ...), found by probing its primary function once. */
export const PKEY={};
export function pkeyOf(k){
  if(!(k in PKEY)){ let key=null; try{ EX[k].primary(new Proxy({}, {get:(_,q)=>{ key=q; return 0; }})); }catch(e){} PKEY[k]=key; }
  return PKEY[k];
}
/* Which measurements each check reads, taken from the check's own source. Lets a check be skipped when its measurement was not visible. */
export const CHECKKEYS=new Map();
export function checkKeys(fn){
  if(!CHECKKEYS.has(fn)) CHECKKEYS.set(fn, fn.toString().split("{ok:").slice(1).map(seg=>[...seg.matchAll(/w\.(?:min|max)\.(\w+)/g)].map(x=>x[1])));
  return CHECKKEYS.get(fn);
}
/* Exercises whose check says "keep your torso still" get the same rule as a live cue, read from the check itself. */
export const STEADY=new Map();
export function steadyOf(fn){
  if(!STEADY.has(fn)){ const m=fn.toString().match(/\(w\.max\.lean-w\.min\.lean\)<=(\d+),\s*text:"([^"]+)"/); STEADY.set(fn, m ? {deg:Number(m[1]), text:m[2]} : null); }
  return STEADY.get(fn);
}
export const LIMB={elbow:"arms", raise:"arms", knee:"legs", hip:"hips and legs", lift:"hips and legs", lean:"upper body", body:"whole body"};
export function progressOf(ex,v){
  const [a,b]=ex.range;
  return Math.max(0,Math.min(1,(v-a)/(b-a)));
}

/* Builds the weighted list of checks for one rep. Pure: no page state, so it can be tested on its own.
   Range is judged from how far the rep went (peak, 0 to 1). Checks that read a measurement missing from w are returned as unseen. */
export function scoreRep(ex, w, o){
  const items=[], unseen=[], keys=checkKeys(ex.checks);
  let romText="";
  ex.checks(w).forEach((ch,i)=>{
    if(ROM.test(ch.text)){ romText=romText||ch.text; return; }
    if(!(keys[i]||[]).every(k=>k in w.min)){ unseen.push(ch.text); return; }
    items.push({kind:"posture", wt:2, ok:!!ch.ok, text:ch.text});
  });
  if(o.range!=="comfort"){
    const full = o.range==="own" ? Math.min(1, o.cal||1) : 1;
    items.push({kind:"range", wt:2, ok:o.peak>=0.85*full, text:romText||"Use your full range"});
  }
  if(o.tempo && !FAST.test(ex.name)) items.push({kind:"tempo", wt:1, ok:o.dur>=o.minRep, text:"Slow down and control the movement"});
  if(o.asym!==null && o.asym!==undefined) items.push({kind:"symmetry", wt:1, ok:Math.abs(o.asym)<=15, text:"Left and right sides are uneven"});
  const tot=items.reduce((a,x)=>a+x.wt,0);
  return {items, unseen, score: tot ? items.reduce((a,x)=>a+(x.ok?x.wt:0),0)/tot : 1};
}
/* Guesses the movement pattern from a few seconds of samples. Returns a base exercise key, or null when it can't tell. */
export function classify(buf){
  const vals=k=>buf.map(b=>b[k]).filter(x=>x!==null && x!==undefined);
  const rng=k=>{ const v=vals(k); return v.length>5 ? Math.max(...v)-Math.min(...v) : 0; };
  const avgOf=k=>{ const v=vals(k); return v.length ? v.reduce((a,b)=>a+b,0)/v.length : null; };
  const r={knee:rng("knee"), elbow:rng("elbow"), hip:rng("hip"), raise:rng("raise"), lean:rng("lean"), lift:rng("lift"), drift:rng("drift")};
  const lean=avgOf("lean"), up=avgOf("wristUp");
  if(lean!==null && lean>60){
    if(r.elbow>50) return "pushup";
    if(r.lift>0.25 || r.hip>30) return "bridge";
    return null;
  }
  if(r.knee>50 && r.hip>35) return "squat";
  if(r.hip>40) return "hinge";
  if(r.elbow>60){
    if(up!==null && up>0.5) return "press";
    return r.drift<0.3 ? "curl" : "row";
  }
  if(r.raise>45) return "raise";
  if(r.knee>50) return "legext";
  if(r.lean>20) return "crunch";
  return null;
}
