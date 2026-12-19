from pathlib import Path
from time import monotonic, sleep

from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'where-is-my-nassfutter.html').as_uri()


def stroke(page, touch, path, duration=0, interrupt=None):
    points = page.evaluate('''path => {
        const r=nassfutter.renderer, rect=r.canvas.getBoundingClientRect();
        return path.map(([x,y])=>[rect.left+r.offsetX+x*r.scale,rect.top+r.offsetY+y*r.scale]);
    }''', path)
    start = monotonic()
    steps = max(1, round(60*duration / (len(points)-1))) if duration else 1
    samples = [points[0]]
    for (a,b), (x,y) in zip(points, points[1:]):
        samples.extend((a+(x-a)*j/steps, b+(y-b)*j/steps) for j in range(1, steps+1))
    for i, (px,py) in enumerate(samples):
        if duration:
            sleep(max(0, start + duration*i / (len(samples)-1) - monotonic()))
        if touch:
            touch.send('Input.dispatchTouchEvent', dict(
                type='touchMove' if i else 'touchStart', touchPoints=[dict(x=px, y=py)]))
        else:
            page.mouse.move(px, py)
            if not i:
                page.mouse.down()
    if interrupt == 'pause':
        page.keyboard.press('Escape')
    if interrupt == 'lost':
        page.evaluate('nassfutter.renderer.canvas.releasePointerCapture(nassfutter.stroke.id)')
        page.mouse.move(px+1, py)
    if touch:
        touch.send('Input.dispatchTouchEvent', dict(
            type='touchCancel' if interrupt == 'cancel' else 'touchEnd', touchPoints=[]))
    else:
        page.mouse.up()


def won(page, bonus=False):
    page.wait_for_function("nassfutter.screen==='result'", timeout=25000)
    result = page.evaluate('nassfutter.result')
    assert result['won'] and result['fish'] == 3 and bool(result.get('challengeWon')) == bonus, result


def pipe_pixels(page):
    # In der Rohrmitte liegen weder Grabspuren noch Spritzer.
    return page.evaluate('''() => {
        const r=nassfutter.renderer, x=(r.offsetX+180*r.scale)*r.dpr, y=(r.offsetY+247.5*r.scale)*r.dpr;
        return Array.from(r.c.getImageData(x-16,y-5,32,10).data);
    }''')


