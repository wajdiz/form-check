// Unit tests for the exercise data and the pose and scoring maths. Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import {EX, REF, PROGRAMS, GEAR, BWBASE, FIGMAP, tierOf, catOf, eqOf, noGear} from "../js/data.js";
import {angle, smooth, metrics, progressOf, checkKeys, pkeyOf, steadyOf, scoreRep, classify, track} from "../js/pose.js";

/* Synthetic body. depth 0 is standing, 1 is the bottom of a squat. */
function pose(mode, depth, opt={}){
  const lm=Array.from({length:33},()=>({x:0.5,y:0.5,visibility:0.1}));
  const set=(i,x,y)=>{ lm[i]={x,y,visibility:0.95}; };
  const lerp=(a,b)=>a+(b-a)*depth;
  if(mode==="side"){
    set(0,0.5,lerp(0.2,0.35)); set(11,0.5,lerp(0.3,0.45)); set(13,0.5,lerp(0.42,0.55)); set(15,0.5,lerp(0.52,0.62));
    set(23,lerp(0.5,0.45),lerp(0.55,0.70)); set(25,lerp(0.5,0.62),0.72); set(27,0.5,0.9);
  }else{
    const side=(s,e,w,h,k,a,sx,d)=>{ set(s,0.5+sx*0.09,0.3+0.15*d); set(e,0.5+sx*0.12,0.42+0.15*d); set(w,0.5+sx*0.12,0.52+0.15*d);
      set(h,0.5+sx*0.06,0.55+0.15*d); set(k,0.5+sx*(opt.cave?0.06-0.05*d:0.06+0.08*d),0.72); set(a,0.5+sx*0.07,0.9); };
    side(11,13,15,23,25,27,1,depth); side(12,14,16,24,26,28,-1,opt.uneven?depth*0.6:depth); set(0,0.5,0.2+0.15*depth);
  }
  return lm;
}
const ASP=16/9;
const measure=(mode,depth,opt)=>metrics(smooth(null,pose(mode,depth,opt)), null, ASP);
/* Tracks min and max over a simulated rep, the way the app does. */
function repWindow(mode,depth,opt){
  const w={min:{},max:{}}; let peak=0, asym=null;
  for(const d of [0.5,0.75,1,0.75,0.5].map(x=>x*depth)){
    const m=measure(mode,d,opt); track(w,m);
    const p=progressOf(EX.squat, m.knee);
    if(p>=peak){ peak=p; asym=m.asym.knee??null; }
  }
  return {w, peak, asym};
}
const O={range:"full", tempo:true, minRep:1.5, dur:2};

