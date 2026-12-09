import pathlib
from playwright.sync_api import sync_playwright
P = pathlib.Path(r"d:\Ladang Lima\Project\hrga-app\.claude\design\preview.html").as_uri()
O = pathlib.Path(r"C:\Users\ASUS\AppData\Local\Temp\claude\e6c4f9d17ea626ac\d2983464-4529-4184-b424-8b25a2f21c3c\scratchpad\shots")
with sync_playwright() as p:
    b = p.chromium.launch()
    d = b.new_context(viewport={"width": 1366, "height": 900}, reduced_motion="reduce").new_page()
    shots = [
      ("w=F&f=B&s=D&m=A&gr=C&sb=E&mk=D&t=terang", "dash", "comp_float_closed"),
      ("w=G&f=C&s=B&m=C&sb=F&mk=C&hd=D&tb=C&tab=B&bt=B&bd=B&fl=B&dn=D&t=terang", "pending", "comp_many"),
      ("w=A&f=E&s=E&m=B&sb=D&mk=A&gr=B&t=gelap", "doc", "comp_form_dark"),
      ("w=F&f=B&s=D&m=A&t=terang", "catalog", "catalog_light"),
      ("w=D&f=H&s=F&m=H&bt=D&fl=C&t=gelap", "catalog", "catalog_dark"),
    ]
    for h, view, name in shots:
        d.goto(P + "#" + h); d.reload(); d.wait_for_timeout(1200)
        if view == "catalog": d.click('[data-vm="katalog"]')
        elif view != "dash": d.click(f'#sbMain [data-nav="{view}"]')
        if view == "doc": d.click("#fSubmit")
        d.locator(".stage").screenshot(path=str(O / (name + ".png")))
    b.close()
