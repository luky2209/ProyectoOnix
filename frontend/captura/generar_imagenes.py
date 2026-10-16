# Regenera public/piedra/piedra-oscuro.webp y piedra-claro.webp desde la escena 3D.
# Uso (con `npm run dev` corriendo en 5173): pip install playwright pillow && playwright install chromium
#        python captura/generar_imagenes.py
import sys
from playwright.sync_api import sync_playwright
OUT="captura/"
ARGS=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    for tema in ["dark","light"]:
        pg=b.new_page(viewport={"width":720,"height":900}, device_scale_factor=1)
        errs=[]; pg.on("console", lambda m: errs.append(m.text) if m.type in("error","warning") else None)
        pg.goto(f"http://localhost:5173/captura/index.html?tema={tema}")
        pg.wait_for_selector("body[data-listo='1']", timeout=30000); pg.wait_for_timeout(1500)
        pg.screenshot(path=f"{OUT}piedra-{tema}.png", omit_background=True)
        bg = "#15161a" if tema=="dark" else "#edeef0"
        pg.evaluate(f"document.body.style.background='{bg}'")
        pg.screenshot(path=f"{OUT}piedra-{tema}-sobre-fondo.png")
        print(tema, errs[:3])
        pg.close()
    b.close()

from PIL import Image
for t, n in [("dark", "oscuro"), ("light", "claro")]:
    Image.open(f"{OUT}piedra-{t}.png").convert("RGBA").save(f"public/piedra/piedra-{n}.webp", "WEBP", quality=82, method=6)
print("listo: public/piedra/*.webp")
