"""B5. Zwei reale Spielpassagen je Qualitätsstufe mit warmem Browser.
Kein Diagnose-Shader, kein Auslesen von Pixeln und keine Video-Codierung.
"""
import argparse,gzip,importlib,json
from pathlib import Path
from playwright.sync_api import sync_playwright
film=importlib.import_module('swiss-luftfilm')
film.BRIDGE+="""
 window.bildlauf=async low=>{
  scale=low?.70:1;options.quality=low?'auto':'ultra';options.low=low;resize()
  let last=0,zeit=0
  const mess=[],cpu=[],calls=[]
  for(let j=0;j<36||index<480;j++){
   const now=await new Promise(requestAnimationFrame),beginn=performance.now()
   const delta=Math.max(0,(now-last)*.001)
   if(j>=36){
    zeit+=Math.min(delta,.10)
    while(zeit>=dt&&index<480){step(s,spur[index++],dt,ereignis);zeit-=dt}
    audio.update(s,Math.min(delta,.10))
    mess.push(now-last)
   }
   render(j<36?0:Math.min(delta,.10))
   if(j>=36){cpu.push(performance.now()-beginn);calls.push(renderer.info.render.calls)}
   last=now
  }
  const statistik=a=>{
   const b=a.slice().sort((x,y)=>x-y)
   return [.5,.95,.99].map(p=>b[Math.ceil(b.length*p)-1])
  }
  return {warm:36,low,bild:[gl.drawingBufferWidth,gl.drawingBufferHeight],detail:edition.kit.uniforms.details.value,
   von:startzeit,bis:s.sw.active,index,modus:s.mode,rahmen:statistik(mess),cpu:statistik(cpu),calls:statistik(calls),mess}
 }
"""
def main():
    p=argparse.ArgumentParser()
    p.add_argument('staende',type=Path)
    p.add_argument('v3',type=Path)
    p.add_argument('ordner',type=Path)
    opt=p.parse_args()
    opt.ordner.mkdir(exist_ok=True,parents=True)
    neu=film.GAME
    ergebnis={}
    with sync_playwright() as pw:
        chrome=pw.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--enable-gpu','--autoplay-policy=no-user-gesture-required'])
        for name,version in [('vorher',opt.v3),('nachher',neu)]:
            film.GAME=film.browser.GAME=version.resolve()
            web=film.server()
            try:
                pg=chrome.new_page(viewport={'width':1152,'height':648},device_scale_factor=1)
                film.laden(pg,'http://127.0.0.1:%d/fehldruck/'%web.server_port,opt.staende/'kai')
                pg.bring_to_front()
                for ort in ['kai','anflug']:
                    raw=(opt.staende/(ort+'-start.json')).read_text(encoding='utf8')
                    spur=json.loads(gzip.decompress((opt.staende/(ort+'.json.gz')).read_bytes()))
                    for low in [False,True]:
                        pg.evaluate('s=>spurStart(s)',raw)
                        pg.evaluate('i=>spurMehr(i)',spur)
                        q=pg.evaluate('low=>bildlauf(low)',low)
                        assert q['index']==480 and q['modus']=='play' and len(q['mess'])>=40
                        key=name+'-'+ort+('-tief' if low else '-hoch')
                        ergebnis[key]=q
                        print(key,q['bild'],len(q['mess']),q['rahmen'],q['cpu'],flush=True)
                        (opt.ordner/'bildzeiten.json').write_text(json.dumps(ergebnis,indent=1),encoding='utf8')
                pg.close()
            finally:web.shutdown()
        chrome.close()
if __name__=='__main__':main()
