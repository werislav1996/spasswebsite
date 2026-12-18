"""Lokaler Test der Pakete im Web-Audio-Decoder und des Standard-Gamepad-Mappings."""
import json
import threading
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import browser as run

def exercise(p):
    p.locator('[data-go=accept]').click()
    p.locator('[data-go=cast]').first.click()
    p.wait_for_function("qa.booth.source?.buffer?.duration>0")
    p.wait_for_function("!qa.booth.reply && qa.booth.source?.buffer?.duration>0")
    p.locator('[data-go=home]').click()
    assert p.evaluate("!qa.booth.source")
    audio=p.evaluate("""async()=>{
      const {lines}=await import('./audio/lines.js');
      const {heroes,weapons}=await import('./combat/rules.js');
      const {levels}=await import('./levels/data.js');
      let count=0,seconds=0;
      for(const [category,pairs] of Object.entries(lines)){
        const pack=await (await fetch('./audio/voice/'+category+'.json')).json();
        const keys=[];
        for(const pair of pairs)for(const [i,t] of pair.entries()){
          const pool=t.includes('%hero')?heroes.map(h=>h.name):t.includes('%weapon')?weapons.map(w=>w.name):t.includes('%boss')?levels.map(l=>l.boss):[''];
          for(const name of pool)keys.push(i+t.replace(/%hero|%weapon|%boss/g,name));
        }
        if(keys.length!==Object.keys(pack).length)throw Error(category);
        for(let j=0;j<keys.length;j+=6)await Promise.all(keys.slice(j,j+6).map(async k=>{
          const b=await qa.sound.ctx.decodeAudioData(Uint8Array.from(atob(pack[k]),ch=>ch.charCodeAt(0)).buffer);
          if(b.duration<.3||!b.getChannelData(0).some(x=>Math.abs(x)>.025))throw Error(k);
          seconds+=b.duration;count++;
        }));
      }
      return {count,seconds,packs:Object.keys(lines).length};
    }""")
    p.evaluate("""()=>{
      window.pad={axes:[0,-1,0,0],buttons:Array.from({length:16},(_,i)=>({pressed:i===2}))};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
      qa.start({mode:'sandbox',level:0,hero:0});qa.play();
    }""")
    p.wait_for_function("qa.input.padZ===-1 && qa.input.down.get('gp2')==='light'")
    p.evaluate("pad.buttons[9].pressed=true")
    p.wait_for_function("qa.screen==='pause'")
    p.evaluate("pad.buttons[9].pressed=false")
    p.wait_for_function("!qa.input.start")
    p.evaluate("pad.buttons[9].pressed=true")
    p.wait_for_function("qa.screen==='play'")
    p.evaluate("window.pad=null")
    p.wait_for_function("!qa.input.padZ && !qa.input.down.has('gp2')")
    return dict(audio=audio,gamepad='Standardbelegung simuliert',errors=run.errors)

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(run.Static,directory=str(run.root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    run.url=f'http://127.0.0.1:{server.server_port}/spasswebsite/'
    try:
        with sync_playwright() as pw:
            chrome=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
            page=chrome.new_page()
            run.check(page)
            result=exercise(page)
            chrome.close()
            print(result)
            (run.out/'ton.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
            assert not run.errors
    finally:
        server.shutdown()
