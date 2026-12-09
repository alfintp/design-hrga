import pathlib
from playwright.sync_api import sync_playwright
PREVIEW = pathlib.Path(r"d:\Ladang Lima\Project\hrga-app\.claude\design\preview.html").as_uri()
OUT = pathlib.Path(r"C:\Users\ASUS\AppData\Local\Temp\claude\e6c4f9d17ea626ac\d2983464-4529-4184-b424-8b25a2f21c3c\scratchpad\shots")
log = []
def rec(n, ok, note=""): log.append((n, bool(ok), note))
with sync_playwright() as p:
    b = p.chromium.launch()
    # 1. perangkat terang: awal terang; tombol menggelapkan dan menyimpan di alamat
    c1 = b.new_context(viewport={"width": 1366, "height": 900}, color_scheme="light")
    pg = c1.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.goto(PREVIEW + "#w=F&f=B&s=D&m=A"); pg.reload(); pg.wait_for_timeout(900)
    rec("perangkat terang -> awal terang", pg.evaluate("document.getElementById('app').dataset.t") == "light")
    rec("tombol mode: aria-pressed=false awal", pg.get_attribute("#themeBtn", "aria-pressed") == "false")
    pg.click("#themeBtn")
    rec("klik tombol -> gelap", pg.evaluate("document.getElementById('app').dataset.t") == "dark" and pg.get_attribute("#themeBtn", "aria-pressed") == "true")
    rec("alamat menyimpan t=gelap", "t=gelap" in pg.evaluate("location.hash"), pg.evaluate("location.hash"))
    bg = pg.evaluate("getComputedStyle(document.querySelector('.main')).backgroundColor") if False else pg.evaluate("getComputedStyle(document.getElementById('app')).backgroundColor")
    rec("latar aplikasi benar-benar gelap", sum(int(x) for x in bg[bg.index('(')+1:bg.index(')')].split(',')[:3]) < 200, bg)
    rec("ikon berganti (bulan -> matahari)", pg.is_visible(".ic-sun") and not pg.is_visible(".ic-moon"))
    rec("color-scheme native gelap (tanggal, pilihan)", pg.evaluate("getComputedStyle(document.getElementById('app')).colorScheme") == "dark")
    pg.reload(); pg.wait_for_timeout(600)
    rec("muat ulang: tetap gelap dari alamat", pg.evaluate("document.getElementById('app').dataset.t") == "dark")
    pg.click("#themeBtn"); rec("klik lagi -> terang", pg.evaluate("document.getElementById('app').dataset.t") == "light")
    # pemilih tema tetap bekerja di mode gelap, termasuk nuansa baru
    pg.click("#themeBtn")
    for k in "EFGH":
        pg.click(f'.opts[data-dim="m"] button:nth-child({"ABCDEFGH".index(k)+1})')
        rec(f"nuansa {k} diterapkan di mode gelap", pg.evaluate("document.getElementById('app').dataset.m") == k)
    # form & daftar dalam mode gelap tetap berfungsi
    pg.click('#sbMain [data-nav="doc"]'); pg.click("#fSubmit")
    rec("form di mode gelap: galat tampil", pg.locator("#viewForm .errmsg:not([hidden])").count() > 0)
    pg.screenshot(path=str(OUT / "dark_probe.png"))
    rec("tanpa error JS", not errs, "; ".join(errs[:3]))
    # 2. perangkat gelap: awal gelap bila alamat tidak menyebut t
    c2 = b.new_context(viewport={"width": 1366, "height": 900}, color_scheme="dark")
    p2 = c2.new_page(); p2.goto(PREVIEW); p2.wait_for_timeout(900)
    rec("perangkat gelap -> awal gelap", p2.evaluate("document.getElementById('app').dataset.t") == "dark")
    p2.goto(PREVIEW + "#w=A&f=A&s=A&m=A&t=terang"); p2.reload(); p2.wait_for_timeout(500)
    rec("alamat t=terang menimpa perangkat gelap", p2.evaluate("document.getElementById('app').dataset.t") == "light")
    # 3. screenshot
    shots = [("w=A&f=B&s=D&m=A&t=gelap", "list", "dark_A_list"), ("w=B&f=C&s=B&m=F&t=gelap", "list", "dark_B_F"),
             ("w=F&f=B&s=D&m=F&t=terang", "list", "light_F_F"), ("w=C&f=A&s=A&m=E&t=terang", "list", "light_C_E"),
             ("w=H&f=D&s=C&m=G&t=gelap", "list", "dark_H_G"), ("w=E&f=B&s=A&m=H&t=terang", "list", "light_E_H"),
             ("w=G&f=C&s=D&m=C&t=gelap", "doc", "dark_G_form")]
    pp = b.new_context(viewport={"width": 1366, "height": 900}).new_page()
    for h, view, name in shots:
        pp.goto(PREVIEW + "#" + h); pp.reload(); pp.wait_for_timeout(900)
        if view == "doc": pp.click('#sbMain [data-nav="doc"]'); pp.click("#fSubmit")
        pp.locator(".stage").screenshot(path=str(OUT / (name + ".png")))
    # mobile gelap
    mm = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2).new_page()
    mm.goto(PREVIEW + "#w=D&f=C&s=B&m=G&t=gelap"); mm.reload(); mm.wait_for_timeout(900)
    sw = mm.evaluate("document.documentElement.scrollWidth"); cw = mm.evaluate("document.documentElement.clientWidth")
    rec("mobile gelap: tanpa overflow", sw <= cw, f"{sw}/{cw}")
    small = mm.evaluate("[...document.querySelectorAll('#themeBtn,#sheetBtn,#bellBtn')].map(e=>Math.round(e.getBoundingClientRect().height)).filter(h=>h<44)")
    rec("mobile: tombol header >= 44px", not small, str(small))
    mm.locator(".stage").screenshot(path=str(OUT / "dark_mobile_G.png"))
    b.close()
f = 0
for n, ok, note in log:
    if not ok: f += 1; print("FAIL " + n + (" | " + note if note else ""))
print(f"TOTAL: {len(log)} pemeriksaan, gagal: {f}")
