"""Chrome mit Playwright. Aufruf im Repo mit python tests/gold-meiner.browser.py."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from tempfile import TemporaryDirectory, mkdtemp
from base64 import b64decode
from math import pi
from subprocess import run
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeoutError
import os

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get("GOLD_SHOTS") or mkdtemp(prefix="gold-meiner-bilder-"))
KEY = 'nassfutter.gold-meiner.v1'
OUT.mkdir(parents=True, exist_ok=True)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT.parent, **kwargs)

    def log_message(self, *args):
        pass


def shot(p, name):
    p.wait_for_timeout(220)
    p.screenshot(path=str(OUT / (name + ".jpg")), quality=91, animations="disabled")


def ready(p):
    try:
        p.wait_for_selector('#stage[data-scene=menu]', state='attached', timeout=15000)
    except PlaywrightTimeoutError as error:
        notice = p.evaluate("document.getElementById('notice')?.textContent")
        raise AssertionError(f'Kein Hauptmenü in {p.url}, letzter Hinweis {notice!r}') from error
    p.evaluate("document.fonts.ready")


def act(p, key):
    p.evaluate("""key => {
      const b=document.querySelector('[data-act="'+key+'"]');
      if (!b || b.disabled || !b.getClientRects().length) throw Error("Nicht bedienbar: "+key);
      b.click()
    }""", key)


def scene(p):
    return p.get_attribute("#stage", "data-scene")


# In diesem isolierten Browserprofil kontrolliert der Test die Zeit des einen
# Rendercallbacks. Eingaben, Animation, Physik, Kauf und Auszahlung laufen im Spiel.
CLOCK = """
let now=500, frame;
window.requestAnimationFrame = f => {frame=f;return 1};
performance.now=()=>now;
window.redraw=()=>frame(now);
window.advance=(s,fps=2)=>{
  while (s>1e-8) {
    const dt=Math.min(1/fps,s);
    now+=1000*dt;s-=dt;frame(now);
  }
};
"""
HOOK = """
const field=GM.art.field;
GM.art.field=(c,g,fx)=>{window.round=g;window.currentFx=fx;field(c,g,fx)};
const grip=GM.grip;
GM.grip=(g,reduced)=>window.currentGrip=grip(g,reduced);
window.key=code=>document.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));
window.aim=kind=>{
  const clone=GM.restore(GM.save(round));
  const hits=[];
  for(let i=0;i<260;i++){
    const p=GM.restore(GM.save(clone)); GM.fire(p);
    while(['LAUNCH','EXTENDING'].includes(p.claw.state))GM.step(p,1/60);
    if(p.claw.item?.kind===kind)hits.push(i);
    else if(hits.length>=3)break;
    else hits.length=0;
    GM.step(clone,1/60);
  }
  if(!hits.length)throw Error('Kein Winkel für '+kind);
  advance(hits[Math.floor(hits.length/2)]/60);
};
window.playLevel=()=>{
  let shots=0;
  while(round.money<round.target && shots++<28){
    const option=choose(round);
    if(!option)throw Error('Kein Schuss in '+round.level);
    advance(option.wait);key('ArrowDown');
    const clone=GM.restore(GM.save(round));
    let frames=0;
    while(clone.claw.state!=='PENDULUM' && ++frames<1200)GM.step(clone,1/60);
    advance(frames/60);
    if(round.claw.state!=='PENDULUM')throw Error('Schuss unvollständig');
  }
  advance(round.time+.1);
  if(!['won','complete'].includes(round.status))throw Error('Verloren in '+round.level);
  return round.money;
};
"""


def hook(p):
    source = (ROOT / 'tests/gold-meiner-routes.cjs').read_text(encoding='utf-8')
    p.evaluate("() => {" + source[source.index('function branch'):source.index('function route')] +
               "\nwindow.choose=choose;\n" + HOOK + "}")


def click_shot(p, kind):
    p.evaluate("k=>aim(k)", kind)
    p.mouse.click(610, 510)
    assert p.evaluate("round.claw.state") == 'LAUNCH'


def campaign(p, url):
    p.add_init_script(CLOCK)
    p.goto(url)
    ready(p)
    hook(p)
    shot(p, "01-menue")
    act(p, 'guide')
    assert scene(p) == 'guide'
    p.keyboard.press('Escape')
    act(p, 'scores')
    act(p, 'menu')
    act(p, 'prev')
    assert p.is_disabled('#start')
    act(p, 'next')
    act(p, 'start')
    p.evaluate("advance(.05,60)")
    shot(p, "02-vorgarten")
    click_shot(p, 'gold4')
    p.keyboard.press('Space')
    p.evaluate("advance(.32,60)")
    assert p.evaluate("round.shots===1 && round.claw.state==='EXTENDING'")
    shot(p, "03-auswurf")
    p.keyboard.press('p')
    before = p.evaluate("JSON.parse(JSON.stringify(GM.save(round)))")
    p.evaluate("advance(2)")
    assert before == p.evaluate("JSON.parse(JSON.stringify(GM.save(round)))")
    p.reload()
    ready(p)
    hook(p)
    act(p, "start")
    loaded = p.evaluate("JSON.parse(JSON.stringify(GM.save(round)))")
    assert loaded == before, {k: (before[k], loaded[k]) for k in before if before[k] != loaded[k]}
    p.evaluate("advance(1.1,30)")
    assert p.evaluate("round.claw.item.kind==='gold4' && !round.money")
    shot(p, "04-goldfund")
    p.mouse.click(600, 440, button='right')
    p.keyboard.press("w")
    p.evaluate("advance(.55,60)")
    assert p.evaluate("round.dynamite===1 && !round.money && !round.claw.item")
    shot(p, "07-dynamit")
    p.keyboard.press('Escape')
    act(p, 'restart')
    p.evaluate('advance(61)')
    assert scene(p) == 'lost'
    act(p, 'restart')
    p.evaluate("advance(17*3.3+14/60); key('Space'); advance(4)")
    assert p.evaluate("round.time===0 && round.claw.item.kind==='gold4' && round.money===0")
    p.evaluate("key('Space'); advance(6)")
    assert scene(p) == "lost" and p.evaluate("round.money===500 && round.shots===1")
    act(p, 'restart')
    assert p.evaluate("round.shots===0 && round.dynamite===2 && round.money===0")
    for level in range(1, 26):
        assert p.evaluate("round.level") == level
        if level in (4, 5, 11, 19, 20):
            wait = {4: 54, 5: 56, 11: 16, 19: 10, 20: 41}[level]
            p.evaluate("f=>{advance(f/60);key('Space');advance(.84,60)}", wait)
            if level == 19:
                assert p.evaluate("currentFx.events.filter(e=>e.type==='explosion').length===3")
            elif level == 5:
                assert p.evaluate("round.time<57 && !round.claw.item && round.reaction==='carrot'")
            elif level == 4:
                assert p.evaluate("round.claw.item.kind==='bag'")
                p.evaluate("advance(4,30)")
                assert p.evaluate("round.catches===1")
            else:
                kind = 'mole' if level == 11 else 'lara'
                assert p.evaluate('k=>round.claw.item.kind===k', kind)
            p.keyboard.press('p')
            act(p, 'restart')
        if level == 6:
            click_shot(p, 'martin')
            p.evaluate('advance(1.4,60)')
            assert p.evaluate("round.claw.item.kind==='martin'")
            shot(p, "05-martin")
            p.keyboard.press('ArrowUp')
            p.evaluate("advance(.55,60)")
            assert p.evaluate("round.money===round.startMoney && currentFx.events.some(e=>e.type==='escape')")
            p.keyboard.press('p')
            act(p, 'restart')
        if level == 25:
            assert p.evaluate('round.upgrades.filter')
            p.keyboard.press('p')
            act(p, 'restart')
            p.evaluate('advance(8/120,120)')
            assert p.is_visible('#martinWarning')
            p.keyboard.press('p')
            act(p, 'restart')
        if level in [11, 17, 25]:
            p.evaluate("advance(.025)")
            shot(p, "welt-" + str(level))
        money = p.evaluate('playLevel()')
        assert scene(p) == ('complete' if level == 25 else 'won')
        if level == 25:
            break
        if level == 1:
            shot(p, "08-geschafft")
        act(p, 'shop')
        if level == 24:
            p.get_by_role('button', name='Martin-Filter').click()
            assert 'Warnt, wenn du jetzt Martin greifen würdest.' in p.inner_text('#info')
            act(p, 'buy')
            assert p.evaluate("round.pending.filter")
        if level == 1:
            shot(p, "06-laden")
            p.set_viewport_size({'width': 390, 'height': 844})
            shot(p, "laden-hochformat")
            p.set_viewport_size({'width': 1366, 'height': 768})
            p.locator('.offer').nth(1).evaluate('e=>e.click()')
            assert p.locator('.offer').nth(1).get_attribute('aria-pressed') == 'true'
            p.locator('.offer').first.evaluate('e=>e.click()')
            act(p, 'buy')
            assert p.is_disabled('#buy')
            price = p.evaluate("round.offers[0].price")
            assert p.evaluate("round.money") == money - price
            p.reload()
            ready(p)
            hook(p)
            act(p, "start")
            assert scene(p) == "shop"
            assert p.locator('.sold').count() == 1
            act(p, 'shop-menu')
            act(p, 'start')
            assert scene(p) == 'shop' and p.locator('.sold').count() == 1
        act(p, 'continue')
        p.evaluate("advance(1.4)")
        if level == 1:
            assert p.evaluate("round.dynamite===3") and p.evaluate("round.startMoney") == money - price
    assert p.evaluate("JSON.parse(localStorage.getItem('nassfutter.gold-meiner.v1')).endless")
    shot(p, "kampagne")
    act(p, 'endless')
    assert p.evaluate("round.mode==='endless' && round.level===1")
    p.keyboard.press('p')
    act(p, 'menu')
    act(p, 'scores')
    assert 'Level 25' in p.inner_text('#copy')
    act(p, 'menu')
    act(p, 'fresh')
    act(p, 'new')
    assert scene(p) == 'game'
    print('Kampagne, Kauf, Speichern, letzte Schicht und Endlosstart bestätigt.')


def mobile(p, url):
    p.add_init_script(CLOCK)
    p.goto(url)
    ready(p)
    hook(p)
    p.tap('#start')
    p.evaluate("advance(.68,60)")
    shot(p, "09-hochformat")
    p.evaluate("aim('gold4')")
    p.tap('#field')
    p.evaluate("advance(.82,60)")
    assert p.evaluate("round.shots===1 && round.claw.item.kind==='gold4'")
    p.tap('#blast')
    p.evaluate("advance(1.3,60)")
    assert p.evaluate("round.shots===1 && round.dynamite===1 && !round.money")
    p.set_viewport_size({'width': 844, 'height': 390})
    p.evaluate("advance(.21)")
    shot(p, "querformat")
    p.tap('[data-act=pause]')
    act(p, 'resume')
    p.tap('#field')
    assert p.evaluate("round.shots") == 2
    p.evaluate("window.dispatchEvent(new Event('blur'))")
    assert scene(p) == "paused"
    act(p, 'menu')
    act(p, 'next')
    act(p, 'start')
    assert p.evaluate("round.time===90")
    p.keyboard.press('p')
    act(p, 'menu')
    act(p, 'next')
    act(p, 'start')
    assert p.evaluate("round.mode==='hard' && round.target>650")
    p.keyboard.press('p')
    act(p, 'menu')
    act(p, 'guide')
    act(p, 'practice')
    assert scene(p) == 'exercises'
    p.tap('[data-act=free]')
    assert p.evaluate("round.time===Infinity")
    p.tap('[data-act=pause]')
    p.tap('[data-act=practice]')
    exercises(p, touch=True)
    print('Touch, Drehung, Pause, Nebenmodi und Schutz vor Doppelaktionen bestätigt.')



def endless(p, url, touch=False):
    p.add_init_script(CLOCK)
    p.goto(url)
    ready(p)
    # Eigener Speicherbereich. Gleicher Abschusswinkel nach genau einer Pendelperiode.
    p.evaluate("""key=>{
      const state=GM.save(GM.create('endless',46,GM.goal('endless',45)-615,0,1));
      localStorage.setItem(key,JSON.stringify({v:1,mode:'endless',endless:true,
        runs:{endless:{g:state,start:state}},best:{classic:{money:75600,level:25}}}));
    }""", KEY)
    p.reload()
    ready(p)
    hook(p)
    act(p, 'start')
    p.evaluate('advance(4/60,60)')
    assert p.evaluate("round.belts.length===2 && document.getElementById('hint').textContent.includes('TNT')")
    shot(p, 'endlos-hochformat' if touch else 'endlos-desktop')
    if touch:
        p.tap('#field')
    else:
        p.keyboard.press('Space')
    p.evaluate('advance(.45,60)')
    assert p.evaluate("round.claw.item.kind==='diamond' && round.shots===1")
    act(p, 'pause')
    saved = p.evaluate("JSON.stringify(GM.save(round))")
    p.reload()
    ready(p)
    hook(p)
    act(p, 'start')
    assert saved == p.evaluate("JSON.stringify(GM.save(round))")
    p.evaluate('advance(3)')
    assert p.evaluate('round.money-round.startMoney===600')
    act(p, 'pause')
    act(p, 'restart')
    if touch:
        p.set_viewport_size({'width': 844, 'height': 390})
    p.evaluate('advance(193/60,60)')
    if touch:
        shot(p, 'endlos-querformat')
        p.tap('#field')
    else:
        p.keyboard.press('Space')
    p.evaluate('advance(.45,60)')
    assert p.evaluate("""currentFx.events.some(e=>e.type==='explosion') &&
      round.shots===1 && !round.objects.some(o=>o.id===6) && round.money===round.startMoney""")
    assert p.evaluate("""['field','cash','clock','blast','tools'].every(id=>{
        const b=document.getElementById(id).getBoundingClientRect();
        return b.top>=-1 && b.left>=-1 && b.right<=innerWidth+1 && b.bottom<=innerHeight+1
    })""")
    print('Endlos, Förderbänder mit Diamant und TNT, Pause und Neustart geprüft.', 'Touch' if touch else 'Tastatur')


# Die Kamera nimmt denselben Canvas und die Endmischung des echten AudioContext
# auf. Die gezählten Quellen gehören entweder zum Ereignis oder zum Kurbelweg.
AUDIO = """
const connect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(to,...args){
  if(to===this.context.destination){
    window.ctxTest=this.context;
    window.meter=ctxTest.createAnalyser();
    window.mix=ctxTest.createMediaStreamDestination();
    connect.call(this,meter);
    connect.call(this,mix);
  }
  return connect.call(this,to,...args);
};
window.sources=[];
window.strokes=[];
window.sourceTag=null;
for(const proto of [AudioBufferSourceNode.prototype,OscillatorNode.prototype]){
  const start=proto.start;
  proto.start=function(...args){
    if(sourceTag)sources.push(sourceTag);
    return start.apply(this,args);
  };
}
"""
SOUND_CALLS = """
for(const method of ['event','update']){
  const run=GM.Sound[method];
  GM.Sound[method]=function(...args){
    sourceTag=method==='event'?args[0].type:'crank';
    const count=sources.length;
    try {return run.apply(this,args)} finally {
      if(method==='update' && sources.length>count)strokes.push(args[1]);
      sourceTag=null;
    }
  };
}
window.record=async()=>{
  const stream=document.getElementById('field').captureStream(30);
  stream.addTrack(mix.stream.getAudioTracks()[0]);
  // Erst auf das erste echte Canvas-Bild warten, auch bei kaltem Grafiktreiber.
  const video=document.createElement('video');
  video.muted=true;
  video.srcObject=stream;
  await video.play();
  const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus'});
  const chunks=[];
  recorder.ondataavailable=e=>chunks.push(e.data);
  recorder.start(200);
  // Warte auf den ersten kodierten Block. Die Spieluhr bleibt dabei stehen.
  for(let i=0;i<80 && !chunks.some(c=>c.size>1000);i++){
    redraw();
    await new Promise(r=>setTimeout(r,50));
  }
  window.finishClip=()=>new Promise(resolve=>{
    recorder.onstop=()=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result.split(',').at(-1));
      reader.readAsDataURL(new Blob(chunks));
    };
    recorder.stop();
  });
};
const waveform=new Float32Array(2048);
window.peak=0;
window.ticks=async n=>{
  while(n>0){
    const step=Math.min(4,n);
    advance(step/120,60); n-=step;
    await new Promise(r=>setTimeout(r,step*1000/120));
    meter.getFloatTimeDomainData(waveform);
    peak=Math.max(peak,...waveform.map(Math.abs));
  }
};
"""


def pulls(p, url):
    p.add_init_script(CLOCK)
    p.add_init_script('(()=>{'+AUDIO+'})()')
    p.goto(url)
    ready(p)
    for kind, level, tick, speed in [('diamond', 25, 93, 410), ('gold4', 1, 30, 410/6.9), ('martin', 25, 8, 410/8)]:
        p.evaluate("""([key,level])=>{
          const s=GM.save(GM.create('classic',level,0,2,1,{filter:true}));
          localStorage.setItem(key,JSON.stringify({v:1,mode:'classic',music:false,
            runs:{classic:{g:s,start:s}},best:{}}));
        }""", [KEY, level])
        p.reload()
        ready(p)
        hook(p)
        p.evaluate('()=>{'+SOUND_CALLS+'}')
        p.click('#start')
        p.wait_for_function("ctxTest.state==='running'", polling=30)
        p.evaluate('tick=>{advance(tick/120,60);return record()}', tick)
        assert p.is_visible('#martinWarning') == (kind == 'martin')
        p.keyboard.press('Space')
        assert not p.is_visible('#martinWarning')
        p.evaluate("""async()=>{
          for(let i=0;i<35 && round.claw.state!=='RETRACTING';i++)await ticks(4);
        }""")
        assert p.evaluate('round.claw.item.kind') == kind
        start, turn = p.evaluate('strokes.length=0; [round.claw.length,currentFx.turn]')
        p.evaluate('ticks(12)')
        assert p.evaluate('!currentGrip.reduced && currentGrip.taut===1')
        if kind == 'diamond':
            assert p.evaluate('Math.abs(currentGrip.swing)>.05 && currentGrip.load===0')
        else:
            assert p.evaluate('currentGrip.load>.8')
        p.evaluate('ticks(60)')
        distance = start - p.evaluate('round.claw.length')
        assert abs(distance - speed*.6) < 1e-6
        assert abs(p.evaluate('currentFx.turn') - turn - distance/26) < 1e-6
        assert p.evaluate("sources.includes('grab') && peak>0.001")
        strokes = p.evaluate('strokes')
        assert all(d > 0 for d in strokes)
        # Sechs Anschläge je Umdrehung, je nach Startphase auf- oder abgerundet.
        assert abs(len(strokes) - distance / 26 * 3 / pi) < 1, strokes
        if kind == 'martin':
            p.keyboard.press('w')
            assert p.evaluate("sources.includes('dynamite')")
            p.evaluate('sources.length=strokes.length=0')
            before = p.evaluate('[round.claw.length,currentFx.turn]')
            p.evaluate('ticks(36)')
            assert before == p.evaluate('[round.claw.length,currentFx.turn]')
            assert p.evaluate("round.claw.fuse>0 && !sources.length")
            p.screenshot(path=str(OUT / 'martin-zuendschnur.jpg'), quality=91)
            p.evaluate('ticks(40)')
            assert p.evaluate("!round.claw.item && sources.includes('escape') && sources.includes('crank')")
        else:
            p.screenshot(path=str(OUT / (kind+'-zug.jpg')), quality=91)
        clip = b64decode(p.evaluate('finishClip()'))
        assert len(clip)>1000
        (OUT / (kind+'.webm')).write_bytes(clip)
        print(f'{kind}, Weg in 0.60 s {distance:.2f}, Anschläge {len(strokes)}, '
              f'Web-Audio-Spitze {p.evaluate("peak"):.3f}')
        p.keyboard.press('p')
        p.wait_for_function("ctxTest.state==='suspended'", polling=30)
        if kind == 'gold4':
            before = p.evaluate('[round.claw.length,currentFx.turn]')
            p.evaluate('sources.length=0; advance(1)')
            act(p, 'resume')
            p.evaluate('advance(.0001)')
            assert p.evaluate('!sources.length')
            assert before == p.evaluate('[round.claw.length,currentFx.turn]')
            p.keyboard.press('p')
            p.reload()
            ready(p)
            hook(p)
            p.evaluate('()=>{'+SOUND_CALLS+'}')
            p.click('#start')
            p.evaluate('advance(.0001)')
            assert p.evaluate('!sources.length')
            assert before == p.evaluate('[round.claw.length,currentFx.turn]')
            p.click('[data-act=sound]')
            p.wait_for_function("ctxTest.state==='suspended'", polling=30)
            p.evaluate('advance(.7,60)')
            assert p.evaluate('round.claw.length') < before[0] and p.evaluate('!sources.length')
            p.keyboard.press('p')
        act(p, 'menu')


def exercises(p, touch=False):
    before = p.evaluate('key=>JSON.parse(localStorage.getItem(key))', KEY)
    select = p.tap if touch else p.click
    if not touch:
        for _ in range(3):
            p.keyboard.press('ArrowRight')
        select('#start')
    assert scene(p) == 'exercises'
    assert 'Freies Graben' in p.inner_text('#actions')
    assert 'Das freie Fenster' in p.inner_text('#actions')
    assert 'Zwei Züge vor Schluss' in p.inner_text('#actions')
    if touch:
        p.set_viewport_size({'width': 390, 'height': 844})
        shot(p, 'uebungen-hoch')
    else:
        shot(p, 'uebungen-offline')
    select('[data-act=window]')
    if touch:
        p.tap('[data-act=sound]')
        assert p.get_attribute('[data-act=sound]', 'aria-pressed') == 'false'
    assert p.evaluate("round.exercise==='window' && round.upgrades.filter")
    p.evaluate('advance(8/120,120)')
    assert p.inner_text('#martinWarning') == 'Achtung, Martin!'
    assert p.is_visible('#martinWarning')
    if touch:
        for w, h in [(320,568), (390,844), (844,390)]:
            p.set_viewport_size({'width':w,'height':h})
            assert p.locator('#martinWarning').evaluate("""el=>{
              const r=el.getBoundingClientRect(), field=document.getElementById('field').getBoundingClientRect();
              return r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=field.top+field.height*168/760 &&
                el.scrollWidth<=el.clientWidth+1 && parseFloat(getComputedStyle(el).fontSize)>=12;
            }"""), (w,h)
            shot(p, f'filter-{w}')
    select('#field')
    assert not p.is_visible('#martinWarning')
    p.evaluate('advance(.75,60)')
    assert p.evaluate('currentGrip.reduced && currentGrip.swing===0 && currentGrip.load===1')
    p.evaluate('advance(8)')
    assert scene(p) == 'result' and not p.evaluate('round.success')
    assert 'Martin' in p.inner_text('#copy')
    assert p.inner_text('#actions [data-act=restart]') == 'Noch einmal'
    select('[data-act=restart]')
    assert p.evaluate("round.shots===0 && round.elapsed===0 && round.exercise==='window'")
    p.evaluate('advance(388/120)')
    assert not p.is_visible('#martinWarning')
    select('#field')
    p.evaluate('advance(3)')
    assert scene(p) == 'result' and p.evaluate("round.success && round.lastCatch==='mole'")
    assert 'Maulwurf' in p.inner_text('#copy')
    select('[data-act=practice]')
    if touch:
        shot(p, 'uebungen-quer')
    select('[data-act=two]')
    assert p.evaluate("round.exercise==='two' && round.target===1200")
    p.evaluate('advance(34/120)')
    select('#field')
    p.evaluate('advance(10)')
    assert scene(p) == 'result' and p.evaluate("!round.success && round.money===500")
    assert 'Gold' in p.inner_text('#copy')
    select('[data-act=restart]')
    p.evaluate('advance(72/120)')
    select('#field')
    p.evaluate('advance(396/120)')
    assert p.evaluate("round.money===600 && round.time>0")
    if touch:
        p.set_viewport_size({'width': 390, 'height': 844})
        p.tap('#fire')
    else:
        p.keyboard.press('ArrowDown')
    p.evaluate('advance(.3)')
    assert p.evaluate("!round.time && round.status==='playing' && round.shots===2")
    p.evaluate('advance(3,60)')
    assert scene(p) == 'result' and p.evaluate('round.success && round.money===1200')
    assert p.inner_text('#money') == "1'200 CHF"
    assert 'Diamanten' in p.inner_text('#copy')
    if touch:
        shot(p, 'uebung-geschafft')
    select('[data-act=menu]')
    after = p.evaluate('key=>JSON.parse(localStorage.getItem(key))', KEY)
    for key in ['runs', 'best', 'endless']:
        assert before[key] == after[key]
    print('Beide Übungen mit Fehlschlag, Wiederholung und Sieg geprüft.', 'Touch, stumm' if touch else 'Offline')


def benchmark(p, url):
    # Echte Browseruhr, keine simulierten Frames. Schwer 25 hat die meisten
    # Objekte mit Martin, Endlos 6 (Seed 1) die meisten beweglichen davon.
    p.goto(url)
    ready(p)
    for mode, level, count, moving in [('hard', 25, 21, 2), ('endless', 6, 19, 8)]:
        for enabled in [False, True]:
            ms = p.evaluate("""([key,mode,level,filter,count,moving])=>{
              const make=()=>GM.create(mode,level,GM.goal(mode,level-1),2,1,{filter});
              const g=make(), s=GM.save(g);
              if (!g.objects.some(o=>o.kind==='martin') || g.objects.length!==count ||
                  g.objects.filter(o=>o.range).length!==moving) throw Error('Feld hat sich geändert');
              localStorage.setItem(key,JSON.stringify({v:1,mode,sound:false,music:false,endless:true,
                runs:{[mode]:{g:s,start:s}},best:{}}));
              const samples=[];
              for(let n=0;n<9;n++){
                const game=make(), start=performance.now();
                GM.step(game,60);
                if(n>=2)samples.push(performance.now()-start);
              }
              return samples.sort((a,b)=>a-b)[3];
            }""", [KEY, mode, level, enabled, count, moving])
            p.reload()
            ready(p)
            hook(p)
            p.click('#start')
            assert p.evaluate('round.upgrades.filter') == enabled
            p.wait_for_timeout(1300)  # Erstes Zeichnen und Shader-Aufbau vor der Messung.
            if scene(p) == 'paused':
                act(p, 'resume')
            stats = p.evaluate("""async()=>{
              const times=[], start=round.elapsed;
              for (let i=0;i<121;i++) times.push(await new Promise(requestAnimationFrame));
              const delta=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
              return [(times.at(-1)-times[0])/120,delta[113],round.elapsed-start];
            }""")
            assert scene(p) == 'game' and stats[2] > 0
            print(f'{mode} {level}, Filter {enabled}, 7200 Ticks Median {ms:.2f} ms, '
                  f'120 Bildabstände Mittel {stats[0]:.2f} ms, p95 {stats[1]:.2f} ms')
            # pagehide soll die nächste vorbereitete Schicht nicht überschreiben.
            p.keyboard.press('p')
            act(p, 'menu')


def render_checks(p, url):
    # Dieselbe Eingabefolge läuft bei drei simulierten Renderfrequenzen.
    p.add_init_script(CLOCK)
    p.goto(url)
    ready(p)
    hook(p)
    act(p, 'start')
    tracks = []
    for hz in [30, 60, 120]:
        tracks.append(p.evaluate("""hz=>{
          advance(7/30,hz); key('Space'); advance(1,hz); key('KeyW'); advance(1.5,hz);
          return JSON.parse(JSON.stringify(GM.save(round)));
        }""", hz))
        p.keyboard.press('p')
        act(p, 'restart')
    assert tracks[0] == tracks[1] == tracks[2]
    assert tracks[0]['dynamite'] == 1 and not tracks[0]['money']
    for w, h in [(1920,1080),(1024,768),(768,1024),(360,800),(320,568),(740,360),(667,375)]:
        p.set_viewport_size({'width':w,'height':h})
        p.evaluate('advance(.05)')
        assert p.evaluate("""() => ['field','cash','clock','blast','tools'].every(id=>{
            const b=document.getElementById(id).getBoundingClientRect();
            return b.top>=-1 && b.left>=-1 && b.right<=innerWidth+1 && b.bottom<=innerHeight+1
        })"""), (w,h)
    p.keyboard.press('p')
    act(p, 'menu')
    p.evaluate("key=>localStorage.setItem(key,'{kaputt')", KEY)
    p.reload()
    ready(p)
    assert 'unlesbar' in p.inner_text('#notice')
    p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Gesperrt','SecurityError')}})")
    p.reload()
    ready(p)
    assert 'gesperrt' in p.inner_text('#notice')
    act(p, 'start')
    p.keyboard.press('p')
    assert 'Fenster' in p.inner_text('#copy')
    print('30/60/120 Hz, sieben weitere Fenstergrössen und Speicherfehler geprüft.')


def watch(p, errors):
    def report(message):
        print(message, flush=True)
        errors.append(message)

    p.on("pageerror", lambda err: report(f'JavaScript in {p.url}: {err}'))
    p.on("response", lambda r: report(f'HTTP {r.status} {r.url[:140]}') if r.status >= 400 else None)
    p.on("requestfailed", lambda r: print('Netzwerk', r.failure, r.url[:140], flush=True))
    p.set_default_timeout(6000)
    return p


def offline(p, path):
    p.context.set_offline(True)
    p.goto(path.as_uri())
    ready(p)
    p.click('#start')
    p.keyboard.press('Space')
    times = p.evaluate("""()=>new Promise(resolve=>{
      const samples=[];
      function frame(t){samples.push(t);if(samples.length===91)resolve(samples);else requestAnimationFrame(frame)}
      requestAnimationFrame(frame)
    })""")
    print('Offline, 90 reale Bildabstände, Mittelwert in ms', round((times[-1]-times[0])/90,2))
    p.keyboard.press('p')
    assert scene(p) == "paused"
    assert p.evaluate("JSON.parse(localStorage.getItem('nassfutter.gold-meiner.v1')).runs.classic.g.shots") == 1
    print('Einzeldatei ohne Netzwerk mit realer Browseruhr gestartet, geschossen und pausiert.')


def offline_exercises(p, url):
    p.add_init_script(CLOCK)
    p.goto(url)
    ready(p)
    hook(p)
    act(p, 'start')
    act(p, 'pause')
    act(p, 'menu')
    exercises(p)


def catalogue(p, base):
    p.goto(base + '?suche=Dosenrausch')
    card = p.locator('.projects [data-game=gold-meiner]')
    assert p.locator('#game-results').inner_text() == '1 Treffer'
    card.locator('.save').click()
    card.locator('a').click()
    ready(p)
    if p.evaluate('document.fullscreenEnabled'):
        p.keyboard.press('f')
        p.wait_for_function("document.fullscreenElement!==null")
        p.keyboard.press('f')
        p.wait_for_function("document.fullscreenElement===null")
    p.click('[data-act=music]')
    p.click('[data-act=sound]')
    p.reload()
    ready(p)
    assert p.locator('#tools [aria-pressed=false]').count() == 2
    p.click('#home')
    p.wait_for_url(base + 'index.html?kategorie=arcade#spiele')
    assert p.locator('.recent-grid li').first.get_attribute('data-game') == 'gold-meiner'
    assert card.locator('.save').get_attribute('aria-pressed') == 'true'
    assert p.locator('.genres [data-genre=arcade]').get_attribute('aria-current') == 'page'


if __name__ == '__main__':
    server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
    Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/{ROOT.name}/'
    game = base + 'gold-meiner/index.html'
    errors = []
    print('Aufnahmen in', OUT)
    with sync_playwright() as pw, TemporaryDirectory() as folder:
        browser = pw.chromium.launch(channel='chrome')
        print('Chrome', browser.version)
        options = dict(viewport={'width': 1366, 'height': 768}, reduced_motion='reduce')
        desktop = dict(viewport=options['viewport'])
        phone = dict(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True,
                     reduced_motion='reduce')

        def check(fn, path, *args, settings=options, disconnected=False):
            with browser.new_context(**settings) as context:
                if disconnected:
                    context.set_offline(True)
                fn(watch(context.new_page(), errors), path, *args)

        check(benchmark, game, settings=desktop)
        check(pulls, game, settings=desktop)
        check(catalogue, base)
        check(campaign, game)
        check(mobile, game, settings=phone)
        check(endless, game)
        check(endless, game, True, settings=phone)
        check(render_checks, game)
        single = Path(folder) / 'Gold Meiner.html'
        run(['node', str(ROOT / 'tools/gold-meiner-offline.cjs'), str(single)], check=True)
        check(offline, single)
        check(endless, single.as_uri(), disconnected=True)
        check(offline_exercises, single.as_uri(), disconnected=True)
        browser.close()
    server.shutdown()
    assert not errors, errors
    print('Keine Seiten- oder HTTP-Fehler.')
