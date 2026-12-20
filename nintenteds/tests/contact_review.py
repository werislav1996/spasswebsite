"""Reproduzierbare Bildfolgen mit echter Navigation, Steuerung und Modell im Prüfraum."""
import argparse
import base64
import html
import json
from pathlib import Path
from threading import Thread
from browser import Server, ThreadingHTTPServer, observe_page, sync_playwright

STUDIO = """<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">
<script src="../assets/cast/three.min.js"></script><script type="module">
import {navigation} from './rooms/navigation.js';
import {defaultState} from './core/storage.js';
import {createTed} from './ted/model.js';
import {createActor} from './ted/actor.js';
import {mouthPoint} from './ted/play-motion.js';
import {createPlay} from './toys/play.js';
const T=THREE, vec=(...args)=>new T.Vector3(...args);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(756,552);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
document.body.append(renderer.domElement);

window.sequence=id=>{
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,756/552,.01,20);
  const sun=new T.DirectionalLight(0xffead2,2.1),sky=new T.DirectionalLight(0xe6eeff,1.1);
  scene.background=new T.Color(0xf7e6c9);
  const floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:0xd6c4aa}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.001;floor.receiveShadow=true;
  scene.add(floor,sun,sun.target,sky,new T.HemisphereLight(0xfff5ec,0xd4b89e,1.82));
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.002;
  Object.assign(sun.shadow.camera,{top:2.3,bottom:-2.3,left:-2.3,right:2.3,near:.1,far:12});
  sun.shadow.camera.updateProjectionMatrix();
  sky.position.set(2.2,1.35,1.8);
  const world=navigation(),state=defaultState(),ted=createTed(),frames=[],events=[];
  const fetch=id==='apportieren',miss=id==='fehlschlag',name=fetch?'Kleiner Ball':'Tennisball';
  if(fetch)state.tricks[8]=3;
  const audio={play(){},mouth:0,purr(){},step(){}},notify=()=>{};
  scene.add(ted.root);
  const actor=createActor({world,ted,state,audio,notify}),cat=actor.cat;
  let frame=0,ball,start,scored=0,phase='',at=0,rewards=0,missed=false;
  function shot(label){
    const yaw=actor.yaw(),direction=vec(Math.sin(yaw),0,Math.cos(yaw));
    const focus=cat.clone().addScaledVector(direction,miss?.215:.105).setY(miss?.225:.275);
    if(miss)focus.x+=.14;
    const az=yaw+(fetch?1.03:miss?1.62:1.25),dist=miss?2.12:1.86;
    camera.position.set(focus.x+dist*Math.sin(az),.84,focus.z+dist*Math.cos(az));
    camera.lookAt(focus);
    sun.position.copy(cat).add(vec(-1.5,4,2));sun.target.position.copy(cat);
    renderer.render(scene,camera);
    const toe=ted.legs.find(l=>l.front && l.s===1).paw.localToWorld(vec(0,0,.045));
    frames.push({label,frame,phase,action:actor.action,rewards,centre:ball.position.toArray(),
      toeGap:toe.distanceTo(ball.position),mouthGap:mouthPoint(ted,.062).distanceTo(ball.position),
      img:renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]});
  }
  const play=createPlay({world,state,ted,scene,camera:new T.PerspectiveCamera(),notify,audio,cat,
    yaw:actor.yaw,go:actor.go,act:actor.act,reward(){
      rewards++;scored=frame;
      shot(fetch?'Ball abgelegt':'Stups und Wertung');
    }});
  play.toy(fetch?1:2);
  const ray=new T.Raycaster(vec(1,2,.48),vec(0,-1,0)),rect={width:390,height:844};
  const rnd=Math.random;Math.random=()=>.5;
  try{
    for(frame=1;frame<=900;frame++){
      if(!ball && (ball=scene.getObjectByName(name))){
        play.pointer('down',ray,100,100,1000,rect);
        play.pointer('up',ray,132,100,1280,rect);
      }
      // Testeingriff vor dem Kontakt. Den Ball über zehn Schritte aus
      // dem Schlagbereich rollen lassen, danach wieder frei simulieren.
      if(miss && start && frame-start<=10){
        ball.position.x+=.044;
        ball.rotation.z-=.044/.07;
      }
      play.update(1/60);
      actor.update(1/60,{hour:14,weather:'sun',noAI:true,active:true,focus:play.focus,quality:'high'});
      const kind=ted.playCue?.kind||'';
      if(kind!==phase){
        phase=kind;at=frame;
        events.push({frame,phase});
        if(!start && ['bat','pin','cross','pickup'].includes(kind))start=frame;
      }
      if(!start)continue;
      const age=frame-at,t=frame-start;
      if(fetch){
        if(kind==='pickup' && age===0)shot('Ausrichten');
        if(kind==='pickup' && age===13)shot('Kopf senken');
        if(kind==='carry' && age===0)shot('Aufnehmen');
        if(kind==='carry' && age===26)shot('Kopf heben');
        if(kind==='carry' && age===82)shot('Rückweg');
        if(kind==='drop' && age===14)shot('Ablegen');
        if(scored && frame-scored===29){shot('Wieder frei');break;}
      }else if(miss){
        if(t===0)shot('Ausholen');
        if(t===6)shot('Ball rollt weg');
        if(t===14)shot('Ins Leere');
        if(t===23)shot('Ausschwingen');
        if(kind==='miss' && !missed){missed=true;shot('Keine Wertung');}
        if(missed && t===53){shot('Neu ansetzen');break;}
      }else{
        if(t===0)shot('Ausholen');
        if(t===7)shot('Pfote vor');
        if(t===12)shot('Kurz stoppen');
        if(scored && frame-scored===9)shot('Abpraller');
        if(scored && frame-scored===28){shot('Blick folgt');break;}
      }
    }
    if(rewards!==(miss?0:1)||miss&&!missed||frames.length!==(fetch?8:6))
      throw Error(JSON.stringify({id,rewards,missed,events,frames:frames.map(f=>f.label)}));
    return {id,rewards,events,frames};
  }finally{
    play.stop();Math.random=rnd;
    scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}});
    sun.shadow.dispose();
  }
};
</script>"""

