"""python tests/dianas-road-rage-browser.py [--before /pfad/alt/dianas-road-rage --output vergleich.html]

Python, Playwright und lokales Chrome. Der Test lädt ausschliesslich lokale Dateien,
benutzt frische Browserkontexte und steuert die Simulationsuhr in 120-Hz-Schritten.
"""
import argparse
import json
from contextlib import contextmanager
from pathlib import Path
from tempfile import gettempdir
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = 'http://127.0.0.1/spasswebsite/dianas-road-rage/index.html'
# Die tatsächliche Szene bleibt aktiv. Nur die Echtzeituhr und der Vorspann pausieren.
SETUP = """
sessionStorage.setItem('intro:Diana’s Road Rage', '1');
window.requestAnimationFrame = () => 0;
"""
DRIVER = """
() => {
  save.fx = save.motor = save.music = 0;
  if (save.bike || save.grades.some(Boolean)) throw Error('Testprofil');
  window.steps = n => {
    for (let i=0; i<n; ++i) {
      if (state !== 'play') throw Error(state);
      simulate(1/120);
      clock += 1/120;
    }
  };
  window.stageRide = (r,z=120,x=-.5,speed=0) => {
    Object.assign(r, {t:1, z, x, speed, glance:0, next:10000, traffic:[], npc:[]});
  };
  window.solo = (...args) => { start('time',0); stageRide(g,...args); hud(); };
  const render = drawRace3D, retro = drawArcade;
  let calls = [];
  window.drawArcade = other => {
    if (save.use3D) throw Error('Unerwarteter Wechsel auf Retro');
    calls.push([g,other || null]);
    return retro(other);
  };
  window.drawRace3D = (player,other) => {
    if (!render(player,other)) throw Error('WebGL fehlt');
    calls.push([player,other]);
    return true;
  };
  window.paint = () => {
    calls = [];
    const rider=g, peer=window.duelPeer, before = JSON.stringify([rider,peer,save]);
    drawScene();
    if (g!==rider || window.duelPeer!==peer || before!==JSON.stringify([g,peer,save]))
      throw Error('Zeichnen verändert den Fahrzustand');
    if (calls.length!==(peer?2:1) || calls[0][0]!==rider ||
        calls[0][1]!==peer || (peer && (calls[1][0]!==peer || calls[1][1]!==rider)))
      throw Error('Falsche Perspektive');
  };
}
"""


@contextmanager
def session(browser, game, assets, width, height, mobile=False):
    errors = []

    def serve(route):
        path = unquote(urlsplit(route.request.url).path)
        for name, folder in [('dianas-road-rage', game), ('assets', assets)]:
            start = '/spasswebsite/' + name + '/'
            if path.startswith(start):
                file = (folder / path[len(start):]).resolve()
                if file.is_relative_to(folder) and file.is_file():
                    route.fulfill(path=file)
                    return
        errors.append(path)
        route.abort()

    context = browser.new_context(viewport={'width': width, 'height': height},
                                  is_mobile=mobile, has_touch=mobile)
    try:
        context.route('**/*', serve)
        context.add_init_script(SETUP)
        page = context.new_page()
        page.set_default_timeout(8000)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.goto(URL, wait_until='networkidle')
        page.evaluate(DRIVER)
        yield page
        assert not errors, errors
    finally:
        context.close()


