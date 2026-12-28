"""Stereo-Probe mit dem Spielmischer, optional mit WAV-Ausgabe als erstem Argument."""
import base64
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
import sys
from threading import Thread
import wave

from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def probe(page, ausgabe):
    return page.evaluate("""async (ausgabe)=>{
      const {createAudio}=await import('./audio.js')
      const {current,updateWeapons}=await import('./weapons.js')
      const {vorfuehrung}=await import('./werkstatt-probe.js')
      const {schiessstand}=await import('./progress.js')
      const {entwurf}=await import('./werkstatt-vorschlag.js')
      const {auswahl29a}=await import('./werkstatt-29a.js')
      const {setRounds}=await import('./munition.js')
      const ok=(test,grund)=>{if(!test)throw Error(grund)}
      const hz=32000,ereignisse=[],probezeiten=[],start=new WeakMap(),aufnahmen=[]
      let ctx
      // Die Projektnamen an den tatsächlich gestarteten Quellen nachsehen.
      const set=Map.prototype.set,play=AudioBufferSourceNode.prototype.start
      Map.prototype.set=function(k,b){
        if(b instanceof AudioBuffer)start.set(b,k)
        return set.call(this,k,b)
      }
      AudioBufferSourceNode.prototype.start=function(t,...rest){
        aufnahmen.push({key:start.get(this.buffer),t})
        return play.call(this,t,...rest)
      }
      function film(id,ab,art='shot',stil='frei',seite='R',letzte=false){
        const p=entwurf(id,null,stil),g=current(schiessstand(id,{[id]:p}).w)
        if(letzte)setRounds(g,[g.selected||'normal'])
        g.turn=seite
        const f=vorfuehrung(g,p,art)
        const add=e=>{
          if(e.type==='shot'||e.type==='mechanic')ereignisse.push([ab+e.time-4,e,g])
        }
        if(art==='paar'){
          const s=f.zeige(0)
          current(s.w).handwahl=true
          s.t+=.01
          updateWeapons(s,{pressed:true,linksDruck:true,rechtsDruck:true},.01,add)
        }else f.zeige(f.dauer,add)
      }
      // Gesten in Echtzeit. Die letzte P226-Patrone hält den Schlitten offen.
      film('pistol',.06,'shot',true,'R',true)
      film('p08',.94)
      film('c96',1.7)
      film('c96',2.17,'reload')
      film('saa',4.71,'shot','frei','L')
      film('saa',5.35)
      film('rhino',6.02,'reload')
      film('mp5',8.02)
      film('mp5',8.64,'reload')
      film('fmg9',10.47,'inspect')
      film('thompson',12.49,'inspect')
      film('mp7',14.69,'inspect',true)
      film('vector',16.8)
      film('mac10',17.94,'paar')
      // Danach die übrigen Modelle mit ihren jeweiligen Einzelgeräuschen.
      const erste=new Set(ereignisse.filter(([,e])=>e.type==='shot').map(([,e])=>e.id))
      let t=18.7
      for(const id of Object.keys(auswahl29a))if(!erste.has(id)){
        probezeiten.push(t)
        film(id,t,'shot',true)
        t+=id==='vp9'?.99:.72
      }
      window.AudioContext=class extends OfflineAudioContext{
        constructor(){super(2,Math.ceil(hz*(t+.38)),hz);ctx=this}
        resume(){return Promise.resolve()}
      }
      const audio=createAudio()
      audio.set({music:0,dialog:0})
      await audio.unlock()
      ok(audio.stats().ready&&!audio.stats().failed&&!audio.stats().ersatz,'Tonbank')
      const block=new Map()
      for(const [zeit,e,g] of ereignisse){
        const n=Math.floor(zeit*hz/128)
        if(!block.has(n))block.set(n,[])
        block.get(n).push([e,g])
      }
      const stopps=[...block].sort(([a],[b])=>a-b).map(([n,l])=>[ctx.suspend(n*128/hz),l])
      const fertig=ctx.startRendering()
      for(const [halt,l] of stopps){
        await halt
        for(const [e,g] of l){
          audio.waffenton(e,undefined,g)
          if(e.type==='shot'){
            const name=audio.stats().lastShot.name
            ok(name.startsWith('29a_'+e.id+'_'),e.id+' Serienklang')
            if(e.silencer)ok(name.includes('Quiet')||name.includes('quiet'),e.id+' laut')
          }
        }
        await OfflineAudioContext.prototype.resume.call(ctx)
      }
      const b=await fertig,stats=audio.stats()
      ok(stats.room==='werkstatt'&&!stats.dropped,'Raum und Stimmen')
      ok(stats.ownShots===ereignisse.filter(([,e])=>e.type==='shot').length,'Schusszahl')
      const einmal=key=>{
        const treffer=aufnahmen.filter(a=>a.key===key)
        ok(treffer.length===1,key+' × '+treffer.length)
        return treffer[0].t
      }
      const knie=einmal('29a_p08_knieZu_frei')-einmal('29a_p08_knieAuf_frei')
      ok(Math.abs(knie-.07)<.005,'Abstand am Gelenk')
      ok(einmal('29a_fmg9_falten_frei')<einmal('29a_fmg9_entfalten_frei'),'Kofferform')
      ok(einmal('29a_mp7_klappgriff')<einmal('29a_mp7_stuetze'),'Klappgriff')
      einmal('29a_pistol_fang')
      einmal('29a_rhino_lader_frei')
      einmal('29a_mp5_schlag_frei')
      const links=b.getChannelData(0),rechts=b.getChannelData(1)
      const energie=(a,b)=>[links,rechts].map(x=>x.subarray(a*hz,b*hz).reduce((s,v)=>s+v*v,0))
      const l=energie(4.86,5.26),r=energie(5.5,5.92)
      ok(l[0]>l[1]&&r[0]<r[1],'Akimbo-Seiten')
      for(const t of probezeiten)ok(energie(t+.15,t+.38).every(x=>x>.04),'Stummer Schuss bei '+t)
      const pcm=new Int16Array(2*b.length)
      let peak=0
      for(let i=0;i<b.length;i++){
        peak=Math.max(peak,Math.abs(links[i]),Math.abs(rechts[i]))
        pcm[i*2]=Math.round(32767*links[i])
        pcm[i*2+1]=Math.round(32767*rechts[i])
      }
      ok(peak>.05&&peak<.98,'Spitze '+peak)
      let bytes=''
      if(ausgabe){
        const raw=new Uint8Array(pcm.buffer)
        for(let i=0;i<raw.length;i+=16384)bytes+=String.fromCharCode(...raw.subarray(i,i+16384))
      }
      return {hz,peak,sek:b.duration,schuesse:stats.ownShots,pcm:btoa(bytes)}
    }""", bool(ausgabe))


if __name__ == '__main__':
    ausgabe = sys.argv[1] if len(sys.argv) > 1 else None
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        page = browser.new_page()
        page.goto(f'http://127.0.0.1:{host.server_port}/fehldruck/WAFFENWERKSTATT-2.9.md')
        data = probe(page, ausgabe)
        print(data['schuesse'], 'Schüsse, 28 Modelle, Einrasten, Kofferform, Schnelllader, Stereo,',
              round(data['sek'], 2), 's, Spitze', round(data['peak'], 3))
        if ausgabe:
            with wave.open(ausgabe, 'wb') as datei:
                datei.setparams((2, 2, data['hz'], 0, 'NONE', ''))
                datei.writeframes(base64.b64decode(data['pcm']))
        browser.close()
        host.shutdown()
