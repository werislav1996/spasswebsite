"""Gleiche Zürcher Kameras für zwei lokale Repository-Stände, ohne HUD."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class Pruefserver(ThreadingHTTPServer):
    request_queue_size = 128


class Lokal(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def translate_path(self, path):
        # Das Referenzarchiv enthält nur das Spiel, die Engine bleibt für beide Bilder gleich.
        if path == "/assets/cast/three.min.js":
            return str(SPIEL.parent / "assets/cast/three.min.js")
        return super().translate_path(path)


SPIEL = Path(__file__).resolve().parents[1]
# Fussposition und Blickziel in Weltmetern. Die Augen sind 1,65 m höher.
BLICKE = {
    "wende": ([17.925, 11.4, 16.144], [18.65, 10.6, 19.8]),
    "hausecke": ([19.865, 10, 19.42], [20.0, 12.50, 13.0]),
    "haustuer": ([17.875, 12, 13.40], [19.95, 12.65, 13.61]),
    "wohnung": ([17.875, 12, 11.39], [18.05, 13.01, 13.40]),
    "schwelle": ([19.35, 0, 14.05], [21.07, 1.10, 14.05]),
    "windfang": ([-2.07, 0, 13.68], [-2.07, 1.06, 11.61]),
    "briefkaesten": ([-2.07, 0, 12.4], [-2.07, 1.15, 15.0]),
    "unterseite": ([23.82, 0, 18.7], [18.85, 4.73, 16.60]),
    "fenster": ([18.895, 6, 19.78], [23.82, 3.33, 34]),
}
KAMERA = """async () => {
 const {buildSwiss}=await import('./swiss-welt.js'),{karte}=await import('./swiss-karte.js')
 const m=karte('swiss01'),scene=new THREE.Scene()
 const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 const camera=new THREE.PerspectiveCamera(67,innerWidth/innerHeight,.048,196)
 renderer.setSize(innerWidth,innerHeight)
 document.body.appendChild(renderer.domElement)
 const welt=buildSwiss(scene,m,{},camera)
 const sw={n:1,phase:2,doors:m.doors.map(()=>({open:1})),auftakt:{tv:true,nei:true,ausgeruestet:true}}
 window.aufnahme=([[x,y,z],ziel])=>{
  const p={x,y,z}
  welt.update({op:m.id,t:4.32,p,sw},1/60,{})
  camera.position.set(x,y+1.65,z)
  camera.lookAt(...ziel)
  renderer.render(scene,camera)
 }
 window.ende=()=>{welt.dispose();renderer.dispose()}
}"""


def bilder(spiel, ziel, stand):
    ziel.mkdir(parents=True, exist_ok=True)
    with Pruefserver(("127.0.0.1", 0), partial(Lokal, directory=spiel.parent)) as site, sync_playwright() as pw:
        Thread(target=site.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel="chrome", args=["--enable-gpu", "--use-angle=d3d11", "--mute-audio"])
        try:
            page = browser.new_page(viewport={"width": 1152, "height": 648})
            fehler = []
            page.on("pageerror", lambda e: fehler.append(str(e)))
            page.on("console", lambda m: fehler.append(m.text[:700]) if m.type == "error" else None)
            page.on("requestfailed", lambda r: fehler.append(f"{r.url} {r.failure}"))
            page.on("response", lambda r: fehler.append(r.url) if r.status >= 400 else None)
            page.route("**/fehldruck/probe", lambda r: r.fulfill(content_type="text/html", body=
                '<meta charset="utf-8"><link rel="icon" href="data:,"><body style="margin:0">'
                '<script src="../assets/cast/three.min.js"></script>'))
            page.goto(f"http://127.0.0.1:{site.server_port}/fehldruck/probe")
            try:
                page.evaluate(KAMERA)
            except Exception:
                print(fehler, flush=True)
                raise
            for name, blick in BLICKE.items():
                page.evaluate("q=>aufnahme(q)", blick)
                page.screenshot(path=ziel / f"{name}-{stand}.jpg", quality=92)
                assert not fehler, fehler
            page.evaluate("ende()")
        finally:
            browser.close()
            site.shutdown()


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--vorher", type=Path, help="fehldruck-Verzeichnis des unveränderten Vergleichsstands")
    parser.add_argument("--shots", type=Path, default=SPIEL / "previews/zuerich-2212/treppe")
    args = parser.parse_args()
    bilder((args.vorher or SPIEL).resolve(), args.shots, "vorher" if args.vorher else "nachher")
