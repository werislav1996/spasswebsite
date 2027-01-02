"""Chrome mit isoliertem Speicher. Nur die Tunnelprobe setzt Figuren an den Rand."""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / 'mac-man/index.html'
OLD = {'macman.best.v1': '5630', 'macman.top3': '[5630,1800,10]', 'macman.sound.v1': 'off'}

# Eine echte Spielinstanz beobachten und die Renderuhr reproduzierbar takten.
# Der ausgelieferte Code braucht weder Testfunktionen noch globale Spielzustände.
CLOCK = """
let time = 0, queue = [];
performance.now = () => time;
window.requestAnimationFrame = f => queue.push(f);
window.advance = (frames=1, hz=30) => {
  for (let i=0; i<frames; i++) {
    time += 1000/hz;
    const callbacks = queue.splice(0);
    if (!callbacks.length) throw Error('Renderloop abgebrochen');
    for (const callback of callbacks) callback(time);
  }
};
Object.defineProperty(window, 'MacManEngine', {
  configurable:true, set(engine){
    Object.defineProperty(window, 'MacManEngine', {value:{
      ...engine, create(options){ return window.run = engine.create(options); }
    }});
  }
});
window.state = () => run.getState();
window.visibility = [];
document.addEventListener('visibilitychange', () => visibility.push(document.visibilityState));
window.tones = 0;
for (const type of [OscillatorNode, AudioBufferSourceNode]) {
  const start = type.prototype.start;
  type.prototype.start = function(...args) { ++tones; return start.apply(this,args); };
}
"""


def open_game(browser, width, height, touch=False, reduced=False, path=GAME, storage=OLD):
    context = browser.new_context(viewport={'width': width, 'height': height}, has_touch=touch,
                                  reduced_motion='reduce' if reduced else 'no-preference')
    page = context.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    page.on('request', lambda r: errors.append(r.url) if r.url.startswith('http') else None)
    page.add_init_script(CLOCK)
    page.add_init_script("""if (!sessionStorage.loaded) {
        for (const [k,v] of Object.entries(%s)) localStorage.setItem(k,v);
        sessionStorage.loaded='1';
    }""" % json.dumps(storage))
    page.goto(path.as_uri())
    ready(page)
    return page, errors


def ready(page):
    page.wait_for_function('!document.querySelector("#startButton").disabled', polling=25)
    page.evaluate('document.fonts.ready')
    page.evaluate('advance()')


def test_tunnels(browser):
    page, errors = open_game(browser, 1366, 768)
    page.click('#mapButton')
    page.keyboard.press('ArrowLeft')
    page.evaluate('advance(24)')
    # Gegen dasselbe Bild ohne Figur vergleichen. Beide Hälften müssen bei der
    # Überquerung gleichzeitig Bildinhalt liefern, auch in der Gegenrichtung.
    for x, y, direction in [(0,5,'left'), (0,13,'left'), (4,0,'up'),
                            (18,5,'right'), (18,13,'right'), (4,18,'down')]:
        for actor in ['player',0,1,2]:
            counts = page.evaluate("""([x,y,direction,index]) => {
              run.reset(); run.start(); advance(1,120);
              const s=state(), a=index==='player' ? s.player : s.cats[index];
              const vertical=direction==='up'||direction==='down', canvas=document.querySelector('#game');
              const c=canvas.getContext('2d'), scale=canvas.width/760;
              const sample=()=>[0,740].map(e=>c.getImageData(
                (vertical?x*40:e)*scale, (vertical?e:y*40)*scale,
                (vertical?40:20)*scale, (vertical?20:40)*scale).data);
              const before=sample();
              Object.assign(a,{x,y,_cx:x,_cy:y,_tx:x,_ty:y,
                _moving:false,_progress:0,dir:direction,respawnLeft:0});
              if(index==='player') run.setDirection(direction);
              const speed=index==='player'? MacManEngine.CONFIG.playerSpeed : MacManEngine.CONFIG.catSpeeds[index];
              advance(Math.round(.5/speed*120),120);
              const after=sample();
              return after.map((data,i)=>data.reduce((n,v,k)=>n+(Math.abs(v-before[i][k])>30),0));
            }""", [x,y,direction,actor])
            assert min(counts) > 1000, (x,y,actor,counts)
    assert not errors, errors
    page.context.close()
    print('Alle Drive-in-Tunnel mit Martin und drei Katzen OK')


