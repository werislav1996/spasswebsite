"""Treppenvergleich im statisch ausgelieferten Spiel mit identischen Kameras."""
from argparse import ArgumentParser
from functools import partial
import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

SPIEL = Path(__file__).resolve().parents[1]
# Kameraposition (Augenhöhe), Blickpunkt und Sichtfeld in Grad.
BLICK = {
    1: {'hof': ([23.82, 1.65, 18.7], [18.85, 4.73, 16.6], 67)},
    2: {f'ausbau-{i}': ([-136.8, 8.82, -62.4], [-127.6, 8.04, -71.54], 57) for i in range(1, 6)},
    4: {'glas': ([6.3, 3.4, -6], [2.25, 2.7, -5.7], 70)},
    5: {'kai': ([-223.6, 1.1, -111.05], [-204, 4.12, -110.9], 65),
        'kai-oben': ([-202.63, 5.5, -108.1], [-214, 1.38, -109], 67)},
    7: {'bergung': ([-134, 13.32, -70.3], [-128.92, 15.1, -81.2], 68),
        'fern': ([-143.4, 20.8, -88.9], [-129.5, 13.91, -78], 58)},
    8: {'abgang': ([45, 1.5, 5.93], [38, 3.48, 4.7], 73),
        'unterseite': ([38.88, 1.29, 7.97], [39.19, 2.3, 4.72], 79)},
    9: {'aussen': ([485.5, 143.56, 43.82], [485.5, 144.55, 48], 67),
        'innen': ([499, 143.56, -28.82], [499, 144.55, -33], 67)},
    12: {'seitensteg': ([33.53, 13.36, 16.75], [35.875, 15.25, 8.75], 71),
         'streifwinkel': ([33.6, 13.24, 11.74], [34.33, 14.95, 8.76], 71)}
}


class Server(ThreadingHTTPServer):
    request_queue_size = 128


