"""python -X utf8 tests/untitled-ted-tea.browser.py [--frames OUTPUT]
Chrome and Playwright. Optional JPEG sequences are sampled at 30 fps.
"""
import argparse
import json
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
GAME = (HERE.parent / 'untitled-ted-game.html').as_uri()
DRIVER = HERE / 'untitled-ted-tea.test.cjs'
SAVE = 'untitled-ted:teepause:v1'
PREVIOUS = {
    'untitled-ted:best:v1': '{"elapsed":97}',
    'untitled-ted:chaos:v1': '812',
    'untitled-ted:streiche:v1': '["door"]',
}


def load(context, errors, stepped=False):
    page = context.new_page()
    page.set_default_timeout(10000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: errors.append(r.url[:120]))
    if stepped:
        # Drive only the game's animation loop. Playwright and the UI still use native RAF.
        page.add_init_script("""{
            const native = window.requestAnimationFrame.bind(window);
            window.requestAnimationFrame = cb => cb === window.UT?.app?.frame ? 0 : native(cb);
        }""")
    page.goto(GAME)
    page.wait_for_function('window.UT?.app?.ready')
    page.evaluate('values => Object.assign(localStorage, values)', PREVIOUS)
    page.reload()
    page.wait_for_function('window.UT?.app?.ready')
    return page


def start(page, plan='tea', touch=False):
    trigger = 'tap' if touch else 'click'
    getattr(page.locator('#book-open'), trigger)()
    assert page.locator('#pages [data-plan]').count() == 6
    selector = '#tea-start' if plan == 'tea' else '[data-plan="cup"]'
    getattr(page.locator(selector), trigger)()
    page.wait_for_function("UT.app.game.state.mode==='ready'")
    assert page.evaluate("UT.app.game.state.plan") == plan
    page.evaluate("window.s=UT.app.game.state; window.ted=s.player")


def controls(browser, record, width, height, touch):
    with browser.new_context(viewport=dict(width=width, height=height), has_touch=touch,
                             is_mobile=touch, reduced_motion='reduce') as context:
        errors = []
        page = load(context, errors)
        page.locator('#sound-button').click()
        assert page.evaluate("UT.app.audio.mute && UT.app.renderer.lowMotion")
        start(page, touch=touch)
        # Reach the kitchen with the recorded input sequence, then use the physical controls.
        x = page.evaluate("""inputs=>{
            for (const input of inputs) UT.app.game.update(UT.CONFIG.step,input);
            return ted.x;
        }""", record['inputs'][:record['pickup']])
        page.wait_for_function("document.querySelector('#action-button').ariaLabel.includes('Löffel')")
        session = context.new_cdp_session(page)
        if touch:
            points = []
            for i, selector in enumerate(['[data-stick]', '#meow-button', '#action-button']):
                button = page.locator(selector)
                box = button.bounding_box()
                assert box and button.evaluate("el=>el.scrollHeight<=el.clientHeight+1")
                points.append(dict(id=i+1, x=box['x']+box['width']*(.78 if not i else .5),
                                   y=box['y']+box['height']/2))
            session.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=points))
        else:
            for key in ['ArrowRight', 'm', 'e']:
                page.keyboard.down(key)
        page.wait_for_function("x=>ted.x>x+5 && ted.meowCooldown>0 && ted.carrying==='spoon'", arg=x)
        if touch:
            assert page.evaluate('UT.app.input.pointers.size') == 3
            session.send('Input.dispatchTouchEvent', dict(type='touchCancel', touchPoints=[]))
            page.wait_for_function('!UT.app.input.pointers.size && !ted.moving')
            page.set_viewport_size(dict(width=height, height=width))
        else:
            for key in ['ArrowRight','m','e']:
                page.keyboard.up(key)
            # Let Chrome expose the actual focus loss on tab switch to the game.
            session.send('Emulation.setFocusEmulationEnabled', {'enabled': False})
            other = context.new_page()
            other.bring_to_front()
            page.bring_to_front()
            other.close()
        page.wait_for_function("s.mode==='paused'")
        snapshot = page.evaluate('UT.app.game.snapshot()')
        page.wait_for_timeout(160)
        assert page.evaluate('UT.app.game.snapshot()') == snapshot
        page.locator('#resume-button').click()
        page.wait_for_function("s.mode==='playing' && ted.carrying==='spoon' && !ted.moving")
        # Headless Chrome can report "visible" for both tabs. Exercise hidden independently.
        page.evaluate("""() => {
            Object.defineProperty(document,'hidden',{configurable:true,value:true});
            document.dispatchEvent(new Event('visibilitychange'));
            delete document.hidden;
            document.dispatchEvent(new Event('visibilitychange'));
        }""")
        assert page.evaluate("s.mode==='paused' && !UT.app.input.pointers.size")
        page.keyboard.press('Escape')
        page.wait_for_function("s.mode==='playing'")
        assert page.evaluate("localStorage.getItem('untitled-ted:mute:v1')") == 'true'
        assert not errors, errors
        print(width, height, 'three touches + rotation' if touch else 'keyboard + tab switch',
              'mute, reduced motion and simulated visibilitychange passed')


