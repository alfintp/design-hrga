import pathlib
from playwright.sync_api import sync_playwright
P = pathlib.Path(r"d:\Ladang Lima\Project\hrga-app\.claude\design\preview.html").as_uri()
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_context(viewport={"width": 1366, "height": 900}).new_page()
    errs, reqs = [], []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("request", lambda r: reqs.append(r.url.split("/")[2] if "//" in r.url else r.url[:20]))
    pg.route("**/*", lambda route: route.abort() if route.request.url.startswith("http") else route.continue_())
    pg.goto(P + "#w=F&f=B&s=D&m=A"); pg.wait_for_timeout(800)
    pg.click('#sbMain [data-nav="pending"]'); pg.click('[data-pg="2"]'); pg.click("#railBtn")
    ok = "Halaman 2" in pg.inner_text("#info")
    fam = pg.evaluate("getComputedStyle(document.querySelector('.app')).fontFamily")
    print("tanpa internet: halaman jalan =", ok, "| error JS =", errs, "| permintaan eksternal yang dicoba =", sorted(set(r for r in reqs if r not in ('',))) )
    print("font yang dipakai:", fam)
    pg.screenshot(path=r"C:\Users\ASUS\AppData\Local\Temp\claude\e6c4f9d17ea626ac\d2983464-4529-4184-b424-8b25a2f21c3c\scratchpad\shots\offline.png")
    b.close()
