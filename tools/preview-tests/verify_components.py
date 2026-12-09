import pathlib, re, json
from playwright.sync_api import sync_playwright
PREVIEW = pathlib.Path(r"d:\Ladang Lima\Project\hrga-app\.claude\design\preview.html").as_uri()
OUT = pathlib.Path(r"C:\Users\ASUS\AppData\Local\Temp\claude\e6c4f9d17ea626ac\d2983464-4529-4184-b424-8b25a2f21c3c\scratchpad\shots")
log = []
def rec(n, ok, note=""): log.append((n, bool(ok), note))
L = "ABCDEFGH"
COUNTS = {"w": 8, "f": 8, "s": 6, "m": 8, "sb": 6, "mk": 4, "gr": 4, "hd": 4, "tb": 5, "tab": 3, "bt": 4, "bd": 4, "fl": 3, "dn": 4}

def rgb(s):
    m = re.findall(r"[\d.]+", s)
    return tuple(float(x) for x in m[:3]) + ((float(m[3]),) if len(m) > 3 else (1.0,))
def lum(c):
    f = lambda v: (v/255)/12.92 if v/255 <= 0.03928 else (((v/255)+0.055)/1.055) ** 2.4
    return 0.2126*f(c[0]) + 0.7152*f(c[1]) + 0.0722*f(c[2])

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_context(viewport={"width": 1366, "height": 900}, color_scheme="light", reduced_motion="reduce").new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    base = "#w=F&f=B&s=D&m=A&t=terang"
    def load(h=""):
        pg.goto(PREVIEW + base + h); pg.reload(); pg.wait_for_timeout(700)
    def pick(dim, k): pg.click(f'.opts[data-dim="{dim}"] button:nth-child({L.index(k)+1})')
    def css(sel, prop, pseudo=None):
        return pg.evaluate("([s,p,ps]) => getComputedStyle(document.querySelector(s), ps).getPropertyValue(p)", [sel, prop, pseudo])
    load()

    # ---------- pemilih ----------
    rec("14 kelompok pilihan terbentuk", pg.locator(".group").count() == 14, str(pg.locator(".group").count()))
    for d, n in COUNTS.items():
        c = pg.locator(f'.opts[data-dim="{d}"] button').count()
        if c != n: rec(f"jumlah opsi {d}", False, f"{c}!={n}")
    rec("jumlah opsi tiap dimensi sesuai", True)
    ok = True
    for d in ["sb", "mk", "gr", "hd", "tb", "tab", "bt", "bd", "fl", "dn"]:
        for i in range(COUNTS[d]):
            pick(d, L[i])
            if pg.evaluate("(d) => document.getElementById('app').dataset['o'+d]", d) != L[i]: ok = False; rec(f"pilih {d}{L[i]}", False)
    rec("semua opsi komponen mengubah atribut", ok)
    pg.click("#resetComp")
    rec("setel ulang: semua komponen kembali A", all(pg.evaluate("(d) => document.getElementById('app').dataset['o'+d]", d) == "A" for d in COUNTS if d not in "wfsm") )
    pick("sb", "D"); pick("gr", "B"); pick("tb", "E")
    rec("ringkasan komponen memuat pilihan", "Sidebar D" in pg.inner_text("#summaryComp") and "Grup menu B" in pg.inner_text("#summaryComp") and "Baris tabel E" in pg.inner_text("#summaryComp"), pg.inner_text("#summaryComp"))
    h = pg.evaluate("location.hash")
    rec("alamat menyimpan pilihan komponen", all(x in h for x in ["sb=D", "gr=B", "tb=E"]), h)
    pg.reload(); pg.wait_for_timeout(600)
    rec("muat ulang memulihkan pilihan komponen", pg.evaluate("(a=>[a.osb,a.ogr,a.otb].join(''))(document.getElementById('app').dataset)") == "DBE")
    pg.goto(PREVIEW + "#w=A&f=A&s=A&m=A&sb=Z&gr=Q&tb=H&t=terang"); pg.reload(); pg.wait_for_timeout(500)
    rec("huruf di luar jangkauan komponen ditolak", pg.evaluate("(a=>[a.osb,a.ogr,a.otb].join(''))(document.getElementById('app').dataset)") == "AAA")
    load()

    # ---------- grup menu ----------
    def grp(): return pg.locator("#sbMain .grp-btn")
    def expanded(): return [g.get_attribute("aria-expanded") for g in [grp().nth(i) for i in range(grp().count())]]
    rec("A lipat bebas: 3 tombol grup, semua terbuka", grp().count() == 3 and expanded() == ["true"] * 3, str(expanded()))
    hr = pg.locator('#sbMain [data-grp="Human Resource"]')
    hr.click()
    rec("klik grup menutupnya (aria-expanded=false)", hr.get_attribute("aria-expanded") == "false")
    cid = hr.get_attribute("aria-controls")
    rec("daftar menu grup tersembunyi", pg.evaluate("(i) => document.getElementById(i).hidden", cid) and not pg.locator(f'#{cid} .item').first.is_visible())
    rec("aria-controls menunjuk elemen yang ada", pg.evaluate("(i) => !!document.getElementById(i)", cid))
    rec("fokus tetap di tombol grup setelah klik", pg.evaluate("document.activeElement.dataset.grp") == "Human Resource")
    rec("jumlah menu tampil saat tertutup", pg.is_visible('#sbMain [data-grp="Human Resource"] .grp-n') and pg.inner_text('#sbMain [data-grp="Human Resource"] .grp-n') == "4")
    rec("menu grup tertutup tidak masuk urutan Tab", pg.evaluate("[...document.querySelectorAll('#sbMain .grp-items[hidden] .item')].every(e => e.offsetParent === null)"))
    pg.keyboard.press("Enter")
    rec("Enter pada tombol grup membukanya kembali", hr.get_attribute("aria-expanded") == "true")
    pg.keyboard.press("Space")
    rec("Space menutup lagi", hr.get_attribute("aria-expanded") == "false")
    hr.click()
    # grup yang berisi halaman aktif ditandai
    pg.click('#sbMain [data-nav="pending"]')
    rec("grup berisi halaman aktif ditandai data-active", pg.get_attribute('#sbMain [data-grp="General Affairs"]', "data-active") == "true")
    pg.click('#sbMain [data-grp="General Affairs"]')
    rec("grup aktif tertutup masih ditandai", pg.get_attribute('#sbMain [data-grp="General Affairs"]', "data-active") == "true" and pg.get_attribute('#sbMain [data-grp="General Affairs"]', "aria-expanded") == "false")
    pg.click('#sbMain [data-grp="General Affairs"]')
    # pencarian membuka grup yang cocok
    pg.click('#sbMain [data-grp="Human Resource"]')
    pg.fill("#menuSearch", "kpi")
    rec("pencarian membuka grup yang cocok walau tertutup", pg.is_visible('#sbMain [data-nav="kpi"]'))
    pg.fill("#menuSearch", "")
    rec("hapus pencarian memulihkan keadaan tertutup", pg.get_attribute('#sbMain [data-grp="Human Resource"]', "aria-expanded") == "false")
    pg.click('#sbMain [data-grp="Human Resource"]')
    # rail mengabaikan lipatan
    pg.click('#sbMain [data-grp="Other"]')
    pg.click("#railBtn")
    rec("rail: semua ikon menu tetap terlihat", pg.locator("#sbMain .item:visible").count() == 11, str(pg.locator("#sbMain .item:visible").count()))
    rec("rail: tidak ada tombol grup yang bisa difokus", pg.locator("#sbMain .grp-btn").count() == 0 or not pg.locator("#sbMain .grp-btn").first.is_visible())
    pg.click("#railBtn")
    rec("keluar rail: lipatan pulih", pg.get_attribute('#sbMain [data-grp="Other"]', "aria-expanded") == "false")
    pg.click('#sbMain [data-grp="Other"]')
    # B akordeon
    pick("gr", "B")
    e = expanded()
    rec("B akordeon: hanya satu grup terbuka", e.count("true") == 1, str(e))
    pg.click('#sbMain [data-grp="Other"]')
    rec("B akordeon: membuka Other menutup yang lain", expanded() == ["false", "false", "true"], str(expanded()))
    pg.click('#sbMain [data-grp="General Affairs"]')
    rec("B akordeon: membuka GA menutup Other", expanded() == ["false", "true", "false"], str(expanded()))
    pg.click('#sbMain [data-grp="General Affairs"]')
    rec("B akordeon: boleh menutup semuanya", expanded() == ["false"] * 3, str(expanded()))
    # C awal tertutup, kecuali grup yang berisi halaman aktif
    pick("gr", "C")
    rec("C: grup berisi halaman aktif (GA, karena Pending Approvals) terbuka, lainnya tertutup", expanded() == ["false", "true", "false"], str(expanded()))
    pg.click('#sbMain [data-nav="dash"]'); pick("gr", "A"); pick("gr", "C")
    rec("C: semua grup tertutup saat halaman aktif (Dashboard) tidak punya grup", expanded() == ["false"] * 3, str(expanded()))
    pg.click('#sbMain [data-grp="General Affairs"]'); pg.click('#sbMain [data-nav="twr"]')
    rec("C: grup halaman aktif tetap terbuka", pg.get_attribute('#sbMain [data-grp="General Affairs"]', "aria-expanded") == "true")
    # D tanpa lipat
    pick("gr", "D")
    rec("D: tanpa tombol grup, judul grup berupa teks", pg.locator("#sbMain .grp-btn").count() == 0 and pg.locator("#sbMain .grp-label").count() == 3)
    rec("D: semua menu terlihat", pg.locator("#sbMain .item:visible").count() == 11, str(pg.locator("#sbMain .item:visible").count()))
    pick("gr", "A")
    # id unik
    dup = pg.evaluate("(() => { const m = {}; document.querySelectorAll('[id]').forEach(e => m[e.id] = (m[e.id]||0)+1); return Object.keys(m).filter(k => m[k] > 1); })()")
    rec("tidak ada id ganda", not dup, str(dup))

    # ---------- nada sidebar ----------
    load("")
    pick("m", "A")
    def sbbg(): return rgb(css("#sbMain", "background-color"))
    pick("sb", "B"); rec("sidebar B: gelap", lum(sbbg()) < 0.15, str(sbbg()))
    pick("sb", "C"); rec("sidebar C: terang dan bergaris kanan", lum(sbbg()) > 0.7 and css("#sbMain", "border-right-width") == "1px", f"{sbbg()} {css('#sbMain','border-right-width')}")
    brand = pg.evaluate("getComputedStyle(document.getElementById('app')).getPropertyValue('--brand').trim()")
    pick("sb", "D"); bg = sbbg()
    bh = tuple(int(brand[i:i+2], 16) for i in (1, 3, 5))
    rec("sidebar D: warna merek", all(abs(bg[i] - bh[i]) < 2 for i in range(3)), f"{bg} vs {bh}")
    pick("sb", "E"); rec("sidebar E: gelap mengambang (margin dan sudut)", css("#sbMain", "margin-left") == "10px" and css("#sbMain", "border-top-left-radius") != "0px" and lum(sbbg()) < 0.15)
    pick("sb", "F"); rec("sidebar F: terang mengambang", css("#sbMain", "margin-left") == "10px" and lum(sbbg()) > 0.7)
    pick("sb", "A"); pick("m", "C"); rec("sidebar A mengikuti nuansa C (terang)", lum(sbbg()) > 0.7)
    pick("m", "F"); bg = sbbg(); rec("sidebar A mengikuti nuansa F (merek)", all(abs(bg[i] - bh[i]) < 2 for i in range(3)))
    pick("m", "A")

    # ---------- penanda aktif ----------
    pg.click('#sbMain [data-nav="dash"]')
    act = '#sbMain .item[aria-current="page"]'
    rec("penanda A: ada garis kiri", css(act, "display", "::before") != "none")
    pick("mk", "B"); rec("penanda B: tanpa garis, ada latar", css(act, "display", "::before") == "none" and rgb(css(act, "background-color"))[3] > 0)
    pick("mk", "C"); rec("penanda C: tanpa latar, ada garis", rgb(css(act, "background-color"))[3] == 0 and css(act, "display", "::before") != "none")
    pick("mk", "D"); a = rgb(css(act, "background-color")); t = rgb(css(act, "color"))
    rec("penanda D: blok terbalik (latar terang, teks gelap)", lum(a) > 0.6 and lum(t) < 0.2, f"{a} {t}")
    pick("mk", "A")

    # ---------- header ----------
    hdr = lambda: rgb(css(".hdr", "background-color"))
    pick("hd", "B"); rec("header B: putih", lum(hdr()) > 0.95 and hdr()[3] == 1, str(hdr()))
    pick("hd", "C"); rec("header C: transparan", hdr()[3] == 0)
    pick("hd", "D"); h4 = hdr(); rec("header D: warna merek dan penanda brand", all(abs(h4[i] - bh[i]) < 2 for i in range(3)) and pg.evaluate("document.getElementById('app').dataset.hdt") == "brand")
    pick("hd", "A"); pick("m", "D"); rec("header A mengikuti nuansa D (merek)", pg.evaluate("document.getElementById('app').dataset.hdt") == "brand")
    pick("m", "A")

    # ---------- baris tabel ----------
    pg.click('#sbMain [data-nav="pending"]')
    trbg = lambda n: rgb(pg.evaluate("(n) => getComputedStyle(document.querySelectorAll('#viewList tbody tr')[n]).backgroundColor", n))
    pick("tb", "C"); rec("tabel C: baris genap berbeda dari ganjil (selang-seling)", trbg(1)[3] > 0 and trbg(0)[3] == 0, f"{trbg(0)} {trbg(1)}")
    pick("tb", "B"); rec("tabel B: tanpa selang-seling", trbg(1)[3] == 0)
    pick("tb", "D"); rec("tabel D: garis antar sel", css("#viewList tbody td", "border-right-width") == "1px")
    pick("tb", "E"); rec("tabel E: kartu per baris", css("#viewList table", "border-collapse") == "separate" and css("#viewList tbody td", "border-top-left-radius") != "0px")
    rec("tabel E: pembungkus tabel transparan", rgb(css("#viewList .card", "background-color"))[3] == 0)
    pick("tb", "A")
    for mood, expect in [("D", "zebra"), ("E", "grid"), ("G", "cards"), ("B", "lines")]:
        pick("m", mood); rec(f"tabel A ikut nuansa {mood} = {expect}", pg.evaluate("document.getElementById('app').dataset.tb") == expect)
    pick("m", "A")

    # ---------- tab, tombol, label, kolom, kepadatan ----------
    pg.click('#sbMain [data-nav="dash"]')
    seltab = "#dtab-main"
    pick("tab", "B"); a = rgb(css(seltab, "background-color")); rec("tab B: terpilih terisi warna merek", all(abs(a[i] - bh[i]) < 2 for i in range(3)), str(a))
    pick("tab", "C"); a = rgb(css(seltab, "background-color")); rec("tab C: terpilih berlatar tipis", a[3] > 0 and lum(a) > 0.6, str(a))
    pick("tab", "A"); rec("tab A: terpilih tanpa latar", rgb(css(seltab, "background-color"))[3] == 0)
    pg.click('#sbMain [data-nav="pending"]')
    pb = "#btnSetuju"
    pg.check('[data-row="1"]')
    pick("bt", "A"); a = rgb(css(pb, "background-color")); rec("tombol A: terisi merek", all(abs(a[i] - bh[i]) < 2 for i in range(3)), str(a))
    pick("bt", "B"); rec("tombol B: transparan bergaris 2px", rgb(css(pb, "background-color"))[3] == 0 and css(pb, "border-top-width") == "2px")
    pick("bt", "C"); a = rgb(css(pb, "background-color")); rec("tombol C: lembut", a[3] > 0 and lum(a) > 0.6, str(a))
    acc = pg.evaluate("getComputedStyle(document.getElementById('app')).getPropertyValue('--accent').trim()"); ah = tuple(int(acc[i:i+2], 16) for i in (1, 3, 5))
    pick("bt", "D"); a = rgb(css(pb, "background-color")); rec("tombol D: warna aksen", all(abs(a[i] - ah[i]) < 2 for i in range(3)), f"{a} vs {ah}")
    pg.uncheck('[data-row="1"]')
    pb_dis = rgb(css(pb, "background-color")); rec("tombol utama nonaktif tetap terlihat nonaktif pada semua gaya", lum(pb_dis) > 0.9 and pg.is_disabled(pb))
    pick("bt", "A")
    badge = "#viewList .badge"
    pick("bd", "B"); a = rgb(css(badge, "background-color")); rec("label B: isi tegas (teks terbalik)", lum(a) < 0.25 and lum(rgb(css(badge, "color"))) > 0.8, f"{a} {css(badge, 'color')}")
    pick("bd", "C"); rec("label C: bergaris tanpa latar", rgb(css(badge, "background-color"))[3] == 0 and css(badge, "border-top-width") == "1px")
    pick("bd", "D"); rec("label D: teks saja", rgb(css(badge, "background-color"))[3] == 0 and css(badge, "padding-left") == "0px")
    pick("bd", "A")
    pg.click('#sbMain [data-nav="doc"]')
    fld = "#f_doc_alasan"
    pick("fl", "B"); rec("kolom B: terisi, garis bawah 2px", css(fld, "border-bottom-width") == "2px" and rgb(css(fld, "border-top-color"))[3] == 0)
    pick("fl", "C"); rec("kolom C: garis bawah saja, tanpa sudut", css(fld, "border-bottom-width") == "2px" and css(fld, "border-top-left-radius") == "0px")
    pg.click("#fSubmit")
    rec("kolom C: galat tetap terlihat (garis bawah merah 3px)", css("#f_doc_jenis", "border-bottom-width") == "3px")
    pick("fl", "A")
    pg.click('#sbMain [data-nav="pending"]')
    pick("dn", "B"); b6 = css("#viewList tbody td", "padding-top")
    pick("dn", "D"); b15 = css("#viewList tbody td", "padding-top")
    rec("kepadatan B padat 6px dan D lapang 15px", b6 == "6px" and b15 == "15px", f"{b6} {b15}")
    pick("dn", "A")

    # ---------- katalog ----------
    pg.click('[data-vm="katalog"]')
    rec("katalog tampil, halaman lain tersembunyi", pg.is_visible("#viewCatalog") and pg.is_hidden("#viewDash") and pg.is_hidden("#viewList"))
    rec("katalog: judul menerima fokus", pg.evaluate("document.activeElement.id") == "catTitle")
    rec("katalog: 12 bagian komponen", pg.locator(".catsec").count() == 12, str(pg.locator(".catsec").count()))
    rec("katalog: tiap bagian punya syarat minimal (>=3 butir)", pg.evaluate("[...document.querySelectorAll('.catsec')].every(s => s.querySelectorAll('.rules li').length >= 3)"))
    rules_col = pg.evaluate("[...document.querySelectorAll('.rules li')].every(l => getComputedStyle(l).color === getComputedStyle(document.querySelector('.dsub')).color)")
    rec("katalog: daftar syarat berwarna sama dengan teks sekunder (bukan merah)", rules_col)
    rec("katalog: tanda bintang wajib tanpa jarak sisipan", pg.evaluate("[...document.querySelectorAll('.req')].every(e => parseFloat(getComputedStyle(e).paddingLeft) === 0)"))
    rec("katalog: tidak ada menu sidebar yang ditandai aktif", pg.locator("#sbMain .item[aria-current=page]").count() == 0)
    rec("katalog: tombol Katalog komponen tertekan", pg.get_attribute('[data-vm="katalog"]', "aria-pressed") == "true")
    pg.locator('#viewCatalog .btn.primary').first.click()
    rec("katalog: klik contoh tombol memberi penjelasan", pg.is_visible("#toast") and "contoh komponen" in pg.inner_text("#toast"))
    pg.click("#viewCatalog [data-cattab] >> nth=1")
    rec("katalog: tab contoh berpindah", pg.get_attribute("#viewCatalog [data-cattab] >> nth=1", "aria-selected") == "true")
    pg.click("#viewCatalog [data-catpg] >> nth=1")
    rec("katalog: pagination contoh berpindah", pg.get_attribute("#viewCatalog [data-catpg] >> nth=1", "aria-current") == "page")
    pg.click('#viewCatalog .grp-btn[aria-controls="cat-g2"]')
    rec("katalog: grup menu contoh bisa dibuka", pg.get_attribute('#viewCatalog .grp-btn[aria-controls="cat-g2"]', "aria-expanded") == "true" and pg.is_visible("#cat-g2"))
    rec("katalog: keadaan paksa tersedia (hover dan fokus)", pg.locator("#viewCatalog .f-hover").count() >= 2 and pg.locator("#viewCatalog .f-focus").count() >= 2)
    pg.screenshot(path=str(OUT / "catalog_probe.png"))
    dup = pg.evaluate("(() => { const m = {}; document.querySelectorAll('[id]').forEach(e => m[e.id] = (m[e.id]||0)+1); return Object.keys(m).filter(k => m[k] > 1); })()")
    rec("katalog: tidak ada id ganda", not dup, str(dup))
    pg.click('#sbMain [data-nav="dash"]')
    rec("katalog -> klik menu kembali ke halaman", pg.is_visible("#viewDash") and pg.is_hidden("#viewCatalog") and pg.get_attribute('[data-vm="halaman"]', "aria-pressed") == "true")
    pg.click('[data-vm="katalog"]'); pg.click('[data-vm="halaman"]')
    rec("tombol Halaman contoh kembali ke halaman terakhir", pg.is_visible("#viewDash") and pg.get_attribute('#sbMain [data-nav="dash"]', "aria-current") == "page")
    rec("tanpa error console (desktop)", not errs, "; ".join(errs[:3]))

    # ---------- HP ----------
    mm = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2).new_page()
    merr = []
    mm.on("pageerror", lambda e: merr.append(str(e))); mm.on("console", lambda x: merr.append(x.text) if x.type == "error" else None)
    mm.goto(PREVIEW + "#w=F&f=B&s=D&m=A&t=terang&gr=C"); mm.reload(); mm.wait_for_timeout(900)
    mm.click("#sheetBtn"); mm.wait_for_timeout(100)
    small = mm.evaluate("[...document.querySelectorAll('#sheet .grp-btn, #sheet .item')].filter(e => e.offsetParent).map(e => Math.round(e.getBoundingClientRect().height)).filter(h => h < 44)")
    rec("HP: tombol grup dan menu di panel geser >= 44px", not small, str(small))
    mm.click('#sheet [data-grp="Human Resource"]')
    rec("HP: grup di panel geser bisa dibuka", mm.get_attribute('#sheet [data-grp="Human Resource"]', "aria-expanded") == "true" and mm.is_visible('#sheet [data-nav="doc"]'))
    rec("HP: fokus tetap di tombol grup", mm.evaluate("document.activeElement.dataset.grp") == "Human Resource")
    mm.screenshot(path=str(OUT / "sheet_groups_mobile.png"))
    mm.click('#sheet [data-nav="doc"]'); mm.wait_for_timeout(100)
    rec("HP: memilih menu menutup panel dan membuka form", mm.is_hidden("#sheet") and mm.is_visible("#formTitle"))
    mm.click('[data-vm="katalog"]'); mm.wait_for_timeout(150)
    sw = mm.evaluate("document.documentElement.scrollWidth"); cw = mm.evaluate("document.documentElement.clientWidth")
    rec("HP: katalog tanpa overflow halaman", sw <= cw, f"{sw}/{cw}")
    small = mm.evaluate("""[...document.querySelectorAll('#viewCatalog button, #viewCatalog select, #viewCatalog input:not([type=checkbox]):not([type=radio]), #viewCatalog label.choice')]
        .filter(e => e.getClientRects().length && !e.closest('[hidden]')).map(e => [e.id || e.className, Math.round(e.getBoundingClientRect().height)]).filter(x => x[1] < 44)""")
    rec("HP: katalog target sentuh >= 44px", not small, json.dumps(small[:6]))
    mm.locator(".stage").screenshot(path=str(OUT / "catalog_mobile.png"))
    rec("tanpa error console (HP)", not merr, "; ".join(merr[:3]))
    b.close()

f = 0
for n, ok, note in log:
    if not ok: f += 1; print("FAIL " + n + (" | " + note if note else ""))
print(f"TOTAL: {len(log)} pemeriksaan, gagal: {f}")
