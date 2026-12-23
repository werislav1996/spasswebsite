"""#07 · WebGL-Nahaufnahmen mit Originalmodellen in Schattenried.

python -B tests/level-panzerbild.py
Verwendet eine lokale Seite, eine Kamera und einen WebGL-Kontext. Die beiden
Türphasen sind angestossene Testfälle, ebenso die Position der AC-130-Optik.
"""
import base64
import functools
import http.server
from contextlib import contextmanager
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler

AUFBAU = r"""
async () => {
 const [{newGame},{karte},{buildSwiss},{fuhrpark,achse,lokal},{cast},{loadCast},
        {ausladen,abfahrt,konvoiSchritt},{lesen},{inDeckung},{wall,len}]=await Promise.all(
  ['mission','swiss-karte','swiss-welt','swiss-fuhrpark','actors','paper',
   'swiss-konvoi','swiss-lauf','swiss-fahrzeugrahmen','space'].map(n=>import('./'+n+'.js')))
 const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(36,16/9,.048,500)
 const renderer=new T.WebGLRenderer({canvas:document.getElementById('view'),antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(768,432)
 const gl=renderer.getContext(),start=newGame(false,'swiss10'),m=karte(start.op)
 start.difficulty='normal'
 const welt=buildSwiss(scene,m,{},camera),park=fuhrpark(scene,camera,m,welt.kit,renderer)
 const licht=new T.DirectionalLight(0xfffbed,2.12)
 licht.position.set(-7,13,5)
 scene.add(new T.HemisphereLight(0xfffcf0,0x9b9aa4,1.69),licht)
 const figuren=cast(new T.Group(),await loadCast(),start,scene)
 const wagen=(s,id)=>s.sw.konvoi.find(v=>v.id==='swiss10/'+id)
 const pruefe=(a,meldung)=>{if(!a)throw Error(meldung)}
 function ausstieg(u){
  const s=structuredClone(panzer),v=wagen(s,'panzer2')
  Object.assign(v,{zustand:'öffnen',stand:s.t,speed:0,door:1})
  // Erst die echte Weglänge und Dauer bestimmen, dann den Zielzeitpunkt laden.
  ausladen(s,v,0,()=>{})
  pruefe(v.ausstieg?.figur===v.sitze[0],'Ausstieg blockiert')
  const dt=v.ausstieg.dauer*u
  s.t+=dt
  ausladen(s,v,dt,()=>{})
  const q=lesen(JSON.stringify(s))
  pruefe(q&&Math.abs(wagen(q,'panzer2').ausstieg.u-u)<1e-6,'Türphase nach Laden')
  return q
 }
 function ausfahrt(id,fertig){
  // Beide Wagen stehen hinter geschlossenen Rolltoren. Für die Nahblicke
  // fahren sie mit der Konvoisteuerung aus W1 und P2 ins Freie.
  const s=structuredClone(start),v=wagen(s,id),stumm=()=>{}
  abfahrt(s,v,stumm)
  for(let j=0;j<50*60&&!fertig(v);j++){
   s.t+=1/60
   konvoiSchritt(s,1/60,stumm,stumm,stumm)
  }
  const q=lesen(JSON.stringify(s))
  pruefe(q&&fertig(wagen(q,id)),'Abfahrt '+id)
  return q
 }
 const panzer=ausfahrt('panzer2',v=>v.zustand==='Posten')
 const apc=ausfahrt('schuetze1',v=>v.strecke>=29&&v.zustand==='unterwegs')
 const stufen={zu:panzer,fahrt:apc,innen:ausstieg(.64),aussen:ausstieg(.95)}
 const paare=new Map()
 window.foto=([name,id,phase,auge,ziel,fov,ir])=>{
  const s=structuredClone(stufen[phase]),v=wagen(s,id)
  const ort=achse(v,...auge),mitte=achse(v,...ziel)
  const d=len(ort,mitte),strahl={x:(mitte.x-ort.x)/d,y:(mitte.y-ort.y)/d,z:(mitte.z-ort.z)/d}
  pruefe(wall(s,ort,strahl,d+2).body?.fahrzeug===v.id,'Sicht verdeckt '+name)
  Object.assign(s.p,{x:ort.x,y:ort.y-1.58,z:ort.z})
  // Nur der Moduswechsel der Optik und die Nahkamera werden vorgegeben.
  // Welt, Wagen und alle regulären Personen verwenden die Spiel-Shader.
  s.sw.seat=ir?'ac':null
  camera.position.set(ort.x,ort.y,ort.z);camera.lookAt(mitte.x,mitte.y,mitte.z)
  camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
  const optionen={mobile:false,low:false}
  welt.update(s,0,optionen,camera.position)
  park.update(s,0,optionen)
  figuren.update(s,0,{...optionen,camera,spielansicht:true,viewHeight:432})
  const modell=scene.getObjectByName('Fahrzeug · '+v.id)
  pruefe(modell?.visible&&!!modell.userData.ir===ir,'Fahrzeug oder IR fehlt')
  const sichtbar=[]
  for(const i of v.sitze){
   const r=figuren.rigs[i],e=s.enemies[i]
   const frei=phase==='aussen'&&i===v.sitze[0]
   pruefe(e.board===v.id&&inDeckung(s,e)!==frei,'Zuordnung '+i)
   pruefe(r.root.visible===frei&&!!r.root.userData.ir===(frei&&ir),'Figur '+i)
   if(frei)sichtbar.push(i)
   else pruefe(!r.loot.visible&&!r.second?.loot.visible&&!r.lamp?.visible&&!r.shadow?.visible,'Anbauteile '+i)
  }
  renderer.render(scene,camera)
  pruefe(!gl.isContextLost()&&renderer.info.render.triangles>0,'WebGL')
  let unterschied=0
  if(phase==='innen'||phase==='aussen'){
   const pixel=new Uint8Array(768*432*4)
   gl.readPixels(0,0,768,432,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
   if(phase==='innen')paare.set(ir,pixel)
   else{
    const alt=paare.get(ir)
    for(let j=0;j<pixel.length;j+=4)if(Math.abs(pixel[j]-alt[j])+Math.abs(pixel[j+1]-alt[j+1])+Math.abs(pixel[j+2]-alt[j+2])>96)unterschied++
    pruefe(unterschied>250,'Bildpaar ohne sichtbaren Unterschied')
   }
  }
  const e=s.enemies[v.sitze[0]]
  return {bild:renderer.domElement.toDataURL('image/jpeg',.89).split(',')[1],sichtbar,
   id:v.id,u:v.ausstieg?.u??0,seitlich:+lokal(v,e).x.toFixed(3),unterschied}
 }
}
"""

