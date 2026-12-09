import sys, pathlib, json
from playwright.sync_api import sync_playwright

PREVIEW = pathlib.Path(r"d:\Ladang Lima\Project\hrga-app\.claude\design\preview.html").as_uri()
OUT = pathlib.Path(r"C:\Users\ASUS\AppData\Local\Temp\claude\e6c4f9d17ea626ac\d2983464-4529-4184-b424-8b25a2f21c3c\scratchpad\shots")
OUT.mkdir(exist_ok=True)
log = []

def rec(name, ok, note=""):
    log.append((name, ok, note))

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1366, "height": 900})
    page = ctx.new_page()
    errors = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    # 1. screenshot kombinasi
    for combo in ["w=A&f=A&s=A&m=A", "w=B&f=B&s=B&m=B", "w=C&f=C&s=C&m=C", "w=D&f=D&s=D&m=D",
                  "w=E&f=B&s=D&m=A", "w=F&f=B&s=D&m=A", "w=G&f=C&s=B&m=C", "w=H&f=A&s=D&m=D"]:
        page.goto(PREVIEW + "#" + combo)
        page.reload()
        page.wait_for_timeout(1200)
        page.screenshot(path=str(OUT / ("desktop_" + combo.replace("&", "_").replace("=", "") + ".png")), full_page=True)
    rec("screenshot 4 kombinasi desktop", True)

    # 2. klik-tembus pada kombinasi A
    page.goto(PREVIEW + "#w=A&f=A&s=A&m=A"); page.reload(); page.wait_for_timeout(800)
    # pemilih: klik tiap opsi
    allok = True
    for dim in "wfsm":
        letters = {"w": "ABCDEFGH", "m": "ABCDEFGH", "f": "ABCDEFGH", "s": "ABCDEF"}[dim]
        for k in letters:
            page.click(f'.opts[data-dim="{dim}"] button:nth-child({ letters.index(k)+1 })')
            got = page.evaluate("document.getElementById('app').dataset." + dim)
            if got != k:
                allok = False
                rec(f"pemilih {dim}{k}", False, got)
    rec("pemilih 20 opsi mengubah data-atribut", allok)
    summary = page.inner_text("#summary")
    rec("ringkasan pilihan", "Warna H" in summary and "Font H" in summary and "Bentuk F" in summary, summary)
    # hash menerima huruf E-H hanya untuk warna
    page.goto(PREVIEW + "#w=G&f=C&s=D&m=B"); page.reload(); page.wait_for_timeout(500)
    rec("hash w=G dibaca", page.evaluate("document.getElementById('app').dataset.w") == "G")
    page.goto(PREVIEW + "#w=A&f=G&s=F&m=H"); page.reload(); page.wait_for_timeout(500)
    rec("hash f=G, s=F, m=H diterima", page.evaluate("[a=document.getElementById('app').dataset, a.f, a.s, a.m].slice(1).join('')") == "GFH")
    page.goto(PREVIEW + "#w=A&f=Z&s=G&m=A"); page.reload(); page.wait_for_timeout(500)
    rec("hash huruf di luar jangkauan ditolak (f=Z, s=G)", page.evaluate("[a=document.getElementById('app').dataset, a.f, a.s].slice(1).join('')") == "AA")
    page.goto(PREVIEW + "#w=A&f=A&s=A&m=A"); page.reload(); page.wait_for_timeout(500)
    page.click("#copy"); page.wait_for_timeout(300)
    rec("tombol salin memberi umpan balik", bool(page.inner_text("#copied")), page.inner_text("#copied"))
    # kembali ke A
    for dim in "wfsm":
        page.click(f'.opts[data-dim="{dim}"] button:nth-child(1)')

    # rail
    page.click("#railBtn")
    rec("rail ciut", page.evaluate("document.getElementById('app').classList.contains('rail')"))
    page.keyboard.press("Control+b")
    rec("Ctrl+B membuka kembali", not page.evaluate("document.getElementById('app').classList.contains('rail')"))
    # cari menu
    page.fill("#menuSearch", "kpi")
    n = page.locator("#sbMain .item").count()
    rec("cari menu memfilter", n == 1, f"{n} item")
    page.fill("#menuSearch", "zzz")
    rec("cari menu kosong memberi pesan", "Tidak ada menu" in page.inner_text("#sbMain"))
    page.fill("#menuSearch", "")
    # nav klik
    page.click('#sbMain [data-nav="kpi"]')
    rec("klik menu lain memberi toast", page.is_visible("#toast"))
    page.click('#sbMain [data-nav="pending"]')
    # bell
    page.click("#bellBtn"); rec("bell terbuka", page.is_visible("#bellPop"))
    page.keyboard.press("Escape"); rec("Escape menutup bell", not page.is_visible("#bellPop"))
    # tabel
    rows = page.locator("#viewList tbody tr").count()
    rec("baris halaman 1", rows == 6, str(rows))
    page.click('[data-pg="2"]'); page.wait_for_timeout(100)
    rec("pagination ke hal 2", "Halaman 2" in page.inner_text("#info"), page.inner_text("#info"))
    page.click('[data-pg="next"]'); rec("berikutnya", "Halaman 3" in page.inner_text("#info"))
    rec("berikutnya nonaktif di akhir", page.is_disabled('[data-pg="next"]'))
    page.click('[data-pg="1"]')
    # pilih baris
    page.check('[data-row="1"]'); page.check('[data-row="2"]')
    rec("tombol aktif setelah memilih", not page.is_disabled("#btnSetuju") and "(2)" in page.inner_text("#btnSetuju"), page.inner_text("#btnSetuju"))
    page.click("#btnSetuju"); rec("setujui memberi toast", page.is_visible("#toast"))
    # filter
    page.fill("#q", "zzzz")
    rec("filter tanpa hasil -> state kosong", "Tidak ada dokumen yang cocok" in page.inner_text("#tbody-wrap"))
    page.click("#clr")
    rec("hapus pencarian memulihkan data", page.locator("#viewList tbody tr").count() > 0)
    page.select_option("#jenis", "Surat Cuti")
    rec("filter jenis", all("Surat Cuti" in t for t in page.locator("#viewList tbody tr td:nth-child(4)").all_inner_texts()))
    page.select_option("#jenis", "")
    # tab
    page.click("#tab-done"); rec("tab selesai", "Disetujui" in page.inner_text("#viewList tbody") or "Ditolak" in page.inner_text("#viewList tbody"))
    page.click("#tab-wait")
    # state
    for st, expect in [("empty", "Belum ada dokumen"), ("load", "Memuat daftar dokumen"), ("error", "tidak bisa dimuat")]:
        page.click(f'[data-st="{st}"]'); rec(f"state {st}", expect in page.inner_text("#tbody-wrap") or expect in page.inner_html("#tbody-wrap"))
    page.click("#retry"); rec("coba lagi memulihkan", page.locator("#viewList tbody tr").count() > 0)

    # 3. mobile
    m = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    mp = m.new_page(); merr = []
    mp.on("console", lambda x: merr.append(x.text) if x.type == "error" else None)
    mp.on("pageerror", lambda e: merr.append(str(e)))
    mp.goto(PREVIEW + "#w=C&f=C&s=B&m=C"); mp.reload(); mp.wait_for_timeout(1200)
    sw = mp.evaluate("document.documentElement.scrollWidth"); cw = mp.evaluate("document.documentElement.clientWidth")
    rec("mobile tanpa overflow horizontal halaman", sw <= cw, f"scrollWidth {sw} client {cw}")
    mp.screenshot(path=str(OUT / "mobile_C.png"), full_page=True)
    mp.click("#sheetBtn"); mp.wait_for_timeout(150)
    rec("mobile: sheet terbuka", mp.is_visible("#sheet") and mp.get_attribute("#sheetBtn", "aria-expanded") == "true")
    mp.screenshot(path=str(OUT / "mobile_sheet.png"))
    mp.keyboard.press("Escape"); mp.wait_for_timeout(100)
    rec("mobile: Escape menutup sheet", not mp.is_visible("#sheet"))
    foc = mp.evaluate("document.activeElement && document.activeElement.id")
    rec("mobile: fokus kembali ke tombol", foc == "sheetBtn", foc)
    # tap target >= 44
    small = mp.evaluate("""[...document.querySelectorAll('.app button:not([hidden]), .app input:not([type=checkbox]), .app select')]
        .filter(e => e.offsetParent && !e.closest('[hidden]'))
        .map(e => [e.className || e.id || e.tagName, Math.round(e.getBoundingClientRect().height), Math.round(e.getBoundingClientRect().width)])
        .filter(x => x[1] < 44)""")
    rec("mobile: target sentuh >= 44px (tinggi)", len(small) == 0, json.dumps(small[:8]))
    rec("tanpa error console (desktop)", not errors, "; ".join(errors[:3]))
    rec("tanpa error console (mobile)", not merr, "; ".join(merr[:3]))
    b.close()

fails = 0
for n, ok, note in log:
    print(("PASS " if ok else "FAIL ") + n + ((" | " + note) if note else ""))
    fails += (not ok)
print("TOTAL FAIL:", fails)