def test_series(browser):
    page, errors = open_game(browser, 844, 390, True, True)
    page.tap('#mapButton')
    page.tap('#seriesButton')
    in_view(page, '#mapButton', '#seriesButton', '#startButton')
    page.tap('#startButton')
    for board, name in enumerate(['Drive-in', 'Klassik', 'Markthalle', 'Kühlhaus', 'Nachtschalter'], 1):
        page.evaluate('advance(1,120)')
        assert page.inner_text('#timer') == str(board)
        assert name in page.get_attribute('#game', 'aria-label')
        assert name in page.text_content('#statusText')
        assert page.is_hidden('#mission')
        if board < 5:
            # Die vollständige Route prüft der Modelltest. Hier den letzten
            # Burger einsammeln und danach die neue Karte zweimal zeichnen.
            page.evaluate("""() => {
              const s = state()
              s.pellets.clear()
              s.pellets.set('8,17', 'burger')
              advance(24,120)
            }""")
    page.keyboard.press('p')
    page.tap('#resetButton')
    page.evaluate('advance()')
    assert page.inner_text('#timer') == '1'
    assert 'Drive-in' in page.get_attribute('#game', 'aria-label')
    assert page.evaluate("state().map === MacManEngine.MAPS[1] && state().score === 0")
    assert not errors, errors
    page.context.close()
    print('Endlos · fünf Labyrinthe und Neustart OK')


def in_view(page, *selectors):
    missing = page.evaluate("""selectors => selectors.filter(id => {
      const node=document.querySelector(id), r=node.getBoundingClientRect();
      if (!r.width || !r.height || r.left < -1 || r.top < -1 ||
          r.bottom > innerHeight+1 || r.right > innerWidth+1) return true;
      if (node.closest('#overlay')) {
        const b=document.getElementById('boardWrap').getBoundingClientRect();
        if (r.top<b.top-1 || r.bottom>b.bottom+1) return true;
      }
      return node.scrollWidth>node.clientWidth+1 || node.scrollHeight>node.clientHeight+1;
    })""", list(selectors))
    assert not missing, (page.viewport_size, missing)


def background_tab(page):
    # Chrome Headless stiehlt den Fokus beim Tabwechsel, behält aber je nach
    # Plattform visibilityState=visible. In diesem Fall den Browserhinweis nachstellen.
    other = page.context.new_page()
    other.bring_to_front()
    paused_on_blur = page.evaluate("state().mode==='paused'")
    simulated = page.evaluate("""() => {
      if (document.hidden || visibility.includes('hidden')) return false;
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
      delete document.hidden;
      return true;
    }""")
    other.close()
    page.bring_to_front()
    assert page.evaluate("state().mode === 'paused'")
    print('Tabwechsel OK', 'Pause beim Fokusverlust:', paused_on_blur,
          '(visibilitychange simuliert)' if simulated else '(nativ)')


def drag(page, selector, dx, dy, cancel=False):
    area = page.locator(selector).bounding_box()
    x, y = area['x'] + area['width']/2, area['y'] + area['height']/2
    cdp = page.context.new_cdp_session(page)
    for event, points in [('touchStart', [{'x': x, 'y': y}]),
                          ('touchMove', [{'x': x+dx, 'y': y+dy}]),
                          ('touchCancel' if cancel else 'touchEnd', [])]:
        cdp.send('Input.dispatchTouchEvent', {'type': event, 'touchPoints': points})
    cdp.detach()
    page.evaluate('advance(2)')
    assert not page.locator('#joystick .pressed').count()


