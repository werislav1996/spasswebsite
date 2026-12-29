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
 const {farben55}=await import('./audio/reaktion55.js')
 const {newGame}=await import('./mission.js')
 const hz=32000,dauer=27,namen=new WeakMap(),starts=[]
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
   if(/^(ruf55|r55)/.test(name))starts.push(name)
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
 const plan=new Map([
  [3,()=>kontakt('carbine','helmet',links,{helm:true})],
  [11,()=>kontakt('carbine','helmet',rechts,{material:'visor'})],
  [19,()=>kontakt('pistol','vest',links,{material:'plate'})],
  [26,()=>kontakt('pistol','hand',rechts,{zone:'arm'})],
  [34,()=>ruf(0,'Ich kann nicht mehr zielen!')],
  [69,()=>kontakt('werfer','chest',links,{explosive:true})],
  [78,()=>ruf(4,'Meine Ohren!')],
  [105,()=>kontakt('mg42','chest',rechts)],
  [112,()=>kontakt('pump','chest',links,{pellets:6})],
  [120,()=>kontakt('pistol','knee',rechts,{zone:'leg'})],
  [128,()=>kontakt('pistol','abdomen',links)],
  [136,()=>ruf(3,'Hol mich hier raus!')],
  [167,()=>fall('wood',rechts)],[180,()=>fall('concrete',links)],
  [193,()=>fall('metal',rechts)],[206,()=>fall('wet',links)],
  [219,()=>fall('snow',rechts)],[233,()=>ruf(1,'Ich zieh ihn zurück!')],
  [260,()=>hilfe('treat',rechts)],[273,()=>hilfe('bandaged',links)],
  [282,()=>ruf(16,'Er ist in Deckung!')],
  [421,()=>ruf(14,'Meine Jacke brennt!')],
  [460,()=>hilfe('quench',rechts)],[476,()=>hilfe('doused',links)],
  [491,()=>fall('wood',links)],[504,()=>fall('wood',rechts)],[517,()=>fall('wood',links)],
  [530,()=>{a.set({rufe52:0});ruf(0,'Meine Ohren!')}]
 ])
 const frames=Array.from({length:dauer*20-2},(_,i)=>i+1)
 const stops=frames.map(n=>ctx.suspend(n/20))
 const output=ctx.startRendering()
 for(const [i,n] of frames.entries()){
   await stops[i]
   s.t=8+n/20
   if(n===313)Object.assign(s.enemies[2],{...links,hp:18,kind:'guard',wundSeit52:s.t,impact:{spuren:[{},{}]}})
   if(n===360)delete s.enemies[2].wundSeit52
   if(n===365)Object.assign(s.enemies[5],{...rechts,hp:19,kind:'guard',burn:{stark:true,since:s.t,until:s.t+2.45,anchor:'chest'}})
   if(n===414)delete s.enemies[5].burn
   a.update(s,.05)
   plan.get(n)?.()
   await OfflineAudioContext.prototype.resume.call(ctx)
 }
 const b=await output,L=b.getChannelData(0),R=b.getChannelData(1)
 const stimmen=starts.filter(k=>k.startsWith('ruf55'))
 ok(stimmen.join('|')===['ruf55/Wache/Ich kann nicht mehr zielen!','ruf55b/Streife/Meine Ohren!',
  'ruf55b/Wache/Hol mich hier raus!','ruf55/Streife/Ich zieh ihn zurück!',
  'ruf55/Wachleiter/Er ist in Deckung!','ruf55b/Wachleiter/Meine Jacke brennt!'].join('|'),'Stimmen und Stummschaltung')
 for(const art of farben55)ok(starts.includes('r55'+art+'0'),art)
 ok(starts.filter(k=>k.startsWith('r55dielen')).map(k=>k.at(-1)).join('')==='0213','Rotation')
 let peak=0,pcm=''
 for(let i=0;i<L.length;i++)for(const v of [L[i],R[i]]){
  peak=Math.max(peak,Math.abs(v))
  const n=Math.round(v*32767)
  pcm+=String.fromCharCode(n&255,n>>8&255)
 }
 const energie=(spur,t,d)=>spur.subarray(t*hz,(t+d)*hz).reduce((a,v)=>a+v*v,0)
 ok(energie(L,.16,.34)>energie(R,.16,.34)&&energie(R,.56,.34)>energie(L,.56,.34),'Panorama')
 const zeiten=[...plan.keys(),344,396].sort((a,b)=>a-b)
 for(const [i,n] of zeiten.entries())if(n!==530){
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
    print(f"{len(data['starts'])} Quellen, 27 Sekunden Stereo, Spitze {data['peak']:.3f}")
