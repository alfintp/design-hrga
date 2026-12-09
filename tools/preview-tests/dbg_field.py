import pathlib
from playwright.sync_api import sync_playwright
P = pathlib.Path(r"d:\Ladang Lima\Project\hrga-app\.claude\design\preview.html").as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_context(viewport={"width":1366,"height":900}, reduced_motion="reduce").new_page()
    for h in ["#w=D&f=B&s=D&m=G&fl=B&t=gelap", "#w=D&f=B&s=D&m=G&fl=A&t=gelap", "#w=G&f=B&s=D&m=C&fl=C&t=gelap"]:
        pg.goto(P + h); pg.reload(); pg.wait_for_timeout(700)
        r = pg.evaluate("""() => { const e = document.querySelector('#dPeriod'); const cs = getComputedStyle(e); const a = getComputedStyle(document.getElementById('app'));
          return {fl: document.getElementById('app').dataset.ofl, borderTop: [cs.borderTopWidth, cs.borderTopColor], borderBottom: [cs.borderBottomWidth, cs.borderBottomColor],
                  bg: cs.backgroundColor, parentBg: getComputedStyle(e.parentElement).backgroundColor, ctlbd: a.getPropertyValue('--ctl-bd'), muted: a.getPropertyValue('--muted'), surface: a.getPropertyValue('--surface'), paper: a.getPropertyValue('--paper')}; }""")
        print(h, r)
    b.close()
