"""WebGL campaign recording and separate real-time frame / memory sample.

Run with installed Chrome, Playwright and opencv-python. BOARDING_SHOTS selects
the output directory. The simulation is stepped only for the recording. The
benchmark counts rendered frames on Chrome's own animation clock.
"""
import argparse
from base64 import b64decode
import json
import os
from pathlib import Path
from runpy import run_path
from tempfile import gettempdir
from threading import Thread
from http.server import ThreadingHTTPServer

import cv2
import numpy as np
from playwright.sync_api import sync_playwright

HERE = Path(__file__).parent
SCENES = run_path(str(HERE / 'last-boarding-scenes.py'))
OUT = Path(os.getenv('BOARDING_SHOTS', gettempdir())) / 'gefecht'
SIZE = (844, 390)
FPS = 30


def instrument():
    source = SCENES['sources'](False)
    pilot = (HERE / 'last-boarding-browser.js').read_text('utf8')
    navigate = pilot[pilot.index('function navigate(goal,attack){'):pilot.index('let staffCheck=')]
    hook = """
    {
    const navigatorTest=boardingNavigation((x,z)=>walkable(x,z));
    let navGoal='',route=[],steps=0;
    """ + navigate + """
    function memory(){
      const {geometries,textures}=renderer.info.memory;
      return {geometries,textures,programs:renderer.info.programs.length,
        heapMiB:Math.round(performance.memory.usedJSHeapSize/1048576)};
    }
    window.fight={
      init(){muted=true;draw(last+55);draw(last+55);},
      status(){
        draw(last+50);
        return {mode,shots:stats.shots,firing,clock,aspect:camera.aspect,
          flame:!!camera.getObjectByName('Feuerstrahl')?.visible,calm,preference};
      },
      advance(){
        if(film.name)film.skip();
        let goal=currentTask();
        if(stage===0&&!story.found)goal=['Akten',4.2,14.5,1];
        if(stage===2&&story.bypass&&!story.evacuated){
          if(!story.helpedMia)goal=['Mia',2.95,9.62,1.3];
          else if(!story.helpedLeo)goal=['Leo',-2.42,11.43,1.3];
          else if(!story.rescued)goal=['Katze',-5.35,10.73,1.3];
        }
        navigate(goal,true);steps++;draw(last+1000/30);
        return {stage,clock,mode,task:goal[0],hp:player.hp,shots:stats.shots,hits:stats.hits,
          alarm:story.alarm,evacuated:!!story.evacuated,active:foes.filter(f=>f.mesh.visible&&f.hp>0).length};
      },
      benchmark(){
        startTraining();
        const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');
        const gpu=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unknown';
        return new Promise(resolve=>{
          let begin,first,before,previous,intervals=[];
          const sample=t=>{
            begin??=t;
            firing=true;
            const prior=frame;
            draw(t);
            if(frame!==prior&&t-begin>4000){
              if(!before){before=memory();first=t;}
              else intervals.push(t-previous);
              previous=t;
              if(t-first>=12000){
                intervals.sort((a,b)=>a-b);
                resolve({gpu,preference,mobile,before,after:memory(),shots:stats.shots,
                  frames:intervals.length,elapsedMs:t-first,fps:intervals.length*1000/(t-first),
                  medianMs:intervals[Math.floor(intervals.length*.5)],p95Ms:intervals[Math.floor(intervals.length*.95)]});
                return;
              }
            }
            requestAnimationFrame(sample);
          };
          requestAnimationFrame(sample);
        });
      }
    };
    }
    """
    path = '/last-boarding/mission.js'
    text = source[path].decode().replace('\r\n', '\n').replace('requestAnimationFrame(draw);', '')
    anchor = 'reset();resize();\n})();'
    assert text.count(anchor) == 1
    source[path] = text.replace(anchor, 'reset();resize();\n' + hook + '\n})();').encode()
    return source


def settings(page):
    page.locator('#options').click()
    for width, height in [SIZE, SIZE[::-1]]:
        page.set_viewport_size({'width': width, 'height': height})
        page.locator('#weaponOptions').evaluate("el=>el.scrollIntoView({block:'start'})")
        page.wait_for_timeout(250)
        page.screenshot(path=OUT / f'optionen-{width}.jpg', quality=94)
        assert page.locator('#weaponOptions').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
    page.locator('#done').click()


def workshop(page):
    page.locator('#editGear').click()
    page.locator('.gear-showcase canvas').wait_for()
    # Read each freshly painted WebGL buffer in the click task, before the
    # browser presents and clears its non-preserved drawing buffer.
    def grab(shot):
        data = page.evaluate("""shoot=>{
            document.querySelector(shoot?'[data-demo="shot"]':'#gearZoom').click();
            return document.querySelector('.gear-showcase canvas').toDataURL().split(',')[1];
        }""", shot)
        return cv2.imdecode(np.frombuffer(b64decode(data), np.uint8), cv2.IMREAD_UNCHANGED)

    for motion in ('no-preference', 'reduce'):
        page.emulate_media(reduced_motion=motion)
        page.wait_for_timeout(120)
        rest = grab(False)
        shot = grab(True)
        assert shot.shape == rest.shape and shot[..., 3].max() > 200
        changed = np.max(cv2.absdiff(rest, shot), axis=2) > 20
        hot = (shot[..., 2] > 180) & (shot[..., 2].astype(int) > shot[..., 0] + 55.) & changed
        print('Workshop', motion, 'changed', changed.sum(), 'warm', hot.sum())
        assert changed.sum() > 15
        if motion == 'reduce':
            assert hot.sum() < 10
        else:
            assert hot.sum() > 25
        cv2.imwrite(str(OUT / ('werkstatt-' + motion + '.png')), shot)
        page.wait_for_selector('[data-demo].playing', state='detached')