TITLES = {'treffer':'Tennisball · Treffer', 'fehlschlag':'Tennisball · Fehlschlag', 'apportieren':'Kleiner Ball · Apportieren'}


def run(browser, url, out):
    errors = []
    page = browser.new_page()
    observe_page(page, errors)
    page.route(url, lambda route:route.fulfill(content_type='text/html', body=STUDIO))
    page.goto(url)
    page.wait_for_function("typeof sequence === 'function'")
    for key, title in TITLES.items():
        result = page.evaluate('id=>sequence(id)', key)
        rows = result['frames']
        base = rows[0]['frame']
        cells = []
        for i, row in enumerate(rows):
            filename = f'{key}-{i+1:02}.jpg'
            (out/filename).write_bytes(base64.b64decode(row.pop('img')))
            row['file'] = filename
            stamp = f"{(row['frame']-base)/60:.2f}".replace('.', ',')
            cells.append(f'<figure><img src="{filename}"><figcaption><b>{html.escape(row["label"])}</b><span>+{stamp} s</span></figcaption></figure>')
        note = {'treffer':'Der Pfotenpunkt liegt beim Stups innerhalb der Kontaktgrenze von 14,3 cm.',
                'fehlschlag':'Für die Probe rollt der Ball vor der Berührung 44 cm weiter. Dieser Schlag ergibt keine Münze.',
                'apportieren':'Ted kennt den Trick bereits. Der Ball folgt beim Tragen dem bewegten Fang.'}[key]
        columns = 4 if key=='apportieren' else 3
        doc = f"""<!doctype html><meta charset="utf-8"><title>{title}</title>
<style>*{{box-sizing:border-box;margin:0}} body{{padding:24px;background:#172429;color:#fff6e9;font:18px Segoe UI,sans-serif}}
h1{{font-size:29px}}main{{display:grid;gap:14px;grid-template-columns:repeat({columns},1fr);margin:20px 0}}
figure{{background:#29393d;overflow:hidden;border-radius:8px}}img{{display:block;width:100%}}
figcaption{{padding:12px 14px;display:flex;justify-content:space-between}}span{{color:#99dcca;font-variant-numeric:tabular-nums}}
p{{color:#d4dedc}}@media(max-width:900px){{main{{grid-template-columns:repeat(2,1fr)}}}}
@media(max-width:600px){{main{{display:block}}figure{{margin-bottom:15px}}}}</style>
<h1>{title}</h1><main>{''.join(cells)}</main><p>{note} · Modellprobe in Chrome, 60 Hz</p>"""
        overview = out/f'{key}.html'
        overview.write_text(doc, encoding='utf8')
        (out/f'{key}.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
        gallery = browser.new_page(viewport={'width':columns*446+48,'height':780})
        gallery.goto(overview.as_uri())
        gallery.evaluate("Promise.all([...document.images].map(im=>im.decode()))")
        gallery.screenshot(path=str(out/f'{key}.jpg'),quality=95,full_page=True)
        gallery.close()
        print(key, len(rows), result['rewards'], flush=True)
    assert not errors, errors


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--output', type=Path, required=True)
    dest = cli.parse_args().output.resolve()
    dest.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),Server) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        chrome=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        try:
            run(chrome,f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/probe.html',dest)
        finally:
            chrome.close()
            server.shutdown()
