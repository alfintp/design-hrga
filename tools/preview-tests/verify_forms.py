import pathlib, json
from playwright.sync_api import sync_playwright

PREVIEW = pathlib.Path(r"d:\Ladang Lima\Project\hrga-app\.claude\design\preview.html").as_uri()
OUT = pathlib.Path(r"C:\Users\ASUS\AppData\Local\Temp\claude\e6c4f9d17ea626ac\d2983464-4529-4184-b424-8b25a2f21c3c\scratchpad\shots")
log = []
def rec(n, ok, note=""): log.append((n, bool(ok), note))

TITLES = {"doc": "Buat Dokumen", "twr": "Technical Work Request", "book": "Booking Saya", "guest": "Daftarkan Tamu"}
VALUES = {"selesai": "2026-12-12", "mulai": "2026-12-10"}

def fill_required(pg):
    n = pg.locator("#viewForm [data-fld]").count()
    for i in range(n):
        w = pg.locator("#viewForm [data-fld]").nth(i)
        fld = w.get_attribute("data-fld")
        if w.locator("[aria-required=true]").count() == 0:
            continue
        sel = w.locator("select")
        if sel.count():
            sel.select_option(index=1); continue
        ta = w.locator("textarea")
        if ta.count():
            ta.fill("Contoh isi"); continue
        ch = w.locator("input[type=checkbox]")
        if ch.count():
            ch.check(); continue
        rd = w.locator("input[type=radio]")
        if rd.count():
            rd.first.check(); continue
        inp = w.locator("input").first
        t = inp.get_attribute("type")
        if t == "date": inp.fill("2026-12-12" if fld in ("selesai",) else "2026-12-10")
        elif t == "time": inp.fill("10:00" if fld == "selesai" else "09:00")
        elif t == "number": inp.fill("2")
        else: inp.fill("Contoh")

