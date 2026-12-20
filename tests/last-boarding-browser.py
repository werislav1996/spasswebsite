"""Run via python tests/last-boarding-browser.py with Playwright and local Chrome."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
import json
import math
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

def vault_test(browser, url, touch):
    """Use the local driver at 60 Hz. Keep real browser events and game input polling."""
    page=browser.new_page(viewport=dict(width=1024,height=576),has_touch=touch)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)+str(e.stack)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.route('**/mission.js*',serve)
    page.add_init_script("""HTMLElement.prototype.requestPointerLock=undefined;
      localStorage.setItem('ted.boarding.quality','1');
      window.padKeys=[];window.writes=0;window.lines=[];
      navigator.getGamepads=()=>[{mapping:'standard',axes:[0,0,0,0],
        buttons:Array.from({length:17},(_,i)=>({pressed:padKeys.includes(i)}))}];
      const store=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(k==='ted.boarding.profile.2')writes++;
        return store.call(this,k,v);
      };
      addEventListener('DOMContentLoaded',()=>new MutationObserver(events=>{
        for(const e of events)for(const n of e.addedNodes)if(n.nodeType===3)lines.push(n.textContent);
      }).observe(document.getElementById('notice'),{childList:true}));""")
    def js(expr):
        return page.evaluate("()=>{const b=boardingTest,v=b.vaultTest;return "+expr+";}")
    def frame(n=1,paint=False):
        js(f"b.frames({n},{json.dumps(paint)},1000/60)")
    def state():
        return js("b.snapshot(true)")
    def photo(name):
        if OUT:
            dest=Path(OUT)
            dest.mkdir(exist_ok=True,parents=True)
            page.screenshot(path=dest/f'querung-{name}.png')
    def pad(*buttons):
        page.evaluate("buttons=>{padKeys=buttons}",buttons)
        frame()
    try:
        page.goto(url,wait_until="load",timeout=90000)
        assert not errors,errors
        js('b.frames(2,true)')
        page.locator('#audio').evaluate("(e)=>e.click()")
        page.locator('#go').click(timeout=5000)
        js('b.skip()')
        assert state()['mobile']==touch
        if not touch:
            for over in ['false','true']:
                for traffic in ['false','true']:
                    print('desk',js(f"v.desk({over},{traffic})"),flush=True)
            for index,direction in [(0,1),(1,-1),(1,1)]:
                print('60 Hz',js(f"v.trace('free',{index},{direction})"),flush=True)
            for case in ['free','lean','point','back','sealed']:
                print('60 Hz',js(f"v.trace('{case}')"),flush=True)
            js('v.prepare()')
            frame(14,True)
            photo('1-vorher')
            page.keyboard.press('Space')
            frame(13,True)
            photo('2-kontakt')
            frame(2)
            points=[js(f'v.turn({yaw})') for yaw in [89,91,89]]
            assert all(p['legs'] and p['hand'] and abs(p['hand'][1]-.802)<.005 for p in points),points
            drift=max(math.dist(a['hand'],b['hand']) for a,b in zip(points,points[1:]))
            assert drift<=.02,drift
            assert all(abs(sum(a*b for a,b in zip(p['rotation'],points[0]['rotation'])))>.999 for p in points)
            print('hand 89/91/89',drift,'m',flush=True)
            for yaw in [115,135,155,175]:
                free=js(f'v.turn({yaw})')
            assert free['t']<.6 and (not free['hand'] or math.dist(free['hand'],points[-1]['hand'])>.04),free
            js('v.turn(0)')
            frame(38,True)
            photo('3-nachher')
            assert state()['pose']['grounded'] and not state()['pose']['hand']
        for width,height in [(1024,576),(844,390)]:
            page.set_viewport_size(dict(width=width,height=height))
            js('lines.length=0')
            js('v.prepare()')
            if touch:
                page.tap('#jump')
            else:
                page.keyboard.down('w')
                page.keyboard.press('Space')
            frame(19,True)
            top=state()
            assert .48<top['pose']['t']<.51 and top['pose']['hand'] and top['pose']['legs'],top['pose']
            prior=js('writes')
            js('v.save()')
            assert state()['pose']==top['pose'] and js('writes')==prior
            if touch:
                if browser.browser_type.name=='chromium':
                    # Keep a thumb on the stick when the second finger presses Pause.
                    session=page.context.new_cdp_session(page)
                    def centre(selector,i):
                        r=page.locator(selector).bounding_box()
                        return dict(id=i,x=r['x']+r['width']/2,y=r['y']+r['height']/2)
                    stick=centre('#pad',1)
                    session.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[stick]))
                    assert state()['pose']['held']
                    session.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[stick,centre('#pause',2)]))
                    session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
                    session.detach()
                else:
                    page.tap('#pause')
            else:
                page.mouse.move(width*.55,height*.48)
                page.mouse.down()
                page.mouse.move(width*.56,height*.49)
                assert state()['yaw']!=top['yaw']
                page.keyboard.press('Escape')
            paused=state()
            assert paused['mode']=='pause' and not paused['pose']['held']
            for k in ['body','eye','t','hand']:
                assert paused['pose'][k]==top['pose'][k],k
            frame(12)
            assert state()==paused
            if not touch:
                page.keyboard.up('w')
                page.mouse.up()
            page.locator('#go').click()
            frame(35,True)
            landed=state()
            assert landed['mode']=='play' and landed['pose']['grounded'] and not landed['pose']['held']
            assert landed['stats']['shots']==paused['stats']['shots'] and abs(landed['z']-12.54)<.001
            assert js('new Set(lines).size===lines.length') and js('writes')==prior+1
            saved=js("JSON.parse(localStorage.getItem('ted.boarding.profile.2'))")
            run=saved['run']
            assert run['stage']==landed['stage']==2 and (run['x'],run['z'])==(landed['x'],landed['z'])
            assert top['clock']<run['clock']<=landed['clock'] and run['gear']==landed['pose']['kit']
            print('touch' if touch else 'mouse/keys',width,height,'pause, save, land',flush=True)
            if not touch:
                js('v.prepare()')
                pad(0)
                frame(17)
                pad(7,9)
                frozen=state()
                assert frozen['mode']=='pause' and frozen['pose']['t'] is not None
                pad(7)
                pad(7,9)
                pad(7)
                frame(38)
                assert state()['mode']=='play' and state()['pose']['grounded']
                assert state()['stats']['shots']==frozen['stats']['shots'],'held RT fired on resume'
                pad()
                pad(7)
                assert state()['stats']['shots']>frozen['stats']['shots']
                pad()
                print('standard gamepad',width,height,'A, Start, RT',flush=True)
        if not touch:
            js('v.prepare()')
            js('v.save()')
            page.keyboard.press('Space')
            frame(19)
            js('v.die()')
            assert state()['mode']=='lost'
            page.locator('#go').click()
            frame(1)
            assert state()['pose']['grounded'] and not state()['pose']['hand'] and state()['stats']['retries']==1
            page.keyboard.press('Space')
            frame(19)
            assert state()['pose']['hand']
            page.keyboard.press('Escape')
            page.locator('#restart').click()
            js("b.clear()")  # Ted also returns to the entrance on a deliberate restart.
            js("b.skip()")
            frame(1)
            spawn=state()
            assert spawn['stage']==0 and spawn['pose']['grounded'] and not spawn['pose']['hand']
            page.keyboard.press('Space')
            frame(16)
            jump=state()['pose']
            assert jump['t'] is None and not jump['grounded'] and .35<jump['body'][1]<.56
            frame(24)
            assert state()['pose']['grounded'] and state()['pose']['body']==spawn['pose']['body']
            print('normal jump at entrance',flush=True)
            for revision in [6,5]:
                saved['revision']=revision
                page.evaluate("p=>localStorage.setItem('ted.boarding.profile.2',JSON.stringify(p))",saved)
                page.reload(wait_until="load")
                js('b.frames(2,true)')
                page.locator('#resumeRun').click(timeout=5000)
                loaded=state()
                assert loaded['mode']=='play' and loaded['pose']['grounded'] and not loaded['pose']['hand']
                for k in ['x','z','clock','stage','stats']:
                    assert loaded[k]==run[k],k
                assert loaded['story']['route']==run['story']['route'] and loaded['pose']['kit']==run['gear']
                assert loaded['pose']['clips']==run['standby'] and loaded['pose']['weapon']==run['weapon']
                page.keyboard.down('w')
                frame(10)
                page.keyboard.up('w')
                assert state()['z']<loaded['z']-.2 and state()['stats']['shots']==run['stats']['shots']
                print('vault resume revision',revision,flush=True)
        assert not errors,errors
    except Exception:
        print(errors,flush=True)
        if page.evaluate('!!window.boardingTest'):
            print(state(),js('[writes,lines]'),flush=True)
        raise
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
        if len(sys.argv)==1 or 'vault' in sys.argv:
            for touch in [False,True]:
                vault_test(browser,f'http://127.0.0.1:{server.server_port}/last-boarding/',touch)
        if len(sys.argv)==1 or 'audio' in sys.argv:
            sound_test(browser,f'http://127.0.0.1:{server.server_port}/last-boarding/')
        for case in [('cafe',False,False,False),('lounge',False,False,False),('lounge',True,True,False),('cafe',True,True,True)]:
            if len(sys.argv)==1 or case[0] in sys.argv:
                test(browser,f'http://127.0.0.1:{server.server_port}/last-boarding/',*case)
        browser.close()
        server.shutdown()