class Lokal(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def translate_path(self, path):
        if path == "/assets/cast/three.min.js":
            return str(SPIEL.parent / "assets/cast/three.min.js")
        return super().translate_path(path)


WELT = """async n => {
 const {buildSwiss,weg}=await import('./swiss-welt.js'),{karte}=await import('./swiss-karte.js')
 const {newGame}=await import('./mission.js')
 const s=newGame(false,'swiss'+String(n).padStart(2,'0')),m=karte(s.op)
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(67,innerWidth/innerHeight,.048,220)
 const gl=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 gl.setSize(innerWidth,innerHeight)
 document.body.appendChild(gl.domElement)
 // Nur die Projektion ändern, während der Szenenzustand eingefroren ist.
 // Jeweils das mittlere Bildviertel mit und ohne Clipwechsel vergleichen.
 window.tiefenprobe=()=>{
  const c=gl.getContext(),W=innerWidth/2,H=innerHeight/2
  const lesen=(nah,fern)=>{
   cam.near=nah;cam.far=fern;cam.updateProjectionMatrix();gl.render(scene,cam)
   const daten=new Uint8Array(W*H*4)
   c.readPixels(W/2,H/2,W,H,c.RGBA,c.UNSIGNED_BYTE,daten)
   return daten
  }
  const a=lesen(.048,220)
  const aenderung=b=>{
   let n=0
   for(let i=0;i<b.length;i+=4)if(Math.max(...[0,1,2].map(j=>Math.abs(a[i+j]-b[i+j])))>18)n++
   return n
  }
  const gleich=aenderung(lesen(.048,220)),nah=aenderung(lesen(.085,220)),fern=aenderung(lesen(.048,330))
  const zurueck=aenderung(lesen(.048,220))
  return {pixel:W*H,gleich,nah,fern,zurueck,tiefenbits:c.getParameter(c.DEPTH_BITS)}
 }
 if(n===2){
  // Originale Abmessungen und Drehfolge aus dem Renderer, neutrale
  // Beleuchtung für die Prüfung der Schnittkanten und Flächennormalen.
  const e=m.ways.find(r=>r.a.name==='Antritt Nord'&&r.kind==='stairs')
  const teile=[],form=new THREE.BoxGeometry()
  function teil(stufe,x,y,z,w,h,d,farbe,rx=0,ry=0){
   const material=new THREE.MeshLambertMaterial({color:farbe,transparent:stufe===4,opacity:stufe===4?.38:1})
   const obj=new THREE.Mesh(form,material)
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,0,'YXZ')
   scene.add(obj);teile.push({obj,stufe})
  }
  weg({box(x,y,z,w,h,d,farbe,stil,rx,ry){
   const stufe=h===.234||h===.012?1:h===.41?2:h===.186||h===.312?3:5
   teil(stufe,x,y,z,w,h,d,farbe,rx,ry)
  }},m,{accent:0xe69836},e)
  for(const b of m.solids)if(b.id==='Treppenwange'&&Math.abs(b.z-e.a.z)<1.46&&b.x>e.a.x&&b.x<e.b.x)
   teil(4,b.x,b.y,b.z,b.w,b.h,b.d,b.farbe)
  if(![1,2,3,4,5].every(i=>teile.some(t=>t.stufe===i)))throw Error('Baugruppe fehlt')
  scene.background=new THREE.Color(0x23303c)
  scene.add(new THREE.HemisphereLight(0xf2fcff,0x666452,1.9))
  const licht=new THREE.DirectionalLight(0xffe1be,1.35);licht.position.set(-3,5,2);scene.add(licht)
  window.aufnahme=([auge,ziel,fov,stufe])=>{
   for(const t of teile)t.obj.visible=t.stufe<=stufe
   cam.position.set(...auge);cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(...ziel);gl.render(scene,cam)
  }
  window.ende=()=>{form.dispose();gl.dispose()}
  return
 }
 const welt=buildSwiss(scene,m,{},cam)
 for(const t of s.sw.doors)t.open=t.ziel=1
 window.aufnahme=([auge,ziel,fov])=>{
  const [x,y,z]=auge
  Object.assign(s.p,{x,y:y-1.65,z})
  cam.position.set(...auge)
  cam.fov=fov
  cam.updateProjectionMatrix()
  cam.lookAt(...ziel)
  welt.update(s,1/60,{},cam.position)
  gl.render(scene,cam)
 }
 window.ende=()=>{welt.dispose();gl.dispose()}
}"""


def vergleich(stand, ausgabe, kapitel, tiefe):
    messung = {}
    wurzel = (stand or SPIEL).resolve()
    ausgabe.mkdir(parents=True, exist_ok=True)
    with Server(("127.0.0.1", 0), partial(Lokal, directory=wurzel.parent)) as web, sync_playwright() as pw:
        Thread(target=web.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', args=['--enable-gpu', '--use-angle=d3d11', '--mute-audio'])
        try:
            for n, ansichten in BLICK.items():
                if (kapitel and n not in kapitel) or (stand and n == 2):
                    continue
                page = browser.new_page(viewport={'width': 960, 'height': 540})
                fehler = []
                page.on("pageerror", lambda e: fehler.append(str(e)))
                page.on("console", lambda m: fehler.append(m.text) if m.type == 'error' else None)
                page.route("**/fehldruck/probe", lambda r: r.fulfill(content_type="text/html", body=
                           '<meta charset="utf-8"><link rel="icon" href="data:,"><body style="margin:0">'
                           '<script src="../assets/cast/three.min.js"></script>'))
                page.goto(f'http://127.0.0.1:{web.server_port}/fehldruck/probe')
                page.evaluate(WELT, n)
                for name, daten in ansichten.items():
                    if n == 2:
                        daten = (*daten, int(name[-1]))
                    page.evaluate('s=>aufnahme(s)', daten)
                    path = ausgabe / f'{n:02}-{name}-{"vorher" if stand else "nachher"}.jpg'
                    page.screenshot(path=path, quality=86)
                    if tiefe:
                        messung[path.name] = page.evaluate('tiefenprobe()')
                        assert not messung[path.name]['gleich'] and not messung[path.name]['zurueck'], messung[path.name]
                    assert not fehler, fehler
                    print(path.name, flush=True)
                page.evaluate('ende()')
                page.close()
            if tiefe:
                tiefe.write_text(json.dumps(messung, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        finally:
            browser.close()
            web.shutdown()


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('--vorher', type=Path, help='Unverändertes fehldruck-Verzeichnis')
    parser.add_argument('--shots', type=Path, default=SPIEL / 'previews/level-treppen')
    parser.add_argument('--kapitel', type=int, nargs='+', help='Interne Kapitelnummern für einen Nachtest')
    parser.add_argument('--tiefe', type=Path, help='Optionale JSON-Datei für die Projektionsprobe')
    args = parser.parse_args()
    vergleich(args.vorher, args.shots, args.kapitel, args.tiefe)
