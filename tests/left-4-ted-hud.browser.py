"""E1 · Reproduzierbare HUD-Szenen, echte Tasten und mehrfache Touch-Eingaben in Chrome.

Die Prüfung setzt im Sonnenhof die Ausgangspositionen und Ausrüstung.
Nur Ted ist in der ersten Szene ein Bot. Sein Ruf und die Aktion am Molotow
kommen aus dem Spiel. Der Browser verarbeitet die Eingaben im normalen Spiel,
ein manueller Bildtakt hält die Aufnahmen auf demselben Stand.
"""
import json
import os
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = (ROOT / 'left-4-ted' / 'index.html').as_uri()
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else os.environ.get('L4_SHOTS', Path(tempfile.gettempdir()) / 'left-4-ted-hud'))
OUT.mkdir(parents=True, exist_ok=True)
SIZES = [(1366, 768), (844, 390), (390, 844)]

CLOCK = """() => {
  localStorage['left-4-ted.v1']=JSON.stringify({options:{music:0,effects:0,quality:'high'}});
  const original=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>{
    if(fn.name!=='loop')return original(fn);
    window.gameLoop=fn;
  };
  let time=0;
  window.advance=(count=1,reset=false)=>{
    if(!time||reset)time=performance.now();
    for(let i=0;i<count;i++){time+=68;gameLoop(time);}
  };
}"""

SCENE = """() => {
  const game=L4.game,display=L4.display;
  L4.display=options=>{
    window.settings=options;
    return window.view=display(options);
  };
  L4.game=options=>{
    window.g=game({...options,seed:418,humans:[0,1,2],carry:[{primary:'mini',hp:78,pills:true}]});
    window.s=g.state;
    window.p=s.heroes[0];
    Object.assign(p,{x:0,z:0,yaw:0,pitch:-.31});
    Object.assign(s.heroes[1],{x:3.5,z:1});
    Object.assign(s.heroes[2],{x:-3.5,z:1});
    Object.assign(s.heroes[3],{x:-1.6,z:-2.8,yaw:0});
    const e=s.enemies.find(e=>e.kind==='common');
    Object.assign(e,{kind:'springer',hp:148,x:.55,y:0,z:-6,yaw:Math.PI,variant:0});
    s.enemies=[e];
    s.items=[{id:5500,x:-.36,y:0,z:-1.98,yaw:0,kind:'molotov'}];
    return g;
  };
  document.getElementById('campaign').click();
  document.getElementById('start').click();
  advance(3);
  return {speaker:s.events.find(e=>e.kind==='say'),prompt:p.prompt,effects:settings.effects,music:settings.music};
}"""

LAYOUT = """() => {
  const boxes={},overlaps=[];
  const selectors='#objective,#callout,#notice,#use,#team,#ammo,#health,#slots,#touch button,#pad';
  for(const e of document.querySelectorAll(selectors)){
    const {left:x,top:y,width:w,height:h}=e.getBoundingClientRect();
    if(!w||!h)continue;
    const name=e.id||(e.dataset.key==='use'?'action':e.dataset.key);
    boxes[name]={x,y,w,h};
  }
  boxes.center={x:innerWidth/2-25,y:innerHeight/2-25,w:50,h:50};
  for(const [a,r] of Object.entries(boxes)){
    if(r.x<-.5||r.y<-.5||r.x+r.w>innerWidth+.5||r.y+r.h>innerHeight+.5)overlaps.push([a,'screen']);
    for(const [b,q] of Object.entries(boxes)){
      if(a>=b)continue;
      if(Math.min(q.x+q.w,r.x+r.w)-Math.max(q.x,r.x)>.5&&
        Math.min(q.y+q.h,r.y+r.h)-Math.max(q.y,r.y)>.5)overlaps.push([a,b]);
    }
  }
  return {boxes,overlaps,subtitle:document.getElementById('notice').innerText,
    action:document.getElementById('use').innerText,callout:document.getElementById('callout').innerText};
}"""


