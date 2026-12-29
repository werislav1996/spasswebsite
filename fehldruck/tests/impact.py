"""Echte Maus-/Touch-Abzüge durch die Spielkamera in vier Bildfolgen.
--vorher verweist auf den unveränderten Ordner fehldruck eines zweiten Checkouts.
Der Testserver gibt die Kamera weder neu vor noch ersetzt er die Waffenphysik.
"""
from argparse import ArgumentParser
from base64 import b64decode
from functools import partial
from html import escape
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright
import browser

SCRIPT = Path(__file__).with_name('impact-kamera.js').read_text('utf8')
GAME = browser.GAME


class Site(browser.Handler):
    def do_GET(self):
        if self.path != '/fehldruck/main.js':
            return super().do_GET()
        source = (browser.GAME / 'main.js').read_text('utf8')
        assert source.count('resize();menu()') == 1
        source = source.replace('requestAnimationFrame(animate)', 'void 0')
        source = source.replace('resize();menu()', SCRIPT + '\n resize();menu()')
        source = ("import {makeGun as probeGun} from './weapons.js'\n"
                  "import {koerper as probePose} from './impact-pose.js'\n"
                  "import {setRounds as probeRounds} from './munition.js'\n" + source)
        if (browser.GAME / 'labor-kamera56.js').is_file():
            source = ("import {ausrichten56 as probeKamera} from './labor-kamera56.js'\n"
                      "import {ruhePose as probeSturz} from './impact-gelenke.js'\n"
                      "import {clear as probeSicht} from './space.js'\n" + source)
        data = source.encode('utf8')
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def serie(page, mobile, kind, folder, baseline, check):
    data, events = [], []

    def bild(name, ticks=0, gore=None):
        if ticks:
            page.evaluate('n => impactCamera.tick(n)', ticks)
        result = page.evaluate('g => impactCamera.frame(g)', gore)
        state = result['state']
        filename = kind + '-' + name + '.jpg'
        (folder / filename).write_bytes(b64decode(result['image'].split(',')[1]))
        state['file'] = filename
        data.append(state)
        events.extend(state['events'])
        return state

    def feuer():
        page.evaluate('impactCamera.aim()')
        if mobile:
            page.locator('[data-key="fire"]').tap()
        else:
            page.mouse.click(534, 285)
        page.evaluate('impactCamera.sample()')

    page.evaluate('args => impactCamera.start(...args)', [kind, mobile])
    bild('0-bereit')
    # f87d249 scheitert bei der ersten beschädigten Scheibe in fx.fracture,
    # da Object.entries keine geerbten Einsatzorte enthält. Das Druckhaus
    # liefert eine vollständige unmodifizierte Vorherfolge für den Vergleich.
    if baseline and kind=='zimmer':
        return data
    if kind == 'brand':
        page.keyboard.press('z')
        page.evaluate('impactCamera.sample()')
    feuer()
    if kind == 'boden':
        first=bild('1-treffer', 13)
        if not baseline:
            for name,mode in [('1b-reduziert','reduced'),('1c-aus','off'),('1d-voll','full')]:
                q=bild(name,gore=mode)
                assert all(q[k]==first[k] for k in ('hp','t','posture','shots','held','drop','sidearm','burn'))
                assert not q['events']
        page.evaluate('impactCamera.tick(29)')
        feuer()
        bild('2-sturz', 22)
        bild('3-knie', 24)
        bild('4-griff', 22)
        bild('5-zielen', 38)
        for i in range(7):
            last = bild('6-feuer', 19)
            if any(e['event']=='hostile' and e.get('from')==1 for e in last['events']):
                break
            if i<6:
                data.pop()
    elif kind == 'naehe':
        q=bild('1-kontakt',9)
        bild('2-spritzer',48)
        bild('3-trocken',294)
        aus=bild('4-aus',gore='off')
        if check and not baseline:
            assert q['kills']==aus['kills']==1 and q['spritzer']>0 and not aus['spritzer'], (q,aus)
    elif kind == 'spuren':
        bild('1-arm',14)
        page.evaluate('impactCamera.tick(25)')
        feuer()
        q=bild('2-brust',6)
        for name,mode in [('3-reduziert','reduced'),('4-aus','off'),('5-voll','full'),('5b-extrem','extreme')]:
            other=bild(name,gore=mode)
            assert all(q[k]==other[k] for k in ('hp','t','spuren','shots','kills'))
        if check and not baseline:
            assert len(set(q['spuren']))>=2, q
            assert other['detail'] and other['gore']=='extreme'
            assert other['spuren']==q['spuren']
            offen=bild('5c-uncut',gore='uncut')
            assert all(q[k]==offen[k] for k in ('hp','t','spuren','shots','kills'))
            q=bild('6-tropfen',47)
            assert q['tropfen']>0,q
    elif kind in ('strahl','glut'):
        if kind=='strahl':
            page.evaluate('impactCamera.halten(38)')
            bild('1-strahl')
            page.evaluate('impactCamera.halten(118)')
        q=bild('2-treffer', 32)
        if check and not baseline:
            assert q['hp']==0 and q['flamme'] and q['russ']==3, q
        q=bild('3-feuer', 148)
        bild('4-aus',gore='off')
        bild('5-voll',gore='full')
        if not baseline:
            bild('5c-uncut',gore='uncut')
        g=bild('6-glut', 248)
        k=bild('7-russ', 430)
        if check and not baseline:
            assert q['flamme'] and g['glut'] and not g['flamme']
            assert not k['glut'] and k['russ']==3 and q['kills']==g['kills']==k['kills']==1
    elif kind in ('arm','kopf','spreng'):
        bild('1-eintritt', 5)
        bild('2-impuls', 13)
        if kind == 'arm' and not baseline:
            for name, mode in [('3-reduziert','reduced'),('4-aus','off'),('5-voll','full'),('5b-extrem','extreme')]:
                bild(name, gore=mode)
        if not baseline:
            bild('5c-uncut',gore='uncut')
        bild('6-lage', 95)
        if kind in ('kopf','spreng'):
            q=bild('7-boden', 386)
            if check and not baseline:
                assert q['stufe']==3 and q['lache'] and not q['head'], q
    elif kind == 'brand':
        bild('1-funken', 26)
        bild('2-flamme', 92)
        bild('3-abwehr', 70)
        bild('4-ausklang', 90)
    else:
        bild('1-anflug', 6)
        bild('2-druck', 23)
        bild('3-bruch', 32)
        bild('4-raum', 180)
    print(kind, [(q['t'], q['hp'], q['posture'] if 'posture' in q else '', q['shots']) for q in data],
          [(e['event'], e.get('zone') or e.get('gun')) for e in events], flush=True)
    if check:
        assert data[0]['low']==mobile
        assert len({(folder/q['file']).read_bytes() for q in data})>=3
        assert any(e['event']=='shot' for e in events), events
        if kind in ('zimmer','redaktion'):
            assert any(e['event']=='boom' for e in events), events
        else:
            assert any(e['event']=='blood' for e in events), events
        if kind == 'brand':
            assert any(e['event']=='focusStart' for e in events) and any(q['burn'] for q in data)
            assert data[-1]['t']<1.1

        if not baseline:
            if kind == 'boden':
                assert any(q['posture']=='fall' for q in data) and any(q['pistol'] for q in data)
                assert data[0]['sidearm'] and data[-1]['held']=='pistol' and data[-1]['weapon']
                assert not data[-1]['sidearm'] and data[-1]['drop']
                assert [e.get('zone') for e in events if e['event']=='blood'][:2]==['legR','legR']
                assert any(e['event']=='hostile' and e.get('from')==1 for e in events)
            if kind == 'arm':
                assert [q['arm'] for q in data[2:6]] == [False,True,True,False], data
                assert [q['loose'] for q in data[2:6]] == [True,False,False,True], data
                assert len({(q['hp'],q['shots'],q['t']) for q in data[2:6]}) == 1
                assert not any(q['events'] for q in data[3:6])
                assert (folder/data[2]['file']).read_bytes() != (folder/data[4]['file']).read_bytes()
            if kind == 'redaktion':
                assert {'redaktionStuhl','redaktionTisch','redaktionTisch-dose','redaktionTisch-flasche'} <= set(data[-1]['marks'])
            if kind == 'zimmer':
                assert {'sprung-20','tisch-20','tisch-20-flasche','tisch-20-dose'} <= set(data[-1]['marks'])
            if kind == 'kopf':
                assert not data[-1]['head']
    return data