def keyboard_episode(browser):
    """Use the actual keyboard bindings throughout a second route, without a navigation helper."""
    with browser.new_context(viewport=dict(width=1366, height=768)) as context:
        errors = []
        page = load(context, errors, stepped=True)
        page.locator('input[value=evening]').check(force=True)
        start(page)
        page.evaluate("""() => {
            let now=1000;
            UT.app.frame(now);
            window.tickKeys=(frames=1)=>{
                for(let i=0;i<frames;i++) UT.app.frame(now+=1000/30);
            };
            window.walkKeys=(axis,dest,direction)=>{
                for(let i=0;i<480 && direction*(dest-ted[axis])>2.5;i++) {
                    tickKeys();
                    if (s.mode==='won' || ted.stumble || (i>5 && !ted.moving)) break;
                }
                return ted[axis];
            };
        }""")

        def move(axis, dest):
            sign = 1 if page.evaluate('axis=>ted[axis]', axis) < dest else -1
            key = {'x': ('a','d'), 'y': ('w','s')}[axis][int(sign>0)]
            page.keyboard.down(key)
            pos = page.evaluate('arg=>walkKeys(...arg)', [axis,dest,sign])
            page.keyboard.up(key)
            assert abs(pos-dest) <= 5, (axis,dest,pos)

        def walk(*turns):
            for axis,dest in turns:
                move(axis,dest)

        def press(key='e', frames=2):
            page.keyboard.press(key)
            page.evaluate('n=>tickKeys(n)',frames)

        # Leave the blanket fort, cross the lower doorway and slip through the kitchen hatch.
        walk(('x',1022),('y',558),('x',470),('y',332))
        press('m')
        press()
        assert page.evaluate("ted.carrying==='spoon'")
        walk(('x',561),('y',274),('x',715),('y',385),('x',1085),('y',526),('x',1205))
        assert page.locator('#desktop-action').inner_text()=='DURCHREICHEN'
        press(frames=23)
        walk(('y',385),('x',1323),('y',526))
        press('m')
        press()
        walk(('x',1403),('y',327),('x',1440))
        assert page.locator('#desktop-action').inner_text()=='WERFEN'
        press(frames=23)
        walk(('x',1754),('y',681),('x',1690))
        press()
        walk(('x',1480),('y',792),('y',686),('x',1437),('y',296),('x',1543))
        assert page.evaluate('s.tea.marks.length')==3
        move('x',1485)
        press()  # Spoon
        walk(('x',1425),('y',670))
        press()  # Bowl
        walk(('y',388),('x',1760))
        assert page.locator('#desktop-action').inner_text()=='AUSLÖSEN'
        press()
        move('x',1600)
        page.evaluate('tickKeys(610)')
        assert page.evaluate("s.mode==='won' && s.catches===0 && s.routine==='evening'")
        print('evening, full WASD / M / E episode', round(page.evaluate('s.elapsed'),2), 's')
        page.locator('#again-button').click()
        assert page.evaluate('UT.app.game.state.tea.stage===0')
        page.locator('#pause-button').click()
        page.locator('#pause-menu').click()
        page.locator('#start-button').click()
        assert page.evaluate('UT.app.game.state.timeLeft===180 && !UT.app.game.state.plan')
        assert not errors, errors



