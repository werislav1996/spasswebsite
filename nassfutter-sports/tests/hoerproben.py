"""Kurze Hörproben aus dem Web-Audio-Master aufnehmen. Benötigt Chrome und FFmpeg."""
import base64
import os
import subprocess
from pathlib import Path
from browser import page, run, errors, OUT, server, pw, browser

MIX = [
    ['bowling','lastStrike','pin'], ['tennis','net','net'], ['golf','putt','cup'],
    ['baseball','home','baseball'], ['boxing','rest','bell'], ['finale','ted','victory','duel30']
]
DUELS = [
    ['finale','diana','victory','duel10'], ['finale','lara','badge','duel21'],
    ['finale','martin','badge','duel03'], ['finale','ted','badge','duel32']
]

def record(name, scenes):
    data=page.evaluate("""async scenes=>{
      const bus=qa.audio,a=bus.announcer,ctx=bus.ctx,wait=ms=>new Promise(r=>setTimeout(r,ms))
      bus.silence()
      const target=ctx.createMediaStreamDestination()
      bus.master.disconnect()
      bus.master.connect(target)
      const output=new MediaRecorder(target.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:164000})
      const chunks=[]
      output.ondataavailable=e=>chunks.push(e.data)
      const ready=new Promise(resolve=>output.onstop=()=>{
        const reader=new FileReader()
        reader.onload=()=>resolve(reader.result.split(',')[1])
        reader.readAsDataURL(new Blob(chunks,{type:output.mimeType}))
      })
      await a.prepare(scenes[0][0])
      output.start()
      await wait(140)
      for(const [bank,key,fx,rival] of scenes){
        if(!await a.prepare(bank))throw Error(bank)
        if(fx==='pin') {
          for(let i=0;i<23;i++){bus.roll(i/45,10-i*.03,i*.8);await wait(70)}
          bus.roll(0,0);bus.play('firstPin')
        } else bus.play(fx)
        if(fx==='pin'){
          for(let i=0;i<4;i++){await wait(58+i*4); bus.play('pin',(i-2)/5)}
        }
        if(fx==='fieldCatch'){
          await wait(160);bus.play('relay');await wait(390);bus.play('fieldCatch');bus.play('cheer')
        }
        await wait(fx==='victory'?980:fx==='bell'?370:202)
        if(!await a.say(bank,key,{preview:true,brief:['net','putt'].includes(key),rival}))throw Error(key)
        await wait(1000*Math.max(.1,a.until-ctx.currentTime+.45))
      }
      await wait(270)
      output.stop()
      return ready
    }""",scenes)
    assert not errors, errors
    demo=OUT/(name+'.webm')
    demo.write_bytes(base64.b64decode(data))
    destination=Path(__file__).resolve().parents[1]/'previews'/(name+'.mp3')
    subprocess.run([os.environ.get('FFMPEG','ffmpeg'),'-y','-v','error','-i',str(demo),
                    '-ar','44100','-ac','2','-b:a','128k','-metadata','artist=Nassfutter Sports',
                    str(destination)],check=True)
    print(name,destination.stat().st_size,flush=True)

if __name__=='__main__':
    try:
        page.locator(".hero button").tap()
        page.wait_for_function("qa.audio.ctx?.state==='running'")
        run("qa.freeze()")
        page.wait_for_timeout(220)
        record('hoerprobe',MIX)
        record('duelle',DUELS)
    finally:
        browser.close()
        pw.stop()
        server.shutdown()
