"""Rollenrufe und neue Kontaktquellen über Web Audio prüfen. Optional einen WAV-Pfad angeben."""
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
 const {rufe52}=await import('./audio/rufe52.js')
 okBank()
 function okBank(){if(Object.keys(rufe52).length!==45)throw Error('Rufbank')}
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
   if(/^(ruf52|r52)/.test(name))starts.push(name)
   else this.disconnect()
   return start.apply(this,args)
 }
 const a=createAudio()
 a.set({music:0,dialog:1,rufe52:1})
 ok(await a.unlock(),'Tonbank')
 const s=newGame(),e=s.enemies[0]
 Object.assign(s.p,{x:17,y:0,z:62,yaw:0})
 Object.assign(e,{x:15,y:0,z:58,yaw:Math.PI,hp:85,drillAbsent:false})
 s.mode='play'
 const at={x:15,y:1.12,z:58}
 const ruf=(wer,text)=>{
   Object.assign(wer,{...at,kind:'guard',hp:wer===e?21:57,ko:false,drillAbsent:false})
   a.voice('Wache',at,text,wer)
 }
 const streife=s.enemies[1],chef=s.enemies[16]
 const kontakt=(art,surface,speed=5)=>a.play('stuetze52',{...at,x:19},{art,surface,speed,target:e.id})
 const plan=new Map([
   [3,()=>ruf(e,'Mein Bein!')],
   [6,()=>ruf(streife,'Feuer!')], // laufenden Satz nicht verdrängen
   [22,()=>kontakt('hand','wood')],
   [29,()=>kontakt('moebel','metal')],
   [41,()=>ruf(streife,'Ich brauch Hilfe!')],
   [65,()=>kontakt('wand','concrete')],
   [71,()=>kontakt('gleiten','glass')],
   [89,()=>ruf(chef,'In Deckung!')],
   [107,()=>kontakt('teil','wet')],
   [119,()=>hilfe('hold')],
   [128,()=>hilfe('crawl')],
   [145,()=>ruf(e,'Ich muss hier weg!')],
   [173,()=>hilfe('spread')],
   [191,()=>ruf(streife,'Bleib stehen, ich lösch das!')],
   [232,()=>{a.set({rufe52:0});ruf(e,'Feuer!')}],
   [239,()=>{a.set({rufe52:1});ruf(e,'Ich verbinde mich!')}],
   [243,()=>{e.hp=0}],
   [246,()=>ok(!a.speaking(),'Ruf trotz Ausfall')]
 ])
 const hilfe=action=>a.play('hilfe51',at,{action,target:e.id})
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
 for(const name of ['hand','moebel','stahl','wand','glas','gleiten','teil','feucht','hold','crawl','spread'])
   ok(starts.filter(x=>x==='r52'+name).length===1,name+' '+starts)
 const gesprochen=starts.filter(x=>x.startsWith('ruf52/')).map(x=>x.slice(6))
 ok(gesprochen.join('|')===['Wache/Mein Bein!','Streife/Ich brauch Hilfe!','Wachleiter/In Deckung!',
   'Wache/Ich muss hier weg!','Streife/Bleib stehen, ich lösch das!','Wache/Ich verbinde mich!'].join('|'),gesprochen)
 let peak=0,pcm=''
 for(let i=0;i<L.length;i++)for(const v of [L[i],R[i]]){
   peak=Math.max(peak,Math.abs(v))
   const n=Math.round(v*32767)
   pcm+=String.fromCharCode(n&255,n>>8&255)
 }
 ok(peak>.05&&peak<.9,'Spitze '+peak)
 const energie=(spur,ab,bis)=>spur.subarray(ab*hz,bis*hz).reduce((a,v)=>a+v*v,0)
 for(const n of [3,22,29,41,65,71,89,107,119,128,145,173,191,239]){
   const t=n/20
   ok(energie(L,t,t+.3)+energie(R,t,t+.3)>.008,'Lücke bei '+t)
 }
 ok(energie(L,.2,.7)>energie(R,.2,.7)&&energie(L,1.1,1.39)<energie(R,1.1,1.39),'Panorama')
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