test("every exercise is complete and has a reference figure", ()=>{
  for(const [k,e] of Object.entries(EX)){
    assert.ok(e.name && e.tip && Array.isArray(e.range), k);
    assert.equal(typeof e.primary, "function", k);
    assert.ok(REF[k] && REF[k].start && REF[k].work, "figure for "+k);
    assert.ok(pkeyOf(k), "primary measurement for "+k);
    assert.ok([1,2,3].includes(tierOf(k)) && catOf(k)!=="Other" && eqOf(k), "labels for "+k);
  }
  assert.ok(Object.keys(EX).length>=200);
});
test("every picture override points at a real picture", ()=>{
  for(const [k,f] of Object.entries(FIGMAP)){ assert.ok(EX[k], k); assert.ok(REF[f] && REF[k]===REF[f], k+" -> "+f); }
  assert.notEqual(REF.bw_pike, REF.press);
  assert.notEqual(REF.bb_bench, REF.chestpress);
});
test("programs, gear list and variants only name real exercises", ()=>{
  for(const p of PROGRAMS) for(const k of p.ex) assert.ok(EX[k], p.id+" -> "+k);
  for(const k of GEAR) assert.ok(EX[k], k);
  for(const [k,b] of Object.entries(BWBASE)) assert.ok(EX[k] && EX[b], k);
  assert.ok(noGear("bw_pushup") && !noGear("bw_pullup") && !noGear("bb_bench"));
});
test("each check maps to the measurements it reads", ()=>{
  const dummy={min:new Proxy({}, {get:()=>0}), max:new Proxy({}, {get:()=>0})};
  for(const fn of new Set(Object.values(EX).map(e=>e.checks))){
    const keys=checkKeys(fn), n=fn(dummy).length;
    assert.equal(keys.length, n);
    for(const ks of keys) assert.ok(ks.length>0);
  }
  assert.deepEqual(steadyOf(EX.row.checks), {deg:15, text:"Keep your torso still, don't rock"});
});
test("angle works in 2D and 3D", ()=>{
  assert.ok(Math.abs(angle({x:1,y:0},{x:0,y:0},{x:0,y:1})-90)<1e-6);
  assert.ok(Math.abs(angle({x:1,y:0,z:0},{x:0,y:0,z:0},{x:0,y:0,z:1})-90)<1e-6);
  assert.ok(Math.abs(angle({x:-1,y:0},{x:0,y:0},{x:1,y:0})-180)<0.1);
});
test("smoothing recovers from a bad reading", ()=>{
  const bad=pose("side",0); bad[11].y=NaN;
  const s1=smooth(null,bad), s2=smooth(s1,pose("side",0));
  assert.equal(s1[11].v, 0);
  assert.ok(Number.isFinite(s2[11].y) && s2[11].v>0.9);
});
test("side view: one side measured, knee caving and shoulder tilt not observable", ()=>{
  const m=measure("side",0);
  assert.equal(m.view,"side");
  assert.ok(m.knee>170 && m.valgus===null && m.tilt===null && m.lean!==null);
  assert.ok(measure("side",1).knee<90);
});
test("front view: both sides measured, lean not observable without 3D", ()=>{
  const m=measure("front",1);
  assert.equal(m.view,"front");
  assert.ok(m.lean===null && m.valgus!==null && Math.abs(m.asym.knee)<1);
  assert.ok(Math.abs(measure("front",1,{uneven:true}).asym.knee)>15);
  assert.ok(m.pts.S && m.pts.S2);
});
test("no body, or shoulders and hips hidden, gives no measurement", ()=>{
  const lm=pose("side",0); lm[11].visibility=0.1;
  assert.equal(metrics(smooth(null,lm),null,ASP), null);
});
test("missing legs do not block an arm measurement", ()=>{
  const lm=pose("side",0); lm[25].visibility=0.1; lm[27].visibility=0.1;
  const m=metrics(smooth(null,lm),null,ASP);
  assert.ok(m && m.elbow!==null && m.knee===null);
});
test("a full, controlled rep scores 100", ()=>{
  const {w,peak}=repWindow("side",1);
  const r=scoreRep(EX.squat, w, {...O, peak, asym:null});
  assert.equal(r.score,1);
  assert.deepEqual(r.unseen, ["Keep your knees from caving in"]);   // side view cannot see it, so it is not scored
});
test("a short rep is flagged for range, not passed", ()=>{
  const r=scoreRep(EX.chestpress, {min:{elbow:100,lean:5},max:{elbow:140,lean:8}}, {...O, peak:0.6, asym:null});
  const range=r.items.find(i=>i.kind==="range");
  assert.equal(range.ok,false);
  assert.equal(range.text,"Press all the way forward");
  assert.ok(r.score<1);
});
test("rushed reps fail tempo, except on fast moves", ()=>{
  const {w,peak}=repWindow("side",1);
  assert.equal(scoreRep(EX.squat, w, {...O, peak, asym:null, dur:0.5}).items.find(i=>i.kind==="tempo").ok, false);
  assert.equal(scoreRep(EX.bw_jumpsquat, w, {...O, peak, asym:null, dur:0.5}).items.find(i=>i.kind==="tempo"), undefined);
});
test("comfortable range drops the range check; own range uses the personal best", ()=>{
  const {w}=repWindow("side",1);
  assert.equal(scoreRep(EX.squat, w, {...O, range:"comfort", peak:0.6, asym:null}).items.find(i=>i.kind==="range"), undefined);
  assert.equal(scoreRep(EX.squat, w, {...O, range:"own", cal:0.7, peak:0.62, asym:null}).items.find(i=>i.kind==="range").ok, true);
  assert.equal(scoreRep(EX.squat, w, {...O, range:"full", peak:0.62, asym:null}).items.find(i=>i.kind==="range").ok, false);
});
test("front view flags knee caving and uneven sides", ()=>{
  const cave=repWindow("front",1,{cave:true});
  const r1=scoreRep(EX.squat, cave.w, {...O, peak:cave.peak, asym:cave.asym});
  assert.ok(r1.items.some(i=>i.text==="Keep your knees from caving in" && !i.ok));
  const un=repWindow("front",1,{uneven:true});
  const r2=scoreRep(EX.squat, un.w, {...O, peak:un.peak, asym:un.asym});
  assert.equal(r2.items.find(i=>i.kind==="symmetry").ok, false);
});
test("the exercise guesser recognises a squat and gives up on stillness", ()=>{
  const buf=[]; 
  for(let i=0;i<40;i++){ const m=measure("side",(Math.sin(i/4)+1)/2); buf.push({knee:m.knee,elbow:m.elbow,hip:m.hip,raise:m.raise,lean:m.lean,lift:m.lift,drift:m.drift,wristUp:0}); }
  assert.equal(classify(buf),"squat");
  const still=Array.from({length:40},()=>{ const m=measure("side",0); return {knee:m.knee,elbow:m.elbow,hip:m.hip,raise:m.raise,lean:m.lean,lift:m.lift,drift:m.drift,wristUp:0}; });
  assert.equal(classify(still),null);
});

test("every 3D demo link points to a real clip, and the library lists them all", async ()=>{
  const fs=await import("node:fs");
  const {MAP3D}=await import("../js/data.js");
  const cat=JSON.parse(fs.readFileSync(new URL("../3d/catalog.json", import.meta.url)));
  const lib=JSON.parse(fs.readFileSync(new URL("../3d/library.json", import.meta.url)));
  const ids=new Set(cat.map(c=>c.id));
  for(const [k,id] of Object.entries(MAP3D)){
    assert.ok(EX[k], "unknown exercise "+k);
    assert.ok(ids.has(id), "unknown clip "+id);
    for(const s of ["male","female"]) assert.ok(fs.existsSync(new URL(`../3d/clips/${id}-${s}.bin`, import.meta.url)), id+" "+s);
  }
  assert.equal(lib.length, cat.length);
  assert.deepEqual(new Set(lib.map(x=>x.id)), ids);
});
