"""72 WebGL-Ansichten aus dem Spiel und eine lokale Vergleichsgalerie erzeugen.

Python mit Playwright und installiertem Google Chrome. Aufruf im Repository

    python tools/miaulennium-screens.py --out ../Miaulennium-Pruefung

Die Aufnahmen zeigen die Kartenansicht mit Dosen und Gegenständen, ohne HUD und
ohne laufendes Gefecht. Eine erneute Ausführung ersetzt gleichnamige Aufnahmen.
"""
import argparse
import base64
import hashlib
from html import escape
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SOURCES = [
    "assets/cast/three.min.js",
    "miaulennium/local.js",
    "miaulennium/maps.js",
    "miaulennium/dominion.js",
    "miaulennium/environments.js",
    "miaulennium/models.js",
    "miaulennium/armory.js",
    "miaulennium/combat.js",
    "miaulennium/physics.js",
    "miaulennium/game.js",
    "miaulennium/gauntlets.js",
    "miaulennium/passages.js",
    "miaulennium/decor.js",
    "miaulennium/view.js",
]

# Das Spiel schwenkt die Vorschaukamera. An jedem Aufnahmezeitpunkt nur diesen
# Schwenk ausgleichen, damit der Bildausschnitt der gespeicherten Ansicht folgt.
PREVIEW = """() => {
    MIA.offline=true;
    const view = new MIA.View(document.querySelector('canvas'), {resolution:100});
    window.loadMap = i => {
        const pending=[];
        const manager=THREE.DefaultLoadingManager;
        const start=manager.itemStart.bind(manager);
        let finish;
        const ready = new Promise(r=>finish=r);
        manager.onLoad=finish;
        manager.itemStart=url=>{pending.push(url);start(url)};
        try { view.load(MIA.makeMap(i)); } finally { manager.itemStart=start; }
        return pending.length?ready.then(()=>{manager.onLoad=undefined}):true;
    };
    window.draw = (i,j) => {
        if (view.map?.id !== i) view.load(MIA.makeMap(i));
        const t = 2.2 + j * .85;
        const preset = view.map.views[j];
        const eye = {...preset.eye};
        eye.x -= Math.sin(t * .24) * 1.6;
        eye.y -= Math.sin(t * .33) * .45;
        view.view = {eye, target:preset.target};
        view.preview(t, 1/60);
        const {render} = view.r.info;
        return [view.map.name, view.canvas.toDataURL('image/jpeg',.942).split(',')[1],
                render.calls, render.triangles];
    };
}"""

def capture(browser, out):
    page = browser.new_page(viewport={"width":1280, "height":720})
    errors = []
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_content("<style>*{margin:0}canvas{height:100vh;width:100vw}</style><canvas></canvas>")
    for source in SOURCES:
        page.add_script_tag(path=str(ROOT / source))
    page.evaluate(PREVIEW)
    rows, hashes = [], set()
    for i in range(9):
        page.evaluate("i => loadMap(i)",i)
        images = []
        for j in range(8):
            name, data, calls, triangles = page.evaluate("p => draw(...p)", [i,j])
            image = base64.b64decode(data)
            hashes.add(hashlib.sha256(image).digest())
            target = out / f"{i+1:02d}-{name.replace(' ', '-')}-{j+1:02d}.jpg"
            target.write_bytes(image)
            print(target.name, calls, "Zeichenaufrufe", triangles, "Dreiecke")
            images.append(target.name)
        rows.append((name, images))
    page.close()
    if errors:
        raise RuntimeError("\n".join(errors))
    if len(hashes) != 72:
        raise RuntimeError("Mindestens zwei Ansichten sind identisch.")
    return rows

