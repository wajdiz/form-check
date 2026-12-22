# Breaks things on purpose and checks the app copes: camera problems, failed downloads, damaged data, odd links,
# double taps, backing out while loading, rotation, storage that refuses writes. Needs `npm run serve` running.
import asyncio, os, sys, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from browsers import launch, after_goto, NAME
URL="http://localhost:8765/index.html"
results=[]
def check(name, ok, detail=""):
    results.append(ok); print(("PASS " if ok else "FAIL ")+name+(f"  ({detail})" if detail else ""))
CAM=lambda how: """(()=>{ const real=MediaDevices.prototype.getUserMedia;
  MediaDevices.prototype.getUserMedia=async function(c){ const e=new Error("test"); e.name="%s"; throw e; }; })()""" % how
async def fresh(ctx, setup=True, query=""):
    pg=await ctx.new_page(); errs=[]
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    await pg.goto(URL+query); await after_goto(pg)
    if setup and await pg.is_visible("#oDone"):
        await pg.uncheck("#oTour"); await pg.click("#oDone")
    return pg, errs
async def start(pg, search="bodyweight squat"):
    await pg.click('[data-tab="train"]'); await pg.fill("#search", search); await pg.click(".exrow >> nth=0"); await pg.click("#shStart")
async def toast(pg):
    return (await pg.inner_text("#toast")) if await pg.is_visible("#toast") else ""
