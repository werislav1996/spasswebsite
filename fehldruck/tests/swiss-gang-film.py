"""SWISSMAN 01 in Chrome aufnehmen und bildgenau als VP8-Paare montieren."""
from argparse import ArgumentParser
from base64 import b64decode
from functools import cache, partial
from http.server import ThreadingHTTPServer
from io import BytesIO
import json
import os
from pathlib import Path
import shutil
from statistics import median
from subprocess import PIPE, Popen
from threading import Thread

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
import browser as server
from browser import Handler, GAME, graphics

# Erstes Bild inklusive, Ende exklusiv. Vollständige 120 Hz ergeben bei
# der Ausgabe mit 30 Bildern/s eine Zeitlupe ohne berechnete Zwischenbilder.
SZENEN = {
    'patrouille': ('Patrouille', 240, 576, 'Stockflur'),
    'wende': ('Kehrtwende', 108, 300, 'Küche'),
    'tuer': ('Türstopp', 340, 504, 'Diele  /  Tür 7'),
    'treppe': ('Abstieg', 1672, 1864, 'Treppenhaus'),
    'deckung': ('Deckungswechsel', 4, 204, 'Diele'),
    'desktop': ('Spieleransicht', 2440, 2620, 'Desktop  /  1366 × 768'),
    'touch': ('Spieleransicht', 2440, 2620, 'Touch  /  844 × 390'),
}
HAKEN = """
 const {aufbau}=await import('./tests/swiss-gang-bild.mjs')
 window.film=aufbau({actors,options,render,emit,start(stand){
  clear();s=stand;resetFocus(s);selectMap();resetTrigger(s.w);previous=null;fx.reset();strip.reset()
  $('menu').hidden=true;$('game').hidden=false;options.mobile=controls.mobile()
  return edition
 }})
"""


class Lokal(Handler):
    def do_GET(self):
        if self.path == '/fehldruck/main.js':
            js = (server.GAME / 'main.js').read_text('utf8')
            js = js.replace('function animate(now){', 'function animate(now){if(s.sw)return;')
            js = js.replace('resize();menu()', HAKEN + '\n resize();menu()')
        elif self.path == '/fehldruck/tests/swiss-gang-bild.mjs':
            js = (GAME / 'tests' / 'swiss-gang-bild.mjs').read_text('utf8')
        elif self.path == '/fehldruck/swiss-zuerich-bild.js':
            # Nur im Test die Originalstufen des Hauses einzeln zugänglich machen.
            js = (server.GAME / 'swiss-zuerich-bild.js').read_text('utf8') + '\nexport {haustreppe}'
        else:
            return super().do_GET()
        data = js.encode()
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def pruefseite(chrome, url, mobil, fehler):
    w, h = (844, 390) if mobil else (1366, 768)
    p = chrome.new_page(viewport={'width': w, 'height': h}, is_mobile=mobil, has_touch=mobil)
    p.on('pageerror', lambda e: fehler.append(str(e)))
    p.on('response', lambda r: fehler.append((r.url, r.status)) if r.status >= 400 else None)
    p.on('console', lambda m: fehler.append(m.text) if m.type == 'error' else None)
    p.goto(url, wait_until='domcontentloaded')
    p.wait_for_selector('#swissman:visible, #fail:visible', timeout=90000)
    if fehler or p.locator('#fail').is_visible():
        raise RuntimeError(fehler or 'Laden fehlgeschlagen')
    return p


def messen(p, ziel, gpu, version):
    def kennzahlen(werte):
        return dict(median=median(werte), p95=sorted(werte)[int(.95*len(werte))])
    takte = []
    for _ in range(3):
        takte.extend(p.evaluate('film.last()'))
    mehrfach = [r for r in takte if r[3] >= 2]
    assert len(takte) == 270 and mehrfach
    werte = dict(chrome=version, gpu=gpu, bilder=len(takte), mehrfach=len(mehrfach),
                 maximal=max(r[3] for r in takte), intervall=kennzahlen([r[1] for r in takte]),
                 berechnung=kennzahlen([r[2] for r in takte]),
                 gruppe=kennzahlen([r[1] for r in mehrfach]))
    print(ziel, werte, flush=True)
    ziel.write_text(json.dumps(dict(**werte, takte=takte), ensure_ascii=False), 'utf8')


