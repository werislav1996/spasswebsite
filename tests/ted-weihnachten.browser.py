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
    act('#albumButton')
    count = page.locator('#albumGrid button').count()
    assert count > 0
    act('#albumOriginals')
    assert page.locator('#albumGrid button').count() > 0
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


with ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=ROOT)) as http:
    Thread(target=http.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='chrome')
            for width, height in [(1366, 768), (360, 800), (844, 390)]:
                check(browser, f'http://127.0.0.1:{http.server_port}/ted-weihnachten.html', width, height)
            browser.close()
    finally:
        http.shutdown()
