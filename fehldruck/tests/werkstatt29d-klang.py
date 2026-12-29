"""Stereo-Hörprobe der Kits. Optional --29e und/oder Pfad zur WAV-Datei angeben."""
import base64
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
import sys
from threading import Thread
import wave

from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def probe(page, ausgabe, neu=False):
    return page.evaluate("""async ({ausgabe,neu})=>{
      const {createAudio}=await import('./audio.js')
      const {current,updateWeapons}=await import('./weapons.js')
      const {setRounds}=await import('./munition.js')
      const {vorfuehrung}=await import('./werkstatt-probe.js')
      const {schiessstand}=await import('./progress.js')
      const {entwurf}=await import('./werkstatt-vorschlag.js')
      const {ids29d,ids29e,kitStufe}=await import('./werkstatt-kits.js')
      const ok=(test,grund)=>{if(!test)throw Error(grund)}
      const hz=32000,plan=new Map(),namen=new WeakMap(),quellen=[],schuesse=[],modelle=new Set()
      let ctx,audio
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
      function film(id,ab,art='shot',stufe='kittaktik'){
        const p=entwurf(id,null,stufe),g=current(schiessstand(id,{[id]:p}).w)
        if(art==='shot')modelle.add(id)
        if(id==='garand')setRounds(g,['normal'])
        const f=vorfuehrung(g,p,art)
        const muster=art==='under'?{...g,under:{...g.under,active:true}}:g
        function ton(e){
          if(e.type!=='shot'&&e.type!=='mechanic')return
          audio.waffenton(e,undefined,muster)
          if(e.type!=='shot')return
          const q=audio.stats().lastShot
          ok(q.name.startsWith('29d_'+id+'_'+kitStufe(g)+'_'),id+' ohne Kitklang')
          if(art==='under')ok(!e.silencer&&q.name.includes(e.id),id+' falsches Modul')
          schuesse.push({...q,id,hand:e.hand})
        }
        if(art==='inspect'||art==='install'){
          // Der Riegel und der erste Gehäusekontakt folgen wie im Player den Posen.
          for(let dt=0;dt<f.dauer;dt+=.04)bei(ab+dt,()=>{
            const s=f.zeige(dt,ton)
            audio.probeton(s)
          })
          bei(ab+f.dauer,()=>audio.probeton(null))
        }else{
          const marke=e=>bei(ab+e.time-4,()=>ton(e))
          const s=f.zeige(f.dauer,marke)
          if(id==='w1887'&&art==='shot'){
            for(let j=0;j<122;j++){
              s.t+=1/120
              updateWeapons(s,j?{}:{fire:true,pressed:true},1/120,marke)
            }
          }
        }
      }
      let t
      if(neu){
        film('aug',.03,'install')
        film('aug',2.12,'shot','kitmodern')
        film('aug',3.25,'under')
        film('famas',6.88,'under')
        film('wa2000',11,'inspect')
        film('shockwave',14,'shot','kitmodern')
        film('vss',15.8,'shot','kitmodern')
        film('vss',17.1)
        film('sw500',18.46,'reload')
        t=23.5
        for(const id of ids29e)if(!modelle.has(id)){
          film(id,t)
          t+=['rifle','fern','m95','s18','vp9','spas'].includes(id)?1.57:1.08
        }
      }else{
        film('stg44',.03,'install')
        film('stg44',1.8,'shot','kitmodern')
        film('stg44',2.54)
        film('stg44',3.32,'under')
        film('garand',6.55)
        film('k31',7.8,'shot','kitmodern')
        film('w1887',9.1,'inspect')
        film('w1887',12)
        film('double',14.69,'shot','kitmodern')
        film('double',15.47)
        film('mg34',16.3,'reload')
        film('mg34',21.26)
        film('g3',22.05,'under')
        film('stgw57',26,'under')
        film('fal',29.34,'under')
        t=33.2;let n=0
        for(const id of ids29d)if(!modelle.has(id)){
          film(id,t,'shot',n++%2?'kittaktik':'kitmodern')
          t+=['mosin','w1897','pump','lever'].includes(id)?1.39:.74
        }
      }
      window.AudioContext=class extends OfflineAudioContext{
        constructor(){super(2,Math.ceil(hz*(t+.56)),hz);ctx=this}
        resume(){return Promise.resolve()}
      }
      audio=createAudio()
      audio.set({music:0,dialog:0})
      await audio.unlock()
      ok(audio.stats().ready&&!audio.stats().failed&&!audio.stats().ersatz,'Tonbank')
      quellen.length=0
      const stopps=[...plan].sort(([a],[b])=>a-b).map(([n,l])=>[ctx.suspend(n*128/hz),l])
      const fertig=ctx.startRendering()
      for(const [halt,l] of stopps){
        await halt
        for(const fn of l)fn()
        await OfflineAudioContext.prototype.resume.call(ctx)
      }
      const b=await fertig,stats=audio.stats()
      ok(stats.room==='werkstatt'&&!stats.dropped&&!stats.loops,'Raum und Stimmen')
      ok(modelle.size===(neu?18:35)&&stats.ownShots===schuesse.length,'Modell- oder Schusszahl')
      const einmal=key=>{
        const treffer=quellen.filter(a=>a.key===key)
        ok(treffer.length===1,key+' × '+treffer.length)
        return treffer[0].t
      }
      if(neu){
        ok(einmal('29d_aug_2_ansetzen_werfer')<einmal('29d_aug_2_einrasten_werfer'),'AUG-Montage')
        einmal('29d_wa2000_2_riegel_sensor')
        einmal('29d_famas_2_underPump_repetier')
        for(const [id,teil] of [['aug','werfer'],['famas','repetier']]){
          const ab=einmal('29d_'+id+'_2_underSwitch_'+teil)
          const zu=einmal('29d_'+id+'_2_underClose_'+teil)
          ok(ab<zu&&schuesse.some(q=>q.id===id&&q.name.includes(teil)&&q.at>zu),'Zeitmarken '+id)
        }
      }else{
        const start=einmal('29d_stg44_2_ansetzen_werfer'),rast=einmal('29d_stg44_2_einrasten_werfer')
        ok(start<einmal('29d_stg44_2_auflage')&&rast-start>1,'Einbau')
        const ping=einmal('garand_ping')-schuesse.find(q=>q.id==='garand').at
        ok(Math.abs(ping-.062)<.005,'Clip zu früh oder zu spät')
        ok(einmal('29d_mg34_2_belt')<einmal('29d_mg34_2_lock'),'Band vor Deckel')
        ok(quellen.filter(a=>a.key==='29d_w1887_2_riegel').length===2,'Inspektion je Hand')
        ok(schuesse.filter(q=>q.id==='w1887').map(q=>q.hand).join('')==='RL','Akimbo')
        for(const [id,teil] of [['stg44','werfer'],['g3','repetier'],['stgw57','automatik'],['fal','flamme']]){
          const ab=einmal('29d_'+id+'_2_underSwitch_'+teil)
          const zu=einmal('29d_'+id+'_2_underClose_'+teil)
          ok(ab<zu&&schuesse.some(q=>q.id===id&&q.name.includes(teil)&&q.at>zu),'Zeitmarken '+id)
        }
        einmal('29d_g3_2_underPump_repetier')
      }
      const links=b.getChannelData(0),rechts=b.getChannelData(1)
      const energie=t=>[links,rechts].map(x=>x.subarray(t*hz,(t+.14)*hz).reduce((s,v)=>s+v*v,0))
      for(const {at,id,hand} of schuesse){
        const [l,r]=energie(at)
        ok(Math.min(l,r)>.025,id+' stumm')
        if(id==='w1887')ok(hand==='R'?r>l:l>r,'Stereoseite '+hand)
      }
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
    }""", dict(ausgabe=bool(ausgabe),neu=neu))


if __name__ == '__main__':
    neu = '--29e' in sys.argv
    ausgabe = next((a for a in sys.argv[1:] if a!='--29e'),None)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        page = browser.new_page()
        page.goto(f'http://127.0.0.1:{host.server_port}/fehldruck/WAFFENWERKSTATT-2.9.md')
        data = probe(page, ausgabe, neu)
        print(data['schuesse'], 'Impulse, 18 Kits, AUG, FAMAS, VSS und WA 2000, Stereo,' if neu else 'Impulse, 35 Kits, Einbau, Akimbo, Clip, Gurt, 4 Unterläufe, Stereo,',
              round(data['sek'], 2), 's, Spitze', round(data['peak'], 3))
        if ausgabe:
            with wave.open(ausgabe, 'wb') as datei:
                datei.setparams((2, 2, data['hz'], 0, 'NONE', ''))
                datei.writeframes(base64.b64decode(data['pcm']))
        browser.close()
        host.shutdown()
