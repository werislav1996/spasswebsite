"""Zwei über CDP emulierte Finger im Desktop-Chrome. Kein Test auf Mobilhardware."""
from playwright.sync_api import sync_playwright
from scenes import setup, start, leave


def play(page, cdp, game, level, release):
    start(page, game, level)
    if game == 'pong':
        page.keyboard.down('Escape')
        page.keyboard.down('Escape')
        page.keyboard.up('Escape')
        page.wait_for_selector('dialog[open]')
        t = page.evaluate('matchGame.game.t')
        page.wait_for_timeout(100)
        assert page.evaluate('t=>matchGame.game.paused && matchGame.game.t === t', t)
        page.keyboard.press('Escape')
        page.wait_for_function('t=>!matchGame.game.paused && matchGame.game.t>t', arg=t)
    if game == 'tugofwar':
        page.wait_for_function('matchGame.game.t >= matchGame.game.go')
    field = page.locator('#field').bounding_box()
    page.evaluate("""() => {
        const g = matchGame.game, original = g.input.bind(g)
        window.received = []
        g.input = (...args) => { received.push(args); original(...args) }
    }""")

    def touch(kind, contacts):
        points = [dict(id=5 + 4 * p, x=field['x'] + x * field['width'] / 400,
                       y=field['y'] + y * field['height'] / 720) for p, x, y in contacts]
        cdp.send('Input.dispatchTouchEvent', dict(type=kind, touchPoints=points))

    def wait_move(p, x):
        page.wait_for_function("""([p,x]) => received.some(
            ([kind,i,u]) => kind === 'move' && i === p && Math.abs(u-x) < 2
        )""", arg=[p, x])

    touch('touchStart', [(0, 170, 511), (1, 235, 171)])
    assert page.evaluate('[...matchGame.input.pointers.values()].sort()') == [0, 1]
    crossed = [(0, 94, 217), (1, 308, 529)]
    touch('touchMove', crossed)
    wait_move(0, 94)
    wait_move(1, 308)
    page.wait_for_function("""() => {
        const g = matchGame.game, cv = document.querySelector('#field')
        const ctx = cv.getContext('2d'), scale = cv.width / g.w
        return g.fingers.every((f,p) => {
            if (!f || Math.abs(f.x - (p ? 308 : 94)) > 2 || (f.y < 360) === !!p) return false
            // Die kleine Plakette liegt für Mint oberhalb, für Koralle unterhalb des Fingers.
            const x = Math.round(f.x * scale), y = Math.round((f.y + (p ? 23 : -23)) * cv.height / g.h)
            const r = Math.ceil(7 * scale), col = p ? [255,128,108] : [85,245,204]
            const data = ctx.getImageData(x-r, y-r, 2*r, 2*r).data
            let hits = 0
            for (let j = 0; j < data.length; j+=4)
                if (col.every((v,k) => Math.abs(v-data[j+k]) < 4)) hits++
            return hits > 2
        })
    }""")
    if game in ('airhockey', 'pong'):
        assert page.evaluate("""() => {
          const [a,b] = matchGame.game.bats
          return (a.tx ?? a.target) < 96 && (b.tx ?? b.target) > 306 &&
            (a.ty === undefined || (a.ty >= 386 && b.ty <= 334))
        }""")
    touch('touchEnd', [crossed[release]])
    other = 1 - release
    page.wait_for_function("""p => matchGame.input.pointers.size === 1 &&
                              [...matchGame.input.pointers.values()][0] === p""", arg=other)
    touch('touchMove', [(other, 214, 508 if other else 191)])
    wait_move(other, 214)
    assert page.evaluate('p=>!matchGame.game.fingers[p] && !!matchGame.game.fingers[1-p]', release)
    if release == 1:
        # Eine echte Capture-Freigabe lässt Chrome lostpointercapture auslösen.
        page.evaluate("""() => {
            const [id] = matchGame.input.pointers.keys()
            document.querySelector('#field').releasePointerCapture(id)
        }""")
        touch('touchMove', [(other, 173, 201)])
        page.wait_for_function('matchGame.input.pointers.size === 0')
    touch('touchCancel', [])
    page.wait_for_function('matchGame.input.pointers.size === 0')
    assert page.evaluate('matchGame.game.fingers') == [None, None]
    assert page.evaluate('received.filter(e=>e[0]==="cancel").map(e=>e[1])') == [other]
    assert page.evaluate('received.filter(e=>e[0]==="up").map(e=>e[1])') == [release]
    if game in ('airhockey', 'pong'):
        assert page.evaluate("""p => {
          const b = matchGame.game.bats[p]
          return Math.abs((b.tx ?? b.target)-b.x) < .0001
        }""", other)
    if game == 'tugofwar':
        assert page.evaluate('matchGame.game.taps') == [1, 1]
        page.keyboard.press('Space')
        page.keyboard.press('Enter')
        assert page.evaluate('matchGame.game.taps') == [2, 2]
    if game == 'quickdraw':
        assert page.evaluate('matchGame.game.ready') == [True, True]
        assert page.evaluate('matchGame.game.times') == [None, None]
        page.wait_for_function('matchGame.game.signal !== null', timeout=7000)
        touch('touchStart', [(0, 195, 599), (1, 197, 122)])
        touch('touchEnd', [])
        page.wait_for_function('!!matchGame.game.after && matchGame.input.pointers.size === 0')
        assert page.evaluate('matchGame.game.result') == -1
        assert page.evaluate('matchGame.game.score') == [0, 0]
    else:
        # Nochmals beide Finger auflegen und die laufende Eingabe gemeinsam abbrechen.
        touch('touchStart', [(0, 187, 538), (1, 209, 173)])
        assert page.evaluate('matchGame.input.pointers.size') == 2
        if release:
            page.evaluate("window.dispatchEvent(new Event('blur'))")
            page.wait_for_selector('dialog[open]')
            assert page.evaluate('matchGame.game.paused')
            t = page.evaluate('matchGame.game.t')
            page.wait_for_timeout(70)
            assert page.evaluate('matchGame.game.t') == t
            page.locator('.primary').click()
            page.wait_for_function('t=>matchGame.game.t>t', arg=t)
        else:
            w, h = page.viewport_size['width'], page.viewport_size['height']
            page.set_viewport_size(dict(width=h, height=w))
        page.wait_for_function('matchGame.input.pointers.size === 0')
        touch('touchCancel', [])
    assert page.evaluate('matchGame.game.fingers') == [None, None]
    leave(page)
    assert page.evaluate('!matchGame.game && !matchGame.input.pointers.size')
    print(game, level, 'Platz', release + 1, 'zuerst losgelassen, Gegenseite weitergeführt und abgebrochen')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        page, errors = setup(browser, 360, 800)
        cdp = page.context.new_cdp_session(page)
        print('Chrome', browser.version, 'CDP Touch')
        for release in [0, 1]:
            page.emulate_media(reduced_motion='reduce' if release else 'no-preference')
            for game, level, w, h in [('airhockey', 0, 360, 800), ('airhockey', 1, 390, 844),
                                      ('pong', 0, 844, 390), ('tugofwar', 0, 768, 1024),
                                      ('quickdraw', 0, 390, 844)]:
                page.set_viewport_size(dict(width=w, height=h))
                play(page, cdp, game, level, release)
                assert not errors, errors
        browser.close()
