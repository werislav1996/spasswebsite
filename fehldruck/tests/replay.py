"""Beide Eingabespuren im Browser bis zur Titelseite prüfen.
Mit --route alle auch Indizien und den Kampf mit Suchlicht prüfen.
Nur der lokale Testserver ersetzt den Taktgeber im Arbeitsspeicher.
Die Simulation erhält exakt die in route.mjs erzeugten Eingabewerte.
"""
import argparse, base64, json, subprocess, tempfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright

ThreadingHTTPServer.request_queue_size=128
GAME=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('--gpu',action='store_true')
parser.add_argument('--root',type=Path,default=GAME.parent)
parser.add_argument('--shots',type=Path)
parser.add_argument('--cover',type=Path)
parser.add_argument('--route',choices=['direkt','leise','beide','erkunden','einsatz','alle'],default='beide')
args=parser.parse_args()
if args.shots: args.shots.mkdir(exist_ok=True,parents=True)

INSTRUMENT="""
 let tick=0
 window.review={
   async run(stop){
    let elapsed=0
    while(tick<=stop){
      previous=eyes(s.p)
      step(s,window.tape[tick]||{},dt,emit);tick++;elapsed+=dt
      if(s.mode==='dead')throw Error('Tod in Takt '+tick)
    }
    lag=dt;audio.update(s,elapsed);render(Math.min(.2,elapsed));await strip.ready
    if(s.mode==='ending'&&s.t-s.endAt>15.32)finish()
    return [tick,s.mode,s.checkpoint,s.stats.kills,s.p.hp,document.getElementById('strip').childElementCount]
   },
   cover(){
    camera.fov=58
    camera.position.set(19.5,1.64,76.8)
    camera.lookAt(15.14,2.16,71.65)
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
    arms.render(renderer,s,.016,options)
    const art=document.createElement('canvas')
    art.width=1600;art.height=900
    const g=art.getContext('2d')
    g.drawImage(renderer.domElement,0,0,1600,900)
    g.save();g.translate(-10,88);g.rotate(-.064)
    g.fillStyle='#121417';g.fillRect(7,-24,1064,279)
    g.fillStyle='#f7f3df';g.fillRect(0,-33,1058,271)
    g.fillStyle='#101114';g.font='287px Block';g.fillText('FEHLDRUCK',29,193,996)
    g.fillRect(32,210,987,9)
    g.fillStyle='#c62022';g.fillRect(0,237,803,109)
    g.fillStyle='#fff9e9';g.font='91px Block';g.fillText('MARTIN STIRBT UM FÜNF',38,318,728)
    g.restore()
    const small=document.createElement('canvas')
    small.width=720;small.height=405;const sc=small.getContext('2d')
    sc.imageSmoothingQuality='high';sc.drawImage(art,0,0,720,405)
    return [art,small].map(c=>c.toDataURL('image/webp',.94))
   },
   state(){return [s.mode,s.checkpoint,s.stats.kills,s.flags.started||false,audio.stats()]}
 }
"""
class Site(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        name=unquote(urlsplit(path).path).lstrip('/')
        base=args.root.resolve()
        if name.startswith('fehldruck/'):
            base=GAME
            name=name[10:]
        result=(base/name).resolve()
        return str(result if result.is_relative_to(base) else base/'missing')
    def do_GET(self):
        if self.path!='/fehldruck/main.js':return super().do_GET()
        src=(GAME/'main.js').read_text('utf-8')
        assert src.count('requestAnimationFrame(animate)')==2
        changed=src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',INSTRUMENT+'\n resize();menu()')
        raw=changed.encode()
        self.send_response(200);self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(raw)));self.end_headers();self.wfile.write(raw)
    def log_message(self,*args):pass

