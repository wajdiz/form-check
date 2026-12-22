# Opens the test browser named by the BROWSER environment variable: chromium (default), webkit (Safari's engine) or firefox.
# Each gets a fake camera: Chrome and Firefox through their own test switches, WebKit through a canvas stream.
import os, re
NAME = os.environ.get("BROWSER", "chromium")
FAKE_CAMERA = """
(()=>{
  if(!navigator.mediaDevices) return;
  /* Patch the prototype: WebKit can recreate navigator.mediaDevices, which would drop a patch on the object itself. */
  MediaDevices.prototype.getUserMedia = async function(c){
    if(window.__denyCamera){ const e=new Error("Permission denied"); e.name="NotAllowedError"; throw e; }
    const cv=document.createElement("canvas"); cv.width=640; cv.height=480;
    const x=cv.getContext("2d"); let t=0;
    setInterval(()=>{ x.fillStyle="#345"; x.fillRect(0,0,640,480); x.fillStyle="#9ab"; x.fillRect((t++*5)%640,200,60,60); }, 40);
    const st=cv.captureStream(25); st.__fake=true; return st;
  };
  /* Headless WebKit cannot play camera streams at all, so for the fake camera only, act as if the video is playing.
     This tests the app's own logic in Safari's engine; real camera playback needs a real iPhone. */
  if(window.__webkitStub){
    const P=HTMLVideoElement.prototype, play=P.play;
    const fake=v=>v.srcObject && v.srcObject.__fake;
    P.play=function(){ if(!fake(this)) return play.call(this); setTimeout(()=>this.dispatchEvent(new Event("loadedmetadata")),30); return Promise.resolve(); };
    for(const [k,val] of [["videoWidth",640],["videoHeight",480],["readyState",4]]){
      const d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,k)||Object.getOwnPropertyDescriptor(P,k);
      Object.defineProperty(P,k,{configurable:true,get(){ return fake(this) ? val : d.get.call(this); }});
    }
  }
})();
"""
async def launch(p, offline_cache=False, enforce_csp=False):
    sw = "allow" if offline_cache else "block"   # most tests check network behaviour, so the offline cache is off
    # The page's security policy blocks the helpers Playwright injects, so tests relax it, except e2e_csp.py, which checks the policy itself.
    if NAME == "chromium":
        b = await p.chromium.launch(channel="chrome", args=["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream","--no-sandbox"])
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, permissions=["camera"], service_workers=sw, bypass_csp=not enforce_csp)
    elif NAME == "firefox":
        b = await p.firefox.launch(firefox_user_prefs={"media.navigator.streams.fake":True, "media.navigator.permission.disabled":True})
        ctx = await b.new_context(viewport={"width":390,"height":844}, service_workers=sw, bypass_csp=not enforce_csp)
    else:
        b = await p.webkit.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, service_workers=sw, bypass_csp=not enforce_csp)
    if NAME == "webkit" and not enforce_csp:
        # WebKit ignores bypass_csp for a policy set in the page, so serve the page without it for these tests.
        async def strip(route):
            r = await route.fetch(); body = await r.text()
            await route.fulfill(response=r, body=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>', '', body))
        await ctx.route(re.compile(r"^http://localhost:\d+/(index\.html)?(\?.*)?$"), strip)
    return b, ctx
async def after_goto(pg):
    # WebKit drops a camera stand-in installed before page load, so install it once the page is up.
    if NAME == "webkit": await pg.evaluate("window.__webkitStub=true;"+FAKE_CAMERA)