def playback(browser, record, frames=None, reduced=False):
    with browser.new_context(viewport=dict(width=1366,height=768),
                             reduced_motion='reduce' if reduced else 'no-preference') as context:
        errors = []
        page = load(context, errors, stepped=True)
        plan = record['plan']
        start(page,plan)
        page.evaluate("""inputs=>{
            let i=0, now=1000;
            UT.app.input.sample = () => inputs[i++];
            UT.app.frame(now);
            window.stepTo = end => {
                while (i<end) {
                    const before=i;
                    UT.app.frame(now+=Math.min(2,end-i)*1000/60);
                    if (i===before) throw Error('Replay stopped at '+i+' / '+end+' in '+s.mode);
                }
            };
        }""",record['inputs'])

        def advance(end):
            page.evaluate('end=>stepTo(end)',end)

        def scene(name, begin, end):
            if frames:
                folder = frames / name
                folder.mkdir(parents=True,exist_ok=True)
                for index,tick in enumerate(range(begin,end,2)):
                    advance(tick)
                    page.screenshot(path=folder/f'{index:04d}.jpg',quality=94)
            advance(end)

        def checkpoint(ids):
            assert page.evaluate("key=>JSON.parse(localStorage.getItem(key))",SAVE) == ids

        if plan == 'cup':
            shot = record['release']
            scene('wurf',shot-62,shot+80)
            assert page.evaluate("UT.app.game.task('cup').done")
        else:
            scene('verfolgung',record['chase']-47,record['spoon']+15)
            checkpoint(['spoon'])
            if reduced:
                page.evaluate("document.querySelector('#game').style.visibility='hidden'")
            advance(record['garden'])
            checkpoint(['spoon','garden'])
            actual = page.evaluate('s.tea.marks')
            assert len(actual)==len(record['marks'])==3
            for a,b in zip(actual,record['marks']):
                assert abs(a['x']-b['x'])<1e-6 and abs(a['y']-b['y'])<1e-6
            if reduced:
                page.reload()
                page.wait_for_function('window.UT?.app?.ready')
                start(page)
                assert page.evaluate('s.tea.stage===2 && !s.tea.deadline && !ted.carrying')
            else:
                scene('gruppenfoto',record['pose']-98,len(record['inputs']))
                checkpoint(['spoon','garden','photo'])
                assert page.evaluate("s.mode==='won' && s.result.success")
                assert page.locator('#tea-photo').is_visible()
                assert page.locator('#tea-caption').inner_text() == 'Ted war die ganze Zeit ganz brav.'
                if frames:
                    page.screenshot(path=frames/'gruppenfoto.png')
                    page.screenshot(path=frames/'gruppenfoto'/'final.jpg',quality=94)
            assert page.evaluate('keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]))',
                                 list(PREVIOUS)) == PREVIOUS
        assert not errors,errors
        print(plan,'checkpoint reload and hidden canvas' if reduced else '30 Hz Chrome replay','passed')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--frames',type=Path)
    args = parser.parse_args()
    routes = json.loads(subprocess.check_output(['node',DRIVER,'--replay']))
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(channel='chrome',headless=True)
        print('Chrome',chrome.version)
        try:
            for w,h in [(1366,768),(390,844),(844,390)]:
                controls(chrome,routes['tea'],w,h,w<900)
            keyboard_episode(chrome)
            playback(chrome,routes['cup'],args.frames)
            playback(chrome,routes['tea'],reduced=True)
            playback(chrome,routes['tea'],args.frames)
        finally:
            chrome.close()