def required_count(pg):
    return pg.locator("#viewForm [data-fld]:has([aria-required=true])").count()

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_context(viewport={"width": 1366, "height": 900}).new_page()
    errors = []
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(PREVIEW + "#w=F&f=B&s=D&m=A"); pg.reload(); pg.wait_for_timeout(1200)
    pg.click('#sbMain [data-nav="pending"]')

    for fid, title in TITLES.items():
        pg.click(f'#sbMain [data-nav="{fid}"]'); pg.wait_for_timeout(100)
        rec(f"{fid}: judul halaman", pg.inner_text("#formTitle") == title, pg.inner_text("#formTitle"))
        rec(f"{fid}: daftar tersembunyi, form tampil", pg.is_hidden("#viewList") and pg.is_visible("#viewForm"))
        rec(f"{fid}: menu aktif di sidebar", pg.get_attribute(f'#sbMain [data-nav="{fid}"]', "aria-current") == "page")
        rec(f"{fid}: fokus pindah ke judul", pg.evaluate("document.activeElement.id") == "formTitle")
        # label terhubung ke kontrol
        unlabeled = pg.evaluate("""[...document.querySelectorAll('#viewForm input:not([type=radio]):not([type=checkbox]), #viewForm select, #viewForm textarea')]
            .filter(e => !(e.labels && e.labels.length)).map(e => e.id)""")
        rec(f"{fid}: setiap kolom punya label", not unlabeled, str(unlabeled))
        n_req = required_count(pg)
        pg.click("#fSubmit"); pg.wait_for_timeout(100)
        shown = pg.locator("#viewForm .errmsg:not([hidden])").count()
        rec(f"{fid}: kirim kosong menampilkan {n_req} galat", shown == n_req and n_req > 0, f"tampil {shown}")
        alert = pg.inner_text("#fAlertBox")
        rec(f"{fid}: ringkasan galat", f"Ada {n_req} isian" in alert, alert[:40].replace("\n", " "))
        rec(f"{fid}: fokus ke ringkasan galat", pg.evaluate("document.activeElement.id") == "fAlertBox")
        inv = pg.locator("#viewForm [aria-invalid=true]").count()
        rec(f"{fid}: aria-invalid terpasang", inv >= n_req, str(inv))
        # tautan ringkasan memindahkan fokus
        pg.locator("#fAlertBox .linkbtn").first.click()
        rec(f"{fid}: tautan ringkasan memfokus kolom", pg.evaluate("document.activeElement.tagName") in ("INPUT", "SELECT", "TEXTAREA"), pg.evaluate("document.activeElement.tagName"))
        # galat hilang saat diperbaiki
        before = pg.locator("#viewForm .errmsg:not([hidden])").count()
        fill_required(pg); pg.wait_for_timeout(100)
        after = pg.locator("#viewForm .errmsg:not([hidden])").count()
        rec(f"{fid}: galat hilang saat kolom diisi", after == 0 and before > 0, f"{before}->{after}")
        pg.click("#fSubmit")
        rec(f"{fid}: tombol kirim berstatus mengirim", pg.inner_text("#fSubmit") == "Mengirim" and pg.is_disabled("#fSubmit"))
        pg.wait_for_timeout(900)
        rec(f"{fid}: berhasil -> toast pratinjau", pg.is_visible("#toast") and "tidak dikirim" in pg.inner_text("#toast"))
        rec(f"{fid}: tombol pulih setelah kirim", not pg.is_disabled("#fSubmit"))
        rec(f"{fid}: tanpa ringkasan galat setelah valid", pg.locator("#fAlertBox").count() == 0)

    # aturan khusus: urutan tanggal pada Buat Dokumen
    pg.click('#sbMain [data-nav="doc"]')
    pg.fill("#f_doc_mulai", "2026-12-10"); pg.fill("#f_doc_selesai", "2026-12-05")
    pg.click("#fSubmit")
    msg = pg.inner_text("#f_doc_selesai_e")
    rec("doc: tanggal selesai sebelum mulai ditolak", "lebih awal" in msg, msg)
    # penghitung karakter
    pg.fill("#f_doc_alasan", "halo")
    rec("doc: penghitung karakter", pg.inner_text("#f_doc_alasan_c") == "4/300", pg.inner_text("#f_doc_alasan_c"))
    # kolom hanya-baca
    rec("doc: kolom nama hanya-baca", pg.get_attribute("#f_doc_nama", "readonly") is not None)
    # status gagal kirim
    pg.click('#fSeg [data-fs="normal"]')
    fill_required(pg)
    pg.click('#fSeg [data-fs="fail"]')
    rec("status 'Gagal kirim' menampilkan banner", "tidak terkirim" in pg.inner_text("#fAlertBox"))
    pg.click("#fSubmit")
    rec("kirim saat gagal tetap menampilkan banner (tidak sukses)", "tidak terkirim" in pg.inner_text("#fAlertBox"))
    pg.click("#fAlertBox [data-retry]"); pg.wait_for_timeout(900)
    rec("coba kirim lagi -> sukses", pg.is_visible("#toast") and pg.locator("#fAlertBox").count() == 0)
    # status isian salah
    pg.click('#sbMain [data-nav="book"]')
    pg.click('#fSeg [data-fs="invalid"]')
    rec("status 'Isian salah' menampilkan galat", pg.locator("#viewForm .errmsg:not([hidden])").count() > 0)
    pg.click('#fSeg [data-fs="normal"]')
    rec("status 'Normal' membersihkan galat", pg.locator("#viewForm .errmsg:not([hidden])").count() == 0 and pg.locator("#fAlertBox").count() == 0)
    # draf
    pg.click("[data-draft]"); rec("simpan draf memberi umpan balik", pg.is_visible("#toast"))
    # menu tanpa halaman contoh
    pg.click('#sbMain [data-nav="kpi"]')
    rec("menu tanpa contoh memberi toast dan tidak mengganti halaman", pg.is_visible("#toast") and pg.is_visible("#viewForm"))
    # kembali
    pg.click("[data-back] >> nth=0")
    rec("tombol Kembali ke daftar", pg.is_visible("#viewList") and pg.is_hidden("#viewForm") and pg.get_attribute('#sbMain [data-nav="pending"]', "aria-current") == "page")
    pg.click('#sbMain [data-nav="twr"]'); pg.click("text=Batal")
    rec("tombol Batal ke daftar", pg.is_visible("#viewList"))
    # tabel masih bekerja setelah bolak-balik
    rec("tabel daftar tetap utuh", pg.locator("#viewList tbody tr").count() == 6)

    # screenshot
    for combo, fid, name in [("w=F&f=B&s=D&m=A", "doc", "form_doc_FBDA"), ("w=A&f=A&s=A&m=D", "twr", "form_twr_AAAD"), ("w=G&f=C&s=C&m=C", "guest", "form_guest_GCCC")]:
        pg.goto(PREVIEW + "#" + combo); pg.reload(); pg.wait_for_timeout(1000)
        pg.click(f'#sbMain [data-nav="{fid}"]')
        pg.locator(".stage").screenshot(path=str(OUT / (name + ".png")))
    pg.goto(PREVIEW + "#w=F&f=B&s=D&m=A"); pg.reload(); pg.wait_for_timeout(1000)
    pg.click('#sbMain [data-nav="twr"]'); pg.click("#fSubmit"); pg.wait_for_timeout(150)
    pg.locator(".stage").screenshot(path=str(OUT / "form_twr_invalid.png"))

    # mobile
    m = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2).new_page()
    merr = []
    m.on("console", lambda x: merr.append(x.text) if x.type == "error" else None)
    m.on("pageerror", lambda e: merr.append(str(e)))
    m.goto(PREVIEW + "#w=G&f=C&s=B&m=C"); m.reload(); m.wait_for_timeout(1000)
    for fid in TITLES:
        m.click("#sheetBtn"); m.wait_for_timeout(100)
        m.click(f'#sheet [data-nav="{fid}"]'); m.wait_for_timeout(150)
        rec(f"mobile {fid}: sheet menutup dan form tampil", m.is_hidden("#sheet") and m.is_visible("#formTitle"))
        sw = m.evaluate("document.documentElement.scrollWidth"); cw = m.evaluate("document.documentElement.clientWidth")
        rec(f"mobile {fid}: tanpa overflow halaman", sw <= cw, f"{sw}/{cw}")
        cols = m.evaluate("getComputedStyle(document.querySelector('.fgrid')).gridTemplateColumns.split(' ').length")
        rec(f"mobile {fid}: satu kolom", cols == 1, str(cols))
        m.click("#fSubmit"); m.wait_for_timeout(100)
        small = m.evaluate("""[...document.querySelectorAll('#viewForm button, #viewForm select, #viewForm textarea, #viewForm input:not([type=checkbox]):not([type=radio]), #viewForm label.choice')]
            .filter(e => e.offsetParent && !e.classList.contains('linkbtn'))
            .map(e => [e.id || e.className || e.tagName, Math.round(e.getBoundingClientRect().height)])
            .filter(x => x[1] < 44)""")
        rec(f"mobile {fid}: target sentuh >= 44px", not small, json.dumps(small[:6]))
        m.click("[data-back] >> nth=0")
    m.click("#sheetBtn"); m.click('#sheet [data-nav="doc"]'); m.wait_for_timeout(150)
    m.locator(".stage").screenshot(path=str(OUT / "form_mobile_doc.png"))
    m.click("#fSubmit"); m.wait_for_timeout(150)
    m.locator(".stage").screenshot(path=str(OUT / "form_mobile_doc_invalid.png"))
    rec("tanpa error console (desktop)", not errors, "; ".join(errors[:3]))
    rec("tanpa error console (mobile)", not merr, "; ".join(merr[:3]))
    b.close()

fails = 0
for n, ok, note in log:
    if not ok:
        fails += 1
        print("FAIL " + n + ((" | " + note) if note else ""))
print(f"TOTAL: {len(log)} pemeriksaan, gagal: {fails}")
