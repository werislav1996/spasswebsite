"""Isolierte Web-Audio-Probe. python -B fehldruck/tests/audio.browser.py [--gpu] [ROOT]"""
from pathlib import Path
import argparse
import http.server
from threading import Thread
from playwright.sync_api import sync_playwright

http.server.ThreadingHTTPServer.request_queue_size=128
GAME = Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('root',type=Path,nargs='?',default=GAME.parent)
parser.add_argument('--gpu',action='store_true')
args=parser.parse_args()
ROOT=args.root.resolve()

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
    browser=pw.chromium.launch(channel='chrome',headless=True,
        args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else [])
    for mono in [False,True]:
        page=browser.new_page(viewport={'width':740 if mono else 1366,'height':360 if mono else 768},
                              is_mobile=mono,has_touch=mono)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        page.add_init_script("""
          const nativeConnect=AudioNode.prototype.connect,nativeStart=AudioBufferSourceNode.prototype.start
          const next=new WeakMap()
          window.starts=[]
          AudioBufferSourceNode.prototype.start=function(t,...args){
            const v={when:t,now:this.context.currentTime,src:this,low:18000,pan:0}
            for(let n=next.get(this);n;n=next.get(n)){
              if(n instanceof BiquadFilterNode){v.low=n.frequency.value;v.filter=n}
              if(n instanceof StereoPannerNode){v.pan=n.pan.value;v.stereo=n}
              if(n instanceof GainNode){v.gain=n.gain.value;break}
            }
            starts.push(v)
            return nativeStart.call(this,t,...args)
          }
          AudioNode.prototype.connect=function(dst,...args){
            next.set(this,dst)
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
          const near=(a,b)=>Math.abs(a-b)<.002
          const paired=[]
          for(const pos of [null,[23,1.3,30]]){
            a.reset();starts.length=0
            for(const t of [12.41,12.482,12.554]){
              ok(a.shot('mp',false,pos,t),'MP-Einsatz')
              paired.push(starts.at(pos?-2:-3).when)
            }
            ok(starts[0].when<=starts[0].now+.002,'verzögerter Abzug')
            ok(near(paired.at(-1)-paired.at(-2),.072)&&near(paired.at(-2)-paired.at(-3),.072),'Nachholschritte '+paired)
          }
          a.pause();await wait(60);a.pause(false)
          for(let i=0;i<30&&a.stats().state!=='running';i++)await wait(20)
          ok(a.stats().state==='running','Audiokontext noch angehalten')
          a.shot('mp',false,[23,1.3,30],12.626)
          ok(starts.at(-2).when<=starts.at(-2).now+.002,'veraltete Schussuhr')
          a.reset()
          Object.assign(s.p,{x:23,z:34});s.t=1;a.update(s,.016)
          a.play('metal',[23,1.55,30]);const shut=starts.at(-1)
          s.flags.entry=true;s.entryAt=1;s.t=2.1;a.update(s,.016)
          a.play('metal',[23,1.55,30]);const open=starts.at(-1)
          ok(shut.low<2300&&open.low>9000&&shut.gain<open.gain,'Tordämpfung '+[shut.low,open.low])
          const collar=[]
          Object.assign(s.p,{x:42,z:35});s.flags.stopped=true;s.stopAt=2;s.t=4
          for(const yaw of [0,Math.PI]){
            a.reset();s.p.yaw=yaw;starts.length=0;a.update(s,.016)
            const bell=starts.find(q=>q.src.buffer.length===8608&&q.when>q.now+.19)
            ok(bell,'kein Halsband '+JSON.stringify([a.stats(),starts.map(q=>[q.src.buffer.length,q.when,q.pan])]))
            collar.push(bell.pan)
          }
          ok(collar[0]>.25&&collar[1]<-.25,'Halsband ohne Ort '+collar)
          ok(a.play('stampMiss',[43,0,35])&&a.play('paw'),'Bodenanschlag oder Pfoten')
          a.reset();s.p.yaw=0;s.flags={};s.t=5
          starts.length=0;Object.assign(s.p,{x:71,z:54});a.update(s,.016)
          const belt=starts.find(v=>v.src.loop&&v.src.buffer.length===96000&&v.low>9000&&v.pan===0)
          ok(belt?.filter,'Bandfilter')
          const high=belt.filter.frequency.value
          Object.assign(s.p,{x:61,z:46});a.update(s,.016);await wait(390)
          ok(belt.filter.frequency.value<high*.36,'fehlende Überblendung des laufenden Bandes')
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
            cadence:paired.at(-1)-paired.at(-2),collar,gate:[shut.low,open.low],belt:[high,belt.filter.frequency.value],
            ownShots:loaded.ownShots,active:loaded.active,stolen:loaded.stolen,loops}
        }""")
        print(metrics)
        assert not errors,errors
        page.close()
    print(browser.version)
    browser.close()
    host.shutdown()
