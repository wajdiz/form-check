# Browser check of the photos and the AI coach, with Claude's API and the relay faked. Needs `npm run serve` running.
import asyncio, json, os, tempfile
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TMP=tempfile.mkdtemp()
SIM='''
window.__pose=function(mode,depth){ // depth 0..1 ; mode side|front|frontAsym
  const lm=Array.from({length:33},()=>({x:0.5,y:0.5,visibility:0.1}));
  const set=(i,x,y)=>{lm[i]={x,y,visibility:0.95}};
  const lerp=(a,b)=>a+(b-a)*depth;
  if(mode==="side"){ set(0,0.5,lerp(0.2,0.35)); set(11,0.5,lerp(0.3,0.45)); set(13,0.5,lerp(0.42,0.55)); set(15,0.5,lerp(0.52,0.62)); set(23,lerp(0.5,0.45),lerp(0.55,0.70)); set(25,lerp(0.5,0.62),0.72); set(27,0.5,0.9); }
  else { const dl=depth, dr=mode==="frontAsym"?depth*0.6:depth;
    // front squat: knees go out sideways and hips drop; right side (odd idx=left of person) 
    const side=(s,e,w,h,k,a,sx,d,cave)=>{ set(s,0.5+sx*0.09,0.3+0.15*d); set(e,0.5+sx*0.12,0.42+0.15*d); set(w,0.5+sx*0.12,0.52+0.15*d); set(h,0.5+sx*0.06,0.55+0.15*d*1.0); set(k,0.5+sx*(cave?0.06-0.05*d:0.06+0.08*d),0.72); set(a,0.5+sx*0.07,0.9); };
    side(11,13,15,23,25,27,1,dl,mode==="frontCave"); side(12,14,16,24,26,28,-1,dr,mode==="frontCave"); set(0,0.5,0.2+0.15*depth); }
  return {landmarks:[lm]};
};
window.__rep=async function(mode,depth,hold){
  for(let i=0;i<10;i++){ __t.onResults(__pose(mode,depth*Math.min(1,(i+1)/4))); await new Promise(q=>setTimeout(q,hold||35)); }
  for(let i=0;i<8;i++){ __t.onResults(__pose(mode,depth*Math.max(0,1-(i+1)/4))); await new Promise(q=>setTimeout(q,25)); }
  const L=__t.state.repLog; return L.length?L[L.length-1]:null;
};'''

ANSWER="What went well\n- Depth was full on every rep.\n\nWhat to fix\n- **Slow the way down.** Count two on the descent.\n\nNext session\n- Same load, aim for 12 reps."
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel="chrome",args=["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream","--no-sandbox"])
        ctx=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,permissions=["camera"])
        pg=await ctx.new_page(); errs=[]; sent=[]
        pg.on("pageerror",lambda e:errs.append("PAGEERR "+str(e)))
        bad_img=[]
        pg.on("response",lambda r: bad_img.append(r.url) if "/img/" in r.url and r.status!=200 else None)
        async def app_js(r):
            body=open(os.path.join(ROOT,"js/app.js")).read()+"\nwindow.__t={state,onResults};\n"
            if os.environ.get("RELAY"): body=body.replace('const AI_RELAY="";','const AI_RELAY="https://relay.test/feedback";')
            await r.fulfill(body=body,content_type="text/javascript")
        await pg.route("**/js/app.js*",app_js)
        async def anthropic(r):
            sent.append({"url":r.request.url,"headers":r.request.headers,"body":json.loads(r.request.post_data)})
            if r.request.method=="OPTIONS": return await r.fulfill(status=204,headers={"access-control-allow-origin":"*","access-control-allow-headers":"*"})
            await r.fulfill(status=200,content_type="application/json",headers={"access-control-allow-origin":"*"},
              body=json.dumps({"content":[{"type":"text","text":ANSWER}]} if "anthropic" in r.request.url else {"text":ANSWER}))
        await pg.route("https://api.anthropic.com/**",anthropic); await pg.route("https://relay.test/**",anthropic)
        await pg.goto("http://localhost:8765/index.html"); await pg.wait_for_timeout(400)
        await pg.screenshot(path=TMP+"/onboard.png")
        await pg.fill("#oName","Wajdi"); await pg.uncheck("#oTour"); await pg.click("#oDone"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=TMP+"/train.png")
        await pg.click('[data-tab="programs"]'); await pg.wait_for_timeout(600); await pg.screenshot(path=TMP+"/programs.png")
        await pg.click('[data-tab="coach"]'); await pg.wait_for_timeout(300)
        print("AI state:", await pg.inner_text("#aiState"))
        if not os.environ.get("RELAY"):
            await pg.click("#aiSetup summary"); await pg.fill("#aiKey","nonsense"); await pg.click("#aiKeySave"); print("bad key:", await pg.inner_text("#toast"))
            await pg.fill("#aiKey","sk-ant-test-0123456789abcdefghijklmnop"); await pg.click("#aiKeySave"); print("AI state:", await pg.inner_text("#aiState"))
        else:
            await pg.evaluate("localStorage.setItem('formcheck-auth', JSON.stringify({token:'tok123',user:{id:'u1',email:'a@b.c',name:'Wajdi'}}))")
        await pg.click('[data-tab="train"]'); await pg.fill("#search","bodyweight squat"); await pg.click('.exrow >> nth=0'); await pg.click("#shStart")
        await pg.wait_for_function("document.getElementById('loading').hidden",timeout=30000)
        await pg.evaluate("__t.state.landmarker={detectForVideo(){throw 0}}"); await pg.wait_for_timeout(200)
        await pg.evaluate(SIM)
        for i in range(4): await pg.evaluate("__rep('side',1,150)")
        await pg.click("#stopBtn"); await pg.wait_for_timeout(500)
        await pg.click("#aiReview"); await pg.wait_for_selector("#aiOut:not([hidden])",timeout=10000)
        print("answer headings:", await pg.eval_on_selector_all("#aiOut h4","els=>els.map(e=>e.textContent)"))
        req=sent[-1]; body=req["body"]; blob=json.dumps(body)
        if "anthropic" in req["url"]:
            print("to Anthropic, key header:", req["headers"].get("x-api-key","")[:12]+"...", "| browser header:", req["headers"].get("anthropic-dangerous-direct-browser-access"), "| model:", body["model"])
        else:
            print("to relay, auth:", req["headers"].get("authorization"), "| kind:", body["kind"])
        print("no video frames:", '"frames"' not in blob, "| no name:", "Wajdi" not in blob, "| size:", len(blob), "bytes")
        await pg.fill("#aiQ","How do I keep my chest up?"); await pg.click("#aiAskBtn"); await pg.wait_for_timeout(800)
        b2=sent[-1]["body"]; msgs=b2["messages"] if "messages" in b2 else None
        print("follow-up:", [m["role"] for m in msgs] if msgs else b2["followUps"])
        await pg.screenshot(path=TMP+"/ai_review.png",full_page=True)
        await pg.click("#againBtn"); await pg.click('[data-tab="progress"]'); await pg.wait_for_timeout(300)
        await pg.click("#aiHist"); await pg.wait_for_selector("#aiHistOut:not([hidden])",timeout=10000)
        hb=sent[-1]["body"]; print("history review sent sessions:", len((hb.get("data") or json.loads(hb["messages"][0]["content"].split("\n",1)[1]))["sessions"]))
        print("missing images:", bad_img or "none"); print("\n".join(errs) or "no page errors"); print("shots", TMP)
        await b.close()
asyncio.run(main())
