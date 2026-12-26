# Runs every browser test in each browser and prints one summary. Starts its own web server.
# Usage: python3 tests/run_all.py [chromium firefox webkit]
import subprocess, sys, os, time, http.server, threading, functools
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUITES = {  # which tests run in which browsers
    "e2e.py": ["chromium", "firefox", "webkit"],
    "e2e_nav.py": ["chromium", "firefox", "webkit"],
    "e2e_ai.py": ["chromium", "firefox", "webkit"],
    "e2e_fail.py": ["chromium", "firefox", "webkit"],
    "e2e_offline.py": ["chromium", "firefox"],
    "e2e_csp.py": ["chromium", "firefox", "webkit"],
    "e2e_3d.py": ["chromium", "firefox", "webkit"],
    "a11y.py": ["chromium"],
}
browsers = sys.argv[1:] or ["chromium", "firefox", "webkit"]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8765), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
rows, failed = [], 0
for test, where in SUITES.items():
    for b in browsers:
        if b not in where: continue
        t0 = time.time()
        r = subprocess.run([sys.executable, "-u", os.path.join(ROOT, "tests", test)], env={**os.environ, "BROWSER": b},
                           capture_output=True, text=True, timeout=1200)
        ok = r.returncode == 0
        failed += not ok
        last = [l for l in r.stdout.strip().splitlines() if l.strip()][-1:] or [""]
        rows.append(f"{'PASS' if ok else 'FAIL'}  {b:9s} {test:15s} {time.time()-t0:5.0f}s  {last[0][:80]}")
        print(rows[-1], flush=True)
        if not ok: print((r.stdout[-1500:] + r.stderr[-1500:]).replace("\n", "\n      "))
srv.shutdown()
print(f"\n{len(rows)-failed} of {len(rows)} test runs passed")
sys.exit(1 if failed else 0)
