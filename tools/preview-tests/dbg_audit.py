import pathlib, re
from playwright.sync_api import sync_playwright
P = pathlib.Path(r"d:\Ladang Lima\Project\hrga-app\.claude\design\preview.html").as_uri()
src = open("audit_contrast.py", encoding="utf-8").read()
AUDIT = re.search(r'AUDIT = r"""(.*?)"""', src, re.S).group(1)
print("kondisi border di AUDIT:", re.findall(r".{0,40}borderTopColor.{0,120}", AUDIT)[:2])
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_context(viewport={"width":1366,"height":900}, reduced_motion="reduce").new_page()
    pg.goto(P + "#w=D&f=B&s=D&m=G&fl=B&t=gelap"); pg.reload(); pg.wait_for_timeout(700)
    print("hash langsung:", [(r['label'], r['ratio'], r['cls']) for r in pg.evaluate(AUDIT)][:5])
    # lewat klik, seperti audit komponen
    pg.goto(P + "#w=A&f=B&s=D&m=A&t=gelap"); pg.reload(); pg.wait_for_timeout(700)
    L="ABCDEFGH"
    def pick(d,k): pg.click(f'.opts[data-dim="{d}"] button:nth-child({L.index(k)+1})')
    pick("w","D"); pick("m","G"); pick("fl","B")
    print("lewat klik:", [(r['label'], r['ratio'], r['cls']) for r in pg.evaluate(AUDIT)][:5])
    info = pg.evaluate("""() => { const e = document.querySelector('#dPeriod'); const cs = getComputedStyle(e);
       return [document.getElementById('app').dataset.t, document.getElementById('app').dataset.ofl, cs.borderBottomColor, cs.borderBottomWidth, cs.borderTopWidth, cs.borderTopColor] }""")
    print(info)
    b.close()