def test_controls(browser, width, height, touch, reduced):
    page, errors = open_game(browser, width, height, touch, reduced)
    def act(selector):
        if touch:
            page.tap(selector, position={'x':8, 'y':18} if selector == '#pauseButton' else None)
        else:
            page.click(selector)
    assert page.locator('#arcadeRanks span').all_text_contents() == ['#1 05630','#2 01800','#3 00010']
    assert page.get_attribute('#soundButton','aria-pressed') == 'true'
    in_view(page, '#mapButton', '#startButton', '#shiftButton')
    act('#shiftButton')
    in_view(page, '#variantButton', '#shiftStart', '#shiftBack')
    assert 'Markthalle' in page.inner_text('#shiftScreen')
    before = page.inner_text('#variantButton')
    act('#variantButton')
    assert page.inner_text('#variantButton') != before
    act('#shiftStart')
    page.evaluate('advance(10)')
    assert page.evaluate("state().mode==='playing' && state().shiftId==='markthalle'")
    opening = page.evaluate('[state().variant,state().seed]')
    in_view(page, '#game', '#mission', '#timer', '#lives')
    assert page.inner_text('#mission').strip()
    if touch:
        in_view(page, '#joystick')
        act('#pauseButton')
    else:
        page.keyboard.press('ArrowRight')
        page.evaluate('advance(3)')
        assert page.evaluate("state().player.dir==='right'")
        page.keyboard.press('a')
        assert page.evaluate("state().player.dir==='left'")
        page.keyboard.press('p')
    assert page.evaluate("state().mode==='paused'")
    paused = page.evaluate('JSON.stringify(state())')
    page.evaluate('advance(12)')
    assert page.evaluate('JSON.stringify(state())') == paused
    in_view(page, '#resumeButton', '#resetButton', '#swapMaze')
    act('#resumeButton')
    page.evaluate('advance(3)')
    assert page.evaluate("state().mode==='playing'")
    background_tab(page)
    act('#resetButton')
    assert page.evaluate('[state().variant,state().seed]') == opening
    assert page.evaluate("state().elapsed===0 && state().lives===3 && state().score===0")
    page.evaluate('advance(3)')
    assert page.evaluate('tones') == 0
    act('#pauseButton')
    act('#swapMaze')
    act('#shiftBack')
    assert page.is_visible('#startScreen')
    if touch:
        act('#shiftButton')
        act('#shiftStart')
        page.evaluate('advance(10)')
        drag(page, '#joystick', 35, 0, cancel=True)
        assert page.evaluate("state().player.dir==='right'")
        drag(page, '#game', -50, 0)
        assert page.evaluate("state().player.dir==='left'")
        page.set_viewport_size({'width':height, 'height':width})
        page.evaluate('advance(1)')
        in_view(page, '#game', '#mission', '#timer', '#joystick')
    else:
        page.keyboard.press('m')
        assert page.evaluate("localStorage.getItem('macman.sound.v1')") == 'on'
        page.keyboard.press('ArrowLeft')
        page.evaluate('advance(18)')
        assert page.evaluate("state().mapIndex===0 && state().mode==='playing' && tones>0")
        page.keyboard.press('m')
        tones = page.evaluate('tones')
        page.evaluate('advance(30)')
        assert page.evaluate('tones') == tones
    assert not errors, errors
    page.context.close()
    print(width, height, 'Steuerung, Pause, Neustart und Ton OK')


