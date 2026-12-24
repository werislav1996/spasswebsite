"""Echte WebGL-Bilder, duellweise Eingaben, Export, Abbruch und Wiederherstellung."""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME,Handler

SCRIPT="""
 window.visite={
  look(x,z,tx,tz,h=1.42){
   Object.assign(s.p,{x,y:0,z,yaw:Math.atan2(tx-x,z-tz),pitch:Math.atan2(h-1.65,Math.hypot(x-tx,z-tz))})
   previous=null;lag=dt;render(.02)
  },
  room(){begin(fresh());s.t=15;s.flags.shot=s.flags.call=true;s.vanAt=1;s.flags.intro=true},
  run(n,use=false){
   for(let k=0;k<n;k++)step(s,{use:use&&k===0},dt,emit)
   previous=null;lag=dt;render(.04)
   return {f:s.flags,choice:focus(s)?.key,x:s.p.x,z:s.p.z,mode:s.mode}
  },
  boss(){
   const e=s.enemies[s.duelId]
   for(let i=0;i<1800;i++){
    s.p.yaw=face(s.p,e);s.p.pitch=Math.atan2(e.y+1.66-s.p.eye-s.p.y,dist(s.p,e))
    const fire=i>520&&i%45<24
    step(s,{aim:true,pressed:fire&&i%45===0,fire,reload:s.w.slots[1].mag===0},dt,emit)
    if(logbook.finished(s)){trialReport();return [s.duelWon,s.duelEnd]}
   }
   throw Error('Duell läuft weiter')
  }
 }
 resize();menu()
"""
class Site(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':return super().do_GET()
        src=(GAME/'main.js').read_text('utf8')
        src="import {focus} from './mission.js'\nimport {face,dist} from './space.js'\n"+src
        data=src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',SCRIPT).encode()
        self.send_response(200);self.send_header('Content-Type','text/javascript');self.send_header('Content-Length',str(len(data)))
        self.end_headers();self.wfile.write(data)

def inspect(browser,url,folder,mobile):
    p=browser.new_page(viewport=dict(width=844,height=390) if mobile else dict(width=1366,height=768),has_touch=mobile,is_mobile=mobile)
    p.set_default_timeout(30000);errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:errors.append(e.text[:700]) if e.type=='error' else None)
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    def ready():
        p.wait_for_selector('#swissman:visible,#fail:visible')
        assert not errors and p.is_visible('#swissman'),errors
    def shot(name):
        assert not errors,errors
        if folder:p.screenshot(path=folder/(('touch-' if mobile else '')+name+'.jpg'),quality=94)
    def run(n=1,use=False):return p.evaluate('visite.run('+str(n)+','+str(use).lower()+')')
    def look(*args):p.evaluate('a=>visite.look(...a)',args)
    click=p.tap if mobile else p.click
    try:
        p.goto(url);ready()
        p.evaluate('visite.room()')
        look(97.97,52.94,103,52.98);shot('eingang')
        look(102.3,59.04,102.26,48.8);shot('gang')
        look(105.44,49.63,111.2,47.2);assert run()['f']['staffFire'];shot('werkstatt')
        look(105.23,49.3,105.12,50.72)
        assert run()['choice']=='staffFoam';assert not run(54,True)['f']['staffFire'];shot('geloescht')
        look(101.66,50.03,100.39,50);assert run()['choice']=='staffFuse'
        assert not run(56,True)['f']['staffDark']
        for name,pose in [('waschraum',(105.37,53.37,111.7,52.58)),('pause',(105.6,57.6,112,58)),('lohn',(106.81,61.72,110,64)),('bild',(109.97,62.75,109.98,64.22))]:
            look(*pose);run(20);shot(name)
        assert run()['choice']=='staffWatch';assert run(58,True)['f']['staffWatch'];shot('aus')
        for key,pose in [('lehre',(107.25,48.68,107.25,47.31,1.02)),('farbe',(107.32,52.87,107.32,51.26,1.56)),('tisch',(109.58,56.3,109.56,58.12,.88)),('lohn',(108.75,62.63,108.75,64.07,1.01))]:
            look(*pose);q=run();assert q['choice']==key,(key,q)
            assert run(48,True)['f'][key]
        p.keyboard.press('Escape');click('#home');click('#careerOpen');click('[data-page=duell]')
        shot('duelle')
        for key in ['story','tower','depot','port','tunnel','vault']:
            click('#duell-'+key);win,time=p.evaluate('visite.boss()')
            assert win and 4<time<16 and p.is_visible('#trialAgain'),(key,win,time)
            click('#trialSelect')
        click('[data-page=papier]');assert p.locator('.clip7 strong').count()==4
        shot('sammlung')
        p.evaluate("localStorage.setItem('fremd','bleibt')")
        with p.expect_download() as capture:click('#export7')
        raw=capture.value.path().read_bytes()
        def upload(data):p.set_input_files('#file7',{'name':'Probe.json','mimeType':'application/json','buffer':data})
        upload(b'{"game":"FEHLDRUCK","version":1,"files":{"v2":"{}"}}')
        p.wait_for_function("document.querySelector('.backup7 p').textContent.includes('abgelehnt')")
        assert not p.is_visible('#replace7')
        p.evaluate("localStorage.removeItem('nassfutter.fehldruck.laufbahn.v1')")
        upload(raw);p.wait_for_selector('#replace7')
        assert not p.evaluate("localStorage.getItem('nassfutter.fehldruck.laufbahn.v1')")
        with p.expect_navigation():click('#replace7')
        ready()
        assert p.evaluate("localStorage.getItem('fremd')")== 'bleibt'
        assert p.evaluate("Object.keys(JSON.parse(localStorage.getItem('nassfutter.fehldruck.laufbahn.v1')).duels).length")==6
        click('#careerOpen');click('[data-page=papier]')
        assert p.locator('.clip7 strong').count()==4 and not errors,errors
        print('Touch' if mobile else 'Desktop','· vier Zimmer, Brand, Licht, Kameras, vier Artikel, sechs gewonnene Duelle, Import und Ablehnung bestanden',flush=True)
    except Exception:
        print('Browserfehler',errors,flush=True);raise
    finally:p.close()

if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__);args.add_argument('--shots',type=Path);args.add_argument('--gpu',action='store_true');opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as host,sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if opt.gpu else ['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        try:
            for touch in [False,True]:inspect(b,'http://127.0.0.1:'+str(host.server_port)+'/fehldruck/',opt.shots,touch)
        finally:b.close();host.shutdown()
