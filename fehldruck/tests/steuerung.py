"""Zwei emulierte CDP-Finger, Tastatur, Standardpad und simulierte Gyroskopfreigabe.
Nur der Testserver ersetzt den Bildtakt durch kontrolliertes Weiterschalten.
"""
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME, Run
from bedienung7 import PAD

CHECK = """
window.steuerung={
 start(slide=false){
  begin(newGame(false,'tower'),false)
  for(const guard of s.enemies)guard.stun=20
  if(!slide)Object.assign(s.p,{x:25.8,y:10,z:5.9,yaw:Math.PI})
  pad.poll(performance.now());resize();render(0)
 },
 tick(n){
  pad.poll(performance.now())
  for(let k=0;k<n;k++)step(s,pad.merge(controls.sample(Infinity),s,dt),dt,emit)
  previous=null;lag=dt;render(n*dt)
  return {kind:s.p.motion?.kind,x:s.p.x,ground:s.p.ground,speed:s.p.speed,yaw:s.p.yaw,
   glass:!!s.damage['sprung-20'],mode:s.mode,crouch:s.p.crouch,energy:s.energy,
   aim:s.w.aim,fov:camera.fov,shots:s.stats.shots}
 },
 pad(axes,buttons){
  virtualPad.axes=[...axes,0,0]
  virtualPad.buttons.forEach((v,n)=>{v.pressed=buttons.includes(n);v.value=+v.pressed})
 }
}
"""
class Site(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':return super().do_GET()
        src=(GAME/'main.js').read_text(encoding='utf8')
        data=src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',CHECK+'\n resize();menu()').encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)

def check(browser,url,mobile):
    r=Run(browser,url,mobile,None)
    p=r.page
    p.add_init_script(PAD+"""
     window.requests=0
     window.DeviceMotionEvent=class {
       static async requestPermission(){return ++requests===1?'denied':'granted'}
     }
     window.rotateTest=()=>{
      const e=new Event('devicemotion')
      Object.defineProperty(e,'rotationRate',{value:{beta:21,gamma:37}})
      dispatchEvent(e)
     }
    """)
    p.goto(url+'/fehldruck/?spieltest=1')
    r.menu()
    r.click('#options')
    assert p.evaluate('requests')==0
    r.click('#gyro')
    assert p.evaluate('requests')==1 and 'Keine Sensorfreigabe' in p.text_content('#gyro')
    r.click('#gyro')
    assert p.evaluate('requests')==2 and p.get_attribute('#gyro','aria-pressed')=='true'
    p.evaluate("""()=>{for(const [id,v] of [['sensitivity',.7],['aimSensitivity',1.2],['fov',74],['dive','taste']]){
     const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('input'))
    }}""")
    assert p.evaluate("JSON.parse(localStorage.getItem('nassfutter.fehldruck.options.v1')).fov") == 74
    r.click('#close')
    tick=lambda n:p.evaluate('n=>steuerung.tick(n)',n)
    reset=lambda:p.evaluate('steuerung.start()')
    reset()
    if mobile:
        for w,h in [(844,390),(390,844)]:
            p.set_viewport_size(dict(width=w,height=h))
            r.width,r.height=w,h
            p.evaluate("()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))")
            reset()
            assert abs(tick(1)['fov']-(91 if w<h else 74))<.01
            start=(76,round(h*.68))
            for slide in [False,True]:
                p.evaluate('slide=>steuerung.start(slide)',slide)
                r.fingers('Start',start)
                dest=(76,start[1]-91) if slide else (171,start[1])
                r.fingers('Move',dest)
                speed=tick(25 if slide else 1)
                if slide:assert speed['speed']>4.6,speed
                r.fingers('Start',dest,r.center('[data-key=crouch]' if slide else '[data-key=jump]'))
                state=tick(1)
                assert state.get('kind')==('slide' if slide else 'dive'), (w,slide,state)
                r.fingers('End')
                state=tick(100)
                assert state['ground'] and state['crouch'] and state['energy']==200,state
                if not slide:assert state['glass'],state
            print(w,h,'zwei Finger, Slide, Hechtsprung durch Glas und Landung bestanden',flush=True)
        p.evaluate('steuerung.start(true)')
        r.click('[data-key=aim]')
        before=tick(40)
        assert before['aim']>.8,before
        p.evaluate("async()=>{rotateTest();await new Promise(r=>setTimeout(r,22));rotateTest()}")
        assert abs(tick(1)['yaw']-before['yaw'])>.0004
        r.fingers('Start',(52,590))
        r.fingers('Cancel')
        assert tick(48)['aim']==0
        # Dasselbe Browserfenster hat Touch, die aktivierte Sensorfreigabe
        # und eine Maus. Ein ungesampelter Fingerzug darf nicht nachlaufen.
        reset()
        before=tick(2)
        r.fingers('Start',(247,390))
        r.fingers('Move',(277,390))
        r.fingers('End')
        p.mouse.click(190,408)
        p.wait_for_function("document.pointerLockElement===document.getElementById('view')",timeout=6000)
        state=tick(2)
        assert state['shots']==0 and abs(state['yaw']-before['yaw'])<.00001,state
        p.mouse.move(203,405)
        after=tick(2)
        assert abs(after['yaw']-state['yaw'])>.0001,(state,after)
        p.mouse.move(223,404)
        r.fingers('Start',(247,390))
        p.wait_for_function("!document.pointerLockElement && !document.getElementById('touch').hidden",timeout=6000)
        state=tick(2)
        assert state['mode']=='play' and abs(state['yaw']-after['yaw'])<.00001,state
        r.fingers('Move',(278,390))
        assert abs(tick(1)['yaw']-state['yaw'])>.01
        r.fingers('End')
        print('Touch → Maussperre → Touch mit Sensorfreigabe ohne Restimpuls bestanden',flush=True)
    else:
        p.keyboard.down('d');p.keyboard.press('j')
        assert tick(1)['kind']=='dive'
        p.keyboard.up('d')
        assert tick(100)['glass']
        reset()
        p.evaluate('steuerung.pad([1,0],[10,4])')
        assert tick(1)['kind']=='dive'
        p.evaluate('steuerung.pad([0,0],[])')
        assert tick(100)['glass']
        p.evaluate('steuerung.start(true)')
        p.evaluate('steuerung.pad([0,-1],[10])')
        speed=tick(26)
        assert speed['speed']>4.6,speed
        p.evaluate('steuerung.pad([0,-1],[10,1])')
        assert tick(1)['kind']=='slide'
        p.evaluate('virtualPad.connected=false')
        assert tick(4)['mode']=='paused'
        print('A/D + J, L3 + LB, L3 + B und Trennen des Pads bestanden',flush=True)
    assert not r.errors,r.errors
    r.context.close()

with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
    try:
        for mobile in [False,True]:check(browser,'http://127.0.0.1:'+str(server.server_port),mobile)
    finally:
        browser.close()
        server.shutdown()
