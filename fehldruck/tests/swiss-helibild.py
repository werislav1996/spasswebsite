"""Aufnahmen mit echter KI und 120-Hz-Simulation ab dem eingerichteten Einstieg.
Nutzt die WebGL-Szene der Fahrtprobe und prüft die Mündung gegen die SPIEL-Achse.
python -B tests/swiss-helibild.py --shots <Ordner> [--touch] [--vorher <fehldruck>]
"""
import argparse
import json
import functools
import http.server
import runpy
from pathlib import Path
from threading import Thread
import os
import shutil
from subprocess import Popen, PIPE
from playwright.sync_api import sync_playwright
import browser

# Die Vorherkopie lädt auch ihre eigene, zum Stand passende Szene.
film=r"""
 const {step}=await import('./mission.js')
 const {wall,vec,dist,len}=await import('./space.js')
 let achseHeli,achseBug,seit
 window.anflug=async ([nr,alt])=>{
  probe([nr,'heli'])
  if(!alt)({heliAchse:achseHeli}=await import('./swiss-heligeschuetz.js'))
  if(v.pave)({bugAchse:achseBug}=await import('./swiss-pave-waffen.js'))
  await personal()
  s.difficulty='normal'
  step(s,{use:true},1/120)
  seit=0
 }
 window.vorspulen=sek=>{
  while(v.state==='ein')step(s,{},1/120)
  while(seit<120*sek){
   if(v.state!=='fahrt'||s.mode!=='play')throw Error('Vorspulen bis '+sek+' fehlgeschlagen')
   step(s,{},1/120);seit++
  }
  kontrolle();render()
 }
 // Ein zweiter Durchlauf in einen Schwarzweiss-Puffer zählt die echten
 // Modellpixel. Kein HUD, Kielwasser oder Rotorblatt vergrössert den Rumpf.
 window.alarm=async sek=>{
  const {bordEingabe}=await import('./tests/swiss-fahrer.mjs')
  while(v.state==='ein')step(s,{},1/120)
  const r=s.sw.konvoi.find(q=>q.id==='swiss09/R3')
  while(seit<120*sek){
   let i=bordEingabe(s,map,{ziele:['leitung']})
   if(r.suchflug){
    const b=fahrtBlick(s,map)
    i={dx:clamp(angle(face(b,r)-s.p.yaw),-.034,.034),dy:clamp(Math.atan2(r.y+.85-b.y,dist(b,r))-s.p.pitch,-.033,.033)}
   }
   step(s,i,1/120)
   seit++
  }
  render()
  const bug=scene.getObjectByName('Bugstrahler · R3')
  return [sek,r.suchflug,bug.visible,Math.round(len(v,r)),v.hp]
 }
 window.rumpf=([id,sek])=>{
  const ziel=s.sw.konvoi.find(q=>q.id===s.op+'/'+id)
  while(v.state!=='fahrt')step(s,{},1/120)
  while(seit<120*sek){
   const b=fahrtBlick(s,map),z={...ziel,y:ziel.y+(ziel.kind==='heli'?.85:fahrzeugMasse(ziel.kind).h*.45)}
   const nah=seit>120*(sek-2.4)
   step(s,nah?{dx:clamp(angle(face(b,z)-s.p.yaw),-.034,.034),
    dy:clamp(Math.atan2(z.y-b.y,dist(b,z))-s.p.pitch,-.033,.033)}:{},1/120)
   seit++
  }
  if(v.zoom||v.state!=='fahrt')throw Error('Ungeeignete Optik')
  render()
  const b=fahrtBlick(s,map),z={...ziel,y:ziel.y+(ziel.kind==='heli'?.85:fahrzeugMasse(ziel.kind).h*.45)}
  const rumpf={...z,y:ziel.y+(ziel.kind==='boat'?.54:ziel.kind==='heli'?.85:.91)}
  const h=wall(s,b,vec(face(b,rumpf),Math.atan2(rumpf.y-b.y,dist(b,rumpf))),len(b,rumpf)+7)
  const frei=h.body?.fahrzeug===ziel.id
  const root=scene.getObjectByName('Fahrzeug · '+ziel.id)
  if(!root)throw Error('Modell fehlt '+ziel.id)
  const white=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,fog:false})
  const w=innerWidth,höhe=innerHeight,zielbild=new THREE.WebGLRenderTarget(w,höhe),rgba=new Uint8Array(w*höhe*4)
  const alt=scene.background,maske=camera.layers.mask
  const auswahl=[]
  root.traverseVisible(q=>{
   if(!q.isMesh||/Kielwasser|Hauptrotor|Heckrotor/.test(q.parent?.name))return
   auswahl.push(q);q.layers.enable(26)
  })
  scene.background=new THREE.Color(0);camera.layers.set(26)
  scene.overrideMaterial=white;renderer.setRenderTarget(zielbild);renderer.render(scene,camera)
  renderer.readRenderTargetPixels(zielbild,0,0,w,höhe,rgba)
  renderer.setRenderTarget(null);scene.overrideMaterial=null;scene.background=alt;camera.layers.mask=maske
  for(const q of auswahl)q.layers.disable(26)
  zielbild.dispose();white.dispose()
  let min=w,max=-1
  for(let j=0;j<rgba.length;j+=4)if(rgba[j]>128){
   const x=j/4%w
   min=Math.min(min,x);max=Math.max(max,x)
  }
  return [id,sek,frei,Math.max(0,max-min+1),+(Math.max(0,max-min+1)*100/w).toFixed(2)]
 }
 window.flugbild=([art,takte,ruhig])=>{
  for(let j=0;j<takte;j++){
   const t=seit/120
   const i={motion:ruhig,fire:t>2&&t<3.45,aim:t>3.83&&t<4.73}
   if(['hin','zurueck','bug','links','rechts','mitte'].includes(art)){
    i.x=art==='links'?-1:art==='rechts'?1:art==='bug'?Math.sin(t*1.1):0
    i.fire=art==='bug'||art==='hin'&&t>78&&t<81||art==='zurueck'&&t>187.55
    i.aim=art==='hin'&&t>78&&t<80.12
    i.alt=art==='bug'&&seit%144===0||art==='zurueck'&&seit===22005
    if(['links','rechts','mitte','bug'].includes(art)){
     const b=fahrtBlick(s,map),ziel={x:1070,y:1.6,z:222}
     i.dx=clamp(angle(face(b,ziel)-s.p.yaw),-.026,.026)
     i.dy=clamp(Math.atan2(ziel.y-b.y,dist(b,ziel))-s.p.pitch,-.025,.025)
    }
   }else if(art==='anschlag'){
    i.dx=t>1.2&&t<2.2?-.035:t>2.4&&t<3.9?.035:0
    i.dy=t>1.2&&t<2.2?-.025:t>2.4&&t<3.9?.025:0
   }else if(art!=='rotor'&&t>1.2){
    i.dx=.0065*Math.sin(3.2*t)
    i.dy=.0031*Math.cos(3*t)
   }
   step(s,i,1/120);seit++
  }
  if(s.mode!=='play'||s.sw.seat!=='heli')throw Error('Kein laufender Flug bei '+seit)
  kontrolle()
  const werte=render()
  const nah=art==='lafette',aussen=nah||art==='rotor'||art==='paverotor'
  if(aussen){
   const p=nah?achse(v,3.63,1.77,2.16):achse(v,9.8,10.5,5.82)
   const z=nah?achse(v,1.86,.24,1.62):achse(v,0,1.77,1.92)
   camera.position.set(p.x,p.y,p.z)
   camera.lookAt(z.x,z.y,z.z);camera.fov=nah?43:39
   camera.updateProjectionMatrix();renderer.render(scene,camera)
  }
  for(const e of document.querySelectorAll('#game canvas'))e.style.visibility=aussen?'hidden':'visible'
  let fehler=0
  if(achseHeli&&v.state==='fahrt'){
   const m=scene.getObjectByName('Sechs Läufe · H2'),griff=scene.getObjectByName('Griffpaar · H2')
   if(!m||((!v.pave||v.pave.station==='tuer')&&!griff?.visible))throw Error('Hand oder Lauf fehlt')
   const pos=m.localToWorld(new THREE.Vector3(0,0,-1.293)),q=achseHeli(v)
   fehler=pos.distanceTo(q.start)
   if(v.pave)for(const seite of [-1,1])for(const rakete of [false,true]){
    const name=(rakete?'Behälter':'Bug-MG')+(seite<0?' links':' rechts')
    const g=scene.getObjectByName(name)
    if(!g)throw Error('Fehlende Waffe '+name)
    const p=g.localToWorld(new THREE.Vector3(0,0,rakete?-1.31:-.96))
    fehler=Math.max(fehler,p.distanceTo(achseBug(s,v,seite,rakete).start))
    if(rakete&&g.children.filter(c=>c.name.startsWith('Ladung ')&&c.visible).length!==v.pave.raketen[seite<0?0:1])
     throw Error('Falsche Ladungszahl '+name)
   }
   if(fehler>.00001)throw Error('Mündung weicht ab '+fehler)
  }
  return {werte,sek:seit/120,haupt:v.lafette?.haupt,bund:v.lafette?.winkel,
   station:v.pave?.station,weg:v.pave?.wechsel,quer:v.pave?.quer,raketen:v.pave?.raketen,
   anlauf:v.lafette?.spin,schuss:s.sw.ride.schuss,fehler}
 }
"""
def main():
    p=argparse.ArgumentParser()
    p.add_argument('--shots',type=Path,required=True)
    p.add_argument('--touch',action='store_true')
    p.add_argument('--vorher',type=Path)
    p.add_argument('--kurz',action='store_true')
    p.add_argument('--film',nargs='+',default=['rotor','lafette','sitz','anschlag'])
    args=p.parse_args()
    if args.vorher:browser.GAME=args.vorher.resolve()
    fahrprobe=runpy.run_path(str(browser.GAME/'tests'/'swiss-fahrt.py'))
    args.shots.mkdir(parents=True,exist_ok=True)
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(browser.Handler,directory=browser.GAME.parent)) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        chrome=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
        w,h=(844,390) if args.touch else (1152,648)
        page=chrome.new_page(viewport={'width':w,'height':h},is_mobile=args.touch,has_touch=args.touch)
        page.route('**/fehldruck/steuerstand',lambda r:r.fulfill(content_type='text/html',body=fahrprobe['seite']))
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        def fahrer(route):
            js=(browser.GAME/'tests'/'swiss-fahrer.mjs').read_text('utf8').replace("import assert from 'node:assert/strict'", "const process={env:{},argv:[]};function assert(ok,msg){if(!ok)throw Error(msg)}")
            route.fulfill(content_type='text/javascript; charset=utf-8',body=js)
        page.route('**/fehldruck/tests/swiss-fahrer.mjs',fahrer)
        page.goto(f'http://127.0.0.1:{server.server_port}/fehldruck/steuerstand')
        page.evaluate(fahrprobe['probe'].rstrip()[:-1]+film+'}')
        for art in args.film:
            if art=='suche':
                page.evaluate('anflug',[9,False])
                for sek in [8,16,21,26,36,42,75,120]:
                    t,alarm,licht,distanz,hp=page.evaluate('alarm',sek)
                    print('R3',t,alarm,licht,distanz,hp,flush=True)
                    page.screenshot(path=args.shots/f'09-alarm-{w}-t{sek}.jpg',quality=95)
                    assert alarm and licht==(sek in (16,26)) and not errors,errors
                continue
            if art=='sicht':
                see=[('R1',29),('boot1',37),('boot2',52),('boot3',99),('R2',132)] if args.vorher else [
                     ('R1',17),('boot1',26),('boot2',35),('begleitheli',54),('rampe',69),
                     ('transporter',95),('boot4',116),('boot5',133),('boot3',148),('transportheli',164),
                     ('radpanzer',174),('streife',194),('R2',245)]
                for nr,sequenz in [(6,see),
                                   (9,[('leitung',42),('leitung',46),('leitung',50),('leitung',58),('leitung',62),('raupe2',81),('raupe2',85),('raupe1',106),('R3',116),('R3',120),('R3',124),('R3',134),('R3',138)])]:
                    page.evaluate('anflug',[nr,bool(args.vorher)])
                    for name,sek in sequenz:
                        for t in range(sek,sek+4):
                            wert=page.evaluate('rumpf',[name,t])
                            print('Projektion',nr,wert,flush=True)
                            if t==sek+1:page.screenshot(path=args.shots/f'{nr:02}-{name}-{w}-t{t}.jpg',quality=95)
                            assert not errors,errors
                continue
            nr=9 if art=='rotor' else 6
            page.evaluate('anflug',[nr,bool(args.vorher)])
            start={'hin':76.5,'zurueck':180,'bug':91,'links':89,'rechts':89,'mitte':89}.get(art)
            if start is not None:page.evaluate('vorspulen',start)
            name=f'{nr:02}-{art}-{w}'
            fps=24
            clip=None
            if not args.kurz:
                ffmpeg=shutil.which('ffmpeg') or next((Path(os.getenv('LOCALAPPDATA',''))/'ms-playwright').glob('ffmpeg-*/ffmpeg-win64.exe'))
                pfad=args.shots/(name+'.webm' if args.touch else f'{nr:02}-{art}.webm')
                clip=Popen([str(ffmpeg),'-hide_banner','-loglevel','error','-y','-f','image2pipe',
                            '-framerate',str(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libvpx',
                            '-deadline','realtime','-cpu-used','5','-b:v','2300k','-pix_fmt','yuv420p',str(pfad)],stdin=PIPE)
            werte=[]
            try:
                dauer=10 if art in ('hin','zurueck') else 7 if art in ('links','rechts','mitte') else 5
                for j in range(1,dauer*fps+1):
                    if args.kurz and j%12:continue
                    z=page.evaluate('flugbild',[art,60 if args.kurz else 5,False])
                    werte.append(z)
                    data=page.screenshot(type='jpeg',quality=94)
                    if clip:clip.stdin.write(data)
                    if not j%12:(args.shots/f'{name}-{j:03}.jpg').write_bytes(data)
                    assert not errors,errors
            finally:
                if clip:
                    clip.stdin.close()
                    if clip.wait():raise RuntimeError('WebM konnte nicht erstellt werden')
            if not args.vorher:
                assert len({q['haupt'] for q in werte})>4
                if art in ('sitz','anschlag','lafette'):assert max(q['anlauf'] for q in werte)>.95
                if art=='hin':assert {q['station'] for q in werte}=={'tuer','vor','bug'}
                if art=='zurueck':assert {q['station'] for q in werte}=={'bug','zurueck','tuer'}
            (args.shots/f'{name}.json').write_text(json.dumps(werte),encoding='utf8')
            print(name,len(werte),'Bilder',werte[-1]['schuss'],'Schüsse, Mündungsfehler',max(q['fehler'] for q in werte),flush=True)
        page.evaluate('halt()')
        chrome.close()
        server.shutdown()
if __name__=='__main__':main()
