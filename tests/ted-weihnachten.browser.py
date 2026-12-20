"""python tests/ted-weihnachten.browser.py · Playwright und Chrome, isolierte Profile."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import json

ROOT = Path(__file__).resolve().parents[1]
KEY = 'ted-christmas-adventure-v5'
steps = dict(intro=3, sweater=2, bauble=2, gift=1)
saved = dict(version=5, started=True, finished=False, motion=False, index=3,
             progress={name: dict(step=n) for name, n in steps.items()})


def check(browser, url, w, h):
    page = browser.new_page(viewport=dict(width=w, height=h), has_touch=w < 1000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(8000)
    act = page.tap if w < 1000 else page.click
    state = lambda: page.evaluate('TED_ADVENTURE.getState()')
    raw = lambda: page.evaluate('(k) => localStorage.getItem(k)', KEY)
    page.goto(url)
    assert raw() is None and page.is_hidden('#resumeButton')
    assert page.inner_text('#startButton') == 'Zu Ted'
    act('#startButton')
    assert page.is_visible('#sceneView') and state()['index'] == 0 and raw()
    page.evaluate('([k,v]) => localStorage.setItem(k,v)', [KEY, json.dumps(saved)])
    page.reload()
    assert raw() == json.dumps(saved)
    assert page.inner_text('.cover-actions .button-gold') == 'Weiterspielen'
    resume, reset = [page.locator(i).bounding_box() for i in ('#resumeButton', '#startButton')]
    assert resume['width'] > reset['width'] and reset['y'] + reset['height'] <= h
    assert page.inner_text('#startButton') == 'Neu starten'
    def restart(selector, accept):
        before, seen = raw(), []
        def answer(dialog):
            seen.append(dialog.type)
            dialog.accept() if accept else dialog.dismiss()
        page.once('dialog', answer)
        act(selector)
        assert seen == ['confirm']
        if not accept:
            assert raw() == before
    restart('#startButton', False)
    act('#resumeButton')
    assert page.get_attribute('#sceneView', 'data-scene-id') == 'gift'
    assert page.evaluate('TED_ADVENTURE.getStep()') == 1
    assert page.locator('.is-done').count() == 3 and not state()['motion']
    page.wait_for_function('TED_ADVENTURE.isPhotoReady()')
    edited = page.evaluate('TED_ADVENTURE.getCurrentPhotoId()')
    act('#compareButton')
    assert page.get_attribute('#lightboxImage', 'data-photo-id') == page.evaluate(
        'id => TED_PHOTOS[id].originalId', edited)
    act('#lightboxChristmas')
    assert page.get_attribute('#lightboxImage', 'data-photo-id') == edited
    act('[data-close-dialog="lightboxDialog"]')
    act('#albumButton')
    count = page.locator('#albumGrid button').count()
    assert count == 12
    act('#albumOriginals')
    assert page.locator('#albumGrid button').count() == 13
    act('[data-close-dialog="albumDialog"]')
    page.reload()
    act('#resumeButton')
    for k, v in saved['progress'].items():
        assert state()['progress'][k] == v
    act('#menuButton')
    restart('#restartButton', False)
    assert page.is_visible('#menuDialog')
    restart('#restartButton', True)
    assert state()['index'] == 0 and not state()['motion']
    assert not any(item['step'] for item in json.loads(raw())['progress'].values())
    act('#homeButton')
    restart('#startButton', True)
    act('#albumButton')
    assert page.locator('#albumGrid button').count() == count
    assert not errors, errors
    print(w, h, 'OK')
    page.close()


# Die erwartete Handlung bleibt unabhängig von den Schritten im Spielstand.
STORY = dict(intro=3, sweater=2, bauble=2, gift=3, portrait=2, nap=1, cozy=2)


def tab_to(page, button):
    for _ in range(12):
        if page.evaluate('document.activeElement.id') == button:
            return
        page.keyboard.press('Tab')
    raise AssertionError(f'{button} mit Tab nicht erreichbar')


def points(page):
    # Der Weg gehört zum Foto. Die versetzte Ziel-Taste gehört nur zum Antippen.
    g = page.evaluate('TED_ADVENTURE.getGeometry()')
    plane = page.locator('#photoPlane').bounding_box()
    assert g['width'] > 0 and g['height'] > 0
    assert all(abs(g[k] - plane[k]) < 1 for k in ('width', 'height'))

    def point(selector):
        x, y = page.eval_on_selector(selector, 'e => [+e.dataset.x, +e.dataset.y]')
        return plane['x'] + x * g['width'], plane['y'] + y * g['height']

    return point('#gameSource'), point('#gameTarget') if page.query_selector('#gameTarget') else None


def touch(cdp, event, *contacts):
    cdp.send('Input.dispatchTouchEvent', {'type': 'touch' + event,
             'touchPoints': [dict(id=i+1, x=x, y=y) for i, (x, y) in enumerate(contacts)]})


def drag(page, cdp, a, b, *, second=False, back=False):
    if cdp:
        touch(cdp, 'Start', a)
        other = [(a[0] - 12, a[1])] if second else []
        if second:
            # Beide Finger greifen dieselbe Taste. Nur der erste zieht zum Ziel.
            touch(cdp, 'Start', a, *other)
        for t in (.5, 1):
            touch(cdp, 'Move', (a[0]+t*(b[0]-a[0]), a[1]+t*(b[1]-a[1])), *other)
        if back:
            touch(cdp, 'Move', a, *other)
        touch(cdp, 'End')
    else:
        page.mouse.move(*a)
        page.mouse.down()
        page.mouse.move(*b, steps=4)
        if back:
            page.mouse.move(*a)
        page.mouse.up()


def unchanged(page, step):
    assert page.evaluate('TED_ADVENTURE.getStep()') == step
    assert not page.query_selector('.is-dragging')
    assert page.is_hidden('#gameTarget')


def crown_misses(page, cdp, a, b):
    x, y = a
    print('  Krone, Weg %.1f px' % (y - b[1]))
    # Rückwärts, quer, zu kurz, nach Erreichen des Ziels zurück zum Anfang.
    for end in [(x, y+12), (x+25, y), (x, (y+b[1])/2), b]:
        drag(page, cdp, a, end, back=end == b)
        unchanged(page, 0)
        page.wait_for_function("""([x,y]) => {
            const r = gameSource.getBoundingClientRect();
            return Math.hypot(r.x+r.width/2-x, r.y+r.height/2-y) < 1;
        }""", arg=a)
    # Zwei getrennt bedienbare Tasten, auch bei kurzen Wegen.
    (page.tap if cdp else page.click)('#gameSource')
    assert page.is_visible('#gameTarget'), 'Nach dem Fehlzug muss ein einzelner Tipp das Ziel zeigen'
    source, target = [page.locator('#game'+name).bounding_box() for name in ('Source', 'Target')]
    for box in (source, target):
        assert min(box['width'], box['height']) >= 44, box
    assert any(source[k]+source[d] <= target[k]+.5 or target[k]+target[d] <= source[k]+.5
               for k, d in (('x', 'width'), ('y', 'height'))), (source, target)
    page.keyboard.press('Escape')
    unchanged(page, 0)


def interruptions(page, cdp, a, b):
    touch(cdp, 'Start', a)
    touch(cdp, 'Move', b)
    assert page.query_selector('.is-dragging')
    touch(cdp, 'Cancel')
    unchanged(page, 0)

    def begin():
        page.mouse.move(*a)
        page.mouse.down()
        page.mouse.move(*b, steps=4)
        assert page.query_selector('.is-dragging')

    begin()
    page.keyboard.press('Escape')
    page.mouse.up()
    unchanged(page, 0)

    page.evaluate("""gameSource.addEventListener('pointerdown',
        e => window.gripId = e.pointerId, {once:true})""")
    begin()
    page.evaluate('gameSource.releasePointerCapture(gripId)')
    page.mouse.move(b[0]+1, b[1])
    page.mouse.up()
    unchanged(page, 0)

    begin()
    # Headless Chrome hält mehrere Tabs «sichtbar». Nur das Verbergen simulieren.
    page.evaluate("""() => {
        Object.defineProperty(document, 'hidden', {value:true, configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
        delete document.hidden;
    }""")
    page.mouse.up()
    unchanged(page, 0)

    begin()
    # Dialog per Tastatur öffnen, während die Maustaste unten bleibt.
    tab_to(page, 'menuButton')
    page.keyboard.press('Enter')
    assert page.is_visible('#menuDialog')
    page.mouse.up()
    page.keyboard.press('Escape')
    page.wait_for_selector('#menuDialog', state='hidden')
    unchanged(page, 0)

    begin()
    old = page.viewport_size
    width = page.evaluate('TED_ADVENTURE.getGeometry().width')
    page.set_viewport_size(dict(width=old['height'], height=old['width']))
    page.wait_for_selector('.is-dragging', state='detached')
    page.mouse.up()
    unchanged(page, 0)
    page.set_viewport_size(old)
    page.wait_for_function('w => Math.abs(TED_ADVENTURE.getGeometry().width - w) < .5', arg=width)


def listen_for_contacts(page):
    # Den lokalen Mixer weiter abspielen lassen und beim Aufruf die Abstände im Foto messen.
    page.evaluate("""() => {
        const play = TedScene.prototype.play;
        window.impacts = [];
        TedScene.prototype.play = function(name, volume, options) {
            if (['cup', 'clink', 'bell'].includes(name)) {
                const balls = Array.from(effectLayer.querySelectorAll('.rolling-bauble'),
                                         e => e.getBoundingClientRect());
                const main = balls[0], other = balls[name === 'clink' ? 1 : 2];
                const gap = other && Math.hypot(main.x + main.width/2 - other.x - other.width/2,
                    main.y + main.height/2 - other.y - other.height/2) - (main.width + other.width)/2;
                impacts.push({name, volume, gap, pan:options.x, wait:options.wait || 0});
            }
            return play.call(this, name, volume, options);
        };
    }""")
    page.click('#soundToggle')
    assert page.get_attribute('#soundToggle', 'aria-pressed') == 'true'


def trace_bauble(page, step):
    # Bereits vor dem Loslassen messen, einschliesslich erstem und letztem sichtbaren Frame.
    page.evaluate("""step => {
        window.framesOfRoll = [];
        function measure() {
            const ball = document.querySelector('#effectLayer .rolling-bauble.is-main');
            const qa = window.TED_ADVENTURE;
            if (ball && qa.getStep() === step+1) {
                const r = ball.getBoundingClientRect(), floor = effectLayer.getBoundingClientRect();
                const companions = effectLayer.querySelectorAll('.rolling-bauble:not(.is-main)');
                framesOfRoll.push([r.x - floor.x, r.y - floor.y, floor.right - r.right,
                    floor.bottom - r.bottom, r.width, floor.width, floor.height,
                    ...Array.from(companions, e => e.getBoundingClientRect().x - floor.x)]);
            }
            if (qa.getStep() === step || qa.isBusy()) requestAnimationFrame(measure);
        }
        requestAnimationFrame(measure);
    }""", step)


def check_bauble(page, step):
    frames = page.evaluate('framesOfRoll')
    assert len(frames) >= 5, frames
    margins = [min(column) for column in list(zip(*frames))[:4]]
    assert min(margins) >= -.5 and min(row[4] for row in frames) > 0, margins
    xs = [row[0] for row in frames]
    if not step:
        # Unter der Pfote erst anrollen und anschliessend wieder zurückfedern.
        assert min(xs) < min(xs[0], xs[-1]) - .005 * frames[0][5], xs
        return
    assert min(xs) < min(xs[0], xs[-1]) - .07 * frames[0][5], xs
    assert all(len(row) == 9 for row in frames)
    starts = [next(i for i, row in enumerate(frames) if abs(row[j]-frames[0][j]) > .5)
              for j in (7, 8)]
    assert 0 < starts[0] < starts[1], starts
    print('  Kugel %.0f x %.0f, %d Frames, Mindestrand L/O/R/U' %
          (*frames[0][5:7], len(frames)), [round(v, 1) for v in margins])


def pointer_action(page, cdp, scene, step):
    act = page.tap if cdp else page.click
    a, b = points(page)
    kind = page.get_attribute('#gameSource', 'data-action')
    if kind == 'tap':
        act('#gameSource')
    elif kind == 'pet':
        if scene == 'cozy' and not step:
            drag(page, cdp, a, (a[0]+80, a[1]+100))
            unchanged(page, step)
        drag(page, cdp, a, (a[0]+16, a[1]+5))
    elif kind == 'drag':
        if scene == 'portrait':
            crown_misses(page, cdp, a, b)
            # Greifen am Rand. Nur der Objektmittelpunkt trifft das echte Ziel.
            a, b = (a[0]+18, a[1]), (b[0]+18, b[1])
        if scene == 'bauble':
            trace_bauble(page, step)
        if scene == 'nap' and not cdp:
            page.mouse.move(*a)
            page.mouse.down()
            page.mouse.move(*b, steps=5)
            before = page.locator('#gameSource').bounding_box()
            page.evaluate("window.dispatchEvent(new Event('resize'))")
            assert page.query_selector('.is-dragging')
            assert page.locator('#gameSource').bounding_box() == before
            page.mouse.up()
        else:
            if scene == 'nap' and page.viewport_size['width'] == 360:
                interruptions(page, cdp, a, b)
                a, b = points(page)
            drag(page, cdp, a, b, second=scene == 'nap')
    else:
        raise AssertionError(kind)


def ready(page):
    page.wait_for_function("() => TED_ADVENTURE.isPhotoReady() && !TED_ADVENTURE.isBusy()")


def replay_bauble(page):
    # Eine korrekte Aktion über zwei Tipps, danach mitten im Rollen neu ansetzen.
    page.tap('#menuButton')
    page.tap('#replaySceneButton')
    ready(page)
    for step in (0, 1):
        page.tap('#gameSource')
        assert page.evaluate('TED_ADVENTURE.getStep()') == step
        page.tap('#gameTarget')
        if not step:
            ready(page)
    page.wait_for_selector('#effectLayer .rolling-bauble.is-main')
    page.tap('#menuButton')
    page.tap('#replaySceneButton')
    ready(page)
    assert page.evaluate('TED_ADVENTURE.getStep()') == 0
    assert page.evaluate("TED_ADVENTURE.getCurrentPhotoId() === TED_STORY.scenes[2].photoId")
    assert not page.query_selector('#effectLayer .rolling-bauble')
    for step in (0, 1):
        page.tap('#gameSource')
        page.tap('#gameTarget')
        if step:
            page.emulate_media(reduced_motion='reduce')
            page.wait_for_selector('#effectLayer .rolling-bauble', state='detached')
        ready(page)
    assert page.is_enabled('#nextButton')
    page.emulate_media(reduced_motion='no-preference')
    page.wait_for_function("!document.body.classList.contains('reduce-motion')")


def play(browser, url, w, h, keyboard=False):
    page = browser.new_page(viewport=dict(width=w, height=h), has_touch=w < 1000,
                            reduced_motion='reduce' if keyboard else 'no-preference')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(8000)
    cdp = page.context.new_cdp_session(page) if w < 1000 and not keyboard else None
    act = page.tap if cdp else page.click
    page.goto(url)
    assert page.get_attribute('#soundToggle', 'aria-pressed') == 'false'
    if keyboard:
        tab_to(page, 'startButton')
        page.keyboard.press('Enter')
    else:
        act('#startButton')
    for i, (scene, n) in enumerate(STORY.items()):
        page.wait_for_selector(f'#sceneView[data-scene-id="{scene}"]')
        ready(page)
        if scene == 'bauble' and not keyboard and not cdp:
            listen_for_contacts(page)
        assert page.get_attribute('#sceneView', 'data-scene-id') == scene
        for step in range(n):
            assert page.evaluate('TED_ADVENTURE.getStep()') == step
            assert page.is_disabled('#nextButton')
            if keyboard:
                tab_to(page, 'gameSource')
                target = page.query_selector('#gameTarget')
                page.keyboard.press('Space' if step % 2 else 'Enter')
                if target:
                    assert page.evaluate('document.activeElement.id') == 'gameTarget'
                    assert page.evaluate('TED_ADVENTURE.getStep()') == step
                    page.keyboard.press('Enter' if step % 2 else 'Space')
                assert not page.evaluate('TED_ADVENTURE.isBusy()')
                assert not page.query_selector('#effectLayer .rolling-bauble, #photoFlash.is-active')
            else:
                pointer_action(page, cdp, scene, step)
            ready(page)
            assert page.evaluate('TED_ADVENTURE.getStep()') == step+1, (scene, step, w, h)
            assert not page.query_selector('.is-dragging')
            assert page.is_enabled('#nextButton') == (step+1 == n)
            if scene == 'portrait' and not step:
                assert page.get_attribute('#gameSource', 'data-symbol') == 'camera'
                assert not page.query_selector('#photoFlash.is-active')
            if scene == 'bauble' and not keyboard:
                check_bauble(page, step)
        if scene == 'bauble' and not keyboard and not cdp:
            sounds = page.evaluate('impacts')
            assert [s['name'] for s in sounds] == ['cup', 'cup', 'clink', 'bell'], sounds
            assert all(abs(s['gap']) < 1 and not s['wait'] for s in sounds[-2:])
            for key in ('volume', 'pan'):
                assert sounds[1][key] > sounds[2][key] > sounds[3][key]
            page.click('#soundToggle')
        if scene == 'bauble' and not keyboard and w == 360:
            replay_bauble(page)
        assert page.evaluate("""() => {
            const qa = window.TED_ADVENTURE, s = TED_STORY.scenes[qa.getState().index];
            return qa.getCurrentPhotoId() === (s.successPhotoId || s.photoId);
        }""")
        if i+1 < len(STORY):
            if keyboard:
                tab_to(page, 'nextButton')
                page.keyboard.press('Enter')
            else:
                act('#nextButton')
    state = page.evaluate('TED_ADVENTURE.getState()')
    assert state['finished'] and {k: v['step'] for k, v in state['progress'].items()} == STORY
    assert not errors, errors
    print(w, h, 'Tastatur / reduziert' if keyboard else 'Touch' if cdp else 'Maus', '15/15')
    page.close()


with ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=ROOT)) as http:
    Thread(target=http.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='chrome')
            print('Chrome', browser.version)
            url = f'http://127.0.0.1:{http.server_port}/ted-weihnachten.html'
            for width, height in [(1366, 768), (360, 800), (844, 390), (568, 284)]:
                check(browser, url, width, height)
                play(browser, url, width, height)
                play(browser, url, width, height, keyboard=True)
            print('Lokaler Dateistart')
            play(browser, (ROOT / 'ted-weihnachten.html').as_uri(), 1366, 768, keyboard=True)
            browser.close()
    finally:
        http.shutdown()
