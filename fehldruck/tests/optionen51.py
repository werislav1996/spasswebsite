"""Einstellungen über das echte Menü ändern und im selben Browser erneut laden."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright
from impact import Site, GAME


def pruefen(chrome, url, touch, folder):
    mode = 'touch' if touch else 'desktop'
    size = dict(width=844, height=390) if touch else dict(width=1280, height=780)
    page = chrome.new_page(viewport=size, has_touch=touch, is_mobile=touch)
    page.set_default_timeout(120000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on("console", lambda msg: print(msg.text[:180], flush=True) if msg.type=="error" else None)
    page.on("requestfailed", lambda resp: print(resp.failure,resp.url,flush=True))

    def oeffnen():
        page.goto(url)
        page.wait_for_function("!document.getElementById('menu').hidden || !document.getElementById('fail').hidden")
        assert page.is_hidden("#fail"), errors
        button = page.locator('#options')
        button.tap() if touch else button.click()
        page.wait_for_selector('#settings:visible')
        assert page.locator('#prefs').evaluate('el=>el.scrollWidth<=el.clientWidth+1')

    oeffnen()
    assert page.input_value('#gore') == 'full'
    assert not page.is_checked('#blutverlust')
    assert page.locator('#pref-strip option[value=extreme]').count() == 0
    assert page.locator('#gore option').all_text_contents() == ['Aus', 'Reduziert', 'Voll', 'Extrem', 'Uncut']
    for name, value in [('gore','uncut'), ('koerper','12'), ('physik','einfach')]:
        page.select_option('#'+name, value)
    for name, value in [('schmerz', '0'), ('spurdauer','1'), ('blutmenge','0.71'),
                        ('rufe52','0.68'), ('tropfen54','0.42'), ('nachfedern54','0.71'),
                        ('ausruestung52','0.4'), ('kamera52','0'), ('wand52','0.25')]:
        page.fill('#'+name, value)
    page.check('#blutverlust')
    oeffnen()
    for name, value in [('gore','uncut'), ('koerper','12'), ('physik','einfach'),
                        ('schmerz','0'), ('spurdauer','1'), ('blutmenge','0.71'),
                        ('rufe52','0.68'), ('tropfen54','0.42'), ('nachfedern54','0.71'),
                        ('ausruestung52','0.4'), ('kamera52','0'), ('wand52','0.25')]:
        assert page.input_value('#'+name) == value
    assert page.is_checked('#blutverlust')
    assert 'Spurdauer 55 s' in page.inner_text('#prefs')
    assert 'Tropfen an Verletzungen 42 %' in page.inner_text('#prefs')
    assert 'Nachfedern beim Aufprall 71 %' in page.inner_text('#prefs')
    page.fill('#spurdauer', '2')
    assert 'Spurdauer 105 s' in page.inner_text('#prefs')
    page.fill('#spurdauer', '3')
    assert 'Spurdauer 155 s' in page.inner_text('#prefs')
    if folder:
        folder.mkdir(parents=True,exist_ok=True)
        page.locator('#blutverlust').scroll_into_view_if_needed()
        page.screenshot(path=folder/f'{mode}.png')
    assert not errors, errors
    page.close()
    print(mode, '· Alle neuen Einstellungen und Wiederherstellung geprüft.', flush=True)


if __name__ == '__main__':
    ap = ArgumentParser()
    ap.add_argument('--shots', type=Path)
    args = ap.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0), partial(Site,directory=GAME.parent)) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        chrome = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),
                                    args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for touch in (False,True):
            pruefen(chrome, f'http://127.0.0.1:{host.server_port}/fehldruck/', touch, args.shots)
        chrome.close()
        host.shutdown()
