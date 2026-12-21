"""Last Boarding · real WebGL frames from the training scene, plus input and pixel checks.

python -X utf8 tests/last-boarding-visual.py --out PATH --baseline
python -X utf8 tests/last-boarding-visual.py --out PATH --matrix --arsenal --inputs --gallery --video --targets
Raw evidence stays in PATH. --publish writes the contact sheets and WebM files to the specified publication folder.
"""
import argparse
import base64
import html
import io
import json
import runpy
import subprocess
import tarfile
import tempfile
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SCENES = runpy.run_path(str(HERE / 'last-boarding-scenes.py'))
BASE = 'ac20615a3bc215889270a9673967c6e9dbf7724d'
SIZES = [(844, 390), (390, 844), (360, 800), (800, 360), (768, 1024), (1366, 768), (1920, 1080)]
PROFILES = ['auto', '0', '1', '2', '3']
LABELS = ['Automatisch', 'Performance', 'Ausgewogen', 'Qualität', 'Ultra']


def files(baseline):
    if baseline:
        data = subprocess.check_output(['git', 'archive', '--format=tar', BASE, 'last-boarding/*.js',
                                        'last-boarding/*.css', 'last-boarding/index.html'], cwd=ROOT)
        with tarfile.open(fileobj=io.BytesIO(data)) as tar:
            source = {'/' + f.name: tar.extractfile(f).read() for f in tar if f.isfile()}
    else:
        source = SCENES['sources'](False)
    key = '/last-boarding/mission.js'
    game = source[key].decode().replace('\r\n', '\n').replace('requestAnimationFrame(draw);', '')
    tail = 'reset();resize();\n})();'
    assert game.count(tail) == 1
    hook = Path(__file__).with_suffix('.js').read_text(encoding='utf8')
    source[key] = game.replace(tail, 'reset();resize();\n' + hook + '\n})();').encode()
    return source


def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), 'utf8')


def open_lab(browser, url, width=844, height=390, calm=False):
    touch = width < 1000
    p = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch, is_mobile=touch,
                         reduced_motion='reduce' if calm else 'no-preference')
    if not touch:
        # Some Windows touchscreens still report their hardware count under desktop emulation.
        p.add_init_script("Object.defineProperty(navigator, 'maxTouchPoints', {value:0, configurable:true})")
    p.set_default_timeout(90000)
    p.add_init_script("""HTMLElement.prototype.requestPointerLock=undefined;
      let seed=983;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);""")
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e.stack)))
    p.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    p.goto(url)
    assert not errors, errors
    p.wait_for_function('!!window.weaponLab')
    info = p.evaluate('weaponLab.begin()')
    assert info['mobile'] == touch and info['calm'] == calm, (width, height, info)
    return p, errors, info


def capture(p, target, name, **opts):
    data = p.evaluate('weaponLab.frame', opts)
    (target / (name + '.jpg')).write_bytes(base64.b64decode(data))


def compare(p, target):
    for q in PROFILES:
        p.evaluate('weaponLab.profile', q)
        for name, ms in [('peak', 16), ('tail', 94)]:
            capture(p, target, f'q-{q}-{name}', id=0, ms=ms)
    p.evaluate('weaponLab.profile', 'auto')
    for name, opts in [('idle', {'pose': 'idle'}), ('aim', {'ads': True}),
                       ('suppressed', {'silenced': True}), ('reload', {'pose': 'reload'})]:
        capture(p, target, name, **opts)
    for width, height in SIZES[:2]:
        p.set_viewport_size(dict(width=width, height=height))
        p.evaluate("window.dispatchEvent(new Event('resize'))")
        p.evaluate('weaponLab.frame({id:0,ms:16})')
        p.screenshot(path=target / f'ui-{width}.jpg', quality=94)
    p.set_viewport_size(dict(width=844, height=390))
    p.evaluate("window.dispatchEvent(new Event('resize'))")