def exercise(page, touch, x, reduced, slow):
    def click(selector):
        page.locator(selector).click()

    page.goto(url)
    page.evaluate('''() => {
        localStorage.setItem('nassfutter.progress.v1',
            JSON.stringify({completed:Object.fromEntries(Array.from({length:37},(_,i)=>[i+1,1]))}));
        localStorage.setItem('nassfutter.look.v1',JSON.stringify({outfit:25,bowl:35}));
    }''')
    page.reload()
    click('#btn-level-select')
    assert not page.locator('button[data-challenge="38"]').count()
    click('#btn-map-close')
    click('#btn-play')
    click('#btn-speed')
    paths = page.evaluate('NF.routes[37][0].map(a=>a.path)')
    for path in paths:
        stroke(page, touch, path)
    won(page)
    click('#btn-result-map')
    click('button[data-challenge="38"]')
    assert page.evaluate('nassfutter.engine.challenge.phase') == 'start'
    stroke(page, touch, paths[0][:3], interrupt='cancel' if touch else 'pause')
    if not touch:
        assert page.evaluate('nassfutter.paused')
        click('#btn-resume')
    assert page.evaluate("nassfutter.engine.challenge.phase==='failed' && !nassfutter.stroke")
    click('#btn-restart')
    assert page.evaluate('nassfutter.engine.challenge.phase') == 'start'
    if not touch:
        stroke(page, touch, paths[0][:3])
        stroke(page, touch, paths[0][2:4])
        assert page.evaluate("nassfutter.engine.challenge.phase==='failed'")
        click('#btn-restart')
        stroke(page, touch, paths[0][:3], interrupt='lost')
        assert page.evaluate("nassfutter.engine.challenge.phase==='failed' && !nassfutter.stroke")
        click('#btn-restart')
    curve = paths[0] + paths[1][1:]
    if not slow:
        click('#btn-speed')
    stroke(page, touch, curve, duration=5 if slow else 0)
    if slow:
        click('#btn-speed')
    won(page, bonus=True)

    click('#btn-result-map')
    click('#chapter-tab-2')
    click('button[data-challenge="6"]')
    stroke(page, touch, [[260,305]])
    assert page.evaluate("nassfutter.engine.challenge.phase==='failed'")
    click('#btn-restart')
    page.wait_for_function("nassfutter.engine.challenge.phase==='dig' && nassfutter.renderer.lastEngine===nassfutter.engine")
    assert page.evaluate('nassfutter.renderer.reduced') == reduced
    empty = pipe_pixels(page)
    stroke(page, touch, [[x,305], [x,478], [260,490]])
    stroke(page, touch, [[100,190], [100,76]])
    page.wait_for_function('nassfutter.engine.devices[0].buffer[0]>110', timeout=10000)
    assert page.evaluate('''() => {
        const e=nassfutter.engine, d=e.devices[0];
        return e.challenge.phase==='ready' && d.blocked && !d.emitted.some(Boolean) &&
            !e.bowl.filled && e.fish.filter(f=>f.got).length===1;
    }''')
    blocked = pipe_pixels(page)
    assert blocked != empty
    assert page.evaluate("!nassfutter.audio.telemetry.kinds.release")
    tick = page.evaluate('nassfutter.engine.tick')
    page.wait_for_function('tick=>nassfutter.engine.tick>=tick+15', arg=tick)
    assert pipe_pixels(page) == blocked
    click('#btn-pause')
    assert page.evaluate('''async () => {
        const tick=nassfutter.engine.tick;
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        return nassfutter.paused && nassfutter.engine.tick===tick;
    }''')
    click('#btn-resume')
    assert page.evaluate('nassfutter.engine.challenge.phase') == 'ready'
    stroke(page, touch, [[260,305], [x,305]])
    page.wait_for_function('nassfutter.engine.devices[0].emitted[0]>.01', timeout=5000)
    moving = pipe_pixels(page)
    assert moving != blocked
    if not reduced:
        page.wait_for_function('tick=>nassfutter.engine.tick>=tick+3', arg=page.evaluate('nassfutter.engine.tick'))
        assert pipe_pixels(page) != moving
    won(page, bonus=True)
    assert page.evaluate("nassfutter.audio.telemetry.kinds.release===1")
    page.reload()
    page.wait_for_function('window.nassfutter?.ready')
    assert page.evaluate('''() => {
        const {progress:p, gear, unlockedLevel, fishTotal}=nassfutter;
        return p.completed[6]===3 && p.completed[38]===3 && p.challenges[6] && p.challenges[38]
            && gear.outfit===25 && gear.bowl===35 && unlockedLevel()===39 && fishTotal()===42;
    }''')


with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome')
    print('Chrome', browser.version)
    for w,h,mobile in [(1280,720,False), (390,844,False), (390,844,True), (844,390,True)]:
        errors = []
        reduced = h == 390
        p = browser.new_page(viewport=dict(width=w,height=h), has_touch=mobile, is_mobile=mobile,
                             reduced_motion='reduce' if reduced else 'no-preference')
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
        p.on('requestfailed', lambda req: errors.append(req.url))
        session = p.context.new_cdp_session(p) if mobile else None
        exercise(p, session, 235 if h>w else 285, reduced, slow=h>w)
        assert not errors, errors
        print(w, h, 'Touch' if mobile else 'Maus', 'beide Zusatzaufgaben, 3 Fische und Garderobe gespeichert')
        p.close()
    browser.close()