async def screen(pg): return await pg.evaluate("document.querySelector('.screen.active').id")
async def main():
    async with async_playwright() as p:
        b, ctx = await launch(p)

        # 1-3. camera refused, busy, missing
        for how, words in [("NotAllowedError","blocked"),("NotReadableError","busy"),("NotFoundError","No camera")]:
            pg, errs = await fresh(ctx); await pg.evaluate(CAM(how)); await start(pg)
            await pg.wait_for_function("document.querySelector('.screen.active').id==='app'", timeout=40000)
            t = await toast(pg); check(f"camera {how}: clear message", words in t, t[:70]); await pg.close()

        # 4. camera gives no picture: the app must stop waiting
        pg, errs = await fresh(ctx)
        await pg.evaluate("""(()=>{ const P=HTMLVideoElement.prototype; P.play=function(){ return new Promise(()=>{}); };
          Object.defineProperty(P,'videoWidth',{configurable:true,get(){return 0}}); Object.defineProperty(P,'readyState',{configurable:true,get(){return 0}}); })()""")
        t0=time.time(); await start(pg)
        await pg.wait_for_function("document.querySelector('.screen.active').id==='app'", timeout=60000)
        t=await toast(pg); check("camera with no picture: gives up with a message", "no picture" in t, f"{time.time()-t0:.0f}s: {t[:60]}"); await pg.close()

        # 5. pose model download fails, then works on the next try
        pg, errs = await fresh(ctx)
        await pg.route("**/vendor/models/**", lambda r: r.abort())
        await start(pg)
        await pg.wait_for_function("document.querySelector('.screen.active').id==='app'", timeout=90000)
        t=await toast(pg); check("model download fails: clear message", "pose model could not load" in t, t[:80])
        await pg.unroute("**/vendor/models/**"); await start(pg)
        await pg.wait_for_function("document.getElementById('loading').hidden", timeout=60000)
        check("model download works on the next try", await screen(pg)=="active"); await pg.click("#stopBtn"); await pg.close()

        # 6. no outside internet: everything must come from the site itself
        pg, errs = await fresh(ctx, setup=False); outside=[]
        await pg.route("**/*", lambda r: (outside.append(r.request.url), r.abort()) if not r.request.url.startswith("http://localhost") else r.fallback())
        await pg.reload(); await after_goto(pg)
        if await pg.is_visible("#oDone"): await pg.uncheck("#oTour"); await pg.click("#oDone")
        await start(pg); await pg.wait_for_function("document.getElementById('loading').hidden", timeout=60000)
        check("works with no outside servers", await screen(pg)=="active" and not outside, ", ".join(outside[:3]))
        await pg.click("#stopBtn"); await pg.close()

        # 7. damaged saved data
        pg, errs = await fresh(ctx, setup=False)
        await pg.evaluate("""(()=>{ const s=(k,v)=>localStorage.setItem(k,v);
          s('formcheck-people','5'); s('formcheck-person','"nobody"'); s('formcheck-coach-local','[1,2]'); s('formcheck-history-v2-local','{oops');
          s('formcheck-history-v2','[{"date":"not a date","exercise":"<img src=x onerror=alert(1)>","sets":"x","reps":"<b>5</b>","weight":"<i>9</i>","form":"zz"},null,7]');
          s('formcheck-w-local','"x"'); s('formcheck-myprog-local','{"a":1}'); s('formcheck-tours','"x"'); s('formcheck-cal-local','null'); s('formcheck-auth','{"token":5}'); })()""")
        await pg.reload(); await after_goto(pg)
        if await pg.is_visible("#oDone"): await pg.uncheck("#oTour"); await pg.click("#oDone")
        for t in ["train","programs","progress","coach","help"]:
            await pg.evaluate(f"document.querySelector('[data-tab=\"{t}\"]')?.click() ?? document.getElementById('helpBtn').click()"); await pg.wait_for_timeout(150)
        injected = await pg.evaluate("document.querySelectorAll('#histBody img:not(.banner), #histBody b').length")
        check("damaged saved data: app still opens every section", not errs, "; ".join(errs[:2]))
        check("damaged saved data: nothing from storage is run as HTML", injected==0, f"{injected} injected elements")
        await pg.evaluate("localStorage.clear()"); await pg.close()

        # 8. odd links
        pg, errs = await fresh(ctx, query="?plan=squat.__proto__.constructor.<script>&s=-5&r=99999&t=abc&n=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E")
        bad = await pg.evaluate("document.querySelectorAll('#sharedBox img').length")
        text = await pg.inner_text("#sharedBox")
        check("odd workout link: name shown as text, numbers clamped", bad==0 and "1 x 50" in text and not errs, text.replace("\n"," | ")[:90])
        await pg.close()
        pg, errs = await fresh(ctx, query="?ex=__proto__")
        check("link to a missing exercise is ignored", not errs and await screen(pg)=="app" and not await pg.is_visible("#sheetBack")); await pg.close()

        # 9. double tap on Start
        pg, errs = await fresh(ctx)
        await pg.fill("#search","bodyweight squat"); await pg.click(".exrow >> nth=0")
        await pg.evaluate("(()=>{ const b=document.getElementById('shStart'); b.click(); document.querySelector('#pickBox [data-prog]').click(); })()")
        await pg.wait_for_function("document.getElementById('loading').hidden", timeout=60000)
        n = await pg.evaluate("document.getElementById('video').srcObject ? document.getElementById('video').srcObject.getVideoTracks().length : 0")
        check("double tap starts one workout", n==1 and not errs, f"{n} camera tracks"); await pg.click("#stopBtn"); await pg.close()

        # 10. back while loading
        pg, errs = await fresh(ctx)
        async def slow(r):
            await asyncio.sleep(4)
            try: await r.continue_()
            except Exception: pass
        await pg.route("**/vendor/**", slow)
        await start(pg); await pg.wait_for_timeout(800)
        still_loading = not await pg.evaluate("document.getElementById('loading').hidden")
        await pg.go_back(); await pg.wait_for_timeout(5500)
        live = await pg.evaluate("!!document.getElementById('video').srcObject")
        check("back while loading cancels cleanly", still_loading and await screen(pg)=="app" and not live and not errs, f"was loading {still_loading}, screen {await screen(pg)}, camera on {live}")
        await pg.close()

        # 11. camera lost mid-workout, then resume
        pg, errs = await fresh(ctx); await start(pg)
        await pg.wait_for_function("document.getElementById('loading').hidden", timeout=60000)
        await pg.evaluate("document.getElementById('video').srcObject.getVideoTracks().forEach(t=>{ t.stop(); t.dispatchEvent(new Event('ended')); })")
        try: await pg.wait_for_selector("#pauseBox:not([hidden])", timeout=3000)
        except Exception: pass
        info = await pg.inner_text("#pauseInfo") if await pg.is_visible("#pauseBox") else ""
        check("camera lost: workout pauses with a message", "camera stopped" in info, info[:60])
        await pg.click("#resumeBtn"); await pg.wait_for_timeout(1500)
        check("resume reconnects the camera", not await pg.is_visible("#pauseBox") and await pg.evaluate("document.getElementById('video').srcObject.getVideoTracks()[0].readyState")=="live")
        # 12. rotation
        await pg.set_viewport_size({"width":844,"height":390}); await pg.wait_for_timeout(700); await pg.set_viewport_size({"width":390,"height":844}); await pg.wait_for_timeout(500)
        check("rotation during a workout", not errs and await screen(pg)=="active", "; ".join(errs[:2]))
        await pg.click("#stopBtn"); await pg.close()

        # 13. storage that refuses writes (some private modes)
        pg, errs = await fresh(ctx, setup=False)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await after_goto(pg)
        await pg.evaluate("()=>{ Storage.prototype.setItem=function(){ const e=new Error('quota'); e.name='QuotaExceededError'; throw e; }; }")
        await pg.uncheck("#oTour"); await pg.click("#oDone"); await pg.click('[data-tab="programs"]'); await pg.click('[data-tab="train"]')
        warned = "isn't saving data" in await toast(pg)
        check("storage refusing writes: app keeps working and says so", not errs and await screen(pg)=="app" and warned, "; ".join(errs[:2]))
        await pg.evaluate("localStorage.clear()"); await pg.close()

        # 14. a large history
        pg, errs = await fresh(ctx)
        await pg.evaluate("""(()=>{ const h=[]; for(let i=0;i<400;i++) h.push({date:new Date(Date.now()-i*36e5).toISOString(), key:'squat', exercise:['Squat','Push-up','Row','Curl'][i%4], reps:30, sets:[10,10,10], best:10, target:10, planned:3, form:70+i%30, weight:40, issue:null, rir:[2,2,1]});
          localStorage.setItem('formcheck-history-v2-local', JSON.stringify(h)); })()""")
        t0=time.time(); await pg.click('[data-tab="progress"]'); await pg.wait_for_timeout(50)
        check("400 saved sessions: Progress opens quickly", not errs and time.time()-t0<2, f"{(time.time()-t0)*1000:.0f} ms")
        await pg.close()

        await b.close()
    print(f"{NAME}: {sum(results)} of {len(results)} passed")
    sys.exit(0 if all(results) else 1)
asyncio.run(main())
