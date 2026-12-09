import pathlib
from playwright.sync_api import sync_playwright
P = pathlib.Path(r"d:\Ladang Lima\Project\hrga-app\.claude\design\preview.html").as_uri()
O = pathlib.Path(r"C:\Users\ASUS\AppData\Local\Temp\claude\e6c4f9d17ea626ac\d2983464-4529-4184-b424-8b25a2f21c3c\scratchpad\shots")
with sync_playwright() as p:
    b = p.chromium.launch()
    d = b.new_context(viewport={"width": 1366, "height": 900}).new_page()
    for h, name, view in [("w=F&f=F&s=F&m=H&t=terang", "new_FFFH", "list"), ("w=B&f=H&s=E&m=E&t=terang", "new_BHEE", "list"), ("w=D&f=E&s=E&m=B&t=gelap", "new_DEEB_dark", "form")]:
        d.goto(P + "#" + h); d.reload(); d.wait_for_timeout(1500)
        if view == "form": d.click('#sbMain [data-nav="book"]')
        d.locator(".stage").screenshot(path=str(O / (name + ".png")))
    b.close()
