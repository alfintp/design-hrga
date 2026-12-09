"""Audit kontras Katalog di browser: teks 4,5:1 (3:1 untuk teks besar), batas kolom isian dan kotak centang 3:1.
5 tema x 3 paket pilihan lain (termasuk ukuran teks) x beberapa tampilan (data+form galat, kosong, memuat, gagal, dialog terbuka).
Pemakaian (server dev harus jalan di port 5200):
   set PLAYWRIGHT_BROWSERS_PATH=D:\\antislop-env\\browsers
   D:\\antislop-env\\venv\\Scripts\\python.exe -I audit_katalog.py [ringkas]
Argumen 'ringkas' hanya menjalankan paket pilihan bawaan (16 kombinasi)."""
import itertools, os, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get("LAB_URL", "http://localhost:5200/")

AUDIT = r"""
() => {
  const parse = (s) => {
    let m = s.match(/rgba?\(([^)]+)\)/);
    if (m) { const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
    m = s.match(/color\(srgb ([^)]+)\)/);
    if (m) { const p = m[1].split(/[ \/]+/).filter(Boolean).map(Number); return [p[0]*255, p[1]*255, p[2]*255, p.length > 3 ? p[3] : 1]; }
    return null;
  };
  const over = (top, bot) => { const a = top[3]; return [top[0]*a+bot[0]*(1-a), top[1]*a+bot[1]*(1-a), top[2]*a+bot[2]*(1-a), 1]; };
  const pageBg = parse(getComputedStyle(document.documentElement).backgroundColor) || parse(getComputedStyle(document.body).backgroundColor) || [255,255,255,1];
  const bgOf = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
    }
    let base = (parse(getComputedStyle(document.body).backgroundColor) || [255,255,255,1]);
    if (base[3] < 1) base = over(base, [255,255,255,1]);
    for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
    return base;
  };
  const lum = (c) => { const f = v => { v/=255; return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4) }; return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2]); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); };
  const visible = (e) => { if (!e.getClientRects().length) return false; for (let p = e; p && p !== document.documentElement; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden') return false; if (p.hidden) return false; } return true; };
  const srOnly = (e) => { const r = e.getBoundingClientRect(); return e.closest('.sr-only') !== null || (r.width <= 1 && r.height <= 1); };
  const out = [];
  const name = (el) => (el.className && el.className.toString().split(' ').slice(0, 3).join(' ')) || el.tagName;
  const check = (el, label, fg, bg, size, weight, need0) => {
    const large = size >= 24 || (size >= 18.66 && weight >= 600);
    const need = need0 || (large ? 3 : 4.5);
    const r = ratio(fg, bg);
    if (r < need) out.push({label, ratio: +r.toFixed(2), need, cls: name(el), text: (el.textContent || el.value || el.placeholder || '').trim().slice(0, 30)});
  };
  document.querySelectorAll('body *').forEach((el) => {
    if (!visible(el) || srOnly(el)) return;
    if (el.closest('[aria-hidden=true]') && !el.closest('[role=dialog]')) { /* ikon dekoratif: dilewati */ }
    if (el.disabled || el.closest(':disabled')) return;
    const cs = getComputedStyle(el);
    const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (hasText) {
      const bg = bgOf(el);
      let fg = parse(cs.color); if (!fg) return;
      if (fg[3] < 1) fg = over(fg, bg);
      const op = parseFloat(cs.opacity);
      if (op < 1) fg = over([fg[0], fg[1], fg[2], op], bg);
      check(el, 'teks', fg, bg, parseFloat(cs.fontSize), parseInt(cs.fontWeight));
    }
    if (el.matches('input:not([type=checkbox]):not([type=radio]), textarea')) {
      const bg = bgOf(el);
      if (el.value) check(el, 'isi kolom', parse(cs.color), bg, parseFloat(cs.fontSize), 400);
      if (el.placeholder) { const pc = parse(getComputedStyle(el, '::placeholder').color); check(el, 'placeholder', pc[3] < 1 ? over(pc, bg) : pc, bg, parseFloat(cs.fontSize), 400); }
    }
    // batas kolom isian dan kotak centang >= 3:1 terhadap latar sekitar
    if (el.matches('input:not([type=checkbox]):not([type=radio]):not([type=search]), select, textarea, input[type=checkbox], input[type=radio], [class~="border-input"], .ds-dd-trigger') && !el.readOnly) {
      const selfNone = ['Top','Right','Bottom','Left'].every(s => parseFloat(cs['border'+s+'Width']) === 0);
      if (selfNone && el.parentElement && parseFloat(getComputedStyle(el.parentElement).borderTopWidth) > 0) return;
      const sides = ['Top','Right','Bottom','Left'].map(s => ({w: parseFloat(cs['border'+s+'Width']), c: parse(cs['border'+s+'Color'])})).filter(x => x.w > 0 && x.c && x.c[3] > 0);
      const bgPar = bgOf(el.parentElement);
      if (!sides.length) out.push({label: 'batas kolom hilang', ratio: 0, need: 3, cls: name(el), text: el.id});
      else {
        const best = Math.max(...sides.map(x => ratio(over(x.c, bgPar), bgPar)));
        const fillVsParent = ratio(bgOf(el), bgPar);
        if (fillVsParent >= 3) return;
        if (best < 3) out.push({label: 'batas kolom', ratio: +best.toFixed(2), need: 3, cls: name(el), text: el.id});
      }
    }
  });
  return out;
}
"""

