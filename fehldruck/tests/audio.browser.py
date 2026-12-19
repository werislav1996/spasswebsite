"""Isolierte Web-Audio-Probe. python fehldruck/tests/audio.browser.py"""
from pathlib import Path
import sys
import http.server
from threading import Thread
from playwright.sync_api import sync_playwright

http.server.ThreadingHTTPServer.request_queue_size=128
GAME = Path(__file__).resolve().parents[1]
ROOT = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else GAME.parent

class Host(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def translate_path(self, path):
        if path.startswith('/fehldruck/'):
            base,name = GAME,path[len('/fehldruck/'):]
        else:
            base,name = ROOT,path.lstrip('/')
        file=(base/name).resolve()
        return str(file) if file.is_relative_to(base) else str(base/'missing')
    def do_GET(self):
        if self.path!='/probe':
            return super().do_GET()
        self.send_response(200)
        self.send_header('Content-Type','text/html')
        self.end_headers()
        self.wfile.write(b"""<link rel=icon href=data:,><button type=button>Ton</button>
          <script src="/assets/audio/clips.js"></script>
          <script type=module>
          import {createAudio} from '/fehldruck/audio.js'
          import {lines} from '/fehldruck/dialogue.js'
          window.words=Object.values(lines).flat()
          window.a=createAudio()
          document.querySelector('button').onclick=async()=>{window.enabled=await a.unlock()}
          </script>""")

with http.server.ThreadingHTTPServer(('127.0.0.1',0),Host) as host, sync_playwright() as pw:
    Thread(target=host.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(channel='chrome',headless=True)
    for mono in [False,True]:
        page=browser.new_page(viewport={'width':740 if mono else 1366,'height':360 if mono else 768},
                              is_mobile=mono,has_touch=mono)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        page.add_init_script("""
          const nativeConnect=AudioNode.prototype.connect
          AudioNode.prototype.connect=function(dst,...args){
            if(dst instanceof AudioDestinationNode){
              const meter=window.meter=this.context.createAnalyser()
              meter.fftSize=4096
              if(navigator.maxTouchPoints){meter.channelCount=1;meter.channelCountMode='explicit'}
              nativeConnect.call(this,meter);nativeConnect.call(meter,dst)
              return dst
            }
            return nativeConnect.call(this,dst,...args)
          }
        """)
        page.goto(f'http://127.0.0.1:{host.server_port}/probe')
        page.wait_for_function('!!window.a')
        page.locator('button').tap() if mono else page.locator('button').click()
        page.wait_for_function('window.enabled!==undefined')
        assert page.evaluate('enabled'),page.evaluate('a.stats()')
        metrics=page.evaluate("""async()=>{
          const wait=t=>new Promise(resolve=>setTimeout(resolve,t)),d=new Float32Array(4096)
          const ok=(v,n)=>{if(!v)throw Error(n)}
          const meterPeak=()=>{meter.getFloatTimeDomainData(d);return Math.max(...d.map(Math.abs))}
          const mono=!!navigator.maxTouchPoints
          a.set({master:mono?.09:.83,effects:1,dialog:.95,music:.48})
          const s={p:{x:15,y:0,z:74,yaw:0},flags:{},t:0,vanAt:1e6,printAt:1e6,stage:1}
          const keys=['pistol','mp','bow','revolver','rifle','pump','carbine','dual']
          const peaks=[]
          for(let spin=0;meter.context.currentTime<.36&&spin<120;spin++)await wait(25)
          ok(meter.context.currentTime>=.36,'Audiouhr startet nicht')
          for(const id of keys){
            for(let i=0;i<4;i++){
              ok(a.shot(id),id);await wait(44)
              peaks.push(meterPeak())
              if(i===0)window.names=[]
              names.push(a.stats().lastShot.name)
            }
            ok(new Set(names).size===4,id+' Varianten')
          }
          ok(peaks.filter(x=>x>.001).length>=29,'Stumm '+JSON.stringify([peaks,a.stats(),meter.context.currentTime]))
          ok(Math.max(...peaks)<1,'Clipping')
          a.reset()
          const reports=[]
          for(const [x,z,y,zone] of [[16,74,0,'street'],[10,44,0,'yard'],[35,18,0,'rotary'],
            [80,15,5,'office'],[94,50,4,'stairs'],[82,51,0,'shipping'],[46,54,0,'fold']]){
            Object.assign(s.p,{x,y,z});s.t+=.18;a.update(s,.18)
            ok(a.stats().room===zone,zone);reports.push(a.stats().room)
          }
          for(let i=0;i<90;i++)a.play('metal',[43,2,52])
          const before=a.stats()
          for(const id of keys)ok(a.shot(id),'verlorener Schuss '+id)
          ok(a.play('windup'),'Warnung')
          const loaded=a.stats()
          ok(loaded.ownShots===8&&loaded.active<=42&&loaded.dropped>0&&loaded.stolen>0,'Priorität')
          await wait(80)
          ok(meterPeak()<=.96,'Überlastung des Ausgangs')
          a.pause();await wait(125)
          ok(a.stats().state==='suspended'&&!a.shot('pistol'),'Pause')
          a.pause(false);await wait(110)
          ok(a.stats().state==='running','Fortsetzen')
          const loops=[]
          for(let n=0;n<3;n++){
            a.reset();ok(a.stats().active===0&&a.stats().loops===0,'Reset')
            s.t=0;a.update(s,.016);loops.push(a.stats().loops)
          }
          ok(new Set(loops).size===1&&loops[0]>0,'Doppelte Loops')
          for(const [role,text] of words){
            if(!role||role==='Ted')continue
            a.reset()
            ok(a.voice(role,null,text)>.25&&a.stats().voiceCount===1,text)
          }
          a.reset()
          for(const id of ['mew','purr','mrr','magIn','magOut','slide','dry','shell','boltLift','boltBack',
            'boltForward','boltClose','pumpBack','pumpForward','paper','glass','wet','metal','tile','wood','flesh']){
            ok(a.play(id),id)
          }
          for(const mode of ['stopped','boss','started','street']){
            if(mode==='stopped')s.flags.stopped=true
            if(mode==='boss')s.stage=5
            if(mode==='started')Object.assign(s.flags,{started:true,stopped:false,bossDead:true})
            if(mode==='street')Object.assign(s.p,{x:16,z:74})
            for(let j=0;j<10;j++){s.t+=.02;a.update(s,.02);await wait(20)}
          }
          a.reset();a.pause()
          return {mono,files:a.stats().files,reports,peaks:[Math.min(...peaks),Math.max(...peaks)],
            ownShots:loaded.ownShots,active:loaded.active,stolen:loaded.stolen,loops}
        }""")
        print(metrics)
        assert not errors,errors
        page.close()
    print(browser.version)
    browser.close()
    host.shutdown()