def arsenal(p, target, ids):
    p.evaluate('weaponLab.profile', '2')
    rows = []
    for i in ids:
        r = p.evaluate('weaponLab.mechanics', i)
        rows.append(r)
        print(i, r['name'], 'fire', pixels(r['ignition'],'fire'), 'ADS', pixels(r['aimed'],'fire'),
              'bolt', r['moving']['travel'], 'cases', max(pixels(r[k],'cases') for k in ['moving','coast','flight']),
              'series', r['series'], flush=True)
        write(target / 'arsenal.json', rows)
    return rows


def pixels(frame, part):
    return (frame.get(part) or {}).get('pixels', 0)


def check_weapons(rows):
    for r in rows:
        for k in ['ignition', 'aimed', 'quiet']:
            result = r[k]
            assert pixels(result, 'fire') > 20, (r['name'], k, result)
            assert result['fire']['centre'] == 0, (r['name'], k, result)
            assert result['fire']['near'] > 15 or result['scope'], (r['name'], k, result)
        assert r['moving']['travel'] > 15 and r['moving']['stroke'] > .001, r['name']
        for group in ['smoke', 'cases']:
            assert max(pixels(r[t], group) for t in ['moving','coast','flight']) > 5, (r['name'],group)
        assert min(r['series']) > 35, (r['name'], r['series'])
        if r['id'] in (11, 12, 25):
            assert pixels(r['moving'], 'belt') > 100, r['name']
        assert r['fresh']['spent'] == 0 < r['tactical']['spent']
        for k in ['fresh','tactical']:
            a, b = r[k]['views']
            assert pixels(r[k]['release'], 'fire') > 35
            assert max(pixels(a,'mag'),pixels(b,'mag')) > 24, (r['name'],k)
            assert min(pixels(a,'hand'),pixels(b,'hand')) > 40, (r['name'],k)
            assert sum(abs(x-y) for x,y in zip(a['handAt'],b['handAt'])) > .008, (r['name'],k)


def matrix(browser, url, dest):
    rows = []
    for w, h in SIZES:
        page, errors, _ = open_lab(browser, url, w, h)
        try:
            for q in PROFILES:
                page.evaluate('weaponLab.profile', q)
                for hz in [20, 30, 60, 120]:
                    opts = dict(hz=hz)
                    result = page.evaluate('weaponLab.shot', opts)
                    rows.append(dict(width=w, height=h, hz=hz, **result))
                    sample = rows[-1]
                    assert result['shots'] == 1 and result['preference'] == q, sample
                    assert pixels(result,'event') > 200 and pixels(result,'fire') > 120, sample
                    assert result['fire']['centre'] == 0 and result['fire']['near'] > 90, sample
            print('Matrix', w, h, 'min fire', min(pixels(r, 'fire') for r in rows[-20:]), flush=True)
            assert not errors, errors
            write(dest / 'matrix.json', rows)
        finally:
            page.close()
    return rows


