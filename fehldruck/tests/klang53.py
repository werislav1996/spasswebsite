"""Zweite Besetzung, Körpergeräusche und Materialwechsel im echten Web-Audio-Mischer."""
from argparse import ArgumentParser
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
import wave

from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def probe(page):
    return page.evaluate("""async()=>{
 const {createAudio}=await import('./audio.js')
 const {newGame}=await import('./mission.js')
 const hz=32000,dauer=28,namen=new WeakMap(),starts=[]
 const ok=(x,m)=>{if(!x)throw Error(m+' · '+starts)}
 let ctx,hallBeimStart
 window.AudioContext=class extends OfflineAudioContext{
   constructor(){super(2,hz*dauer,hz);ctx=this}
   get state(){return 'running'}
   async resume(){}
 }
 const set=Map.prototype.set,start=AudioBufferSourceNode.prototype.start
 Map.prototype.set=function(k,v){
   if(v instanceof AudioBuffer)namen.set(v,k)
   return set.call(this,k,v)
 }
 AudioBufferSourceNode.prototype.start=function(...args){
   if(hallBeimStart===null)hallBeimStart=a.stats().hall.fields
   const name=namen.get(this.buffer)
   if(/^(ruf54|r54|ruf53|r53|r51|flesh|armHit|helmKontakt|plateHit|visorHit|koerperFall|metalStep|wetStep)/.test(name))starts.push(name)
   else this.disconnect()
   return start.apply(this,args)
 }
 const a=createAudio()
 a.set({music:0,dialog:1,rufe52:1})
 ok(await a.unlock(),'Tonbank')
 // Den kalten Start direkt an der Quelle prüfen, unabhängig vom Audiotakt.
 // Der Probeschuss bleibt wie alle fremden Quellen von der Hörprobe getrennt.
 a.reset()
 hallBeimStart=null
 ok(a.shot('pistol')&&hallBeimStart===2,'Raumklang beim ersten Schuss')
 a.reset()
 const s=newGame()
 s.mode='play'
 Object.assign(s.p,{x:17,y:0,z:62,yaw:0})
 const links={x:15,y:1.12,z:58},rechts={...links,x:19}
 const ruf=(id,text)=>{
   const pos=id%2?rechts:links,e=s.enemies[id]
   Object.assign(e,{...pos,kind:'guard',hp:51,ko:false,drillAbsent:false})
   // Auch die zweite Besetzung eines Wachleiters berücksichtigen.
   if(id===14)s.op='bahnhof'
   a.voice('Wache',pos,text,e)
   s.op=null
 }
 const hilfe=(action,pos)=>a.play('hilfe51',pos,{action,target:0})
 const fall=(surface,pos,target)=>a.play('punch',pos,{target,surface,fallSpeed:7})
 const kontakt=(id,ort,pos,material)=>a.play(material?'gearHit':'flesh',pos,
   {id,target:0,zone:ort==='hand'?'arm':'torso',ort,weight:.74,pellets:1,through:.45,material,helm:ort==='helmet'})
 const plan=new Map([
   [3,()=>ruf(0,'Knapp vorbei!')],
   [26,()=>hilfe('duck',rechts)],
   [34,()=>ruf(4,'Köpfe runter!')],
   [60,()=>kontakt('pistol','hand',links)],
   [66,()=>hilfe('slip',rechts)],
   [73,()=>ruf(3,'Magazin verloren!')],
   [104,()=>kontakt('carbine','helmet',rechts,'visor')],
   [112,()=>kontakt('carbine','helmet',rechts)],
   [120,()=>kontakt('mp','vest',links,'plate')],
   [131,()=>ruf(1,'Ich brauche Deckung!')],
   [160,()=>hilfe('abfangen',links)],
   [167,()=>kontakt('pump','chest',rechts)],
   [178,()=>hilfe('taumeln',rechts)],
   [189,()=>fall('metal',rechts,0)],
   [202,()=>ruf(16,'Bleib bei mir!')],
   [228,()=>kontakt('m82','chest',links)],
   [237,()=>fall('wet',links,0)],
   [249,()=>ruf(14,'Wir müssen hier weg!')],
   [284,()=>{a.set({rufe52:0});ruf(3,'Meine Hand!')}],
   [292,()=>contact2()],
   [300,()=>contact2()],
   [322,()=>a.play('stoff54',links,{})],
   [340,()=>a.play('stoff54',links,{rauch:true})],
   [356,()=>{a.set({rufe52:1});ruf(0,'Mein Knie!')}],
   [384,()=>kontakt('mg42','chest',rechts)],
   [390,()=>ruf(4,'Ich krieg keine Luft!')],
   [425,()=>ruf(3,'Mein Visier!')],
   [447,()=>kontakt('garand','helmet',links,'visor')],
   [454,()=>ruf(1,'Die Platte ist durch!')],
   [491,()=>ruf(16,'Bleib unten!')],
   [524,()=>ruf(14,'Ich sichere dich!')]
 ])
 function contact2(){kontakt('bow','chest',rechts)}
 const frames=Array.from({length:dauer*20-2},(_,i)=>i+1)
 const stops=frames.map(n=>ctx.suspend(n/20))
 const output=ctx.startRendering()
 for(const [i,n] of frames.entries()){
   await stops[i]
   s.t=8+n/20
   // Gleiche Quelle, andere Blickrichtung, Spieler unverändert.
   const kamera=n>=303&&n<=340?{x:17,y:1.56,z:62,winkel:n<340?0:Math.PI}:null
   // Genau wie im Film hat der verwundete Wachmann in jedem Bild ein
   // neues Datenobjekt. Sein Atemrhythmus muss dabei erhalten bleiben.
   if(kamera)s.enemies[2]={...s.enemies[2],...rechts,kind:'guard',hp:10,ko:false,drillAbsent:false,wundSeit52:23}
   else if(n===341)delete s.enemies[2].wundSeit52
   a.update(s,.05,kamera)
   plan.get(n)?.()
   await OfflineAudioContext.prototype.resume.call(ctx)
 }
 const b=await output,L=b.getChannelData(0),R=b.getChannelData(1)
 const gesprochen=starts.filter(k=>k.startsWith('ruf53'))
 ok(gesprochen.join('|')===['ruf53/Wache/Knapp vorbei!','ruf53b/Streife/Köpfe runter!',
  'ruf53b/Wache/Magazin verloren!','ruf53/Streife/Ich brauche Deckung!',
  'ruf53/Wachleiter/Bleib bei mir!','ruf53b/Wachleiter/Wir müssen hier weg!'].join('|'),'Besetzung')
 for(const k of ['duck','slip','abfangen','taumeln','blech','pfütze','gewebe','schwer','garbe','visier','helm','platte','pfeil'])
  ok(starts.includes('r53'+k+'0'),k)
 ok(starts.includes('r53pfeil1'),'Variante')
 let peak=0,pcm=''
 for(let i=0;i<L.length;i++)for(const v of [L[i],R[i]]){
  peak=Math.max(peak,Math.abs(v))
  const n=Math.round(v*32767)
  pcm+=String.fromCharCode(n&255,n>>8&255)
 }
 const energie=(spur,t,fenster=.29)=>spur.subarray(t*hz,(t+fenster)*hz).reduce((a,v)=>a+v*v,0)
 ok(energie(L,16.1)>energie(R,16.1)&&energie(R,17)>energie(L,17),'Räumlicher Ton der Filmkamera')
 ok(starts.filter(k=>k.startsWith('ruf54')).length===6,'Verletzungsrufe')
 ok(starts.filter(k=>k.startsWith('r54zittern')).length===1,'Atemrhythmus im Film')
 for(const k of ['visier','naht','schale','gurt','flackern','glimmen'])ok(starts.includes('r54'+k+'0'),k)
 ok(energie(L,.18)>energie(R,.18)&&energie(L,3.35)<energie(R,3.35),'Panorama')
 // Der letzte Ruf beginnt mit einem leisen „Ich“. Bis in den betonten Vokal
 // messen, ohne den Einsatz eines anderen Geräuschs mitzuzählen.
 for(const n of plan.keys())if(n!==284){
  const fenster=n===524?.62:.29
  ok(energie(L,n/20,fenster)+energie(R,n/20,fenster)>.004,'Lücke bei '+n)
 }
 ok(peak>.05&&peak<.9,'Spitze '+peak)
 a.reset()
 ok(a.stats().loops===0&&a.stats().active===0,'Reset')
 return {pcm:btoa(pcm),hz,peak,starts}
}""")


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('wav', type=Path, nargs='?')
    args = parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=GAME.parent)) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        page = browser.new_page()
        page.goto(f'http://127.0.0.1:{host.server_port}/fehldruck/IMPACT.md')
        data = probe(page)
        browser.close()
        host.shutdown()
    if args.wav:
        with wave.open(str(args.wav), 'wb') as out:
            out.setparams((2, 2, data['hz'], 0, 'NONE', ''))
            out.writeframes(b64decode(data['pcm']))
    print(f"{len(data['starts'])} Quellen, 28 Sekunden Stereo, Spitze {data['peak']:.3f}")