def drehen(p, name, ziel, probe):
    _, anfang, ende, _ = SZENEN[name]
    spiel = name in ('desktop', 'touch')
    daten = p.evaluate('film.beginnen', 'spieler' if spiel else name)
    assert daten == dict(mobile=name == 'touch', id='swiss01/A/2'), daten
    bilder = range(anfang, ende)
    if probe:
        bilder = sorted(set([anfang, (anfang+ende)//2, ende-1, *range(anfang, ende, 20)]
                            + ([405, 406, 407, 414, 422, 436] if name == 'tuer' else [])
                            + ([301, 305, 368, 388, 401, 408, 508, 509, 513, 520] if name == 'patrouille' else [])
                            + ([1692, 1702, 1762, 1763, 1769] if name == 'treppe' else [])
                            + ([2594, 2595, 2601] if spiel else [])))
    ziel.mkdir(exist_ok=True, parents=True)
    spur = []
    for i in bilder:
        f = p.evaluate('film.bild', i)
        spur.append(f['spur'])
        if f.get('abstand') is not None:
            print('Sohlenabstand', i, f['abstand'], 'm', flush=True)
        data = p.screenshot(type='jpeg', quality=96) if spiel else b64decode(f['daten'])
        (ziel / f'{i:04}.jpg').write_bytes(data)
    assert name != 'tuer' or f['tuer']
    if name == 'deckung':
        assert f['seit'] > 1.4
        print('Seitlicher Weg', f['seit'], 'm', flush=True)
    (ziel / 'spur.json').write_text(json.dumps(spur), 'utf8')
    print(name, len(spur), flush=True)


def aufnahme(a):
    server.GAME = a.basis.resolve()
    ziel = (a.roh / 'probe' if a.probe else a.roh) / a.modus
    ziel.mkdir(exist_ok=True, parents=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Lokal, directory=server.GAME.parent)) as web, sync_playwright() as pw:
        Thread(target=web.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', args=['--enable-gpu', '--use-angle=d3d11', '--mute-audio'])
        gpu = graphics(browser)
        try:
            for mobil in [False, True]:
                namen = [n for n in a.szenen if (n == 'touch') == mobil]
                if not namen and not a.messen:
                    continue
                fehler = []
                p = pruefseite(browser, f'http://127.0.0.1:{web.server_port}/fehldruck/', mobil, fehler)
                if a.messen:
                    messen(p, ziel / ('touch.json' if mobil else 'desktop.json'), gpu, browser.version)
                for name in namen:
                    drehen(p, name, ziel / name, a.probe)
                    assert not fehler, fehler
                p.close()
                assert not fehler, fehler
        finally:
            browser.close()
            web.shutdown()


@cache
def schrift(datei, groesse):
    # Die Beschriftung bleibt ausschliesslich im fertigen Film.
    for name in datei:
        try:
            return ImageFont.truetype(name, groesse)
        except OSError:
            pass
    return ImageFont.load_default(size=groesse)


def paar(pfade, name, i, langsam):
    titel, anfang, ende, ort = SZENEN[name]
    w, h = {'desktop': (960, 540), 'touch': (844, 390)}.get(name, (768, 480))
    dunkel, papier, marke = '#121819', '#f6f2e7', '#72e3cf'
    montage = Image.new('RGB', (2*w+4, h+114), dunkel)
    d = ImageDraw.Draw(montage)
    klein = schrift(('consolab.ttf', 'DejaVuSansMono-Bold.ttf'), 22)
    gross = schrift(('arialbd.ttf', 'DejaVuSans-Bold.ttf'), 32)
    d.text((20, 32), titel, font=gross, fill=papier, anchor='lm')
    d.text((2*w-16, 32), '0,25×   ZEITLUPE' if langsam else '1×   ECHTZEIT',
           font=klein, anchor='rm', fill=marke if langsam else papier)
    d.text((w, 32), f'TAKT {i:04}    {i/120:.3f} s'.replace('.', ','), font=klein, fill=papier, anchor='mm')
    for j, (pfad, wort, farbe) in enumerate(zip(pfade, ('VORHER   /   7df2753', 'NACHHER'), ('#ffc376', marke))):
        x = j*(w+4)
        with Image.open(pfad / f'{i:04}.jpg') as bild:
            if bild.size != (w, h):
                bild = bild.resize((w, h), Image.Resampling.LANCZOS)
            montage.paste(bild, (x, 62))
        d.text((x+20, h+88), wort, font=klein, anchor='lm', fill=farbe)
        d.text((x+w-20, h+88), ort, font=klein, anchor='rm', fill=papier)
    d.rectangle((0, 58, round((2*w+3)*(i-anfang+1)/(ende-anfang)), 61), fill=marke)
    return montage


def montage(a):
    a.ziel.mkdir(exist_ok=True, parents=True)
    werk = Path(os.getenv('LOCALAPPDATA', '')) / 'ms-playwright'
    ffmpeg = shutil.which('ffmpeg') or next(werk.glob('ffmpeg-*/ffmpeg-win64.exe'))
    daten = {'spalten': ['Takt', 'Bildintervall (ms)', 'Simulation und Renderaufruf (ms)', 'Wachen']}
    for reihe, root in [('erstlauf', a.roh), ('wiederholung', a.roh / 'wiederholung'),
                        ('sichtkegel', a.roh / 'sichtkegel')]:
        staende = ('nachher',) if reihe == 'sichtkegel' else ('vorher', 'nachher')
        protokolle = {f'{stand}-{profil}': root / stand / (profil+'.json')
                      for stand in staende for profil in ('desktop', 'touch')}
        if all(p.is_file() for p in protokolle.values()):
            daten[reihe] = {k: json.loads(p.read_text('utf8'), parse_float=lambda x: round(float(x), 2))
                            for k, p in protokolle.items()}
    if len(daten) > 1:
        (a.ziel / 'bildzeiten.json').write_text(json.dumps(daten, ensure_ascii=False), 'utf8')
    for name in a.szenen:
        _, anfang, ende, _ = SZENEN[name]
        pfade = [a.roh / stand / name for stand in ('vorher', 'nachher')]
        alt, neu = [json.loads((p / 'spur.json').read_text('utf8')) for p in pfade]
        assert len(alt) == len(neu) == ende-anfang
        for i, (x, y) in enumerate(zip(alt, neu), anfang):
            assert x[0] == i == y[0] and all(abs(u-v) < 1e-6 for u, v in zip(x, y)), (name, i, x, y)
        cmd = [str(ffmpeg), '-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe',
               '-framerate', '30', '-vcodec', 'mjpeg', '-i', 'pipe:0', '-c:v', 'libvpx',
               '-deadline', 'good', '-cpu-used', '4', '-threads', '4', '-b:v', '3300k', '-qmin', '4', '-qmax', '23',
               '-g', '30', '-pix_fmt', 'yuv420p', str(a.ziel / (name+'.webm'))]
        with Popen(cmd, stdin=PIPE) as encoder:
            for schritt in (4, 1):
                for i in range(anfang, ende, schritt):
                    bild = paar(pfade, name, i, schritt == 1)
                    if i == anfang and schritt == 4:
                        bild.save(a.ziel / (name+'.jpg'), quality=90)
                    data = BytesIO()
                    bild.save(data, format='JPEG', quality=96, subsampling=0)
                    encoder.stdin.write(data.getvalue())
            encoder.stdin.close()
            assert encoder.wait() == 0
        print(name, ende-anfang, 'Paare,', (ende-anfang)*5//4, 'Filmbilder', flush=True)


def pruefen(a):
    """Galerie offline in Chrome durchspielen und Sprungmarken kontrollieren."""
    a.roh.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', args=['--mute-audio'])
        fehler = []
        try:
            p = browser.new_page(viewport={'width': 1366, 'height': 768})
            p.on('pageerror', lambda e: fehler.append(str(e)))
            p.goto((a.ziel.resolve() / 'index.html').as_uri())
            for name in a.szenen:
                _, start, ende, _ = SZENEN[name]
                p.locator(f'nav a[href="#{name}"]').click()
                p.wait_for_function("name => video.currentSrc.endsWith('/'+name+'.webm') && video.readyState >= 1", arg=name)
                dauer = p.evaluate('video.duration')
                assert abs(dauer-(ende-start)/24) < .003, (name, dauer)
                p.locator('#schnell').click()
                p.wait_for_function('video.ended || video.error')
                assert p.evaluate('video.ended && !video.error')
                p.locator('#langsam').click()
                p.wait_for_function('!video.seeking && !video.paused')
                assert p.evaluate('video.currentTime >= echt/30 - .001')
                for knopf, diff in [('marke', 0), ('weiter', 1), ('zurueck', 0)]:
                    p.locator('#'+knopf).click()
                    p.wait_for_function('!video.seeking && video.readyState >= 2')
                    assert p.evaluate('d=>video.paused && takt()===marke+d', diff)
                    if knopf != 'zurueck':
                        p.screenshot(path=a.roh / f'{name}-{knopf}.jpg', quality=92)
                p.locator('#spur').focus()
                p.keyboard.press('Home')
                p.wait_for_function('!video.seeking && takt() === von')
                print(name, dauer, 's', p.evaluate('marke'), flush=True)
            p.set_viewport_size({'width': 390, 'height': 844})
            assert p.evaluate('document.body.scrollWidth <= innerWidth')
            assert not fehler, fehler
        finally:
            browser.close()


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('modus', choices=['vorher', 'nachher', 'montage', 'pruefen'])
    parser.add_argument('--basis', type=Path, default=GAME, help='Spielverzeichnis des aufzunehmenden Stands')
    parser.add_argument('--roh', type=Path, required=True, help='Arbeitsordner ausserhalb der Galerie')
    parser.add_argument('--ziel', type=Path, default=GAME / 'previews' / 'gang')
    parser.add_argument('--szenen', nargs='*', choices=SZENEN, default=list(SZENEN))
    parser.add_argument('--probe', action='store_true', help='Stichproben einschliesslich des Türstopps aufnehmen')
    parser.add_argument('--messen', action='store_true')
    args = parser.parse_args()
    if args.modus == 'montage':
        montage(args)
    elif args.modus == 'pruefen':
        pruefen(args)
    else:
        aufnahme(args)
