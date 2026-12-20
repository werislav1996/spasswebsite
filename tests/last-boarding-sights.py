"""Run from the repo root. BOARDING_SHOTS receives three local contact sheets."""
import json
import os
import runpy
import tempfile
from html import escape
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve()
ROOT = HERE.parents[1]
OUT = Path(os.getenv('BOARDING_SHOTS', tempfile.gettempdir())) / 'visiere'
arsenal = runpy.run_path(str(HERE.with_name('last-boarding-arsenal.py')))
OPTICS = ['iron', 'dot', 'holo', 'acog']


def inject(route):
    source = (ROOT / 'last-boarding/mission.js').read_text(encoding='utf8')
    scope = HERE.with_name('last-boarding-arsenal.js').read_text(encoding='utf8')
    checks = HERE.with_suffix('.js').read_text(encoding='utf8')
    end = 'reset();resize();requestAnimationFrame(draw);\n})();'
    assert end in source
    source = source.replace(end, 'reset();resize();\n'+scope+'\n'+checks+'\n})();')
    route.fulfill(body=source.replace('requestAnimationFrame(draw);', ''), content_type='text/javascript')


def sheet(browser, url, width, height, dpr):
    folder = OUT / str(width)
    folder.mkdir(exist_ok=True, parents=True)
    page = browser.new_page(viewport=dict(width=width, height=height),
                            has_touch=dpr > 1, device_scale_factor=dpr)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.add_init_script("localStorage.setItem('ted.boarding.quality','2');")
    page.route('**/mission.js*', inject)
    page.goto(url, timeout=90000)
    assert not errors, errors
    page.evaluate('armTest.start()')
    rows = []
    html = [f'''<!doctype html><html lang="de"><meta charset="utf-8"><title>Visiere {width} × {height}</title>
<style>body{{background:#101a1f;color:#e4ecee;font:14px system-ui;margin:2rem}}
main{{display:grid;grid-template-columns:repeat(4,minmax(190px,1fr));gap:.65rem}}
a{{text-decoration:none;color:inherit;background:#1c3038;padding:.6rem}}img{{display:block;width:100%;margin:.45rem 0}}
.review{{outline:2px solid #f9bf63}}.error{{outline:3px solid #f44}}b{{color:#f9bf63}}</style>
<h1>Training · {width} × {height} · DPR {dpr}</h1>
<p>29 Modelle × 4 Visierungen. Die Bilder öffnen die unbeschnittene Aufnahme. Δ in CSS-Pixeln, B/H am hinteren 3D-Ring.
Bei Präzisionsoptiken ist der Tubus im vollen Anschlag ausgeblendet.</p>
<p><b>Orange</b> markiert die grössten und kleinsten Ringdurchmesser je Optik sowie besondere Montagepunkte für die Sichtprüfung. Rot markiert Grenzwertverletzungen.</p><main>''']
    for i in range(29):
        for optic in OPTICS:
            row = page.evaluate('args=>measureSight(...args)', [i, optic])
            row['file'] = f'{i:02}-{optic}.png'
            row['error'] = row['offset'] > 2 or abs((row['ratio'] or 1) - 1) > .02
            page.screenshot(path=folder / row['file'], scale='css', animations='disabled')
            rows.append(row)
        assert not errors, errors
    page.close()
    for row in rows:
        sizes = [r['diameter'] for r in rows if r['optic'] == row['optic'] and r['diameter']]
        review = (sizes and row['diameter'] in (min(sizes), max(sizes))) or row['id'] in (5, 10, 14, 16, 17, 24)
        row['review'] = bool(review)
        cls = 'error' if row['error'] else 'review' if review else ''
        ratio = f" · B/H {row['ratio']:.4f}" if row['ratio'] else ''
        name = escape(row['name'])
        html.append(f"""<a class="{cls}" href="{row['file']}">{row['id']:02} · {name} · {row['optic']}
<img loading="lazy" src="{row['file']}" alt="{name} {row['optic']}">Δ {row['offset']:.3f} px{ratio}</a>""")
    (folder / 'index.html').write_text('\n'.join(html)+'</main></html>', encoding='utf8')
    (folder / 'messung.json').write_text(json.dumps(rows, indent=1), encoding='utf8')
    print(width, len(rows), 'max px', max(r['offset'] for r in rows),
          'max B/H deviation', max(abs((r['ratio'] or 1)-1) for r in rows), flush=True)
    assert len(rows) == 116 and not any(r['error'] for r in rows), folder


if __name__ == '__main__':
    ThreadingHTTPServer.request_queue_size = 128
    with ThreadingHTTPServer(('127.0.0.1', 0), arsenal['Files']) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
        for size in [(390, 844, 2), (844, 390, 2), (1366, 768, 1)]:
            sheet(browser, f'http://127.0.0.1:{server.server_port}/last-boarding/', *size)
        browser.close()
        server.shutdown()
