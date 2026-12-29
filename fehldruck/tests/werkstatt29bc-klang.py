"""Stereo-Spielmischer im Browser. Optional als Argument den WAV-Pfad angeben."""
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
      const {current}=await import('./weapons.js')
      const {vorfuehrung}=await import('./werkstatt-probe.js')
      const {schiessstand}=await import('./progress.js')
      const {entwurf}=await import('./werkstatt-vorschlag.js')
      const {ids29b,ids29c}=await import('./werkstatt-29bc.js')
      const ok=(test,grund)=>{if(!test)throw Error(grund)}
      const hz=32000,plan=new Map(),proben=[],namen=new WeakMap(),quellen=[],modelle=new Set()
      let ctx,audio,schuesse=0
      // Messung an den tatsächlich gestarteten Quellen und ihren Startzeiten.
      const set=Map.prototype.set,play=AudioBufferSourceNode.prototype.start
      Map.prototype.set=function(k,b){
        if(b instanceof AudioBuffer)namen.set(b,k)
        return set.call(this,k,b)
      }
      AudioBufferSourceNode.prototype.start=function(t,...rest){
        quellen.push({key:namen.get(this.buffer),t:t??ctx.currentTime})
        return play.call(this,t,...rest)
      }
      function bei(t,fn){
        const n=Math.floor(t*hz/128)
        if(!plan.has(n))plan.set(n,[])
        plan.get(n).push(fn)
      }
      function film(id,ab,art='shot',stil='frei'){
        const p=entwurf(id,null,stil),g=current(schiessstand(id,{[id]:p}).w)
        const f=vorfuehrung(g,p,art)
        if(art==='shot')modelle.add(id)
        function ton(e){
          if(e.type!=='shot'&&e.type!=='mechanic')return
          audio.waffenton(e,undefined,g)
          if(e.type!=='shot'||id==='flamer')return
          const name=audio.stats().lastShot.name
          ok(name.startsWith('29bc_'+id+'_'),id+' ohne eigenen Klang')
          if(e.silencer||id==='vss')ok(name.includes('Quiet'),id+' laut')
          schuesse++
        }
        if(id==='flamer'||id==='gatling'){
          // Dieselbe Bildschleife wie in der Werkstatt. Der erste Sprung
          // überbrückt die Zündverzögerung und darf nur einen Ton starten.
          const start=id==='flamer'?.23:.02
          for(let dt=start;dt<f.dauer;dt+=.025)bei(ab+dt,()=>{
            const s=f.zeige(dt,ton)
            audio.probeton(s)
            if(id==='gatling')ok(audio.stats().rotor===!!current(s.w).spin,'Motor und Drehzahl')
            if(id==='flamer')ok(audio.stats().flame===Number.isFinite(s.w.ignite),'Ventil')
          })
          if(id==='flamer')schuesse++
          bei(ab+f.dauer,()=>audio.probeton(null))
        }else f.zeige(f.dauer,e=>bei(ab+e.time-4,()=>ton(e)))
      }
      // Salven, Verschluss, Repetieren, Gurt, Riemen und Griffmarke.
      film('g11',.03)
      film('an94',.64)
      film('vss',1.25)
      film('k31',1.78)
      film('lever',2.78)
      film('m60',3.64,'reload',true)
      film('bar',7.46,'inspect')
      film('shield',9.46,'inspect')
      film('gatling',11.49)
      film('flamer',13.28)
      film('ksg',14.38)
      film('pump',15.49)
      film('bow',16.55)
      film('quad',17.66,'reload')
      let t=21.28
      // Jeweils ein voller realer Schusszyklus für alle übrigen Modelle.
      for(const id of [...ids29b,...ids29c])if(!modelle.has(id)){
        proben.push([id,t])
        film(id,t,'shot',id==='fern'||id==='mg42'?true:'frei')
        t+=['m95','s18','m82','mosin','rifle','fern','w1897','spas','shockwave'].includes(id)?1.31:.59
      }
      window.AudioContext=class extends OfflineAudioContext{
        constructor(){super(2,Math.ceil(hz*(t+.55)),hz);ctx=this}
        resume(){return Promise.resolve()}
      }
      audio=createAudio()
      audio.set({music:0,dialog:0})
      await audio.unlock()
      ok(audio.stats().ready&&!audio.stats().failed&&!audio.stats().ersatz,'Tonbank')
      // Einzelabruf mit Seriengehäuse, ohne den Vorschlag anzuwenden.
      for(const id of ['stgw57','pkm','sks','k31','wa2000','mosin','m1918','rpd','ksg','w1897','striker','shockwave','six12']){
        audio.waffenton({type:'shot',id,time:1,hand:'R',silencer:true,silent:true})
        ok(audio.stats().lastShot?.name===id+'Quiet0',id+' Seriengehäuse')
        audio.reset()
      }
      const p=entwurf('mg42',null,'frei'),probe=schiessstand('mg42',{mg42:p})
      Object.assign(current(probe.w),{heat:.91,heatedAt:probe.t})
      audio.probeton(probe)
      ok(audio.stats().loops===1,'Abkühlen')
      probe.t+=3
      audio.probeton(probe)
      ok(!audio.stats().loops,'Ausklang')
      audio.reset()
      quellen.length=0
      const stopps=[...plan].sort(([a],[b])=>a-b).map(([n,l])=>[ctx.suspend(n*128/hz),l])
      const fertig=ctx.startRendering()
      for(const [halt,l] of stopps){
        await halt
        for(const fn of l)fn()
        await OfflineAudioContext.prototype.resume.call(ctx)
      }
      const b=await fertig,stats=audio.stats()
      ok(stats.room==='werkstatt'&&!stats.dropped&&!stats.loops,'Raum, Stimmen und Schleifen')
      ok(modelle.size===64&&stats.ownShots===schuesse,'Modell- oder Schusszahl')
      const einmal=key=>{
        const treffer=quellen.filter(a=>a.key===key)
        ok(treffer.length===1,key+' × '+treffer.length)
        return treffer[0].t
      }
      const zug=einmal('29bc_k31_boltForward_frei')-einmal('29bc_k31_boltBack_frei')
      ok(Math.abs(zug-.34)<.005,'Abstand am Geradezug')
      ok(einmal('29bc_m60_insert_stoff')<einmal('29bc_m60_lock'),'Stoffkasten vor Deckel')
      einmal('29bc_bar_marke_frei')
      einmal('29bc_shield_platte_frei')
      einmal('29bc_quad_lock_frei_rohre1111')
      einmal('gatlingMotor')
      einmal('furnace')
      einmal('burnOff')
      ok(quellen.filter(a=>a.key==='29bc_gatling_glied_frei').length===4,'Vier Vorschübe')
      const links=b.getChannelData(0),rechts=b.getChannelData(1)
      const energie=(a,b)=>[links,rechts].map(x=>x.subarray(a*hz,b*hz).reduce((s,v)=>s+v*v,0))
      for(const [id,t] of proben)ok(energie(t+.15,t+.49).every(x=>x>.02),id+' unhörbar')
      ok(energie(11.75,11.94).every(x=>x>.01),'Vorlauf')
      ok(energie(13.56,13.78).every(x=>x>.3),'Druck')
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
        print(data['schuesse'], 'Impulse, 64 Modelle, Geradezug, Ventil, Motor, Gurt, Stereo,',
              round(data['sek'], 2), 's, Spitze', round(data['peak'], 3))
        if ausgabe:
            with wave.open(ausgabe, 'wb') as datei:
                datei.setparams((2, 2, data['hz'], 0, 'NONE', ''))
                datei.writeframes(base64.b64decode(data['pcm']))
        browser.close()
        host.shutdown()
