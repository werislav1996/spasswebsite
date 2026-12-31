"""Mobile Belastungsprobe mit echten WebGL-Ausgaben. Nur für den lokalen Testserver."""
import json
from statistics import median
from huttwil_flugbilder import systeme

# Im Unterschied zum Funktionstest bleibt renderer.render vollständig aktiv.
# Nur die Uhr zwischen Touch-Befehlen und die Dauer des Falls sind gesteuert.
lastprobe = """
  window.huttwilTest = ctx
  const gl = renderer.getContext()
  const pixel = new Uint8Array(4)
  window.messung = []
  window.vorspulen = n => {
    for(let i=0;i<n && !ctx.paused;i++) step(.1, performance.now()+150)
  }
  window.advance = (n=1) => new Promise((resolve,reject) => {
    let vorher
    function bild(now) {
      try {
        const start = performance.now()
        if (vorher) ctx.grafik.messen(now-vorher)
        vorher = now
        if (!ctx.paused) step(.1, start+150)
        draw(.1)
        const cpu = performance.now()-start
        // Die Ausgabe des letzten Bilds einer Sequenz abwarten.
        if(n===1) gl.readPixels(gl.drawingBufferWidth>>1,gl.drawingBufferHeight>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        const error = gl.getError()
        if(gl.isContextLost() || error) throw Error("WebGL "+error)
        const {memory,render,programs} = renderer.info
        const a = ctx.flight
        messung.push({
          phase:ctx.phase, station:a.air()?a.active:null, fov:camera.fov, cpu,
          gesamt: performance.now()-start, synchron:n===1,
          geometrien:memory.geometries, texturen:memory.textures, programme:programs.length,
          breite:gl.drawingBufferWidth, hoehe:gl.drawingBufferHeight,
          aufrufe:render.calls, dreiecke:render.triangles, verluste:ctx.grafik.ausfaelle
        })
        if (--n>0) requestAnimationFrame(bild)
        else resolve(ctx.phase)
      } catch(e) { reject(e) }
    }
    requestAnimationFrame(bild)
  })
  function frame(now) { return
"""


def belasten(page, touch, eine_lupe, datei):
    check = page.evaluate
    check('() => { window.c = huttwilTest }')
    gl_verlust = """() => {
        window.wieder = c.renderer.getContext().getExtension('WEBGL_lose_context')
        if (!wieder) throw Error('WEBGL_lose_context fehlt')
        wieder.loseContext()
    }"""

    def bericht(name):
        werte = check('messung')
        datei.write_text(json.dumps(werte, indent=1), encoding='utf-8')
        t = werte[-1]
        print(name, len(werte), 'Bilder', t['phase'], t['station'], 'Geometrien', t['geometrien'],
              'Texturen', t['texturen'], 'Dreiecke', t['dreiecke'], flush=True)

    def wechsel(art):
        page.tap('#tabletTaste10')
        page.tap('#opModal [data-page="air"]')
        page.tap(f'#opFlugkarte88 [data-flug="{art}"]')
        page.tap('#hofZu')
        check('advance()')
        assert check('c.flight.active') == art
        eine_lupe()

    def tippen(art, n):
        for j in range(n):
            vorher = check('c.flight.state.stufe') if art == 'ac' else check('c.flight.state.zoom')
            touch('aim')
            if art == 'ac':
                assert check('c.flight.state.stufe') == (vorher + 1) % 3
            else:
                assert check('c.flight.state.zoom') != vorher
            assert check('messung.at(-1).dreiecke') > 0
        bericht('Zoom ' + art)
        return n

    bericht('Start')
    # Dieselbe Verstärkung wie beim ersten Aussenposten. Die Einheiten
    # müssen während der Stationswechsel und Schwenks gleichzeitig laufen.
    check('c.vehicles.reinforce(c.missions.entry())')
    for art in ('Mi8', 'Apache', 'BTR80'):
        assert check('k=>c.vehicles.list.some(v=>v.hostile&&v.kind===k)', art), art
    anzahl = tippen('ac', 6)
    for durchgang in range(2):
        for art in [*systeme, 'ac']:
            wechsel(art)
            anzahl += tippen(art, 4 if art == 'ac' else 4 - 2*durchgang)
        # Über mehrere Strassen schwenken, denselben Sektor wieder aufsuchen.
        check('c.flight.focus({x: 220, z: -210})')
        check('advance(3)')
        check('c.flight.focus(c.missions.entry())')
        check('advance(3)')
    assert anzahl == 50
    for runde in range(2):
        if runde:
            check('c.flight.begin()')
            check('advance(2)')
        assert touch('use') == 'ride'
        check('advance(4)')
        bericht('Black Hawk')
        if not runde:
            # Ein echter, absichtlich ausgelöster Verlust des Browsers.
            vorher = check('[c.time,c.phase,c.player.x,c.player.z,c.camera.fov,c.vehicles.list.length]')
            groesse = check('c.canvas.width')
            assert check('c.grafik.ausfaelle') == 0
            check(gl_verlust)
            page.wait_for_function("!document.querySelector('#loading').hidden && c.grafik.schonend")
            assert check("!!localStorage.getItem('fehldruck.huttwil.morgenrot.v1')")
            check('wieder.restoreContext()')
            page.wait_for_function("document.querySelector('#loading').hidden && !c.renderer.getContext().isContextLost()")
            assert check('c.paused && c.grafik.ausfaelle === 1')
            assert check('[c.time,c.phase,c.player.x,c.player.z,c.camera.fov,c.vehicles.list.length]') == vorher
            assert check('c.canvas.width') < groesse
            page.tap('#resume')
            assert check('advance(4)') == 'ride'
            assert check('messung.at(-1).dreiecke > 0 && !c.paused')
            bericht('Wiederhergestellt')
        assert touch('use') == 'fall'
        check('vorspulen(15)')
        assert touch('use') == 'chute'
        check('vorspulen(239)')
        assert check('advance()') == 'foot'
        bericht('Landung')
    daten = check('messung')
    assert check('c.grafik.ausfaelle') == 1
    assert all(t['breite'] and t['hoehe'] for t in daten)
    page.tap('#pause')
    page.tap('#home')
    assert page.locator('#menu').is_visible()
    assert check('c.renderer.getContext().getError()') == 0
    print(anzahl, 'Zoomwechsel · 14 Stationswechsel · 2 Absprünge · 1 absichtlicher Kontextverlust')
    print('Median CPU + WebGL mit Rücklesen',
          round(median(q['gesamt'] for q in daten if q['synchron']), 1), 'ms')
    print('Spitzenwerte', {k: max(q[k] for q in daten) for k in ['geometrien','texturen','programme','dreiecke']})