def play(browser,url,route,tape):
    p=browser.new_page(viewport={'width':1600,'height':900})
    err=[]
    p.on('pageerror',lambda e:(print(e,e.stack,flush=True),err.append(str(e))))
    p.on('console',lambda e:(print(e.text,flush=True),err.append(e.text)) if e.type=='error' else None)
    p.on('response',lambda r:err.append(r.url) if r.status>=400 else None)
    p.goto(url)
    p.wait_for_selector('#menu:visible,#fail:visible',timeout=22000)
    assert p.locator('#menu').is_visible(),(err,p.locator('body').inner_text())
    def shot(name):
        if args.shots:
            p.screenshot(path=str(args.shots/(name+'.jpg')),quality=92)
    if route=='direkt':shot('kiosk')
    p.locator('#sonder').click();p.locator('#erst').click();p.locator('#new').click()
    p.evaluate('a=>window.tape=a',tape['inputs'])
    def event(name,key=None):
        return next(x['tick'] for x in tape['events'] if x['type']==name and (not key or x.get('key')==key))
    first=event('kill')
    rot=event('chapter')
    special=next(e['tick'] for e in tape['events'] if e['type']=='kill' and e.get('special') and e['tick']>rot)
    plate=event('use','swap')
    boss=event('say','boss')
    end=event('ending')
    victory=event('say','win')
    proof=event('say','proof')
    if route=='direkt':
        stops=[(123,'vorabzug'),(special-24,None),(special-7,None),(special+1,None),(special+15,None),(special+38,'streifen'),(rot+198,'rotation'),
               (rot+1246,'laufsteg'),(proof-10,'bildbeweis'),(proof,'spiegel'),(plate+280,'plattenwechsel'),
               (boss+5,None),(event('say','shield')-7,'korrektor'),(victory-15,None),(victory+1,None),(victory+17,None),(victory+46,'schluss'),
               (end+233,'ted'),(end+1850,'abspann')]
    elif route=='erkunden':
        stops=[(event('use',key),key) for key in ['abzug','nachtrag','archiv']]
        stops.extend([(end+1850,'indizien')])
    elif route=='einsatz':
        rifle=event('rifle')
        stops=[(boss,None),(rifle-47,None),(rifle-19,'ziellinie'),(rifle+1,None),
               (victory-15,'konter'),(end+1850,None)]
    else:
        stops=[(first,None),(first+18,None),(first+37,None),(rot+400,None),(proof-3,None),(boss+2,None),
               (victory-22,'stempel'),(victory+1,None),(victory+16,None),(victory+89,'presse'),(end+1850,None)]
    for tick,name in sorted(stops):
        status=p.evaluate('n=>review.run(n)',tick)
        print(route,tick,name,status,flush=True)
        if err:raise AssertionError(err)
        if name:shot(name)
        if name=='streifen':assert status[-1]==3
        if name=='vorabzug' and args.cover:
            args.cover.mkdir(exist_ok=True,parents=True)
            # Die Spielansicht bekommt den Titel im lokalen Hausschnitt.
            p.evaluate('()=>review.run(250)')
            raw=p.evaluate('()=>review.cover()')
            for name,data in zip(('fehldruck.webp','klein.webp'),raw):
                (args.cover/name).write_bytes(base64.b64decode(data.split(',')[1]))
    assert p.locator('#credits').is_visible()
    assert p.locator('.coverpair canvas').count()==2
    assert status[1:3]==['credits',6]
    p.locator('#again').click()
    assert p.evaluate('review.state().slice(0,4)')==['play',1,0,False]
    assert not err,err
    print(route,'Abspann und Noch einmal bestanden',flush=True)
    p.close()

with tempfile.TemporaryDirectory() as folder, ThreadingHTTPServer(('127.0.0.1',0),Site) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    routes={'beide':['direkt','leise'],'alle':['direkt','leise','erkunden','einsatz']}
    for route in routes.get(args.route,[args.route]):
        dest=Path(folder)/(route+'.json')
        subprocess.run(['node',str(GAME/'tests/route.mjs'),route,'--out',str(dest)],check=True)
        play(browser,'http://127.0.0.1:'+str(server.server_port)+'/fehldruck/',route,json.loads(dest.read_text('utf-8')))
    browser.close()
    server.shutdown()