def start(browser, width, height):
    mobile = width != 1366
    page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=mobile,
                            is_mobile=mobile, device_scale_factor=1)
    page.set_default_timeout(12000)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text[:500]) if msg.type == 'error' else None)
    page.add_init_script('(' + CLOCK + ')()')
    page.goto(URL)
    scene = page.evaluate(SCENE)
    scene['inputDevice'] = page.evaluate("""()=>({
      coarse:matchMedia('(pointer:coarse)').matches,fine:matchMedia('(pointer:fine)').matches,
      maxTouchPoints:navigator.maxTouchPoints,touch:hud.classList.contains('touch')
    })""")
    assert scene['inputDevice']['touch']==mobile, scene['inputDevice']
    assert scene and scene.get('speaker'), (errors, scene)
    assert scene['speaker']['reason'] == 'warning' and scene['speaker']['enemy'] == 'springer', scene
    assert scene['speaker']['speaker'] == 3 and 'Molotow' in scene['prompt'], scene
    assert scene['effects'] == scene['music'] == 0
    page.evaluate('document.fonts.ready')
    return page, scene


def advance(page, frames=1, reset=False):
    page.evaluate("a=>advance(...a)", [frames, reset])


def record(page, name, proof, image=True):
    result = page.evaluate(LAYOUT)
    assert not result['overlaps'], (name, result)
    width, height = page.viewport_size['width'], page.viewport_size['height']
    if image:
        page.screenshot(path=OUT / f'{name}-{width}x{height}.png')
    proof[name] = result
    return result


def point(page, selector):
    box = page.locator(selector).bounding_box()
    assert box, selector
    return [round(box['x']+box['width']/2), round(box['y']+box['height']/2)]


def check_scene(page, proof, mobile, fingers):
    warning = record(page, 'springer', proof)
    assert page.locator('#notice').text_content() == 'Ted: Springer!'
    assert 'use' not in warning['boxes'] and ('action' in warning['boxes']) == mobile
    assert page.locator('#use').is_hidden() and page.locator('#notice.urgent').is_visible()
    page.evaluate("""()=>{
      g.setHumans([0,1,2,3]);
      p.pinned=s.enemies[0].id;
      Object.assign(s.enemies[0],{x:.12,z:-1.1,victim:0});
      advance();
    }""")
    grabbed = record(page, 'griff', proof)
    assert 'fest' in grabbed['callout'].lower() and 'use' not in grabbed['boxes']
    assert not page.locator('#touch button:not([data-key=pause]):visible').count()
    page.evaluate("""()=>{
      s.enemies=[];p.pinned=null;p.hit=0;
      Object.assign(s.heroes[1],{x:.7,z:-1.35,hp:0,bleed:112,down:true});
      advance();
    }""")
    if mobile:
        fingers('touchStart', [point(page,'[data-key=use]')])
    else:
        page.keyboard.down('e')
    advance(page, 5)
    record(page, 'aufhelfen', proof)
    assert page.evaluate("""()=>p.progress>0 && p.useKind==='revive' &&
      document.querySelector('#use progress').ariaLabel==='Diana aufhelfen' &&
      Math.abs(document.querySelector('#use progress').value-p.progress)<.035""")
    if mobile:
        fingers('touchEnd', [])
    else:
        page.keyboard.up('e')
    advance(page)
    assert page.evaluate("p.progress===0") and page.locator('#use progress').is_hidden()
    page.evaluate("""()=>{
      Object.assign(s.heroes[1],{x:3.5,z:1,hp:90,bleed:0,down:false});
      advance();
    }""")