THEMES = "BCDE"
BUNDLES = {
    "bawaan": "",
    "paket B": "bd=B&tb=B&dn=B&tab=B&sb=B&gr=B&pgn=B&dlg=B&tst=B&tps=A&s=A&f=B&fs=B",
    "paket C": "dn=C&sb=B&gr=C&dlg=C&tst=C&tps=B&s=C&f=C&fs=C",
}
quick = len(sys.argv) > 1 and sys.argv[1] == "ringkas"
bundles = {"bawaan": ""} if quick else BUNDLES
only = sys.argv[2].split(",") if len(sys.argv) > 2 else None

fails, checked = {}, 0
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    pg = ctx.new_page()
    errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on("console", lambda m: errors.append(m.text) if m.type in ("error", "warning") else None)

    def root(a):
        return pg.evaluate("a => document.documentElement.dataset[a]", a)

    def go(comp, th, extra):
        q = f"th={th}" + (("&" + extra) if extra else "")
        pg.goto("about:blank")
        pg.goto(f"{BASE}#/komponen/{comp}?{q}")
        pg.wait_for_selector("#judul-halaman"); pg.wait_for_function("th => document.documentElement.dataset.th === th", arg=th)
        pg.wait_for_timeout(120)

    def btn(label, scope=".lab-stage", exact=True):
        pg.locator(scope).get_by_role("button", name=label, exact=exact).first.click(); pg.wait_for_timeout(130)

    def v_tombol():
        yield "default"
        pg.locator(".lab-stage [data-slot=button]:not([disabled])").first.hover(); pg.wait_for_timeout(130); yield "hover tombol utama"
    def v_status():
        yield "default"
    def v_isian():
        pg.locator(".lab-stage").get_by_role("button", name="Kirim dokumen", exact=True).click(); pg.wait_for_timeout(200); yield "galat form"
        pg.locator("#k-jenis").click(); pg.wait_for_selector("[role=option]"); pg.wait_for_timeout(100); yield "dropdown terbuka"
        pg.keyboard.press("Escape")
    def v_dropdown():
        yield "default"
        pg.locator("#dd-jenis").click(); pg.wait_for_selector("[role=option]"); pg.wait_for_timeout(100); yield "daftar terbuka"
        pg.keyboard.type("zzz"); pg.wait_for_timeout(150); yield "daftar tanpa hasil"; pg.keyboard.press("Escape")
    def v_filter():
        yield "default"
        pg.locator("#flt-jenis").click(); pg.wait_for_selector("[role=option]"); pg.wait_for_timeout(100); yield "dropdown di filter"; pg.keyboard.press("Escape")
        pg.locator("#flt-q").fill("zzz"); pg.wait_for_timeout(150); yield "filter tanpa hasil"
    def v_tabel():
        yield "ada data"
        for lbl in ("Kosong", "Memuat", "Gagal"):
            btn(lbl); yield "tabel " + lbl.lower()
    def v_pagination():
        yield "default"
        pg.locator(".lab-stage .ds-pg-btn:not(:disabled), .lab-stage [data-slot=button]:not(:disabled)").first.hover(); pg.wait_for_timeout(130); yield "hover"
    def v_tab():
        yield "default"
        pg.locator(".ds-tab:not([data-state=active])").first.hover(); pg.wait_for_timeout(130); yield "hover tab"
    def v_dialog():
        for trig, name in (("Setujui dokumen contoh", "setuju"), ("Tolak dokumen contoh", "tolak"), ("Hapus draf contoh", "hapus")):
            btn(trig); pg.wait_for_selector("[role=alertdialog]"); pg.wait_for_timeout(100)
            if name == "tolak":
                pg.locator("[role=alertdialog]").get_by_role("button", name="Tolak dokumen", exact=True).click(); pg.wait_for_timeout(100)
            yield "dialog " + name
            pg.keyboard.press("Escape"); pg.wait_for_selector("[role=alertdialog]", state="detached")
    def v_toast():
        for t in ("Tampilkan toast berhasil", "Tampilkan toast dengan Urungkan", "Tampilkan toast gagal", "Tampilkan toast info"): btn(t)
        pg.wait_for_timeout(120); yield "empat toast"
    def v_kerangka():
        yield "default"
        pg.get_by_role("button", name="Notifikasi").click(); pg.wait_for_timeout(120); yield "notifikasi terbuka"; pg.keyboard.press("Escape")
        pg.get_by_role("button", name="Ciutkan sidebar").click(); pg.wait_for_timeout(120); yield "sidebar ikon"
    def v_masuk():
        yield "default"
        pg.get_by_role("button", name="Masuk", exact=True).click(); pg.wait_for_timeout(200); yield "galat kolom"
        pg.locator("#lg-email").fill("orang@lain.test"); pg.locator("#lg-pass").fill("salah")
        pg.get_by_role("button", name="Masuk", exact=True).click(); pg.wait_for_selector("[role=alert]", timeout=3000); pg.wait_for_timeout(150); yield "akun salah"
        pg.get_by_role("button", name="Lupa kata sandi?").click(); pg.wait_for_timeout(120); yield "lupa kata sandi"
    def v_kartu():
        yield "default"

    VIEWS = {"tombol": v_tombol, "status": v_status, "isian": v_isian, "dropdown": v_dropdown, "filter": v_filter, "tabel": v_tabel,
             "pagination": v_pagination, "tab": v_tab, "dialog": v_dialog, "toast": v_toast, "kerangka": v_kerangka, "masuk": v_masuk, "kartu": v_kartu}

    # ===== mode Halaman penuh =====
    def gop(path, th, extra):
        q = f"th={th}" + (("&" + extra) if extra else "")
        pg.goto("about:blank")
        pg.goto(f"{BASE}#/halaman/{path}?{q}")
        pg.wait_for_selector("#judul-halaman"); pg.wait_for_function("th => document.documentElement.dataset.th === th", arg=th)
        pg.wait_for_timeout(150)

    def p_pending():
        yield "pending default"
        pg.get_by_label("Pilih semua dokumen di halaman ini").check(); pg.wait_for_timeout(120); yield "pending bar aksi"
        pg.locator(".ds-bulk").get_by_role("button", name="Tolak terpilih").click(); pg.wait_for_selector("[role=alertdialog]"); pg.wait_for_timeout(120)
        pg.locator("[role=alertdialog]").get_by_role("button", name="Tolak dokumen", exact=True).click(); pg.wait_for_timeout(120); yield "pending dialog tolak galat"
        pg.locator("#dlg-alasan").fill("Lampiran belum lengkap")
        pg.locator("[role=alertdialog]").get_by_role("button", name="Tolak dokumen", exact=True).click(); pg.wait_for_selector("[role=alertdialog]", state="detached"); pg.wait_for_timeout(200); yield "pending toast hasil"
        pg.get_by_role("tab", name="Selesai").click(); pg.wait_for_timeout(150); yield "pending tab selesai"
        pg.get_by_role("button", name="Muat ulang").click(); pg.wait_for_timeout(120); yield "pending memuat"
        pg.wait_for_selector("[aria-busy=true]", state="detached", timeout=3000); pg.wait_for_timeout(100)
        pg.locator("#flt-q").fill("zzz"); pg.wait_for_timeout(120); yield "pending kosong"
    def p_dash():
        yield "dashboard utama"
        pg.keyboard.press("Control+k"); pg.wait_for_selector("[role=listbox]"); pg.wait_for_timeout(150); yield "cari menu terbuka"; pg.keyboard.press("Escape")
        pg.get_by_role("tab", name="Dashboard Produksi").click(); pg.wait_for_timeout(200); yield "dashboard produksi"
        pg.get_by_role("button", name="Menu pengguna").click(); pg.wait_for_timeout(150); yield "menu pengguna terbuka"; pg.keyboard.press("Escape")
    def p_doc():
        pg.get_by_role("button", name="Kirim dokumen", exact=True).click(); pg.wait_for_timeout(200); yield "form galat"
    def p_book():
        yield "halaman keterangan"
    def p_opsi():
        pg.get_by_role("button", name="Opsi", exact=True).click(); pg.wait_for_timeout(200); yield "panel opsi terbuka"

    PAGES = {"pending": p_pending, "dash": p_dash, "doc": p_doc, "book": p_book}

    def p_login():
        yield "masuk default"
        pg.get_by_role("button", name="Masuk", exact=True).click(); pg.wait_for_timeout(200); yield "masuk galat kolom"
        pg.locator("#lg-email").fill("orang@lain.test"); pg.locator("#lg-pass").fill("salah")
        pg.get_by_role("button", name="Masuk", exact=True).click(); pg.wait_for_selector("[role=alert]", timeout=3000); pg.wait_for_timeout(150); yield "masuk akun salah"
        pg.get_by_role("button", name="Lupa kata sandi?").click(); pg.wait_for_timeout(120); yield "masuk lupa kata sandi"
        pg.get_by_role("button", name="Tampilkan kata sandi").click(); pg.locator("#lg-pass").fill("rahasia"); pg.wait_for_timeout(100); yield "masuk kata sandi terlihat"

    for th in THEMES:
        for bname, extra in bundles.items():
            for pid, fn in PAGES.items():
                if only and pid not in only: continue
                gop(pid, th, extra)
                for view in fn():
                    res = pg.evaluate(AUDIT)
                    checked += 1
                    if res:
                        fails[f"tema {th} / {bname} / halaman {pid} [{view}]"] = res
            if not only or "login" in only:
                q = f"th={th}" + (("&" + extra) if extra else "")
                pg.goto("about:blank"); pg.goto(f"{BASE}#/login?{q}")
                pg.wait_for_selector("#judul-halaman"); pg.wait_for_function("t => document.documentElement.dataset.th === t", arg=th); pg.wait_for_timeout(150)
                for view in p_login():
                    res = pg.evaluate(AUDIT); checked += 1
                    if res: fails[f"tema {th} / {bname} / {view}"] = res
            if not only or "opsi" in only:
                gop("pending", th, extra)
                for view in p_opsi():
                    res = pg.evaluate(AUDIT); checked += 1
                    if res: fails[f"tema {th} / {bname} / halaman opsi [{view}]"] = res

    for th in THEMES:
        for bname, extra in bundles.items():
            for comp, fn in VIEWS.items():
                if only and comp not in only: continue
                go(comp, th, extra)
                for view in fn():
                    res = pg.evaluate(AUDIT)
                    checked += 1
                    if res:
                        fails[f"tema {th} / {bname} / {comp} [{view}]"] = res
    b.close()

print(f"kombinasi x tampilan diaudit: {checked}")
print(f"kombinasi bermasalah: {len(fails)}")
if errors:
    print("pesan konsol:", sorted(set(errors))[:5])
agg = {}
for k, v in fails.items():
    for r in v:
        agg.setdefault((r["label"], r["cls"], r["text"]), []).append((k, r["ratio"], r["need"]))
for key, lst in sorted(agg.items(), key=lambda kv: -len(kv[1]))[:40]:
    worst = min(lst, key=lambda x: x[1])
    print(f"- {key[0]} | {key[1]} | '{key[2]}' | {len(lst)}x | terburuk {worst[1]}:1 (butuh {worst[2]}) di {worst[0]}")
sys.exit(1 if fails else 0)