# Koordinaten relativ zur Wanne in der Reihenfolge seitlich, längs, Höhe.
SEITE = ([-8.1, 1.5, 2.7], [-.85, -.85, 1.38], 33)
LUFT = ([-10.1, -3.6, 14.4], [-.7, -.47, 1.1], 19)
SERIE = [
    ('01-panzer', 'panzer2', 'zu', [-7.9, -10.6, 3.82], [0, -.63, 1.55], 26, False),
    ('02-apc', 'schuetze1', 'fahrt', [-10, 4, 2.8], [0, 0, 1.4], 27, False),
    ('03-innen', 'panzer2', 'innen', *SEITE, False),
    ('04-aussen', 'panzer2', 'aussen', *SEITE, False),
    ('05-waerme-innen', 'panzer2', 'innen', *LUFT, True),
    ('06-waerme-aussen', 'panzer2', 'aussen', *LUFT, True),
]

@contextmanager
def sitzung():
    handler = functools.partial(Handler, directory=GAME.parent)
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as web, sync_playwright() as pw:
        Thread(target=web.serve_forever, daemon=True).start()
        br = pw.chromium.launch(args=['--enable-unsafe-swiftshader', '--mute-audio'])
        try:
            print('Chromium', br.version, flush=True)
            page = br.new_page()
            fehler = []
            page.on('pageerror', lambda e: fehler.append(str(e)))
            page.on('console', lambda m: fehler.append(m.text) if m.type == 'error' else None)
            page.on('response', lambda r: fehler.append(r.url) if r.status >= 400 else None)
            page.route('**/panzer.html', lambda r: r.fulfill(content_type='text/html',
                       body='<!DOCTYPE html><link rel="icon" href="data:,"><canvas id="view"></canvas>'
                            '<div id="game"><div id="ammo"></div><div id="touch"></div></div>'
                            '<script src="../assets/cast/three.min.js"></script>'))
            page.goto(f'http://127.0.0.1:{web.server_port}/fehldruck/panzer.html')
            page.evaluate(AUFBAU)
            yield page
            if fehler:
                raise ValueError(fehler)
        finally:
            br.close()
            web.shutdown()

def aufnehmen(page, serie=SERIE):
    out = GAME / 'previews' / 'level-panzer'
    out.mkdir(exist_ok=True)
    for q in serie:
        antwort = page.evaluate('q=>foto(q)', q)
        bild = base64.b64decode(antwort.pop('bild'))
        (out / (q[0] + '.jpg')).write_bytes(bild)
        print(q[0], antwort, len(bild), 'Bytes', flush=True)

if __name__ == '__main__':
    with sitzung() as p:
        aufnehmen(p)