def gallery(browser, out, rows):
    html = '''<!doctype html><html lang="de-CH"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Unreal Tedament · Die neun Arenen</title><style>
body{margin:0;padding:1.5vw;background:linear-gradient(110deg,#15202b,#050b10 70%);color:#edf6f8;font:14px Arial}
header,section{display:grid;grid-template-columns:9% repeat(8,1fr);align-items:center;gap:.35vw;border-bottom:1px solid #4c5663;padding:.44vw 0}
h1{font:italic 900 2.2vw Arial;margin:.4vw 0;color:#ffbd62;letter-spacing:.06em}p{margin-top:0;color:#a8c2d2;font-size:max(.87vw,12px)}
h2{font:italic 800 1.05vw/1.1 Arial;margin:0;text-transform:uppercase}small{display:block;color:#ffb25b;font:700 .86vw monospace;margin-bottom:.4vw}
img{display:block;width:100%;box-sizing:border-box;border:1px solid #495667}a:hover img,a:focus img{border-color:#fabb61}
dialog{width:min(1280px,90vw);border:1px solid #8293a1;background:#0b161c;color:#fafafa}
dialog::backdrop{background:#000d}button{color:white;background:#344051;border:1px solid #8193a1;padding:6px 18px;cursor:pointer}
nav{display:flex;justify-content:space-between;align-items:center;padding:9px 0 0}
@media(max-width:950px){section{grid-template-columns:repeat(2,1fr)}h2,small{font-size:14px}h2{grid-column:1/-1}h1{font-size:24px}small{display:inline;margin-right:6px}section{gap:6px;padding:12px 0}}
</style><h1>UNREAL TEDAMENT</h1>
<p>NASSFUTTER STUDIOS &nbsp; • &nbsp; Neun Arenen im Vergleich &nbsp; / &nbsp; 72 WebGL-Ansichten mit Gegenständen und Dosen &nbsp; / &nbsp; Ein Bild öffnet die Grossansicht. Mit den Pfeiltasten blättern.</p>'''
    for i, (name, images) in enumerate(rows, 1):
        html += f'<section><h2><small>{i:02d}</small>{escape(name)}</h2>'
        for j, image in enumerate(images, 1):
            src = escape(image)
            html += f'<a href="{src}"><img src="{src}" alt="{escape(name)} · {j}"></a>'
        html += "</section>"
    html += '''<dialog><img id="large" alt=""><nav><button id="back">←</button><span id="caption"></span><button id="close">Schliessen</button><button id="next">→</button></nav></dialog>
<script>
const shots=[...document.querySelectorAll('a')], dlg=document.querySelector('dialog');let current;
function openImage(i){current=(i+shots.length)%shots.length;large.src=shots[current].href;caption.textContent=large.alt=shots[current].firstChild.alt;if(!dlg.open)dlg.showModal()}
shots.forEach((a,i)=>a.onclick=e=>{e.preventDefault();openImage(i)});document.querySelector('#close').onclick=()=>dlg.close();back.onclick=()=>openImage(current-1);next.onclick=()=>openImage(current+1);
document.onkeydown=e=>{if(dlg.open&&e.key.startsWith('Arrow'))openImage(current+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))}
</script></html>'''
    file = out / "Uebersicht.html"
    file.write_text(html, encoding="utf8")
    page = browser.new_page(viewport={"width":2880,"height":700})
    page.goto(file.as_uri())
    page.wait_for_function("""() => [...document.querySelectorAll("a img")].every(x =>
        x.complete && x.naturalWidth === 1280 && x.naturalHeight === 720)""")
    page.screenshot(path=out / "Uebersicht.jpg",quality=93,full_page=True)
    page.locator("a").first.click()
    page.keyboard.press("ArrowRight")
    if page.locator("#caption").inner_text() != rows[0][0] + " · 2":
        raise RuntimeError("Die Galerie blättert nicht zur zweiten Aufnahme.")
    page.close()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=ROOT.parent/"Miaulennium-Pruefung")
    out = parser.parse_args().out.resolve()
    out.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", args=["--enable-webgl","--enable-unsafe-swiftshader"])
        print("Chrome", browser.version)
        gallery(browser, out, capture(browser, out))
        browser.close()
    print(out / "Uebersicht.html")

if __name__ == "__main__":
    main()
