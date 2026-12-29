"""Web-Audio-Probe für die zusätzlichen Grundmodelle. Nur lokaler HTTP-Zugriff."""
import http.server
import shutil
from functools import partial
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[1]
http.server.ThreadingHTTPServer.request_queue_size = 128

class Probe(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
    def do_GET(self):
        if self.path != '/':
            return super().do_GET()
        self.send_response(200)
        self.send_header('Content-Type','text/html')
        self.end_headers()
        self.wfile.write(b'<link rel="icon" href="data:,"><button>Ton</button>')

with http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(Probe, directory=GAME)) as host, sync_playwright() as pw:
    Thread(target=host.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(headless=True, executable_path=shutil.which('chromium') or shutil.which('google-chrome'))
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.goto(f'http://127.0.0.1:{host.server_port}/')
    page.evaluate("""async () => {
      const labels=new WeakMap(),next=new WeakMap()
      const setzen=Map.prototype.set,start=AudioBufferSourceNode.prototype.start,verbinde=AudioNode.prototype.connect
      Map.prototype.set=function(key,b){
        if(b instanceof AudioBuffer)labels.set(b,key)
        return setzen.call(this,key,b)
      }
      AudioNode.prototype.connect=function(ziel,...args){
        next.set(this,ziel)
        return verbinde.call(this,ziel,...args)
      }
      window.liste=[]
      AudioBufferSourceNode.prototype.start=function(zeit,...args){
        let pan=0
        for(let n=next.get(this);n;n=next.get(n))if(n.pan)pan=n.pan.value
        liste.push({name:labels.get(this.buffer),zeit,pan,tempo:this.playbackRate.value})
        return start.call(this,zeit,...args)
      }
      const {createAudio}=await import('/audio.js')
      window.a=createAudio()
      document.querySelector('button').onclick=async()=>window.bereit=await a.unlock()
    }""")
    page.locator('button').click()
    page.wait_for_function('window.bereit!==undefined')
    assert page.evaluate('bereit'),page.evaluate('a.stats()')
    result = page.evaluate("""async ()=>{
      const {neu100,arsenal100}=await import('/arsenal100-profile.js')
      const {belagArt}=await import('/werkstatt-belag.js')
      const {GUNS,makeGun,updateWeapons,commitConfig}=await import('/weapons.js')
      const {config}=await import('/ausruestung.js')
      const {newGame}=await import('/mission.js')
      const ok=(wert,ort)=>{if(!wert)throw Error(ort)}
      let aufnahmen=0
      for(const id of neu100){
        for(const leise of arsenal100[id].mund.includes('suppressor')?[false,true]:[false]){
          a.reset();liste.length=0
          const name=id+(leise||id==='vp9'?'Quiet':'')
          for(let k=0;k<4;k++){
            a.waffenton({type:'shot',id,time:1+.04*k,silencer:leise,hand:k%2?'L':'R'})
            ok(a.stats().lastShot?.name===name+[0,2,1,3][k],id+' Variante '+k)
            aufnahmen++
          }
          ok(a.stats().ownShots===4,id+' Stimmen')
        }
      }
      for(const [id,load,faktor] of [['benelli','bird',1.07],['m92','subsonic',.93],['vp9','subsonic',.93]]){
        const tempo=sorte=>{
          a.reset();liste.length=0
          a.waffenton({type:'shot',id,time:1,load:sorte,hand:'R'})
          aufnahmen++
          return liste.find(q=>q.name===a.stats().lastShot.name).tempo
        }
        ok(Math.abs(tempo(load)/tempo('normal')-faktor)<.001,id+' '+load)
      }
      function probe(id,paar){
        const s=newGame(false,'tower'),w=s.w,g=makeGun(id)
        w.slot=1;w.slots[w.slot]=g;s.t=5
        const tick=(i={},dauer=1/120)=>{
          for(let j=0;j<Math.round(dauer*120);j++){
            s.t+=1/120
            updateWeapons(s,j?{}:i,1/120,e=>a.waffenton(e))
          }
        }
        if(paar){
          ok(commitConfig(w,{...config(g),akimbo:true},s.t),id+' Akimbo')
          tick({},2);tick({alt:true});tick({},.25)
        }
        a.reset();liste.length=0
        return {tick,g}
      }
      {
        const {tick,g}=probe('garand')
        g.mag=2;tick({pressed:true});tick({},.5)
        ok(!liste.some(e=>e.name==='garand_ping'),'vorzeitiger Ping')
        tick({pressed:true});tick({},.1)
        const ping=liste.filter(e=>e.name==='garand_ping')
        ok(ping.length===1&&!liste.some(e=>e.name==='last'),'letzter Schuss')
        ok(Math.abs(ping[0].zeit-a.stats().lastShot.at-.062)<.008,'Clip-Abstand')
      }
      for(const id of ['w1887','hs10']){
        const {tick,g}=probe(id,true)
        tick({pressed:true,linksDruck:true,rechtsDruck:true});tick({},1.3)
        const links=liste.find(e=>e.name===id+'0'),rechts=liste.find(e=>e.name===id+'2')
        ok(links?.pan<0&&rechts?.pan>0,id+' Richtung')
        if(id==='w1887')ok(liste.filter(e=>e.name==='w1887_lever').length===2,'Unterhebel')
        g.left=0;tick({pressed:true,linksDruck:true})
        ok(liste.some(e=>e.name===id+'_dry'&&e.pan<0),id+' leer links')
      }
      const modelle=Object.keys(GUNS).filter(id=>id!=='dual')
      const {alle142}=await import('/tests/arsenal142-liste.mjs')
      ok(modelle.slice().sort().join()===alle142.slice().sort().join(),'Waffenschrank')
      a.set({phoneMix:true})
      for(const id of modelle){
        const g=makeGun(id)
        g.grip='struktur'
        a.reset();liste.length=0
        a.waffenton({id,type:'mechanic',action:'grip',time:1,hand:'L',inspection:true},undefined,g)
        const kontakt=liste.find(e=>e.name==='kontakt_'+belagArt(id)+'0')
        ok(kontakt?.pan<0,id+' Griffbelag der linken Hand')
        a.waffenton({...g,type:'shot',time:1.6,hand:'R'},undefined,g)
        ok(a.stats().ownShots===1&&a.stats().room==='werkstatt',id+' Werkstattschuss')
        ok(a.stats().hall.fields===2&&a.stats().phoneMix,id+' Lautsprecher')
      }
      a.reset()
      for(let k=0;k<60;k++){
        a.waffenton({id:'mg34',type:'shot',time:2+k*.06})
        a.waffenton({id:'mg34',type:'mechanic',action:'belt',time:2.04+k*.06})
      }
      ok(a.stats().highWater<=40&&a.play('windup'),'Klangbudget')
      return {aufnahmen,modelle:modelle.length,fehler:a.stats().failed}
    }""")
    assert not errors and not result['fehler'], (errors,result)
    print(result['aufnahmen'],'Schussaufrufe, Garand-Ping, Akimbo,',result['modelle'],'Werkstattprofile und Stimmenlimit bestanden.')
    browser.close()
    host.shutdown()