def lifecycle(page):
    page.locator('#go').click()
    for _ in range(400):
        if page.evaluate('fight.advance()')['shots']:
            break
    shot = page.evaluate('fight.status()')
    assert shot['shots'] and shot['mode'] == 'play' and shot['firing'], shot
    session = page.context.new_cdp_session(page)
    # Headless Chrome reports visible even for background tabs. Disable the
    # driver's focus override and verify the actual loss and return of focus.
    session.send('Emulation.setFocusEmulationEnabled', {'enabled': False})
    page.evaluate("""window.states=[];
        for(const key of ['blur','focus'])window.addEventListener(key,()=>states.push(key));
        for(const key of ['freeze','resume'])document.addEventListener(key,()=>states.push(key));""")
    other = page.context.new_page()
    other.bring_to_front()
    page.wait_for_function("states.includes('blur') && !document.hasFocus()")
    session.send('Page.setWebLifecycleState', {'state': 'frozen'})
    session.send('Page.setWebLifecycleState', {'state': 'active'})
    page.bring_to_front()
    page.wait_for_function("states.includes('focus') && document.hasFocus()")
    other.close()
    paused = page.evaluate('fight.status()')
    assert paused['mode'] == 'pause' and not paused['firing'] and not paused['flame'], paused
    page.locator('#go').click()
    for width, height in (SIZE[::-1], SIZE):
        page.set_viewport_size({'width': width, 'height': height})
        page.emulate_media(reduced_motion='reduce' if width < height else 'no-preference')
        page.wait_for_function('w=>innerWidth===w', arg=width)
        page.wait_for_function('portrait=>fight.status().calm===portrait', arg=width < height, timeout=3000)
        state = page.evaluate('fight.status()')
        assert abs(state['aspect'] - width / height) < .001 and state['mode'] == 'play', state
        assert state['shots'] == shot['shots'] and not state['firing'] and not state['flame'], state
        assert state['preference'] == '1' and state['clock'] > paused['clock']
        print(page.evaluate('states'), width, height, state)


def record(page):
    page.locator('#go').click()
    path = OUT / 'gefecht.webm'
    video = cv2.VideoWriter(str(path), cv2.VideoWriter_fourcc(*'VP80'), FPS, SIZE)
    assert video.isOpened()
    frames = shots = 0
    try:
        for index in range(2700):
            state = page.evaluate('fight.advance()')
            if index % 120 == 0:
                print(index, state, flush=True)
            assert state['mode'] == 'play', state
            if state['stage'] < 2:
                continue
            snap = page.screenshot(type='jpeg', quality=92)
            bgr = cv2.imdecode(np.frombuffer(snap, np.uint8), cv2.IMREAD_COLOR)
            assert bgr.shape[:2] == SIZE[::-1]
            video.write(bgr)
            if state['shots'] > shots:
                shots = state['shots']
                if shots in (1, 3, 6, 12, 24, 36):
                    (OUT / f'schuss-{shots}.jpg').write_bytes(snap)
            if frames % 150 == 0:
                (OUT / f'szene-{frames}.jpg').write_bytes(snap)
            frames += 1
            if state['evacuated']:
                (OUT / 'geraeumt.jpg').write_bytes(snap)
                break
    finally:
        video.release()
    assert state['evacuated'] and state['hits'] > 0 and shots >= 3, state
    clip = cv2.VideoCapture(str(path))
    decoded = 0
    while True:
        ok, frame = clip.read()
        if not ok:
            break
        assert frame.std() > 8
        decoded += 1
    clip.release()
    assert decoded == frames
    print('Decoded', frames, 'frames', state, flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--only', choices=['record', 'benchmark', 'settings', 'workshop', 'lifecycle'])
    args = parser.parse_args()
    OUT.mkdir(exist_ok=True, parents=True)
    ThreadingHTTPServer.request_queue_size = 128
    with ThreadingHTTPServer(('127.0.0.1', 0), SCENES['Files']) as server, sync_playwright() as pw:
        server.source = instrument()
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', args=['--enable-precise-memory-info'])
        errors = []
        for task in ([args.only] if args.only else ['settings', 'workshop', 'lifecycle', 'record', 'benchmark']):
            context = browser.new_context(viewport=dict(zip(('width', 'height'), SIZE)),
                                          has_touch=True, is_mobile=True, device_scale_factor=1)
            page = context.new_page()
            page.on('pageerror', lambda e: errors.append(str(e.stack)))
            page.add_init_script("""localStorage.setItem('ted.boarding.quality','1');
              let seed=141; Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);""")
            page.goto(f'http://127.0.0.1:{server.server_port}/last-boarding/', timeout=120000)
            assert not errors, errors
            page.evaluate('fight.init()')
            if task == 'benchmark':
                metrics = page.evaluate('fight.benchmark()')
                metrics['chrome'] = browser.version
                print(json.dumps(metrics), flush=True)
                assert metrics['shots'] > 5 and metrics['mobile']
                (OUT / 'leistung.json').write_text(json.dumps(metrics, indent=2), encoding='utf8')
            elif task == 'workshop':
                workshop(page)
            elif task == 'lifecycle':
                lifecycle(page)
            elif task == 'record':
                record(page)
            else:
                settings(page)
            assert not errors, errors
            context.close()
        browser.close()
        server.shutdown()


if __name__ == '__main__':
    main()
