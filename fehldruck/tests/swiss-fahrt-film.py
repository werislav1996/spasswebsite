"""Reproduzierbare Bildpaare, Tiefentest und WebM aus echten Simulationsschritten."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from subprocess import Popen, PIPE
from threading import Thread
from playwright.sync_api import sync_playwright
import browser as server
from browser import Handler, GAME
import os
import runpy
import shutil

# Die Testkamera läuft nur im Browserprüfstand. Kampagnenzustände werden
# mit der normalen Eingabeschleife bis zum jeweiligen Bild gespielt.
film = """
 let extern,clip=[],fotos={},sitz,funken,ereignisse=[]
 const {createFX}=await import('./fx.js')
 function ereignis(e){
  if(['shot','impact','boom','hostile'].includes(e.type))ereignisse.push(structuredClone(e))
 }
 function frame(g,art,perspektive){
  clip.push([JSON.stringify(g),perspektive,art,ereignisse])
  ereignisse=[]
 }
 const {step}=await import('./mission.js')
 const {spielen}=await import('./tests/swiss-weg.mjs')
 const {dist,len,vec,add}=await import('./space.js')
 const abstand=120/15
 function blick(o,p,fov){
  return {...o,yaw:face(o,p),pitch:Math.atan2(p.y-o.y,dist(o,p)),far:2200,fov}
 }
 function kamera(){
  if(!extern)return
  const v=s.sw.ride.flotte.find(q=>q.id===sitz)
  if(extern==='panzer')return blick(achse(v,-6.7,4.2,2.05),achse(v,0,-.68,1.47),42)
  if(extern==='glas')return blick(achse(v,-7.3,5.8,2.6),achse(v,0,-.34,1.41),42)
  if(extern==='montage')return blick(achse(v,-6.3,-7.63,3.42),achse(v,0,0,1.55),40)
  if(extern==='ufer')return blick(achse(v,-8.22,7.16,3.57),achse(v,-1.54,-2.63,1.1),51)
 }
 const bild=(s,titel,perspektive)=>[JSON.stringify(s),perspektive,titel]
 window.durchlauf=async([n,alt])=>{
  sitz=({3:'car1',10:'ac',11:'tank'})[n]
  extern=null;probe([n,sitz]);s=newGame(false,map.id);s.difficulty='normal';await personal()
  funken=null;ereignisse=[];clip=[];serie=[1];fotos={}
  const anfang=new Map()
  let fuss=false,letzter
  function sichern(g,k,a){if(!fotos[k])fotos[k]=bild(g,k,a)}
  const ziele=n===10?['crew','escort','R3']:[]
  const messung=spielen(s,+alt,ereignis,{ziele,vorTakt(g,i){
   const v=eigeneFahrt(g)
   if(v.id!==sitz)return
   if(v.state==='ein'&&n===11)sichern(g,'montage','montage')
   if(v.state!=='fahrt')return
   if(!anfang.has(v.id)){anfang.set(v.id,g.t);ereignisse=[]}
   const t=Math.round((g.t-anfang.get(v.id))*120)
   if(n===11){
    if(t===240)sichern(g,'sitz')
    if(t===120*5)sichern(g,'messstrecke','panzer')
    if(t===120*15)sichern(g,'werkring')
    if(t===120*59)sichern(g,'unterfuehrung')
    if(t===120*7)letzter=JSON.stringify(g)
    fuss=true
   }
   if(n===3){
    if(t===120*28)sichern(g,'ufer','ufer')
    if(t===120*51)sichern(g,'tunnel')
    if(t>=120*24&&t<120*30&&!(t%abstand))frame(g,'ufer','ufer')
   }
   if(n===10){
    if(t===0)sichern(g,'rollweg')
    if(t===120*18)sichern(g,'dienst')
    if(t===120*47)sichern(g,'werkbucht')
    if(t===120*59)sichern(g,'geleit')
    if(t===120*62)sichern(g,'hangar')
    if(t<120*4&&!(t%abstand))frame(g,'abwehr')
    if(t===120*15)letzter=JSON.stringify(g)
   }
  },zuFuss(g){
   if(n===11&&fuss&&g.sw.passed.tank)sichern(g,'glasdach','glas')
  }})
  if(s.mode!=='report')throw Error('Keine vollständige Mission')
  window.letzter=letzter
  return [messung.sekunden,Object.keys(fotos),clip.length]
 }
 window.filmbild=async k=>{
  const [daten,perspektive,art,effekte]=typeof k==='string'?fotos[k]:clip[k]
  s=JSON.parse(daten);v=s.sw.ride.flotte.find(q=>q.id===sitz)
  extern=perspektive
  if(effekte&&art!=='ufer'){
   funken??=createFX(steg)
   if(!k)funken.reset()
   for(const e of effekte)funken.event(s,e,{})
   funken.update(s,1/15,{})
  }
  return render()
 }
 window.hebel=async art=>{
  ereignisse=[];clip=[];s=JSON.parse(window.letzter);v=eigeneFahrt(s)
  let anzahl=0
  const {optikFaktor}=sitz==='ac'?await import('./swiss-bord.js'):{}
  const start=s.sw.ride.schuss
  for(let j=0;j<(sitz==='tank'?900:660);j++){
   let i={}
   if(sitz==='tank'){
    i={z:j<328?-1:0,jump:j>=328&&j<452,x:j>=452&&j<790?.91:0,dx:j>48&&j<195?.004:0,
     fire:j===213||j>707&&j<762,alt:j===661}
   }else{
    const b=fahrtBlick(s,map),w=s.sw.flugplatz.wagen,k=optikFaktor(s)
    const ziel=art==='laden'?{x:-81,y:0,z:68}:w
    i={dx:angle(face(b,ziel)-b.yaw)/k,dy:(Math.atan2(ziel.y+.98-b.y,dist(b,ziel))-b.pitch)/k}
    if(art==='laden'){
     i.alt=[7,17,70,82,212,348,379].includes(j)
     i.fire=[39,108,134,160,186].includes(j)||j>227&&j<330
     i.zoomCycle=j===2
    }else i.zoomCycle=[70,224,536].includes(j)
   }
   step(s,i,1/120,ereignis)
   if(j%abstand===0)frame(s,art,sitz==='tank'?'panzer':null)
   if(v.speed<-.1)anzahl++
   if(s.mode!=='play')throw Error(s.mode)
  }
  if(sitz==='tank'&&(!anzahl||s.sw.ride.schuss===start))throw Error('Rückfahrt oder Schuss fehlt')
  return [clip.length,s.sw.ride.schuss-start,anzahl]
 }
 window.deckung=async()=>{
  await filmbild('rollweg')
  const e=s.enemies.find(q=>q.hp&&!q.board&&!q.escaped&&!q.sw.reserve&&!q.ko&&!q.drillAbsent&&q.y===0)
  v.stufe=2;v.zoom=true;v.bildwinkel=5
  function probePixel(z,aus){
   Object.assign(e,{x:-130,z,y:0,drillAbsent:aus})
   s.p.yaw=face(v.optik,e);s.p.pitch=Math.atan2(1-v.optik.y,dist(v.optik,e))
   render()
   const gl=renderer.getContext(),data=new Uint8Array(112*112*4)
   gl.readPixels(Math.floor(innerWidth/2)-56,Math.floor(innerHeight/2)-56,112,112,gl.RGBA,gl.UNSIGNED_BYTE,data)
   return data
  }
  function vergleichen(z){
   const a=probePixel(z,false),b=probePixel(z,true)
   let pixel=0
   for(let i=0;i<a.length;i+=4)if(a[i]>b[i]+30)pixel++
   return pixel
  }
  const frei=vergleichen(9),dach=vergleichen(-14)
  let halb=0,ort=0
  for(let z=2.65;z<6.8;z+=.085){
   const p=vergleichen(z)
   if(Math.abs(p-frei/2)<Math.abs(halb-frei/2)){halb=p;ort=z}
   if(halb>frei*.4&&halb<frei*.6)break
  }
  for(const [name,z] of [['frei',9],['kante',ort],['dach',-14]]){
   probePixel(z,false);fotos[name]=bild(s,name)
  }
  return {person:e.id,frei,halb,dach,ort}
 }
