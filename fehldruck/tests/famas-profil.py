"""Gleicher Ausschnitt für Seitenprofil, Front, Spielansicht und Optiken."""
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from sys import argv
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

ziel = Path(argv[1])
ziel.mkdir(parents=True, exist_ok=True)
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page()
    page.route('**/profil', lambda r: r.fulfill(content_type='text/html', body='<script src="../assets/cast/three.min.js"></script>'))
    page.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/profil')
    bilder = page.evaluate("""async()=>{
      const {benchModel,createArms}=await import('./arms.js'), W=await import('./weapons.js')
      const {plateLight}=await import('./arms-mesh.js'),rig=createArms()
      const r=new THREE.WebGLRenderer({antialias:true}),out={}
      r.setSize(820,400);r.setClearColor(0xc6bfb1);plateLight(820,400,0)
      function capture(name){
        if(r.getContext().getError())throw Error(name)
        out[name]=r.domElement.toDataURL('image/png').split(',')[1]
      }
      for(const id of ['famas','aug']){
        const scene=new THREE.Scene(),model=benchModel(id)
        scene.add(model)
        const cam=new THREE.OrthographicCamera(-440,440,215,-215,.1,5000)
        for(const [name,x,y,z] of [['links',-1200,0,0],['rechts',1200,0,0],['front',850,350,-820]]){
          cam.position.set(x,y-25,z-85);cam.lookAt(0,-25,-85)
          r.render(scene,cam);capture(id+'-'+name)
        }
        if(id==='famas'){
          for(const [name,mods] of [['daempfer',{silencer:true,support:'angled'}],['zweibein',{support:'bipod',magazine:'long'}],['trommel',{magazine:'drum'}]]){
            const blick=new THREE.Scene()
            blick.add(benchModel(id,{...W.makeGun(id),...mods}))
            const seitlich=new THREE.OrthographicCamera(-550,550,270,-270,.1,5000)
            seitlich.position.set(-1200,-25,-128);seitlich.lookAt(0,-25,-128)
            r.render(blick,seitlich);capture(id+'-'+name)
          }
        }
        const s={w:W.createWeapons(),t:5,p:{x:0,y:0,z:0,ground:true,speed:0,yaw:0,pitch:0,eye:1.65,hp:100},practice:true}
        const g=s.w.slots[0]=W.makeGun(id)
        for(const k of id==='aug'?['frei']:['frei','carry','iron','dot','prism','sprint','wechsel','leer','umbau']){
          s.w.aim=+['carry','iron','dot','prism'].includes(k)
          if(s.w.aim)g.optic=k
          else g.optic='carry'
          s.w.sprint=+(k==='sprint')
          if(k==='wechsel'||k==='leer'){
            g.mag=k==='leer'?0:12
            W.updateWeapons(s,{reload:true},1/120)
            if(!s.w.reload)throw Error(k)
            for(const [phase,teil] of [[.28,'aus'],[.47,'mitte'],[.61,'ein']]){
              s.t=s.w.reload.start+s.w.reload.duration*phase
              r.clear();rig.render(r,s,1/60);capture(id+'-'+k+(teil==='mitte'?'':'-'+teil))
            }
            s.w.reload=null
            continue
          }
          if(k==='umbau')s.montage={gun:g,time:.7,left:false,narrow:false}
          r.clear();rig.render(r,s,1/60);capture(id+'-'+k);s.w.reload=null
        }
      }
      return out
    }""")
    for name, data in bilder.items():
        (ziel / (name + '.png')).write_bytes(b64decode(data))
    print(len(bilder), 'Ansichten', ziel)
    browser.close()
    srv.shutdown()
