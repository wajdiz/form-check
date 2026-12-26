# Browser check of the 3D demos: exercise sheet, 3D library, body and mistake buttons, fallback without 3D. Needs the test server on 8765.
import asyncio, tempfile, sys, os
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from browsers import launch, after_goto, NAME
TMP = tempfile.mkdtemp(); URL = "http://localhost:8765/index.html"
fails = []
def check(ok, what):
    print(("PASS " if ok else "FAIL ") + what)
    if not ok: fails.append(what)

async def start(ctx):
    pg = await ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.add_init_script("localStorage.setItem('formcheck-autotours','false')")
    await pg.goto(URL); await after_goto(pg); await pg.fill("#oName", "Test"); await pg.click("#oDone")
    await pg.wait_for_timeout(300)
    if await pg.is_visible("#tour"): await pg.click("#tSkip")
    return pg, errs

async def main():
    async with async_playwright() as p:
        b, ctx = await launch(p)
        pg, errs = await start(ctx)
        webgl = await pg.evaluate("(()=>{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))})()")
        print(NAME, "webgl:", webgl)
        # Exercise sheet with a 3D demo
        await pg.fill("#search", "barbell bench"); await pg.wait_for_timeout(200)
        await pg.click('[data-ex="bb_bench"]')
        await pg.wait_for_function("(()=>{const m=document.querySelector('#shFig .d3msg, #shFig .note'); return m && (m.hidden || document.querySelector('#shFig .note'))})()", timeout=30000)
        if webgl:
            check(await pg.is_hidden("#shFig .d3msg"), "sheet: 3D demo loads")
            mistakes = await pg.locator("#shFig .d3forms .chip.bad").count()
            check(mistakes >= 1, f"sheet: {mistakes} common mistakes listed")
            await pg.click("#shFig .d3forms .chip.bad >> nth=0"); await pg.wait_for_timeout(800)
            check(await pg.get_attribute("#shFig .d3forms .chip.bad >> nth=0", "aria-pressed") == "true", "sheet: mistake button switches")
            await pg.click('#shFig [data-speed="0.5"]'); await pg.click('#shFig [data-sex="female"]')
            await pg.wait_for_function("document.querySelector('#shFig .d3msg').hidden", timeout=30000)
            check(await pg.evaluate("localStorage.getItem('formcheck-3dbody')") == '"female"', "sheet: body choice saved")
            px = await pg.evaluate("""(()=>{const c=document.querySelector('#shFig canvas');const g=c.getContext('webgl2',{preserveDrawingBuffer:true})||c.getContext('webgl');return c.width*c.height})()""")
            check(px > 0, "sheet: canvas has a size")
            await pg.screenshot(path=f"{TMP}/sheet3d.png")
        else:
            check(await pg.locator("#shFig .pair").count() == 1, "sheet: drawings shown when 3D can't run")
        await pg.go_back(); await pg.wait_for_timeout(300)
        check(await pg.is_hidden("#sheetBack"), "back gesture closes the sheet")
        # Exercise without a 3D match keeps the drawings
        await pg.fill("#search", "wall handstand"); await pg.wait_for_timeout(200)
        await pg.click('[data-ex="bw_wallhspu"]'); await pg.wait_for_timeout(300)
        check(await pg.locator("#shFig .pair").count() == 1 and await pg.locator("#shFig canvas").count() == 0, "sheet: no 3D match keeps the drawings")
        await pg.click("#shClose"); await pg.fill("#search", "")
        # Library
        await pg.click("#libOpen")
        await pg.wait_for_function("/^\\d+ exercises/.test(document.getElementById('libCount').textContent)", timeout=15000)
        check(await pg.inner_text("#libCount") == "680 exercises", "library: all 680 listed")
        await pg.fill("#libSearch", "pallof"); await pg.wait_for_timeout(200)
        check(await pg.locator("#libList .exrow").count() >= 1, "library: search finds pallof press")
        await pg.fill("#libSearch", ""); await pg.click('#libKind [data-lcam]'); await pg.wait_for_timeout(200)
        cam = await pg.locator("#libList .exrow").count()
        check(100 < cam < 200, f"library: {cam} with camera check")
        await pg.click('#libKind [data-lcam]'); await pg.click('#libKind [data-lkind="Cardio"]'); await pg.click('#libRegion [data-lreg="Legs"]'); await pg.wait_for_timeout(200)
        n = await pg.locator("#libList .exrow").count(); check(0 < n < 680, f"library: filters narrow to {n}")
        await pg.click('#libKind [data-lkind="Cardio"]'); await pg.click('#libRegion [data-lreg=""]')
        await pg.fill("#libSearch", "jumping jack"); await pg.wait_for_timeout(200)
        await pg.click('[data-clip="jumping-jack"]')
        await pg.wait_for_function("(()=>{const m=document.querySelector('#libDemo .d3msg'); return m && (m.hidden || /3D|offline|load/.test(m.textContent) && !/Loading/.test(m.textContent))})()", timeout=30000)
        if webgl: check(await pg.is_hidden("#libDemo .d3msg"), "library: demo loads")
        check(await pg.locator('#libActions [data-libex]').count() == 1, "library: camera check button for a matched move")
        await pg.click('#libActions [data-libex]'); await pg.wait_for_timeout(300)
        check(await pg.is_visible("#sheetBack") and await pg.inner_text("#shName") == "Jumping jack", "library: opens the Form check exercise")
        await pg.click("#shClose")
        await pg.fill("#libSearch", "breaststroke"); await pg.wait_for_timeout(200)
        await pg.click('[data-clip="breaststroke-swim"]'); await pg.wait_for_timeout(300)
        check("Watch only" in await pg.inner_text("#libActions"), "library: watch-only note for other moves")
        await pg.go_back(); await pg.wait_for_timeout(300)
        check(await pg.is_hidden("#libBack"), "back gesture closes the library sheet")
        await pg.go_back(); await pg.wait_for_timeout(300)
        check(await pg.evaluate("document.querySelector('.tab.on').id") == "tab-train", "back from library to Train")
        check(not errs, "no page errors " + "; ".join(errs))
        await b.close()
        # Missing data: a clip that fails to load shows a message and the drawings
        b, ctx = await launch(p)
        await ctx.route("**/3d/clips/**", lambda r: r.abort())
        pg, errs = await start(ctx)
        await pg.fill("#search", "barbell bench"); await pg.wait_for_timeout(200); await pg.click('[data-ex="bb_bench"]')
        await pg.wait_for_selector("#shFig .note", timeout=20000)
        check(await pg.locator("#shFig .pair").count() == 1, "failed 3D load falls back to the drawings")
        check(not errs, "no page errors after a failed load")
        await b.close()
    print("shots in", TMP)
    sys.exit(1 if fails else 0)
asyncio.run(main())