"""


def aufnahme(args):
    basis = args.basis.resolve()
    server.GAME = basis  # Handler bindet auch dynamische Importe an den gewählten Stand.
    original = runpy.run_path(str(basis/'tests/swiss-fahrt.py'))
    js = original['probe'].rstrip()[:-1] + film + '\n}'
    js = js.replace('const a=fahrtBlick(s,map)||', 'const a=kamera()||fahrtBlick(s,map)||')
    # Ein Testblick auf die Aussenseite blendet keine Sitzinstrumente ein.
    args.shots.mkdir(exist_ok=True, parents=True)
    w, h = (844, 390) if args.touch else (1366, 768)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=basis.parent)) as web, sync_playwright() as pw:
        Thread(target=web.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', args=['--enable-gpu', '--use-angle=d3d11'])
        page = browser.new_page(viewport={'width': w, 'height': h}, is_mobile=args.touch, has_touch=args.touch)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.route('**/fehldruck/steuerstand', lambda r: r.fulfill(content_type='text/html', body=original['seite']))

        def quelle(route):
            text = (basis/'tests'/Path(route.request.url).name).read_text('utf8')
            text = text.replace("import assert from 'node:assert/strict'", """
const process={env:{},argv:[]}
function assert(ok,msg){if(!ok)throw Error(msg)}
assert.equal=(a,b)=>assert(a===b,a+' != '+b)
""")
            route.fulfill(content_type='text/javascript; charset=utf-8', body=text)
        for m in ['swiss-weg.mjs', 'swiss-fahrer.mjs']:
            page.route('**/fehldruck/tests/'+m, quelle)
        page.goto(f'http://127.0.0.1:{web.server_port}/fehldruck/steuerstand')
        page.evaluate(js)

        def einzel(name):
            page.evaluate('filmbild', name)
            page.screenshot(path=args.shots/f'{name}-{w}.jpg', quality=93)
            assert not errors, errors

        def drehen(name, frames):
            werkzeug = shutil.which('ffmpeg') or next((Path(os.getenv('LOCALAPPDATA', ''))/'ms-playwright').glob('ffmpeg-*/ffmpeg-win64.exe'))
            with Popen([str(werkzeug), '-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '15',
                        '-vcodec', 'mjpeg', '-i', 'pipe:0', '-c:v', 'libvpx', '-deadline', 'realtime', '-cpu-used', '5',
                        '-b:v', '2300k', '-pix_fmt', 'yuv420p', str(args.shots/f'{name}.webm')], stdin=PIPE) as encoder:
                for j in range(frames):
                    page.evaluate('filmbild', j)
                    data = page.screenshot(type='jpeg', quality=91)
                    encoder.stdin.write(data)
                    if j % 15 == 0:
                        (args.shots/f'{name}-{j:03}.jpg').write_bytes(data)
                encoder.stdin.close()
                assert encoder.wait() == 0 and not errors, errors

        for n in args.ids:
            lauf, bilder, anzahl = page.evaluate('durchlauf', [n, n == 3])
            print(n, lauf, bilder, anzahl, flush=True)
            for name in bilder:
                einzel(name)
            if n == 10 and not args.alt:
                test = page.evaluate('deckung()')
                print('Tiefentest', test, flush=True)
                for name in ['frei', 'kante', 'dach']:
                    einzel(name)
                assert test['frei'] > 20 and test['dach'] == 0 and .2 < test['halb']/test['frei'] < .8
            if args.film:
                if anzahl:
                    drehen('uferfahrt' if n == 3 else 'abwehr', anzahl)
                for art in {3: [], 11: ['ketten'], 10: ['zoom', 'laden']}[n]:
                    daten = page.evaluate('hebel', art)
                    print(art, daten, flush=True)
                    drehen(art, daten[0])
        page.evaluate('halt()')
        browser.close()
        web.shutdown()


if __name__ == '__main__':
    p = ArgumentParser()
    p.add_argument('ids', type=int, nargs='+')
    p.add_argument('--basis', type=Path, default=GAME)
    p.add_argument('--shots', type=Path, required=True)
    p.add_argument('--film', action='store_true')
    p.add_argument('--alt', action='store_true')
    p.add_argument('--touch', action='store_true')
    aufnahme(p.parse_args())