def inputs(browser, url, dest):
    rows = []
    for w, h, calm in [(844, 390, False), (1366, 768, False), (390, 844, True)]:
        page, errors, _ = open_lab(browser, url, w, h, calm)
        ev = page.evaluate
        try:
            ev('weaponLab.load()')
            if w > 1000:
                page.keyboard.press('c')
                page.mouse.click(w / 2, h / 2)
            else:
                page.tap('#fire')
            shot = ev('weaponLab.inputs()')
            assert shot['shots'] == 1 and not shot['trigger'], shot
            ev('weaponLab.load()')
            ev('weaponLab.pad(true)')
            pad = ev('weaponLab.inputs()')
            ev('weaponLab.pad(false)')
            assert pad['shots'] == 1 and not ev('weaponLab.inputs().trigger')
            def change(k, v):
                assert ev('weaponLab.option', dict(key=k, value=v)) == v
            lighting = {}
            if not calm:
                for q in PROFILES:
                    ev('weaponLab.profile', q)
                    lighting[q] = ev('weaponLab.lightTest()')
                    assert lighting[q]['lit'] > 100, (q,lighting[q])
            changes = {}
            for k, v in [('cameraMotion', 0), ('cameraMotion', 100), ('softFlash', True),
                         ('softFlash', False), ('weaponFX', 0), ('weaponFX', 1), ('weaponFX', 2),
                         ('weaponFX', 3), ('flame', False), ('flame', True), ('cases', False),
                         ('cases', True), ('smoke', False), ('smoke', True)]:
                change(k, v)
                result = ev('weaponLab.quiet()')
                changes[f'{k}={v}'] = result
                if calm or (k, v) in [('softFlash', True), ('weaponFX', 0), ('flame', False)]:
                    assert not pixels(result, 'fire'), (k, v, result)
                if calm or (k, v) == ('cameraMotion', 0):
                    assert max(map(abs, result['rotation'])) < .00001, (k, v, result)
                if not calm and (k, v) == ('cameraMotion', 100):
                    assert max(map(abs, result['rotation'])) > .0001, result
                if calm and k == 'cameraMotion':
                    assert pixels(result['tail'], 'smoke') and pixels(result, 'bolt'), result
                if (k, v) == ('cases', False):
                    assert not pixels(result['tail'], 'cases')
                if (k, v) == ('smoke', False):
                    assert not pixels(result['tail'], 'smoke')
            ev('weaponLab.load()')
            ev('weaponLab.pad(true)')
            ev("window.dispatchEvent(new Event('blur'))")
            assert ev("weaponLab.stage().mode") == 'intro'
            page.reload()
            assert ev('weaponLab.options().weaponFX') == 3
            ev('weaponLab.begin()')
            ev('weaponLab.load()')
            assert ev('weaponLab.inputs().shots') == 0
            rows.append(dict(width=w, height=h, calm=calm, shot=shot, controller=pad, lighting=lighting, changes=changes))
            write(dest / 'inputs.json', rows)
            assert not errors, errors
            print('Eingaben', w, h, calm, flush=True)
        finally:
            page.close()


def gallery(p, target, names):
    p.evaluate('weaponLab.profile', '2')
    for i, name in enumerate(names):
        capture(p, target, f'waffe-{i:02}', id=i, pose='idle')
        capture(p, target, f'feuer-{i:02}', id=i, ms=14)
        capture(p, target, f'laden-{i:02}', id=i, pose='reload', fraction=.305)
    for lens in ['iron', 'dot', 'holo', 'acog']:
        capture(p, target, f'optik-{lens}', id=0, ads=True, optic=lens)
    p.evaluate('weaponLab.frame({id:2,ads:true,ms:16})')
    p.screenshot(path=target / 'zielfernrohr.jpg', quality=94)


def close_targets(p, dest, publish):
    p.evaluate('weaponLab.profile', '2')
    rows = []
    for i in range(29):
        result = p.evaluate('weaponLab.closeTarget', dict(id=i, photos=i in (0, 9)))
        for frame in result['frames']:
            photo = frame.pop('photo')
            if photo:
                (dest / f"treffer-{i}-{frame['ms']}.jpg").write_bytes(base64.b64decode(photo))
        rows.append(result)
        print('Treffer', i, [f['impact'] for f in result['frames']], result['marks'], flush=True)
    write(dest / 'treffer.json', rows)
    for row in rows:
        assert max(f['impact'] for f in row['frames']) > 5 and row['marks'] > 0, row
    write(publish / 'treffer.json', rows)


