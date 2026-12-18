"""Lokaler Chrome-Test für MIA_DOCUMENT (Standard index.html), optional mit MIA_SHOTS."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

SOURCE = (Path(__file__).resolve().parents[1] / 'miaulennium' / os.getenv('MIA_DOCUMENT', 'index.html')).as_uri()
OUTPUT = Path(os.environ['MIA_SHOTS']) if os.environ.get('MIA_SHOTS') else None

INIT = """
  window.requestAnimationFrame = fn => { window.drawFrame = fn; return 1; };
  window.frame = (ms = 16.667) => drawFrame(window.now += ms);
  window.byId = id => document.getElementById(id);
  window.tap = key => document.querySelector('[data-page="' + key + '"]').click();
  window.opacity = i => +document.querySelector('.damage-arc[data-sector="' + i + '"]').getAttribute('opacity');
"""
START = """
() => {
  tap('dominion');
  const {game:g, view, damageHud:h} = MIA.session();
  const a = g.player, b = g.actors.find(e => e.team !== a.team);
  // Ohne Zufallstreffer durch den Countdown bis zum ersten steuerbaren Bild.
  const draw = view.draw;
  view.draw = () => {};
  g.step = dt => { g.time += dt; };
  window.now = performance.now();
  for(let i=0; i<54; i++) frame(100);
  view.draw = draw;
  Object.assign(a, {health:40, armor:40, shield:0, grace:0, adrenaline:100, carry:1, confirm:0});
  Object.assign(b, {damage:0, grace:0, shield:0});
  const angle = a.yaw + Math.PI / 2;
  Object.assign(window, {a,b,g,h,source: {x:Math.sin(angle), z:-Math.cos(angle)}});
  frame();
}
"""
CHECK = """
() => {
  const require = (test, name) => { if (!test) throw Error(name); };
  const arc = i => document.querySelector('.damage-arc[data-sector="' + i + '"]');
  const visible = cls => !document.querySelector(cls).hidden;
  const amount = cls => document.querySelector(cls + ' b').textContent;
  const {sound, settings} = MIA.session();
  require(getComputedStyle(byId('damage')).opacity==='1', 'Keine alte Bildschirmvignette');
  require(getComputedStyle(h.armor).color !== getComputedStyle(h.health).color, 'Getrennte Farben');
  require(getComputedStyle(arc(2).querySelector('.arc-edge')).display!=='none', 'Mischschaden');
  require(a.health === 26 && a.armor === 14, 'Simulation');
  require(opacity(2) === 1 && arc(2).dataset.grade === '2', 'Rechter Bogen');
  require(arc(2).dataset.loss === 'mixed' && visible('.damage-critical'), 'Zweite Kante und Warnung');
  require(amount('.lost-health') === '−14' && amount('.lost-armor') === '−26', 'Beide Verluste');
  require(getComputedStyle(byId('hit')).opacity === '0', 'Kein ausgeteilter Treffer');
  const push = (sector, n, at=0, kind='enemy', armor=0) =>
      h.push({victim:a, attacker:b, sector, at, kind, healthLoss:n, armorLoss:armor});
  const step = dt => h.update(dt, a);
  for (const [n, grade, length] of [[14,0,.4], [15,1,.7], [39,1,.7], [40,2,1]]) {
    h.reset();
    push(0, n); step(0);
    require(+arc(0).dataset.grade === grade, 'Stärke ' + n);
    step(length - .01);
    require(opacity(0)>0 && opacity(0)<1, 'Ausblenden ' + n);
    step(.02);
    require(opacity(0)===0, 'Ablauf ' + n);
  }
  h.reset();
  for(let i=0; i<8; i++) push(i, 5);
  step(0);
  require([...document.querySelectorAll('.damage-arc')].every((e,i) => opacity(i)===1), 'Acht Richtungen');
  h.reset();
  push(5,5,0); push(5,5,.04); push(5,5,.08);
  require(arc(5).dataset.grade==='1' && amount('.lost-health')==='−15', 'Feuerstoss');
  step(.6); push(5,1,.68); step(.43);
  require(opacity(5)>0 && arc(5).dataset.grade==='1', 'Starken Bogen erhalten');
  h.reset(); push(2,1,0); push(2,9,.09); push(2,7,.16); step(0);
  require(arc(2).dataset.grade==='1', 'Gleitendes Zeitfenster');
  h.reset(); push(6,0,1,'self',9); step(0);
  require(arc(6).dataset.loss==='armor' && !visible('.lost-health'), 'Reiner Rüstungsverlust');
  require(document.querySelector('.damage-kind').textContent==='Eigenschaden', 'Selbstschaden');
  h.reset();
  for(let i=0;i<60;i++) {
    push(null,1.25,i/60,'world'); step(1/60);
    require(visible('.damage-loss') && +h.losses.style.opacity===1,'Stetiger Umgebungsschaden');
  }
  require(amount('.lost-health')==='−75' && h.kind.textContent==='Umwelt', 'Umwelt');
  require([...h.arcs].every((e,i) => opacity(i)===0),'Keine erfundene Richtung');
  a.health=29.75; frame();
  require(document.querySelector('#vitals .hp').textContent.trim()==='+29' && visible('.damage-critical'),
    'Unter 30 sichtbar kritisch, auch bei gebrochenem Schaden');
  for(const hp of [30,29,45,28,0]) {
    a.health=hp; step(0);
    require(visible('.damage-critical')===(hp > 0 && hp < 30), 'Grenzwert ' + hp);
  }
  a.health=20; push(3,10); step(0); h.update(.01,null);
  require(!visible('.damage-critical') && !visible('.damage-loss') && !opacity(3),'Tribüne');
  push(3,10); a.dead=true; step(.01);
  require(!visible('.damage-critical') && !visible('.damage-loss') && !opacity(3),'Tod');
  a.dead=false; a.health=100; step(.1);
  require(!visible('.damage-loss') && !opacity(3),'Wiedereinstieg');
  settings.calmDamage=true;
  push(1,12); step(.39);
  require(opacity(1)===1 && h.root.classList.contains('calm'),'Ruhige Anzeige');
  step(.02); require(opacity(1)===0,'Ruhiger Ablauf');
  settings.calmDamage=false;

  // Der echte Synthesizer erzeugt pro Zeitfenster höchstens einen Anschlag.
  const voices=[], s = new MIA.Sound({sfx:0});
  s.ctx = {currentTime: 1};
  s.tone = (...args) => voices.push(args);
  const snd = (hp,arm) => s.fx('hurt',a,{healthLoss:hp,armorLoss:arm,sector:2},a);
  snd(14,26); require(!voices.length,'Effekte stumm');
  s.settings.sfx=100; snd(14,26);
  const count=voices.length;
  require(count>1 && voices.every(v=>v[5]===1 && v[7]>0),'Gemeinsamer Anschlag rechts');
  require(voices.some(v=>v[1]>1000) && voices.some(v=>v[1]<300),'Metall und tiefer Schlag');
  s.ctx.currentTime=1.119; snd(4,1); require(voices.length===count,'Klangsperre');
  s.ctx.currentTime=1.121; snd(4,1); require(voices.length>count,'Erneuter Anschlag');
  require(sound instanceof MIA.Sound,'Effektkanal');
  // Vom tatsächlichen Flug hinter dem Spieler bis zum gerenderten Hinweis.
  h.reset();
  Object.assign(a, {x:11,y:0,z:0,yaw:0,health:100,armor:0});
  Object.assign(b, {x:11,y:0,z:5,yaw:0,pitch:0,weapon:5});
  b.ammo[5]=15; b.owned[5]=true; MIA.resetCombat(b);
  MIA.combat(g,b,{fire:true},1/60);
  for(let i=0;i<14;i++) MIA.projectiles(g,1/60);
  frame();
  require(a.health<100 && opacity(4)===1 && h.kind.hidden,'Plasma von hinten');
  h.reset(); g.hurt(b,a,3,4,false,source); frame();
  require(!visible('.damage-loss') && +byId('hit').style.opacity===1,'Eigener Schuss');
  g.hurt(a,b,10,4,false,source); frame();
  require(visible('.damage-loss') && opacity(2)===1 && +byId('hit').style.opacity===1,'Gegenseitiger Treffer');
}
"""


AUDIO = """
async () => {
  const c = new OfflineAudioContext(2, 12000, 48000);
  const s = new MIA.Sound({sfx:100});
  s.ctx = c;
  s.sfx = c.createGain();
  s.sfx.connect(c.destination);
  s.noise = c.createBuffer(1, 12000, 48000);
  s.fx('hurt', a, {healthLoss:14, armorLoss:26, sector:2}, a);
  const track = await c.startRendering();
  const energy = channel => track.getChannelData(channel).reduce((sum,v) => sum + v*v, 0);
  return [energy(0),energy(1)];
}
"""


def shot(p, name):
    if OUTPUT:
        OUTPUT.mkdir(exist_ok=True, parents=True)
        p.screenshot(path=OUTPUT / (name + '.png'), timeout=12000)


def touch(p, size):
    cdp = p.context.new_cdp_session(p)
    def send(kind, *points):
        cdp.send('Input.dispatchTouchEvent', {
            'type': 'touch' + kind,
            'touchPoints': [{'id': i+1, 'x': x, 'y': y} for i, (x,y) in enumerate(points)],
        })
    def center(k):
        box = p.locator('#'+k).bounding_box()
        assert box, k
        return (round(box['x'] + box['width']/2), round(box['y'] + box['height']/2))

    for scale in (70, 135):
        p.evaluate("""n => {
          MIA.session().settings.buttons=n;
          document.documentElement.style.setProperty('--size', n/100);
          a.zoom=1; frame();
        }""", scale)
        stick, fire, wheel, aim = map(center, ('stick','fire','wheel','aim'))
        before = p.evaluate("a.yaw")
        send('Start', stick, fire, aim)
        send('Move', (stick[0],stick[1]-25), fire, (aim[0]+30,aim[1]-5))
        controls = p.evaluate("""() => {
          const input=MIA.session().input, command=input.read(1/60);
          return [[...input.pointers.values()].map(x=>x.id).sort(),command.fire,Math.hypot(command.x,command.z)];
        }""")
        assert controls[0]==['aim','fire','stick'] and controls[1] and controls[2]>.1, controls
        assert abs(before - p.evaluate("a.yaw")) > .01
        send('End')
        send('Start', wheel)
        assert p.evaluate("!byId('radial').hidden && opacity(2)>0")
        shot(p, size+'-Rad-'+str(scale))
        send('End')
        assert p.evaluate("byId('radial').hidden && !MIA.session().input.pointers.size")
    cdp.detach()


def run(browser, width, height):
    size = f'{width}x{height}'
    mobile = width != 1280
    p = browser.new_page(viewport={'width':width,'height':height},has_touch=mobile,device_scale_factor=1,
                         reduced_motion='no-preference')
    p.context.set_offline(True)
    errors = []
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:errors.append(e.text[:160]) if e.type=='error' else None)
    p.add_init_script(INIT)
    p.goto(SOURCE)
    p.evaluate('document.fonts.ready')
    assert not errors, errors
    p.evaluate(START)
    p.wait_for_timeout(250)
    shot(p,size+'-Vorher')
    p.evaluate("g.hurt(a,b,40,4,false,source); frame()")
    shot(p,size+'-Treffer')
    assert p.evaluate("""() => {
      const box=id=>byId(id).getBoundingClientRect();
      const log=document.querySelector('.damage-log').getBoundingClientRect();
      const bar=box('adrenaline'), aim=box('cross');
      return log.left>=0 && log.right<=innerWidth && log.top>0 && log.bottom<innerHeight &&
        (log.right<=bar.left || log.left>=bar.right || log.bottom<=bar.top || log.top>=bar.bottom) &&
        Math.abs(aim.x+aim.width/2-innerWidth/2)<1 && getComputedStyle(byId('damage')).pointerEvents==='none'
        && !byId('boost').hidden && byId('hint').textContent.length>0;
    }"""), size
    if mobile:
        p.evaluate('a.zoom=2; frame()')
        shot(p,size+'-Visier')
        touch(p,size)
    else:
        p.evaluate(CHECK)
        left, right = p.evaluate(AUDIO)
        assert 0 < left < right, (left, right)
        p.keyboard.press('Escape')
        assert p.evaluate("MIA.session().paused")
        p.evaluate("for(let i=0;i<20;i++)frame(100)")
        assert p.evaluate("opacity(2)>0")
        p.evaluate("""tap('options');document.querySelector('[data-pref="calmDamage"]').click();tap('resume');frame()""")
        assert p.evaluate('MIA.session().settings.calmDamage')
        p.reload()
        assert p.evaluate('MIA.session().settings.calmDamage')
        p.emulate_media(reduced_motion='reduce')
        p.evaluate("""localStorage.setItem('nassfutter.miaulennium.v1',JSON.stringify({
            stats:{wins:5},settings:{buttons:91}
        }))""")
        p.reload()
        assert p.evaluate("""MIA.session().settings.calmDamage &&
            MIA.session().settings.buttons === 91 && MIA.session().stats.wins === 5""")
        p.evaluate("""tap('settings');document.querySelector('[data-pref="calmDamage"]').click()""")
        p.reload()
        assert p.evaluate("MIA.session().settings.calmDamage === false")
    assert not errors, errors
    p.close()
    print(size,'bestanden')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', headless=True, args=['--enable-unsafe-swiftshader'])
        print(browser.version)
        for resolution in [(1280,720), (844,390), (390,844)]:
            run(browser,*resolution)
        browser.close()
