import pathlib, itertools, json
from playwright.sync_api import sync_playwright
PREVIEW = pathlib.Path(r"d:\Ladang Lima\Project\hrga-app\.claude\design\preview.html").as_uri()
FAM = {"A": "Montserrat", "B": "IBM Plex Sans", "C": "Public Sans", "D": "DM Sans", "E": "Plus Jakarta Sans", "F": "Atkinson Hyperlegible", "G": "Roboto", "H": "Barlow Semi Condensed"}
problems = []
def prob(msg): problems.append(msg)

AUDIT = """() => {
  const stage = document.querySelector('.stage').getBoundingClientRect();
  const bad = [];
  const doc = document.documentElement;
  if (doc.scrollWidth > doc.clientWidth) bad.push('halaman melebar ' + doc.scrollWidth + '/' + doc.clientWidth);
  const app = document.getElementById('app');
  if (!app.classList.contains('rail')) document.querySelectorAll('#sbMain .item .t').forEach(e => { if (e.getClientRects().length && e.scrollWidth > e.clientWidth + 1) bad.push('menu terpotong: ' + e.textContent); });
  document.querySelectorAll('#app button, #app input, #app select, #app h1, #app .crumb, #app .badge').forEach(e => {
    if (!e.getClientRects().length || e.closest('.scroll') || e.closest('#sheet') || e.closest('[hidden]')) return;
    const r = e.getBoundingClientRect();
    if (r.right > stage.right + 1 || r.left < stage.left - 1) bad.push('keluar panggung: ' + (e.id || e.className || e.tagName) + ' ' + (e.textContent||'').trim().slice(0,20));
  });
  return bad;
}"""
TARGETS = """() => [...document.querySelectorAll('#app button, #app select, #app textarea, #app input:not([type=checkbox]):not([type=radio]), #app label.choice')]
  .filter(e => e.getClientRects().length && !e.closest('[hidden]') && !e.classList.contains('linkbtn') && !e.closest('.sr'))
  .map(e => [e.id || e.className || e.tagName, Math.round(e.getBoundingClientRect().height)]).filter(x => x[1] < 44)"""

def audit(pg, tag):
    for r in pg.evaluate(AUDIT): prob(f"{tag}: {r}")
def targets(pg, tag):
    small = pg.evaluate(TARGETS)
    if small: prob(f"{tag}: target < 44px {json.dumps(small[:4])}")

with sync_playwright() as p:
    b = p.chromium.launch()
    d = b.new_context(viewport={"width": 1366, "height": 900}).new_page()
    d.goto(PREVIEW); d.wait_for_timeout(1500)
    unloaded = []
    for k, fam in FAM.items():
        d.evaluate("(f) => document.getElementById('app').dataset.f = f", k)
        d.wait_for_timeout(250)
        loaded = d.evaluate("(fam) => [...document.fonts].some(f => f.family.replace(/\"/g,'') === fam && f.status === 'loaded')", fam)
        if not loaded: unloaded.append(f"{k} {fam}")
    print("font belum termuat:", unloaded or "tidak ada, ke-8 font termuat")
    n = 0
    for f, s in itertools.product("ABCDEFGH", "ABCDEF"):
        d.evaluate("([f,s]) => { const a=document.getElementById('app'); a.dataset.f=f; a.dataset.s=s; }", [f, s])
        d.click('#sbMain [data-nav="dash"]'); d.wait_for_timeout(50)
        audit(d, f"desktop dashboard font{f} bentuk{s}")
        d.click('#sbMain [data-nav="pending"]'); d.wait_for_timeout(50)
        audit(d, f"desktop daftar font{f} bentuk{s}")
        d.click('#sbMain [data-nav="doc"]'); d.click("#fSubmit"); d.wait_for_timeout(50)
        audit(d, f"desktop form font{f} bentuk{s}")
        n += 2
    m = b.new_context(viewport={"width": 390, "height": 844}).new_page()
    m.goto(PREVIEW); m.wait_for_timeout(1500)
    for f, s in itertools.product("ABCDEFGH", "ABCDEF"):
        m.evaluate("([f,s]) => { const a=document.getElementById('app'); a.dataset.f=f; a.dataset.s=s; }", [f, s])
        m.click("#sheetBtn"); m.click('#sheet [data-nav="dash"]'); m.wait_for_timeout(50)
        audit(m, f"mobile dashboard font{f} bentuk{s}"); targets(m, f"mobile dashboard font{f} bentuk{s}")
        m.click("#sheetBtn"); m.click('#sheet [data-nav="pending"]'); m.wait_for_timeout(50)
        audit(m, f"mobile daftar font{f} bentuk{s}"); targets(m, f"mobile daftar font{f} bentuk{s}")
        m.click("#sheetBtn"); m.click('#sheet [data-nav="twr"]'); m.click("#fSubmit"); m.wait_for_timeout(50)
        audit(m, f"mobile form font{f} bentuk{s}"); targets(m, f"mobile form font{f} bentuk{s}")
        n += 2
    print("tampilan diperiksa:", n)
    b.close()
print("masalah:", len(problems))
agg = {}
for x in problems:
    head, _, rest = x.partition(": ")
    agg.setdefault(rest, []).append(head)
for k, v in list(agg.items())[:20]:
    print(f"- {k} | {len(v)} tampilan | contoh: {v[0]}")