def controls(page, mobile):
    ev = page.evaluate
    cdp = page.context.new_cdp_session(page)

    def points(*selectors):
        result = []
        for i, selector in enumerate(selectors):
            box = page.locator(selector).bounding_box()
            assert box, selector
            result.append(dict(id=i+1, x=box['x']+box['width']/2, y=box['y']+box['height']/2))
        return result

    def touch(kind, positions=()):
        cdp.send('Input.dispatchTouchEvent', dict(type='touch'+kind, touchPoints=list(positions)))

    def button(name):
        target = page.get_by_role('button', name=name, exact=True)
        if mobile:
            target.tap()
        else:
            target.click()

    ev('solo()')
    if mobile:
        fingers = points('[data-key=ArrowDown]', '[data-key=ArrowRight]')
        touch('Start', fingers)
    else:
        page.keyboard.down('ArrowDown')
        page.keyboard.down('ArrowRight')
    assert ev("held('ArrowDown') && held('ArrowRight')")
    ev("steps(60); paint()")
    assert ev('Math.abs(g.x+.5)<.01 && g.z===120 && !g.speed && g.steer>.9')
    if mobile:
        # Geht die rechte Berührung verloren, bleibt die Bremse am anderen Finger aktiv.
        fingers[1]['x'] += 17
        touch('Move', fingers)
        ev("""() => {
          for (const [id, b] of raceContacts) {
            if (b.dataset.key==='ArrowRight') b.releasePointerCapture(id);
          }
        }""")
        fingers[1].update(x=50, y=65)
        touch('Move', fingers)
        page.wait_for_function("raceContacts.size===1", polling=20)
        assert ev("held('ArrowDown') && !held('ArrowRight')")
        touch('Cancel')
        assert ev("!held('ArrowDown') && raceContacts.size===0 && !document.querySelector('#touch .active')")
        touch('Start', points('[data-key=ArrowLeft]'))
        touch('Move', [dict(id=1,x=60,y=50)])
        touch('End')
        assert ev("!held('ArrowLeft') && !raceContacts.size")
        touch('Start', fingers[:1])
        pause = points('[aria-label=Pause]')[0]
        pause['id'] = 2
        touch('Start', [fingers[0], pause])
        touch('End')
    else:
        page.keyboard.press('p')
        page.keyboard.up('ArrowRight')
        page.keyboard.up('ArrowDown')
    page.wait_for_function("state==='paused'", polling=20, timeout=2000)
    assert ev("state==='paused' && !held('ArrowDown') && !held('ArrowRight') && !raceContacts.size")
    frozen = ev('JSON.stringify(g)')
    button('Optionen')
    for label, expected in [('Retro Arcade', [True,True]), ('3D',[False,False]),
                            ('Retro · Sparmodus',[True,False])]:
        button('Grafik · '+label)
        assert ev('() => { animate(prevTime+50); paint(); return [save.high,save.use3D] }') == expected
    assert ev('JSON.stringify(g)') == frozen
    button('← Zurück')
    button('Weiterfahren')
    assert ev("state==='play' && !held('ArrowDown') && !held('ArrowRight')")
    ev("steps(12); paint(); dispatchEvent(new Event('blur'))")
    assert ev("state==='paused'")
    button('Neu starten')
    assert ev("state==='play' && g.t < 0 && !g.z && !g.jump && !g.wheel && !g.damage")
    ev("solo(164,-.5,35); steps(35); paint()")
    assert ev("g.jumps===1 && g.jump>0")
    if mobile:
        touch('Start', points('[data-key=KeyW]'))
    else:
        page.keyboard.down('w')
    ev("steps(170); paint()")
    assert ev("held('KeyW') && !g.jump && !g.wheel && !g.tips.wheel && g.jumps===1 && g.rage===14")
    if mobile:
        touch('End')
        page.locator('[data-key=KeyW]').tap()
    else:
        page.keyboard.up('w')
        page.keyboard.press('w')
    assert ev('g.wheel===2 && g.rage===22')
    ev('restartDuel(); stageRide(g,80,-.5,20); stageRide(duelPeer,80,.5,20); hud()')
    if mobile:
        touch('Start', points('[data-player="0"] [data-split=ArrowLeft]',
                              '[data-player="1"] [data-split=ArrowRight]'))
    else:
        page.keyboard.down('a')
        page.keyboard.down('ArrowRight')
    ev("steps(15); paint()")
    assert ev('g.x<-.7 && duelPeer.x>.7')
    if mobile:
        touch('Cancel')
    else:
        page.keyboard.up('a')
        page.keyboard.up('ArrowRight')
    ev('steps(55)')
    assert ev('Math.abs(g.vx)<.1 && Math.abs(duelPeer.vx)<.1')
    # Eine Rampe und ein Treffer rechts, je einmal pro Perspektive.
    assert ev("""() => {
      for (const swap of [false,true]) {
        restartDuel();
        const [jumper,other] = swap ? [duelPeer,g] : [g,duelPeer];
        stageRide(jumper,164,-.5,35);
        stageRide(other,164,.5,35);
        const car = {x:1.5, z:165.5, speed:24, base:24, kind:0, signal:0,
          personality:0, eventRoll:.65, brakeTime:0, blink:0, sprint:0, timer:0};
        if (!roadTraffic.insert(other,car,true)) throw Error('Kein Auto');
        car.x=1; car.target=.5; car.blink=-1;
        steps(28);
        if (!jumper.jump || jumper.damage || other.jump || other.damage!==1 || other.contactSide!==1) return false;
        for (const [high,three] of [[true,false],[false,false],[true,true]]) {
          save.high=high; save.use3D=three; resize(); hud(); paint();
        }
      }
      return true;
    }""")
    page.emulate_media(reduced_motion='reduce')
    assert ev("""() => {
      const touchdown = g.jumps ? g : duelPeer, struck = g.damage ? g : duelPeer;
      if (!calmArcade.matches || ridePose(struck).impact?.shake) return false;
      while (touchdown.airborne && touchdown.t<4) steps(1);
      steps(7);
      if (touchdown.jump || !ridePose(touchdown).landing) return false;
      paint();
      save.use3D=false;
      paint();
      return true;
    }""")