def exercise(page, proof, mobile, fingers):
    def command(name, key):
        if mobile:
            page.tap('[data-key='+name+']')
        else:
            page.keyboard.press(key)
        advance(page)

    def equip(n):
        if mobile:
            page.tap(f'[data-slot="{n}"]')
        else:
            page.keyboard.press(str(n))
        advance(page, 3)
        assert page.evaluate('p.slot') == n

    def resume():
        assert page.locator('#continue').is_visible()
        page.locator('#continue').click()
        advance(page, 2, True)
        assert page.evaluate("p.speed===0&&!document.querySelector('.held')&&document.body.dataset.screen==='play'")

    def positions():
        w, h = page.viewport_size['width'], page.viewport_size['height']
        return [point(page, '#pad'), [round(w*.59), round(h*.41)], point(page, '[data-key=fire]')]

    def strafe():
        a, b, fire = positions()
        fingers('touchStart', [a, b, fire])
        fingers('touchMove', [[a[0], a[1]-38], [b[0]+25, b[1]+3], fire])
        advance(page)

    equip(2)
    assert page.locator('[data-key=zoom]').is_hidden()
    assert page.locator('[data-key=reload]').is_hidden()
    if mobile:
        strafe()
    else:
        page.keyboard.down('w')
        page.keyboard.down('ArrowRight')
        page.mouse.down()
        advance(page)
    proof['simultan'] = page.evaluate('({speed:p.speed, yaw:p.yaw, shots:p.shots})')
    assert page.evaluate('p.speed>1 && p.yaw>.01 && p.shots===1'), proof['simultan']
    if mobile:
        fingers('touchEnd', [])
    else:
        page.keyboard.up('w')
        page.keyboard.up('ArrowRight')
        page.mouse.up()
    advance(page)
    assert page.evaluate("p.speed<.001 && !document.querySelector('.held')")
    if mobile:
        # Drei aktive Kontakte, dazu ein vierter Finger auf Pause.
        strafe()
        fingers('touchStart', [*positions(),point(page,'[data-key=pause]')])
        fingers('touchEnd', [])
    else:
        page.keyboard.down('w')
        page.keyboard.press('p')
        page.keyboard.up('w')
    paused = page.evaluate('s.time')
    advance(page, 2)
    assert page.evaluate('s.time') == paused
    resume()
    if mobile:
        command('shove',None)
    else:
        page.mouse.down(button='right')
        advance(page)
        page.mouse.up(button='right')
    assert page.evaluate("p.shove>0")
    advance(page, 5)
    command('reload','r')
    advance(page, 2)
    record(page, 'nachladen', proof)
    assert page.evaluate("""()=>p.reload>0 && document.querySelector('#use progress').ariaLabel==='Nachladen' &&
      document.querySelector('#use').textContent==='Nachladen' && p.prompt.includes('Molotow')""")
    equip(1)
    assert page.evaluate('!p.reload')
    command('zoom','z')
    assert page.evaluate('p.zoom') and page.locator('#scope').is_visible()
    equip(2)
    assert not page.evaluate('p.zoom') and page.locator('[data-key=zoom]').is_hidden()
    equip(1)
    if mobile:
        strafe()
        old = page.viewport_size
        page.set_viewport_size({'width':old['height'],'height':old['width']})
        page.wait_for_function('!document.querySelector("#touch .held")')
        advance(page, 2)
        before = page.evaluate('[p.shots,p.yaw,p.pitch]')
        assert page.evaluate("p.speed===0 && document.querySelector('#pad i').style.transform===''")
        fingers('touchCancel', [])
        page.set_viewport_size(old)
        advance(page, 2)
        assert page.evaluate('[p.shots,p.yaw,p.pitch]') == before
        # Ein abgebrochener Kontakt vor dem ersten Simulationsschritt darf
        # keinen gepufferten Schuss auslösen.
        fingers('touchStart', [point(page,'[data-key=fire]')])
        fingers('touchCancel', [])
        advance(page)
        assert not page.locator('.held').count() and page.evaluate('p.shots') == before[0]
        strafe()
    else:
        page.keyboard.down('ControlLeft')
        page.keyboard.down('c')
        page.keyboard.up('c')
        advance(page, 2)
        assert page.evaluate('p.crouch')
        page.keyboard.down('w')
        advance(page)
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    if mobile:
        fingers('touchEnd', [])
    else:
        page.keyboard.up('w')
        page.keyboard.up('ControlLeft')
    before = page.evaluate('p.shots')
    resume()
    assert page.evaluate('!p.crouch && !p.speed') and page.evaluate('p.shots') == before
    command('zoom','z')
    assert page.evaluate('p.zoom')
    command('zoom','z')
    assert not page.evaluate('p.zoom')
    proof['eingabe'] = page.evaluate('({shots:p.shots, speed:p.speed, scope:p.zoom, held:document.querySelectorAll(".held").length})')