def test_receipts(browser, reduced, fps):
    page, errors = open_game(browser, 568, 320, True, reduced)
    routes = json.loads((ROOT/'tests/mac-man-routes.json').read_text(encoding='utf-8'))
    page.tap('#shiftButton')
    assert page.is_disabled('button[data-shift="kuehlhaus"]')
    assert page.is_disabled('button[data-shift="nachtschalter"]')
    for shift in ['markthalle','kuehlhaus','nachtschalter']:
        page.tap('button[data-shift="'+shift+'"]')
        if page.evaluate('state().variant') != int(reduced):
            page.tap('#variantButton')
        in_view(page, '#variantButton', '#shiftStart', '#shiftBack')
        page.tap('#shiftStart')
        variant, seed = page.evaluate('[state().variant,state().seed]')
        route = next(r for r in routes if (r['shiftId'],r['variant'],r['seed']) == (shift,variant,seed))
        trace = page.evaluate("""([input, fps]) => {
          const keys={l:'ArrowLeft',r:'ArrowRight',u:'ArrowUp',d:'ArrowDown'};
          const commands=new Map(input.split(' ').map(w=>[+w.slice(1)*(fps/30),keys[w[0]]]));
          const shown = new Set();
          for(let frame=0;frame<fps*60 && state().mode==='playing';frame++) {
            const key=commands.get(frame);
            if(key) document.dispatchEvent(new KeyboardEvent('keydown',{key}));
            advance(1, fps);
            if(state().mode!=='playing' || frame%(8*fps/30)) continue;
            const m=document.querySelector('#mission'), r=m.getBoundingClientRect();
            const b=document.querySelector('#game').getBoundingClientRect();
            if (!r.height || !m.innerText.trim() || r.bottom>innerHeight+1 || r.right>innerWidth+1 ||
                b.bottom>innerHeight+1 || b.top<0 || b.left<0 || m.scrollWidth>m.clientWidth+1 ||
                m.scrollHeight>m.clientHeight+1 || (r.left<b.right && r.top<b.bottom && r.right>b.left && r.bottom>b.top))
              throw Error('Auftrag verdeckt: '+m.innerText+' bei '+frame);
            shown.add(m.innerText);
          }
          return [state().mode,Math.round(state().elapsed*120),state().lives,shown.size,tones];
        }""", [route['input'], fps])
        assert trace[:3] == ['won', route['ticks'], route['lives']], (shift,trace)
        assert trace[3] >= 2 and trace[4] == 0, trace
        in_view(page, '#retryShift', '#exitShift')
        receipt = page.inner_text('#receiptScreen')
        saved = page.evaluate("JSON.parse(localStorage.getItem('macman.shifts.v1'))")[shift]
        assert saved['bonus'] == route['bonus'] and saved['lives'] == route['lives'], (saved,route)
        assert abs(saved['time'] - route['ticks']/120) < .011, saved
        assert page.locator('#receiptBonus').evaluate("e=>e.classList.contains('earned')") == route['bonus']
        assert all(page.evaluate('key=>localStorage.getItem(key)', k) == v for k,v in OLD.items())
        if shift == 'nachtschalter':
            assert 'Qualitätskontrolle' in receipt
            in_view(page, '#allTimes')
            assert page.locator('#allTimes strong').count() == 3
            assert all(' s' in t for t in page.locator('#allTimes strong').all_text_contents())
            page.tap('#exitShift')
        else:
            in_view(page, '#nextShift')
            page.tap('#nextShift')
        print(shift, fps, 'Hz, Bon OK', saved)
    records = page.evaluate("localStorage.getItem('macman.shifts.v1')")
    page.reload()
    ready(page)
    page.tap('#shiftButton')
    for shift in ['nachtschalter','kuehlhaus','markthalle']:
        page.tap('button[data-shift="'+shift+'"]')
    page.tap('#shiftStart')
    initial = page.evaluate('[state().shiftId,state().variant,state().seed]')
    page.evaluate("""() => {
      for(let i=0;i<600 && state().mode==='playing';i++) advance(1,10);
      advance(10,10);
    }""")
    assert page.evaluate("state().mode==='lost' && state().lives===0"), page.evaluate('state().mode')
    assert page.is_visible('#receiptScreen')
    assert page.evaluate("localStorage.getItem('macman.shifts.v1')") == records
    page.tap('#retryShift')
    assert page.evaluate('[state().shiftId,state().variant,state().seed]') == initial
    assert page.evaluate("state().lives===3 && state().mode==='playing'")
    assert not errors, errors
    page.context.close()
    print('Wiederholung nach Niederlage OK, reduzierte Bewegung',reduced)


