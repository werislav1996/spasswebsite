"""Der Browser prüft die Laufbahn, parallele Speicherstände und den Schiessstand.
Die Kampagnen erhalten die Eingaben des Testfahrers. Im Stand werden echte
Schüsse mit vorgegebener Blickrichtung abgegeben. Die Menüs, die Zielwahl
und der Wechsel der Besetzung werden über Browserereignisse betätigt.
"""
import argparse
import json
import subprocess
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler,GAME

CHECK="""
 window.proof={
  state(){return {mode:s.mode,extra:s.plus,armory:s.armory,main:localStorage.getItem('nassfutter.fehldruck.v2'),
   t:s.t,d:s.drill,r:s.rules,load:s.w.load,gun:s.w.slots[s.w.slot].id,cp:s.checkpoint,reserve:s.w.slots[0].reserve,
   archive:localStorage.getItem('nassfutter.fehldruck.archiv.v1.plus.normal')}},
  async advance(rows){
   for(const i of rows){
    countTime(s);step(s,i,dt,emit)
    if(s.mode==='dead')throw Error('Tod '+s.t)
   }
   if(s.mode!=='ending')throw Error('Ende nicht erreicht '+s.mode)
   for(let i=0;i<1844;i++)step(s,{},dt,emit)
   finish();return this.state()
  },
  async spin(n,fire=false){
   for(let k=0;k<n;k++){
    const i=controls.sample(Infinity)
    if(fire){
     const e=s.drill.id==='folge'?s.enemies[s.drill.target]:s.enemies.slice(0,3).find(q=>q.hp>0)
     const gun=s.w.slots[s.w.slot]
     if(e?.hp>0){
      s.p.yaw=face(s.p,e);s.p.pitch=Math.atan2(e.y+1.61-eyes(s.p).y,dist(s.p,e))
      i.aim=true
      if(s.t>2.05&&s.t>gun.fireAt+.024)i.pressed=i.fire=true
     }
     if(!gun.mag)i.reload=true
    }
    countTime(s);step(s,i,dt,emit)
    if(s.drill&&finishTrial(s)){trialReport();return this.state()}
   }
   previous=null;lag=dt;render(.04);await strip.ready
   return this.state()
  },
  async crowded(){
   begin(fresh());s.t=12;s.flags.shot=s.flags.call=true;s.vanAt=1
   Object.assign(s.p,{x:17,z:63,yaw:0,pitch:0})
   for(const [id,k] of [['mp',2],['compact',1]]){
    Object.assign(s.enemies[k],{disarmed:true,disarmedAt:1,drop:{x:17+k*.11,y:.12,z:61.94,gun:makeGun(id)}})
   }
   return this.spin(1)
  },
  async receipt(){
   begin(fresh());s.t=12;s.flags.shot=s.flags.call=true;s.vanAt=1
   Object.assign(s.p,{x:17,z:63,yaw:0,pitch:-.87})
   for(const [n,k] of [[0,0],[1,1]]){
    const gun=makeGun('pistol');gun.reserve=0;gun.mag=4
    Object.assign(s.enemies[k],{disarmed:true,disarmedAt:1,drop:{x:16.8+n*.45,y:.12,z:61.94,gun}})
   }
   return this.spin(2)
  },
  async old(){
   const a=fresh();a.armory=4
   for(const id of additions)delete a.items[id]
   begin(a,true);return this.spin(1)
  },
  async design(id){
   const a=fresh(null,true)
   a.w.slot=1;a.w.slots[1]=makeGun(id==='kurier'?'mp':'rifle')
   begin(a);emit({type:'discovery',id})
   step(s,{inspect:true},dt,emit)
   return this.spin(138)
  }
 }
 resize();menu()
"""
def instrument(src):
    assert src.count('requestAnimationFrame(animate)')==2 and src.count('resize();menu()')==1
    return ("import {face,dist} from './space.js'\nimport {makeGun} from './weapons.js'\n"+
        "import {additions} from './beute.js'\n"+src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',CHECK))

class Site(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':
            return super().do_GET()
        data=instrument((GAME/'main.js').read_text('utf8')).encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)

def route(folder,plus):
    path=folder/('plus.json' if plus else 'original.json')
    if not path.exists():
        subprocess.run(['node',str(GAME/'tests/route.mjs'),'direkt',*(['--plus'] if plus else ['--edition','original']),'--out',str(path)],
                       check=True,stdout=subprocess.DEVNULL)
    return json.loads(path.read_text(encoding='utf8'))['inputs']

def check(browser,url,mobile,folder,shots):
    width,height=(844,390) if mobile else (1366,768)
    c=browser.new_context(viewport=dict(width=width,height=height),has_touch=mobile,is_mobile=mobile,device_scale_factor=1)
    p=c.new_page()
    p.set_default_timeout(45000)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    p.on('console',lambda msg:print('Browserfehler',msg.text[:300],flush=True) if msg.type=='error' else None)
    def start(reload=False):
        if reload:p.reload()
        else:p.goto(url)
        try:
            p.wait_for_selector('#swissman:visible,#fail:visible')
            assert not errors and p.locator('#swissman').is_visible(),(errors,p.inner_text('body')[:300])
        except Exception:
            print(width,errors,p.inner_text('body')[:300],flush=True)
            raise
    start()
    def hit(target):
        if mobile:p.tap(target)
        else:p.click(target)
        assert not errors,errors
    def photo(name):
        assert not errors,errors
        if p.locator('#career').is_visible():
            assert p.evaluate("document.getElementById('career').scrollWidth<=document.getElementById('career').clientWidth+2"), name
        if shots:p.screenshot(path=shots/(str(width)+'-'+name+'.jpg'),quality=93)
    def state():return p.evaluate('proof.state()')
    def back():
        p.keyboard.press('Escape')
        hit('#home')
    hit('#careerOpen');assert not p.locator('#plusNew').count()
    hit('#careerClose')
    if not mobile:
        hit('#sonder');hit('#erst');hit('#new')
        done=p.evaluate('rows=>proof.advance(rows)',route(folder,False))
        assert done['mode']=='credits' and 'Rang' in p.text_content('#storyScore')
        hit('#creditsHome')
        hit('#archiveButton')
        p.select_option('#primary','mp');p.select_option('#secondary','lever')
        hit('#archiveClose')
        hit('#careerOpen');photo('bilanz');hit('#plusNew')
        assert state()['extra'] and state()['r']==['veteran']
        done2=p.evaluate('rows=>proof.advance(rows)',route(folder,True))
        assert done2['mode']=='credits' and done2['main']==done['main']
        assert json.loads(done2['archive'])['checkpoint']==6
        photo('plus')
        hit('#creditsHome');start(True)
        hit('#careerOpen');hit('#plusResume')
        assert state()['cp']==6 and state()['extra']
        back()
        print('Neue Ausgabe und Ausgabe+ unabhängig bis zum Abspann und nach Neuladen geprüft.',flush=True)
    hit('#careerOpen');hit('[data-page=auftraege]');photo('regeln')
    hit('#careerSheet input[value=still]');hit('[data-page=meister]');photo('waffen')
    hit('[data-page=uhr]');photo('uhr')
    for key in ['blitz','kopf','folge']:
        hit('#start-'+key);p.evaluate('proof.spin(241)');photo('ziel-'+key)
        row=p.evaluate('proof.spin(5000,true)')
        assert row['mode']=='trial' and 'Bestanden' in p.text_content('#trialTitle'),row
        photo('bestanden-'+key)
        hit('#trialAgain');p.evaluate('proof.spin(5000)')
        assert 'Zeit um' in p.text_content('#trialTitle')
        hit('#trialSelect')
    hit('#careerClose')
    hit('#archiveButton');p.select_option('#startLoad','hard');hit('#archiveClose')
    start(True)
    if mobile:
        p.set_viewport_size(dict(width=390,height=844))
        hit('#careerOpen');photo('hoch');hit('[data-page=meister]');photo('hoch-waffen')
        hit('#careerClose');p.set_viewport_size(dict(width=width,height=height))
    p.evaluate('proof.crowded()')
    assert state()['load']=='hard' and 'still' in state()['r']
    first=p.inner_text('#prompt')
    if mobile:hit('#cyclePrompt')
    else:p.keyboard.press('x')
    p.evaluate('proof.spin(2)')
    second=p.inner_text('#prompt')
    assert first!=second and p.is_visible('#cyclePrompt'),(first,second)
    photo('dicht')
    if mobile:hit('[data-key=use]')
    else:p.keyboard.press('f')
    assert p.evaluate('proof.spin(2)')['gun'] in ['mp','compact']
    assert p.evaluate('proof.receipt()')['reserve']==44
    assert '+8' in p.inner_text('#salvage')
    photo('munition')
    for id in ['prisma','kurier']:
        p.evaluate('k=>proof.design(k)',id);photo(id)
    p.evaluate('proof.old()');p.keyboard.press('Escape');hit('#watchOption summary');hit('#watchSwap')
    assert state()['armory']==5
    p.keyboard.press('Escape');hit('#watchOption summary');hit('#watchSwap');assert state()['armory']==4
    back();hit('#archiveButton')
    assert p.locator('#variant option[value=prisma]:enabled').count()==1
    assert p.locator('#variant option[value=kurier]:enabled').count()==1
    assert not errors,errors
    print(width,'Zeitprüfungen, Ablauf und Bestzeit, Regeln, Zielwechsel, Sammelbetrag, Umbauten und Rücksicherung bestanden.',flush=True)
    c.close()

if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('--shots',type=Path)
    args.add_argument('--gpu',action='store_true',help='Unter Chrome die Windows-Grafikkarte verwenden')
    args.add_argument('--browser',choices=['chrome','webkit','firefox'],default='chrome')
    args.add_argument('--tapes',type=Path)
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory() as tmp,ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as host,sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        if opt.browser=='chrome':
            b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if opt.gpu else ['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        else:
            b=getattr(pw,opt.browser).launch(headless=True)
        print(opt.browser,b.version,'am Rechner',flush=True)
        try:
            # Die Firefox-Anbindung erlaubt keine mobile Viewport-Emulation.
            for mobile in ([False] if opt.browser=='firefox' else [False,True]):
                check(b,'http://127.0.0.1:'+str(host.server_port)+'/fehldruck/',mobile,opt.tapes or Path(tmp),opt.shots)
        finally:
            b.close()
            host.shutdown()
