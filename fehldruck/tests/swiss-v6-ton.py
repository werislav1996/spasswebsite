"""Web Audio im lokalen Spiel. Hördateien aus den im Schritt wirklich gestarteten
Puffern und Nahfeldparametern, getrennt vor Raumhall und Summenkompressor.
Aufruf nach swiss-v6-flug.mjs mit den gespeicherten Erfassungsfenstern.
"""
from pathlib import Path
from importlib import import_module
import base64
import sys
import wave
from playwright.sync_api import sync_playwright

film=import_module('swiss-luftfilm')
proben=Path(sys.argv[1])
ziel=Path(sys.argv[2])
ziel.mkdir(exist_ok=True,parents=True)
messen="""
const namen=new WeakMap(),folge=new WeakMap(),start=AudioBufferSourceNode.prototype.start,
 verbinde=AudioNode.prototype.connect,eintragen=Map.prototype.set,stop=AudioBufferSourceNode.prototype.stop
window.klang=[]
Map.prototype.set=function(k,v){
 if(v instanceof AudioBuffer)namen.set(v,k)
 return eintragen.call(this,k,v)
}
AudioNode.prototype.connect=function(n,...a){
 folge.set(this,n)
 return verbinde.call(this,n,...a)
}
AudioBufferSourceNode.prototype.stop=function(...a){
 this.ende=true
 return stop.apply(this,a)
}
AudioBufferSourceNode.prototype.start=function(zeit,ab,dauer){
 const q={zeit,ab,dauer,id:namen.get(this.buffer),src:this,pan:0,rate:this.playbackRate.value}
 for(let n=folge.get(this);n;n=folge.get(n)){
  if(n instanceof StereoPannerNode)q.pan=n.pan.value
  if(n instanceof BiquadFilterNode)q.filter=n.frequency.value
  if(n instanceof GainNode){q.gain=n.gain.value;break}
 }
 klang.push(q)
 return start.apply(this,arguments)
}
"""
film.BRIDGE+="""
window.nahfeld=async()=>{
 if(!await audio.unlock())throw Error('Kein Audiokontext')
 const sequenz=[],material=['concrete','asphalt','wood','tile','earth','snow','metal','grate']
 let t=0
 audio.reset()
 for(const art of material){
  let vorher=null
  for(let i=0;i<5;i++){
   klang.length=0
   audio.play('step',null,{surface:art,own:true,sprint:true})
   const [sohle,zeug]=klang
   if(!sohle?.id.startsWith(art+'Step')||vorher===sohle.id||sohle.pan*(i%2?-1:1)*(material.indexOf(art)%2?-1:1)<=0||
      !zeug?.id.startsWith('gear')||Math.abs(zeug.gain-.157)>.001)throw Error(art+' '+klang.map(x=>x.id))
   vorher=sohle.id
   for(const q of klang)sequenz.push({...q,beginn:t+q.zeit-sohle.zeit})
   t+=.34
   // Die Testuhr läuft schneller als die Audiouhr. Stimmen auslaufen lassen.
   await new Promise(r=>setTimeout(r,84))
  }
  t+=.25
 }
 for(const quiet of [false,true]){
  klang.length=0
  audio.play('step',null,{surface:'metal',own:true,sprint:quiet,quiet})
  if(klang.length!==1)throw Error('Gurt im Gehen oder Schleichen')
 }
 async function tonspur(wahl){
  const ctx=new OfflineAudioContext(2,Math.ceil((t+.5)*32000),32000)
  for(const q of sequenz){
   const gurt=q.id.startsWith('gear')
   if(wahl===0&&gurt||wahl===1&&!gurt)continue
   const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
   src.buffer=q.src.buffer;src.playbackRate.value=q.rate;gain.gain.value=q.gain;pan.pan.value=q.pan
   let a=src
   if(q.filter){const f=ctx.createBiquadFilter();f.type='lowpass';f.Q.value=-2;f.frequency.value=q.filter;a=a.connect(f)}
   a.connect(pan).connect(gain).connect(ctx.destination)
   src.start(q.beginn,q.ab,q.dauer)
  }
  const out=await ctx.startRendering(),pcm=new Int16Array(out.length*2)
  for(let k=0;k<2;k++){
   const daten=out.getChannelData(k)
   for(let i=0;i<daten.length;i++)pcm[i*2+k]=Math.round(32767*Math.min(.999,Math.max(-.999,daten[i])))
  }
  const raw=new Uint8Array(pcm.buffer)
  let b=''
  for(let i=0;i<raw.length;i+=16384)b+=String.fromCharCode(...raw.subarray(i,i+16384))
  return btoa(b)
 }
 const ergebnis=[]
 for(let j=0;j<3;j++)ergebnis.push(await tonspur(j))
 audio.reset();sequenz.length=0;t=.12
 const {select:waehlen,makeGun:neueWaffe,updateWeapons:weiter}=await import('./weapons.js')
 const q=fresh('swiss05')
 for(const id of ['mp5','akm','m82','pistol']){
  const slot=id==='pistol'?0:q.w.slot===1?2:1
  if(slot)q.w.slots[slot]=neueWaffe(id)
  waehlen(q.w,slot,q.t)
  for(let i=0;i<144;i++){
   q.t+=dt;weiter(q,{},dt,e=>{
    if(e.type!=='mechanic')return
    klang.length=0;audio.mechanic(e)
    for(const k of klang)sequenz.push({...k,beginn:t+e.time})
   })
  }
 }
 if(sequenz.length!==12||sequenz.some(q=>!/^(riemen|fassen|anlage)/.test(q.id)))throw Error(sequenz.map(q=>q.id).join())
 t=q.t+.4;ergebnis.push(await tonspur(2))
 return ergebnis
}
window.abwehrProbe=async()=>{
 await audio.unlock()
 audio.reset();klang.length=0;audio.update(s,.02)
 const a=fahrzeug(s).flugschutz,anzahl=a.vorrat
 const kurz=klang.find(k=>k.id==='erfassung')
 if(!kurz)throw Error('Kein Warnton')
 const t=s.t
 audio.pause()
 if(!kurz.src.ende||s.t!==t)throw Error('Warnpause')
 audio.pause(false);await audio.unlock();audio.update(s,.02)
 klang.length=0
 let j=0
 while(!a.flug.length&&j++<500)step(s,{},dt,emit)
 audio.update(s,.02);render(.02)
 if(!a.flug.length||!klang.some(x=>x.id==='raketenstart'))throw Error('Kein Start')
 if(document.getElementById('anflug').hidden)throw Error('Keine Warnung')
 return {anzahl,zeit:s.t-t}
}
window.feuerprobe=async(rotor)=>{
 await audio.unlock();audio.reset();klang.length=0
 const start=audio.stats(),zeiten=[]
 let schuesse=0
 const t0=s.t
 for(let j=0;j<38;j++){
  const u=performance.now()
  for(let n=0;n<4;n++){
   step(s,{pressed:j===1&&n===0,fire:j>0},dt,e=>{
    if(e.type==='shot'&&e.bord)schuesse++
    emit(e)
   })
  }
  audio.update(s,1/30);render(1/30)
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  if(j>=3)zeiten.push(performance.now()-u)
  await new Promise(r=>setTimeout(r,Math.max(0,33-(performance.now()-u))))
 }
 zeiten.sort((a,b)=>a-b)
 const a=audio.stats()
 const hoerbar=klang.some(q=>q.id==='rotor'&&q.src.loop&&q.rate>1)
 if(rotor&&!hoerbar)throw Error('Trupp ohne Rotor')
 if(!schuesse)throw Error('Bordwaffe stumm')
 return {ms:zeiten[17],p90:zeiten[31],schuesse,dauer:s.t-t0,spitze:a.highWater,
   verworfen:a.dropped-start.dropped,ersetzt:a.stolen-start.stolen,rotor:hoerbar,gl:gl.getError()}
}
window.abgewehrt=()=>{
 eingabetest(5);audio.update(s,.02)
 const a=fahrzeug(s).flugschutz
 if(!klang.some(x=>x.id==='flares')||a.flug.length||!document.getElementById('anflug').hidden)throw Error('Abwehr')
 const reserve=a.vorrat
 // Stressprobe im selben Audioblock, anschliessend echte Vorwarnung anfordern.
 audio.reset()
 for(let j=0;j<40;j++)audio.shot('lmg')
 const vorher=audio.stats()
 klang.length=0
 if(!audio.play('raketenstart')||!audio.play('flares'))throw Error('Priorität')
 const nach=audio.stats()
 return {reserve,vorher:vorher.active,nachher:nach.active,verworfen:nach.dropped-vorher.dropped,starts:klang.map(x=>x.id)}
}
"""
with film.server() as web,sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--mute-audio','--autoplay-policy=no-user-gesture-required'])
    try:
        for w,h,touch in [(1366,768,False),(844,390,True)]:
            p=b.new_page(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch)
            p.add_init_script(messen)
            fehler=[]
            p.on('pageerror',lambda e:fehler.append(str(e)))
            film.laden(p,f'http://127.0.0.1:{web.server_port}/fehldruck/',proben/'lock-6')
            if not touch:
                for name,data in zip(['Sohlen','Gurt','Sprint','Waffenwechsel'],p.evaluate('nahfeld()')):
                    pcm=base64.b64decode(data)
                    with wave.open(str(ziel/(name+'.wav')),'wb') as out:
                        out.setparams((2,2,32000,0,'NONE','NONE'))
                        out.writeframes(pcm)
                    print(name,len(pcm)//4,'Frames',flush=True)
            for nr in [6,9,10]:
                raw=(proben/f'lock-{nr}-start.json').read_text(encoding='utf8')
                p.evaluate('raw=>spurStart(raw)',raw)
                erste=p.evaluate('abwehrProbe()')
                p.screenshot(path=ziel/f'Warnung-{w}-{nr}.jpg',quality=93)
                if touch:p.tap('#abwehr')
                else:p.keyboard.press('g')
                letzte=p.evaluate('abgewehrt()')
                assert letzte['reserve']==erste['anzahl']-1 and letzte['verworfen']==0
                assert not fehler,fehler
                print(w,nr,erste,letzte,flush=True)
            for name in ['anflug-6-start','anflug-9-start','anflug-10-start','10-normal1-helimeldung']:
                datei=proben/(name+'.json')
                if name.endswith('helimeldung') and not datei.exists():continue
                p.evaluate('raw=>spurStart(raw)',datei.read_text(encoding='utf8'))
                last=p.evaluate('r=>feuerprobe(r)',name.endswith('helimeldung'))
                print('Feuer',w,name,last,flush=True)
                assert last['gl']==0 and not fehler,fehler
                p.screenshot(path=ziel/f'Feuer-{w}-{name}.jpg',quality=91)
            p.close()
    finally:
        b.close()
        web.shutdown()
