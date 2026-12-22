# Checks the app keeps working with no connection after one visit with a workout. Chromium and Firefox (WebKit test
# builds don't run service workers on localhost reliably). Needs `npm run serve` running.
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from browsers import launch, after_goto, NAME
URL="http://localhost:8765/index.html"
async def main():
    ok=[]
    async with async_playwright() as p:
        b, ctx = await launch(p, offline_cache=True)
        pg=await ctx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
        await pg.goto(URL); await after_goto(pg)
        await pg.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller || new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',()=>r(true)))", timeout=20000)
        await pg.uncheck("#oTour"); await pg.click("#oDone"); await pg.click('[data-tab="programs"]'); await pg.click('[data-tab="train"]')
        await pg.fill("#search","bodyweight squat"); await pg.click(".exrow >> nth=0"); await pg.click("#shStart")
        await pg.wait_for_function("document.getElementById('loading').hidden", timeout=60000); await pg.click("#stopBtn")
        await pg.wait_for_timeout(1500)
        await ctx.set_offline(True)
        await pg.goto(URL); await after_goto(pg)
        r=await pg.evaluate("document.querySelector('.screen.active').id"); print("offline page opens:", r); ok.append(r=="app")
        imgs=await pg.evaluate("Promise.all([...document.querySelectorAll('#pickBox img')].map(i=>i.decode().then(()=>i.naturalWidth).catch(()=>0)))")
        print("photo shown offline:", imgs); ok.append(bool(imgs) and all(imgs))
        font=await pg.evaluate("document.fonts.check('700 20px \"Barlow Condensed\"')"); print("fonts offline:", font); ok.append(font)
        await pg.click('[data-tab="programs"]'); await pg.click("#progList [data-prog] >> nth=0")
        await pg.wait_for_function("document.getElementById('loading').hidden || document.querySelector('.screen.active').id==='app'", timeout=60000)
        r=await pg.evaluate("document.querySelector('.screen.active').id"); print("workout starts offline:", r); ok.append(r=="active")
        print("page errors:", errs or "none"); ok.append(not errs)
        await b.close()
    print(f"{NAME}: {sum(ok)} of {len(ok)} passed"); sys.exit(0 if all(ok) else 1)
asyncio.run(main())
