"""Web-Audio-Ausgabe der Werkstatt, optional mit einer Stereo-Hörprobe."""
import base64
from functools import partial
from http.server import ThreadingHTTPServer
import shutil
import sys
from threading import Thread
import wave
from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def render(page):
    return page.evaluate("""async()=>{
      const {createAudio}=await import('./audio.js')
      const {makeGun}=await import('./weapons.js')
      const {vorfuehrung}=await import('./werkstatt-probe.js')
      const ok=(v,wo)=>{if(!v)throw Error(wo)}
      const hz=32000,dauer=11
      // Chromium rendert die echten Effektwege einschliesslich der Faltung
      // mit festem Takt. Nur der Start entfällt bis zum ersten Ereignis.
      let ctx
      window.AudioContext=class extends OfflineAudioContext{
       constructor(){super(2,hz*dauer,hz);ctx=this}
       resume(){return Promise.resolve()}
      }
      const a=createAudio()
      a.set({music:0,dialog:0})
      await a.unlock()
      ok(a.stats().ready&&!a.stats().failed,'Tonbank')
      const events=[]
      function film(id,an,art='shot',teile={}){
       const g=Object.assign(makeGun(id),teile)
       const f=vorfuehrung(g,{},art)
       f.zeige(f.dauer,e=>{
        if(['shot','mechanic','dry'].includes(e.type))events.push([an+e.time-4,e,g])
       })
      }
      film('w1887',.18,'shot',{grip:'struktur'})
      film('hs10',2.01,'shot',{akimbo:true,handwahl:false,grip:'struktur'})
      film('hs10',2.47,'shot',{akimbo:true,turn:'L',grip:'struktur'})
      film('vp9',4.04,'shot',{grip:'struktur'})
      film('garand',6.04,'shot',{mag:1})
      film('bow',7.8,'inspect',{grip:'struktur'})
      const schuesse=events.filter(([,e])=>e.type==='shot').map(([,e])=>e.id+e.hand)
      ok(schuesse.join()==='w1887R,hs10R,hs10L,vp9R,garandR',schuesse)
      ok(events.filter(([,e])=>e.action==='ping').length===1,'Clip')
      // Mehrere Kontakte innerhalb desselben 128-Sample-Blocks teilen
      // sich genau einen Stopp der Offline-Audiouhr.
      const gruppen=new Map()
      for(const [t,e,g] of events){
       const block=Math.floor(t*hz/128)
       if(!gruppen.has(block))gruppen.set(block,[])
       gruppen.get(block).push([e,g])
      }
      const stopps=[...gruppen].sort(([a],[b])=>a-b).map(([n,liste])=>[ctx.suspend(n*128/hz),liste])
      const fertig=ctx.startRendering()
      for(const [halt,liste] of stopps){
       await halt
       for(const [e,g] of liste)a.waffenton(e,undefined,g)
       await OfflineAudioContext.prototype.resume.call(ctx)
      }
      const b=await fertig,stats=a.stats()
      ok(stats.room==='werkstatt'&&stats.hall.fields===2,'Raum')
      ok(stats.ownShots===5&&!stats.dropped,'Schuss')
      const l=b.getChannelData(0),r=b.getChannelData(1),pcm=new Int16Array(b.length*2)
      const energie=(von,bis)=>[l,r].map(x=>x.subarray(von*hz,bis*hz).reduce((n,v)=>n+v*v,0))
      for(const [von,bis] of [[.18,1.7],[2,3.7],[4,5.9],[6,7.7],[7.8,10.7]])ok(energie(von,bis).every(x=>x>.02),'Stumm '+von)
      const rechts=energie(2.16,2.44),links=energie(2.62,2.91)
      ok(rechts[1]>rechts[0]&&links[0]>links[1],'Stereoseiten')
      let peak=0
      for(let i=0;i<b.length;i++){
       peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
       pcm[i*2]=Math.round(l[i]*32767);pcm[i*2+1]=Math.round(r[i]*32767)
      }
      ok(peak<.99&&peak>.04,'Pegel '+peak)
      let bytes=''
      const code=new Uint8Array(pcm.buffer)
      for(let i=0;i<code.length;i+=16384)bytes+=String.fromCharCode(...code.subarray(i,i+16384))
      return {peak,events:events.length,pcm:btoa(bytes),hz}
    }""")


if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(GAME.parent))) as http, sync_playwright() as pw:
        Thread(target=http.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=shutil.which('chromium') or shutil.which('google-chrome'),headless=True)
        page=browser.new_page()
        page.goto(f'http://127.0.0.1:{http.server_port}/fehldruck/ARSENAL100.md')
        data=render(page)
        print('Web Audio, fünf Schüsse, Garand-Ping, Holz, Gummi und Textil, Stereo. Spitzenwert',round(data['peak'],3))
        if sys.argv[1:]:
            with wave.open(sys.argv[1],'wb') as wav:
                wav.setparams((2,2,data['hz'],0,'NONE',''))
                wav.writeframes(base64.b64decode(data['pcm']))
        browser.close()
        http.shutdown()
