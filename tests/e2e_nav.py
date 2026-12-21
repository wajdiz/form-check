# Browser check of navigation, Help and guided tours. Needs `npm run serve` running.
import asyncio, os, tempfile
from playwright.async_api import async_playwright
TMP=tempfile.mkdtemp(); URL="http://localhost:8765/index.html"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel="chrome",args=["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream","--no-sandbox"])
        ctx=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,permissions=["camera"])
        pg=await ctx.new_page(); errs=[]
        pg.on("pageerror",lambda e:errs.append("PAGEERR "+str(e)))
        tab=lambda: pg.evaluate("document.querySelector('.tab.on').id")
        scr=lambda: pg.evaluate("document.querySelector('.screen.active').id")
        await pg.goto(URL); await pg.fill("#oName","Wajdi"); await pg.click("#oDone")
        await pg.wait_for_selector("#tour:not([hidden])",timeout=5000)
        n=0
        while await pg.is_visible("#tour"):
            n+=1; await pg.wait_for_timeout(300)
            if n in (1,2,5): await pg.screenshot(path=f"{TMP}/welcome{n}.png")
            print(" welcome", n, await pg.inner_text("#tTitle")); await pg.click("#tNext")
        # sections and back
        await pg.click('[data-tab="programs"]'); await pg.wait_for_timeout(700)
        print("programs tour auto:", await pg.is_visible("#tour"), "|", await pg.inner_text("#tTitle") if await pg.is_visible("#tour") else "")
        await pg.screenshot(path=f"{TMP}/programs_tour.png")
        await pg.go_back(); await pg.wait_for_timeout(300)
        print("back closes tour:", not await pg.is_visible("#tour"), "| still on", await tab())
        await pg.click('[data-tab="progress"]'); await pg.wait_for_timeout(700)
        if await pg.is_visible("#tour"): await pg.click("#tSkip")
        print("back button label:", await pg.inner_text("#navBack"))
        await pg.go_back(); await pg.wait_for_timeout(300); print("gesture back ->", await tab())
        await pg.click("#navBack"); await pg.wait_for_timeout(300); print("button back ->", await tab())
        # help
        await pg.click("#helpBtn"); await pg.wait_for_timeout(300); print("help ->", await tab(), "| back says", await pg.inner_text("#navBack"))
        await pg.screenshot(path=f"{TMP}/help.png", full_page=True)
        await pg.click('#tab-help [data-tour="coach"]'); await pg.wait_for_timeout(700)
        print("coach tour from help ->", await tab(), await pg.inner_text("#tTitle")); await pg.screenshot(path=f"{TMP}/coach_tour.png"); await pg.click("#tSkip")
        await pg.go_back(); await pg.wait_for_timeout(300); print("back from coach ->", await tab())
        # sheet and back
        await pg.click('[data-tab="train"]'); await pg.wait_for_timeout(300)
        await pg.click(".exrow >> nth=0"); await pg.wait_for_timeout(200)
        await pg.go_back(); await pg.wait_for_timeout(300); print("back closes sheet:", not await pg.is_visible("#sheetBack"), "|", await tab())
        # train ? button
        await pg.click('#tab-train .helpq'); await pg.wait_for_timeout(500); print("train tour steps:", await pg.inner_text("#tStep")); await pg.click("#tSkip")
        # workout tour and back = pause
        await pg.click('#pickBox [data-prog]'); await pg.wait_for_function("document.getElementById('loading').hidden",timeout=30000)
        await pg.wait_for_selector("#tour:not([hidden])",timeout=5000)
        print("workout tour:", await pg.inner_text("#tTitle")); await pg.click("#tNext"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f"{TMP}/workout_tour.png")
        await pg.click("#tSkip")
        await pg.go_back(); await pg.wait_for_timeout(400)
        print("back in workout:", await scr(), "| paused", await pg.is_visible("#pauseBox"))
        await pg.click("#pauseFinish"); await pg.wait_for_timeout(500); print("->", await scr())
        await pg.go_back(); await pg.wait_for_timeout(300); print("back from report ->", await scr(), await tab())
        print("\n".join(errs) or "no page errors"); print("shots in", TMP)
        await b.close()
asyncio.run(main())