def replay_audio(page):
    # Die Tastatur im Test hat den echten AudioContext entsperrt. Erst die
    # Live-Fahrt und danach dieselben Ereignisse über die Animationsschleife.
    events = page.evaluate("""async () => {
      await audio.resume();
      if (audio.state!=='running') throw Error('Web Audio inaktiv');
      home();
      save.fx=save.motor=save.music=.3;
      save.radio=0;
      solo(160,-.5,35);
      const originalTone=tone, originalNoise=noise, calls=[];
      tone=(...args)=>{ calls.push('tone'); originalTone(...args) };
      noise=(...args)=>{ calls.push('noise'); originalNoise(...args) };
      try {
        steps(196);
        if (!calls.includes('tone') || !calls.includes('noise')) throw Error('Stumme Live-Fahrt');
        finish();
        const profile=JSON.stringify(save), stored=localStorage.getItem(saveKey);
        calls.length=0;
        gear=1; nextBeat=-1; // Schaltgeräusch und Radiotakt wären fällig.
        watchReplay();
        let flight=false, landing=false;
        for (let i=0; i<40; i++) {
          animate(prevTime+80);
          if (state!=='replay') throw Error('Verfrühtes Ende');
          flight ||= g.jump>1;
          landing ||= g.landing>.3;
        }
        stopReplay();
        if (!flight || !landing || profile!==JSON.stringify(save) || stored!==localStorage.getItem(saveKey))
          throw Error('Sprung fehlt oder Wiedergabe verändert Spielstand');
        return calls;
      } finally {
        tone=originalTone;
        noise=originalNoise;
      }
    }""")
    assert events == [], events


