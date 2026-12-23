"""WebGL-Aufnahmen derselben Standorte aus zwei lokalen Fassungen."""
from argparse import ArgumentParser
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import runpy

from playwright.sync_api import sync_playwright
import browser

AUFBAU = runpy.run_path(str(Path(__file__).with_name('level-blick.py')))['AUFBAU']
# Feste Weltkoordinaten. Auch bei verschobenem Wegpunkt bleibt die Aufnahme gleich.
KAMERAS = {
    2: [
        ('Pruefstand', (136.44,1.58,215.07), (139.8664,1.15,219.9954)),
        ('Rueckweg', (149.56,1.58,233.93), (146.1336,1.15,229.0046)),
        ('Geländer', (143,1.58,224.5), (139.2053,1.15,229.5518)),
        ('Spur', (144,1.58,226.8), (145,.23,230.8)),
        ('Ausgang', (135,1.58,208), (135,.55,216)),
    ],
    7: [
        ('Vorhof', (397.13,66.58,-113.027), (391.53,65.9,-115.181)),
        ('Pförtnerhaus', (361.87,66.58,-126.588), (367.47,65.9,-124.435)),
        ('Anschluss', (392.4,66.58,-114.846), (392.706,63.75,-121.157)),
        ('Brüstung', (392.4,66.58,-114.846), (388.398,63.75,-109.957)),
        ('Terrasse', (381,66.58,-119.2), (400,65.5,-112)),
        ('Tor', (408,66.58,-122.9), (405.84,66.3,-113.5)),
        ('Tür', (397,66.58,-112.7), (401,66.1,-111.54)),
        ('Grat', (280,66.58,-134), (274,64,-132)),
        ('Steig', (273.4,65.95,-131), (277.4,65.1,-134.68)),
        ('Tal', (374,61,-90), (387,62,-117)),
    ],
    12: [
        ('Promenade', (-211,13.58,139), (-197,16.2,130.5)),
        ('Flussseite', (-201,17.2,112), (-199,16.3,130.5)),
        ('Baumreihe', (-199,16,151), (-199,15.5,130)),
        ('Lauben', (-182,13.58,134.5), (-205,16,130.5)),
    ],
}


def aufnehmen(br, spiel, out):
    browser.GAME = spiel.resolve()
    assert (browser.GAME / 'swiss-karte.js').is_file()
    out.mkdir(parents=True, exist_ok=True)
    handler = partial(browser.Handler, directory=str(browser.GAME.parent))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as srv:
        Thread(target=srv.serve_forever, daemon=True).start()
        for n, liste in KAMERAS.items():
            p = br.new_page()
            fehler = []
            p.on('pageerror', lambda e: fehler.append(str(e)))
            p.on('response', lambda r: fehler.append(r.url) if r.status >= 400 else None)
            p.route('**/blick.html', lambda r: r.fulfill(content_type='text/html',
                    body='<script src="../assets/cast/three.min.js"></script>'))
            p.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/blick.html')
            p.evaluate(AUFBAU, [n,None,False,None])
            for name, auge, ziel in liste:
                row = p.evaluate('q=>foto(q,false)', dict(auge=auge, ziel=ziel))
                assert row['tri'] > 0 and row['calls'] > 0
                (out / f'{n:02}-{name}.jpg').write_bytes(b64decode(row['bild']))
            p.close()
            assert not fehler, fehler
            print(out.name, n, len(liste), 'Aufnahmen', flush=True)
        srv.shutdown()


if __name__ == '__main__':
    cli = ArgumentParser(description=__doc__)
    cli.add_argument('out', type=Path)
    cli.add_argument('--vor', type=Path, help='Spielordner des Referenzstands')
    cli.add_argument('--chrome', action='store_true')
    args = cli.parse_args()
    spiel = browser.GAME
    with sync_playwright() as pw:
        br = pw.chromium.launch(channel='chrome' if args.chrome else None,
                                args=['--enable-gpu','--mute-audio'])
        print(br.version, flush=True)
        if args.vor:
            aufnehmen(br, args.vor, args.out / 'Vorher')
        aufnehmen(br, spiel, args.out / 'Nachher')
        br.close()