def run(chrome, root, folder, touch, kinds, check):
    browser.GAME = root
    folder.mkdir(parents=True, exist_ok=True)
    frames, errors = [], []
    with ThreadingHTTPServer(('127.0.0.1',0), partial(Site, directory=str(root.parent))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        page = chrome.new_page(viewport=dict(width=844,height=390) if touch else dict(width=1152,height=648),
                               has_touch=touch, is_mobile=touch)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if 'Shader Error' in m.text else None)
        page.set_default_timeout(100000)
        try:
            page.goto(f'http://127.0.0.1:{server.server_port}/fehldruck/')
            # Pro Szene wechselt der Spielzustand. Eine ausstehende
            # Maussperre des vorherigen Zustands würde den ersten Abzug
            # verbrauchen. Den eingebauten Ziehmodus vor dem Start wählen.
            if not touch and page.locator('#dragPref').count():
                page.click('#options')
                if page.locator('#dragPref').get_attribute('aria-pressed') != 'true':
                    page.click('#dragPref')
                page.click('#close')
            page.locator('#practice').tap() if touch else page.click('#practice')
            page.wait_for_selector('#game:visible')
            for kind in kinds:
                frames.extend(serie(page, touch, kind, folder, root!=GAME, check))
            assert not errors, errors
        finally:
            (folder/'protokoll.json').write_text(json.dumps(frames,ensure_ascii=False,indent=2),'utf8')
            if errors:
                print(errors[:4])
            page.close()
            server.shutdown()


