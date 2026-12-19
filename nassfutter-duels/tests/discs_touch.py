"""Drei Tischspiele in Chrome. Nur Touch-Eingaben, kein Umsetzen von Kugeln oder Steinen."""
from playwright.sync_api import sync_playwright
from scenes import setup, start, leave
from browser import send

# Aufzeichnungen als (Platz, Ziel-x, Ziel-y, x auf dem Kraftbalken).
# Beide Partien enthalten ein Foul, das freie Setzen und Schwarz im eigenen Stoss.
matches = [
    [
        (0,202,271,184), (1,224,317,108), (1,253,243,145), (0,166,297,104),
        (0,118,253,145), (1,236,162,145), (0,176,281,113), (0,174,170,145),
        (1,157,484,125), (1,336,478,145), (1,306,377,131),
    ],
    [
        (1,187,249,191), (0,173,307,108), (0,158,246,110), (0,192,205,145),
        (0,290,555,145), (1,200,249,169), (0,273,227,145), (1,108,319,119),
        (1,146,556,145), (0,276,215,145), (1,188,254,110), (1,237,163,145),
        (0,337,280,135), (0,291,191,113),
    ],
]

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page, errors = setup(browser, 400, 840)
    page.emulate_media(reduced_motion='no-preference')
    page.evaluate("duelsData.audio.mute = true")
    page.evaluate("async()=>{window.testTools=await import('./tests/play.js')}")
    for first, strokes in enumerate(matches):
        page.evaluate("(p)=>{duelsData.first=p;duelsData.chars=p?[1,2]:[0,3]}", first)
        start(page, 'billiards')
        def press(u, v):
            send(page, 400 - u if p else u, 720 - v if p else v)

        for i, (p, x, y, power) in enumerate(strokes):
            assert page.evaluate("matchGame.game.turn") == p, (first, i)

            if page.evaluate("matchGame.game.free"):
                assert i == (1 if first else 3)
                placement = (96, 285) if first else (237, 261)
                press(*placement)
                press(200, 630)
                assert not page.evaluate("matchGame.game.free")
            press(x, y)
            press(power, 630)
            press(330, 630)
            assert page.evaluate("matchGame.game.shots") == i + 1
            # Ausschliesslich die Wartezeit zwischen zwei echten Gesten beschleunigen.
            page.evaluate("testTools.settle(matchGame.game)")
        page.wait_for_selector('dialog[open] .actors')
        result = page.evaluate("matchGame.game.receipt")
        assert not errors, errors
        print('Startplatz', first + 1, result['stat'], result['score'], result['winner'])
        assert result['score'] == ([4, 4] if first else [2, 4]) and result['winner'] == 1 - first
        assert page.evaluate("matchGame.game.cleared && matchGame.game.firstContact===2 && matchGame.game.fouls===1")
        assert page.evaluate("matchGame.game.sunk") == [2]
        page.locator('.primary').click()
        page.wait_for_function('matchGame.game?.t>0')
        assert page.evaluate("matchGame.game.shots===0 && !matchGame.game.free && !matchGame.game.origin")
        leave(page)
    cdp = page.context.new_cdp_session(page)
    for seat in (0, 1):
        for level in (0, 1):
            for game in ('coins', 'fingerfootball'):
                p = seat
                page.evaluate('(p)=>{duelsData.first=p}', p)
                start(page, game, level)
                rect = page.locator('#field').bounding_box()

                def touch(kind, x=0, y=0):
                    a, b = (400-x, 720-y) if p else (x, y)
                    points = [] if kind in ('touchCancel', 'touchEnd') else [
                        dict(id=5, x=rect['x'] + a * rect['width'] / 400, y=rect['y'] + b * rect['height'] / 720)
                    ]
                    cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': points})

                y = 536 if game == 'coins' else 524 if level else 511
                touch('touchStart', 200, y)
                touch('touchMove', 200, y-50)
                touch('touchCancel')
                assert page.evaluate('!matchGame.game.pull && !matchGame.game.pick && !matchGame.game.moving')
                if game == 'coins':
                    for length in (20, 105, 129, 240):
                        x, y, p = page.evaluate('[matchGame.game.coin.x,matchGame.game.coin.y,matchGame.game.turn]')
                        touch('touchStart', x, y)
                        touch('touchMove', x, y-length)
                        actual = page.evaluate('matchGame.game.power')
                        assert abs(actual - min(1, length * 4 / 730)) < .005, (length, actual)
                        touch('touchEnd')
                        page.evaluate('testTools.settle(matchGame.game)')
                        assert page.evaluate('!matchGame.game.moving')
                else:
                    touch('touchStart', 200, y)
                    touch('touchMove', 171, y+117)
                    touch('touchEnd')
                    assert page.evaluate('matchGame.game.shots===1')
                    page.evaluate('testTools.settle(matchGame.game)')
                leave(page)
    assert not errors, errors
    print('Touch-Gesten auf beiden Fussball- und Münztischen mit beiden Startplätzen')
    browser.close()
