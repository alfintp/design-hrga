"""Screenshot satu komponen lab untuk satu pilihan tema (layar saja, bukan seluruh halaman). Pemakaian:
   python shot_katalog.py "tombol" "th=B&bt=B" keluaran.png [lebar] [tinggi]
Pilihan ditulis di alamat hash: http://localhost:5200/#/komponen/tombol?th=B&bt=B
Memakai reduced motion supaya warna terbaca stabil."""
import os, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get("LAB_URL", "http://localhost:5200/")
comp, query, out = sys.argv[1], sys.argv[2], sys.argv[3]
width = int(sys.argv[4]) if len(sys.argv) > 4 else 1440
height = int(sys.argv[5]) if len(sys.argv) > 5 else 900

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": width, "height": height}, reduced_motion="reduce")
    pg = ctx.new_page()
    logs = []
    pg.on("console", lambda m: logs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: logs.append(f"pageerror: {e}"))
    pg.goto(f"{BASE}#/komponen/{comp}?{query}")
    pg.wait_for_selector("#judul-halaman")
    pg.evaluate("document.fonts.ready")
    pg.wait_for_timeout(800)
    pg.screenshot(path=out)
    print("html attrs:", pg.evaluate("[...document.documentElement.attributes].map(a=>a.name+'='+a.value).join(' ')"))
    print("scrollWidth/innerWidth:", pg.evaluate("[document.documentElement.scrollWidth, window.innerWidth]"))
    print("hash:", pg.evaluate("location.hash"))
    print("\n".join(logs) or "tanpa pesan konsol")
    b.close()