def galerie(root):
    titles = {'naehe':'Nähe · Übertrag auf Ausrüstung', 'boden':'Beintreffer und Pistolenwechsel', 'arm':'M82 am Waffenarm',
              'kopf':'Schwerer Kopftreffer', 'redaktion':'Druckhaus · Redaktion', 'zimmer':'Hochhaus · Büro 20',
              'brand':'Brandgeschoss im Fokus', 'spuren':'Spuren an Arm und Brust',
              'spreng':'M82A1 mit Explosivmunition', 'strahl':'Flammenwerfer', 'glut':'Brandgeschoss und Ausglühen'}
    modes = {'desktop':'Desktop · 1152 × 648', 'touch':'Touch-Emulation · 844 × 390 · niedrige Grafikstufe'}
    labels = {'uncut':'Uncut','extreme':'Extrem','full':'Voll','reduced':'Reduziert','off':'Aus'}
    html = ['<!doctype html><html lang="de"><meta charset="utf-8">',
            '<meta name="viewport" content="width=device-width,initial-scale=1">',
            '<title>FEHLDRUCK · Spielkameraproben</title>',
            """<style>
            body{margin:auto;padding:20px;max-width:1480px;background:#191b1c;color:#f3f0e8;font:16px/1.35 system-ui}
            a{color:#ffe2a6} h1{letter-spacing:-.02em} h2{margin:36px 0 0;border-top:1px solid #848374;padding-top:14px}
            h3{color:#dfbd82} section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(355px,100%),1fr));gap:13px}
            nav{display:flex;gap:18px;flex-wrap:wrap} img{width:100%;display:block} figure{margin:0;background:#27292b}
            figcaption{padding:8px;font-size:14px} p{max-width:850px} strong{color:#fee6ba}</style>
            <h1>FEHLDRUCK · Spielkameraproben</h1><p>Aufnahmen aus Chrome. Die Zeiten beziehen sich auf die Spielwelt ab Beginn der jeweiligen Szene. Beim Umschalten der Comicgewalt steht die Simulation still. Jedes Bild lässt sich in voller Grösse öffnen.</p>"""]
    reports={}
    for mode in modes:
        for prefix in ('','vorher-'):
            group=prefix+mode
            log=root/group/'protokoll.json'
            if log.is_file():
                reports[group]=json.loads(log.read_text('utf8'))
    html.append('<nav>'+''.join(f'<a href="#{k}">{title}</a>' for k,title in titles.items())+'</nav>')
    for key,title in titles.items():
        if not any(q['file'].startswith(key+'-') for frames in reports.values() for q in frames):
            continue
        html.append(f'<h2 id="{key}">{title}</h2>')
        for group,frames in reports.items():
            rows=[q for q in frames if q['file'].startswith(key+'-')]
            if not rows:
                continue
            name='Vorher' if group.startswith('vorher-') else 'Aktuell'
            mode=modes[group.removeprefix('vorher-')]
            html.append(f'<h3>{name} · {mode}</h3><section>')
            if group.startswith('vorher-') and key=='zimmer':
                html.append('<p>Der alte Stand bricht beim ersten Scheibenschaden in fx.fracture ab. Die vollständige Vergleichsfolge für die Explosion zeigt die Redaktion.</p>')
            for q in rows:
                file = escape(group+'/'+q['file'])
                label = escape(q['file'].split('-',2)[-1][:-4].capitalize())
                if group.startswith('vorher-'):
                    label = 'Vergleichsbild'
                html.append(f'<figure><a href="{file}"><img loading="lazy" alt="{label}" src="{file}"></a>'
                            f'<figcaption><strong>{q["t"]:.3f} s</strong> · {label} · {labels[q["gore"]]}</figcaption></figure>')
            html.append(f'</section><p><a href="{group}/protokoll.json">Ereignisse und Modellzustände</a></p>')
    (root/'index.html').write_text('\n'.join(html)+'</html>', 'utf8')


if __name__ == '__main__':
    ap=ArgumentParser()
    ap.add_argument('--shots', required=True, type=Path)
    ap.add_argument('--vorher', type=Path)
    ap.add_argument('--gpu', action='store_true')
    ap.add_argument('--mode', choices=['desktop','touch','beide'], default='beide')
    ap.add_argument('--szene', nargs='+', default=['boden','arm','kopf','redaktion','zimmer','brand','spuren','spreng','strahl','glut'])
    ap.add_argument('--diagnose', action='store_true')
    args=ap.parse_args()
    with sync_playwright() as pw:
        engine = ['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader']
        chrome=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),args=engine)
        try:
            for touch in [False,True]:
                mode='touch' if touch else 'desktop'
                if args.mode not in ('beide',mode):
                    continue
                if args.vorher:
                    run(chrome,args.vorher.resolve(),args.shots/('vorher-'+mode),touch,args.szene,not args.diagnose)
                run(chrome,GAME,args.shots/mode,touch,args.szene,not args.diagnose)
        finally:
            chrome.close()

    galerie(args.shots)
