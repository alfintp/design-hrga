import pathlib, re, sys, time
from playwright.sync_api import sync_playwright
PREVIEW = pathlib.Path(r"d:\Ladang Lima\Project\hrga-app\.claude\design\preview.html").as_uri()
src = open("audit_contrast.py", encoding="utf-8").read()
AUDIT = re.search(r'AUDIT = r"""(.*?)"""', src, re.S).group(1)
L = "ABCDEFGH"
COMP = {"sb": 6, "mk": 4, "gr": 4, "hd": 4, "tb": 5, "tab": 3, "bt": 4, "bd": 4, "fl": 3, "dn": 4}
fails = {}; checked = 0; t0 = time.time()
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_context(viewport={"width": 1366, "height": 900}, reduced_motion="reduce").new_page()
    pg.goto(PREVIEW + "#w=A&f=B&s=D&m=A&t=terang"); pg.wait_for_timeout(1200)
    def pick(dim, k): pg.click(f'.opts[data-dim="{dim}"] button:nth-child({L.index(k)+1})')
    def views():
        pg.click('[data-vm="halaman"]')
        pg.click('#sbMain [data-nav="dash"]')
        if pg.locator("#dst-data").count(): pg.click("#dst-data")
        pg.click("#dtab-main"); yield "dash"
        pg.click('#sbMain [data-nav="pending"]')
        for rid in ("1", "2"):
            if not pg.is_checked(f'[data-row="{rid}"]'): pg.check(f'[data-row="{rid}"]')
        yield "daftar"
        pg.click('#sbMain [data-nav="twr"]'); pg.click("#fSubmit"); yield "form-galat"
        pg.click('[data-vm="katalog"]'); yield "katalog"
    idx = 0
    for t in ("light", "dark"):
        want_dark = (t == "dark")
        cur_dark = pg.evaluate("document.getElementById('app').dataset.t") == "dark"
        if cur_dark != want_dark: pg.click("#themeBtn")
        for w in L:
            pick("w", w)
            for dim, n in COMP.items():
                for i in range(n):
                    pick(dim, L[i]); pick("m", L[idx % 8]); idx += 1
                    for v in views():
                        res = pg.evaluate(AUDIT); checked += 1
                        if res: fails.setdefault(f"{t} w{w} m{L[(idx-1)%8]} {dim}{L[i]} [{v}]", res)
                pick(dim, "A")
    b.close()
print(f"tampilan diaudit: {checked} dalam {time.time()-t0:.0f} detik")
print(f"kombinasi bermasalah: {len(fails)}")
agg = {}
for k, v in fails.items():
    for r in v:
        agg.setdefault((r['label'], r['cls'][:40], r['text']), []).append((k, r['ratio'], r['need']))
for key, lst in sorted(agg.items(), key=lambda kv: -len(kv[1]))[:25]:
    w = min(lst, key=lambda x: x[1])
    print(f"- {key[0]} | {key[1]} | '{key[2]}' | {len(lst)} kali | terburuk {w[1]}:1 (butuh {w[2]}) di {w[0]}")