# Jede Aufnahme enthält dieselben Simulationsschritte in beiden Ansichten.
# Bildquelle ist das fertig gezeichnete Canvas, ohne das separate HTML-HUD.
CAPTURE = """
([scene, limit]) => {
  if (scene===0) {
    solo();
    press('ArrowDown',true);
    press('ArrowRight',true);
  } else if (scene===1) {
    solo(153,-.5,36);
  } else {
    solo(65,-.2,24);
    const car = {x:.5, z:66.9, speed:24, base:24, kind:0, signal:0, passed:false,
      personality:0, eventRoll:.65, brakeTime:0, blink:0, sprint:0, timer:0};
    if (!roadTraffic.insert(g,car,true)) throw Error('Kein Auto');
    car.target=-.5;
    car.blink=-1;
  }
  const frames=[];
  for (let tick=0; tick<=limit; tick+=6) {
    if (tick) steps(6);
    const images = [];
    for (const three of [false,true]) {
      save.use3D=three;
      paint();
      images.push(canvas.toDataURL('image/webp',.77));
    }
    frames.push({tick, x:g.x, z:g.z, jump:g.jump, landing:g.landing || 0,
      damage:g.damage, hit:impactLabel(g), carX:g.traffic[0]?.x, images});
  }
  if (scene===1 && (!frames.some(f=>f.jump>1) || g.jump || g.jumps!==1))
    throw Error('Unvollständiger Sprung');
  if (scene===2 && (g.damage!==1 || g.crashType!=='scrape' || g.contactSide!==1 || !frames.some(f=>f.hit)))
    throw Error('Kein Streifkontakt rechts');
  return frames;
}
"""

VIEWER = """<!doctype html>
<html lang="de-CH"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Diana’s Road Rage · Fahrvergleich</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;max-width:1152px;padding:20px;background:#100e22;color:#f8f6ff;font:16px system-ui}
header,nav,footer{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
h1{font-size:clamp(20px,4vw,32px);font-style:italic;margin:4px 0 14px}h1 span{color:#ff7caa}
button{font:600 15px system-ui;color:inherit;background:#28253f;border:1px solid #57506f;border-radius:6px;padding:10px 14px;cursor:pointer}
button[aria-pressed=true],#play{background:#ffdc55;color:#231938}button:focus-visible{outline:3px solid #61e2fd}
p,small{color:#cbc7db;line-height:1.45}main{display:grid;grid-template-columns:1fr 1fr;gap:12px}
figure{margin:0}img{width:100%;aspect-ratio:6/5;display:block}figcaption{padding:5px 0 10px;color:#ffadcc;font-weight:700}
figure+figure figcaption{color:#83efff}output{font-variant-numeric:tabular-nums;display:block;padding:6px 0;font-size:clamp(12px,2vw,16px)}
footer{margin:12px 0}input{flex:1;accent-color:#ffdc55;min-width:80px}#play{width:105px}
@media(max-width:640px){body{padding:12px}button{padding:9px 8px;font-size:13px}main{gap:7px}nav{gap:4px}p{font-size:14px}}
</style>
<h1>Diana’s <span>Road Rage</span> · Fahrvergleich</h1>
<header><nav aria-label="Fahrt"><button>Standlenkung</button><button>Sprung und Landung</button><button>Streifer</button></nav>
<nav aria-label="Kamera"><button>Retro Arcade</button><button>3D</button></nav></header>
<p id="scene"></p>
<main><figure><figcaption>Vorher</figcaption><img alt="Ausgangsstand"><output></output></figure>
<figure><figcaption>Nachher</figcaption><img alt="Überarbeitung"><output></output></figure></main>
<footer><button id="play">Start</button><input type="range" min="0" value="0" aria-label="Einzelbild"><output id="stamp"></output></footer>
<small>Zürich · Zeitrennen · Startmotorrad ohne Upgrades. Beide Seiten zeigen denselben Zeitpunkt. Pro Bild vergehen sechs Schritte der 120-Hz-Simulation. Wiedergabe in dreifacher Zeitlupe ohne HUD. Mit dem Regler lassen sich einzelne Bilder ansteuern.</small>
<script>
const data=CLIPS;
const descriptions=[
  'Bremse und Rechts für eine halbe Sekunde halten. Bleibt das Hinterrad zwischen denselben Fahrbahnmarkierungen?',
  'Anfahrt mit 36 m/s ab Meter 153. Die Absprungkante liegt bei Meter 165. Auf den Schatten und das Einfedern beim Aufsetzen achten.',
  'Ein Auto schwenkt von rechts ein. Beide starten mit 24 m/s. Die rechte Schulter und die Richtung des Hinterrads zeigen die Reaktion.'
];
const slider=document.querySelector('input'), play=document.querySelector('#play');
const groups=[...document.querySelectorAll('nav')], panels=[...document.querySelectorAll('figure')];
let scene=0, camera=0, index=0, timer;
function show() {
  const frames=data[0][scene], tick=frames[index].tick;
  slider.max=frames.length-1;
  slider.value=index;
  document.querySelector('#stamp').textContent='Tick '+tick+' · '+(tick/120).toFixed(2)+' s';
  document.querySelector('#scene').textContent=descriptions[scene];
  groups.forEach((nav,i)=>[...nav.children].forEach((button,j)=>button.setAttribute('aria-pressed',j===(i?camera:scene))));
  panels.forEach((panel,i)=>{
    const frame=data[i][scene][index];
    panel.querySelector('img').src=frame.images[camera];
    const detail=scene===0 ? 'x '+frame.x.toFixed(3)+' Spuren' :
      scene===1 ? 'Höhe '+frame.jump.toFixed(2)+' m'+(frame.landing>.15?' · federt ein':'') :
      frame.hit || 'Kein Kontakt';
    panel.querySelector('output').textContent=frame.z.toFixed(1)+' m · '+detail;
  });
}
function pause(){clearInterval(timer);timer=null;play.textContent='Start'}
function run(){
  play.textContent='Pause';
  timer=setInterval(()=>{
    if(index<+slider.max){index++;show()} else pause();
  },150);
}
play.onclick=()=>{if(timer)pause();else{if(index===+slider.max){index=0;show()}run()}};
slider.oninput=()=>{pause();index=+slider.value;show()};
groups.forEach((nav,i)=>[...nav.children].forEach((button,j)=>button.onclick=()=>{
  if(i){camera=j;show()}else{pause();scene=j;index=0;show();run()}
}));
show();
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)run();
</script></html>"""