def sheets(browser, folder, publish, targets=False):
    after, before = folder / 'nachher', folder / 'vorher'
    names = json.loads((after / 'browser.json').read_text(encoding='utf8'))['weapons']
    page = browser.new_page()
    def contact(file, title, sub, columns, entries, cell=436):
        page.set_viewport_size(dict(width=96+cell*columns+14*(columns-1), height=800))
        cards = []
        for image, label in entries:
            alt = html.escape(label)
            data = base64.b64encode(image.read_bytes()).decode('ascii')
            cards.append(f'<figure><img src="data:image/jpeg;base64,{data}" alt="{alt}"><figcaption>{alt}</figcaption></figure>')
        styles = """
        *{box-sizing:border-box;margin:0}body{background:#0c171c;color:#f4f2e8;font:17px Arial,sans-serif;padding:42px 48px}
        header{border-top:3px solid #f1bf61;display:flex;justify-content:space-between;
          color:#f1bf61;padding-top:14px;font:bold 15px Consolas,monospace;letter-spacing:.12em}
        h1{font-size:44px;letter-spacing:-.025em;margin:28px 0 6px}
        p{color:#b0c2c7;font-size:19px;margin-bottom:26px}
        article{display:grid;gap:16px 14px;grid-template-columns:repeat(%%,1fr)}
        figure{background:#1a292e;display:flex;flex-direction:column;justify-content:space-between}
        img{display:block;width:100%;height:auto}
        figcaption{padding:12px 14px;border-top:1px solid #354449;font:bold 17px Arial}
        footer{display:flex;justify-content:space-between;padding-top:24px;font:15px Consolas,monospace;color:#8eabb2}
        """.replace('%%', str(columns))
        page.set_content(f"""<!doctype html><html lang="de"><meta charset="utf-8"><style>{styles}</style>
          <header><span>LAST BOARDING &nbsp; / &nbsp; TED AIRWAYS</span><span>FRACHT 07</span></header>
          <h1>{html.escape(title)}</h1><p>{html.escape(sub)}</p><article>{''.join(cards)}</article>
          <footer><span>Chrome · WebGL 2 · Touch emuliert</span><span>TRAINING</span></footer></html>""")
        page.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
        page.screenshot(path=publish / f'{file}.jpg', full_page=True, quality=92)
    if targets:
        entries = [(after / f'treffer-{i}-{ms}.jpg', f'{names[i]}   /   {ms} ms')
                   for ms in (16, 100, 220, 620) for i in (0, 9)]
        contact('treffer', 'Treffer aus drei Metern',
                'Ziel 01 · Der erste Lichtschein verdeckt einen Teil der Partikel. Die Markierungen bleiben auf der Tasche.',
                2, entries, 656)
        page.close()
        return
    for prefix, title in [('waffe', 'Alle 29 Waffen in Ruhe'), ('feuer', 'Schuss im Hüftanschlag'),
                          ('laden', 'Leeres Nachladen')]:
        entries = [(after / f'{prefix}-{i:02}.jpg', f'{i+1:02}   {name}') for i, name in enumerate(names)]
        contact(prefix, title, 'Gleiche Position am Schiessstand · 844 × 390 · Qualität', 5, entries, 352)
    entries = []
    for label, stem in [('Schuss · 16 ms', 'q-auto-peak'), ('Nachlauf · 94 ms', 'q-auto-tail'),
                        ('Gedämpft', 'suppressed'), ('Magazinwechsel', 'reload')]:
        entries.extend([(before / f'{stem}.jpg', 'Vorher   /   '+label),
                        (after / f'{stem}.jpg', 'Nachher   /   '+label)])
    contact('vergleich', 'Mobile Waffeneffekte', 'TED-AR · 844 × 390 · Automatisch · identische Perspektive', 2, entries, 688)
    entries = [(after / f'q-{q}-{k}.jpg', f'{label}   /   {time} ms')
               for q, label in zip(PROFILES, LABELS) for k, time in [('peak',16), ('tail',94)]]
    contact('stufen', 'Fünf Grafikprofile', 'TED-AR · links der Schuss, rechts der Nachlauf · 844 × 390', 2, entries, 548)
    entries = [(after / f'{stem}.jpg', name) for stem, name in [('q-auto-peak', 'Hüftanschlag'),
               ('optik-iron', 'Offene Visierung'), ('optik-dot', 'Rotpunkt'),
               ('optik-holo', 'Holografisches Visier'), ('optik-acog', 'ACOG'), ('zielfernrohr', 'TED-VENTION · Zielfernrohr mit HUD')]]
    contact('visierung', 'Schuss und Zielbild', 'TED-AR und TED-VENTION · 844 × 390 · 16 ms nach dem Auslösen', 2, entries, 676)
    for w in [390,844]:
        contact(f'touch-{w}', 'Touch im Hochformat' if w==390 else 'Touch im Querformat',
                'TED-AR · Spielbild mit vollständiger Bedienoberfläche', 2,
                [(before / f'ui-{w}.jpg','Vorher'),(after / f'ui-{w}.jpg','Nachher')], w)
    page.close()


