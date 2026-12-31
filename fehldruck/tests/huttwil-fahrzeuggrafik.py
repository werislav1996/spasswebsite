"""Zwei echte WebGL-Kontextwechsel mit fünf Huttwiler GLBs, Besatzungen und Winde."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler


class Testseite(Handler):
    def do_GET(self):
        if self.path != '/':
            return super().do_GET()
        self.send_response(200)
        self.send_header('Content-Type', 'text/html')
        self.end_headers()
        self.wfile.write(b'<!doctype html><link rel="icon" href="data:,"><body></body>')


szene = """async () => {
  const {werkstatt} = await import('/fehldruck/huttwil/einsatz/fahrzeuge-bild.js')
  const {grafikFreigeben} = await import('/fehldruck/huttwil/einsatz/grafik.js')
  const T = THREE, renderer = new T.WebGLRenderer(), canvas = renderer.domElement
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(75, 1, .07, 800)
  renderer.setSize(64, 64)
  camera.position.set(0, 14, 32)
  camera.lookAt(0, 2, 0)
  scene.add(new T.HemisphereLight(0xffffff, 0x888888, 1))
  const ctx = {
    renderer, mobile:true, grafik:{schonend:false}, scene, camera, player:{x:0,y:0,z:0},
    muted:true, height:()=>0, time:0, model:{}, phase:'ride', einsammeln:()=>{}, shade:()=>{}
  }
  const view = werkstatt(ctx, () => {})
  const wagen = ['UH60','Mi8','Humvee','BTR80','Steinbock'].map((kind,i) => ({
    id:kind, kind, mode:i ? 'park' : 'ride', x:8*(i-2), y:0, z:0,
    aim:0, bank:0, pitch:0, yaw:0, recoil:0, door:.2, power:1, steer:0,
    turn:0, elevation:0, speed:0, troops:i<4 ? 4 : 0, hostile:i>0,
    hp:i===1 ? 20 : 50, maxHp:50, wreckAge:0
  }))
  const init = renderer.initTexture.bind(renderer)
  let uploads = 0, pixel = 0
  renderer.initTexture = map => {
    uploads++
    pixel += map.image.width * map.image.height
    init(map)
  }
  await view.prepare(wagen[0])
  await Promise.all(wagen.slice(1).map(view.prepare))
  const last = await view.loadCargo()
  scene.add(last)
  const messungen = []
  function messen() {
    for (let i=0; i<=20; i++) {
      for (const v of wagen) view.update(v,.1,v===wagen[0])
      last.visible = view.modelReady('Humvee')
      const vorher = uploads
      view.render()
      if (uploads - vorher > 1) throw Error('Mehr als ein Upload pro Bild')
      if (i===0 || i===20) renderer.render(scene,camera)
    }
    if (wagen.some(v => !view.modelReady(v.kind))) throw Error('Unvollständiges Fahrzeug')
    messungen.push({uploads, ...renderer.info.memory, bytes:pixel*4, gl:renderer.getContext().getError()})
    uploads = pixel = 0
  }
  messen()
  const ext = renderer.getContext().getExtension('WEBGL_lose_context')
  canvas.addEventListener('webglcontextlost', () => {
    view.contextLost()
    grafikFreigeben(ctx)
  })
  async function ereignis(name, ausloesen) {
    let timer
    const warten = new Promise((ok, fehler) => {
      canvas.addEventListener(name, ok, {once:true})
      timer = setTimeout(() => fehler(Error(name+' fehlt')), 20000)
    })
    ausloesen()
    await warten
    clearTimeout(timer)
  }
  for(let j=0; j<2; j++) {
    ctx.vehicleIR = true
    for(const v of wagen) view.update(v,.02)
    renderer.render(scene,camera)
    await ereignis('webglcontextlost', () => ext.loseContext())
    await new Promise(ok => setTimeout(ok,150))
    await ereignis('webglcontextrestored', () => ext.restoreContext())
    ctx.grafik.schonend = true
    ctx.vehicleIR = false
    view.restore()
    messen()
  }
  // Vom Flugpult aus dürfen die Fahrzeuge in dichtem Nebel weder
  // hinter der Karte hervortreten noch beim Aufklaren fehlen.
  ctx.flight = {air:()=>true, center:ctx.player}
  camera.position.y = 315
  for(const dunst of [1,0]) {
    ctx.clock = {dunst}
    for (const v of wagen) {
      view.update(v,.02)
      if (scene.getObjectByName(v.id).visible !== !dunst) throw Error('Nebelsicht '+v.id)
    }
  }
  for (const v of wagen) view.destroy(v)
  view.dispose()
  grafikFreigeben(ctx)
  const ende = {...renderer.info.memory, gl:renderer.getContext().getError()}
  renderer.dispose()
  return {messungen, ende}
}"""

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Testseite, directory=GAME.parent)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(
        executable_path=None if Path(pw.chromium.executable_path).exists() else which('chromium'),
        args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
    page = browser.new_page(has_touch=True, is_mobile=True, device_scale_factor=2, viewport={'width':810,'height':392})
    fehler = []
    page.on('pageerror', lambda e: fehler.append(str(e)))
    page.on('console', lambda m: fehler.append(m.text) if m.type == 'error' or 'INVALID_' in m.text else None)
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    page.add_script_tag(url='/assets/cast/three.min.js')
    result = page.evaluate(szene)
    browser.close()
    print(result)
    assert not fehler, fehler
    start, a, b = result['messungen']
    assert a == b and a['geometries'] == start['geometries'] > 0
    # 16 grosse Bilder, eine 256er- und eine 16er-Textur des UH-60.
    assert start['bytes'] == 4 * (16 * 512**2 + 256**2 + 16**2)
    assert a['bytes'] == 4 * (17 * 256**2 + 16**2)
    assert all(m['gl'] == 0 and m['textures'] == m['uploads'] == 18 for m in [start, a, b])
    assert result['ende'] == {'geometries': 0, 'textures': 0, 'gl': 0}
