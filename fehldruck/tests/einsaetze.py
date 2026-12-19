"""Lokaler Chrome-Test. Nur der Bildtakt wird für die aufgezeichneten Eingaben ersetzt.
Kein Teleport und keine eingesetzten Speicherstände. Die Wiederaufnahme erfolgt über das Menü.
"""
import argparse, json, subprocess, tempfile
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--gpu',action='store_true')
parser.add_argument('--shots',type=Path)
parser.add_argument('--tapes',type=Path,help='Vorher mit sondereinsaetze.mjs --out erzeugte route2-*.json')
parser.add_argument('--only',nargs='+',choices=['touch','tower','depot','port','tunnel','vault'])
args=parser.parse_args()
if args.shots:args.shots.mkdir(exist_ok=True,parents=True)
CHECK="""
 window.check={
  state:()=>[s.op,s.mode,s.stage,s.p.hp,s.difficulty,s.w.variant,renderer.info.memory.geometries],
  tick:async (a,b)=>{
   for(let j=a;j<b;j++){
    previous=eyes(s.p)
    step(s,window.framesIn?.[j]||{},dt,emit)
    if(s.mode==='dead')throw Error('Tod im Takt '+j)
   }
   if(s.mode==='report'){report();return check.state()}
   lag=dt;audio.update(s,.033);render(.033);await strip.ready
   return check.state()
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

def shot(p,id):
    if args.shots:p.screenshot(path=str(args.shots/(id+'.jpg')),quality=90)

def ready(p):
    p.wait_for_selector('#menu:visible,#fail:visible',timeout=60000)
    assert p.is_visible('#menu'),p.locator('body').inner_text()

def position(p,selector):
    return p.locator(selector).evaluate('b=>{const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')

def touch(browser,url,errors):
    p=browser.new_page(has_touch=True,is_mobile=True,viewport={'width':844,'height':390})
    p.on('pageerror',lambda e:errors.append(str(e)))
    c=p.context.new_cdp_session(p)
    def drag(dest):
        x,y=position(p,'[data-key=fire]')
        for typ,points in [('touchStart',[dict(x=x,y=y)]),('touchMove',[dict(x=dest[0],y=dest[1])]),('touchEnd',[])]:
            c.send('Input.dispatchTouchEvent',dict(type=typ,touchPoints=points))
        p.wait_for_timeout(90)
        assert all(abs(a-b)<4 for a,b in zip(position(p,'[data-key=fire]'),dest)),position(p,'[data-key=fire]')
    p.goto(url);ready(p)
    p.on('console',lambda e:print(e.text,flush=True) if e.type=='error' else None)
    p.on('pageerror',lambda e:print(e,e.stack,flush=True))
    p.tap('#options');p.tap('#editLayout')
    orig=position(p,'[data-key=fire]')
    drag([432,226]);shot(p,'tasten-quer')
    p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(180)
    drag([214,408]);shot(p,'tasten-hoch')
    p.tap('#layoutSave');p.wait_for_timeout(300)
    p.wait_for_selector('#layoutStatus:visible',timeout=5000);p.reload();ready(p);p.tap('#options');p.tap('#editLayout')
    p.wait_for_selector('#layoutBar:visible')
    assert abs(position(p,'[data-key=fire]')[0]-214)<4,(position(p,'[data-key=fire]'),p.evaluate("Object.entries(localStorage)"))
    p.set_viewport_size({'width':844,'height':390});p.wait_for_timeout(180)
    assert abs(position(p,'[data-key=fire]')[0]-432)<4
    p.tap('#layoutReset');p.wait_for_timeout(130);p.tap('#layoutSave');p.wait_for_selector('#layoutStatus:visible');p.reload();ready(p)
    p.tap('#options');p.tap('#editLayout');p.wait_for_selector('#layoutBar:visible')
    assert position(p,'[data-key=fire]')==orig
    p.tap('#layoutCancel');p.tap('#close');p.tap('#archiveButton')
    p.select_option('#difficulty','hard');shot(p,'archiv-quer')
    p.tap('#archiveClose');p.tap('#new');p.wait_for_selector('#game:visible')
    assert p.evaluate('check.state()')[4]=='hard'
    p.tap('#pause');p.tap('#home');p.tap('#archiveButton')
    p.locator('#chapters button').first.tap();p.wait_for_selector('#game:visible')
    assert p.evaluate('check.state()')[4]=='hard'
    p.tap('#pause');p.tap('#home');p.tap('#special');p.wait_for_selector('#editions:visible')
    assert p.locator('#missions .missionRow').count()==5
    shot(p,'einsatzwahl-quer')
    p.tap('#vault');p.wait_for_selector('#view:visible');p.wait_for_selector('#editions',state='hidden');assert p.evaluate('check.state()')[:3]==['vault','play',1]
    p.close()
    print('Touch · beide Formate, Neuladen, Standard, Kapitel, Schwierigkeit und fünfter Einsatz bestanden',flush=True)

def play(p,url,id,source,touch_mode):
    tape=json.loads(source.read_text('utf-8'))
    def click(selector):
        if touch_mode:p.tap(selector)
        else:p.click(selector)
    def load():
        p.evaluate("raw=>{window.framesIn=JSON.parse(raw)}",json.dumps(tape['frames'],separators=(',',':')))
    def advance(start,end):
        return p.evaluate('([a,b])=>check.tick(a,b)',[start,end])
    if id=='port':url+='?spieltest=1'
    p.goto(url);ready(p);click('#special');click('#'+id);p.wait_for_selector('#game:visible')
    load();advance(0,1);shot(p,id+'-start')
    last=1
    for stage,cut in enumerate(tape['cuts'],2):
        assert advance(last,cut)[:3]==[id,'play',stage]
        last=cut
    assert len(tape['cuts'])==3
    # Alles inklusive der in JS gehaltenen Rückfallkopie verwerfen.
    p.reload();ready(p);click('#special');click('#continue-'+id);p.wait_for_selector('#game:visible')
    assert p.evaluate('check.state()')[:3]==[id,'play',4]
    load()
    assert advance(last,len(tape['frames']))[:3]==[id,'finale',4]
    assert p.is_visible('#skip')
    advance(0,224);shot(p,id+'-schluss')
    advance(0,340);shot(p,id+'-finale')
    p.evaluate("dispatchEvent(new Event('blur'))")
    assert p.evaluate('check.state()')[1]=='paused'
    click('#resume');p.wait_for_selector('#escape',state='hidden')
    if touch_mode:click('#skip')
    else:assert advance(0,165)[1]=='report'
    p.wait_for_selector('#report:visible',timeout=5000)
    assert 'Stempel' in p.text_content('#score'),p.text_content('#score')
    print(id,p.inner_text('#score').replace('\n',' / '),flush=True)
    shot(p,id+'-bilanz')
    if id=='port':
        with p.expect_download() as receipt:
            p.locator('#report').get_by_text('Testbericht lokal speichern').click()
        text=receipt.value.path().read_text('utf-8')
        assert 'Güterhafen' in text and 'Extraktion' in text and 'Indizien' not in text
    click('#repeat');p.wait_for_selector('#game:visible')
    assert p.evaluate('check.state()')[:3]==[id,'play',1]
    if touch_mode:click('#pause')
    else:p.keyboard.press('p')
    click('#home');click('#archiveButton');p.wait_for_selector('#records:visible')
    assert '/3' in p.inner_text('#records')
    click('#archiveClose');p.wait_for_selector('#menu:visible')

with tempfile.TemporaryDirectory() as folder,ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(GAME.parent))) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    url='http://127.0.0.1:'+str(server.server_port)+'/fehldruck/'
    browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    errors=[]
    if not args.only or 'touch' in args.only:touch(browser,url,errors)
    assert not errors,errors
    for id in ['tower','depot','port','tunnel','vault']:
        if args.only and id not in args.only:continue
        source=(args.tapes or Path(folder))/('route2-'+id+'.json')
        if not args.tapes:subprocess.run(['node',str(GAME/'tests/sondereinsaetze.mjs'),id,'--out',str(source)],check=True)
        mobile=id in ['depot','tunnel']
        w,h=(844,390) if mobile else (1366,768)
        p=browser.new_page(viewport={'width':w,'height':h},is_mobile=mobile,has_touch=mobile)
        p.on('pageerror',lambda e:(print(e,e.stack,flush=True),errors.append(str(e))))
        p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        play(p,url,id,source,mobile)
        assert not errors,errors
        p.close()
    browser.close();server.shutdown()
