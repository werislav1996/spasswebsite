"""Rollen, Atem, Verletzungen, Hilfe und Bodenreaktionen im Web-Audio-Mischer."""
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
 const {farben56}=await import('./audio/reaktion56.js')
 const {newGame}=await import('./mission.js')
 const hz=32000,dauer=35,namen=new WeakMap(),starts=[]
 const ok=(x,m)=>{if(!x)throw Error(m+' · '+starts)}
 let ctx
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
   const name=namen.get(this.buffer)
   // Die neuen Ebenen isolieren. Das Panorama und die Sammelebenen
   // der Spielmischung einschliesslich Dynamik bleiben erhalten.
   if(/^(ruf56|r56)/.test(name))starts.push(name)
   else this.disconnect()
   return start.apply(this,args)
 }
 const a=createAudio()
 a.set({music:0,dialog:1,rufe52:1})
 ok(await a.unlock(),'Tonbank')
 a.reset()
 const s=newGame(),links={x:15,y:1.16,z:58},rechts={...links,x:19}
 s.mode='play'
 Object.assign(s.p,{x:17,y:0,z:62,yaw:0})
 const ruf=(id,text)=>{
   const pos=id%2?rechts:links,e=s.enemies[id]
   Object.assign(e,{...pos,kind:'guard',hp:51,ko:false,drillAbsent:false})
   if(id===14)s.op='bahnhof'
   a.voice('Wache',pos,text,e)
   s.op=null
 }
 const hilfe=(action,pos)=>a.play('hilfe51',pos,{action,target:0})
 const fall=(surface,pos)=>a.play('punch',pos,{target:0,surface,fallSpeed:8})
 const kontakt=(id,ort,pos,extra={})=>a.play(extra.material?'gearHit':'flesh',pos,
   {id,target:0,zone:'torso',ort,weight:.81,pellets:1,through:.45,...extra})
 const teil=(art,pos)=>a.play('teilFall',pos,{target:0,art,surface:'wood',teilSpeed:6})
 const plan=new Map([
  [3,()=>kontakt('carbine','helmet',links,{helm:true})],
  [11,()=>kontakt('carbine','helmet',rechts,{material:'visor'})],
  [19,()=>kontakt('pistol','vest',links,{material:'plate'})],
  [27,()=>kontakt('pistol','shoulder',rechts,{zone:'arm'})],
  [35,()=>ruf(0,'Ich kann den Arm kaum heben!')],
  [72,()=>kontakt('werfer','chest',links,{explosive:true})],
  [81,()=>ruf(4,'Ich muss Luft holen!')],
  [121,()=>kontakt('pump','chest',links,{pellets:6})],
  [129,()=>kontakt('mg42','chest',rechts)],
  [137,()=>kontakt('pistol','hand',links,{zone:'arm'})],
  [145,()=>ruf(3,'Zieh mich in Deckung!')],
  [188,()=>fall('wood',rechts)],[200,()=>fall('concrete',links)],
  [212,()=>fall('metal',rechts)],[224,()=>fall('wet',links)],
  [236,()=>fall('snow',rechts)],[249,()=>ruf(1,'Ich bring ihn in Sicherheit!')],
  [290,()=>teil('tasche',rechts)],[299,()=>teil('magazin',links)],
  [308,()=>hilfe('hold',rechts)],[317,()=>hilfe('selfCare',links)],
  [331,()=>hilfe('treat',rechts)],[343,()=>hilfe('bandaged',links)],
  [352,()=>ruf(16,'Er ist aus der Schusslinie!')],
  [530,()=>ruf(14,'Meine Kleidung brennt!')],
  [573,()=>hilfe('quench',rechts)],[589,()=>hilfe('doused',links)],
  [609,()=>ruf(0,'Bleib wach, hörst du mich?')],
  [630,()=>fall('wood',links)],[642,()=>fall('wood',rechts)],[654,()=>fall('wood',links)],
  [668,()=>{a.set({rufe52:0});ruf(0,'Ich muss Luft holen!')}]
 ])
 const frames=Array.from({length:dauer*20-2},(_,i)=>i+1)
 const stops=frames.map(n=>ctx.suspend(n/20))
 const output=ctx.startRendering()
 for(const [i,n] of frames.entries()){
   await stops[i]
   s.t=8+n/20
   if(n===381)Object.assign(s.enemies[2],{...links,hp:18,kind:'guard',wundSeit52:s.t,blut51:{stellen54:[{},{}]}})
   if(n===420){delete s.enemies[2].wundSeit52; delete s.enemies[2].blut51}
   if(n===426)Object.assign(s.enemies[5],{...rechts,hp:18,kind:'guard',wundSeit52:s.t-4.9})
   if(n===466)delete s.enemies[5].wundSeit52
   if(n===472)Object.assign(s.enemies[8],{...links,hp:19,kind:'guard',russ:{stufe:2},burn:{stark:true,since:s.t,until:s.t+2.45,anchor:'chest'}})
   if(n===511)delete s.enemies[8].burn
   if(n===618)s.enemies[0].impact={last:{at:s.t,damage:7}}
   if(n===620)s.enemies[0].impact.last={at:s.t,damage:36}
   a.update(s,.05)
   if(n===618)ok(a.speaking(),'Ruf soll bei einem leichten Kontakt weiterlaufen')
   if(n===620)ok(!a.speaking(),'Unterbrechung bei einem schweren Kontakt')
   plan.get(n)?.()
   if(n===698){
     // Am Ende der Hörprobe gleichzeitig belegte Effektkanäle erzwingen.
     // Die 5.2-Grundbewegung bleibt hörbar, die 5.6-Verstärkung entfällt.
     const vorher=starts.length
     for(let i=0;i<19;i++)hilfe('duck',links)
     ok(a.stats().active>=19,'Lastsituation')
     ok(hilfe('hold',rechts)&&starts.length===vorher,'Vorrang des Hauptgeräuschs')
     for(let i=0;i<32;i++)hilfe('duck',links)
     ok(a.stats().highWater<=29&&a.stats().dropped>0,'Obergrenze für Bewegung')
   }
   await OfflineAudioContext.prototype.resume.call(ctx)
 }
 const b=await output,L=b.getChannelData(0),R=b.getChannelData(1)
 const stimmen=starts.filter(k=>k.startsWith('ruf56'))
 ok(stimmen.join('|')===['ruf56/Wache/Ich kann den Arm kaum heben!','ruf56b/Streife/Ich muss Luft holen!',
  'ruf56b/Wache/Zieh mich in Deckung!','ruf56/Streife/Ich bring ihn in Sicherheit!',
  'ruf56/Wachleiter/Er ist aus der Schusslinie!','ruf56b/Wachleiter/Meine Kleidung brennt!',
  'ruf56/Wache/Bleib wach, hörst du mich?'].join('|'),'Stimmen und Stummschaltung')
 for(const art of farben56)ok(starts.includes('r56'+art+'0'),art)
 ok(starts.filter(k=>k.startsWith('r56holzfuge')).map(k=>k.at(-1)).join('')==='0213','Rotation')
 let peak=0,pcm=''
 for(let i=0;i<L.length;i++)for(const v of [L[i],R[i]]){
  peak=Math.max(peak,Math.abs(v))
  const n=Math.round(v*32767)
  pcm+=String.fromCharCode(n&255,n>>8&255)
 }
 const energie=(spur,t,d)=>spur.subarray(t*hz,(t+d)*hz).reduce((a,v)=>a+v*v,0)
 ok(energie(L,.16,.34)>energie(R,.16,.34)&&energie(R,.56,.34)>energie(L,.56,.34),'Panorama')
 const zeiten=[...plan.keys(),409,454,500,620].sort((a,b)=>a-b)
 for(const [i,n] of zeiten.entries())if(n!==668){
   const d=Math.min(.8,(zeiten[i+1]-n)/20)
   ok(energie(L,n/20,d)+energie(R,n/20,d)>.0002,'Lücke bei '+n)
 }
 ok(peak>.05&&peak<.9,'Spitze '+peak)
 a.reset()
 ok(!a.stats().active&&!a.stats().loops,'Reset')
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
    print(f"{len(data['starts'])} Quellen, 35 Sekunden Stereo, Spitze {data['peak']:.3f}")
