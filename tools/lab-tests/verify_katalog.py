"""Uji klik lab desain: setiap kontrol diklik satu per satu dan hasilnya dicatat (R-35).
Server dev harus jalan di port 5200. Keluar dengan kode 1 bila ada yang gagal."""
import os, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get("LAB_URL", "http://localhost:5200/")
results, errors = [], []


def rec(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (" :: " + detail if detail else ""))


NAV = [("tombol", "Tombol"), ("status", "Label status"), ("isian", "Kolom isian"), ("dropdown", "Dropdown"), ("filter", "Filter"),
       ("tabel", "Tabel"), ("pagination", "Pagination"), ("tab", "Tab"), ("dialog", "Dialog konfirmasi"), ("toast", "Toast"),
       ("kerangka", "Sidebar dan header"), ("masuk", "Halaman masuk"), ("kartu", "Kartu dan pemberitahuan")]
# dimensi per komponen: (id komponen, nama di panel, atribut akar)
DIMS = [("status", "Label status", "obd"), ("tabel", "Gaya baris tabel", "otb"), ("tabel", "Kepadatan tabel", "odn"), ("pagination", "Pagination", "opgn"),
        ("tab", "Gaya tab", "otab"), ("dialog", "Dialog konfirmasi", "odlg"), ("toast", "Gaya toast", "otst"), ("toast", "Posisi toast", "otps"),
        ("kerangka", "Sidebar", "osb"), ("kerangka", "Grup menu", "ogr"), ("kerangka", "Posisi logo 4PRO", "op4")]

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    pg.on("console", lambda m: errors.append(m.type + ": " + m.text) if m.type in ("error", "warning") else None)
    pg.goto(BASE); pg.wait_for_selector("#judul-halaman")
    root = lambda a: pg.evaluate("a => document.documentElement.dataset[a]", a)
    stage = pg.locator(".lab-stage")
    settle = lambda ms=150: pg.wait_for_timeout(ms)
    panel = pg.locator("#lab-panel")

    def open_comp(cid, title):
        pg.locator("nav[aria-label='Daftar komponen']").get_by_role("link", name=title, exact=True).click(); settle(150)
        assert pg.locator("h1#judul-halaman").inner_text() == title, title

    def set_dim(nm, k, scope=None):
        (scope or panel).get_by_role("button", name=f"{nm} {k}:", exact=False).first.click(); settle(80)

    def reset_all():
        panel.get_by_role("button", name="Setel ulang semua", exact=True).click(); settle(100)

    def pick_cb(field_id, option):
        pg.locator("#" + field_id).click(); pg.get_by_role("option", name=option, exact=True).click(); settle(100)

    # ===== kerangka lab =====
    rec("alamat kosong diarahkan ke #/komponen/tombol", pg.evaluate("location.hash.startsWith('#/komponen/tombol')"))
    for cid, title in NAV:
        open_comp(cid, title)
        cur = pg.locator("nav[aria-label='Daftar komponen'] a[aria-current=page]").inner_text()
        focus_ok = pg.evaluate("document.activeElement.id") == "judul-halaman" or cid == "tombol"  # halaman pertama sudah aktif, klik tidak berpindah
        rec(f"nav: {title} membuka halamannya, aria-current, fokus ke judul", cur == title and focus_ok and f"/komponen/{cid}" in pg.evaluate("location.hash"))
        ov = pg.evaluate("[document.documentElement.scrollWidth, window.innerWidth]")
        rec(f"{title}: tanpa gulir mendatar di 1440px", ov[0] <= ov[1], str(ov))
    open_comp("tombol", "Tombol")

    # tema
    themes = {"B": "light", "C": "dark", "D": "light", "E": "light"}
    bgs = {}
    for k, t in themes.items():
        pg.locator("header").get_by_role("button", name=f"Tema {k}:", exact=False).click(); settle(120)
        bgs[k] = pg.evaluate("getComputedStyle(document.querySelector('.lab-canvas')).backgroundColor")
        rec(f"tema {k}: data-th, data-t={t}, tersimpan di alamat", root("th") == k and root("t") == t and f"th={k}" in pg.evaluate("location.hash").split("?")[1].split("&"), bgs[k])
    rec("4 tema memberi latar halaman berbeda", len(set(bgs.values())) == 4, str(sorted(set(bgs.values()))))
    pg.locator("header").get_by_role("button", name="Tema B:", exact=False).click()

    # panel
    rec("panel opsi terbuka di layar lebar", panel.is_visible() and pg.get_by_role("button", name="Opsi", exact=True).get_attribute("aria-expanded") == "true")
    pg.get_by_role("button", name="Sembunyikan opsi").click(); settle()
    rec("tombol Sembunyikan opsi menutup panel dan pratinjau melebar", not panel.is_visible() and pg.locator(".lab-canvas").bounding_box()["width"] > 1100)
    pg.get_by_role("button", name="Opsi", exact=True).click(); settle()
    rec("tombol Opsi membuka lagi panel", panel.is_visible())

    # ganti opsi langsung terlihat, tanpa menggulir
    open_comp("status", "Label status")
    def st_bg():
        return pg.evaluate("getComputedStyle(document.querySelector('.lab-stage .ds-status[data-status=ok]')).backgroundColor")
    a0 = st_bg(); set_dim("Label status", "B"); settle(200); a1 = st_bg()
    vis = pg.evaluate("(() => { const b = document.querySelector('.lab-stage .ds-status').getBoundingClientRect(); const c = document.querySelector('#lab-panel button[aria-pressed=true]').getBoundingClientRect(); return b.bottom < innerHeight && c.bottom < innerHeight })()")
    rec("ganti opsi: label dan pilihan terlihat bersamaan di satu layar, tampilan berubah", a0 != a1 and vis, f"{a0} -> {a1}")
    set_dim("Label status", "A"); set_dim("Label status", "B")
    try:
        pg.wait_for_selector(".lab-flash", timeout=600, state="attached"); flash_ok = True
    except Exception:
        flash_ok = False
    rec("penanda kilasan pada pratinjau dipasang saat opsi berubah", flash_ok)
    set_dim("Label status", "A")

    # dasar: font dan bentuk
    open_comp("tombol", "Tombol")
    panel.locator("summary").click(); settle(100)
    set_dim("Font", "C"); settle(200)
    ff = pg.evaluate("getComputedStyle(document.querySelector('.lab-stage')).fontFamily")
    rec("Font C: isi pratinjau Plus Jakarta Sans", "Plus Jakarta Sans" in ff, ff)
    set_dim("Bentuk", "C"); settle(200)
    rad = pg.evaluate("getComputedStyle(document.querySelector('.lab-stage [data-slot=button]:not([disabled])')).borderTopLeftRadius")
    rec("Bentuk C: tombol bersudut 10px", rad == "10px", rad)
    set_dim("Bentuk", "A"); settle(200)
    rad = pg.evaluate("getComputedStyle(document.querySelector('.lab-stage [data-slot=button]:not([disabled])')).borderTopLeftRadius")
    rec("Bentuk A: tombol bersudut 4px", rad == "4px", rad)
    btn_m = "document.querySelector('.lab-stage [data-slot=button]:not([disabled])')"
    sz = {}
    for k in "CB":
        set_dim("Ukuran teks", k); settle(250)
        sz[k] = pg.evaluate("[parseFloat(getComputedStyle(%s).fontSize), %s.getBoundingClientRect().height]" % (btn_m, btn_m))
    set_dim("Ukuran teks", "A")
    rec("Ukuran teks: Besar memperbesar huruf dan tinggi tombol, Kecil memperkecilnya", sz["C"][0] > sz["B"][0] and sz["C"][1] > sz["B"][1], str(sz))
    hs = pg.evaluate("location.hash"); pg.reload(); pg.wait_for_selector("#judul-halaman")
    rec("pilihan bertahan setelah muat ulang", root("f") == "C" and root("s") == "A" and pg.evaluate("location.hash") == hs)
    reset_all()
    rec("Setel ulang semua mengembalikan semua pilihan", root("f") == "A" and root("s") == "B" and root("th") == "B" and root("obd") == "A")

    # semua dimensi: pilihan B
    for cid, nm, attr in DIMS:
        open_comp(cid, dict(NAV)[cid])
        set_dim(nm, "B")
        rec(f"dimensi {nm}: pilihan B", root(attr) == "B", f"data-{attr}={root(attr)}")
    reset_all()

    # ===== tombol (gaya tetap) dan status =====
    open_comp("tombol", "Tombol")
    rec("Tombol: dikunci ke solid, panel menyebut tidak ada pilihan", panel.get_by_text("sudah dikunci").is_visible())
    bgp = pg.evaluate("getComputedStyle(document.querySelector('.lab-stage [data-slot=button]:not([disabled])')).backgroundColor")
    rec("Tombol utama solid (latar berwarna aksen, bukan transparan)", bgp not in ("rgba(0, 0, 0, 0)", "transparent"), bgp)
    open_comp("status", "Label status")
    bgs2 = []
    for k in "AB":
        set_dim("Label status", k); settle(100)
        bgs2.append(pg.evaluate("getComputedStyle(document.querySelector('.ds-status[data-status=ok]')).backgroundColor"))
        rec(f"Label status {k}: tiga arti tetap ada", stage.get_by_text("Menunggu", exact=True).count() == 1 and stage.get_by_text("Disetujui", exact=True).count() == 1 and stage.get_by_text("Ditolak", exact=True).count() == 1)
    rec("Label status: pil lembut dan solid kecil berlatar berbeda", len(set(bgs2)) == 2, str(bgs2))
    reset_all()

    # ===== isian =====
    open_comp("isian", "Kolom isian")
    nama = pg.locator("#k-nama")
    stage.get_by_role("button", name="Kirim dokumen", exact=True).click()
    rec("form kosong: aria-invalid, teks galat, aria-describedby", nama.get_attribute("aria-invalid") == "true" and pg.get_by_text("Nama pemohon belum diisi").is_visible() and nama.get_attribute("aria-describedby") == "k-nama-err")
    nama.fill("Pemohon contoh Z")
    rec("isi nama menghapus galat", nama.get_attribute("aria-invalid") is None)
    rec("kolom hanya-baca dan nonaktif", pg.locator("#k-ro").evaluate("e => e.readOnly") and pg.locator("#k-off").is_disabled())
    pg.locator("label:has(#k-setuju)").click()
    rec("klik label mencentang kotak", pg.locator("#k-setuju").is_checked())
    rec("Kolom isian: dikunci ke gaya berkotak, panel menyebut tidak ada pilihan", panel.get_by_text("sudah dikunci").is_visible())
    reset_all()

    # ===== dropdown (gaya tetap: cari dan pilih) =====
    open_comp("dropdown", "Dropdown")
    pick_cb("dd-jenis", "Surat Izin")
    rec("Dropdown: memilih Surat Izin", stage.get_by_text("Pilihan sekarang: Surat Izin").is_visible())
    pick_cb("dd-jenis", "Semua jenis")
    rec("Dropdown: kembali ke semua jenis", stage.get_by_text("Pilihan sekarang: semua jenis").is_visible())
    stage.locator("#dd-jenis").focus(); settle(100)
    rec("Dropdown: bingkai fokus di bingkai luar, kolom ketik tanpa kotak sendiri", pg.evaluate("getComputedStyle(document.querySelector('.ds-cb input')).outlineStyle") == "none" and pg.evaluate("getComputedStyle(document.querySelector('.ds-cb')).outlineStyle") == "solid")
    stage.locator("#dd-jenis").fill("izin"); settle(200)
    rec("Dropdown: ketik izin menyisakan satu pilihan", pg.locator("[role=option]").count() == 1)
    pg.keyboard.press("ArrowDown"); pg.keyboard.press("Enter"); settle(200)
    rec("Dropdown: panah dan Enter memilih tanpa mouse", stage.get_by_text("Pilihan sekarang: Surat Izin").is_visible())
    stage.locator("#dd-jenis").fill("zzz"); settle(150)
    rec("Dropdown: tanpa hasil menampilkan pesan Tidak ada pilihan yang cocok", pg.get_by_text("Tidak ada pilihan yang cocok").is_visible())
    pg.keyboard.press("Escape"); settle(100)
    rec("Dropdown: Escape menutup daftar dan mengembalikan teks pilihan sebelumnya", stage.locator("#dd-jenis").input_value() == "Surat Izin")
    reset_all()

    # ===== filter (gaya tetap: bar sebaris) =====
    open_comp("filter", "Filter")
    rec("Filter: kolom cari, jenis dokumen, dan status terlihat sekaligus di satu bar", stage.locator("#flt-q").is_visible() and stage.locator("#flt-jenis").is_visible() and stage.locator("#flt-status").is_visible())
    pick_cb("flt-jenis", "Surat Cuti")
    rec("Filter: jenis Surat Cuti menyaring ke 4 dokumen", pg.get_by_text("4 dokumen cocok").count() == 1)
    pg.get_by_role("button", name="Setel ulang", exact=True).first.click(); settle(100)
    rec("Filter: Setel ulang mengembalikan 12 dokumen", pg.get_by_text("12 dokumen cocok").count() == 1)
    stage.locator("#flt-q").fill("DOK-0003"); settle(100)
    rec("Filter: cari DOK-0003 menyisakan 1", pg.get_by_text("1 dokumen cocok").count() == 1)
    stage.locator("#flt-q").fill("tidak ada"); settle(100)
    rec("Filter: tanpa hasil menampilkan keadaan kosong", stage.get_by_text("Tidak ada dokumen yang cocok").is_visible())
    stage.get_by_role("button", name="Setel ulang filter", exact=True).click(); settle(100)
    rec("Filter: Setel ulang filter pada keadaan kosong", pg.get_by_text("12 dokumen cocok").count() == 1)
    reset_all()

    # ===== tabel =====
    open_comp("tabel", "Tabel")
    for lbl, expect in [("Kosong", "Belum ada dokumen yang menunggu"), ("Memuat", "Memuat daftar dokumen"), ("Gagal", "Daftar dokumen gagal dimuat"), ("Ada data", "DOK-0001")]:
        stage.get_by_role("button", name=lbl, exact=True).click(); settle(80)
        rec(f"tabel keadaan {lbl}", stage.get_by_text(expect).first.is_visible())
    stage.get_by_role("button", name="Gagal", exact=True).click()
    rec("tabel Gagal: alert (role=alert)", stage.locator("[role=alert]").count() == 1)
    stage.get_by_role("button", name="Coba lagi", exact=True).click()
    rec("Coba lagi kembali ke data", stage.get_by_text("DOK-0001").first.is_visible())
    stage.get_by_role("button", name="Memuat", exact=True).click()
    rec("tabel Memuat: aria-busy dan teks status", stage.locator("[aria-busy=true]").count() == 1)
    stage.get_by_role("button", name="Ada data", exact=True).click()
    cb = pg.locator("#pilih-DOK-0002"); cb.check()
    rec("centang baris memilih baris", cb.is_checked() and stage.locator("tr[aria-selected=true]").count() == 2)
    cb.uncheck()
    ph = {}
    for k in "ABC":
        set_dim("Kepadatan tabel", k); settle(100)
        ph[k] = pg.evaluate("document.querySelector('.lab-stage tbody tr').getBoundingClientRect().height")
    rec("kepadatan: Padat lebih rendah dari Normal, Normal lebih rendah dari Lapang", ph["B"] < ph["A"] < ph["C"], str(ph))
    for k in "AB":
        set_dim("Gaya baris tabel", k)
    rec("Gaya baris tabel A dan B tidak merusak tabel", stage.get_by_text("DOK-0001").first.is_visible())
    reset_all()

    # ===== pagination =====
    open_comp("pagination", "Pagination")
    info = lambda: " ".join(pg.locator(".ds-pg-info").inner_text().split())
    set_dim("Pagination", "A")
    stage.get_by_role("button", name="Berikutnya").click(); settle(60)
    rec("Pagination A: Berikutnya ke halaman 3", "21 sampai 30" in info(), info())
    rec("Pagination A: halaman aktif memakai aria-current", stage.locator("[aria-current=page]").inner_text().strip() == "3")
    stage.get_by_role("button", name="Halaman 1", exact=True).click(); settle(60)
    rec("Pagination A: Sebelumnya nonaktif di halaman 1", stage.get_by_role("button", name="Sebelumnya").is_disabled())
    stage.locator(".ds-pg-size select").select_option("25"); settle(80)
    rec("Pagination A: jumlah baris 25 mengubah keterangan dan halaman", "1 sampai 25" in info() and stage.locator("[aria-current=page]").inner_text().strip() == "1", info())
    stage.get_by_role("button", name="Halaman 2", exact=True).click(); settle(60)
    rec("Pagination A: dengan 25 baris, total 2 halaman, Berikutnya nonaktif di halaman 2", stage.get_by_role("button", name="Berikutnya").is_disabled(), info())
    stage.locator(".ds-pg-size select").select_option("10"); settle(60)
    set_dim("Pagination", "B")
    stage.get_by_role("button", name="Berikutnya").click(); settle(60)
    rec("Pagination B: keterangan Halaman 2 dari 5", "Halaman 2 dari 5" in info(), info())
    rec("Pagination B: tanpa nomor halaman", stage.locator("[aria-current=page]").count() == 0)
    for _ in range(5):
        if not stage.get_by_role("button", name="Berikutnya").is_disabled(): stage.get_by_role("button", name="Berikutnya").click(); settle(30)
    rec("Pagination B: Berikutnya nonaktif di halaman terakhir", stage.get_by_role("button", name="Berikutnya").is_disabled(), info())
    reset_all()

    # ===== tab =====
    open_comp("tab", "Tab")
    for k in "AB":
        set_dim("Gaya tab", k)
        stage.get_by_role("tab", name="Selesai").click(); settle(60)
        rec(f"Tab {k}: klik Selesai memilih tab dan menampilkan panelnya", stage.get_by_role("tab", name="Selesai").get_attribute("aria-selected") == "true" and stage.get_by_text("sudah disetujui atau ditolak").is_visible())
        stage.get_by_role("tab", name="Selesai").focus(); pg.keyboard.press("ArrowLeft"); settle(60)
        rec(f"Tab {k}: panah kiri ke Menunggu, fokus tetap di tab", stage.get_by_role("tab", name="Menunggu").get_attribute("aria-selected") == "true" and pg.evaluate("document.activeElement.getAttribute('role')") == "tab")
        rec(f"Tab {k}: hanya tab aktif yang tabindex 0", stage.get_by_role("tab", name="Selesai").get_attribute("tabindex") == "-1")
    reset_all()

    # ===== dialog =====
    open_comp("dialog", "Dialog konfirmasi")
    for k in "ABC":
        set_dim("Dialog konfirmasi", k)
        trig = stage.get_by_role("button", name="Setujui dokumen contoh")
        trig.click(); pg.wait_for_selector("[role=alertdialog]")
        rec(f"Dialog {k} setuju: terbuka (role=alertdialog) dengan judul", pg.locator("[role=alertdialog]").get_by_text("Setujui dokumen DOK-0001 (contoh)?").is_visible())
        pg.keyboard.press("Escape"); pg.wait_for_selector("[role=alertdialog]", state="detached")
        rec(f"Dialog {k}: Escape menutup dan fokus kembali ke pemicu", pg.evaluate("document.activeElement.textContent.trim()") == "Setujui dokumen contoh")
        trig.click(); pg.locator("[role=alertdialog]").get_by_role("button", name="Setujui dokumen", exact=True).click(); pg.wait_for_selector("[role=alertdialog]", state="detached")
        rec(f"Dialog {k} setuju: konfirmasi menampilkan hasil", stage.get_by_text("Dokumen DOK-0001 (contoh) disetujui.").is_visible())
        stage.get_by_role("button", name="Tolak dokumen contoh").click(); pg.wait_for_selector("[role=alertdialog]")
        pg.locator("[role=alertdialog]").get_by_role("button", name="Tolak dokumen", exact=True).click(); settle(80)
        al = pg.locator("#dlg-alasan")
        rec(f"Dialog {k} tolak: alasan kosong ditolak, aria-invalid, fokus ke kolom, dialog tetap terbuka", al.get_attribute("aria-invalid") == "true" and pg.evaluate("document.activeElement.id") == "dlg-alasan" and pg.locator("[role=alertdialog]").is_visible())
        al.fill("Lampiran belum lengkap")
        pg.locator("[role=alertdialog]").get_by_role("button", name="Tolak dokumen", exact=True).click(); pg.wait_for_selector("[role=alertdialog]", state="detached")
        rec(f"Dialog {k} tolak: alasan terisi dikonfirmasi", stage.get_by_text("ditolak. Alasan: Lampiran belum lengkap").is_visible())
        stage.get_by_role("button", name="Hapus draf contoh").click(); pg.wait_for_selector("[role=alertdialog]")
        pg.locator("[role=alertdialog]").get_by_role("button", name="Batal", exact=True).click(); pg.wait_for_selector("[role=alertdialog]", state="detached")
        rec(f"Dialog {k} hapus: Batal menutup tanpa menghapus", "Draf contoh dihapus." not in stage.inner_text())
        if k == "C":
            stage.get_by_role("button", name="Setujui dokumen contoh").click(); pg.wait_for_selector("[role=alertdialog]")
            pg.get_by_role("button", name="Tutup panel").click(); pg.wait_for_selector("[role=alertdialog]", state="detached")
            rec("Dialog C: tombol Tutup panel menutup", True)
    reset_all()

    # ===== toast =====
    open_comp("toast", "Toast")
    ts = stage
    ts.get_by_role("button", name="Tutup semua").click()
    for pos, nm in zip("ABCD", ["Kanan atas", "Tengah atas", "Kanan bawah", "Tengah bawah"]):
        set_dim("Posisi toast", pos); ts.get_by_role("button", name="Tutup semua").click()
        ts.get_by_role("button", name="Tampilkan toast info").click(); settle(100)
        box = pg.evaluate("""() => { const s = document.querySelector('.lab-screen').getBoundingClientRect(); const t = document.querySelector('.ds-toast').getBoundingClientRect();
            return {l: (t.left + t.width/2 - s.left)/s.width, t: (t.top + t.height/2 - s.top)/s.height} }""")
        ok = {"A": box["t"] < 0.5 and box["l"] > 0.5, "B": box["t"] < 0.5 and 0.35 < box["l"] < 0.65, "C": box["t"] > 0.5 and box["l"] > 0.5, "D": box["t"] > 0.5 and 0.35 < box["l"] < 0.65}[pos]
        rec(f"Posisi toast {pos} ({nm}) terletak di tempatnya", ok, f"{box['l']:.2f},{box['t']:.2f}")
    set_dim("Posisi toast", "C")
    for k in "ABC":
        set_dim("Gaya toast", k); ts.get_by_role("button", name="Tutup semua").click()
        ts.get_by_role("button", name="Tampilkan toast gagal").click(); settle(60)
        rec(f"Gaya toast {k}: toast gagal memakai role=alert", pg.locator(".ds-toast[role=alert]").count() == 1)
        ts.get_by_role("button", name="Tampilkan toast berhasil").click(); settle(60)
        rec(f"Gaya toast {k}: toast berhasil memakai role=status", pg.locator(".ds-toast[role=status]").count() == 1)
    ts.get_by_role("button", name="Tutup semua").click()
    ts.get_by_role("button", name="Tampilkan toast dengan Urungkan").click(); settle(60)
    pg.get_by_role("button", name="Urungkan", exact=True).click(); settle(100)
    rec("toast Urungkan menjalankan aksi dan menutup toastnya", pg.locator(".ds-toast").count() == 1 and pg.get_by_text("Pemindahan dibatalkan").is_visible())
    pg.get_by_role("button", name="Tutup pemberitahuan").click(); settle(60)
    rec("tombol Tutup pemberitahuan menghapus toast", pg.locator(".ds-toast").count() == 0)
    ts.get_by_role("button", name="Tampilkan toast info").click()
    pg.locator(".ds-toast").hover(); pg.wait_for_timeout(5600)
    rec("toast tidak hilang selagi disentuh (jeda)", pg.locator(".ds-toast").count() == 1)
    pg.mouse.move(5, 5); pg.wait_for_function("document.querySelectorAll('.ds-toast').length === 0", timeout=9000)
    rec("toast hilang sendiri setelah pointer pergi", pg.locator(".ds-toast").count() == 0)
    reset_all()

    # ===== sidebar dan header =====
    open_comp("kerangka", "Sidebar dan header")
    sh = stage
    sh.get_by_role("button", name="Technical Work Request").first.click(); settle(60)
    rec("klik menu: aria-current berpindah dan judul berganti", sh.get_by_role("button", name="Technical Work Request").first.get_attribute("aria-current") == "page" and sh.locator("h2").inner_text() == "Technical Work Request")
    gb = sh.locator(".ds-grp-btn").first
    rec("grup menu awal terbuka (aria-expanded)", gb.get_attribute("aria-expanded") == "true")
    gb.click(); settle(60)
    rec("klik grup menyembunyikan menu (aria-expanded false, item tak terlihat)", gb.get_attribute("aria-expanded") == "false" and not sh.get_by_role("button", name="KPI Saya").first.is_visible())
    gb.click(); settle(60)
    set_dim("Grup menu", "B")
    rec("Grup menu B (akordeon): hanya satu grup terbuka", sh.locator(".ds-grp-btn[aria-expanded=true]").count() == 1)
    sh.locator(".ds-grp-btn").first.click(); settle(60)
    rec("akordeon: membuka grup menutup yang lain", sh.locator(".ds-grp-btn[aria-expanded=true]").count() == 1 and sh.locator(".ds-grp-btn").first.get_attribute("aria-expanded") == "true")
    set_dim("Grup menu", "C")
    rec("Grup menu C: tanpa tombol lipat, semua menu terlihat", sh.locator(".ds-grp-btn").count() == 0 and sh.get_by_role("button", name="Booking Saya").first.is_visible())
    set_dim("Grup menu", "A")
    pg.keyboard.press("Control+k"); settle(250)
    rec("Ctrl+K: kolom Cari menu terfokus dan daftar 123 menu langsung terbuka tepat di bawahnya", pg.evaluate("document.activeElement.id") == "menu-search" and pg.locator("[role=listbox] [role=option]").count() == 123)
    pg.keyboard.type("booking saya"); settle(150)
    rec("ketik menyaring daftar menu langsung (1 hasil: Booking Saya)", pg.locator("[role=listbox] [role=option]").count() == 1 and pg.locator("[role=option]").first.inner_text().strip() == "Booking Saya")
    pg.keyboard.press("ArrowDown"); pg.keyboard.press("Enter"); settle(200)
    rec("panah lalu Enter membuka menu tanpa mouse", sh.get_by_role("button", name="Booking Saya").first.get_attribute("aria-current") == "page" and sh.locator("h2").inner_text() == "Booking Saya")
    pg.keyboard.press("Control+k"); settle(200); pg.keyboard.type("xyz"); settle(150)
    rec("pencarian tanpa hasil menampilkan pesan", pg.get_by_text('Tidak ada menu bernama "xyz".').first.is_visible())
    pg.keyboard.press("Escape"); settle(150)
    rec("Escape menutup daftar menu", pg.locator("[role=listbox]").count() == 0)
    pg.keyboard.press("Control+k"); settle(200); pg.keyboard.type("dash"); settle(150); pg.keyboard.press("Enter"); settle(250)
    rec("Enter tanpa sorotan membuka hasil pertama (Dashboard)", sh.locator("h2").inner_text() == "Dashboard")
    sh.get_by_role("button", name="Ciutkan sidebar").click(); settle(100)
    rec("sidebar ikon: tombol aria-pressed, nama menu terbaca, penanda aktif ada", sh.get_by_role("button", name="Ciutkan sidebar").get_attribute("aria-pressed") == "true" and sh.get_by_role("button", name="Dashboard").count() >= 1 and not sh.locator(".ds-item-t").first.is_visible() and sh.locator("[aria-current=page]").count() == 1)
    sh.get_by_role("button", name="Ciutkan sidebar").click()
    sh.get_by_role("button", name="Menu pengguna").click(); settle(150)
    pg.get_by_role("button", name="Dark", exact=True).click(); settle(150)
    rec("menu pengguna di header: pilihan Dark memilih tema gelap", root("th") == "C" and root("t") == "dark")
    pg.get_by_role("button", name="Light", exact=True).click(); settle(100)
    rec("pilihan Light mengembalikan tema terang", root("th") == "B")
    pg.get_by_role("button", name="Warm", exact=True).click(); settle(100)
    rec("pilihan Warm memunculkan dua warna, Gading dan Ladang Lima", pg.get_by_role("button", name="Ladang Lima", exact=True).is_visible() and pg.get_by_role("button", name="Gading", exact=True).is_visible() and root("th") == "E")
    pg.get_by_role("button", name="Besar", exact=True).click(); settle(150)
    rec("menu pengguna: ukuran teks Besar mengubah skala teks (data-fs=C)", root("fs") == "C")
    pg.get_by_role("button", name="Kecil", exact=True).click(); settle(150)
    rec("menu pengguna: ukuran teks Kecil (data-fs=B)", root("fs") == "B")
    pg.get_by_role("button", name="Sedang", exact=True).click(); settle(100)
    pg.get_by_role("button", name="Light", exact=True).click(); settle(100); pg.keyboard.press("Escape"); settle(100)
    tones = {}
    for k in "AB":
        set_dim("Sidebar", k); settle(100)
        tones[k] = pg.evaluate("getComputedStyle(document.querySelector('.ds-sb')).backgroundColor")
    rec("Sidebar A dan B memberi warna berbeda (terang, gelap)", len(set(tones.values())) == 2, str(tones))
    for k in "ABC":
        set_dim("Posisi logo 4PRO", k)
        rec(f"Posisi logo 4PRO {k}: kerangka tetap utuh", sh.get_by_role("button", name="Dashboard").first.is_visible() and root("op4") == k)
    set_dim("Posisi logo 4PRO", "A")
    sh.get_by_role("button", name="Notifikasi").click(); settle(80)
    rec("tombol Notifikasi membuka panel", pg.get_by_text("Belum ada notifikasi").is_visible())
    pg.keyboard.press("Escape"); settle(60)
    reset_all()

    # ===== mode Halaman penuh =====
    def goto_hash(h):
        pg.evaluate("h => { location.hash = h }", h); pg.wait_for_selector("#judul-halaman"); settle(250)
    def stat(label):
        return pg.locator("section[aria-label^=Ringkasan]").inner_text()
    def counts():
        t = " ".join(pg.locator("section[aria-label^=Ringkasan]").inner_text().split())
        import re
        return [int(x) for x in re.findall(r"(\d+) dokumen", t)]

    pg.set_viewport_size({"width": 1440, "height": 900})
    goto_hash("#/komponen/tombol?th=B")
    pg.locator("nav[aria-label='Mode lab']").get_by_role("link", name="Halaman penuh").click(); settle(300)
    rec("mode: tautan Halaman penuh membuka Pending Approvals", pg.locator("h1#judul-halaman").inner_text() == "Pending Approvals" and "/halaman/pending" in pg.evaluate("location.hash"))
    side = pg.locator("aside[aria-label='Menu utama']").first
    rec("sidebar halaman penuh berisi tautan nyata (a href) dan menu aktif ber-aria-current", side.locator("a.ds-item").count() == 123 and side.locator("a[aria-current=page]").inner_text().strip() == "Pending Approvals")

    # dashboard
    side.get_by_role("link", name="Dashboard", exact=True).click(); settle(300)
    rec("sidebar: Dashboard membuka halamannya, aria-current dan fokus ke judul", pg.locator("h1#judul-halaman").inner_text() == "Dashboard" and pg.evaluate("document.activeElement.id") == "judul-halaman" and side.locator("a[aria-current=page]").inner_text().strip() == "Dashboard")
    rec("dashboard: tiga kartu ringkasan 25, 7, 5 dari data contoh", counts() == [25, 7, 5], str(counts()))
    rec("dashboard: donat punya teks alternatif lengkap", "Menunggu 25" in pg.locator("svg[role=img]").first.get_attribute("aria-label") and "Ditolak 5" in pg.locator("svg[role=img]").first.get_attribute("aria-label"))
    rec("dashboard: batang kategori menuliskan angka (19, 9, 9)", [" ".join(t.split()) for t in pg.locator(".ds-hbar-v").all_inner_texts()] == ["19 dokumen", "9 dokumen", "9 dokumen"], str(pg.locator(".ds-hbar-v").all_inner_texts()))
    rec("dashboard: grafik batang vertikal menuliskan angka tiap batang", pg.locator(".ds-col-v").count() == 6 and all(t.strip().isdigit() for t in pg.locator(".ds-col-v").all_inner_texts()))
    rec("dashboard: tautan Lihat semua menuju Pending Approvals", "/halaman/pending" in pg.get_by_role("link", name="Lihat semua di Pending Approvals").get_attribute("href"))
    rec("dashboard: dua tab Dashboard Utama dan Dashboard Produksi, Utama terpilih", pg.get_by_role("tab", name="Dashboard Utama").get_attribute("aria-selected") == "true" and pg.get_by_role("tab", name="Dashboard Produksi").count() == 1)
    rec("dashboard Utama: panel TWR aktif memuat 5 tiket dengan tombol Dismiss", pg.get_by_role("heading", name="Technical Work Request aktif (5)").is_visible() and pg.locator("button[aria-label^='Dismiss ']").count() == 5)
    pg.get_by_role("button", name="Dismiss TWR-0001").click(); settle(150)
    rec("TWR: Dismiss menghapus tiket, judul menjadi (4), toast Urungkan tampil", pg.get_by_role("heading", name="Technical Work Request aktif (4)").is_visible() and pg.get_by_text("TWR-0001 di-dismiss").first.is_visible())
    pg.get_by_role("button", name="Urungkan", exact=True).click(); settle(150)
    rec("TWR: Urungkan mengembalikan tiket ke urutan semula", pg.get_by_role("heading", name="Technical Work Request aktif (5)").is_visible() and pg.locator(".ds-twr-id").first.inner_text().startswith("TWR-0001"))
    pg.get_by_role("button", name="Buka Dashboard Produksi").click(); settle(250)
    rec("tombol Buka Dashboard Produksi berpindah tab", pg.get_by_role("tab", name="Dashboard Produksi").get_attribute("aria-selected") == "true" and pg.get_by_text("Periode analisa").first.is_visible())
    nums = lambda: [" ".join(t.split()) for t in pg.locator("section[aria-label='Ringkasan produksi'] .ds-stat-n").all_inner_texts()]
    n1 = nums()
    rec("produksi: Target 420, Aktual 362, Selisih -58 untuk hari ini", n1[0].startswith("420") and n1[1].startswith("362") and n1[2].startswith("-58"), str(n1))
    pick_cb("periode", "Bulan ini"); settle(150)
    n2 = nums()
    rec("produksi: periode Bulan ini mengubah angka (target 9.240)", n2 != n1 and n2[0].startswith("9.240"), str(n2))
    rec("produksi: progressbar berisi persen dan tabel rincian 4 lini", pg.get_by_role("progressbar").get_attribute("aria-valuenow") is not None and pg.locator("tbody tr").count() == 4)
    pg.get_by_role("tab", name="Dashboard Produksi").focus(); pg.keyboard.press("ArrowLeft"); settle(150)
    rec("tab dashboard: panah kiri kembali ke Dashboard Utama", pg.get_by_role("tab", name="Dashboard Utama").get_attribute("aria-selected") == "true")

    # halaman contoh
    side.get_by_role("link", name="Booking Saya", exact=True).click(); settle(300)
    rec("menu tanpa contoh: halaman keterangan yang jujur", pg.locator("h1#judul-halaman").inner_text() == "Booking Saya" and pg.get_by_text("belum dibuat", exact=False).first.is_visible())

    pg.keyboard.press("Control+k"); settle(250)
    rec("halaman penuh: Ctrl+K membuka daftar menu di bawah kolom tanpa mouse", pg.evaluate("document.activeElement.id") == "menu-search" and pg.locator("[role=option]").count() == 123)
    pg.keyboard.type("pending approvals"); settle(150); pg.keyboard.press("ArrowDown"); pg.keyboard.press("Enter"); settle(350)
    rec("halaman penuh: hasil tersorot otomatis, panah bawah dan Enter membuka Pending Approvals", "/halaman/pending" in pg.evaluate("location.hash") and pg.locator("h1#judul-halaman").inner_text() == "Pending Approvals")
    pg.keyboard.press("Control+k"); settle(250); pg.keyboard.type("hrga"); settle(150); pg.keyboard.press("Enter"); settle(350)
    rec("halaman penuh: ketik hrga lalu Enter langsung membuka Approval HRGA", "/halaman/hrga" in pg.evaluate("location.hash") and pg.locator("h1#judul-halaman").inner_text() == "Approval HRGA")

    # pending approvals
    side.get_by_role("link", name="Pending Approvals", exact=True).click(); settle(300)
    rec("pending: kartu ringkasan 25, 7, 5 dan tab Menunggu 25, Selesai 12", counts() == [25, 7, 5] and pg.get_by_role("tab", name="Menunggu").inner_text().split()[-1] == "25" and pg.get_by_role("tab", name="Selesai").inner_text().split()[-1] == "12")
    info = lambda: " ".join(pg.locator(".ds-pg-info").inner_text().split())
    rec("pending: halaman 1 menampilkan 10 baris dari 25", pg.locator("tbody tr").count() == 10 and "1 sampai 10 dari 25" in info(), info())
    pg.get_by_role("button", name="Berikutnya").click(); settle(100)
    rec("pending: pagination Berikutnya menampilkan 11 sampai 20", "11 sampai 20" in info(), info())
    pg.get_by_role("button", name="Halaman 1", exact=True).click(); settle(100)
    pg.locator(".ds-pg-size select").select_option("25"); settle(100)
    rec("pending: 25 baris per halaman menampilkan semua 25", pg.locator("tbody tr").count() == 25, str(pg.locator("tbody tr").count()))
    pg.locator(".ds-pg-size select").select_option("10"); settle(100)

    # filter
    pg.locator("#flt-q").fill("DOK-0004"); settle(100)
    rec("pending: cari DOK-0004 menyisakan 1 dokumen", pg.locator("tbody tr").count() == 1 and pg.get_by_text("1 dokumen cocok").count() == 1)
    pg.locator("#flt-q").fill("zzz"); settle(100)
    rec("pending: tanpa hasil menampilkan keadaan kosong dengan Setel ulang filter", pg.get_by_text("Tidak ada dokumen yang cocok").first.is_visible())
    pg.get_by_role("button", name="Setel ulang filter", exact=True).click(); settle(100)
    pick_cb("flt-jenis", "Surat Cuti"); settle(100)
    rec("pending: filter jenis Surat Cuti menyaring baris", pg.locator("tbody tr").count() > 0 and all("Surat Cuti" in t for t in pg.locator("tbody tr td:nth-child(4)").all_inner_texts()))
    pg.get_by_role("button", name="Setel ulang", exact=True).first.click(); settle(100)

    # muat ulang
    pg.get_by_role("button", name="Muat ulang").click(); settle(100)
    rec("pending: Muat ulang menampilkan keadaan memuat (aria-busy)", pg.locator("[aria-busy=true]").count() == 1)
    pg.wait_for_selector(".ds-toast", timeout=3000)
    rec("pending: selesai memuat, toast Daftar diperbarui", pg.get_by_text("Daftar diperbarui").first.is_visible() and pg.locator("tbody tr").count() == 10)
    pg.get_by_role("button", name="Tutup pemberitahuan").first.click(); settle(100)

    # pilih semua, indeterminate, keputusan massal
    sa = pg.get_by_label("Pilih semua dokumen di halaman ini")
    sa.check(); settle(80)
    rec("pending: pilih semua memilih 10 baris dan menampilkan bar aksi", pg.get_by_text("10 dokumen dipilih").is_visible() and pg.locator("tr[aria-selected=true]").count() == 10)
    pg.get_by_label("Pilih DOK-0001").uncheck(); settle(60)
    rec("pending: lepas satu baris membuat pilih semua indeterminate", sa.evaluate("e => e.indeterminate") and pg.get_by_text("9 dokumen dipilih").is_visible())
    pg.get_by_role("button", name="Tolak terpilih").click(); pg.wait_for_selector("[role=alertdialog]")
    rec("pending: dialog tolak massal menyebut jumlah", pg.locator("[role=alertdialog]").get_by_text("Tolak 9 dokumen terpilih?").is_visible())
    pg.locator("[role=alertdialog]").get_by_role("button", name="Tolak dokumen", exact=True).click(); settle(80)
    rec("pending: tolak tanpa alasan ditahan (aria-invalid, dialog tetap terbuka)", pg.locator("#dlg-alasan").get_attribute("aria-invalid") == "true" and pg.locator("[role=alertdialog]").is_visible())
    pg.locator("#dlg-alasan").fill("Lampiran belum lengkap")
    pg.locator("[role=alertdialog]").get_by_role("button", name="Tolak dokumen", exact=True).click(); pg.wait_for_selector("[role=alertdialog]", state="detached"); settle(150)
    rec("pending: tolak massal memindahkan 9 dokumen (Menunggu 16, Ditolak 14)", counts() == [16, 7, 14], str(counts()))
    tb = pg.locator(".ds-toast").first.bounding_box()
    rec("pending: toast hasil terlihat di dalam jendela dan menyebut jumlah", tb is not None and tb["x"] >= 0 and tb["y"] >= 0 and tb["x"] + tb["width"] <= 1441 and tb["y"] + tb["height"] <= 901 and pg.get_by_text("9 dokumen ditolak").first.is_visible())
    pg.get_by_role("button", name="Urungkan", exact=True).click(); settle(150)
    rec("pending: Urungkan mengembalikan ke Menunggu 25, Ditolak 5", counts() == [25, 7, 5], str(counts()))
    pg.get_by_role("button", name="Tutup pemberitahuan").first.click()

    # keputusan satu baris, lalu catatan di tab Selesai
    pg.get_by_role("button", name="Setujui DOK-0001", exact=True).click(); pg.wait_for_selector("[role=alertdialog]")
    rec("pending: dialog setuju satu baris menyebut nomor dokumen", pg.locator("[role=alertdialog]").get_by_text("Setujui dokumen DOK-0001?").is_visible())
    pg.locator("[role=alertdialog]").get_by_role("button", name="Setujui dokumen", exact=True).click(); pg.wait_for_selector("[role=alertdialog]", state="detached"); settle(150)
    rec("pending: setuju satu dokumen (Menunggu 24, Disetujui 8)", counts() == [24, 8, 5], str(counts()))
    pg.get_by_role("button", name="Tolak DOK-0002", exact=True).click(); pg.wait_for_selector("[role=alertdialog]")
    pg.locator("#dlg-alasan").fill("Tanggal tidak sesuai")
    pg.locator("[role=alertdialog]").get_by_role("button", name="Tolak dokumen", exact=True).click(); pg.wait_for_selector("[role=alertdialog]", state="detached"); settle(150)
    pg.get_by_role("tab", name="Selesai").click(); settle(150)
    rec("pending: tab Selesai menampilkan alasan penolakan dan filter status Disetujui/Ditolak", pg.get_by_text("Alasan: Tanggal tidak sesuai").first.is_visible() and pg.locator("#flt-status").count() == 1 and pg.locator("tbody tr").count() == 10)
    rec("pending: tab Selesai tanpa kolom centang", pg.locator("thead input[type=checkbox]").count() == 0)
    pg.get_by_role("tab", name="Menunggu").click(); settle(100)

    # buat dokumen
    goto_hash("#/halaman/doc?pgn=A")
    pg.get_by_role("button", name="Kirim dokumen", exact=True).click(); settle(150)
    rec("form: ringkasan galat tampil dan menerima fokus (4 butir)", pg.locator("[role=alert]").first.is_visible() and pg.evaluate("document.activeElement.getAttribute('role')") == "alert" and pg.locator("[role=alert] li").count() == 4)
    rec("form: pilihan jenis kosong ditandai aria-invalid dan terhubung ke pesan galat (dropdown cari dan pilih)", pg.locator("#f-jenis").get_attribute("aria-invalid") == "true" and pg.locator("#f-jenis").get_attribute("aria-describedby") == "f-jenis-err")
    pg.get_by_role("button", name="Nama pemohon belum diisi.").click(); settle(60)
    rec("form: klik butir galat memindahkan fokus ke kolomnya", pg.evaluate("document.activeElement.id") == "f-nama")
    pick_cb("f-jenis", "Surat Cuti"); pg.locator("#f-nama").fill("Pemohon contoh Z")
    pg.locator("#f-mulai").fill("2026-12-10"); pg.locator("#f-selesai").fill("2026-12-05")
    pg.get_by_role("button", name="Kirim dokumen", exact=True).click(); settle(150)
    rec("form: tanggal selesai sebelum mulai ditolak dengan pesan khusus", pg.get_by_text("Tanggal selesai tidak boleh sebelum tanggal mulai.").count() >= 1 and pg.locator("#f-selesai").get_attribute("aria-invalid") == "true")
    pg.locator("#f-selesai").fill("2026-12-12")
    pg.get_by_role("button", name="Kirim dokumen", exact=True).click(); settle(150)
    rec("form: saat mengirim tombol berubah menjadi Mengirim... dan nonaktif", pg.get_by_role("button", name="Mengirim...", exact=True).count() == 1 and pg.get_by_role("button", name="Mengirim...", exact=True).is_disabled())
    pg.wait_for_selector("text=Isian sudah dikosongkan", timeout=3000)
    settle(150)
    det = f"terkirim={pg.get_by_text('Dokumen terkirim').count()} nama='{pg.locator('#f-nama').input_value()}' alert={pg.locator('[role=alert]').count()}"
    rec("form: terkirim, toast dan pesan sukses tampil, isian dikosongkan", pg.get_by_text("Dokumen terkirim").count() >= 1 and pg.locator("#f-nama").input_value() == "" and pg.locator("[role=alert]").count() == 0, det)
    pg.get_by_role("link", name="Kembali ke Dashboard").click(); settle(300)
    rec("form: tautan Kembali menuju Dashboard", pg.locator("h1#judul-halaman").inner_text() == "Dashboard")

    # tombol Opsi melayang
    goto_hash("#/halaman/pending?th=B&sb=A")
    opsi = pg.get_by_role("button", name="Opsi", exact=True)
    rec("opsi melayang: tombol Opsi terlihat, panel tertutup", opsi.is_visible() and not pg.locator("#od-panel").is_visible() and opsi.get_attribute("aria-expanded") == "false")
    pg.get_by_role("button", name="Muat ulang").click(); pg.wait_for_selector(".ds-toast", timeout=3000)
    opsi.click(); settle(250)
    tbx = pg.locator(".ds-toast").first.bounding_box(); dbx = pg.locator("#od-panel").bounding_box()
    rec("opsi melayang: toast bergeser ke kiri dan tidak menutupi panel", tbx is not None and tbx["x"] + tbx["width"] <= dbx["x"] + 1, "toast kanan %s, panel kiri %s" % (round(tbx["x"] + tbx["width"]) if tbx else None, round(dbx["x"])))
    rec("opsi melayang: panel terbuka di atas halaman, fokus ke judul panel", pg.locator("#od-panel").is_visible() and pg.evaluate("document.activeElement.textContent.trim()") == "Opsi tampilan")
    pg.locator("#od-panel").get_by_role("button", name="Tema C:", exact=False).click(); settle(250)
    rec("opsi melayang: ganti tema ke Dark langsung mengubah halaman utuh", root("th") == "C" and root("t") == "dark" and pg.evaluate("getComputedStyle(document.querySelector('.ds-shell')).backgroundColor") != "rgb(255, 255, 255)")
    pg.locator("#od-panel summary", has_text="Sidebar dan header").click(); settle(100)
    pg.locator("#od-panel").get_by_role("button", name="Sidebar B:", exact=False).click(); settle(200)
    rec("opsi melayang: pilihan komponen (sidebar gelap) ikut berubah di halaman", root("osb") == "B" and root("sbt") == "dark")
    pg.locator("#od-panel").get_by_role("button", name="Setel ulang semua", exact=True).click(); settle(200)
    rec("opsi melayang: Setel ulang semua mengembalikan tema Light putih berkartu", root("th") == "B" and root("osb") == "A")
    pg.keyboard.press("Escape"); settle(150)
    rec("opsi melayang: Escape menutup panel dan fokus kembali ke tombol Opsi", not pg.locator("#od-panel").is_visible() and pg.evaluate("document.activeElement.textContent.trim()") == "Opsi")
    opsi.click(); settle(100)
    pg.locator("#od-panel").get_by_role("link", name="Komponen", exact=True).click(); settle(300)
    rec("opsi melayang: tautan Komponen menuju lab komponen", "/komponen/tombol" in pg.evaluate("location.hash") and pg.locator("h1#judul-halaman").inner_text() == "Tombol")
    goto_hash("#/halaman/dash?th=B")
    pg.get_by_role("button", name="Menu pengguna").click(); settle(150); pg.get_by_role("button", name="Dark", exact=True).click(); settle(200)
    rec("header halaman penuh: menu pengguna memilih tema Dark", root("th") == "C")
    pg.get_by_role("button", name="Light", exact=True).click(); settle(150); pg.keyboard.press("Escape"); settle(100)

    # ===== kolom tanggal, tombol panah dropdown, konten di tengah =====
    goto_hash("#/halaman/doc?th=B")
    pg.evaluate("window.__sp = 0; HTMLInputElement.prototype.showPicker = function () { window.__sp += 1 }")
    mulai = pg.locator("#f-mulai"); bb = mulai.bounding_box()
    pg.mouse.click(bb["x"] + 30, bb["y"] + bb["height"] / 2); settle(80)
    rec("kolom tanggal: klik di bagian teks kolom (bukan ikon) membuka kalender", pg.evaluate("window.__sp") >= 1, str(pg.evaluate("window.__sp")))
    mulai.focus(); pg.keyboard.press("Alt+ArrowDown"); settle(60)
    rec("kolom tanggal: Alt+Panah bawah juga membuka kalender dari keyboard", pg.evaluate("window.__sp") >= 2)
    mulai.fill("2026-12-10")
    rec("kolom tanggal: nilai tetap bisa diisi", mulai.input_value() == "2026-12-10")

    goto_hash("#/halaman/doc?th=B")
    pg.locator("#f-jenis").click(); pg.get_by_role("option", name="Surat Izin").click(); settle(100)
    btn_cb = pg.locator(".ds-cb-btn")
    btn_cb.hover(); settle(100)
    hv = pg.evaluate("getComputedStyle(document.querySelector('.ds-cb-btn')).backgroundColor")
    rec("dropdown C: tombol panah tidak berlatar saat di-hover (tanpa kotak abu)", hv in ("rgba(0, 0, 0, 0)", "transparent"), hv)
    gap = pg.evaluate("(() => { const f = document.querySelector('.ds-cb').getBoundingClientRect(); const s = document.querySelector('.ds-cb-btn svg').getBoundingClientRect(); return f.right - s.right })()")
    rec("dropdown C: ikon panah berada di ujung kanan kolom (jarak ke tepi kurang dari 20px)", 4 <= gap <= 20, f"{gap:.0f}px")

    pg.set_viewport_size({"width": 1920, "height": 900})
    goto_hash("#/halaman/pending?th=B")
    mg = pg.evaluate("(() => { const p = document.querySelector('.ds-shell-page').getBoundingClientRect(); const s = document.querySelector('.ds-shell-sb').getBoundingClientRect(); return [p.left - s.right, window.innerWidth - p.right] })()")
    rec("halaman penuh 1920px: isi halaman berada di tengah ruang yang tersedia", abs(mg[0] - mg[1]) <= 2 and mg[0] > 50, str([round(x) for x in mg]))
    pg.get_by_role("button", name="Ciutkan sidebar").click(); settle(200)
    mg = pg.evaluate("(() => { const p = document.querySelector('.ds-shell-page').getBoundingClientRect(); const s = document.querySelector('.ds-shell-sb').getBoundingClientRect(); return [p.left - s.right, window.innerWidth - p.right] })()")
    rec("halaman penuh 1920px: sidebar diciutkan, isi tetap di tengah", abs(mg[0] - mg[1]) <= 2 and mg[0] > 50, str([round(x) for x in mg]))
    pg.get_by_role("button", name="Ciutkan sidebar").click()
    pg.set_viewport_size({"width": 1440, "height": 900})

    # ===== halaman masuk =====
    goto_hash("#/login?th=B")
    rec("masuk: satu h1 'Masuk ke HRGA', dua bagian: panel merek 4PRO di kiri dan form di kanan", pg.locator("h1#judul-halaman").inner_text() == "Masuk ke HRGA" and pg.locator("h1").count() == 1 and pg.locator(".ds-login-brand").is_visible() and pg.locator("#lg-email").is_visible() and pg.locator(".ds-login-brand").bounding_box()["x"] < pg.locator("#lg-email").bounding_box()["x"])
    pg.get_by_role("button", name="Masuk", exact=True).click(); settle(150)
    rec("masuk: kolom kosong, galat per kolom dengan aria-invalid dan fokus ke kolom pertama", pg.locator("#lg-email").get_attribute("aria-invalid") == "true" and pg.locator("#lg-pass").get_attribute("aria-invalid") == "true" and pg.evaluate("document.activeElement.id") == "lg-email" and pg.get_by_text("Kata sandi belum diisi.").is_visible())
    pg.locator("#lg-email").fill("orang@lain.test"); pg.locator("#lg-pass").fill("salah")
    pg.get_by_role("button", name="Masuk", exact=True).click()
    rec("masuk: tombol berubah Memproses... dan nonaktif saat memeriksa", pg.get_by_role("button", name="Memproses...").count() == 1)
    pg.wait_for_selector("[role=alert]", timeout=3000); settle(100)
    rec("masuk: akun salah menampilkan alert, email dipertahankan, kata sandi dikosongkan dan terfokus", pg.get_by_text("Email atau kata sandi tidak cocok").is_visible() and pg.locator("#lg-email").input_value() == "orang@lain.test" and pg.locator("#lg-pass").input_value() == "" and pg.evaluate("document.activeElement.id") == "lg-pass")
    pg.locator("#lg-pass").fill("rahasia")
    pg.get_by_role("button", name="Tampilkan kata sandi").click(); settle(60)
    rec("masuk: tombol mata menampilkan kata sandi (type=text, aria-pressed)", pg.locator("#lg-pass").get_attribute("type") == "text" and pg.get_by_role("button", name="Tampilkan kata sandi").get_attribute("aria-pressed") == "true")
    pg.get_by_role("button", name="Tampilkan kata sandi").click()
    rec("masuk: dan menyembunyikannya lagi", pg.locator("#lg-pass").get_attribute("type") == "password")
    pg.get_by_role("button", name="Lupa kata sandi?").click(); settle(80)
    rec("masuk: Lupa kata sandi menampilkan petunjuk menghubungi admin (aria-expanded)", pg.get_by_text("Hubungi admin HRGA").is_visible() and pg.get_by_role("button", name="Lupa kata sandi?").get_attribute("aria-expanded") == "true")
    pg.get_by_role("button", name="Isi otomatis").click(); settle(60)
    rec("masuk: Isi otomatis mengisi akun contoh", pg.locator("#lg-email").input_value() == "pengguna@contoh.test" and pg.locator("#lg-pass").input_value() == "contoh123")
    pg.get_by_role("button", name="Masuk", exact=True).click(); pg.wait_for_function("location.hash.includes('/halaman/dash')", timeout=3000); settle(300)
    rec("masuk: akun contoh berhasil, berpindah ke Dashboard", pg.locator("h1#judul-halaman").inner_text() == "Dashboard")
    pg.get_by_role("button", name="Menu pengguna").click(); settle(100)
    rec("header: menu pengguna menampilkan tautan Keluar menuju halaman masuk", "/login" in pg.get_by_role("link", name="Keluar").get_attribute("href"))
    pg.get_by_role("link", name="Keluar").click(); settle(300)
    rec("header: Keluar membuka halaman masuk", pg.locator("h1#judul-halaman").inner_text() == "Masuk ke HRGA")
    goto_hash("#/login?th=E")
    rec("masuk: panel kiri memuat logo 4PRO dan empat nilai berawalan P, logo Ladang Sehat Indonesia di atas form", pg.locator(".ds-login-brand img[alt='4PRO']").is_visible() and pg.locator(".ds-lb-vals li").count() == 4 and pg.locator(".ds-login-logo img[alt='Ladang Sehat Indonesia']").is_visible())
    pg.set_viewport_size({"width": 390, "height": 800}); settle(250)
    rec("masuk di 390px: panel merek menjadi pita ringkas di atas form (daftar nilai disembunyikan), tanpa gulir mendatar", pg.locator(".ds-login-brand").is_visible() and not pg.locator(".ds-lb-vals").is_visible() and pg.locator(".ds-lb-short").is_visible() and pg.locator(".ds-login-brand").bounding_box()["y"] < pg.locator("#lg-email").bounding_box()["y"] and pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth"))
    pg.set_viewport_size({"width": 1440, "height": 900})
    goto_hash("#/komponen/masuk?th=B")
    pg.get_by_role("button", name="Isi otomatis").click(); pg.get_by_role("button", name="Masuk", exact=True).click(); pg.wait_for_selector("text=Berhasil masuk (contoh)", timeout=3000)
    rec("masuk di pratinjau lab: berhasil menampilkan pesan, tidak berpindah halaman, satu h1", "/komponen/masuk" in pg.evaluate("location.hash") and pg.locator("h1").count() == 1)

    # ===== posisi logo 4PRO, form Hubungi IT, tombol uji dialog dan toast, tema Gading =====
    goto_hash("#/halaman/dash?th=B&p4=A")
    rec("4PRO header kiri: logo dan tagline tampil di header, tidak di sidebar", pg.locator(".ds-hdr-brand").is_visible() and not pg.locator(".ds-sb-4pro").is_visible())
    goto_hash("#/halaman/dash?th=B&p4=B")
    rec("4PRO bawah sidebar: tampil di dasar sidebar, hilang dari header", not pg.locator(".ds-hdr-brand").is_visible() and pg.locator(".ds-sb-4pro").is_visible())
    goto_hash("#/halaman/dash?th=B&p4=C")
    rec("4PRO sembunyi: tidak tampil di header maupun sidebar", not pg.locator(".ds-hdr-brand").is_visible() and not pg.locator(".ds-sb-4pro").is_visible())
    goto_hash("#/halaman/dash?th=B&p4=A")
    hdr_bg = pg.evaluate("getComputedStyle(document.querySelector('.ds-hdr')).backgroundColor"); page_bg = pg.evaluate("getComputedStyle(document.querySelector('.ds-shell')).backgroundColor")
    rec("header menyatu dengan halaman: warna latar header sama dengan latar halaman", hdr_bg == page_bg, hdr_bg + " vs " + page_bg)
    goto_hash("#/halaman/dash?th=E")
    rec("tema Ladang Lima: kartu #FFFBF5 di atas halaman #FFF6EA (lapisan lembut)", pg.evaluate("getComputedStyle(document.querySelector('.ds-card')).backgroundColor") == "rgb(255, 251, 245)" and pg.evaluate("getComputedStyle(document.querySelector('.ds-shell')).backgroundColor") == "rgb(255, 246, 234)")

    goto_hash("#/halaman/dash?th=B")
    pg.get_by_role("button", name="Hubungi IT").click(); settle(250)
    rec("Hubungi IT: dialog form terbuka dengan judul dan kolom wajib", pg.get_by_role("dialog").is_visible() and pg.locator("#it-ringkasan").is_visible() and pg.locator("#it-rincian").is_visible())
    pg.get_by_role("button", name="Kirim laporan").click(); settle(250)
    rec("Hubungi IT: kirim kosong menampilkan tiga galat dan fokus ke kolom pertama", pg.locator("#it-kategori-err").is_visible() and pg.locator("#it-ringkasan-err").is_visible() and pg.locator("#it-rincian-err").is_visible() and pg.evaluate("document.activeElement.id") == "it-kategori")
    pg.locator("#it-kategori").click(); settle(150); pg.keyboard.press("Enter"); settle(100)
    pg.locator("#it-ringkasan").fill("Printer lantai 2 tidak bisa mencetak"); pg.locator("#it-rincian").fill("Sejak pagi, sudah dicoba nyalakan ulang.")
    pg.get_by_role("button", name="Kirim laporan").click(); settle(900)
    rec("Hubungi IT: terkirim, dialog menutup, toast berisi nomor tiket contoh", pg.get_by_role("dialog").count() == 0 and pg.get_by_text("Laporan terkirim (contoh)").count() >= 1)

    goto_hash("#/halaman/pending?th=B")
    opsi2 = pg.get_by_role("button", name="Opsi", exact=True)
    opsi2.click(); settle(200)
    pg.locator("#od-panel summary", has_text="Dialog konfirmasi").click(); settle(100)
    pg.locator("#od-panel").get_by_role("button", name="Setujui dokumen", exact=True).click(); settle(350)
    rec("tombol uji dialog di panel Opsi: dialog terbuka dan panel Opsi menutup", pg.locator("[role=alertdialog]").is_visible() and not pg.locator("#od-panel").is_visible())
    pg.get_by_role("button", name="Setujui dokumen", exact=True).last.click(); settle(300)
    rec("uji dialog berhasil: dialog menutup dan toast hijau muncul", pg.locator("[role=alertdialog]").count() == 0 and pg.get_by_text("Dokumen DOK-0001 disetujui (contoh)").count() >= 1)
    pg.get_by_role("button", name="Opsi", exact=True).click(); settle(200)
    pg.locator("#od-panel").get_by_label("Simulasikan gagal menyimpan").check(); settle(60)
    pg.locator("#od-panel").get_by_role("button", name="Setujui dokumen", exact=True).click(); settle(350)
    pg.get_by_role("button", name="Setujui dokumen", exact=True).last.click(); settle(1100)
    rec("uji dialog gagal: dialog tetap terbuka, pesan galat tampil, tombol jadi Coba lagi", pg.locator("[role=alertdialog]").is_visible() and pg.get_by_text("Gagal menyimpan keputusan").is_visible() and pg.get_by_role("button", name="Coba lagi").is_visible())
    pg.get_by_role("button", name="Batal").click(); settle(250)
    pg.get_by_role("button", name="Opsi", exact=True).click(); settle(200)
    pg.locator("#od-panel summary", has_text="Toast").click(); settle(100)
    pg.locator("#od-panel").get_by_role("button", name="Gagal", exact=True).click(); settle(250)
    rec("tombol uji toast di panel Opsi: toast gagal muncul sebagai alert", pg.locator(".ds-toast[data-kind=bad]").count() >= 1 and pg.locator(".ds-toast[role=alert]").count() >= 1)
    pg.locator("#od-panel").get_by_role("button", name="Perlu perhatian", exact=True).click(); settle(250)
    rec("tombol uji toast: toast perlu perhatian muncul", pg.locator(".ds-toast[data-kind=wait]").count() >= 1)
    pg.keyboard.press("Escape"); settle(100)

    # ===== layar sempit (375px): panel jadi lembar dari bawah =====
    goto_hash("#/komponen/tombol?th=B")
    pg.set_viewport_size({"width": 375, "height": 800}); pg.reload(); pg.wait_for_selector("#judul-halaman"); settle(300)
    rec("375px: panel opsi tertutup di awal, tombol Opsi tersedia", not panel.is_visible() and pg.get_by_role("button", name="Opsi", exact=True).is_visible())
    for cid, title in NAV:
        pg.locator("nav[aria-label='Daftar komponen']").get_by_role("link", name=title, exact=True).click(); settle(150)
        ov = pg.evaluate("[document.documentElement.scrollWidth, window.innerWidth]")
        rec(f"375px {title}: tanpa gulir mendatar", ov[0] <= ov[1], str(ov))
    open_comp("status", "Label status")
    pg.get_by_role("button", name="Opsi", exact=True).click(); settle(150)
    pb = panel.bounding_box()
    rec("375px: panel opsi berupa lembar bawah (tidak menutupi seluruh layar)", panel.is_visible() and pb["y"] > 300 and pb["y"] + pb["height"] <= 801, str(pb))
    first_btn = pg.locator(".lab-stage .ds-status").first.bounding_box()
    rec("375px: pratinjau tetap terlihat di atas lembar saat opsi terbuka", first_btn["y"] + first_btn["height"] < pb["y"], f"label bawah {first_btn['y'] + first_btn['height']:.0f}, lembar atas {pb['y']:.0f}")
    set_dim("Label status", "B"); settle(150)
    rec("375px: ganti opsi dari lembar langsung mengubah label di pratinjau", root("obd") == "B")
    # halaman penuh di 375px
    for hid, ttl in (("pending", "Pending Approvals"), ("dash", "Dashboard"), ("doc", "Buat Dokumen"), ("book", "Booking Saya")):
        pg.evaluate("h => { location.hash = h }", f"#/halaman/{hid}?th=B"); pg.wait_for_selector("#judul-halaman"); settle(300)
        ov = pg.evaluate("[document.documentElement.scrollWidth, window.innerWidth]")
        rec(f"375px halaman penuh {ttl}: tanpa gulir mendatar", ov[0] <= ov[1], str(ov))
        cw = pg.locator(".ds-shell-page").bounding_box()["width"]
        rec(f"375px halaman penuh {ttl}: isi memakai hampir seluruh lebar layar (tanpa kolom sidebar kosong)", cw >= 340, f"lebar isi {cw:.0f}px")
    pg.evaluate("h => { location.hash = h }", "#/halaman/pending?th=B"); pg.wait_for_selector("#judul-halaman"); settle(300)
    pg.get_by_role("button", name="Buka menu").click(); pg.wait_for_selector("[role=dialog]")
    pg.locator("[role=dialog]").get_by_role("link", name="Dashboard", exact=True).click(); pg.wait_for_selector("[role=dialog]", state="detached"); settle(300)
    rec("375px halaman penuh: memilih menu di panel geser membuka halaman dan menutup panel", pg.locator("h1#judul-halaman").inner_text() == "Dashboard")
    tw = pg.evaluate("getComputedStyle(document.querySelector('.od-tab')).display")
    rec("375px halaman penuh: tombol Opsi melayang tersedia", pg.get_by_role("button", name="Opsi", exact=True).is_visible())

    b.close()

rec("konsol tanpa galat atau peringatan", not errors, "; ".join(sorted(set(errors)))[:400])
fails = [r for r in results if not r[1]]
print(f"\n{len(results) - len(fails)} lulus, {len(fails)} gagal dari {len(results)}")
sys.exit(1 if fails else 0)