def compare(browser, before, game, assets, output):
    runs = []
    for source in [before, game]:
        clips = []
        for scene, ticks in enumerate([60, 240, 120]):
            with session(browser, source, assets, 504, 420) as page:
                frames = page.evaluate(CAPTURE, [scene, ticks])
                clips.append(frames)
                print('Vorher' if source == before else 'Nachher', scene, 'x', round(frames[-1]['x'],3),
                      'Höhe', round(max(f['jump'] for f in frames),3), 'Schaden', frames[-1]['damage'], flush=True)
        runs.append(clips)
    assert abs(runs[1][0][-1]['x'] + .5) < .01
    assert any(f['landing'] > .3 for f in runs[1][1])
    # Beim Streifen darf das Auto nicht durch das Motorrad hindurchlenken.
    assert all(f['carX'] - f['x'] > .4 for f in runs[1][2])
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(VIEWER.replace('CLIPS', json.dumps(runs, separators=(',', ':'))), encoding='utf-8')
    print(output, flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--assets', type=Path, default=ROOT/'assets')
    parser.add_argument('--before', type=Path, help='Spielordner des Ausgangsstands für den Bildvergleich')
    parser.add_argument('--output', type=Path, default=Path(gettempdir())/'dianas-fahrvergleich.html')
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', headless=True, args=['--enable-unsafe-swiftshader'])
        print('Chrome', browser.version, flush=True)
        try:
            game, assets = ROOT / 'dianas-road-rage', args.assets.resolve()
            for w, h in [(1366, 768), (390, 844), (844, 390)]:
                mobile = w < 1000
                print(w, h, 'Touch' if mobile else 'Tastatur', flush=True)
                with session(browser, game, assets, w, h, mobile) as page:
                    controls(page, mobile)
                    if not mobile:
                        replay_audio(page)
                print('OK', flush=True)
            if args.before:
                compare(browser, args.before.resolve(), game, assets, args.output)
        finally:
            browser.close()


if __name__ == '__main__':
    main()
