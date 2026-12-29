"""Kontakt-, Fall- und Brandgeräusche über Web Audio prüfen. Optional einen WAV-Pfad angeben."""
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
 const {igniteTarget,brandtod}=await import('./wirkung.js')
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
   if(/^(flesh|plateHit|helmKontakt|kopfPlatz|sprengTreffer|atemStoss|abwehrRuf|igniteBody|koerperFall|metalStep|concreteStep|wetStep|stoffFeuer|stoffSchlag|ausglut)/.test(name))
     starts.push(name)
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
 const flamme={id:'flamer',serial:33}
 const plan=new Map([
   [4,()=>hit({})],
   [21,()=>hit({},'plate')],
   [37,()=>hit({zone:'head',head:true},null,11)],
   [51,()=>hit({zone:'head',head:true,kopfStufe:3,lethal:true})],
   [67,()=>hit({explosive:true,lethal:true})],
   [83,()=>a.play('punch',at,{surface:'concrete',fallSpeed:8})],
   [97,()=>a.play('punch',{...at,x:19},{surface:'metal',fallSpeed:8})],
   [111,()=>a.play('punch',at,{surface:'wet',fallSpeed:8})],
   [128,()=>igniteTarget(s,e,flamme,s.p,emit,at,'chest')],
   [136,()=>Object.assign(e.impact,{posture:'roll',rollUntil:s.t+.85})],
   [153,()=>{
     e.impact.posture='stand'
     e.glow={anchor:'chest',until:s.t+.39};delete e.burn
   }],
   [168,()=>{
     e.x=19;e.hp=0
     brandtod(s,e,'flamer',{thermal:true},'chest',{...at,x:19},emit)
   }]
 ])
 const frames=[...plan.keys(),...Array.from({length:130},(_,i)=>128+i)]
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
 for(const key of ['helmKontakt','kopfPlatz','sprengTreffer','atemStoss','abwehrRuf','metalStep','wetStep','concreteStep','plateHit'])
   ok(starts.filter(x=>x.startsWith(key)).length===1,key+' '+starts)
 for(const [key,n] of [['koerperFall',3],['stoffFeuer',2],['stoffSchlag',2],['ausglut',2]])
   ok(starts.filter(x=>x===key).length===n,key+' '+starts)
 let peak=0,pcm=''
 for(let i=0;i<L.length;i++)for(const v of [L[i],R[i]]){
   peak=Math.max(peak,Math.abs(v))
   const n=Math.round(v*32767)
   pcm+=String.fromCharCode(n&255,n>>8&255)
 }
 ok(peak>.05&&peak<.9,'Spitze '+peak)
 const energie=(spur,ab,bis)=>spur.subarray(ab*hz,bis*hz).reduce((a,v)=>a+v*v,0)
 for(const n of [4,21,37,51,67,83,97,111,128,168,210,230]){
   const t=n/20
   ok(energie(L,t,t+.3)+energie(R,t,t+.3)>.008,'Lücke bei '+t)
 }
 ok(energie(L,.2,.7)>energie(R,.2,.7)&&energie(L,9,10)<energie(R,9,10),'Panorama')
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
