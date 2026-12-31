"""CPU-Vergleich im mobilen Chromium mit den echten Kartendaten.

python -B tests/huttwil-schwenk.py [--js PFAD] [--json DATEI] [--vergleich DATEI] [--webgl]

--js kann denselben Ordner aus dem vorherigen Commit enthalten. --vergleich
prüft Zielpunkt und Bildwinkel gegen eine gespeicherte Messung. Nur der
lokale Testserver ersetzt Eingabestrom und WebGL-Aufrufe. Grafikaufbereitung,
Szenenmatrizen, Simulation, Feinde, Sichtprüfung und HUD bleiben aktiv.
Die Werte messen Rechenzeit, keine grafische Bildrate auf einem Telefon.
--webgl rendert nach jeder Messphase zusätzlich ein vollständiges Bild.
"""
import argparse
import json
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from statistics import median
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import GAME, Handler

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--js', type=Path, default=GAME)
parser.add_argument('--json', type=Path)
parser.add_argument('--vergleich', type=Path)
parser.add_argument('--webgl', action='store_true')
args = parser.parse_args()
src = args.js.resolve()
vorher = json.loads(args.vergleich.read_text(encoding='utf-8')) if args.vergleich else None

hook = '  function frame(now) {'
source = (src / 'huttwil/einsatz/spiel.js').read_text(encoding='utf-8')
assert source.count(hook) == 1
instrumented = source.replace(hook, """
  const seen = new Set()
  const bereich = new Set()
  const punkt = camera.position.clone()
  const render3D = renderer.render.bind(renderer)
  renderer.render = () => scene.updateMatrixWorld()
  window.pruefbild = () => {
    const ohneAusgabe = renderer.render
    renderer.render = render3D
    try {
      draw(0)
      const gl = renderer.getContext()
      return {...renderer.info.render, error: gl.getError(), lost: gl.isContextLost()}
    } finally {
      renderer.render = ohneAusgabe
    }
  }
  draw(0)
  window.schwenk = (n, dx, dy, zoom) => {
    const records = []
    for (let j = 0; j < n; j++) {
      let impulse = zoom && (j === 0 || j === 29)
      ctx.controls.sample = () => {
        const input = {dx, dy, zoomCycle: impulse}
        impulse = false
        return input
      }
      const start = performance.now()
      step(1/60, start)
      draw(1/60)
      const total = performance.now() - start
      // Ausserhalb der Messung unterscheiden, wie viele Wachen ins
      // Blickfeld kamen und wie viele davon der Sensor aufklären konnte.
      for (const u of ctx.infantry.units) {
        if (u.spotted > ctx.time) seen.add(u)
        if (u.hp <= 0 || u.layer === 'room' || bereich.has(u)) continue
        punkt.set(u.x, u.y + 1.28, u.z).project(camera)
        if (Math.max(Math.abs(punkt.x), Math.abs(punkt.y), Math.abs(punkt.z)) < 1) bereich.add(u)
      }
      const {x,z} = ctx.flight.center
      records.push({x, z, total, marked: seen.size, imBild: bereich.size, fov: camera.fov})
    }
    return records
  }
  function frame(now) { return
""")
host = (src / 'main.js').read_text(encoding='utf-8')
host = host.replace('await prepareGraphics()', 'void 0')
host = host.replace(' render(0)\n loading=false', ' loading=false')
host = host.replace('s.t+=delta;render(delta)', 's.t+=delta')


class Probe(Handler):
    def translate_path(self, path):
        target = Path(super().translate_path(path))
        if target.is_relative_to(GAME) and target.suffix == '.js':
            return str(src / target.relative_to(GAME))
        return str(target)

    def do_GET(self):
        if self.path.endswith('/main.js'):
            data = host.encode()
        elif self.path.endswith('/einsatz/spiel.js'):
            data = instrumented.encode()
        else:
            return super().do_GET()
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


phasen = [
    ('Start', 16, 0, 0),
    ('Hin', 104, .006, .00285),
    ('Zurück', 104, -.006, -.00285),
    ('Zoom', 60, .002, 0),
    ('Halten', 20, 0, 0),
]
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Probe, directory=GAME.parent)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(
        executable_path=None if Path(pw.chromium.executable_path).exists() else which('chromium'),
        args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
    page = browser.new_page(has_touch=True, is_mobile=True, viewport={'width': 810, 'height': 392})
    page.set_default_timeout(260000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/fehldruck/index.html', wait_until='domcontentloaded')
    page.tap('#huttwil')
    page.wait_for_function("""window.schwenk && document.querySelector('#loading').hidden ||
        !document.querySelector('#reloadGraphics').hidden""")
    assert page.evaluate("!!window.schwenk"), (errors, page.locator('#loading').inner_text())
    page.tap('#op_begin')
    result = {}
    for name, n, dx, dy in phasen:
        records = page.evaluate("q => window.schwenk(...q)", [n, dx, dy, name == 'Zoom'])
        result[name] = records
        times = sorted(x['total'] for x in records)
        print(f"{name:8}  Median {median(times):6.1f} ms   p95 {times[int(.95*n)]:6.1f} ms   "
              f"Max {times[-1]:6.1f} ms   Im Blickfeld {records[-1]['imBild']:3}   "
              f"Kontakte {records[-1]['marked']:3}", flush=True)
        if args.webgl:
            bild = page.evaluate('pruefbild()')
            assert not bild['lost'] and bild['error'] == 0 and bild['triangles'] > 0, bild
            print(f"  WebGL   {bild['calls']} Zeichenaufrufe, {bild['triangles']} Dreiecke", flush=True)
    browser.close()
    assert not errors, errors
    # Das Szenario soll weiterhin viele neue Gegner ins Bild bringen.
    # Verdeckte oder zu kleine Ziele dürfen dabei unmarkiert bleiben.
    assert result['Hin'][-1]['imBild'] > result['Start'][-1]['imBild'] + 20
    assert 0 < result['Start'][-1]['marked'] < result['Hin'][-1]['marked']
    assert result['Hin'][-1]['x'] - result['Start'][-1]['x'] > 500
    assert abs(result['Zurück'][-1]['x'] - result['Start'][-1]['x']) < 30
    assert [result[k][-1]['fov'] for k in ('Hin', 'Zurück')] == [53, 53]
    nah = result['Halten'][-1]['fov']
    assert nah == 2 or (src != GAME.resolve() and nah == 5), nah
    assert any(r['fov'] == 15 for r in result['Zoom'])
    if vorher is not None:
        assert result.keys() == vorher.keys()
        # Alte Aufnahmen haben in der dritten Stufe 5°. Ab dem zweiten
        # Zoomimpuls verändern 2° auch die winkelabhängige Schwenkweite.
        gleich = vorher['Halten'][-1]['fov'] == nah
        verglichen = 0
        for name, records in result.items():
            assert len(records) == len(vorher[name]), name
            for i, rec in enumerate(records):
                if not gleich and (name == 'Halten' or (name == 'Zoom' and i >= 29)):
                    break
                verglichen += 1
                for key in ('x', 'z', 'fov'):
                    alt = vorher[name][i][key]
                    assert abs(rec[key] - alt) < 1e-7, (name, i, key, alt, rec[key])
        print('Zielpunkt und Bildwinkel stimmen in', verglichen, 'vergleichbaren Bildern überein.')
    if args.json:
        args.json.write_text(json.dumps(result), encoding='utf-8')
