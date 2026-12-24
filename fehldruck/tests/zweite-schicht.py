"""Zweite Schicht in Chrome vom Titel bis zu Dianas Entscheidung.
Die Fahrt verwendet die aufgezeichneten Eingaben aus zweite-schicht.mjs.
Es werden keine Figuren versetzt, Missionsmarken vergeben oder Dateien importiert.
"""
import argparse
import json
import subprocess
import tempfile
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--gpu',action='store_true')
parser.add_argument('--shots',type=Path)
parser.add_argument('--touch',action='store_true')
parser.add_argument('--offen',action='store_true')
args=parser.parse_args()
if args.shots:args.shots.mkdir(parents=True,exist_ok=True)
ids=['bahnhof','hotel','server','zug','sturm','villa']
CHECK="""
window.probe={
 state:()=>[s.op,s.mode,s.stage,s.p.hp,s.runId],
 tick:async (a,b)=>{
  for(let j=a;j<b;j++){
   previous=eyes(s.p)
   step(s,window.framesIn?.[j]||{},dt,emit)
   if(s.mode==='dead')throw Error('Tod im Takt '+j)
  }
  if(s.mode==='report'){report();return probe.state()}
  lag=dt;audio.update(s,.033);render(.033);await strip.ready
  return probe.state()
 }
}
"""
class Site(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':return super().do_GET()
        src=(GAME/'main.js').read_text('utf-8')
        data=src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',CHECK+'\n resize();menu()').encode()
        self.send_response(200);self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)

with tempfile.TemporaryDirectory() as folder,ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(GAME.parent))) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    url='http://127.0.0.1:'+str(server.server_port)+'/fehldruck/'
    browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    errors=[]
    w,h=(844,390) if args.touch else (1366,768)
    p=browser.new_page(viewport={'width':w,'height':h},is_mobile=args.touch,has_touch=args.touch)
    p.on('pageerror',lambda e:(print(e,e.stack,flush=True),errors.append(str(e))))
    p.on('console',lambda e:(print(e.text,flush=True),errors.append(e.text)) if e.type=='error' else None)
    p.on('response',lambda r:(print('HTTP',r.status,r.url,flush=True),errors.append(r.url)) if r.status>=400 else None)
    click=p.tap if args.touch else p.click
    def shot(name):
        if args.shots:p.screenshot(path=str(args.shots/(name+'.jpg')),quality=90)
        assert not errors,errors
    def start():
        p.goto(url);print('Lade Spiel',p.locator('body').inner_text()[:85],flush=True);p.wait_for_selector('#menu:visible,#fail:visible',timeout=60000)
        assert p.is_visible('#menu'),p.locator('body').inner_text()
        click('#sonder');click('#secondShift')
    def tick(a,b):
        return p.evaluate('([a,b])=>probe.tick(a,b)',[a,b])
    def load():
        p.evaluate("raw=>{window.framesIn=JSON.parse(raw)}",json.dumps(tape['frames'],separators=(',',':')))
    start();shot('vorwort');click('#schicht-original')
    for index,id in enumerate(ids):
        click('#ausgabeplan .red')
        source=Path(folder)/(id+'.json')
        subprocess.run(['node',str(GAME/'tests/zweite-schicht.mjs'),id,'--out',str(source)]+(['--offen'] if args.offen else []),check=True)
        tape=json.loads(source.read_text('utf-8'))
        load();first=tick(0,1)
        assert first[:3]==[id,'play',1],first
        shot(id+'-start')
        last=1
        for n,(cut,stage) in enumerate(tape['cuts']):
            middle=(cut+last)//2
            if args.shots:
                tick(last,middle);shot(id+'-weg'+str(n+1)+'-'+str(stage));last=middle
            state=tick(last,cut)
            assert state[:3]==[id,'play',stage],state
            last=cut
        # Die letzte tatsächlich erreichte Sicherung in einem neuen Dokument laden.
        start();click('#schichtWeiter')
        assert p.evaluate('probe.state()')==state,state
        load()
        if id in ('villa','server') and args.shots:
            middle=(last+len(tape['frames']))//2
            tick(last,middle);shot(id+'-nach-Sicherung');last=middle
        last_state=tick(last,len(tape['frames']))
        assert last_state[:3]==[id,'finale',state[2]],last_state
        assert p.is_visible('#skip')
        tick(0,329);shot(id+'-schluss')
        if args.touch:click('#skip')
        else:assert tick(0,400)[1]=='report'
        p.wait_for_selector('#schichtNaechste:visible',timeout=5000)
        assert 'Rang ' in p.text_content('#schichtBlatt')
        shot(id+'-bilanz');click('#schichtNaechste')
        if id=='server':
            click('#band-offen' if args.offen else '#band-schutz');start();click('#schichtWeiter')
    click('#entscheid-eigen' if args.offen else '#entscheid-gemeinschaft')
    shot('abspann')
    if args.touch:
        p.set_viewport_size({'width':390,'height':844})
        p.wait_for_timeout(150);shot('abspann-hoch')
        assert p.locator('#schichtZurueck').is_visible()
    assert p.locator('.schichtZeit').count()==6
    assert 'Schichtbilanz' in p.text_content('#schichtBlatt')
    totals="JSON.parse(localStorage.getItem('nassfutter.fehldruck.laufbahn.v1')).totals.clears"
    assert p.evaluate(totals)==1
    assert p.evaluate("""async ()=>{
        const {snapshot,checkBackup}=await import('./sicherung.js')
        const entries=checkBackup(snapshot(localStorage))
        return Object.keys(entries).filter(k=>k.startsWith('archiv.v1.mission.')).length===6&&!!entries['archiv.v1.zweite.normal']
    }""")
    click('#schichtZurueck');start()
    assert 'Schichtbilanz' in p.text_content('#schichtBlatt')
    assert p.evaluate(totals)==1
    print('Zweite Schicht · 6 Übergänge, 6 Wiederaufnahmen, 1 Wertung und Abspann bestanden',flush=True)
    browser.close();server.shutdown()
