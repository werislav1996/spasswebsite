"""Run with Python, Playwright and Chrome from any working directory."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from tempfile import gettempdir
from threading import Thread
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

root = Path(__file__).resolve().parents[1]
output = Path(gettempdir()) / 'road-tour-check'
output.mkdir(exist_ok=True)
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/dianas-road-rage/'
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', headless=True, args=['--enable-unsafe-swiftshader'])
        for w, h in [(1280,720),(360,800),(844,390)]:
            mobile = w < 1000
            page = browser.new_page(viewport={'width':w,'height':h}, has_touch=mobile, is_mobile=mobile)
            errors = []
            page.on('pageerror', lambda e:errors.append(str(e)))
            page.on('response', lambda r:errors.append(r.url) if r.status>=400 else None)
            page.on('console', lambda m:errors.append(m.text) if m.type=='error' else None)
            page.add_init_script("""if (!localStorage.getItem('diana.rage.v2')) localStorage.setItem('diana.rage.v2',
                JSON.stringify({level:3,medals:7,coins:125,records:{2:72.4},ghost:{2:[[0,0],[1,.1],[2,.2]]}}))""")
            page.goto(url)
            page.wait_for_function("typeof drawScene==='function' && frame>2")
            if not mobile:
                page.get_by_role("button",name="Garage",exact=True).click()
                for kind in (1,2,0):
                    page.get_by_role("button",name="Hupe",exact=False).click()
                    assert page.evaluate("save.horn") == kind
                # Render the actual Web Audio graph without using a microphone.
                levels = page.evaluate("""async () => {
                  const real = audio, noise = buffer, fx = save.fx;
                  const levels = [];
                  try {
                    silenceHorns();
                    for (const kind of [0,1,2,'chase',null]) {
                      save.fx = kind === null ? 0 : 1;
                      audio = new OfflineAudioContext(1,48000,48000);
                      buffer = audio.createBuffer(1,96000,48000);
                      buffer.copyToChannel(noise.getChannelData(0),0);
                      honk(kind ?? 0);
                      const data = (await audio.startRendering()).getChannelData(0);
                      levels.push(Array.from({length:20},(_,i) =>
                        Math.max(...data.slice(i*2400,(i+1)*2400).map(Math.abs))));
                    }
                  } finally {
                    activeHorns.clear(); audio = real; buffer = noise; save.fx = fx;
                  }
                  return levels;
                }""")
                city, post, pip, warning, muted = levels
                assert all(.1 < max(v) < .7 for v in levels[:4]) and max(muted)==0, levels
                assert city[7]>.1 and city[10]<.005 and post[16]>.1, levels
                assert pip[3]<.1 and pip[5]>.1 and pip[9]<.005 and warning[8]>.1, levels
                page.evaluate("home()")
            page.evaluate("stats()")
            page.get_by_role("button",name="Gotthard",exact=False).click()
            assert page.evaluate("g.roadVersion===1 && g.ghost.length===3 && !raceRoad.forkAt(g,1110)")
            page.evaluate("()=>{home();start('time',2);Object.assign(g,{z:644,speed:24,t:5,x:.03,next:Infinity,nextEvent:Infinity})}")
            if mobile:
                btn=page.locator('[data-key=ArrowLeft]').bounding_box()
                cdp=page.context.new_cdp_session(page)
                cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':btn['x']+8,'y':btn['y']+8}]})
                page.wait_for_function("g.x<-.3")
                cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            else:
                page.keyboard.down("ArrowLeft")
                page.wait_for_function('g.x<-.3')
                page.keyboard.up("ArrowLeft")
            page.wait_for_function("g.route==='Pass'")
            page.evaluate("""()=>{pause();persist();window.requestAnimationFrame=()=>0}""")
            page.wait_for_timeout(120)
            page.evaluate("()=>{resume();save.high=true;save.motor=save.music=0;g.speed=36;g.wheel=g.horn=0}")
            if mobile:
                page.locator('[data-key=KeyH]').tap()
                page.locator('[data-key=KeyW]').tap()
            else:
                page.keyboard.press('h')
                page.keyboard.press('w')
            assert page.evaluate("g.horn>0 && g.wheel===2 && g.tips.horn && g.tips.wheel")
            assert page.evaluate("""() => {
              Object.assign(g,{x:0,lean:0,traffic:[],npc:[],features:[],markers:[]});
              for (const three of [false,true]) {
                save.use3D=three;
                for (const wheel of [2,1.87,1.5,.94,0]) {
                  g.wheel=wheel;
                  if (three && !drawRace3D(g,null)) return false;
                  if (!three) drawScene();
                }
              }
              save.fx=0;
              return true;
            }""")
            for name,z,x in [('fork',570,-.45),('pass',1090,-.5),('bore',1090,.5),('merge',1690,.75)]:
                for three in [False,True]:
                    result=page.evaluate("""({z,x,three})=>{
                      Object.assign(g,{z,x,t:24,traffic:[],features:[],npc:[],markers:[],route:x<0?'Pass':'Tunnel'});
                      save.use3D=three;hud();
                      if(three)return drawRace3D(g,null);
                      drawScene();return true;
                    }""",dict(z=z,x=x,three=three))
                    assert result,errors
                    if w==1280 or name in ('fork','bore'):
                        page.screenshot(path=output/f'{w}-{name}-{int(three)}.png')
            assert page.evaluate("""()=>{
              start('time',2);g.t=5;g.z=950;g.speed=39;g.x=1;
              g.next=g.nextEvent=g.nextMarker=Infinity;g.route='Tunnel';
              for(let i=0;i<50;i++)simulate(1/120);
              finish();
              const profile=JSON.stringify(save);
              watchReplay();replayStep(.1);drawScene();
              const valid=state==='replay' && g.roadVersion===2 && raceRoad.tube(g) && drawRace3D(g,null);
              stopReplay();return valid && profile===JSON.stringify(save);
            }"""
            )
            page.reload()
            page.wait_for_function("typeof drawScene==='function' && frame>2")
            assert page.evaluate("save.roadVersion===2&&save.classicTour.records[2]===72.4&&save.level===3&&save.ghost[2].length>0")
            print(w,h,'retro + WebGL • pass / tunnel / merge • classic ghost + new replay • reload',errors,flush=True)
            assert not errors
            page.context.close()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
