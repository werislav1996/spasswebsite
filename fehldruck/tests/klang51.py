"""Reaktionen, Rettung und lose Ausrüstung über Web Audio prüfen. Optional einen WAV-Pfad angeben."""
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
 const {trefferKlang}=await import('./trefferklang.js')
 const ok=(x,m)=>{if(!x)throw Error(m)}
 const hz=32000,namen=new WeakMap(),starts=[],dauer=13
 let ctx
 window.AudioContext=class extends OfflineAudioContext{
   constructor(){super(2,hz*dauer,hz);ctx=this}
   get state(){return 'running'}
   async resume(){}
 }
 // Nur die Kontaktquellen aufzeichnen, keine Hintergrundatmosphäre.
 const set=Map.prototype.set,start=AudioBufferSourceNode.prototype.start
 Map.prototype.set=function(k,v){
   if(v instanceof AudioBuffer)namen.set(v,k)
   return set.call(this,k,v)
 }
 AudioBufferSourceNode.prototype.start=function(...args){
   const name=namen.get(this.buffer)
   if(/^r51/.test(name))starts.push(name)
   else this.disconnect()
   return start.apply(this,args)
 }
 const a=createAudio()
 a.set({music:0,dialog:0})
 ok(await a.unlock(),'Tonbank')
 const s=newGame('combat'),e=s.enemies[0]
 Object.assign(s.p,{x:17,y:0,z:62,yaw:0})
 Object.assign(e,{x:15,y:0,z:58,yaw:Math.PI,hp:85,drillAbsent:false})
 s.mode='play'
 const at={x:15,y:1.12,z:58}
 const emit=q=>{if(q.type==='sound')a.play(q.name,q.pos,q.detail)}
 const hit=(info,material,wert=37)=>trefferKlang(emit,e,{},{at,zone:'torso',distance:5,weight:.78,...info},wert,material?11:wert,material)
 const hilfe=action=>a.play('hilfe51',at,{action,target:e.id})
 const teil=(art,x=15)=>a.play('teilFall',{...at,x},{art,teilSpeed:5,surface:'concrete'})
 const plan=new Map([
   [4,()=>hit({detail:'hand',zone:'arm'})],
   [17,()=>teil('tasche')],
   [23,()=>teil('magazin',19)],
   [35,()=>hit({detail:'knee',zone:'leg'})],
   [46,()=>teil('platte')],
   [51,()=>teil('splitter')],
   [54,()=>a.play('anprall51',at,{art:'kante',surface:'wood',speed:6})],
   [66,()=>hilfe('help')],
   [84,()=>hilfe('treat')],
   [90,()=>hilfe('bandaged')],
   [98,()=>hit({detail:'abdomen'})],
   [111,()=>a.play('nachstoss',at,{weight:1})],
   [117,()=>a.play('anprall51',at,{art:'wand',surface:'concrete',speed:8})],
   [130,()=>hilfe('shock')],
   [141,()=>hilfe('quench')],
   [155,()=>hilfe('doused')],
   [167,()=>{a.set({schmerz:0});hilfe('panic');hit({detail:'back'});e.hp=25;e.blut51={}}],
   [175,()=>{a.set({schmerz:.9});e.rescuedBy=2}],
   [183,()=>{e.x+=.65}],
   [195,()=>{delete e.rescuedBy;e.impact={posture:'crawl'};e.x+=.42}],
   [200,()=>{delete e.impact;e.x=19}],
   [235,()=>hilfe('panic')]
 ])
 const frames=Array.from({length:258},(_,i)=>i+1)
 const zeiten=[...new Set(frames)].sort((a,b)=>a-b)
 const stops=zeiten.map(n=>ctx.suspend(n/20))
 const output=ctx.startRendering()
 for(const [i,n] of zeiten.entries()){
   await stops[i]
   s.t=8+n/20
   a.update(s,.05)
   plan.get(n)?.()
   ok(a.stats().koerperbrand<=1,'Doppelte Quelle')
   await OfflineAudioContext.prototype.resume.call(ctx)
 }
 const b=await output,L=b.getChannelData(0),R=b.getChannelData(1)
 for(const [key,n] of Object.entries({stoff:3,arm:1,bein:1,magazin:1,platte:1,tasche:1,splitter:1,holz:1,
   wand:1,ruf:2,schreck:1,verband:1,verschluss:1,bauch:1,nach:1,loeschen:1,nass:1,riemen:1,ziehen:1,knie:1,atem:1}))
   ok(starts.filter(x=>x.startsWith('r51'+key)).length===n,key+' '+starts)
 let peak=0,pcm=''
 for(let i=0;i<L.length;i++)for(const v of [L[i],R[i]]){
   peak=Math.max(peak,Math.abs(v))
   const n=Math.round(v*32767)
   pcm+=String.fromCharCode(n&255,n>>8&255)
 }
 ok(peak>.05&&peak<.9,'Spitze '+peak)
 const energie=(spur,ab,bis)=>spur.subarray(ab*hz,bis*hz).reduce((a,v)=>a+v*v,0)
 for(const n of [4,17,23,35,46,51,54,66,84,90,98,111,117,130,141,155,167,183,195,235]){
   const t=n/20
   ok(energie(L,t,t+.3)+energie(R,t,t+.3)>.008,'Lücke bei '+t)
 }
 ok(energie(L,.2,.7)>energie(R,.2,.7)&&energie(L,1.15,1.44)<energie(R,1.15,1.44),'Panorama')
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
    print(f"{len(data['starts'])} Quellen, 13 Sekunden Stereo, Spitze {data['peak']:.3f}")
