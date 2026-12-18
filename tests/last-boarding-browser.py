"""Run via python tests/last-boarding-browser.py with Playwright and local Chrome."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
import json
import os
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = os.getenv('BOARDING_SHOTS')

class Files(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def copyfile(self,src,dst):
        try:
            super().copyfile(src,dst)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass  # Navigation cancels pending sound requests.

    def log_message(self, *args):
        pass

def serve(route):
    source = (ROOT / "last-boarding/mission.js").read_text(encoding='utf8')
    harness = Path(__file__).with_suffix(".js").read_text(encoding="utf8")
    # Drop automatic frame scheduling in this response only. draw() still runs all game systems.
    source = source.replace("requestAnimationFrame(draw);", "")
    source = source.replace("reset();resize();\n})();", "reset();resize();\n"+harness+"\n})();")
    route.fulfill(body=source, content_type='text/javascript')

def sound_test(browser, url):
    # Unmodified game response and real animation frames. Observe the actual Web Audio source.
    page=browser.new_page(viewport=dict(width=960,height=540))
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    page.add_init_script("""localStorage.setItem('ted.boarding.quality','0');
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        const result=start.apply(this,args);
        if(this.buffer?.duration>300&&args.length===3)window.spoken=args.slice(1);
        return result;
      };""")
    try:
        page.goto(url,wait_until="load")
        page.locator('#go').click(timeout=5000)
        page.wait_for_function("window.spoken?.length===2",timeout=15000)
        assert page.evaluate("spoken[0]===Object.values(boardingFieldClips)[0][0]")
        page.keyboard.press('Space')
        page.locator('#skipFilm').wait_for(state='hidden')
        page.keyboard.down('w')
        page.wait_for_timeout(550)
        page.keyboard.up('w')
        clips=page.evaluate("""async ()=>{
          const ctx=new OfflineAudioContext(1,1,16000);
          const reel=await ctx.decodeAudioData(await (await fetch('field-radio.mp3?v=10.0')).arrayBuffer());
          const clips=Object.values(boardingFieldClips),data=reel.getChannelData(0);
          for(const [at,d] of clips){
            if(at+d>reel.duration+.02||!data.subarray(Math.round(at*16000),Math.round((at+d)*16000)).some(v=>Math.abs(v)>.025))
              throw Error('empty or invalid audio span at '+at);
          }
          return [clips.length,reel.duration];
        }""")
        assert clips[0]>=60 and not errors,errors
        print('audio',clips,flush=True)
    finally:
        page.close()

def test(browser, url, route, skip, mobile, calm):
    size = (844,390) if mobile else (1024,576)
    page = browser.new_page(viewport=dict(width=size[0],height=size[1]),has_touch=mobile,
                            reduced_motion='reduce' if calm else 'no-preference')
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)+str(e.stack)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    # The scripted driver pauses/resumes several films within one JS task.
    # Asynchronous pointer lock changes would otherwise pause a later chapter.
    page.add_init_script("HTMLElement.prototype.requestPointerLock=()=>Promise.resolve()")
    page.route("**/mission.js*", serve)
    # A single evaluate call skips several films and opens/closes pause repeatedly.
    # Use the game's drag fallback so late browser pointer-lock events cannot pause the next batch.
    page.add_init_script("""Element.prototype.requestPointerLock=undefined;
    localStorage.setItem('ted.boarding.quality','0');
    Object.defineProperty(navigator,'maxTouchPoints',{value:"""+str(5 if mobile else 0)+"});")
    page.goto(url, wait_until="load",timeout=90000)
    def js(expr):
        return page.evaluate("()=>{const b=boardingTest;return "+expr+";}")
    try:
        assert not errors,errors
        js("b.frames(2,true)")
        page.locator("#audio").evaluate("(e)=>e.click()")
        page.locator("#go").click(timeout=5000)
        if not calm:
            js("b.frames(12,true)")
            first=js("b.snapshot()")
            assert first['film']=='intro' and first['muted']
            js('b.pause()')
            js('b.frames(10)')
            assert js('b.snapshot().time')==first['time']
            js('b.start()')
            js('b.frames(5)')
            assert js('b.snapshot().time')>first['time']
            js('b.pause()')
            js('b.restart()')
            assert js('b.snapshot().time')==0
        if skip or calm:
            js('b.skip()')
            fixed=js('b.cameraTrace(false)')
            js('b.pause()')
            js('b.restart()')
            js('b.skip()')
            rotated=js('b.cameraTrace(true)')
            assert fixed==rotated,'Ted depended on the camera'
            js('b.pause()')
            js('b.restart()')
            js('b.skip()')
            if mobile:
                page.set_viewport_size(dict(width=390,height=844))
                js('b.frames(2,true)')
                assert page.locator('#pad').is_visible()
                touch=page.context.new_cdp_session(page) if browser.browser_type.name=='chromium' else None
                def finger(event,x=0,y=0):
                    if touch:
                        touch.send("Input.dispatchTouchEvent",dict(type=event,touchPoints=[] if event=="touchEnd" else [dict(x=x,y=y)]))
                        return
                    # Firefox has no CDP. Exercise the game's pointer handlers in
                    # the touch viewport, including movement beyond the pad's edge.
                    kind={'touchStart':'pointerdown','touchMove':'pointermove','touchEnd':'pointerup'}[event]
                    page.evaluate("""([type,x,y])=>{
                        if(type==='pointerdown')window.testFinger=document.elementFromPoint(x,y);
                        window.testFinger.dispatchEvent(new PointerEvent(type,{pointerId:93,pointerType:'touch',
                          bubbles:true,cancelable:true,clientX:x,clientY:y,buttons:type==='pointerup'?0:1}));
                    }""",[kind,x,y])
                pad=page.locator('#pad').bounding_box()
                x,y=pad['x']+pad['width']/2,pad['y']+pad['height']/2
                before=js('b.snapshot()')
                finger('touchStart',x,y)
                finger('touchMove',x,y-34)
                js('b.frames(8,true)')
                finger('touchEnd')
                assert js('b.snapshot().z')<before['z']-.25
                finger('touchStart',283,319)
                finger('touchMove',352,258)
                finger('touchEnd')
                assert abs(js('b.snapshot().yaw')-before['yaw'])>.04
                assert abs(js('b.snapshot().pitch')-before['pitch'])>.04
                page.set_viewport_size(dict(width=844,height=390))
                js('b.pause()')
                js('b.restart()')
                js('b.skip()')
            print('detour',js("b.detour()"),flush=True)
            js('b.pause()')
            js('b.restart()')
            js('b.skip()')
            idle=js("b.idle()")
            print("idle",idle['clock'],idle['actor']['x'],idle['actor']['z'],flush=True)
        if not mobile:
            page.locator('#quality').evaluate("(el)=>{el.value='2';el.onchange()}")
            assert js('b.snapshot().quality')==2
        arrivals=[]
        while True:
            result=js("b.run("+json.dumps(route)+","+json.dumps(skip)+","+json.dumps(skip)+","+json.dumps(bool(OUT))+")")
            if result.get('choose'):
                arrivals.append(result['checkpoint'])
                if mobile:
                    for w,h in [(390,844),(844,390)]:
                        page.set_viewport_size(dict(width=w,height=h))
                        js("b.frames(1,true)")
                        assert page.evaluate("""['goHall','goService'].every(id=>{
                          const btn=document.getElementById(id),r=btn.getBoundingClientRect();
                          return r.height>=44&&r.left>=0&&r.right<=innerWidth&&btn.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
                        })""")
                    page.tap('#goService')
                else:
                    page.keyboard.press('1')
                assert js("b.snapshot().story.returnGuide")==result['choose']
            elif result.get('arrived'):
                arrivals.append(result['checkpoint'])
            elif result.get('photo'):
                page.screenshot(path=str(Path(OUT)/(result['photo']+'.jpg')),quality=82)
            elif result.get('won'):
                print(json.dumps(result,ensure_ascii=False),flush=True)
                if not skip and not OUT:
                    assert js("b.repeatAlarm()")
                if OUT:
                    js('b.frames(2,true)')
                    page.screenshot(path=str(Path(OUT)/('report-'+route+'.jpg')),quality=84)
                break
        if skip:
            assert result['restored']
            expected=page.evaluate("""()=>{
                localStorage.setItem('ted.boarding.profile.2',savedVehicle);
                const profile=JSON.parse(savedVehicle);
                return [profile.revision,profile.run.ted.x,profile.run.ted.z,profile.run.story.route];
            }""")
            page.reload(wait_until="load")
            js('b.frames(2,true)')
            page.locator('#resumeRun').click(timeout=5000)
            resumed=js('b.snapshot()')
            assert expected==[6,resumed['actor']['x'],resumed['actor']['z'],resumed['story']['route']]
            assert resumed['story']['ride']['active'] and resumed['stage']==4 and resumed['mode']=='play'
            js('b.frames(15,true)')
            assert js('b.snapshot().story.ride.elapsed')>.5
            print('resume',expected,flush=True)
        if route=='cafe':
            assert len(arrivals)==2
            before,after=(json.loads(s)['run'] for s in arrivals)
            travelled=after['stats']['meters']-before['stats']['meters']
            if skip:
                assert 2<travelled<9 and after['story']['serviceUsed']
                assert after['arrivalHP']==before['arrivalHP']-32
            else:
                assert travelled>39 and not after['story'].get('serviceUsed')
            print('cafe to staff',round(travelled,2),'m',flush=True)
            for i,profile in enumerate(arrivals):
                saved=json.loads(profile)['run']
                assert saved['bonus'] and saved['story']['pass']
                assert (saved['x'] < -16)==bool(i)
                page.evaluate("p=>localStorage.setItem('ted.boarding.profile.2',p)",profile)
                page.reload(wait_until="load")
                js("b.frames(2,true)")
                page.locator('#resumeRun').click(timeout=5000)
                loaded=js("b.snapshot()")
                assert loaded['mode']=='play' and loaded['bonus'] and loaded['story']['route']=='cafe'
                assert (loaded['x'],loaded['z'])==(saved['x'],saved['z'])
                assert loaded['hp']==saved.get('arrivalHP',100)
                assert loaded['story']['found']==saved['story']['found']
                assert js("b.walkable(19.63,-18.19)")== (not i or not skip)
                js("b.frames(3,true)")
                assert js("b.snapshot().mode")== 'play'
            print('cafe checkpoints', 'service' if skip else 'hall', flush=True)
        assert not errors,errors
    except Exception:
        print(errors,flush=True)
        if page.evaluate("!!window.boardingTest"):
            print(json.dumps(js("b.snapshot()"),ensure_ascii=False),flush=True)
        raise
    finally:
        page.close()

if __name__=="__main__":
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Files) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        if '--firefox' in sys.argv:
            sys.argv.remove('--firefox')
            browser=pw.firefox.launch(firefox_user_prefs={'webgl.force-enabled':True,'media.autoplay.default':0})
        else:
            browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
        if len(sys.argv)==1 or 'audio' in sys.argv:
            sound_test(browser,f'http://127.0.0.1:{server.server_port}/last-boarding/')
        for case in [('cafe',False,False,False),('lounge',False,False,False),('lounge',True,True,False),('cafe',True,True,True)]:
            if len(sys.argv)==1 or case[0] in sys.argv:
                test(browser,f'http://127.0.0.1:{server.server_port}/last-boarding/',*case)
        browser.close()
        server.shutdown()