def test_storage_and_audio(browser):
    # Eine ältere Installation kann allein die Dreierliste oder den Bestwert haben.
    page, errors = open_game(browser, 1024, 600, storage={
        'macman.top3': '[4020,800,70]', 'macman.shifts.v1': '{',
        'macman.sound.v1': 'on',
    })
    assert page.inner_text('#bestScore') == '04020'
    page.click('#shiftButton')
    assert page.is_disabled('button[data-shift="kuehlhaus"]')
    if page.evaluate('state().variant'):
        page.click('#variantButton')
    page.click('#shiftStart')
    page.wait_for_function('tones > 0', polling=25)
    page.evaluate('advance(5)')
    in_view(page, '#game', '#mission')
    page.keyboard.press('p')
    before = page.evaluate('tones')
    page.evaluate('advance(10)')
    assert before == page.evaluate('tones')
    page.click('#resumeButton')
    page.evaluate('advance(25)')
    assert page.evaluate('tones') > before
    # Die Geräusche für Papier, Relais und Stempel erzeugen kurze Rauschimpulse.
    # Sie müssen auch dann ankommen, wenn das Browserfenster schnell rendert.
    page.evaluate('''() => {
        window.impulses=0;
        const start = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function(...args) {
            ++impulses;
            return start.apply(this,args);
        };
    }''')
    page.keyboard.press('p')
    page.click('#resetButton')
    runs = json.loads((ROOT/'tests/mac-man-routes.json').read_text(encoding='utf-8'))
    for run in runs[::2]:
        if run['shiftId'] != 'markthalle':
            page.click('#nextShift')
            page.click('#shiftStart')
        impulses = page.evaluate('''input => {
          const initial = window.impulses;
          const commands = new Map(input.split(' ').map(w=>[+w.slice(1),w[0]]));
          for(let frame=0;frame<1800 && state().mode==='playing';frame++) {
            if(commands.has(frame)) run.setDirection(
              ({l:'left',r:'right',u:'up',d:'down'})[commands.get(frame)]);
            advance();
          }
          return window.impulses-initial;
        }''', run['input'])
        assert page.evaluate("state().mode==='won'") and impulses > 0, (run['shiftId'],impulses)
    assert not errors, errors
    page.context.close()

    page, errors = open_game(browser, 360, 640, True, storage={
        'macman.best.v1': '7230', 'macman.sound.v1': 'off',
    })
    assert page.locator('#arcadeRanks span').first.inner_text() == '#1 07230'
    page.add_init_script('''Storage.prototype.setItem = function() {
       throw new DOMException('Kein Speicher', 'QuotaExceededError');
    }''')
    page.reload()
    ready(page)
    page.tap('#shiftButton')
    if page.evaluate('state().variant'):
        page.tap('#variantButton')
    page.tap('#shiftStart')
    in_view(page, '#game', '#mission', '#joystick')
    route = json.loads((ROOT/'tests/mac-man-routes.json').read_text(encoding='utf-8'))[0]
    page.evaluate('''input => {
      const at = new Map(input.split(' ').map(s=>[Number(s.slice(1)),s[0]]));
      for (let i=0; i<1800 && state().mode==='playing'; i++) {
        if (at.has(i)) run.setDirection(({l:'left',r:'right',u:'up',d:'down'})[at.get(i)]);
        advance();
      }
    }''', route['input'])
    assert page.evaluate("state().mode==='won' && !localStorage.getItem('macman.shifts.v1')")
    page.tap('#chooseShift')
    assert page.is_enabled('button[data-shift="kuehlhaus"]')
    assert not errors, errors
    page.context.close()
    print('Alte und beschädigte Daten, Schreibfehler und Ton OK')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        print('Chrome', browser.version)
        test_series(browser)
        test_tunnels(browser)
        test_storage_and_audio(browser)
        for config in [(1366,768,False,False), (360,800,True,True), (568,320,True,False)]:
            test_controls(browser, *config)
        for fps in ([30, 60, 120] if '--all-fps' in sys.argv else [30]):
            for reduced in [False, True]:
                test_receipts(browser, reduced, fps)
        browser.close()
