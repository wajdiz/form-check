# Runs the app with its Content Security Policy fully on and checks nothing the app needs is blocked.
# Needs `npm run serve` running.
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from browsers import launch, after_goto, NAME
async def main():
    async with async_playwright() as p:
        b,ctx=await launch(p, enforce_csp=True); pg=await ctx.new_page(); bad=[]
        pg.on("console", lambda m: bad.append(m.text[:160]) if ("Content Security Policy" in m.text or "CSP" in m.text or "Refused" in m.text) else None)
        await pg.goto("http://localhost:8765/index.html"); await after_goto(pg)
        await pg.uncheck("#oTour"); await pg.click("#oDone")
        await pg.fill("#search","bodyweight squat"); await pg.click(".exrow >> nth=0"); await pg.click("#shStart")
        for _ in range(120):
            if await pg.evaluate("document.getElementById('loading').hidden || document.querySelector('.screen.active').id==='app'"): break
            await pg.wait_for_timeout(500)
        w=await pg.evaluate("document.querySelector('.screen.active').id"); print("workout starts:", w); ok=[w=="active"]
        await pg.click("#stopBtn")
        f=await pg.evaluate("""import(new URL('vendor/face-api/face-api.esm.js',location.href).href).then(async l=>{ for(const be of ['webgl','cpu']){ try{ if(await l.tf.setBackend(be)){ await l.tf.ready(); break; } }catch(e){} } await l.nets.tinyFaceDetector.loadFromUri(new URL('vendor/face-api/model',location.href).href); const cv=document.createElement('canvas'); cv.width=cv.height=160; await l.detectSingleFace(cv, new l.TinyFaceDetectorOptions({inputSize:160})); return 'loaded'; }).catch(e=>'ERR '+e.message)"""); print("face check library:", f); ok.append(f=="loaded")
        await pg.click("#againBtn"); await pg.click(".exrow >> nth=0"); await pg.click("#shLink"); await pg.wait_for_timeout(800)
        q=await pg.evaluate("!!document.querySelector('#qrBox svg')"); print("QR code:", q); ok.append(q)
        for sel in ("#qrClose","#shClose"):
            if await pg.is_visible(sel): await pg.click(sel)
        await pg.click("#libOpen")
        for _ in range(60):
            if "exercises" in await pg.inner_text("#libCount"): break
            await pg.wait_for_timeout(250)
        await pg.fill("#libSearch","push up"); await pg.click('[data-clip="push-up"]')
        for _ in range(120):
            if await pg.evaluate("(()=>{const m=document.querySelector('#libDemo .d3msg'); return !!m && (m.hidden || !/Loading/.test(m.textContent))})()"): break
            await pg.wait_for_timeout(250)
        gl=await pg.evaluate("(()=>{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))})()")
        d=await pg.evaluate("document.querySelector('#libDemo .d3msg').hidden"); print("3D demo:", d, "(no WebGL here)" if not gl else ""); ok.append(d or not gl)
        print("policy complaints:", bad or "none"); ok.append(not bad)
        await b.close()
    print(f"{NAME}: {sum(ok)} of {len(ok)} passed"); sys.exit(0 if all(ok) else 1)
asyncio.run(main())
