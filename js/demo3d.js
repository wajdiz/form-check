/* 3D exercise demos, from the TalktoFit 3D exercise library (MIT licence).
   The player and three.js load only when a demo is first shown. */
/* Absolute address, so other sites (the muscle program on wajdizaghouani.com) can load the demos from here. */
const DATA = new URL("../3d", import.meta.url).href;
let lib = null, catalog = null, catalogLoad = null;

export function webglOK(){
  try{ const c=document.createElement("canvas"); return !!(c.getContext("webgl2")||c.getContext("webgl")); }catch{ return false; }
}
export function loadCatalog(){
  if(catalog) return Promise.resolve(catalog);
  if(!catalogLoad) catalogLoad = fetch(DATA+"/catalog.json").then(r=>{ if(!r.ok) throw new Error("catalog "+r.status); return r.json(); })
    .then(list=>{ catalog = Array.isArray(list) ? list.filter(x=>x && typeof x.id==="string" && /^[a-z0-9-]+$/.test(x.id)) : []; return catalog; })
    .catch(e=>{ catalogLoad=null; throw e; });
  return catalogLoad;
}
export async function clipInfo(id){
  const c = await loadCatalog();
  return c.find(x=>x.id===id) || null;
}
function loadPlayer(){
  if(!lib) lib = import("../vendor/talktofit/player.js").catch(e=>{ lib=null; throw e; });
  return lib;
}

/* The library list: name, equipment and body region per clip, made by tools/library3d.py. */
let libList=null, libLoad=null;
export const REGIONS = ["Legs","Chest","Back","Shoulders","Arms","Core"];
export const KINDS = ["Bodyweight","Dumbbells","Barbell","Kettlebell","Cables","Machines","Bands","Suspension","Other weights","Cardio","Mobility"];
export function loadLibrary(){
  if(libList) return Promise.resolve(libList);
  if(!libLoad) libLoad = fetch(DATA+"/library.json").then(r=>{ if(!r.ok) throw new Error("library "+r.status); return r.json(); })
    .then(list=>{ libList = Array.isArray(list) ? list.filter(x=>x && typeof x.id==="string" && /^[a-z0-9-]+$/.test(x.id) && typeof x.name==="string") : []; return libList; })
    .catch(e=>{ libLoad=null; throw e; });
  return libLoad;
}

/* Builds a demo into `host`: the 3D figure plus buttons for body, speed, good form and common mistakes.
   Returns an object with dispose(). Throws nothing: problems are shown in the box. */
export function mountDemo(host, id, opt={}){
  let player=null, disposed=false, sex=opt.sex==="female"?"female":"male", info=null, mistake=null;
  host.innerHTML=`<div class="d3"><canvas class="d3c" aria-label="3D demonstration"></canvas><p class="d3msg" role="status">Loading the 3D demo…</p></div>
    <div class="d3bar">
      <div class="seg" role="group" aria-label="Body"><button type="button" data-sex="male">Man</button><button type="button" data-sex="female">Woman</button></div>
      <div class="seg" role="group" aria-label="Speed"><button type="button" data-speed="1">Normal</button><button type="button" data-speed="0.5">Slow</button><button type="button" data-play>Pause</button></div>
    </div>
    <div class="d3forms" role="group" aria-label="Form to show"></div>
    <p class="muted small d3muscles"></p>`;
  const cv=host.querySelector("canvas"), msg=host.querySelector(".d3msg"), forms=host.querySelector(".d3forms");
  const say=t=>{ msg.textContent=t; msg.hidden=!t; };
  const press=()=>{
    host.querySelectorAll("[data-sex]").forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.sex===sex)));
    host.querySelectorAll("[data-speed]").forEach(b=>b.setAttribute("aria-pressed", String(player && +b.dataset.speed===player.speed)));
    forms.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed", String((b.dataset.m||"")===(mistake?.id||""))));
    const p=host.querySelector("[data-play]"); if(p) p.textContent = player && !player.playing ? "Play" : "Pause";
  };
  async function load(){
    say("Loading the 3D demo…");
    try{
      if(!webglOK()) throw Object.assign(new Error("no webgl"),{friendly:"This phone or browser can't show 3D graphics, so the drawings are shown instead."});
      const [{ExercisePlayer}, x] = await Promise.all([loadPlayer(), clipInfo(id)]);
      if(disposed) return;
      if(!x) throw Object.assign(new Error("unknown clip "+id),{friendly:"This 3D demo is missing."});
      info=x;
      if(!player) player=new ExercisePlayer(cv,{data:DATA, accent:0xe5482f, background:null});
      await player.load(id, sex, (x.muscles||[]).map(m=>Math.max(0.25, Math.min(1, +m.share||0))));
      if(disposed){ player.dispose(); return; }
      if(mistake) player.compare(mistake,true);
      forms.innerHTML=`<button type="button" class="chip good" data-m="">Good form</button>`+
        (x.mistakes||[]).map(m=>`<button type="button" class="chip bad" data-m="${esc(m.id)}" data-r="${esc(m.region)}">${esc(m.label)}</button>`).join("");
      host.querySelector(".d3muscles").textContent = (x.muscles||[]).length ? "Works: "+x.muscles.map(m=>m.name).join(", ")+". Tap the body to highlight one muscle, drag to turn it." : "";
      say(""); press();
      opt.onReady?.(x);
    }catch(e){
      if(disposed) return;
      const text = e.friendly || (navigator.onLine===false ? "You're offline and this 3D demo isn't saved on the phone yet." : "The 3D demo couldn't load. Check your connection and open it again.");
      say(text);
      opt.onFail?.(e, text);
    }
  }
  host.addEventListener("click", e=>{
    const b=e.target.closest("button"); if(!b||!host.contains(b)) return;
    if(b.dataset.sex && b.dataset.sex!==sex){ sex=b.dataset.sex; opt.onSex?.(sex); load(); }
    else if(b.dataset.speed && player){ player.speed=+b.dataset.speed; if(!player.playing) player.play(); }
    else if(b.hasAttribute("data-play") && player){ player.playing ? player.pause() : player.play(); }
    else if(b.dataset.m!==undefined && player){
      mistake = b.dataset.m ? {id:b.dataset.m, region:b.dataset.r} : null;
      player.compare(mistake, true);
    }
    press();
  });
  load();
  return { dispose(){ disposed=true; try{ player?.dispose(); }catch{} host.innerHTML=""; }, get info(){ return info; } };
}
function esc(s){ return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
