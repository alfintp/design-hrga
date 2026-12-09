import pathlib, json, itertools
from playwright.sync_api import sync_playwright

PREVIEW = pathlib.Path(r"d:\Ladang Lima\Project\hrga-app\.claude\design\preview.html").as_uri()

AUDIT = r"""
() => {
  const parse = (s) => {
    let m = s.match(/rgba?\(([^)]+)\)/);
    if (m) { const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
    m = s.match(/color\(srgb ([^)]+)\)/);
    if (m) { const p = m[1].split(/[ \/]+/).filter(Boolean).map(Number); return [p[0]*255, p[1]*255, p[2]*255, p.length > 3 ? p[3] : 1]; }
    return [255,255,255,1];
  };
  const over = (top, bot) => { const a = top[3]; return [top[0]*a+bot[0]*(1-a), top[1]*a+bot[1]*(1-a), top[2]*a+bot[2]*(1-a), 1]; };
  const bgOf = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
    }
    let base = [255,255,255,1];
    for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
    return base;
  };
  const lum = (c) => { const f = v => { v/=255; return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4) }; return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2]); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); };
  const out = [];
  const root = document.getElementById('app');
  const visible = (e) => { if (!e.getClientRects().length) return false; for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden') return false; if (p.hidden) return false; } return true; };
  const check = (el, label, fg, bg, size, weight) => {
    const large = size >= 24 || (size >= 18.66 && weight >= 600);
    const need = large ? 3 : 4.5;
    const r = ratio(fg, bg);
    if (r < need) out.push({label, ratio: +r.toFixed(2), need, cls: (el.className && el.className.toString()) || el.tagName, text: (el.textContent || el.value || el.placeholder || '').trim().slice(0, 30)});
  };
  root.querySelectorAll('*').forEach((el) => {
    if (!visible(el)) return;
    if (el.closest('.sr') || el.classList.contains('sr')) return;
    if (el.closest(':disabled') || el.closest('[aria-disabled=true]') || el.disabled) return;
    const cs = getComputedStyle(el);
    const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (hasText) {
      const fg = parse(cs.color); const bg = bgOf(el);
      const fgc = fg[3] < 1 ? over(fg, bg) : fg;
      check(el, 'teks', fgc, bg, parseFloat(cs.fontSize), parseInt(cs.fontWeight));
    }
    if (el.matches('input.field:not([type=file]), textarea.field')) {
      const bg = bgOf(el);
      if (el.value) check(el, 'isi kolom', parse(cs.color), bg, parseFloat(cs.fontSize), 400);
      if (el.placeholder) { const pc = parse(getComputedStyle(el, '::placeholder').color); check(el, 'placeholder', pc[3] < 1 ? over(pc, bg) : pc, bg, parseFloat(cs.fontSize), 400); }
    }
    // grafik (batang, donat, bilah) >= 3:1 terhadap latar
    if (el.matches('.bb, .sw, .donut circle, .pbar i')) {
      const fgc = el.matches('.donut circle') ? parse(cs.stroke) : parse(cs.backgroundColor);
      const bgc = bgOf(el.closest('.donut') || el.parentElement);
      const rr = ratio(fgc, bgc);
      if (rr < 3) out.push({label: 'grafik', ratio: +rr.toFixed(2), need: 3, cls: (el.getAttribute('class') || el.tagName), text: ''});
    }
    // batas komponen isian >= 3:1 terhadap latar sekitarnya
    if (el.matches('input.field:not([type=file]), select.field, textarea.field') && !el.readOnly) {
      const bd = parse((parseFloat(cs.borderTopWidth) > 0 && parse(cs.borderTopColor)[3] > 0) ? cs.borderTopColor : cs.borderBottomColor); const bg = bgOf(el.parentElement);
      const r = ratio(bd, bg);
      if (r < 3) out.push({label: 'garis kolom', ratio: +r.toFixed(2), need: 3, cls: el.id || el.className, text: ''});
    }
  });
  return out;
}
"""

COLORS = "ABCDEFGH"; MOODS = "ABCDEFGH"
fails = {}
checked = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_context(viewport={"width": 1366, "height": 900}).new_page()
    pg.goto(PREVIEW); pg.wait_for_timeout(1200)
    def setup(w, m, t, f="B", s="D"):
        pg.evaluate("([w,m,t,f,s]) => { const a=document.getElementById('app'); a.dataset.w=w; a.dataset.m=m; a.dataset.t=t; a.dataset.f=f; a.dataset.s=s; }", [w, m, t, f, s])
    def views():
        # 1) daftar dengan 2 baris terpilih
        pg.click('#sbMain [data-nav="dash"]'); pg.click('#dst-data'); pg.click('#dtab-main'); yield "dash-utama"
        pg.click('#dtab-prod'); yield "dash-produksi"
        pg.click('#dst-error'); yield "dash-gagal"
        pg.click('#dst-empty'); yield "dash-kosong"
        pg.click('#dst-data')
        pg.click('#sbMain [data-nav="pending"]')
        pg.click('#stateSeg [data-st="data"]')
        for rid in ("1", "2"):
            if not pg.is_checked(f'[data-row="{rid}"]'): pg.check(f'[data-row="{rid}"]')
        yield "daftar"
        pg.click('#stateSeg [data-st="error"]'); yield "daftar-gagal"
        pg.click('#stateSeg [data-st="empty"]'); yield "daftar-kosong"
        pg.click('#stateSeg [data-st="data"]')
        # 2) form dengan galat
        pg.click('#sbMain [data-nav="twr"]'); pg.click("#fSubmit"); yield "form-galat"
        pg.click('#sbMain [data-nav="doc"]'); pg.click('#fSeg [data-fs="fail"]'); yield "form-gagal-kirim"
    for t in ("light", "dark"):
        for w, m in itertools.product(COLORS, MOODS):
            setup(w, m, t)
            for name, in [(None,)]:
                pass
            # jalankan semua tampilan untuk kombinasi ini
            for view in views():
                res = pg.evaluate(AUDIT)
                checked += 1
                if res:
                    fails.setdefault(f"{t} warna{w} nuansa{m} [{view}]", res)
    b.close()

print(f"kombinasi x tampilan diaudit: {checked}")
print(f"kombinasi bermasalah: {len(fails)}")
agg = {}
for k, v in fails.items():
    for r in v:
        key = (r['label'], r['cls'][:40], r['text'])
        agg.setdefault(key, []).append((k, r['ratio'], r['need']))
for key, lst in sorted(agg.items(), key=lambda kv: -len(kv[1]))[:25]:
    worst = min(lst, key=lambda x: x[1])
    print(f"- {key[0]} | {key[1]} | '{key[2]}' | {len(lst)} kombinasi | terburuk {worst[1]}:1 (butuh {worst[2]}) di {worst[0]}")
