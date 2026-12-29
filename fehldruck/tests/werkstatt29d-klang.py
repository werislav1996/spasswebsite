"""Stereo-Hörprobe der Kits. Optional --29e, --29fgh, --32a, --32b, --32c oder --32d, WAV-Datei und --zeiten DATEI angeben."""
import argparse
import base64
import json
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
from threading import Thread
import wave

from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def probe(page, ausgabe, neu=False, fgh=False, details=False, b=False, c=False, einzeln=False, d=False):
    return page.evaluate("""async ({ausgabe,neu,fgh,details,b:serieB,c:serieC,d:serieD,einzeln})=>{
      const {createAudio}=await import('./audio.js')
      const {current,updateWeapons}=await import('./weapons.js')
      const {setRounds}=await import('./munition.js')
      const {vorfuehrung}=await import('./werkstatt-probe.js')
      const {schiessstand}=await import('./progress.js')
      const {entwurf}=await import('./werkstatt-vorschlag.js')
      const {ids29d,ids29e,ids29f,ids29g,ids29h,kitStufe}=await import('./werkstatt-kits.js')
      const {ids32a,frei32,hatDetail}=await import('./werkstatt-32a.js')
      const {ids32b}=await import('./werkstatt-32b.js')
      const {ids32c}=await import('./werkstatt-32c.js')
      const {ids32d}=await import('./werkstatt-32d.js')
      const neueTeile=serieD?ids32d:serieC?ids32c:null
      const beschlag=id=>(serieD?'32d_':'32c_')+id+'_plus_'
      const {sonderproben}=await import('./werkstatt-sonderprobe.js')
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
      function film(id,ab,art='shot',stufe='kittaktik',wechsel='leer',tempo=1,vorschuss=false){
        const p=entwurf(id,null,stufe)
        if(stufe==='kittaktik'&&(!details&&hatDetail(id)||!serieC&&ids32c.includes(id)||!serieD&&ids32d.includes(id)))p.config.detail='standard'
        const g=current(schiessstand(id,{[id]:p}).w)
        if(art==='shot'||einzeln)modelle.add(id)
        if(!details&&id==='garand')setRounds(g,['normal'])
        const f=vorfuehrung(g,p,art,details&&id==='garand'&&art==='shot'?'letzte':wechsel)
        const muster=art==='under'?{...g,under:{...g.under,active:true}}:g
        function ton(e){
          const vorher=audio.stats().ownShots
          if(e.type!=='shot'&&e.type!=='mechanic')return
          audio.waffenton(e,undefined,muster)
          if(e.type!=='shot'||id==='flamer'&&audio.stats().ownShots===vorher)return
          const q=audio.stats().lastShot
          const prefix=neueTeile?beschlag(id):details?'32a_'+id+'_':'29d_'+id+'_'+kitStufe(g)+'_'
          ok(q.name.startsWith(prefix),id+' ohne Wunschklang: '+q.name)
          if(art==='under')ok(!e.silencer&&q.name.includes(e.id),id+' falsches Modul')
          schuesse.push({...q,id,hand:e.hand})
        }
        if(art==='shot'&&(id==='flamer'||id==='gatling')){
          // Motor und Brenner folgen der Spieluhr. Der erste Simulationsschritt
          // erreicht die Zündung schon vor der ersten Druckmessung.
          for(let dt=id==='flamer'?.23:.02;dt<f.dauer;dt+=.025)bei(ab+dt,()=>{
            const s=f.zeige(dt,ton)
            audio.probeton(s)
            if(id==='gatling')ok(audio.stats().rotor===!!current(s.w).spin,'Rotor')
            else ok(audio.stats().flame===Number.isFinite(s.w.ignite),'Brenner')
          })
          bei(ab+f.dauer,()=>audio.probeton(null))
        }else if(serieD||serieC&&art==='shot'&&!vorschuss||art==='inspect'||art==='install'||details&&['rivet','harpoon'].includes(id)){
          // Der Riegel und der erste Gehäusekontakt folgen wie im Player den Posen.
          for(let dt=0;dt<f.dauer;dt+=neueTeile?1/120:details?.01:.04)bei(ab+dt/tempo,()=>{
            const s=f.zeige(dt,ton)
            audio.probeton(s)
          })
          bei(ab+f.dauer/tempo,()=>audio.probeton(null))
        }else{
          const marke=e=>{if(e.type==='shot'||e.type==='mechanic')bei(ab+(e.time-4)/tempo,()=>ton(e))}
          const s=f.zeige(f.dauer,marke)
          if(g.akimbo&&id==='w1887'&&art==='shot'){
            for(let j=0;j<122;j++){
              s.t+=1/120
              updateWeapons(s,j?{}:{fire:true,pressed:true},1/120,marke)
            }
          }
        }
        return f.dauer/tempo
      }
      const zeiten={},spuren={}
      let t
      if(neueTeile){
        t=.06
        for(const id of neueTeile){
          zeiten[id]=Math.round((t-.06)*1000)/1000
          const [probe]=sonderproben({id,...entwurf(id,null,'kittaktik').config})
          if(!einzeln&&probe.art!=='shot'){
            film(id,t,'shot','kittaktik','leer',1,true)
            t+=serieD?1.7:1.05
          }
          // Die Einzelspuren beginnen mit Bild null. Die Ereignisse folgen
          // der Zeitlupe, die einzelnen Aufnahmen behalten ihre Tonhöhe.
          const dauer=film(id,t,probe.art,'kittaktik',probe.wechsel,einzeln?probe.tempo:1)
          spuren[id]=[Math.round(hz*t),Math.round(hz*dauer)]
          t+=dauer+(einzeln?.6:.21)
        }
      }else if(serieB){
        t=.06
        for(const id of ids32b){
          zeiten[id]=Math.round((t-.06)*1000)/1000
          film(id,t,'shot','kitmodern')
          t+=1.05
          const [probe]=sonderproben({id,gehaeuse:'kittaktik'})
          if(probe.art!=='shot'){film(id,t);t+=1.05}
          t+=film(id,t,probe.art,'kittaktik',probe.wechsel)+.21
        }
      }else if(details){
        t=.06
        for(const id of ids32a){
          zeiten[id]=Math.round((t-.06)*1000)/1000
          const stufe=Object.hasOwn(frei32,id)?'frei':'kittaktik'
          const dauer=film(id,t,'shot',stufe)
          t+=['gatling','flamer','bow','harpoon','rivet'].includes(id)?dauer+.12:1.15
          const art=['mg34','double','harpoon'].includes(id)?'reload':
            ['bar','shield','carbine','stg44','rivet','rocket','flamer'].includes(id)?'install':'inspect'
          t+=film(id,t,art,stufe)+.14
        }
      }else if(fgh){
        t=.06
        for(const id of [...ids29f,...ids29g,...ids29h]){
          zeiten[id]=Math.round((t-.06)*1000)/1000
          if(id==='mp5'||id==='m60'){
            film(id,t,'shot','kitmodern')
            t+=1.07
          }
          const dauer=film(id,t)
          t+=['gatling','flamer','bow'].includes(id)?dauer+.12:
            ['ksg','rocket','sechser','bar','rivet','b93'].includes(id)?1.38:1.02
          if(['m14ebr','fmg9','quad','shield'].includes(id))t+=film(id,t,'inspect')+.15
          if(['m60','six12','rhino'].includes(id))t+=film(id,t,'reload')+.15
          if(id==='sg550')t+=film(id,t,'under')+.13
          if(id==='gl')t+=film(id,t,'install')+.16
        }
      }else if(neu){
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
      ok(modelle.size===(serieD?24:serieC?27:serieB?12:details?24:fgh?47:neu?18:35)&&stats.ownShots===schuesse.length,'Modell- oder Schusszahl')
      const einmal=key=>{
        const treffer=quellen.filter(a=>a.key===key)
        ok(treffer.length===1,key+' × '+treffer.length)
        return treffer[0].t
      }
      if(neueTeile){
        for(const id of neueTeile){
          if(!einzeln)ok(schuesse.some(q=>q.id===id),id+' fehlt')
          const prefix=beschlag(id)
          ok(quellen.some(q=>q.key?.startsWith(prefix)&&!q.key.startsWith(prefix+'29d_')),id+' ohne Handgriff')
        }
      }
      if(serieD){
        for(const [id,abstand] of Object.entries({akm:.089,g11:.023,an94:.122})){
          const treffer=schuesse.filter(q=>q.id===id)
          const kontakte=quellen.filter(q=>q.key===beschlag(id)+'anschlag')
          ok(treffer.length===({akm:1,g11:3,an94:2})[id],id+' Schussfolge')
          ok(kontakte.length===(id==='g11'?3:1),id+' Anzahl Anschläge')
          const [probe]=sonderproben({id,...entwurf(id,null,'kittaktik').config})
          for(const [j,k] of kontakte.entries()){
            const delta=(k.t-treffer[id==='an94'?1:j].at)*(einzeln?probe.tempo:1)
            ok(Math.abs(delta-abstand)<.015,id+' Anschlag ausser Takt '+delta)
          }
        }
      }else if(serieC){
        const schlitten={pistol:.079,eagle:.172,m92:.077,p210:.092,thompson:.079,mac10:.045}
        for(const [id,dauer] of Object.entries(schlitten)){
          const [probe]=sonderproben({id,...entwurf(id,null,'kittaktik').config})
          const tempo=einzeln?(probe.tempo??1):1
          const ab=schuesse.find(q=>q.id===id).at
          const nach=einmal('32c_'+id+'_plus_anschlag')
          ok(Math.abs((nach-ab)*tempo-dauer)<.015,id+' Anschlag ausser Takt')
        }
        for(const id of ['mp9','b93'])
          ok(einmal('32c_'+id+'_plus_vor')<einmal('32c_'+id+'_plus_zurueck'),id+' Reihenfolge')
        einmal('32c_mp_plus_vor')
        einmal('32c_mp7_plus_vor')
        einmal('32c_fmg9_plus_zurueck')
        ok(quellen.filter(q=>q.key==='32c_vector_plus_anschlag').length===2,'Vector-Schlitten')
        ok(schuesse.filter(q=>q.id==='vector').length===2,'Vector-Doppelstoss')
        ok(schuesse.filter(q=>q.id==='b93').length===3,'93R-Salve')
        ok(schuesse.filter(q=>q.id==='g18').length===4,'G18-Feuerstoss')
        ok(quellen.filter(q=>q.key?.startsWith('32c_sw500_plus_shell_')).length===1,'Schnelllader')
      }else if(serieB){
        for(const id of ids32b)for(const stufe of [1,2]){
          const prefix='29d_'+id+'_'+stufe+'_'
          ok(schuesse.filter(q=>q.name.startsWith(prefix)).length===1,prefix)
        }
        einmal('29d_lemat_2_mode')
      }else if(details){
        for(const id of modelle)ok(schuesse.some(q=>q.id===id),id+' fehlt')
        const ab=id=>schuesse.find(q=>q.id===id).at
        ok(Math.abs(einmal('garand_ping')-ab('garand')-.062)<.005,'Garand-Clip')
        ok(Math.abs(einmal('32a_rivet_plus_druck')-ab('rivet')-.095)<.016,'Manometer')
        for(const k of ['ablauf','aufrollen']){
          const impulse=quellen.filter(q=>q.key==='32a_harpoon_plus_'+k)
          ok(impulse.length===8,'Harpune '+k+' × '+impulse.length)
          if(k==='ablauf')impulse.forEach((q,i)=>ok(Math.abs(q.t-ab('harpoon')-.74*i/8)<.016,'Seilrolle'))
        }
        ok(einmal('32a_bar_plus_loesen')<einmal('32a_bar_plus_sitz'),'Gummikappe')
        ok(einmal('32a_g28_plus_vor')<einmal('32a_g28_plus_zurueck'),'G28')
        ok(einmal('32a_hs10_frei_tick_hs10_tick')<einmal('32a_hs10_frei_latch_hs10_lock'),'Lichtprobe')
      }else if(fgh){
        for(const id of modelle)ok(schuesse.some(q=>q.id===id),id+' fehlt')
        ok(einmal('29d_gl_2_ansetzen')<einmal('29d_gl_2_einrasten_combo'),'M79-Licht')
        einmal('29d_sg550_2_underPump_repetier')
        einmal('29d_m14ebr_2_riegel_glas')
        einmal('29d_shield_2_riegel_lampe')
        einmal('29d_quad_2_riegel_rohre1111')
        ok(schuesse.some(q=>q.id==='mp5'&&q.name.includes('Quiet')),'MP5SD')
        ok(schuesse.filter(q=>q.id==='flamer').length===1,'Mehrfache Zündung')
        ok(schuesse.filter(q=>q.id==='vector').length===2,'Vector-Doppelschuss')
        ok(schuesse.filter(q=>q.id==='b93').length===3,'93R-Salve')
      }else if(neu){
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
      if(neueTeile)for(const [id,[ab,n]] of Object.entries(spuren)){
        let l=0,r=0,d=0
        for(let j=ab;j<ab+n;j++){
          l+=links[j]**2;r+=rechts[j]**2;d+=(links[j]-rechts[j])**2
        }
        ok(l>.02&&r>.02&&d>.001,id+' Spur stumm oder mono')
      }
      return {hz,peak,zeiten,spuren,sek:b.duration,schuesse:stats.ownShots,pcm:btoa(bytes)}
    }""", dict(ausgabe=bool(ausgabe),neu=neu,fgh=fgh,details=details,b=b,c=c,d=d,einzeln=einzeln))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    auswahl = parser.add_mutually_exclusive_group()
    auswahl.add_argument('--29e', action='store_true', dest='neu')
    auswahl.add_argument('--29fgh', action='store_true', dest='fgh')
    auswahl.add_argument('--32a', action='store_true', dest='details')
    auswahl.add_argument('--32b', action='store_true', dest='serieB')
    auswahl.add_argument('--32c', action='store_true', dest='serieC')
    auswahl.add_argument('--32d', action='store_true', dest='serieD')
    parser.add_argument('--clips', type=Path, help='Sonderproben als einzelne WAVs in Werkstattgeschwindigkeit')
    parser.add_argument('ausgabe', nargs='?')
    parser.add_argument('--zeiten', type=Path)
    args = parser.parse_args()
    if args.clips and (not (args.serieC or args.serieD) or args.ausgabe or args.zeiten):
        parser.error('--clips erfordert --32c oder --32d ohne Gesamtdatei oder --zeiten')
    if args.zeiten and not (args.fgh or args.details or args.serieB or args.serieC or args.serieD):
        parser.error('--zeiten braucht --29fgh, --32a, --32b, --32c oder --32d')
    ausgabe = args.ausgabe
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        page = browser.new_page()
        page.goto(f'http://127.0.0.1:{host.server_port}/fehldruck/WAFFENWERKSTATT-2.9.md')
        data = probe(page, ausgabe or args.clips, args.neu, args.fgh, args.details, args.serieB, args.serieC, bool(args.clips), args.serieD)
        if args.clips:
            args.clips.mkdir(parents=True, exist_ok=True)
            pcm = base64.b64decode(data['pcm'])
            for name, (ab, n) in data['spuren'].items():
                with wave.open(str(args.clips / (name + '.wav')), 'wb') as datei:
                    datei.setparams((2, 2, data['hz'], 0, 'NONE', ''))
                    datei.writeframes(pcm[4 * ab:4 * (ab + n)])
        if args.zeiten:
            args.zeiten.write_text(json.dumps(data['zeiten'], indent=2) + '\n', encoding='utf-8')
        gruppe = '24 Modelle, 3.2d' if args.serieD else '27 Modelle, 3.2c' if args.serieC else '12 Modelle, 3.2b' if args.serieB else '24 Modelle, 3.2a' if args.details else '47 Kits, 2.9f–h' if args.fgh else '18 Kits, 2.9e' if args.neu else '35 Kits, 2.9d'
        print(data['schuesse'], 'Impulse,', gruppe, 'Stereo,',
              round(data['sek'], 2), 's, Spitze', round(data['peak'], 3))
        if ausgabe:
            with wave.open(ausgabe, 'wb') as datei:
                datei.setparams((2, 2, data['hz'], 0, 'NONE', ''))
                datei.writeframes(base64.b64decode(data['pcm']))
        browser.close()
        host.shutdown()
