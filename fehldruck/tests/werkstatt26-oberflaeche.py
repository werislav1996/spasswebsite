"""Farbpass in der Handkamera vergleichen. Optional mit Pfad zur Bildtafel."""
import sys
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def messen(page):
    return page.evaluate("""async()=>{
      const T=THREE,{createArms}=await import('./arms.js')
      const W=await import('./weapons.js')
      const rig=createArms({vorladen:false}),renderer=new T.WebGLRenderer({antialias:true})
      const width=480,height=256
      renderer.setSize(width,height)
      renderer.setClearColor(0xc9c4b8)
      const gl=renderer.getContext(),daten=new Uint8Array(width*height*4)
      const pixel=()=>{
       gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,daten)
       return daten.slice()
      }
      const result={}
      document.body.innerHTML=''
      document.body.style='margin:0;display:grid;grid-template-columns:repeat(3,480px)'
      for(const id of ['w1887','p08','g3','mg34','six12','harpoon','m95','hs10','gatling','bar']){
       const w=W.createWeapons(),g=w.slots[0]=W.makeGun(id)
       const s={t:5,p:{x:0,y:0,z:0,ground:true,speed:0,eye:1.65,pitch:0,yaw:0,hp:100},w}
       const zeigen=()=>{
        const img=document.createElement('img')
        img.src=renderer.domElement.toDataURL();document.body.appendChild(img)
       }
       function phase(patina){
        renderer.clear()
        w.patina=patina
        rig.render(renderer,s,0)
        return pixel()
       }
       W.updateWeapons(s,{inspect:true},0,()=>{})
       s.t+=w.inspect.duration*.43
       const neu=phase(0),calls=renderer.info.render.calls
       zeigen()
       const alt=phase(1)
       zeigen()
       if(calls!==renderer.info.render.calls)throw Error(id+' zusätzlicher Zeichenaufruf')
       const erneut=phase(0)
       let n=0
       for(let i=0;i<alt.length;i++){
        if(neu[i]!==erneut[i])throw Error(id+' Zustand nach Rückbau')
        if(Math.abs(neu[i]-alt[i])>5)n++
       }
       if(n<300)throw Error(id+' keine sichtbaren Gebrauchsspuren')
       result[id]=n
       s.t+=3
       delete w.inspect
       if(id!=='bar'){
        g.mag=0
        W.updateWeapons(s,{reload:true},.016,()=>{})
        if(w.reload)s.t+=w.reload.duration*.57
       }
       phase(.56);zeigen()
      }
      return result
    }""")


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(GAME.parent))) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'), headless=True,
                                   args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':1440,'height':2560})
        page.route('**/favicon.ico',lambda route:route.fulfill(status=204))
        page.on('console',lambda msg:print(msg.text) if msg.type=='error' else None)
        page.goto(f'http://127.0.0.1:{host.server_port}/fehldruck/ARSENAL100.md')
        page.add_script_tag(url='/assets/cast/three.min.js')
        print(messen(page))
        if len(sys.argv)>1:
            page.screenshot(path=sys.argv[1])
        browser.close()