def movies(page, publish):
    # Encode the rendered video frame by frame. There is no interpolated pose or optical flow.
    import cv2
    import numpy as np
    page.evaluate('weaponLab.profile', '2')
    for reload, title, ids, rate in [(False, 'schuss', [0,14,9,2,27,25], 96), (True, 'nachladen', [0,14,9,25], 36)]:
        target = publish / (title + '.webm')
        movie = cv2.VideoWriter(str(target), cv2.VideoWriter_fourcc(*'VP80'), 24, (844,390))
        assert movie.isOpened(), 'The local OpenCV build needs WebM / VP8'
        total = 0
        try:
            for i in ids:
                end = page.evaluate('weaponLab.movieStart', dict(id=i, reloading=reload))
                count = round((end+.12)*rate)
                for j in range(count):
                    data = page.evaluate('weaponLab.movieStep', (1/rate if j else 0))
                    pixels = cv2.imdecode(np.frombuffer(base64.b64decode(data), np.uint8), cv2.IMREAD_COLOR)
                    assert pixels.shape == (390,844,3)
                    movie.write(pixels)
                    total += 1
                print('Film', title, i, count, flush=True)
        finally:
            movie.release()
        check = cv2.VideoCapture(str(target))
        try:
            actual = 0
            while True:
                ok, img = check.read()
                if not ok:
                    break
                actual += 1
                assert img.std() > 7, (target, actual)
            assert actual == total, (target, actual, total)
        finally:
            check.release()


