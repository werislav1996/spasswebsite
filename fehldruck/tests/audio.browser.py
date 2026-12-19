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
          import {werk} from '/fehldruck/audio/werk.js'
          window.samples=werk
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
            const v={when:t,now:this.context.currentTime,src:this,low:18000,pan:0,gains:[],length:args[1]}
            for(let n=next.get(this);n;n=next.get(n)){
              if(n instanceof BiquadFilterNode){v.low=n.frequency.value;v.filter=n}
              if(n instanceof StereoPannerNode){v.pan=n.pan.value;v.stereo=n}
              if(n instanceof GainNode){
                if(!v.gains.length)v.gain=n.gain.value
                v.gains.push(n.gain)
              }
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
          const s={p:{x:15,y:0,z:74,yaw:0},flags:{},t:0,vanAt:1e6,printAt:1e6,stage:1,mode:'play',damage:{}}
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
          a.reset();a.play('purr');const purr=starts.at(-1).src.buffer
          a.reset();s.flags={calledTed:true,ted:true};s.tedAt=4;s.t=6.81
          Object.assign(s.p,{x:64.6,y:5,z:39.36,yaw:0});a.update(s,.016)
          ok(!a.play('paw'),'Tritte im Sprung')
          s.t=7.32;starts.length=0;ok(a.play('paw'),'Tritt nach der Landung')
          ok(starts[0].src.buffer.length===samples.grateStep0[1],'Pfoten auf der Galerie')
          s.t=8;await wait(120);a.update(s,.016)
          ok(starts.filter(v=>!v.src.loop&&v.src.buffer===purr).length===1,'Rückmeldung vom Steg')
          a.reset();s.p.yaw=0;s.flags={};s.t=5
          starts.length=0;Object.assign(s.p,{x:71,y:0,z:54});a.update(s,.016)
          const belt=starts.find(v=>v.src.loop&&v.src.buffer.length===96000&&v.low>9000&&v.pan===0)
          ok(belt?.filter,'Bandfilter')
          const high=belt.filter.frequency.value
          Object.assign(s.p,{x:61,z:46});a.update(s,.016);await wait(390)
          ok(belt.filter.frequency.value<high*.36,'fehlende Überblendung des laufenden Bandes')
          const beltLow=belt.filter.frequency.value
          // Sichtachse durch ein tatsächlich zerbrechliches Fenster und das Versandtor.
          a.reset();Object.assign(s.p,{x:76,z:68,y:0});s.t=7;a.update(s,.016)
          const checkSound=(name,pos,detail)=>{
            const i=starts.length
            ok(a.play(name,pos,detail),'fehlender Ton '+name)
            return starts[i]
          }
          const windowClosed=checkSound('metal',[76,1.58,64])
          s.damage.rampe2={level:1,at:s.t}
          const windowOpen=checkSound('metal',[76,1.58,64])
          ok(windowOpen.low>9000&&windowClosed.low<2300,'Scheibenfilter '+[windowClosed.low,windowOpen.low])
          Object.assign(s.p,{x:62,z:54.5,yaw:Math.PI/2});s.dispatchLift=0
          const gateDown=checkSound('metal',[66,1.55,54.5])
          s.dispatchLift=1
          const gateUp=checkSound('metal',[66,1.55,54.5])
          ok(gateDown.low<gateUp.low*.25,'Versandtor dämpft nicht')
          const nearHit=checkSound('tile',[63,1.55,54.5]),farHit=checkSound('tile',[86,1.55,54.5])
          ok(farHit.gain<nearHit.gain*.4&&farHit.length<nearHit.length&&farHit.when-farHit.now>.056,'Distanz des Einschlags')
          const downstairs=checkSound('step',[62,0,55.8],'metal')
          const overhead=checkSound('step',[62,5,53.2],'metal')
          ok(downstairs.pan>0&&overhead.pan<0&&overhead.src.buffer.duration>downstairs.src.buffer.duration,'Schritte auf dem Steg')
          const cues=['paneBreak','lampBreak','rollTear','rollTear','gateWarn','gateClose','gateStop','gateOpen','stampTable']
          const lengths=cues.map((id,i)=>checkSound(id,[64,1.58,54.5],i===3?2:1).src.buffer.length)
          ok(new Set(lengths).size===cues.length,'gleiche Signale '+lengths)
          ok(lengths[3]===samples.rollBurst0[1]&&lengths[4]===samples.gateWarn[1],'falsche zweite Lage oder Warnung')
          const drive=checkSound('gateClose',[64,3.7,54.5]).src
          let stopped=false;drive.addEventListener('ended',()=>{stopped=true})
          checkSound('gateStop',[64,3.7,54.5])
          for(let i=0;i<12&&!stopped;i++)await wait(15)
          ok(stopped,'Antrieb trotz Lichtschranke aktiv')
          // Stille im Weltbus bei weiterlaufendem Dialog. Das letzte Stimm-
          // Ducking und eine echte Pause dürfen die Leseblende nicht aufheben.
          a.reset();starts.length=0;Object.assign(s.p,{x:78,y:5,z:16,yaw:0})
          s.t=10;a.update(s,.016)
          const score=starts.find(v=>!v.src.loop&&v.src.buffer.length===samples.bass[1])
          const lamp=starts.find(v=>v.src.loop&&v.src.buffer.length===96000&&v.low>9000&&v.pan===0)
          ok(lamp&&score,'fehlender Musik- oder Leuchtenbus')
          await wait(185)
          const lampGain=lamp.gains[0].value
          s.damage.satz={level:1,at:s.t};a.update(s,.016);await wait(360)
          ok(lamp.gains[0].value<lampGain*.3,'zerstörte Leuchte summt weiter')
          const cue=words.find(([role])=>role==='Lara')
          ok(a.voice(cue[0],null,cue[1])>1,'Dialog beim Leuchttisch')
          const speech=starts.at(-1).src
          let interrupted=false;speech.addEventListener('ended',()=>{interrupted=true})
          const gameGate=lamp.gains[2],musicGate=score.gains[2]
          for(const type of ['table','lock','reading']){
            s.mode=type==='lock'?'lock':'table';s.reading=type==='reading'?'nachtrag':null
            const count=starts.length;a.update(s,.016)
            ok(a.stats().reading&&a.stats().state==='running'&&starts.length===count,'Spielklänge während der Lektüre')
            ok(!a.shot('pistol')&&!a.play('gateWarn',[64,2,54.5]),'Welt läuft weiter')
            const ui=checkSound(type==='lock'?'click':'paper')
            ok(!ui.gains.includes(gameGate)&&!ui.gains.includes(musicGate),'Papier/Klick auf stummem Bus')
            if(type==='table'){
              await wait(340)
              ok(!interrupted&&meterPeak()>.0001,'Sprache abgebrochen')
              ok(gameGate.value<.005&&musicGate.value<.02,'Leseblende '+[gameGate.value,musicGate.value])
              a.pause();await wait(85)
              ok(a.stats().state==='suspended'&&a.stats().reading,'Fokusverlust in Lektüre')
              a.pause(false);await wait(115);a.update(s,.016)
              ok(a.stats().state==='running'&&gameGate.value<.005,'Leseblende nach Rückkehr verloren')
            }
          }
          s.mode='play';s.reading=null;a.update(s,.016);await wait(320)
          ok(!a.stats().reading&&gameGate.value>.95&&musicGate.value>.87,'kein Wiederanlauf')
          ok(!interrupted,'Sprache bei Rückkehr neu gestartet')
          a.reset()
          const reports=[],returns=[]
          for(const [x,z,y,zone] of [[16,74,0,'street'],[10,44,0,'yard'],[35,18,0,'rotary'],
            [80,15,5,'office'],[94,50,4,'stairs'],[82,51,0,'shipping'],[46,54,0,'fold']]){
            a.reset()
            Object.assign(s.p,{x,y,z});s.t+=.18;a.update(s,.18)
            ok(a.stats().room===zone,zone);reports.push(a.stats().room)
            const i=starts.length
            ok(a.shot('pistol'),'Testschuss '+zone)
            const dry=starts[i],wet=starts[i+1]
            ok(dry.src.buffer===wet.src.buffer&&wet.gain<dry.gain&&wet.low<dry.low,'Raumantwort '+zone)
            returns.push(Math.round((wet.when-dry.when)*1000))
          }
          ok(returns.every((t,i)=>Math.abs(t-[96,61,42,16,28,33,45][i])<=2),'Reflexionen '+returns)
          a.reset();a.update(s,.016)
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
          return {mono,files:a.stats().files,reports,returns,peaks:[Math.min(...peaks),Math.max(...peaks)],
            cadence:paired.at(-1)-paired.at(-2),collar,gate:[shut.low,open.low],belt:[high,beltLow],
            pane:[windowClosed.low,windowOpen.low],dispatch:[gateDown.low,gateUp.low],cues:cues.length,
            hitDelayMs:Math.round(1000*(farHit.when-farHit.now)),reading:true,
            ownShots:loaded.ownShots,active:loaded.active,stolen:loaded.stolen,loops}
        }""")
        print(metrics)
        assert not errors,errors
        page.close()
    print(browser.version)
    browser.close()
    host.shutdown()
