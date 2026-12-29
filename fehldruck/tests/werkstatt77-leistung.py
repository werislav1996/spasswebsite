"""Die Handkamera in Chromium mit 4-facher CPU-Drosselung messen.

Die Bildrate ist ein lokaler Messwert von SwiftShader. Kein Grenzwert
für den Grafikchip eines bestimmten Mobiltelefons.
"""
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler

AUFBAU = """async () => {
 const {createArms}=await import('/fehldruck/arms.js')
 const {schiessstand}=await import('/fehldruck/progress.js')
 const {config,validConfig}=await import('/fehldruck/ausruestung.js')
 const {current}=await import('/fehldruck/weapons.js')
 const {vorfuehrung}=await import('/fehldruck/werkstatt-probe.js')
 const gl=new THREE.WebGLRenderer({antialias:false})
 gl.setSize(640,360)
 document.body.replaceChildren(gl.domElement)
 const rig=createArms({vorladen:false})
 const filme=[
  ['striker','reload',{magazine:'fenster75',schaft:'bogen75',barrel:'joch74'}],
  ['mg42','aim',{support:'carrier',optic:'reflex'}],
  ['six12','inspect',{magazine:'stern75',vorderschaft:'keil74'}],
  ['mg34','shot',{magazine:'gurt75',barrel:'lamelle74'}],
  ['mp9','reload',{akimbo:true}]
 ].map(([id,art,wahl])=>{
  const p={config:{...config({id}),...wahl}}
  if(!validConfig({id},null,p.config))throw Error('Testprofil '+id)
  const g=current(schiessstand(id,{[id]:p}).w)
  for(const [k,v] of Object.entries(wahl))if(g[k]!==v)throw Error(id+' '+k)
  return vorfuehrung(g,p,art)
 })
 window.runde=async () => {
  let aufrufe=0,dreiecke=0
  const intervall=[],tick=()=>new Promise(weiter=>requestAnimationFrame(weiter))
  await tick()
  let davor=performance.now()
  const start=davor
  for(const f of filme)for(let i=0;i<16;i++){
   const s=f.zeige(f.dauer*i/15)
   gl.clear()
   rig.render(gl,s,0,{low:true,mobile:true})
   aufrufe=Math.max(aufrufe,gl.info.render.calls)
   dreiecke=Math.max(dreiecke,gl.info.render.triangles)
   await tick()
   const jetzt=performance.now()
   intervall.push(jetzt-davor)
   davor=jetzt
  }
  if(gl.getContext().isContextLost())throw Error('WebGL-Kontext verloren')
  intervall.sort((a,b)=>a-b)
  return {bilder:intervall.length,fps:+(1000*intervall.length/(davor-start)).toFixed(1),
          p95_ms:Math.round(intervall[Math.ceil(.95*intervall.length)-1]),
          aufrufe,dreiecke,...gl.info.memory}
 }
}"""


def messen(browser, url):
    ctx = browser.new_context(viewport=dict(width=640, height=360), has_touch=True, is_mobile=True)
    try:
        page = ctx.new_page()
        page.set_default_timeout(180000)
        page.goto(url + 'tests/')
        page.add_script_tag(url='/assets/cast/three.min.js')
        page.evaluate(AUFBAU)
        dev = ctx.new_cdp_session(page)
        dev.send('Emulation.setCPUThrottlingRate', {'rate': 4})

        def bestand():
            dev.send('HeapProfiler.collectGarbage')
            werte = dev.send('Runtime.getHeapUsage')
            return round(werte['usedSize'] / (1024 ** 2), 2)

        # Shader und Modelle vor der Messung einmal in allen Posen darstellen.
        warm = page.evaluate('runde()')
        vorher = bestand()
        ergebnis = page.evaluate('runde()')
        nachher = bestand()
        print({**ergebnis, 'JS_MiB_vorher': vorher, 'JS_MiB_nachher': nachher}, flush=True)
        assert ergebnis['bilder'] == 80 and ergebnis['fps'] > 0
        assert ergebnis['aufrufe'] and ergebnis['dreiecke']
        assert ergebnis['geometries'] == warm['geometries']
        assert ergebnis['textures'] == warm['textures']
    finally:
        ctx.close()


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as srv, sync_playwright() as pw:
        Thread(target=srv.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),
                                     args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        try:
            messen(browser, f'http://127.0.0.1:{srv.server_port}/fehldruck/')
        finally:
            browser.close()
