"""Renderprüfung im isolierten Browser. Aufruf mit dem Zielordner für Prüfbilder."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

class Site(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=Path(__file__).resolve().parents[2],**kwargs)
    def log_message(self,*args):
        pass

server=ThreadingHTTPServer(('127.0.0.1',0),Site)
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/the-last-can/atelier'
with sync_playwright() as app:
    browser=app.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={"width":1240,"height":700})
    page.on('pageerror',lambda e:print(e))
    page.route(url,lambda route:route.fulfill(status=200,content_type='text/html',body="""<!doctype html><html><body style="margin:0;background:#142333"><canvas id="art" style="width:100vw;height:100vh;display:block"></canvas><div id="icons" style="display:flex;flex-wrap:wrap"></div></body></html>"""))
    page.goto(url)
    page.set_default_timeout(30000)
    page.evaluate("""async()=>{
      const {Renderer,icon,castReady}=await import('./renderer.js')
      const {create}=await import('./engine.js')
      const {spawn}=await import('./director.js')
      await castReady
      const r=new Renderer(art)
      window.scene=(map,level,menu=false,count=0)=>{
        const s=create({map,char:map%4})
        s.time=4;s.core.level=level
        if(level>1)s.buildings=[[-128,-64,7],[128,-64,2],[-128,64,5],[128,64,6],[-64,-128,17],[64,-128,13],[-64,128,0],[0,128,1],[64,128,0]].map(([x,y,type],i)=>({x,y,type,id:i+1,level:Math.min(4,level),hp:180,max:180,r:30,angle:i}))
        for(let i=0;i<count;i++){let a=i*2.399963,r=189+((i*67)%331);spawn(s,i%24,Math.cos(a)*r,Math.sin(a)*r,i%19===0)}
        if(count&&count<100)spawn(s,0,226,180,false,map+3)
        window.state=s
        r.draw(s,{}, {menu,t:4})
        window.r=r
      }
      window.sheet=(kind,n,sz,evolved=false)=>{
        art.style.display='none';icons.replaceChildren()
        for(let j=0;j<n;j++){
          const el=document.createElement('canvas');el.width=el.height=sz*2;el.style.width=el.style.height=sz+'px';icons.append(el)
          el.style.background=j%2?'#17344a':'#183040'
          icon(el,kind,j,{level:3,t:1,evolved})
        }
      }
    }""")
    for j in range(6):
        page.evaluate(f"scene({j},1)")
        page.screenshot(path=out/f"land-{j}.jpg",quality=92)
    page.evaluate("""()=>{
      scene(2,1)
      const points=[[0,0],[0,128],[244,-368],[-108,368],[368,144],[-368,-144],[576,448]]
      for(const [x,y] of points){
        const p=r.screen(x,y),q=r.world(p.x,p.y)
        if(Math.hypot(x-q.x,y-q.y)>.12)throw Error('Fehlerhafte Projektion '+x+','+y)
      }
      state.blizzard=true; state.time=69
      r.draw(state,{}, {overview:true})
    }""")
    page.screenshot(path=out/'schneesturm.jpg',quality=93)
    for hour in [0,48,122,233]:
        page.evaluate(f"scene(0,1);state.time={hour};r.draw(state,{{}},{{overview:true}})")
        page.screenshot(path=out/f'tageslicht-{hour}.jpg',quality=92)
    page.evaluate("""()=>{
      scene(0,3)
      Object.assign(state.hero,{x:-390,y:72,weapon:4,angle:Math.PI+.2,recoil:.13,anim:'fire'})
      state.fx.push({kind:'shot',hand:true,type:1,evolved:true,x:-370,y:73,
        originX:-390,originY:72,angle:.1,life:.1,maxLife:.14})
      r.draw(state,{quality:'high'})
    }""")
    page.screenshot(path=out/'bruecke.jpg',quality=94)
    page.evaluate('scene(0,5,true,24)')
    page.screenshot(path=out/'menu.jpg',quality=94)
    page.evaluate('scene(1,4,false,60)')
    page.screenshot(path=out/'battle.jpg',quality=94)
    page.evaluate("r.draw(state,{}, {build:true,ghost:{x:192,y:0,type:5,range:350,valid:true}})")
    page.screenshot(path=out/'build.jpg',quality=94)
    for kind,n,sz in [('hero',4,292),('building',18,160),('enemy',24,145),('boss',10,225),('weapon',24,145),('passive',80,95)]:
        page.evaluate(f"sheet('{kind}',{n},{sz})")
        page.locator('#icons').screenshot(path=out/f"{kind}.png")
    page.evaluate("sheet('weapon',24,145,true)")
    page.locator('#icons').screenshot(path=out/'evolved.png')
    page.evaluate("""async()=>{
      const {icon}=await import('./renderer.js')
      icons.replaceChildren()
      for(let j=0;j<4;j++){
        for(const anim of ['idle','greet','run','fire','reload','skill','win','loss']){
          const el=document.createElement('canvas');el.width=el.height=310
          el.style.width=el.style.height='155px';icons.append(el)
          el.style.background=j%2?'#17344a':'#203b4d'
          icon(el,'hero',j,{anim,t:.65,angle:anim==='fire'?-.19:.13})
        }
      }
    }""")
    page.locator('#icons').screenshot(path=out/'aktionen.png')
    # Touch drag and tap through the actual world canvas.
    mobile=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True)
    mobile.set_default_timeout(18000)
    errors=[]
    mobile.on('pageerror',lambda e:errors.append(str(e)))
    mobile.on('requestfailed',lambda r:print(r.failure,r.url,flush=True))
    mobile.on('console',lambda m:print(m.text,flush=True) if m.type=='error' else None)
    mobile.goto(url.removesuffix('atelier')+'index.html')
    assert not errors,errors
    def tap(cmd):
        mobile.locator('[data-do="'+cmd+'"]').first.tap()
    tap('home')
    mobile.wait_for_timeout(300)
    mobile.screenshot(path=out/'live-home.png')
    tap('crew')
    mobile.wait_for_timeout(300)
    mobile.screenshot(path=out/'live-crew.png')
    tap('maps')
    mobile.wait_for_timeout(300)
    mobile.screenshot(path=out/'live-maps.png')
    tap('launch')
    tap('build')
    mobile.wait_for_timeout(400)
    mobile.screenshot(path=out/'live-build.png')
    client=mobile.context.new_cdp_session(mobile)
    for name,x,y in [('touchStart',415,147),('touchMove',485,147),('touchMove',556,147),('touchEnd',0,0)]:
        client.send('Input.dispatchTouchEvent',{'type':name,'touchPoints':[] if name=='touchEnd' else [{'x':x,'y':y}]})
        mobile.wait_for_timeout(60)
    mobile.screenshot(path=out/'live-pan.png')
    assert not mobile.locator('[data-do="unselect"]').count(), 'Ziehen darf nicht auswählen.'
    mobile.touchscreen.tap(563,158)
    mobile.locator('[data-do="unselect"]').wait_for()
    mobile.screenshot(path=out/'live-select.png')
    assert not errors,errors
    print('Bauansicht 844 x 390: Verschieben und antippen OK')
    browser.close()
server.shutdown()
server.server_close()
