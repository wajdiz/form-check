# End-to-end check in a phone-sized browser with a fake camera and simulated poses.
# Needs: pip install playwright, Chrome, ffmpeg, and `npm run serve` running in another terminal.
import asyncio, json, os, subprocess, tempfile
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP=tempfile.mkdtemp()
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','lavfi','-i','testsrc=duration=3:size=640x360:rate=25','-pix_fmt','yuv420p',TMP+'/clip.mp4'],check=True)
from playwright.async_api import async_playwright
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
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel="chrome",args=["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream","--no-sandbox"])
        ctx=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,permissions=["camera"])
        pg=await ctx.new_page(); errs=[]
        pg.on("pageerror",lambda e:errs.append("PAGEERR "+str(e)))
        async def route(r):
            body=open(os.path.join(ROOT,"js/app.js")).read()+"\nwindow.__t={state,onResults};\n"
            await r.fulfill(body=body,content_type="text/javascript")
        await pg.route("**/js/app.js*",route)
        await pg.goto("http://localhost:8765/index.html")
        await pg.select_option("#oGoal","muscle"); await pg.uncheck("#oTour"); await pg.click("#oDone")
        await pg.fill("#search","bodyweight squat"); await pg.click('.exrow >> nth=0'); await pg.click("#shStart")
        await pg.wait_for_function("document.getElementById('loading').hidden",timeout=30000)
        await pg.evaluate("__t.state.landmarker={detectForVideo(){throw 0}}"); await pg.wait_for_timeout(200)
        await pg.evaluate(SIM)
        await pg.evaluate("__t.onResults(__pose('side',0))"); print("cue:", await pg.inner_text("#cue"))
        show=lambda r: None if r is None else {k:r[k] for k in ("n","score","notes","peak","dur","asym","view")}
        print("side full  :", show(await pg.evaluate("__rep('side',1,180)")))
        print("side partial:", show(await pg.evaluate("__rep('side',0.33,180)")))
        print("side fast  :", show(await pg.evaluate("__rep('side',1,40)")))
        print("side tiny  :", await pg.evaluate("(async()=>{const n=__t.state.reps; await __rep('side',0.25,100); return __t.state.reps-n})()"), "(0 = not counted)")
        print("front even :", show(await pg.evaluate("__rep('front',1,180)")))
        print("front asym :", show(await pg.evaluate("__rep('frontAsym',1,180)")))
        print("front cave :", show(await pg.evaluate("__rep('frontCave',1,180)")))
        await pg.click("#stopBtn"); await pg.wait_for_timeout(300); await pg.click("#againBtn")
        # --- detect my exercise
        await pg.click("#autoBtn"); await pg.wait_for_function("document.getElementById('loading').hidden",timeout=30000)
        await pg.evaluate("__t.state.landmarker={detectForVideo(){throw 0}}"); await pg.wait_for_timeout(200)
        for i in range(4): await pg.evaluate("__rep('side',1,120)")
        print("auto ->", await pg.evaluate("__t.state.ex"), "| auto flag", await pg.evaluate("__t.state.auto"), "|", await pg.inner_text("#cue"))
        print("counted after detect:", show(await pg.evaluate("__rep('side',1,180)")))
        # --- 3D path
        print("3D:", await pg.evaluate("""(()=>{ __t.state.coach.three=true; const r=__pose('side',1); r.worldLandmarks=[r.landmarks[0].map(p=>({x:p.x,y:p.y,z:0.1}))]; __t.onResults(r); return !!__t.state.w3; })()"""))
        await pg.evaluate("__t.state.coach.three=false"); await pg.click("#stopBtn"); await pg.wait_for_timeout(300); await pg.click("#againBtn")
        # --- video file
        await pg.set_input_files("#videoFile",TMP+"/clip.mp4")
        await pg.wait_for_function("document.querySelector('.screen.active').id==='summary'",timeout=40000)
        print("video ->", (await pg.inner_text("#sumBody"))[:40])
        await pg.click("#againBtn")
        # --- QR + links
        await pg.fill("#search","chest press"); await pg.click('.exrow >> nth=0'); await pg.click("#shLink"); await pg.wait_for_timeout(2500)
        print("qr svg:", await pg.evaluate("!!document.querySelector('#qrBox svg')"), await pg.inner_text("#qrUrl"))
        await pg.screenshot(path=TMP+"/15_qr.png"); await pg.click("#qrClose")
        await pg.goto("http://localhost:8765/index.html?ex=chestpress"); await pg.wait_for_timeout(600)
        print("link ex ->", await pg.inner_text("#shName"), "|", (await pg.inner_text("#shTip"))[-60:])
        await pg.goto("http://localhost:8765/index.html?plan=squat.bb_bench.nope&s=4&r=6&t=90&n=Coach%20Sam"); await pg.wait_for_timeout(600)
        print("link plan ->", (await pg.inner_text("#sharedBox")).replace("\n"," | ")[:120])
        await pg.screenshot(path=TMP+"/16_train.png",full_page=True)
        await pg.click('[data-eq="Barbell"]'); print(await pg.inner_text("#count"))
        print("\n".join(errs[:10]) or "no page errors")
        await b.close()
asyncio.run(main())
