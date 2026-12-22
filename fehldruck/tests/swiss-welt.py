"""Bild- und Ressourcenprobe der Karten ohne Gegner. Keine Missionsdurchläufe."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser import Handler,GAME

setup="""async () => {
 const {buildSwiss}=await import('./swiss-welt.js'),{karte}=await import('./swiss-karte.js')
 const scene=new THREE.Scene(),renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 const camera=new THREE.PerspectiveCamera(67,16/9,.048,196)
 renderer.setSize(960,540);document.body.appendChild(renderer.domElement)
 let map,world
 window.bild=(n,ort,angle=0,sendung=0)=>{
  if(n!==map?.n){
   if(world){
    world.dispose()
    if(scene.children.length||camera.far!==196||renderer.info.memory.textures||renderer.info.memory.geometries)
      throw Error('Ressourcen nach Ortswechsel '+JSON.stringify(renderer.info.memory))
   }
   map=karte('swiss'+String(n).padStart(2,'0'))
   world=buildSwiss(scene,map,{},camera)
  }
  const p=ort?map.nodes[ort]:map.start
  if(!p)throw Error('Kein Ort '+ort)
  const sw={phase:p.phase,doors:map.doors.map(()=>({open:.275})),signal:sendung>0?1:0,n:map.n}
  world.update({t:4.32,p,sw},1/60,{})
  if(sendung)world.update({t:4.32+sendung,p,sw},1/60,{})
  camera.position.set(p.x,p.y+1.56,p.z)
  camera.rotation.set(-.092,-(angle+(ort?0:p.yaw)),0,'YXZ')
  camera.updateMatrixWorld()
  renderer.render(scene,camera)
  for(const b of map.props)if(!Number.isFinite(b.x+b.y+b.z+b.w+b.h+b.d))throw Error(b.type)
  return {ort:ort||p.name,n,ausstattung:map.props.length,geometrien:renderer.info.memory.geometries,
    texturen:renderer.info.memory.textures,drawcalls:renderer.info.render.calls}
 }
 window.ende=()=>{
  world.dispose()
  if(scene.children.length||camera.far!==196||renderer.info.memory.textures||renderer.info.memory.geometries)
   throw Error('Ressourcen am Ende '+JSON.stringify(renderer.info.memory))
  renderer.dispose()
 }
}"""
ton="""async () => {
 const {createAudio}=await import('./audio.js'),{newGame}=await import('./mission.js')
 const a=createAudio()
 if(!await a.unlock())throw Error('Web Audio liess sich nicht aktivieren')
 const vor=a.stats().files
 a.update(newGame(false,'swiss01'),1/60)
 for(let j=0;j<100&&a.stats().files<vor+8;j++)await new Promise(resolve=>setTimeout(resolve,30))
 if(a.stats().files!==vor+8)throw Error('Fehlende SWISSMAN-Clips')
 const orte=[]
 for(let i=1;i<=12;i++){
  a.reset()
  const s=newGame(false,'swiss'+String(i).padStart(2,'0'))
  a.update(s,1/60)
  const q=a.stats()
  if(q.failed||!q.ready||q.state!=='running'||!q.loops)throw Error(JSON.stringify(q))
  orte.push([s.op,q.room,q.loops])
 }
 a.reset()
 if(a.stats().loops||a.stats().active)throw Error('Verwaiste Audioquelle')
 a.pause()
 return {orte,takes:a.stats().files-vor}
}"""
blicke={
 1:['Wohnzimmer','Marktplatz/1.57','Abonnementsbüro','Drucksaal/3.14'],
 2:['Personalkontrolle/3.14','Frachthangar','Flieger/-1.57'],
 3:['Parkfelder','Servicehalle','Ersatzteillager/1.57'],
 4:['Doppelgarage/3.14','Wohnzimmer/-1.57','Wohnküche/1.57','Bibliothek/3.14','Aufnahmeraum/1.57','Podest 5/3.14','Gartenhaus','Bootsanleger/-1.57'],
 5:['Bildwagen','Alte Markthalle/3.14','Konditorei'],
 6:['Hallensteg/3.14','Segelmacherei','Landefeld'],
 7:['Unterer Lauf/1.57','Steinbrücke/-1.57','Streckenposten','Festungstor/1.57'],
 8:['Wartungsbrücke/3.14','Stationszimmer','Lift oben/1.57'],
 9:['Bergrettung','Glasgang/1.57','Flugplatzrand/3.14'],
 10:['Westhangar','Fernstation/3.14','Druckvorstufe'],
 11:['Werkring/1.57','Glasdach/1.57','Malersaal'],
 12:['Rang/3.14','Bildtechnik','Presselounge','Dachterrasse/1.57','Dachterrasse/1.57/1','Dachterrasse/1.57/6']
}
if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('nummer',nargs='*',type=int)
    parser.add_argument('--ort',action='append',default=[])
    parser.add_argument('--shots',type=Path)
    parser.add_argument('--ton',action='store_true',help='Web-Audio-Ladevorgang, Mischpult und Rücksetzen mitprüfen')
    parser.add_argument('--blicke',action='store_true',help='Innenräume, Nebenbauten, erhöhte Übergänge und Schlussbild')
    o=parser.parse_args()
    if o.shots:o.shots.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as web,sync_playwright() as pw:
        Thread(target=web.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--mute-audio','--autoplay-policy=no-user-gesture-required'])
        page=browser.new_page(viewport={'width':960,'height':540})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.route('**/fehldruck/welt-probe',lambda r:r.fulfill(content_type='text/html',body='<meta charset="utf-8"><link rel="icon" href="data:,"><body style="margin:0"><script src="../assets/cast/three.min.js"></script>'))
        page.goto(f'http://127.0.0.1:{web.server_port}/fehldruck/welt-probe')
        page.evaluate(setup)
        if o.ton:
            page.add_script_tag(url='/assets/audio/clips.js')
            print(page.evaluate(ton),flush=True)
            assert not errors,errors
        for n in o.nummer or range(1,13):
            for ort in ['',*o.ort,*(blicke[n] if o.blicke else [])]:
                name,_,view=ort.partition('/')
                angle,_,signal=view.partition('/')
                info=page.evaluate('([n,ort,winkel,signal])=>bild(n,ort,winkel,signal)',[n,name,float(angle or '0'),float(signal or '0')])
                print(info,flush=True)
                if o.shots:page.screenshot(path=o.shots/f"{n:02}-{name or 'Start'}{angle}{'-Sendung'+signal if signal else ''}.jpg",quality=90)
                assert not errors,errors
        page.evaluate("ende()")
        browser.close()
        web.shutdown()
