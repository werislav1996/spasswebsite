"""Isolierte Web-Audio-Probe. python -B fehldruck/tests/audio.browser.py [--gpu] [--munition] [--mix stereo|mono|beide] [ROOT]"""
from pathlib import Path
from shutil import which
from contextlib import ExitStack
import argparse
import http.server
from threading import Thread
from playwright.sync_api import sync_playwright

http.server.ThreadingHTTPServer.request_queue_size=128
GAME = Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('root',type=Path,nargs='?',default=GAME.parent)
parser.add_argument('--gpu',action='store_true')
parser.add_argument('--munition',action='store_true',help='Nur die drei Ladungsprofile in Stereo und Mono prüfen')
parser.add_argument('--mix', choices=['mono','stereo','beide'], default='beide')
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
          import {arsenal42} from '/fehldruck/audio/arsenal42.js'
          window.archiv42=arsenal42
          import {stimmen} from '/fehldruck/audio/stimmen.js'
          import {editions} from '/fehldruck/extras.js'
          import {newGame,step} from '/fehldruck/mission.js'
          window.stepTest=step
          import {GUNS} from '/fehldruck/weapons.js'
          import {neu16} from '/fehldruck/tests/arsenal63-liste.mjs'
          import {neu37} from '/fehldruck/tests/arsenal100-liste.mjs'
          import {neu12} from '/fehldruck/tests/arsenal112-liste.mjs'
          import {neu120} from '/fehldruck/arsenal120.js'
          import {neu128} from '/fehldruck/arsenal128.js'
          import {neu136} from '/fehldruck/arsenal136.js'
          import {neu138} from '/fehldruck/arsenal138.js'
          import {neu142} from '/fehldruck/arsenal142.js'
          window.gunKeys=Object.keys(GUNS)
          window.bank63=neu16
          window.bank100=[...neu37,...neu12,...neu120,...neu136,...neu128,...neu138,...neu142]
          import {desks,decide} from '/fehldruck/story.js'
          window.story={desks,decide}
          window.maps=editions
          window.session=newGame
          window.lines=lines
          window.samples=werk
          window.speechIndex=stimmen
          window.words=Object.values(lines).flat()
          window.a=createAudio()
          document.querySelector('button').onclick=async()=>{window.enabled=await a.unlock()}
          </script>""")

with http.server.ThreadingHTTPServer(('127.0.0.1',0),Host) as host, sync_playwright() as pw, ExitStack() as cleanup:
    Thread(target=host.serve_forever,daemon=True).start()
    cleanup.callback(host.shutdown)
    browser=pw.chromium.launch(executable_path=which('google-chrome') or which('chromium'),headless=True,
        args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else [])
    for mono in ([False,True] if args.mix=="beide" else [args.mix=="mono"]):
        page=browser.new_page(viewport={'width':740 if mono else 1366,'height':360 if mono else 768},
                              is_mobile=mono,has_touch=mono)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        page.add_init_script("window.checkMono="+str(mono).lower()+";"+"""
          const nativeConnect=AudioNode.prototype.connect,nativeStart=AudioBufferSourceNode.prototype.start
          const next=new WeakMap()
          window.connectedTo=n=>next.get(n)
          window.puffer=new Set()
          const labels=new WeakMap(),store=Map.prototype.set
          Map.prototype.set=function(key,val){
            if(val instanceof AudioBuffer){labels.set(val,key);puffer.add(key)}
            return store.call(this,key,val)
          }
          window.starts=[];window.fields=[]
          AudioBufferSourceNode.prototype.start=function(t,...args){
            const v={when:t,now:this.context.currentTime,src:this,low:18000,pan:0,gains:[],offset:args[0],length:args[1]}
            v.name=labels.get(this.buffer)
            for(let n=next.get(this);n;n=next.get(n)){
              if(n instanceof BiquadFilterNode&&n.type==='lowpass'&&!v.filter&&n.frequency.value<20000){v.low=n.frequency.value;v.filter=n}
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
            if(this instanceof ConvolverNode){
              const measure=this.context.createAnalyser()
              // Die gesamte 210-ms-Probe inklusive frühem Impuls erfassen,
              // auch wenn ein Timer im mobilen Profil verspätet ankommt.
              measure.fftSize=16384
              nativeConnect.call(this,measure)
              fields.push({node:this,measure})
            }
            if(dst instanceof AudioDestinationNode){
              const meter=window.meter=this.context.createAnalyser()
              meter.fftSize=4096
              meter.channelCount=checkMono?1:2
              meter.channelCountMode='explicit'
              nativeConnect.call(this,meter);nativeConnect.call(meter,dst)
              const split=this.context.createChannelSplitter(meter.channelCount)
              nativeConnect.call(meter,split)
              window.channels=Array.from({length:meter.channelCount},(_,i)=>{
                const node=this.context.createAnalyser()
                node.fftSize=4096
                nativeConnect.call(split,node,i,0)
                return node
              })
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
        metrics=page.evaluate("""async nurMunition=>{
          const wait=t=>new Promise(resolve=>setTimeout(resolve,t)),d=new Float32Array(4096)
          const ok=(v,n)=>{if(!v)throw Error(n)}
          function ladungsprobe(){
            const loads=[]
            for(const load of ['normal','hard','soft']){
              a.reset();starts.length=0
              ok(a.shot('carbine',load==='soft',null,6,'',false,null,load),'Ladung '+load)
              const [dry,wet]=starts
              if(load!=='normal')ok(starts.some(v=>v.name===load+'Load'),'kein Ladesignal '+load)
              loads.push([dry.gain,wet.gain,dry.low])
            }
            ok(loads[2][0]<loads[0][0]*.7&&loads[2][1]<loads[0][1]*.28&&loads[2][2]<5100,'Betäubung '+loads)
            return loads
          }
          if(nurMunition)return {mono:checkMono,loads:ladungsprobe()}
          const pause=async value=>{
            a.pause(value)
            const goal=value?'suspended':'running'
            for(let i=0;i<120&&a.stats().state!==goal;i++)await wait(20)
            ok(a.stats().state===goal,'AudioContext '+a.stats().state+' statt '+goal)
          }
          const audioWait=async ms=>{
            const target=meter.context.currentTime+ms/1000
            await wait(ms)
            for(let i=0;i<120&&meter.context.currentTime<target;i++)await wait(10)
            ok(meter.context.currentTime>=target,'Audiouhr blockiert')
          }
          const meterPeak=()=>{meter.getFloatTimeDomainData(d);return Math.max(...d.map(Math.abs))}
          const mono=checkMono
          ok(meter.channelCount===(mono?1:2),'falsche Kanalzahl')
          a.set({master:mono?.09:.83,effects:1,dialog:.95,music:.48})
          const s={p:{x:15,y:0,z:74,yaw:0},flags:{},t:0,vanAt:1e6,printAt:1e6,stage:1,mode:'play',damage:{}}
          const keys=window.gunKeys
          const additions=['quad','gatling','rotation','eagle','sechser','mp5','uzi','sg550','akm','m82','gl','rocket','taser','fern','flamer']
          ok(additions.every(id=>keys.includes(id))&&keys.length===143&&keys.includes('dual'),'Waffenliste')
          a.reset();starts.length=0
          ok(a.mechanic({id:'sechser',action:'index'})&&starts.some(v=>v.name==='drumIndex'),'Trommel rastet nicht ein')
          for(const role of ['Lara','Ted','Diana']){
            a.reset();starts.length=0;a.motif(role)
            ok(starts.length>=4&&starts.at(-1).when>starts[0].when+.19,'Musikmotiv '+role)
          }
          a.reset();a.update(s,.016);starts.length=0
          a.play('explode',[15,1.6,72]);ok(starts.some(v=>v.name==='afterShock'),'Ohrensausen fehlt')
          a.reset();a.update(s,.016);starts.length=0
          a.play('explode',[15,1.6,51]);ok(!starts.some(v=>v.name==='afterShock'),'Ohrensausen in der Ferne')
          a.play('step',s.p,{own:true,sprint:true,surface:'tile'})
          ok(starts.some(v=>v.name?.startsWith('gear')),'Gürtelschnalle fehlt')
          const peaks=[]
          for(let spin=0;meter.context.currentTime<.36&&spin<120;spin++)await wait(25)
          ok(meter.context.currentTime>=.36,'Audiouhr startet nicht')
          // Den gleichzeitigen Abzug vor der langen Messreihe prüfen.
          // 572 Schüsse würden sonst mitsamt ihren Audioknoten bis hier
          // im Protokoll liegen und die Echtzeitprobe verzögern.
          a.reset()
          const near=(a,b)=>Math.abs(a-b)<.002
          // Ein gleichzeitiger zweiter Schütze darf den Rhythmus des MG nicht ändern.
          const squad=[]
          for(const [id,actor,t] of [['lmg',4,10],['lmg',4,10.082],['compact',5,10.082],['lmg',4,10.164]]){
            const first=starts.length
            ok(a.shot(id,false,[17,1,40],t,'',false,actor),'Dienstwaffe '+id)
            squad.push(starts[first])
          }
          ok(near(squad[1].when-squad[0].when,.082)&&squad[2].when<=squad[2].now+.002,'Schussuhren kreuzen sich '+squad.map(v=>v.when))
          const paired=[]
          for(const pos of [null,[23,1.3,30]]){
            a.reset();starts.length=0
            // Der erste Knoten ist der Schuss, danach kommen je nach
            // Ort und Distanz unterschiedlich viele Reflexionen.
            for(const t of [12.41,12.482,12.554]){
              const first=starts.length
              ok(a.shot('mp',false,pos,t),'MP-Einsatz')
              paired.push(starts[first].when)
            }
            ok(starts[0].when<=starts[0].now+.002,'verzögerter Abzug')
            ok(near(paired.at(-1)-paired.at(-2),.072)&&near(paired.at(-2)-paired.at(-3),.072),'Nachholschritte '+paired)
          }
          for(const id of keys){
            a.reset();starts.length=fields.length=0
            for(let i=0;i<4;i++){
              ok(a.shot(id),id);await audioWait(54)
              peaks.push(meterPeak())
              if(i===0)window.names=[]
              names.push(a.stats().lastShot.name)
            }
            ok(new Set(names).size===4&&names.every(n=>n.startsWith(id)),id+' Varianten')
            ok(peaks.slice(-4).some(v=>v>.001),id+' stumm')
          }
          ok(peaks.filter(x=>x>.001).length>=keys.length*4-3,'Stumm '+JSON.stringify([peaks,a.stats(),meter.context.currentTime]))
          ok(Math.max(...peaks)<1,'Clipping')
          await pause(true);await pause(false)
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
          s.t=8;await audioWait(110);a.update(s,.016)
          ok(starts.filter(v=>!v.src.loop&&v.src.buffer===purr).length===1,'Rückmeldung vom Steg')
          a.reset();s.p.yaw=0;s.flags={};s.t=5
          starts.length=0;Object.assign(s.p,{x:71,y:0,z:54});a.update(s,.016)
          const belt=starts.find(v=>v.src.loop&&v.src.buffer.length===96000&&v.low>9000&&v.pan===0)
          ok(belt?.filter,'Bandfilter')
          const high=belt.filter.frequency.value
          Object.assign(s.p,{x:61,z:46});a.update(s,.016);await audioWait(390)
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
          const nearHit=checkSound('tile',[63,1.55,54.5])
          // Die Laufzeit beginnt mit dem Kontakt. Beim Verbinden der
          // Audioknoten kann der Mixer schon weitere Blöcke abspielen.
          const kontakt=meter.context.currentTime,farHit=checkSound('tile',[86,1.55,54.5])
          const laufzeit=farHit.when-kontakt
          ok(farHit.gain<nearHit.gain*.4&&farHit.length<nearHit.length&&laufzeit>.056,
            'Distanz des Einschlags '+[nearHit.gain,farHit.gain,nearHit.length,farHit.length,laufzeit])
          const downstairs=checkSound('step',[62,0,55.8],'metal')
          const overhead=checkSound('step',[62,5,53.2],'grate')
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
          await audioWait(185)
          const lampGain=lamp.gains[0].value
          s.damage.satz={level:1,at:s.t};a.update(s,.016);await audioWait(360)
          ok(lamp.gains[0].value<lampGain*.3,'zerstörte Leuchte summt weiter')
          const cue=lines.table[0]
          ok(a.voice(cue[0],null,cue[1])>1,'Dialog beim Leuchttisch')
          const speech=starts.at(-1).src
          let interrupted=false;speech.addEventListener('ended',()=>{interrupted=true})
          // Eigene Fokusregler liegen zwischen Sprachabsenkung und Leseblende.
          const roomFocus=lamp.gains[2],scoreFocus=score.gains[2]
          const gameGate=lamp.gains[3],musicGate=score.gains[3]
          for(const type of ['table','lock','reading']){
            s.mode=type==='lock'?'lock':'table';s.reading=type==='reading'?'nachtrag':null
            const count=starts.length;a.update(s,.016)
            ok(a.stats().reading&&a.stats().state==='running'&&starts.length===count,'Spielklänge während der Lektüre')
            ok(!a.shot('pistol')&&!a.play('gateWarn',[64,2,54.5]),'Welt läuft weiter')
            const ui=checkSound(type==='lock'?'click':'paper')
            ok(!ui.gains.includes(gameGate)&&!ui.gains.includes(musicGate),'Papier/Klick auf stummem Bus')
            if(type==='table'){
              await audioWait(340)
              ok(!interrupted&&meterPeak()>.0001,'Sprache abgebrochen')
              ok(gameGate.value<.005&&musicGate.value<.02,'Leseblende '+[gameGate.value,musicGate.value])
              await pause(true)
              ok(a.stats().state==='suspended'&&a.stats().reading,'Fokusverlust in Lektüre')
              await pause(false);await audioWait(115);a.update(s,.016)
              ok(a.stats().state==='running'&&gameGate.value<.005,'Leseblende nach Rückkehr verloren')
            }
          }
          s.mode='play';s.reading=null;a.update(s,.016);await audioWait(320)
          ok(!a.stats().reading&&gameGate.value>.95&&musicGate.value>.87,'kein Wiederanlauf')
          ok(!interrupted,'Sprache bei Rückkehr neu gestartet')
          a.reset()
          // Die Zusätze bleiben am tatsächlichen Auslöseblock der Waffe.
          for(const [id,variant,label,delay] of [['carbine','sturm','muzzleBrake',.003],['bow','sehne','pulleyPair',.019]]){
            a.reset();starts.length=0
            ok(a.shot(id,id==='bow',null,1.5,variant),'Variante '+id)
            const direct=starts.find(v=>v.name===label),at=starts[0].when+delay
            // Ein fälliges Ereignis wird an der bereits laufenden Audiouhr
            // gestartet. Der erste Kontakt kann im nächsten Block liegen.
            ok(direct&&direct.when>=at-.00001&&direct.when<=Math.max(at,direct.now)+.00001,
               'Sofortiger Zusatz '+label)
            // Den exakten Abstand separat mit 100 ms Vorlauf nachprüfen.
            starts.length=0
            ok(a.shot(id,id==='bow',null,1.6,variant),'Folgeschuss '+id)
            const layer=starts.find(v=>v.name===label)
            ok(layer&&near(layer.when-starts[0].when,delay),'Schusslage '+label)
          }
          for(const empty of [false,true]){
            a.reset();starts.length=0
            ok(a.mechanic({action:'out',empty,hand:empty?'L':'R'}),'Magazin lösen')
            const v=starts.at(-1)
            ok(v.name===(empty?'emptyMag':'magPouch')&&(empty?v.pan<0:v.pan>0),'Magazinseite')
            ok(Math.abs(v.when-v.now-(empty?.38:.046))<.016,'Magazinfall')
            ok(a.mechanic({action:'string',variant:'sehne'})&&starts.at(-1).name==='pulleyPair','Rollenpaar')
          }
          a.reset()
          for(const [id,key] of [['double','both'],['nail','pressure'],['bar','heave'],...['shield','rivet','flare'].map(id=>[id,id+'Alt'])]){
            a.reset();starts.length=0
            ok(a.shot(id,false,null,1,'',true)&&starts[0].name===key+'0',id+' Zweitfunktion')
            await audioWait(68)
            ok(meterPeak()>.001,id+' Zweitfunktion stumm')
          }
          for(const id of keys){
            a.reset();starts.length=0
            for(const [action,prefix] of [['senken','riemen'],['switch','fassen'],['anlegen','anlage']]){
              const erwartet=bank100.includes(id)?'frame_'+id:bank63.includes(id)?
                id+'_'+(id==='fmg9'&&action==='switch'?'fold':'grip'):prefix
              const i=starts.length
              ok(a.mechanic({id,action}),id+' '+action)
              const neu=starts.slice(i)
              ok(neu.length===2&&neu[0].name.startsWith('kontakt_')&&neu[1].name.startsWith(erwartet),
                id+' '+action+' '+neu.map(v=>v.name))
            }
            const i=starts.length
            const ton=bank100.includes(id)||bank63.includes(id)?id+'_insert':'frame_'+id
            ok(a.mechanic({id,action:'insert'})&&starts.slice(i).some(v=>v.name===ton),id+' Gehäuse')
          }
          for(const [action,key] of [['belt','feedBelt'],['valve','valve']]){
            a.reset();starts.length=0
            ok(a.mechanic({action})&&a.mechanic({action,empty:true}),key)
            ok(starts[0].name===key&&starts[1].name===key&&starts[0].length<starts[1].length*.4,key+' Ladeweg')
          }
          for(const action of ['swing','lid','lever','shove'])ok(a.mechanic({action}),action)
          for(const key of ['gunDrop','nailHit','barHit','lootGun','lootAmmo','lootSwap','lootFull',
            'ammoBox','callSwitch','scopeWarn','heavyWarn','enemyReload']){
            a.reset();a.update(s,.016);starts.length=0
            ok(a.play(key,[s.p.x+2,s.p.y+1,s.p.z],'lmg'),key)
            const v=starts[0]
            ok(v.name.startsWith(key)&&v.pan>.2,key+' Ort oder Quelle')
            if(key==='gunDrop')ok(v.when-v.now>.381&&v.when-v.now<.416,'Bodenkontakt')
            if(['lootGun','lootSwap','enemyReload'].includes(key))ok(starts.some(v=>v.name==='frame_lmg'),key+' Mechanik')
          }
          const wallSide=[]
          for(const yaw of [0,Math.PI]){
            const q=session()
            q.p.yaw=yaw
            a.reset();a.update(q,.016);starts.length=0
            ok(a.shot('pistol'),'Kiosk')
            wallSide.push(starts[1].pan)
          }
          ok(wallSide[0]<-.025&&wallSide[1]>.025,'Seitenwand '+wallSide)
          const van=session()
          a.reset();starts.length=0;a.update(van,.016)
          const count=key=>starts.filter(v=>v.name===key).length
          ok(count('newsstand')===1&&count('diesel')===1&&count('reversePulse')===0,'Kiosk oder Leerlauf')
          van.t=van.vanAt=7;van.flags.call=true
          for(let i=0;i<140;i++){
            van.t=7+i/25
            a.update(van,.04)
            if(i%20===0)await audioWait(12)
          }
          const backing=['reverseGear','reversePulse','dockBrake'].map(count)
          ok(String(backing)==='1,6,1','Anfahrt '+backing)
          a.reset();starts.length=0;delete van.armory
          for(let i=0;i<140;i++){van.t=7+i/25;a.update(van,.04)}
          ok(!count('reversePulse')&&!count('dockBrake'),'alter v2-Stand')
          a.reset()
          const reports=[],returns=[]
          for(const [x,z,y,zone] of [[16,74,0,'street'],[10,44,0,'yard'],[35,18,0,'rotary'],
            [80,15,5,'office'],[94,50,4,'stairs'],[82,51,0,'shipping'],[46,54,0,'fold']]){
            a.reset()
            Object.assign(s.p,{x,y,z});s.t+=.18;a.update(s,.18)
            ok(a.stats().room===zone,zone);reports.push(a.stats().room)
            // Nach einem blockierten Audiothread wird eine bereits fällige
            // Reflexion sofort gestartet. Nur vorab geplante Echos messen.
            let delay
            for(let probe=0;probe<3;probe++){
              await audioWait(40)
              const i=starts.length
              ok(a.shot('pistol'),'Testschuss '+zone)
              const dry=starts[i],wet=starts[i+1]
              ok(dry.src.buffer===wet.src.buffer&&wet.gain<dry.gain&&wet.low<dry.low,'Raumantwort '+zone)
              if(wet.when>wet.now){
                delay=Math.round((wet.when-dry.when)*1000)
                break
              }
            }
            ok(Number.isFinite(delay),'Keine geplante Reflexion '+zone)
            returns.push(delay)
          }
          ok(returns.every((t,i)=>Math.abs(t-[96,61,42,16,28,33,45][i])<=2),'Reflexionen '+returns)
          a.reset();a.update(s,.016)
          for(let i=0;i<90;i++)a.play('metal',[43,2,52])
          const before=a.stats()
          // Die Lastprobe belegt wie bisher 32 Stimmen gleichzeitig.
          const salve=['pistol','mp','bow','revolver','rifle','pump','carbine','dual','double','lmg',
            'lever','compact','nail','bar','flare','rivet','shield',...additions]
          ok(salve.length===32&&salve.every(id=>keys.includes(id)),'Lastprobe')
          for(const id of salve)ok(a.shot(id),'verlorener Schuss '+id)
          ok(a.play('windup'),'Warnung')
          const loaded=a.stats()
          ok(loaded.ownShots===salve.length&&loaded.active<=42&&loaded.dropped>0&&loaded.stolen>0,'Priorität')
          await wait(80)
          ok(meterPeak()<=.96,'Überlastung des Ausgangs')
          await pause(true)
          ok(a.stats().state==='suspended'&&!a.shot('pistol'),'Pause')
          await pause(false)
          ok(a.stats().state==='running','Fortsetzen')
          const loops=[]
          for(let n=0;n<3;n++){
            a.reset();ok(a.stats().active===0&&a.stats().loops===0,'Reset')
            s.t=0;a.update(s,.016);loops.push(a.stats().loops)
          }
          ok(new Set(loops).size===1&&loops[0]>0,'Doppelte Loops')
          // Pro Sprechblase auch den tatsächlich gestarteten Puffer prüfen.
          // Derselbe Wortlaut mit anderer Rolle hat eine eigene Aufnahme.
          const checkedLines=new Set()
          for(const [role,text] of words){
            if(!role||role==='Ted')continue
            a.reset();starts.length=0
            const key=role+'/'+text,duration=a.voice(role,null,text)
            const clip=starts.find(v=>v.name===key),n=speechIndex[key]?.[1]
            ok(clip&&a.stats().voiceCount===1,key+' fehlt')
            ok(clip.src.buffer.sampleRate===16000&&clip.src.buffer.length===n,key+' PCM')
            ok(Math.abs(duration-clip.src.buffer.duration-.115)<.0001,key+' Anzeigedauer')
            checkedLines.add(key)
          }
          ok(checkedLines.size===Object.keys(speechIndex).length,'Unbenutzte Sprachaufnahme')
          // Ein Teil der 100er-Bank entsteht erst beim ersten Handgriff.
          // Die festen Banken und vier Einzelaufnahmen je Kennung namentlich prüfen.
          const schuesse=keys.flatMap(id=>[0,1,2,3].map(i=>id+i))
          const pflicht=new Set([...Object.keys(samples),...checkedLines,...Object.keys(archiv42),...schuesse])
          for(const name of pflicht)ok(puffer.has(name),'Fehlender Puffer '+name)
          ok(a.stats().files>=pflicht.size,'Unvollständige Tonbank')
          // Bei einer frühen Auswahl muss die Frage verstummen und die
          // jeweilige Antwort sofort mit der richtigen Stimme einsetzen.
          const replies=[]
          for(const [key,desk] of Object.entries(story.desks))for(const choose of [0,1]){
            a.reset();starts.length=0
            const q=session()
            Object.assign(q,{mode:'table',conversation:key,reply:0,t:6,uiTime:6})
            Object.assign(q.p,{x:desk.pos[0],y:desk.pos[1]-1,z:desk.pos[2]+1})
            a.update(q,0)
            const [speaker,line]=lines[desk.prefix+'Ask'][0]
            ok(a.stats().reading&&a.voice(speaker,null,line)>1,'Frage '+key)
            const first=starts.at(-1)
            let ended=false
            first.src.addEventListener('ended',()=>{ended=true})
            await audioWait(295)
            ok(!ended&&meterPeak()>.0001,'Frage unhörbar '+key)
            story.decide(q,{choose},e=>{
              if(e.type==='sound')ok(a.play(e.name,e.pos),'Wahlgeräusch '+key)
              if(e.type!=='say')return
              ok(e.interrupt&&e.key===desk.prefix+(choose?'No':'Yes'),'Antwort '+key)
              const [role,text]=lines[e.key][0]
              ok(a.voice(role,null,text)>.25&&starts.at(-1).name===role+'/'+text,'Aufnahme '+key)
              replies.push(e.key)
            })
            a.update(q,.016);await audioWait(145)
            ok(ended&&!a.stats().reading&&a.stats().voiceCount===2,'Sprecherwechsel '+key)
          }
          ok(replies.length===6,'Antworten')
          a.reset()
          {
            const q=session(),at=[17,1.18,55],base={zone:'torso',pellets:1,weight:.32,through:1}
            Object.assign(q.p,{x:17,y:0,z:63,yaw:0})
            a.update(q,.016);starts.length=0
            for(const [zone,key] of [['torso','flesh'],['head','headHit'],['shoulder','armHit'],['leg','legHit']]){
              const parts=[]
              for(let i=0;i<4;i++){
                ok(a.play('flesh',at,{...base,zone}),'Körper '+zone)
                parts.push(starts.at(-1).name)
              }
              ok(parts.join()===['0','2','1','3'].map(i=>key+i).join(),'Rotation '+zone)
            }
            const delay=starts[0].when-starts[0].now
            ok(delay>.012&&delay<.025,'Schallweg zum Treffer '+delay)
            a.reset();a.update(q,.016);starts.length=0
            const token={},d={...base,material:'plate',through:.31,token}
            a.play('gearHit',at,d)
            ok(starts.length===2&&starts[0].name==='plateHit0'&&starts[1].name==='flesh0'&&
              Math.abs(starts[1].gain/starts[0].gain-.46*.31)<.001,'Platte mit Restschaden')
            a.play('hitWeight',at,{...d,pellets:3,broken:true})
            a.play('hitWeight',at,{...d,pellets:6})
            ok(starts.length===3&&starts[2].name==='plateCrack0','Fokus-Plattenbruch')
            a.play('gearHit',at,{...base,material:'shield',through:0})
            ok(starts.length===4&&starts.at(-1).name==='shieldHit0','Schild ohne Körper')
            ok(a.play('igniteBody',at)&&starts.at(-1).name==='igniteBody0','Entzündung')
            a.play('shell',q.p,'metal')
            const substrate=starts.at(-2),caseHit=starts.at(-1)
            ok(substrate.name.startsWith('metal')&&substrate.low<=1660&&substrate.length<.08&&
              caseHit.name.startsWith('shell')&&caseHit.low<=3550&&caseHit.length<.3,'Hülse auf Stahl')
            a.reset();a.update(q,.016);starts.length=0
            const [name,text]=lines.tower1[0]
            a.voice(name,null,text)
            for(let i=0;i<8;i++){
              ok(a.shot('mp'),'MP-Salve')
              a.play('flesh',at,base)
              a.play('shell',q.p,{surface:'metal'})
            }
            ok(a.shot('mp',false,at)&&a.play('windup')&&a.play('gateWarn')&&
              a.speaking()&&a.stats().highWater<=42,'Sprache, Warnungen und Gegenfeuer unter Last')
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
          a.reset();starts.length=0
          for(let i=0;i<40;i++)ok(a.shot('mp'),'Schuss unter Volllast '+i)
          ok(a.play('windup')&&a.play('gateWarn')&&a.stats().active===42,'zwei reservierte Warnplätze')
          a.reset()
          for(let i=0;i<40;i++)ok(a.shot('lmg'),'MG bei Volllast')
          ok(a.play('heavyWarn')&&a.play('scopeWarn')&&a.stats().active===42,'Warnungen unter MG-Feuer')
          const assignments=[],returnsExtra=[],finales=[]
          const profiles=[
            ['tower','archive',29,5,21,19],['tower','cabin',29,7,2.5,11],['tower','roof',25,15,24,113],
            ['depot','signal',47,5,39,23],['port','dock',44,0,38,107],['tunnel','tube',67,0,21,81],
            ['vault','safe',44,0,14,32]
          ]
          for(const [op,room,x,y,z,delay] of profiles){
            const q=session(false,op)
            a.reset();Object.assign(q.p,{x,y,z})
            if(room==='cabin')q.transit={kind:'lift',start:0,duration:3.6}
            a.update(q,.016)
            // 100 ms Vorlauf am zweiten Abzug. Ein verzögerter Audioblock
            // beim ersten direkten Schuss würde sonst den Raumtest verfälschen.
            a.shot('pistol',false,null,1)
            const i=starts.length;a.shot('pistol',false,null,1.1)
            const actual=Math.round((starts[i+1].when-starts[i].when)*1000)
            ok(a.stats().room===room&&Math.abs(actual-delay)<2,'Profil '+room+' / '+actual)
            returnsExtra.push([room,actual])
          }
          // Nach dem Testkontakt die Kanäle hinter der Hauptlautstärke messen.
          // So ist auch ein Touchscreen am Desktop kein stiller Mono-Umschalter.
          const source=session(false,'tower')
          a.reset();a.update(source,.016)
          await audioWait(160)
          a.play('gateWarn',[source.p.x+3,1.58,source.p.z])
          await audioWait(78)
          const power=channels.map(ch=>{
            ch.getFloatTimeDomainData(d)
            return Math.sqrt(d.reduce((sum,x)=>sum+x*x,0)/d.length)
          })
          ok(mono?power[0]>.0003:power[1]>power[0]*1.5,'Kanaltrennung '+power)
          const present=name=>starts.some(v=>v.name===name)
          // Benutzte Simulationszeit beim Laden, Lesen und Fortsetzen.
          for(const [op,time,clip] of [['port',5.78,'shipHorn'],['port',3.2,'chainRun'],
              ['tunnel',2.25,'blowdown'],['tunnel',4.95,'sorter'],['vault',4.24,'counter']]){
            const q=session(false,op)
            a.reset();starts.length=0;q.t=time;a.update(q,.016)
            const find=()=>starts.filter(v=>v.name===clip)
            ok(find().length===1&&near(find()[0].offset,.4),'Kontrollpunkt '+clip)
            q.mode='table';a.update(q,.016);await audioWait(125)
            q.mode='play';q.t+=.05;a.update(q,.016)
            ok(find().length===2&&near(find()[1].offset,.45),'Lektüre '+clip)
            await audioWait(104);q.t+=.1;a.update(q,.1)
            ok(find().length===2,'Doppelstart '+clip)
          }
          a.reset();starts.length=0
          const marble=session(false,'vault')
          Object.assign(marble.p,{x:23,y:0,z:72})
          a.update(marble,.016)
          ok(a.play('step',marble.p,{surface:'tile'}),'Marmor')
          const echoes=starts.filter(v=>v.name?.startsWith('marbleStep'))
          ok(echoes.length===3&&near(echoes[1].when-echoes[0].when,.048)&&
            echoes[0].gain>echoes[1].gain&&echoes[1].gain>echoes[2].gain,'Marmorantwort')
          const vapour={...marble.p,steam:true,until:marble.t+6}
          marble.clouds.push(vapour)
          for(const cue of ['breakerOff','breakerOn','cart','steam'])ok(a.play(cue,vapour)&&present(cue),cue)
          marble.t+=.02;a.update(marble,.02)
          ok(starts.filter(v=>v.name==='steam').length===1,'Dampf doppelt')
          const move=async(q,t)=>{
            await audioWait(104)
            q.t=t;a.update(q,.117)
          }
          for(const [op,m] of Object.entries(maps)){
            const q=session(false,op)
            let done=0
            for(const [key] of Object.entries(m.tasks)){
              a.reset()
              const [x,y,z]=m.spots[key]
              Object.assign(q.p,{x,y:y-1.24,z:z+1.7})
              a.update(q,.016)
              ok(a.play('task',m.spots[key],key),'Bedienstelle '+op+' / '+key);done++
            }
            const first=session(false,op)
            a.reset();starts.length=0;a.update(first,.016)
            const name=a.stats().room,mark=starts.length
            a.shot('pistol')
            returnsExtra.push([name,Math.round(1000*(starts[mark+1].when-starts[mark].when))])
            ok(!present('drumA')&&!present('drumB')&&!present('tram'),'falsche Presse im Einsatz')
            const [speaker,text]=lines[op+'1'][0]
            ok(a.voice(speaker,null,text)>1&&present('squelch')&&present(speaker+'/'+text),op+' Funkeinsatz')
            for(let i=0;i<90;i++)a.play('metal',first.p)
            for(const id of salve)ok(a.shot(id),op+' unter Last '+id)
            ok(a.play('windup')&&present('windup')&&a.stats().highWater<=42,'Warnung '+op)
            await wait(78);const peak=meterPeak()
            ok(peak>.0005&&peak<.96,op+' Pegel '+peak)
            assignments.push([op,done,a.stats().ownShots,+peak.toFixed(4)])
            a.reset();starts.length=0
            const end=session(false,op)
            const [x,y,z]=m.spots[m.steps.at(-1).at(-1).at(-1)]
            Object.assign(end.p,{x,y:y-1.24,z:z+1.3})
            Object.assign(end,{finalAt:4,t:4,mode:'finale'})
            a.update(end,.016)
            const [role,line]=lines[op+'Final'][0]
            ok(a.voice(role,null,line)>.6,op+' Schlusswort')
            const voice=starts.at(-1)
            ok(voice.pan===0&&voice.gain>.79,op+' Schluss ausserhalb des Bildes')
            // Zwei kurze Schritte messen die Fahrt bis zum Halt aus der Wagenposition.
            if(op==='depot')await move(end,4.22)
            const start=op==='depot'?4.55:4.38
            for(const t of [start,6.4,6.57,7.4,8.74,9.73,9.88])await move(end,t)
            const tone={tower:'squelch',depot:'coupler',port:'shipHorn',tunnel:'capsuleCatch',vault:'verified'}[op]
            ok(starts.filter(v=>v.name===tone).length===(op==='tower'?2:1),op+' / '+tone+' '+starts.map(v=>v.name))
            if(op==='depot')ok(present('railRun')&&present('railPoints'),'Rangieren')
            if(op==='tunnel')ok(present('inTube'),'Rohrpost')
            const lead={tower:'celesta',depot:'marimba',port:'reed',tunnel:'cello',vault:'piano'}[op]
            ok(present(lead),op+' Schlussmusik '+starts.map(v=>v.name))
            finales.push(tone)
          }
          a.reset();starts.length=0
          const tower=session(false,'tower')
          Object.assign(tower.p,{x:29,y:7.5,z:2.5})
          Object.assign(tower,{t:1.8,transit:{kind:'lift',start:0,duration:3.6}})
          a.update(tower,.016)
          ok(present('liftDrive')&&present('liftCable')&&a.stats().room==='cabin','Liftfahrt')
          tower.transit=null;tower.flags.lift=true;tower.p.y=15
          await move(tower,4)
          ok(present('roofWind')&&a.stats().room==='roof','Dach')
          {
            a.reset();starts.length=0
            const q=session(false,'port')
            Object.assign(q,{mode:'crane',stage:3,kranZeit:0,hoist:0,t:8})
            const events=[]
            a.update(q,0)
            for(let i=1;i<=228;i++){
              stepTest(q,{},1/120,e=>{
                if(e.type==='sound'&&e.name.startsWith('kran')){
                  events.push([e.name,q.t-8]);a.play(e.name,e.pos)
                }
              })
              if(i%4===0)a.update(q,1/30)
            }
            ok(!a.stats().reading&&events.length===2,'Hafen / Schnitt')
            ok(events[0][0]==='kranKlinke'&&Math.abs(events[0][1]-.22)<.009&&present('chainLoad')&&present('coupler'),'Sicherung')
            ok(events[1][0]==='kranSchlag'&&Math.abs(events[1][1]-.22-Math.sqrt(18/9.81))<.009,'Bodenkontakt')
            ok(present('stamp')&&present('crash')&&present('metal0')&&present('wood1')&&!present('winchWheel'),'Stahl und Holz')
          }
          {
            a.reset();starts.length=0
            const q=session(false,'tower')
            a.update(q,.016)
            const [name,text]=lines.tower1[0]
            a.voice(name,null,text)
            const speech=starts.at(-1)
            stepTest(q,{slowPress:true},1/120,e=>{if(e.type==='focusStart')a.play(e.type)})
            a.update(q,.016)
            ok(present('latch')&&present('lock')&&a.speaking(),'Mechanik und Stimme bei Eintritt')
            await audioWait(180)
            const path=src=>{const chain=[];for(let n=src;n;n=connectedTo(n))chain.push(n);return chain}
            const damped=starts.flatMap(v=>path(v.src)).find(n=>n instanceof BiquadFilterNode&&
              n.type==='lowpass'&&n.frequency.value>=1100&&n.frequency.value<1550)
            ok(damped&&!path(speech.src).includes(damped),'Umgebung und Sprache im Fokus')
            ok(roomFocus.value<.82&&scoreFocus.value<.78,'Raum und Musik im Fokus')
            stepTest(q,{slowPress:true},1/120)
            a.update(q,.016);await audioWait(280)
            ok(damped.frequency.value>19000,'Dämpfung nach Abbruch')
            ok(roomFocus.value>.93&&scoreFocus.value>.91,'Raum und Musik nach Abbruch')
          }
          // Der Zusatzweg wird im Test direkt hinter beiden Faltungen
          // abgegriffen. Das Messsignal gelangt nicht zurück zum Ausgang.
          const spaces=[]
          for(const [x,z,area] of [[77,15,'office'],[30,21,'rotary']]){
            a.reset();starts.length=fields.length=0
            const q=session();Object.assign(q.p,{x,z,y:area==='office'?5:0})
            q.t=4
            a.update(q,.04)
            ok(a.shot('pistol')&&fields.length===2,'Faltungsfelder '+area)
            ok(a.stats().room===area&&a.stats().hall.fields===2,'Raumzuordnung '+area)
            ok(fields.every(v=>v.node.buffer.numberOfChannels===2&&v.node.buffer.sampleRate===meter.context.sampleRate),'Stereofeld '+area)
            const [early,late]=fields
            ok(early.node.buffer.duration<.24&&late.node.buffer.duration>.8,'Raumgrössen')
            const peak=[0,0],hallprobe=new Float32Array(fields[0].measure.fftSize)
            for(let i=0;i<7;i++){
              await audioWait(30)
              for(let j=0;j<2;j++){
                fields[j].measure.getFloatTimeDomainData(hallprobe)
                for(const wert of hallprobe)peak[j]=Math.max(peak[j],Math.abs(wert))
              }
            }
            ok(peak.every(v=>v>.00001),'kein Hall '+area+' '+peak)
            spaces.push(peak)
            ok(a.shot('mp')&&a.stats().hall.fields===2&&fields.length===2,'Faltung pro Einzelschuss')
            q.mode='table';a.update(q,.01)
            ok(!a.stats().hall.fields,'Hall in der Lektüre')
          }
          ok(spaces[1][1]>spaces[0][1]*3&&spaces[0][0]>spaces[1][0]*1.15,'Halle und Büro '+spaces)
          a.reset();const moving=session();moving.t=10
          a.update(moving,.016);starts.length=0
          for(const side of [-1,1]){
            moving.t+=.15
            ok(a.play('whiz',null,{id:'rifle',side,miss:.31}),'Vorbeiflug fehlt')
            const src=starts.at(-1)
            ok(src.name.startsWith('whiz')&&Math.sign(src.pan)===side,'Vorbeiflug im falschen Ohr')
            ok(!a.play('whiz',null,{id:'rifle',side,miss:.77}),'Doppelte Fahne')
            ok(!a.play('whiz',null,{id:'rifle',side,miss:2.3}),'Entfernungsgrenze')
          }
          ok(a.stats().passes===2,'Vorbeiflugzähler')
          a.reset();moving.p.speed=5.8
          for(let j=0;j<31;j++){moving.t+=.2;a.update(moving,.2)}
          const stress=a.stats().stress
          ok(a.stats().fatigue>.96&&stress>.49,'Belastung steigt nicht '+stress)
          for(const key of ['heartbeat','inhale','exhale'])ok(starts.some(v=>v.name.startsWith(key)),key+' fehlt')
          moving.p.speed=0;moving.p.crouch=true
          for(let j=0;j<58;j++){moving.t+=.2;a.update(moving,.2)}
          ok(a.stats().fatigue===0&&a.stats().stress<.01,'Erholung')
          const scoreLayers=[]
          for(const [stage,beat,pattern] of [[0,0,'bass'],[1,13,'countWheel'],[2,0,'wireBass'],
              [3,1,'brakeBow'],[3,2,'railDrum']]){
            a.reset();starts.length=0
            const s=session();s.alert=Math.min(stage,2);s.p.hp=stage===3?30:100
            s.t=beat?(.15625*(beat-.1)):0
            a.update(s,.016)
            ok(a.stats().pressure===stage&&present(pattern),'Eskalation '+stage+' '+pattern+' '+starts.map(v=>v.name))
            scoreLayers.push(pattern)
          }
          const loads=ladungsprobe()
          for(const [op,x,y,z] of [[null,72,5,21],['tunnel',44,0,61],['port',52,0,71]]){
            const state=session(false,op)
            Object.assign(state.p,{x,y,z})
            for(const id of ['mp5','uzi','compact','mp','carbine','akm','sg550','pistol']){
              const results=[]
              for(const [damped,load] of [[false,'normal'],[true,'normal'],[true,'soft']]){
                a.reset();a.update(state,.04);starts.length=0
                ok(a.shot(id,damped,null,6,'',false,null,load,damped?'L':'R',damped),id+' Schalldämpfer')
                const [dry,wet]=starts
                ok(!!wet&&dry.name===(damped?(id==='pistol'?'quiet':id+'Quiet'):id)+'0',id+' Impuls')
                ok(damped?dry.pan<0:dry.pan>0,id+' Händigkeit')
                results.push([dry.gain,wet.gain,dry.low])
              }
              const [normal,quiet,soft]=results
              ok(quiet[0]<.7*normal[0]&&quiet[1]<.24*normal[1]&&quiet[2]<4200,'Dämpfung '+op+' '+id+' '+results)
              ok(JSON.stringify(quiet)===JSON.stringify(soft),'Zweifache Dämpfung '+id)
            }
          }
          a.reset();starts.length=0
          for(const [id,variant] of [['pump',''],['rotation',''],['fern',''],['m82',''],['revolver',''],['rifle',''],['rifle','prisma'],['mp5','']]){
            const rates=[]
            for(const damped of [false,true]){
              a.reset();starts.length=0
              ok(a.shot(id,damped,null,5,variant,false,null,variant?'hard':'normal','R',damped),id+' Mündung')
              const [dry,wet]=starts
              ok(dry.name===(damped?id+'Quiet':variant||id)+'0',id+' falsche Tonquelle')
              if(damped&&id==='revolver')ok(present('frame_revolver'),'Kein Trommelgeräusch')
              rates.push([dry.gain,wet.gain,dry.low])
            }
            const [loud,quiet]=rates
            ok(quiet[0]<loud[0]&&quiet[1]<loud[1]*.4&&quiet[2]<4200,id+' fehlende Dämpfung')
            if(['rotation','m82'].includes(id))ok(quiet[0]>.67,id+' klingt wie eine MP5')
          }
          for(const stop of ['release','menu','empty','switch','pause','reset']){
            a.reset();starts.length=0
            const test=session(true)
            test.mode='play'
            const g=test.w.slots[test.w.slot]
            g.id='flamer';g.mag=38;test.w.ignite=test.t
            a.update(test,.016)
            ok(a.stats().flame&&present('furnace')&&present('flamer0'),'Zündton und Strahl · '+stop+' · '+a.stats().state+' · '+starts.map(q=>q.name).join(','))
            for(let i=0;i<30;i++){a.shot('flamer');test.t+=.1;a.update(test,.1)}
            ok(starts.filter(v=>v.name==='furnace').length===1&&a.stats().ownShots===1,'Zündung pro Tick')
            switch(stop){
              case 'release':delete test.w.ignite;break
              case 'menu':test.montage={};break
              case 'empty':g.mag=0;break
              case 'switch':g.id='pistol';break
              case 'pause':await pause(true);break
              case 'reset':a.reset();break
            }
            if(stop!=='reset')a.update(test,.016)
            ok(!a.stats().flame,'Hängender Flammenklang '+stop)
            if(stop==='release')ok(present('burnOff'),'Ausklang fehlt')
            if(stop==='pause'){await pause(false);await audioWait(40)}
          }
          a.reset();starts.length=0
          ok(a.shot('m82')&&starts.some(q=>q.name==='m820'&&q.when-starts[0].when>.173),'Später M82-Hall')
          const menu=[]
          for(const [id,variant,load] of [['rifle','prisma','hard'],['mp','kurier','soft']]){
            a.reset();starts.length=0
            ok(a.shot(id,false,null,5,variant,false,null,load)&&present(variant+'0')&&present(load+'Load'),variant)
            menu.push(starts[0].name)
          }
          for(const key of ['doorKick','furnitureBreak','pipeBurst','shortCircuit','secretOpen','tedCall','rearmGun','throughWood','throughPaper']){
            a.reset();starts.length=0;a.update(moving,.04)
            ok(a.play(key,[moving.p.x+1.7,moving.p.y+1.6,moving.p.z],'water'),key+' Kontakt')
            const contact=starts.at(-1)
            ok(contact.pan>.17&&contact.name===(key==='pipeBurst'?'waterBurst':key==='tedCall'?'mew':key),key+' Ort')
          }
          a.reset();starts.length=0
          const plant=session()
          plant.p.z=33;plant.p.x=55;plant.t=6
          plant.damage.wasserFalz={at:3,level:1};plant.damage.dampfSued={at:3,level:1}
          a.update(plant,.016)
          ok(present('waterJet')&&present('steamJet')&&a.play('pipeBurst',[55,1,33],'steam')&&present('steamBurst'),'Rohrbruch')
          await audioWait(130)
          const water=starts.find(v=>v.name==='waterJet'),steam=starts.find(v=>v.name==='steamJet')
          const oldWater=water.gains[0].value,oldSteam=steam.gains[0].value
          plant.t=11;a.update(plant,.1);await audioWait(365)
          ok(steam.gains[0].value<oldSteam*.09&&water.gains[0].value>oldWater,'Dampf nicht abgeklungen')
          plant.t=15.5;a.update(plant,.1);await audioWait(420)
          ok(water.gains[0].value<oldWater*.09,'Wasser nicht abgeklungen')
          a.reset();a.set({phoneMix:true});await audioWait(250)
          const eq=a.stats().eq
          ok(a.stats().phoneMix&&eq[0]<-7&&eq[1]>2.5&&eq[2]<-2.6,'Lautsprecher-EQ '+eq)
          ok(a.shot('rifle',false,null,4,'prisma'),'Telefon')
          await audioWait(80)
          ok(meterPeak()>.002&&meterPeak()<1,'Telefonpegel')
          a.set({phoneMix:false});await audioWait(250)
          ok(a.stats().eq.every(value=>Math.abs(value)<.04),'Kopfhörer-EQ')
          const overtime={spaces,stress,eq,menu,loads,scoreLayers}
          a.reset();a.pause()
          return {mono,overtime,power,backing,wallSide,files:a.stats().files,voices:checkedLines.size,replies,reports,returns,assignments,returnsExtra,finales,peaks:[Math.min(...peaks),Math.max(...peaks)],
            cadence:paired.at(-1)-paired.at(-2),collar,gate:[shut.low,open.low],belt:[high,beltLow],
            pane:[windowClosed.low,windowOpen.low],dispatch:[gateDown.low,gateUp.low],cues:cues.length,
            hitDelayMs:Math.round(1000*laufzeit),reading:true,
            ownShots:loaded.ownShots,active:loaded.active,stolen:loaded.stolen,loops}
        }""",args.munition)
        print(metrics)
        if not args.munition: print('Zusatzprüfung',metrics['mono'],metrics['files'],metrics['voices'],metrics['overtime'],flush=True)
        assert metrics['mono'] is mono,metrics
        assert not errors,errors
        page.close()
    print(browser.version)
    browser.close()