def contexts(page, proof, mobile):
    # Zusätzlich kombinierte Zustände aus Kopien für schwer gleichzeitig
    # erreichbare Anzeigen. Die echte Simulation bleibt davon unberührt.
    page.evaluate("""()=>{
      window.pose=(patch={},rescue=null,message='')=>{
        const q={...p,weapon:'mini',slot:1,mag:10,stock:91,reserve:91,prompt:'',useKind:'',...patch};
        const state={...s,heroes:[q,...s.heroes.slice(1)],rescue,objective:rescue?'Landezone umkämpft · 4 s':s.objective};
        L4.hud(state,0,message,0,message?{reason:'info',speaker:1}:null);
      };
    }""")
    scenarios = {
        'beute': {'useKind':'loot','prompt':'E · Molotowcocktail'},
        'schalter': {'useKind':'task','prompt':'E halten · Weiche freigeben','progress':.48},
        'behandlung': {'useKind':'heal','prompt':'Diana versorgen','progress':.42,'weapon':'kit','slot':4,'healTarget':1},
        'warten': {'useKind':'wait','prompt':'Auf das Team warten'},
        'mg': {'useKind':'use','prompt':'E · MG verlassen','mounted':42,'weapon':'turret','overheat':True},
        'kritisch': {'critical':True,'marked':3.1,'useKind':'loot','prompt':'E · Molotowcocktail'},
        'amBoden': {'down':True,'weapon':'pistol','slot':2,'bleed':98},
        'beobachten': {'dead':True}
    }
    for name, patch in scenarios.items():
        page.evaluate("patch=>pose(patch,null,'Haltet das Dach! Wir müssen die Landezone sichern.')", patch)
        entry = record(page, name, proof, False)
        if mobile:
            assert ('zoom' in entry['boxes']) == (name in ['beute','schalter','warten','kritisch'])
            assert page.locator('[data-key=use]').is_visible() == (name in ['beute','schalter','mg','kritisch'])
        if name in ['beute','kritisch']:
            assert 'Molotow' in page.locator('#use').text_content()
        if name == 'beobachten':
            assert not page.locator('#slots button:enabled').count()
        if name in ['schalter','behandlung']:
            assert page.locator('#use progress').is_visible() and page.locator('#use progress').get_attribute('aria-label') in patch['prompt']
    page.evaluate("""()=>pose({useKind:'zone',prompt:'Im Landekreis bleiben',reload:.29},
      {kind:'heli',phase:'action',progress:.56,contested:true},'Landezone sichern!')""")
    record(page,'landeplatz',proof,False)
    assert page.evaluate("""()=>document.querySelector('#objective progress').value===.56 &&
      document.querySelector('#use progress').value===.29 && document.querySelector('#use progress').ariaLabel==='Nachladen'""")
    assert page.locator('[data-key=use]').is_hidden()


def run(browser, width, height):
    page, scene = start(browser, width, height)
    proof = {'scene':scene}
    cdp = page.context.new_cdp_session(page)

    def fingers(kind, coords):
        points = [dict(x=x, y=y, id=i+1) for i, (x,y) in enumerate(coords)]
        cdp.send('Input.dispatchTouchEvent', {'type':kind,'touchPoints':points})

    mobile = width != 1366
    check_scene(page, proof, mobile, fingers)
    exercise(page, proof, mobile, fingers)
    contexts(page, proof, mobile)
    if width == 844:
        # Auch mit voller Ausrüstung, langer Durchsage und kritischem
        # Zustand dürfen die kleinen Anzeigen und die Tasten nicht kollidieren.
        proof['weitereFormate'] = {}
        for w,h in [(1024,768),(768,1024),(640,360),(360,640),(568,320),(320,568)]:
            page.set_viewport_size({'width':w, 'height':h})
            extra = {}
            contexts(page, extra, mobile)
            proof['weitereFormate'][f'{w}x{h}'] = list(extra)
    assert page.evaluate("view.renderer.getContext().getError()") == 0
    page.close()
    print(f'{width}×{height} · Ted, Molotow, Griff, Hilfe, Eingabe und Kontext bestanden', flush=True)
    return proof


errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
    results = {'chrome':browser.version}
    for width, height in SIZES:
        results[f'{width}x{height}'] = run(browser, width, height)
    browser.close()
    assert not errors, errors
    (OUT / 'hud.json').write_text(json.dumps(results,ensure_ascii=False,indent=2), encoding='utf-8')