def evidence(dest, publish):
    """Publish only this run's checks. Keep raw render and per-object data in the local output directory."""
    def values(name):
        return json.loads((dest / (name + '.json')).read_text(encoding='utf8'))

    def gun(r):
        def peak(part):
            return max(pixels(r[k], part) for k in ('moving', 'coast', 'flight'))

        def reload_min(k, part):
            return min(pixels(v, part) for v in r[k]['views'])

        return dict(name=r['name'], muzzle=pixels(r['ignition'], 'fire'), ads=pixels(r['aimed'], 'fire'),
                    suppressed=pixels(r['quiet'], 'fire'), finalRound=pixels(r['fresh']['release'], 'fire'),
                    centreMax=max(r[k]['fire']['centre'] for k in ('ignition', 'aimed', 'quiet')),
                    series=r['series'], boltTravel=r['moving']['travel'], casePeak=peak('cases'),
                    smokePeak=peak('smoke'), impactPeak=peak('impact'),
                    magazineEmptyMin=reload_min('fresh', 'mag'), magazineTacticalMin=reload_min('tactical', 'mag'),
                    handsMin=min(reload_min(k, 'hand') for k in ('fresh', 'tactical')), switchedTo=r['swapped'])

    def controls(r):
        change = r['changes']
        return dict(viewport=[r['width'], r['height']], reducedMotion=r['calm'], shots=r['shot']['shots'],
                    gamepadShots=r['controller']['shots'], litForeground={k:v['lit'] for k,v in r['lighting'].items()},
                    maxCameraDelta=change['cameraMotion=100']['rotation'],
                    zeroCameraDelta=change['cameraMotion=0']['rotation'],
                    shieldedFlash=pixels(change['softFlash=True'], 'fire'),
                    shieldedSmoke=pixels(change['softFlash=True']['tail'], 'smoke'))

    # One line per viewport/profile/frame-rate combination keeps the matrix readable in diffs.
    body = dict(baseline=BASE, environment=values('browser'), memory=values('memory'),
                measurement='WebGL training. RGB channel delta >= 7. Centre radius 0.9% of render height. '
                            'Touch and controller emulated. Frequencies are input ticks, not measured FPS.',
                weapons=[gun(r) for r in values('arsenal')], input=[controls(r) for r in values('inputs')],
                matrixColumns=['width', 'height', 'profile', 'hz', 'ticksToFirstRender', 'shotDelta',
                               'muzzleDelta', 'nearMuzzle', 'centre'])
    matrix_rows = [[r['width'], r['height'], LABELS[PROFILES.index(r['preference'])], r['hz'], r['ticks'],
                    pixels(r, 'event'), pixels(r, 'fire'), r['fire']['near'], r['fire']['centre']]
                   for r in values('matrix')]
    lines = ',\n'.join('    ' + json.dumps(row, ensure_ascii=False) for row in matrix_rows)
    header = json.dumps(body, ensure_ascii=False, indent=2).removesuffix('\n}')
    (publish / 'messwerte.json').write_text(header + ',\n  "matrix": [\n' + lines + '\n  ]\n}\n', 'utf8')


def run(args):
    dest = args.out / ('vorher' if args.baseline else 'nachher')
    dest.mkdir(parents=True, exist_ok=True)
    publish = args.publish or dest / 'belege'
    publish.mkdir(parents=True, exist_ok=True)
    ThreadingHTTPServer.request_queue_size = 128
    with ThreadingHTTPServer(('127.0.0.1', 0), SCENES['Files']) as server, sync_playwright() as pw:
        server.source = files(args.baseline)
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/last-boarding/'
        browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
        try:
            p, errors, info = open_lab(browser, url)
            print(browser.version, info, flush=True)
            write(dest / 'browser.json', dict(info, browser=browser.version))
            start_memory = p.evaluate('weaponLab.memory()')
            if args.baseline or args.gallery:
                compare(p, dest)
            if args.arsenal:
                rows = arsenal(p, dest, args.ids)
                if not args.baseline:
                    check_weapons(rows)
            if args.gallery:
                gallery(p, dest, info['weapons'])
            if args.video:
                movies(p, publish)
            if args.targets:
                close_targets(p, dest, publish)
            write(dest / 'memory.json', dict(start=start_memory, end=p.evaluate('weaponLab.memory()')))
            assert not errors, errors
            p.close()
            if args.gallery:
                sheets(browser, args.out, publish)
            if args.targets:
                sheets(browser, args.out, publish, True)
            if args.matrix:
                matrix(browser, url, dest)
            if args.inputs:
                inputs(browser, url, dest)
            if not args.baseline and args.matrix and args.arsenal and args.inputs:
                evidence(dest, publish)
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', type=Path, default=Path(tempfile.gettempdir()) / 'boarding-visual')
    parser.add_argument('--publish', type=Path)
    parser.add_argument('--ids', type=int, nargs='+', default=list(range(29)))
    for flag in ('baseline', 'arsenal', 'matrix', 'gallery', 'video', 'inputs', 'targets'):
        parser.add_argument('--' + flag, action='store_true')
    args = parser.parse_args()
    if not any([args.baseline, args.gallery, args.video, args.arsenal, args.inputs, args.matrix, args.targets]):
        args.arsenal = args.matrix = args.inputs = True
    run(args)
