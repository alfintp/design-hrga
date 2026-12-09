import pathlib, re, json
from playwright.sync_api import sync_playwright
PREVIEW = pathlib.Path(r"d:\Ladang Lima\Project\hrga-app\.claude\design\preview.html").as_uri()
OUT = pathlib.Path(r"C:\Users\ASUS\AppData\Local\Temp\claude\e6c4f9d17ea626ac\d2983464-4529-4184-b424-8b25a2f21c3c\scratchpad\shots")
log = []
def rec(n, ok, note=""): log.append((n, bool(ok), note))
def num(s): return int(re.sub(r"[^\d]", "", s))

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_context(viewport={"width": 1366, "height": 900}, color_scheme="light").new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.goto(PREVIEW + "#w=F&f=B&s=D&m=A&t=terang"); pg.reload(); pg.wait_for_timeout(1200)

    # awal
    rec("dashboard terbuka pertama", pg.is_visible("#viewDash") and pg.is_hidden("#viewList") and pg.is_hidden("#viewForm"))
    rec("judul Management Dashboard", pg.inner_text("#dashTitle") == "Management Dashboard")
    rec("menu Dashboard aktif", pg.get_attribute('#sbMain [data-nav="dash"]', "aria-current") == "page")
    rec("tab Utama terpilih awal", pg.get_attribute("#dtab-main", "aria-selected") == "true" and pg.get_attribute("#dtab-prod", "aria-selected") == "false")
    rec("tabpanel berlabel tab aktif", pg.get_attribute("#dpanel", "aria-labelledby") == "dtab-main")
    rec("roving tabindex (aktif 0, lain -1)", pg.get_attribute("#dtab-main", "tabindex") == "0" and pg.get_attribute("#dtab-prod", "tabindex") == "-1")
    # isi tab Utama
    rec("Utama: panel TWR tampil dengan 4 baris", pg.is_visible("#twrTitle") and pg.locator("#dpanel .card:has(#twrTitle) tbody tr").count() == 4)
    rec("Utama: bagian Dashboard Produksi ikut tampil", pg.is_visible("#prodTitle"))
    rec("TWR: kolom sesuai (5 kolom)", pg.locator("#dpanel .card:has(#twrTitle) thead th").all_inner_texts() == ["Fasilitas", "Tindakan", "Jenis pengerjaan", "Tanggal", "Aksi"], str(pg.locator("#dpanel .card:has(#twrTitle) thead th").all_inner_texts()))
    rec("3 kartu ringkasan (Downtime, Reject, Waste)", [t.strip() for t in pg.locator(".dgrid3 .k-label").all_inner_texts()] == ["Downtime", "Summary Reject", "Summary Waste"], str(pg.locator(".dgrid3 .k-label").all_inner_texts()))
    # tab Produksi
    pg.click("#dtab-prod")
    rec("tab Produksi: TWR hilang, produksi tetap", pg.locator("#twrTitle").count() == 0 and pg.is_visible("#prodTitle"))
    rec("tab Produksi: fokus tetap di tab", pg.evaluate("document.activeElement.id") == "dtab-prod")
    pg.keyboard.press("Home")
    rec("Home -> tab Utama dan fokus ikut", pg.get_attribute("#dtab-main", "aria-selected") == "true" and pg.evaluate("document.activeElement.id") == "dtab-main")
    pg.keyboard.press("ArrowRight")
    rec("ArrowRight -> tab Produksi", pg.get_attribute("#dtab-prod", "aria-selected") == "true" and pg.evaluate("document.activeElement.id") == "dtab-prod")
    pg.click("#dtab-main")

    # konsistensi angka: % = aktual/target dari angka yang tampil
    def check_consistency(tag):
        figs = pg.locator(".figs .k-num").all_inner_texts()
        tt, ta, gap = num(figs[0]), num(figs[1]), num(figs[2])
        shown = float(pg.inner_text("#achPct").replace("%", "").replace(",", "."))
        rec(f"{tag}: persen = aktual/target", abs(shown - ta / tt * 100) < 0.06, f"{shown} vs {ta/tt*100:.2f}")
        rec(f"{tag}: gap = target - aktual", gap == max(0, tt - ta), f"{gap} vs {tt-ta}")
        rows = pg.locator(".hrow")
        t_sum = sum(num(rows.nth(i).locator(".hb").nth(0).inner_text()) for i in range(rows.count()))
        a_sum = sum(num(rows.nth(i).locator(".hb").nth(1).inner_text()) for i in range(rows.count()))
        rec(f"{tag}: total target = jumlah batang target", t_sum == tt, f"{t_sum} vs {tt}")
        rec(f"{tag}: total aktual = jumlah batang aktual", a_sum == ta, f"{a_sum} vs {ta}")
        cat = pg.locator("table.cat tbody tr")
        ct = sum(num(cat.nth(i).locator("td").nth(1).inner_text()) for i in range(cat.count()))
        ca = sum(num(cat.nth(i).locator("td").nth(2).inner_text()) for i in range(cat.count()))
        rec(f"{tag}: kategori menjumlah ke target", abs(ct - tt) <= 2, f"{ct} vs {tt}")
        rec(f"{tag}: kategori menjumlah ke aktual", abs(ca - ta) <= 2, f"{ca} vs {ta}")
        lab = pg.get_attribute(".donut", "aria-label")
        rec(f"{tag}: donat punya teks alternatif", lab.startswith("Tercapai") and "belum tercapai" in lab, lab)
        # batang proporsional
        w = pg.evaluate("[...document.querySelectorAll('.hrow')].map(r => [...r.querySelectorAll('.bb')].map(b => b.getBoundingClientRect().width))")
        # batang sejajar vertikal dengan angkanya (selisih titik tengah <= 2px)
        off = pg.evaluate("[...document.querySelectorAll('.hb')].map(h => { const a = h.querySelector('.bb').getBoundingClientRect(), v = h.querySelector('.val').getBoundingClientRect(); return Math.abs((a.top + a.height/2) - (v.top + v.height/2)); }).filter(x => x > 2)")
        rec(f"{tag}: batang sejajar dengan angkanya", not off, str(off[:3]))
        v = [[num(rows.nth(i).locator(".hb").nth(j).inner_text()) for j in (0, 1)] for i in range(rows.count())]
        flat_w = [x for r in w for x in r]; flat_v = [x for r in v for x in r]
        mi = flat_v.index(max(flat_v))
        ok = all(abs(flat_w[i] / flat_w[mi] - flat_v[i] / flat_v[mi]) < 0.02 for i in range(len(flat_v)))
        rec(f"{tag}: lebar batang sebanding nilai", ok)
    check_consistency("bulan ini")
    rec("bulan ini: 5 baris minggu", pg.locator(".hrow").count() == 5)
    # periode
    pg.select_option("#dPeriod", "bulan-lalu")
    rec("periode Bulan Lalu: subjudul berubah", "bulan lalu" in pg.inner_text(".title-wrap p").lower(), pg.inner_text(".title-wrap p"))
    rec("periode Bulan Lalu: 4 baris minggu", pg.locator(".hrow").count() == 4)
    rec("periode: fokus tetap di pilihan periode", pg.evaluate("document.activeElement.id") == "dPeriod")
    check_consistency("bulan lalu")
    pg.select_option("#dPeriod", "tiga-bulan")
    rec("periode 3 bulan: 3 baris", pg.locator(".hrow").count() == 3)
    check_consistency("3 bulan")
    pg.select_option("#dPeriod", "bulan-ini")

    # Dismiss
    pg.click("#dtab-main")
    pg.locator("[data-dismiss]").first.click()
    rec("Dismiss: jumlah laporan berkurang", "3 laporan" in pg.inner_text("#twrTitle + p") and pg.locator("#dpanel .card:has(#twrTitle) tbody tr").count() == 3, pg.inner_text("#twrTitle + p"))
    rec("Dismiss: fokus ke judul panel", pg.evaluate("document.activeElement.id") == "twrTitle")
    rec("Dismiss: ada umpan balik", pg.is_visible("#toast"))
    for _ in range(3): pg.locator("[data-dismiss]").first.click()
    rec("Dismiss semua: keadaan kosong menjelaskan", "Tidak ada laporan yang perlu ditutup" in pg.inner_text("#dpanel .card:has(#twrTitle)"))
    pg.click("#twrReset")
    rec("Tampilkan contoh lagi: 4 baris kembali", pg.locator("#dpanel .card:has(#twrTitle) tbody tr").count() == 4)
    # tombol Dismiss punya nama yang spesifik
    rec("Dismiss: nama aksesibel menyebut fasilitas", "Fasilitas contoh 1" in pg.get_attribute("[data-dismiss]", "aria-label"))

    # status dashboard
    pg.click("#dst-empty"); rec("status Kosong: pesan dan saran", "Belum ada data produksi" in pg.inner_text("#dpanel") and "ubah periode" in pg.inner_text("#dpanel").lower())
    rec("status Kosong: TWR tetap tampil (bagian terpisah)", pg.is_visible("#twrTitle"))
    pg.click("#dst-load"); rec("status Memuat: kerangka + aria-busy", pg.locator(".skb").count() >= 3 and pg.locator("[aria-busy=true]").count() == 1)
    pg.click("#dst-error"); rec("status Gagal: pesan + tombol coba lagi", pg.is_visible("#dRetry"))
    pg.click("#dRetry"); rec("Coba lagi memulihkan data", pg.locator(".hrow").count() > 0 and pg.get_attribute("#dst-data", "aria-pressed") == "true")

    # keadaan bertahan saat pindah halaman, dan Kembali dari form
    pg.click("#dtab-prod"); pg.select_option("#dPeriod", "bulan-lalu")
    pg.click('#sbMain [data-nav="pending"]'); pg.click('#sbMain [data-nav="dash"]')
    rec("pindah halaman lalu kembali: tab dan periode bertahan", pg.get_attribute("#dtab-prod", "aria-selected") == "true" and pg.input_value("#dPeriod") == "bulan-lalu")
    pg.click('#sbMain [data-nav="doc"]'); pg.click("[data-back] >> nth=0")
    rec("Kembali dari form -> dashboard (halaman sebelumnya)", pg.is_visible("#viewDash") and pg.get_attribute('#sbMain [data-nav="dash"]', "aria-current") == "page")
    pg.select_option("#dPeriod", "bulan-ini"); pg.click("#dtab-main")

    # screenshot desktop tema berbeda
    for combo, name in [("w=F&f=B&s=D&m=A&t=terang", "dash_FBDA_light"), ("w=A&f=A&s=A&m=D&t=gelap", "dash_AAAD_dark"),
                        ("w=G&f=C&s=B&m=C&t=terang", "dash_GCBC_light"), ("w=D&f=E&s=E&m=G&t=terang", "dash_DEEG_light"),
                        ("w=B&f=H&s=A&m=E&t=terang", "dash_BHAE_light")]:
        pg.goto(PREVIEW + "#" + combo); pg.reload(); pg.wait_for_timeout(1200)
        pg.locator(".stage").screenshot(path=str(OUT / (name + ".png")))

    # mobile
    mm = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2).new_page()
    merr = []
    mm.on("pageerror", lambda e: merr.append(str(e))); mm.on("console", lambda x: merr.append(x.text) if x.type == "error" else None)
    mm.goto(PREVIEW + "#w=F&f=B&s=D&m=A&t=terang"); mm.reload(); mm.wait_for_timeout(1200)
    for tab in ("main", "prod"):
        mm.click(f"#dtab-{tab}"); mm.wait_for_timeout(100)
        sw = mm.evaluate("document.documentElement.scrollWidth"); cw = mm.evaluate("document.documentElement.clientWidth")
        rec(f"mobile {tab}: tanpa overflow halaman", sw <= cw, f"{sw}/{cw}")
        cols = mm.evaluate("[...document.querySelectorAll('.dgrid3,.dgrid2,.ach')].map(e => getComputedStyle(e).gridTemplateColumns.split(' ').length)")
        rec(f"mobile {tab}: kartu satu kolom", all(c == 1 for c in cols), str(cols))
        small = mm.evaluate("""[...document.querySelectorAll('#viewDash button, #viewDash select')].filter(e => e.getClientRects().length)
            .map(e => [e.id || e.className, Math.round(e.getBoundingClientRect().height)]).filter(x => x[1] < 44)""")
        rec(f"mobile {tab}: target sentuh >= 44px", not small, json.dumps(small[:5]))
    mm.click("#dtab-main")
    vis = mm.evaluate("""() => { const st = document.querySelector('.stage').getBoundingClientRect();
        return [...document.querySelectorAll('[data-dismiss]')].map(b => { const r = b.getBoundingClientRect(); return r.left >= st.left && r.right <= st.right && r.width > 0; }); }""")
    rec("mobile: semua tombol Dismiss terlihat penuh di layar", len(vis) == 4 and all(vis), str(vis))
    rec("mobile: tabel TWR tidak bergulir horizontal", mm.evaluate("(() => { const s = document.querySelector('table.twr').closest('.scroll'); return s.scrollWidth <= s.clientWidth + 1; })()"))
    rec("mobile: tabel kategori muat 5 kolom tanpa bergulir", mm.evaluate("(() => { const s = document.querySelector('table.cat').closest('.scroll'); return s.scrollWidth <= s.clientWidth + 1; })()"))
    mm.locator("[data-dismiss]").first.click()
    rec("mobile: Dismiss bekerja (tinggal 3 laporan)", "3 laporan" in mm.inner_text("#twrTitle + p"))
    mm.click("#twrTitle"); mm.evaluate("document.querySelector('#twrTitle').blur()")
    mm.reload(); mm.wait_for_timeout(800)
    mm.locator(".stage").screenshot(path=str(OUT / "dash_mobile.png"))
    rec("tanpa error console (desktop)", not errs, "; ".join(errs[:3]))
    rec("tanpa error console (mobile)", not merr, "; ".join(merr[:3]))
    b.close()

f = 0
for n, ok, note in log:
    if not ok: f += 1; print("FAIL " + n + (" | " + note if note else ""))
print(f"TOTAL: {len(log)} pemeriksaan, gagal: {f}")
