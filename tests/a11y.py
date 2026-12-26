# Accessibility scan of every screen with axe-core (WCAG 2.1 A and AA). Needs `npm install` and `npm run serve`.
import asyncio, os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from browsers import launch, after_goto, NAME
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AXE=open(os.path.join(ROOT,"node_modules/axe-core/axe.min.js")).read()
URL="http://localhost:8765/index.html"
found={}
async def scan(pg, name):
    await pg.evaluate(AXE) if not await pg.evaluate("!!window.axe") else None
    r=await pg.evaluate("""axe.run(document, {runOnly:{type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}, resultTypes:['violations']})
      .then(r=>r.violations.map(v=>({id:v.id, impact:v.impact, help:v.help, n:v.nodes.length, where:v.nodes.slice(0,3).map(n=>n.target.join(' ')+' :: '+(n.failureSummary||'').split('\\n').slice(1,2).join(''))})))""")
    for v in r: found.setdefault(v["id"],{"impact":v["impact"],"help":v["help"],"screens":[],"where":v["where"]})["screens"].append(name)
    print(f"{name:12s} {len(r)} issue types" + ("" if not r else ": "+", ".join(f'{v["id"]}({v["n"]})' for v in r)))
async def main():
    async with async_playwright() as p:
        b, ctx = await launch(p); pg=await ctx.new_page()
        await pg.goto(URL); await after_goto(pg); await scan(pg,"setup")
        await pg.fill("#oName","Sam"); await pg.click("#oDone"); await pg.wait_for_selector("#tour:not([hidden])"); await scan(pg,"tour")
        await pg.click("#tSkip"); await scan(pg,"train")
        await pg.click(".exrow >> nth=0"); await pg.wait_for_function("(()=>{const m=document.querySelector('#shFig .d3msg');return !m||m.hidden})()",timeout=30000); await scan(pg,"exercise with 3D demo"); await pg.click("#shClose")
        await pg.click("#libOpen"); await pg.wait_for_function("/exercises/.test(document.getElementById('libCount').textContent)",timeout=15000); await scan(pg,"3D library")
        await pg.click(".exrow[data-clip] >> nth=0"); await pg.wait_for_function("document.querySelector('#libDemo .d3msg').hidden",timeout=30000); await scan(pg,"3D library demo"); await pg.click("#libClose"); await pg.click("#navBack")
        for t in ["programs","progress","coach"]:
            await pg.click(f'[data-tab="{t}"]'); await pg.wait_for_timeout(500)
            if await pg.is_visible("#tour"): await pg.click("#tSkip")
            await scan(pg,t)
        await pg.click("#helpBtn"); await pg.evaluate("document.querySelectorAll('#tab-help details').forEach(d=>d.open=true)"); await scan(pg,"help")
        await pg.click('[data-tab="coach"]'); await pg.click("#goLogin"); await scan(pg,"sign-in"); await pg.click("#loginBack")
        await pg.evaluate("localStorage.setItem('formcheck-autotours','false')")   # the tour screen was scanned above
        await pg.click('[data-tab="train"]'); await pg.click("#pickBox [data-prog]")
        await pg.wait_for_function("document.getElementById('loading').hidden", timeout=60000)
        if await pg.is_visible("#tour"): await pg.click("#tSkip")
        await scan(pg,"workout")
        await pg.click("#finishSet"); await pg.click("#pauseBtn"); await scan(pg,"paused")
        await pg.click("#pauseFinish"); await pg.wait_for_timeout(400); await scan(pg,"report")
        await b.close()
    print()
    for k,v in sorted(found.items(), key=lambda kv:["critical","serious","moderate","minor",None].index(kv[1]["impact"])):
        print(f"[{v['impact']}] {k}: {v['help']}  on {', '.join(v['screens'])}")
        for w in v["where"]: print("     ", w[:160])
    print(f"{NAME}: {len(found)} accessibility issue types"); sys.exit(1 if found else 0)
asyncio.run(main())
