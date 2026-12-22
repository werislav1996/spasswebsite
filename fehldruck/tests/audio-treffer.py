"""Hörprobe über den echten Web-Audio-Graphen. Benötigt Chrome, Playwright und NumPy."""
from pathlib import Path
from threading import Thread
import argparse
import base64
import http.server
import wave

import numpy as np
from playwright.sync_api import sync_playwright


GAME = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("vorher", type=Path, help="Ordner fehldruck des Vergleichsstands")
parser.add_argument("--ausgabe", type=Path, default=GAME / "previews/werksschutz")
args = parser.parse_args()
roots = {"alt": args.vorher.resolve(), "neu": GAME}
rate = 32000
stems = ["Lauf", "Raum", "Hülse Beton", "Hülse Stahl", "Letzte", "Kamera",
         "Torso", "Ohne Weste", "Arm", "Kopf", "Platte", "Schild", "Holz", "Stahl"]
mixes = ["Torso", "Arm", "Kopf", "Platte", "Schild", "Holz", "Stahl", "Rotation", "MP", "Fokus"]
scenes = stems + ["Mix " + key for key in mixes]


class Host(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path == "/":
            self.send_response(200)
            self.send_header("Content-Type", "text/html")
            self.end_headers()
            self.wfile.write(b"<link rel=icon href=data:,>")
        else:
            super().do_GET()

    def translate_path(self, path):
        version, _, name = path.lstrip("/").partition("/")
        root = roots.get(version)
        if root:
            file = (root / name).resolve()
            if file.is_relative_to(root):
                return str(file)
        return str(GAME / "missing")


# Jede Aufnahme hat einen eigenen Abschnitt im selben OfflineAudioContext.
# Zwischen den Abschnitten räumt das Spiel den vorherigen Graphen auf.
render = r"""async ({base,scenes,phone,rate})=>{
 const [{createAudio},{newGame},{shot,fly},{eyes},{GUNS},{worldInput}]=await Promise.all(
   ['audio','mission','combat','space','weapons','fokus'].map(k=>import('/'+base+'/'+k+'.js')))
 const labels=new WeakMap(),edges=new WeakMap(),save=Map.prototype.set,
       start=AudioBufferSourceNode.prototype.start,connect=AudioNode.prototype.connect
 let ctx,offset=0,record=false,voices=[]
 Map.prototype.set=function(k,v){
   if(v instanceof AudioBuffer)labels.set(v,k)
   return save.call(this,k,v)
 }
 AudioNode.prototype.connect=function(n,...args){
   if(!edges.has(this))edges.set(this,[])
   edges.get(this).push(n)
   return connect.call(this,n,...args)
 }
 AudioBufferSourceNode.prototype.start=function(t,...args){
   if(!record){this.disconnect();return start.call(this,t,...args)}
   let g=this
   while(g&&!(g instanceof GainNode))g=edges.get(g)?.[0]
   voices.push({name:labels.get(this.buffer),when:t,g,src:this})
   return start.call(this,t,...args)
 }
 const span=1.024
 window.AudioContext=class extends OfflineAudioContext {
   constructor(){super(phone?1:2,Math.round(span*rate*scenes.length),rate);ctx=this}
   get state(){return 'running'}
   get currentTime(){return super.currentTime+offset}
   async resume(){}
 }
 const a=createAudio()
 a.set({phoneMix:phone,music:0})
 if(!await a.unlock())throw Error('Tonbank')
 const marks=scenes.map((_,i)=>i?ctx.suspend(span*i):null)
 const report=[]
 let output
 for(const [i,title] of scenes.entries()){
   if(i)await marks[i]
   offset=0;record=false;voices=[];a.reset()
   const mix=title.startsWith('Mix '),key=title.replace(/^Mix /,'')
   const plate=key==='Platte',shield=key==='Schild',focus=key==='Fokus'
   const s=newGame(plate||shield||key==='Ohne Weste'?false:'combat')
   const id=key==='Rotation'?'rotation':key==='MP'?'mp':'pistol',gun=GUNS[id]
   const e=s.enemies[plate?8:0],dx=key==='Arm'?.29:0,r=key==='Kopf'?.245:.36
   const y=key==='Kopf'?1.68:1.1,at={x:17,y,z:57}
   Object.assign(s.p,{x:17,y:0,z:65,yaw:0,pitch:Math.atan2(y-1.65,8)})
   Object.assign(e,{x:17-dx,y:0,z:57-(shield?.613:Math.sqrt(r*r-dx*dx)),yaw:Math.PI,
                    shield:shield?[1,1]:null,hp:500,onCall:false})
   s.t=s.uiTime=8;s.stage=e.group;s.flags.call=s.flags.shot=true;s.vanAt=0
   if(focus)worldInput(s,{slowPress:true},1/120,()=>{})
   a.update(s,.016)
   const trace=[],emit=event=>{
     if(event.type==='shot'&&mix)a.shot(id,false,null,s.t,null,false,null,'normal','R')
     if(event.type==='sound')a.play(event.name,event.pos,event.detail)
     if(event.type==='blood')trace.push(event.zone)
   }
   record=true
   if(key==='Lauf'||key==='Raum'){
     a.shot('pistol',false,null,s.t,null,false,null,'normal','R')
     // Erster Ausgang der Direktstimme zum Ohr, zweiter zur Faltung.
     // Die zusätzlichen gerichteten Raumantworten sind eigene Quellen.
     const [direct,...early]=voices,targets=edges.get(direct.g)
     if(targets.length!==2||!early.length)throw Error('Hallwege')
     direct.g.disconnect(targets[key==='Lauf'?1:0])
     if(key==='Lauf')for(const v of early)v.src.stop(ctx.currentTime)
   }else if(key.startsWith('Hülse'))a.play('shell',[17.8,0,65],key.endsWith('Stahl')?'metal':'concrete')
   else if(key==='Kamera'||key==='Letzte')a.play(key==='Kamera'?'camera':'last')
   else{
     const count=id==='rotation'?3:id==='mp'?5:1
     for(let j=0;j<count;j++){
       offset=j*gun.rate;s.t=8+offset
       if(key==='Holz'||key==='Stahl'){
         if(mix)a.shot(id,false,null,s.t,null,false,null,'normal','R')
         a.play(key==='Holz'?'wood':'metal',at)
       }else{
         shot(s,{type:'shot',id,origin:eyes(s.p),seed:354+j,serial:j+1,range:gun.range,
          damage:gun.damage,hand:'R',pellets:gun.pellets,spread:id==='pistol'?0:gun.spread,
          yaw:s.p.yaw,pitch:s.p.pitch},emit)
         if(focus){
           if(trace.length||!s.projectiles.length)throw Error('Kontakt vor Flug')
           for(let n=1;n<=12&&s.projectiles.length;n++){
             offset=n/120;s.t=8+offset*.4;fly(s,.4/120,emit,1/120)
           }
         }
       }
       // Reproduzierbarer Aufprall einer Hülse unabhängig von der Bildrate.
       if(mix){offset=j*gun.rate+.36;a.play('shell',[17.8,0,65],'concrete')}
     }
   }
   if(!voices.length||e.hp<=0)throw Error('Aufnahme '+title+' '+e.hp)
   const names=voices.map(v=>v.name)
   if(['Torso','Ohne Weste','Arm','Kopf','Platte','Fokus'].includes(key)){
     const zone=key==='Kopf'?'head':key==='Arm'?'arm':'torso'
     if(trace[0]!==zone)throw Error('Zone '+title+' '+trace)
   }
   if(shield&&trace.length)throw Error('Schild durchdrungen')
   if(['Rotation','MP'].includes(key)&&trace.length<2)throw Error('Feuerfolge '+title+' '+trace)
   report.push({title,names,trace,ms:voices.map(v=>Math.round((v.when-i*span)*1000))})
   if(i)await OfflineAudioContext.prototype.resume.call(ctx)
   else output=ctx.startRendering()
 }
 const b=await output,p=new Int16Array(b.length*b.numberOfChannels)
 for(let k=0;k<b.numberOfChannels;k++)b.getChannelData(k).forEach((v,j)=>p[j*b.numberOfChannels+k]=Math.round(v*32767))
 const bytes=new Uint8Array(p.buffer)
 let str=''
 for(let j=0;j<bytes.length;j+=8192)str+=String.fromCharCode(...bytes.subarray(j,j+8192))
 return {report,wav:btoa(str)}
}"""


def record(browser, port, version, phone):
    page = browser.new_page()
    page.goto(f"http://127.0.0.1:{port}/")
    result = page.evaluate(render, dict(base=version, scenes=scenes, phone=phone, rate=rate))
    page.close()
    channels = 1 if phone else 2
    pcm = np.frombuffer(base64.b64decode(result["wav"]), "<i2").reshape(len(scenes), -1, channels) / 32768
    assert np.max(np.abs(pcm)) < .97
    assert np.all(np.sqrt(np.mean(pcm**2, axis=(1, 2))) > .0001)
    return dict(zip(scenes, pcm)), result["report"]


def rms(x):
    return np.sqrt(np.mean(x**2))


def db(x):
    return 20*np.log10(max(1e-8, x))


def compare(version, pcm, report):
    print(version, "· unbearbeiteter Ausgang · RMS dBFS · Energie oberhalb 2 kHz · Quellen / ms")
    for name, row in zip(scenes, report):
        x = pcm[name]
        power = abs(np.fft.rfft(x, axis=0))**2
        high = power[np.fft.rfftfreq(len(x), 1/rate) >= 2000].sum()/power.sum()
        print(f"{name:<14} {db(rms(x)):5.1f} {high*100:5.1f} %", *zip(row["names"], row["ms"]))


def excerpt(pair, duration):
    parts = np.array([x[:round(duration*rate)] for x in pair])
    fade = round(.03*rate)
    parts[:, -fade:] *= np.linspace(1, 0, fade)[None, :, None]
    parts /= np.array([rms(x) for x in parts])[:, None, None]
    parts *= min(.045, .83 / np.max(abs(parts)))
    assert abs(db(rms(parts[0]))-db(rms(parts[1]))) < .01
    silence = np.zeros((round(.10*rate), parts.shape[2]))
    return np.concatenate([parts[0], silence, parts[1], silence, silence])


def save(file, parts):
    x = np.concatenate(parts)
    with wave.open(str(file), "wb") as output:
        output.setparams((x.shape[1], 2, rate, 0, "NONE", "not compressed"))
        output.writeframes(np.rint(32767*x).astype("<i2").tobytes())


args.ausgabe.mkdir(parents=True, exist_ok=True)
with http.server.ThreadingHTTPServer(("127.0.0.1", 0), Host) as host, sync_playwright() as pw:
    Thread(target=host.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(channel="chrome", headless=True)
    print("Chrome", browser.version)
    for phone, label in [(False, "kopfhoerer"), (True, "telefon")]:
        print(label)
        recordings = []
        for version in roots:
            bank, report = record(browser, host.server_port, version, phone)
            compare(version, bank, report)
            recordings.append(bank)
        save(args.ausgabe / f"treffer-{label}.wav", [
            excerpt([x["Mix "+key] for x in recordings], .94 if key in ["Rotation", "MP"] else .76)
            for key in mixes])
        if not phone:
            save(args.ausgabe / "treffer-einzeln.wav", [
                excerpt([x[key] for x in recordings], .49) for key in stems])
    browser.close()
    host.shutdown()
