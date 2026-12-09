import pathlib
from playwright.sync_api import sync_playwright
P = pathlib.Path(r"d:\Ladang Lima\Project\hrga-app\.claude\design\preview.html").as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_context(viewport={"width":1366,"height":900}).new_page()
    pg.goto(P + "#w=F&f=B&s=D&m=A&t=terang"); pg.reload(); pg.wait_for_timeout(1200)
    r = pg.evaluate("""() => { const row = document.querySelector('.hrow'); return [...row.querySelectorAll('.hb')].map(h => {
        const bar = h.querySelector('.bar').getBoundingClientRect(), val = h.querySelector('.val').getBoundingClientRect(), hb = h.getBoundingClientRect(), bw = h.querySelector('.bw').getBoundingClientRect();
        return {hb:[Math.round(hb.top),Math.round(hb.height)], bw:[Math.round(bw.top),Math.round(bw.height)], bar:[Math.round(bar.top),Math.round(bar.height)], val:[Math.round(val.top),Math.round(val.height)],
                barMid:Math.round(bar.top+bar.height/2), valMid:Math.round(val.top+val.height/2), valText:h.querySelector('.val').textContent}; }); }""")
    for x in r: print(x)
    b.close()
