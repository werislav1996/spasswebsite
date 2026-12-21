"""Arrange the unaltered WebGL captures from vergleich.browser.py and film.browser.py."""
import base64
import os
from pathlib import Path

from playwright.sync_api import sync_playwright
from rex_browser import launch

old, new, before, after, out = (
    Path(os.environ[name]) for name in
    ("REX_OLD", "REX_NEW", "REX_FILM_OLD", "REX_FILM_NEW", "REX_OUT")
)
out.mkdir(parents=True, exist_ok=True)
layout = """
async ({items,cols,width,height})=>{
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const gap=8, header=34;
  canvas.width=gap+cols*(width+gap);
  canvas.height=gap+Math.ceil(items.length/cols)*(height+header+gap);
  ctx.fillStyle='#0a1116';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.imageSmoothingQuality='high';ctx.font='bold 16px monospace';
  for(const [i,[title,src]] of items.entries()){
    const image=new Image();
    image.src=src;await image.decode();
    const x=gap+(i%cols)*(gap+width),y=gap+Math.floor(i/cols)*(gap+header+height);
    ctx.fillStyle='#14212a';ctx.fillRect(x,y,width,header);
    ctx.fillStyle=title.startsWith('main')?'#d2dde4':'#ffca75';
    ctx.fillText(title,x+10,y+23);
    ctx.drawImage(image,x,y+header,width,height);
  }
  return canvas.toDataURL('image/jpeg',.95).split(',')[1];
}
"""

with sync_playwright() as pw:
    browser = launch(pw, os.getenv("REX_BROWSER", "chrome"))
    page = browser.new_page()

    def sheet(name, cols, width, height, parts):
        items = [(title, "data:image/jpeg;base64," + base64.b64encode(path.read_bytes()).decode())
                 for title, path in parts]
        data = page.evaluate(layout, dict(items=items, cols=cols, width=width, height=height))
        (out / (name + ".jpg")).write_bytes(base64.b64decode(data))

    for mode, width, height in [("hoch", 390, 844), ("quer", 844, 390)]:
        sheet("colt-" + mode, 2, width, height, [
            (label + "   /   " + f"{phase} %", folder / f"{mode}-{i:02}.jpg")
            for i, phase in [(7, 46), (8, 52)]
            for label, folder in [("main  ac20615", old), ("V2  M1911", new)]
        ])
    sheet("colt-serie", 3, 506, 234, [
        (f"M1911   /   {phase} %", new / f"quer-{i:02}.jpg")
        for i, phase in enumerate([0, 8, 16, 22, 28, 34, 40, 46, 52, 58, 64, 76, 86, 94, 99.9])
    ])
    sheet("ladegriffe", 2, 640, 360, [
        (label + "   /   " + model + "   /   44 %", folder / f"griff-{wid}-2.jpg")
        for wid, model in [(33, "P90"), (23, "M4A1"), (38, "AK-47"), (43, "MG4")]
        for label, folder in [("main  ac20615", old), ("V2", new)]
    ])
    sheet("mobil", 4, 330, 714, [
        (label + "   /   " + quality.title(), folder / (quality + "-390.jpg"))
        for label, folder in [("main  ac20615", before), ("V2", after)]
        for quality in ("auto", "ultra")
    ])
    sheet("huefte-visier", 2, 768, 432, [
        (label + "   /   " + title, folder / (key + ".jpg"))
        for label, folder in [("main  ac20615", before), ("V2", after)]
        for key, title in [("huefte", "M4A1 aus der Hüfte"), ("visier", "M4A1 angelegt")]
    ])
    browser.close()

