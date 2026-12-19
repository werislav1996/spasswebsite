"""Echte Canvas-Matrizen bei Flug, Kontakt und Drehung in Desktop-Chrome prüfen."""
from math import dist
from playwright.sync_api import sync_playwright
from scenes import setup, start, leave

# Die vorhandene Spielinstanz erhält für den Zeitvergleich einen festen 120-Hz-Takt.
# Nur die Testseite hält den automatischen Simulationsschritt an.
INSTALL = """fps => {
  const g = matchGame.game, cv = document.querySelector('#field'), c = cv.getContext('2d')
  const step = g.update.bind(g), p = g.turn
  g.update = () => {}
  g.wind = 0
  g.t = 0
  matchGame.audio.settings.mute = true
  matchGame.audio.mix()
  const observed = {}
  const point = (x,y) => {
    const pt = c.getTransform().transformPoint(new DOMPoint(x,y))
    return [pt.x * g.w / cv.width, pt.y * g.h / cv.height]
  }
  const project = (x,y) => {
    const u = g.w * ((!g.archer && p) ? 720-x : x) / 720
    const v = (g.w===720 ? 4 : 204) + g.w*y/720
    return p ? [g.w-u,g.h-v] : [u,v]
  }
  const errors = []
  function expect(actual, expected) {
    if (!actual) throw Error('Zeichnung fehlt '+JSON.stringify(observed))
    const distance = Math.hypot(actual[0]-expected[0], actual[1]-expected[1])
    if (!(distance < .001)) throw Error(JSON.stringify({actual,expected,distance}))
    errors.push(distance)
  }
  const lineTo = c.lineTo, ellipse = c.ellipse
  let barrel = false, impact = false
  c.lineTo = function(x,y) {
    if (barrel && x>0 && y < -26) observed.muzzle = point(x,y)
    barrel = x===0 && y===-26
    return lineTo.call(this,x,y)
  }
  c.ellipse = function(x,y,r,...rest) {
    if (impact) observed.contact ??= point(x,y)
    if (r===3.6) observed.preview ??= point(x,y)
    return ellipse.call(this,x,y,r,...rest)
  }
  const art = g.impactArt.bind(g), scene = g.scene.bind(g)
  g.impactArt = (...args) => { impact=true; art(...args); impact=false }
  g.scene = ctx => {
    if (g.flight) observed.projectile = point(g.pointX(g.flight.x),g.flight.y)
    scene(ctx)
  }
  if (g.archer) {
    const arrow = g.arrowArt.bind(g)
    g.arrowArt = (ctx,x,y,...rest) => {
      if (g.held) observed.tip ??= point(x,y)
      return arrow(ctx,x,y,...rest)
    }
  }
  function render() {
    c.setTransform(cv.width/g.w,0,0,cv.height/g.h,0,0)
    g.render(c)
  }
  function frame() {
    for(let i=0;i<120/fps;i++) step(1/120)
    render()
  }
  window.launch = () => {
    const a = g.archer ? 1.36 : 1.47, sign = g.archer ? -1 : 1
    const send = (key,d) => {
      const x = 250+sign*d*Math.cos(a), y = 200-sign*d*Math.sin(a)
      g.input(key,p,p?g.w-x:x,p?g.h-y:y)
    }
    send('down',0); send('move',155)
    observed.tip = observed.preview = observed.muzzle = null
    render()
    const b = g.projectile(), t = .027
    expect(g.archer ? observed.tip : observed.muzzle, project(b.x,b.y))
    expect(observed.preview, project(b.x+t*b.vx,b.y+t*b.vy+215*t*t))
    send('up',155)
    for (let i=0;i<fps*1.5;i++) frame()
    return [g.flight.x,g.flight.y,g.flight.vx,g.flight.vy]
  }
  window.land = () => {
    render()
    const [x,y] = observed.projectile
    if (x<0 || x>g.w || y<60 || y>g.h-60 || g.flight.y>=0) throw Error('Kamera '+[x,y])
    for (let i=0;i<fps*3 && g.flight;i++) frame()
    expect(observed.contact, project(...g.mark))
    const result = {point:g.mark, kind:g.hit.kind, t:g.hitTime, score:g.score.slice()}
    for (let i=0;i<fps*2 && g.after;i++) frame()
    if (g.turn===p || g.after || g.flight || g.mark) throw Error('Zugwechsel')
    c.lineTo = lineTo
    c.ellipse = ellipse
    return [result, Math.max(...errors)]
  }
}"""


def rotate(page, wide):
    page.set_viewport_size({'width': 844, 'height': 390} if wide else {'width': 390, 'height': 844})
    page.wait_for_function('w => matchGame.game.w === w', arg=720 if wide else 400)


def cancel_drag(page, wide, p):
    rect = page.locator('#field').bounding_box()
    for index, (u, v) in enumerate(((0.45, 0.57), (0.27, 0.74))):
        x = rect['x'] + (1 - u if p else u) * rect['width']
        y = rect['y'] + (1 - v if p else v) * rect['height']
        page.mouse.move(x, y)
        if not index:
            page.mouse.down()
    assert page.evaluate('!!matchGame.game.held')
    rotate(page, not wide)
    page.mouse.up()
    assert page.evaluate('!matchGame.game.held && !matchGame.game.shots && !matchGame.input.pointers.size')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        page, errors = setup(browser)
        runs, maximum, layout_delta = 0, 0, 0
        for game in ('archery', 'tanks'):
            for p in (0, 1):
                portrait = None
                for wide in (False, True):
                    reference = None
                    for fps in (30, 60, 120):
                        page.emulate_media(reduced_motion='reduce' if fps == 30 else 'no-preference')
                        page.evaluate('p => { duelsData.first=p }', p)
                        start(page, game, 2)
                        rotate(page, wide)
                        page.evaluate(INSTALL, fps)
                        cancel_drag(page, wide, p)
                        trajectory = page.evaluate('launch()')
                        rotate(page, wide)
                        assert trajectory == page.evaluate("""() => {
                          const b = matchGame.game.flight
                          return [b.x, b.y, b.vx, b.vy]
                        }""")
                        result, error = page.evaluate('land()')
                        assert result['kind'] == ('target' if game == 'archery' else 'water')
                        maximum = max(maximum, error)
                        if reference is None:
                            reference = result
                        assert result == reference, (reference, result)
                        # Zwei Subtraktionen für die obere Sicht können ein letztes Bit unterscheiden.
                        if portrait is None:
                            portrait = result
                        assert result['score'] == portrait['score']
                        assert abs(result['t'] - portrait['t']) < 1e-9
                        layout_delta = max(layout_delta, dist(result['point'], portrait['point']))
                        assert layout_delta < 1e-8
                        runs += 1
                        leave(page)
        assert not errors, errors
        print(f'{runs} Flüge mit Drehung beim Zielen und im Flug, 30/60/120 Bilder/s, '
              f'grösste Projektionsabweichung {maximum:.8f}, Layoutabweichung {layout_delta:.3g} Spieleinheiten')
        browser.close()
