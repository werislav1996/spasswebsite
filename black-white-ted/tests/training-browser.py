"""Lokale Eingabeprüfung der Sandbox mit Chrome und emuliertem Gamepad."""
from pathlib import Path
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright

class Local(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

root = Path(__file__).resolve().parents[2]
ThreadingHTTPServer.request_queue_size = 128
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Local, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/black-white-ted/?qa'
errors = []

def test_devices(browser, mobile):
    viewport = {'width': 844, 'height': 390} if mobile else {'width': 1366, 'height': 768}
    page = browser.new_page(viewport=viewport, has_touch=mobile, is_mobile=mobile and browser.browser_type.name != "firefox")
    if mobile and browser.browser_type.name == 'firefox':
        # Firefox emuliert PointerEvents, meldet die Maus jedoch weiterhin als Primärgerät.
        page.add_init_script("""const media=window.matchMedia.bind(window);
          window.matchMedia=q=>q==='(pointer:coarse)'?{matches:true}:media(q);""")
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url)
    page.wait_for_function('!!window.qa')
    def button(selector):
        item = page.locator(selector).first
        if mobile:
            item.tap()
        else:
            item.click()
    for selector in ['[data-go=accept]', '[data-go=mode][data-i=sandbox]', '[data-go=map]']:
        button(selector)
    button('[data-go=level][data-i="4"]')
    assert page.locator('[data-opt=lesson] option').evaluate_all('rows=>rows.map(r=>Number(r.value))') == [0,1,6,7,2,3,4,5]
    for key, value in [('count','3'),('formation','1'),('foeMode','dummy'),('weapon','-1')]:
        page.locator('[data-opt='+key+']').select_option(value)
    button('[data-go=start]')
    button('[data-go=play]')
    page.wait_for_selector('[data-drill]')
    assert page.evaluate('qa.game.training.count===3 && qa.game.enemies.length===3 && qa.game.player.weapon===-1')
    def hit(name, key):
        if mobile:
            button('[data-key='+name+']')
        else:
            page.keyboard.press(key)
    hit('formation','t')
    page.wait_for_function('qa.game.training.form===2')
    hit('challenge1','1')
    page.wait_for_function('qa.game.training.lesson===5')
    hit('grab','e')
    page.wait_for_function('!!qa.game.held')
    hit('heavy','k')
    page.wait_for_function('qa.game.training.done')
    hit('boss','r')
    page.wait_for_function('!qa.game.training.done&&qa.game.score===0&&qa.game.stats.finishers===0')
    assert page.evaluate('qa.data.results.length===0 && qa.data.stats.runs===0')
    if mobile:
        assert page.locator('#controls').is_visible()
        for lesson in (5,0,1,6,7):
            if lesson!=5:
                hit('challenge2','2')
                page.wait_for_function('(value)=>qa.game.training.lesson===value',arg=lesson)
            for width,height in [(568,320),(667,375),(390,844),(844,390)]:
                page.set_viewport_size(dict(width=width,height=height))
                page.wait_for_timeout(140)
                overlaps = page.evaluate("""() => {
                  const all=[...document.querySelectorAll('#objective,#assignment,#context,#controls button,[data-drill],.health,.score')];
                  const name=o=>o.id||o.className||o.dataset.key;
                  const issues=[];
                  for(const a of all){
                    const r=a.getBoundingClientRect();
                    if(!r.width||!r.height||!a.textContent)continue;
                    if(a.matches('[data-drill]')&&(r.x<0||r.right>innerWidth||r.y<0||r.bottom>innerHeight||
                       document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)!==a))issues.push('blockiert '+name(a));
                    if(!a.matches('[data-drill],#context'))continue;
                    for(const b of all){
                      if(a===b||!b.textContent)continue;
                      const q=b.getBoundingClientRect();
                      if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>1&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1)
                        issues.push([name(a),name(b),...[r.x,r.y,r.right,r.bottom,q.x,q.y,q.right,q.bottom].map(Math.round)]);
                    }
                  }
                  return issues;
                }""")
                assert not overlaps, (lesson,width,height,overlaps)
    else:
        page.evaluate("""() => {
          window.pad={buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0,0,0]};
          Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]});
        }""")
        def pulse(i):
            page.evaluate('(i)=>{pad.buttons[i].pressed=true;qa.tick(.023);pad.buttons[i].pressed=false;qa.tick(.023)}',i)
        pulse(15)
        assert page.evaluate('qa.game.training.lesson===0')
        pulse(13)
        assert page.evaluate('qa.game.training.form===3')
        pulse(14)
        assert page.evaluate('qa.game.training.lesson===5')
        pulse(5)
        page.wait_for_function('!!qa.game.held')
        pulse(3)
        page.wait_for_function('qa.game.training.done')
        pulse(12)
        page.wait_for_function('qa.game.score===0&&qa.game.training.lesson===5&&!qa.game.training.done')
        for lesson in [0,1,6,7]:
            pulse(15)
            page.wait_for_function('n=>qa.game.training.lesson===n',arg=lesson)
    # Vom gewählten Lunapark aus in beide Originalbezirke und wieder zurück.
    # Im Geräteunterricht zählen die echten Kontakte der Wache.
    for lesson,level,contacts in [(6,0,[2,1]),(7,1,[1,2])]:
        hit('challenge1' if lesson==6 else 'challenge2','1' if lesson==6 else '2')
        page.wait_for_function('([n,l])=>qa.game.training.lesson===n&&qa.view.level===l&&qa.game.level===l',arg=[lesson,level])
        assert page.evaluate("qa.game.roomMounts.every(m=>!!qa.view.scene.getObjectByName('Raum · '+m.name))")
        page.evaluate('window.guard=qa.game.training.actor')
        for attempt in [0,1]:
            if attempt:
                hit('boss','r')
                page.wait_for_function('qa.game.training.round===1&&qa.game.training.actor===guard')
            hit('grab','e')
            page.wait_for_function('qa.game.held===guard&&qa.game.player.state==="carry"')
            hit('target','Tab')
            page.wait_for_function('qa.game.throwAim===qa.game.training.goal')
            hit('grab','e')
            page.wait_for_function('n=>qa.game.training.passed&&qa.game.stats.trapHits===n',arg=contacts[attempt])
            assert page.evaluate('qa.game.training.done') == bool(attempt)
            assert page.evaluate('qa.game.stats.trapHits') == contacts[attempt]
            page.wait_for_function('document.getElementById("mark").textContent.includes(qa.game.training.mark.text)')
            assert page.evaluate("""() => {
              const r=document.getElementById('mark').getBoundingClientRect();
              const b=document.getElementById('offers').getBoundingClientRect();
              return r.left>0 && r.right<innerWidth && r.top>b.bottom;
            }""")
            if os.environ.get('TRAINING_PICTURES'):
                out=Path(os.environ['TRAINING_PICTURES'])
                out.mkdir(parents=True,exist_ok=True)
                page.screenshot(path=out/f'wurf-{lesson}-{attempt}-{"touch" if mobile else "pc"}.png')
            assert page.evaluate('qa.data.results.length===0 && qa.data.stats.runs===0')
    hit('challenge2','2')
    page.wait_for_function('qa.game.training.lesson===2&&qa.game.level===4&&qa.view.level===4')
    print('Touch' if mobile else 'Tastatur und emuliertes Gamepad', 'bestanden', flush=True)
    page.close()

try:
    with sync_playwright() as pw:
        if os.environ.get('TRAINING_BROWSER') == 'firefox':
            browser = pw.firefox.launch(headless=True, firefox_user_prefs={'webgl.force-enabled':True})
        else:
            browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'], headless=True)
        for touch in [False, True]:
            test_devices(browser, touch)
        browser.close()
    assert not errors, errors
finally:
    server.shutdown()
    server.server_close()
