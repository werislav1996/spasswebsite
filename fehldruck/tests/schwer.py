"""Chrome mit realer Waffenauswahl und begrenzter Effektdarstellung im Übungshof."""
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from argparse import ArgumentParser
from playwright.sync_api import sync_playwright
import umbau
from umbau import Site, GAME, INIT, PAD

# Der Aufbau des Stresstests erzeugt ausschliesslich kosmetische Einschläge.
umbau.PROBE += """
window.zustand=()=>({motor:audio.stats().rotor,low:options.low,mobil:options.mobile})
window.druckprobe=()=>{
 const p=s.p
 for(let i=0;i<8;i++){
  const pos={x:p.x+(i%4-1.5)*1.9,y:p.y+.46+(i%3)*.1,z:p.z-6-i*.41}
  fx.event(s,{type:'boom',id:'quad',pos,ball:i<4?1.15:.4,klasse:i<4?3:2,mat:i%2?'wood':'metal'},
    {...options,mobile:true,low:true,flash:true,gore:'off'},()=>{})
 }
}
"""
def run(browser,url,width,height,dest):
    mobile=width<500 or height<500
    p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=mobile,has_touch=mobile)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(22000)
    p.add_init_script(INIT+PAD)
    p.goto(url)
    p.wait_for_selector('#swissman:visible',timeout=65000)
    (p.tap if mobile else p.click)('#practice')
    def wait(expr):
        p.wait_for_function('()=>{const v=readTest();return '+expr+'}')
    def pad(*buttons,frames=3):
        p.evaluate('o=>samplePad(o)',dict(buttons=buttons,frames=frames))
    def snap(key):
        if dest:
            dest.mkdir(parents=True,exist_ok=True)
            p.screenshot(path=dest/f'{key}-{width}.jpg',quality=89)
    wait("v.mode==='play'&&v.ready")
    if mobile:
        session=p.context.new_cdp_session(p)
        def hold(key,ms):
            b=p.locator('[data-key='+key+']').bounding_box()
            session.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=b['x']+b['width']/2,y=b['y']+b['height']/2)]))
            p.wait_for_timeout(ms)
            session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        def rad(id):
            hold('swap',360)
            p.wait_for_selector('#weaponWheel:visible')
            for _ in range(6):
                if p.locator('[data-weapon='+id+']').count():break
                p.tap('#waffengruppen [data-page="1"]')
            b=p.locator('[data-weapon='+id+'] text:first-of-type').bounding_box()
            p.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2)
            wait(f"v.gun.id==='{id}'&&v.ready")
        rad('gatling')
        p.tap('[data-key=alt]')
    else:
        p.mouse.wheel(0,-118)
        wait("v.gun.id==='gatling'&&v.ready")
        pad(5);pad()
    wait('v.gun.spin===1&&v.gun.motor&&zustand().motor')
    assert p.evaluate('readTest().gun.mag')==120
    snap('gatling')
    if mobile:hold('fire',540)
    else:pad(7,frames=14);pad()
    wait("v.gun.mag<120&&v.gun.temp>0")
    if mobile:
        p.tap('[data-key=alt]')
    else:
        p.keyboard.press('b')
    wait("!v.gun.motor&&!v.gun.spin&&!zustand().motor")
    if mobile:rad('quad')
    else:
        p.mouse.wheel(0,-118)
        wait("v.gun.id==='quad'&&v.ready")
    if mobile:p.tap('[data-key=alt]')
    else:p.keyboard.press('b')
    wait("v.gun.seek")
    snap('vierdruck')
    if mobile:p.tap('[data-key=alt]')
    else:pad(5);pad()
    wait("!v.gun.seek")
    if mobile:hold('fire',390)
    else:pad(7,frames=17);pad()
    wait("v.gun.mag===3&&v.gun.tube===1")
    assert p.evaluate('readTest().gun.tubes')==[False,True,True,True]
    if mobile:assert p.evaluate('zustand().mobil')
    data=p.evaluate("""async()=>{
      const a=readTest().resources,frames=[]
      for(let i=0;i<60;i++){
        if(i%15===0)druckprobe()
        frames.push(await new Promise(requestAnimationFrame))
      }
      const gaps=frames.slice(1).map((t,i)=>t-frames[i]).sort((a,b)=>a-b)
      return {median:gaps[29],p95:gaps[55],vor:a,nach:readTest().resources}
    }""")
    assert data['vor'][:2]==data['nach'][:2],data
    assert not errors, errors
    print(f"{width}×{height} Vorlauf, Feuer, Abschalten, Suchmodus, Einzelschuss und 4 × 8 Explosionen",data,flush=True)
    p.close()

if __name__=='__main__':
    cli=ArgumentParser()
    cli.add_argument('--shots',type=Path)
    args=cli.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as web,sync_playwright() as pw:
        Thread(target=web.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
        try:
            for w,h in [(1366,768),(844,390),(390,844)]:
                run(browser,f'http://127.0.0.1:{web.server_port}/fehldruck/',w,h,args.shots)
        finally:
            browser.close()
            web.shutdown()
