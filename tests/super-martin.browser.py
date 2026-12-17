"""Lokaler Abnahmelauf mit Python, Playwright und installiertem Chrome.
Kein Zugriff auf bestehende Profile oder gespeicherte Spielstände.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
inputs = json.loads((root / 'tests/super-martin-inputs.json').read_text(encoding='utf-8'))


class LocalFiles(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith('/studio/'):
            self.path = self.path[7:]
            return super().do_GET()
        if self.path == '/favicon.ico':
            self.send_response(204)
            self.end_headers()
            return
        self.send_error(404)

    def log_message(self, *_):
        pass


def main():
    errors = []
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(LocalFiles, directory=root))
    Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/studio/'
    with sync_playwright() as api:
        browser = api.chromium.launch(channel='chrome', headless=True)
        print('Chrome', browser.version)

        def new_page(**kwargs):
            p = browser.new_page(**kwargs)
            p.set_default_timeout(12000)
            p.on('pageerror', lambda err: errors.append(str(err)))
            p.on('response', lambda r: errors.append(str(r.status) + urlsplit(r.url).path)
                 if r.status >= 400 and 'super-martin' in r.url else None)
            return p

        def ready(page):
            page.wait_for_function('window.superMartin && !document.querySelector("#start-button").disabled')
            assert not errors, errors

        p = new_page(viewport={'width': 1366, 'height': 768})
        p.goto(base+'index.html', wait_until='domcontentloaded')
        href = p.locator('li[data-game="super-martin"] a.project').get_attribute('href')
        assert href == 'super-martin.html'
        p.goto(base+href)
        ready(p)
        p.keyboard.press('ArrowDown')
        assert p.evaluate("document.activeElement.id==='map-open'")
        p.keyboard.press('ArrowUp')
        assert p.evaluate("document.activeElement.id==='start-button'")
        p.click('#options')
        assert p.evaluate("superMartin.audio.score==='title'")
        p.click('#help-open')
        p.keyboard.press('Escape')
        p.click('#options')
        p.click('#extra-body button:first-child')
        p.click('#extra-close')
        p.click('#sound-button')
        p.reload()
        ready(p)
        assert p.evaluate('superMartin.audio.mute && !superMartin.audio.musicOn')
        p.click('#sound-button')
        p.click('#options')
        p.click('#extra-body button:first-child')
        p.click('#extra-close')
        p.click('#map-open')
        p.click('#arcade')
        p.click('#extra-body button:first-child')
        # Das Deck wie ein Spieler aufdecken und bereits gesehene Paare merken.
        seen = {}
        for _ in range(18):
            cards = p.locator('.mini button')
            if not cards.count():
                break
            available = p.evaluate("""()=>Array.from(document.querySelectorAll('.mini button'))
                .flatMap((b,i)=>b.disabled?[]:[i])""")
            first = next((i for i in available if i not in seen), available[0])
            cards.nth(first).click()
            seen[first] = cards.nth(first).text_content()
            candidates = [i for i in available if i != first]
            second = next((i for i in candidates if seen.get(i) == seen[first]),
                          next((i for i in candidates if i not in seen), candidates[0]))
            cards.nth(second).click()
            if cards.count():
                seen[second] = cards.nth(second).text_content()
                if seen[first] != seen[second]:
                    p.wait_for_function("""()=>Array.from(document.querySelectorAll('.mini button'))
                        .every(b=>b.disabled||b.textContent==='?')""")
        assert 'Alle gefunden' in p.locator('#extra-body p').inner_text()
        p.click('#extra-body > button:last-child')
        p.click('#extra-body button:nth-child(2)')
        p.locator('.mini button', has_text='Burger').first.click()
        p.wait_for_function(
            """()=>document.querySelector('#extra-body p').textContent.includes('1 erwischt')""")
        p.wait_for_function("""()=>document.querySelector('#extra-body p').textContent.includes('Zeit vorbei')""",
                            timeout=20000)
        assert '100 P.' in p.locator('#extra-body p').inner_text()
        p.click('#extra-close')
        for i in range(1, 10):
            p.click(f'#map-tabs button:nth-child({i})')
            p.wait_for_function("n=>superMartin.audio.score==='map'+n",arg=i)
            if i > 1:
                assert p.locator('#map-launch').is_disabled()
        p.click('#map-tabs button:first-child')
        p.locator('#atlas-art').focus()
        p.keyboard.press('ArrowRight')
        assert p.locator('#map-launch').is_disabled()
        p.keyboard.press('ArrowLeft')
        p.keyboard.press('Enter')
        p.wait_for_function('superMartin.game.state.time>.01')
        p.keyboard.down('ArrowRight')
        p.wait_for_function('superMartin.game.state.player.x>136')
        p.keyboard.down('Space')
        p.wait_for_function('superMartin.game.state.player.vy<0')
        p.evaluate("window.dispatchEvent(new Event('blur'))")
        p.keyboard.up('Space')
        p.keyboard.up('ArrowRight')
        assert p.evaluate("superMartin.game.state.mode==='paused' && !superMartin.input.held('right')")
        p.click('#pause-options')
        p.keyboard.press('Escape')
        assert p.evaluate("superMartin.game.state.mode==='paused'")
        p.click('#resume-button')
        assert p.locator('#lives, .topbar, .bottom-bar, .route-progress').count() == 0
        p.evaluate('''()=>{const g=superMartin.game;g.givePower("burger");g.givePower("ice");
                     g.state.player.invulnerable=0;g.hurt(400)}''')
        p.wait_for_function("superMartin.game.state.player.power===0 && document.querySelector('#reserve').dataset.item==='burger'")
        p.keyboard.press('r')
        p.wait_for_function("superMartin.game.state.player.form==='burger'")
        p.evaluate('''()=>{const g=superMartin.game;g.state.player.invulnerable=0;g.hurt(400);
                     g.state.player.invulnerable=0;g.hurt(400)}''')
        p.wait_for_selector('#dead-screen')
        assert 'Leben' not in p.locator('#dead-screen').inner_text()
        p.click('#retry-button')
        p.click('#pause-button')
        p.click('#pause-restart')
        p.wait_for_function('superMartin.game.state.time>.01')
        p.evaluate("""() => {
          const {game:g}=superMartin;g.reset('1-1');g.start();
          for(let i=0;i<610;i++)g.update(1/60,SM.replayInput('1-1',i,g.state.player));
        }""")
        p.wait_for_function("localStorage.getItem('super-martin:campaign:v3.flag')")
        p.reload()
        ready(p)
        assert 'Checkpoint' in p.locator('#start-label').text_content()
        p.click('#start-button')
        assert p.evaluate('superMartin.game.state.checkpointX===3034')
        p.click('#pause-button')
        p.click('#pause-menu')
        p.click('#map-close')
        # Eine vollständige Eingabefolge pro Platz. Der reguläre Frame schreibt den Sieg.
        for slot in range(1, 4):
            p.click('#slots')
            p.click(f'#extra-body button:nth-child({slot})')
            p.click('#map-open')
            p.click('#map-launch')
            p.evaluate("""seq => {
              const g=superMartin.game;
              for(const [code,n] of seq)for(let i=0;i<n;i++)g.update(1/60,{
                left:code.includes('<'),right:code.includes('>'),action:!code.includes('w'),
                jump:/[jh]/.test(code),jumpPressed:!i&&code.includes('j'),
                actionPressed:!i&&code.includes('x'),down:code.includes('d'),downPressed:!i&&code.includes('d'),
                reservePressed:!i&&code.includes('r'),dismountPressed:!i&&code.includes('c')
              });
            }""", inputs['1-1'])
            p.wait_for_selector('#win-screen')
            p.click('#win-menu')
            assert '1-2' in p.locator('#map-name').inner_text()
            p.click('#map-close')
            p.reload()
            ready(p)
            assert str(slot) in p.locator('#slot-note').inner_text()
            assert '1–2' in p.locator('#mission').inner_text()
        p.click('#map-open')
        p.click('#album')
        assert '3 / 165' in p.locator('#extra-body p').first.inner_text()
        p.click('#extra-close')
        # Alter v3-Stand mit neun Einträgen. Bestehende Rekorde dürfen nicht
        # an der ersten neuen ID abgeschnitten werden.
        p.evaluate("""() => {
          const save=Object.fromEntries(SM.courses.filter(a=>a.legacy).map((a,i)=>[a.id,{score:1000+i,time:40+i,tin:i>0}]));
          localStorage.setItem('super-martin:slot','1');
          localStorage.setItem('super-martin:campaign:v3',JSON.stringify(save));
        }""")
        p.reload()
        ready(p)
        p.click('#map-open')
        p.click('#album')
        assert '8 / 165' in p.locator('#extra-body p').first.inner_text()
        assert '1008 P.' in p.locator('[data-level="3-3"]').text_content()
        p.click('#extra-close')
        assert '1–4' in p.locator('#mission').inner_text()
        # Canvas-Durchgang mit den vollständigen Eingaben. Pausen und Checkpoints
        # werden getrennt getestet. Die Simulation bleibt vom App-Spielstand getrennt.
        campaign = """paths => {
          const r=superMartin.renderer;
          let frames=0;
          for(const a of SM.courses){
            const g=new SM.Game(),s=g.reset(a.id);g.start();
            for(const [code,n] of paths[a.id])for(let i=0;i<n;i++){
              g.update(1/60,{left:code.includes('<'),right:code.includes('>'),action:!code.includes('w'),
                jump:/[jh]/.test(code),jumpPressed:!i&&code.includes('j'),actionPressed:!i&&code.includes('x'),
                down:code.includes('d'),downPressed:!i&&code.includes('d'),reservePressed:!i&&code.includes('r'),
                dismountPressed:!i&&code.includes('c')});
              if(g.frame%49===0){r.draw(s);frames++;}
            }
            r.draw(s);
            if(s.mode!=='won'||!s.medals.every(m=>m.collected))throw Error(a.id+' '+s.mode);
          }
          return frames;
        }"""
        print('Desktop · 55 Eingabeläufe, gerenderte Stichproben', p.evaluate(campaign, inputs))
        # Auch die kurzen Keller und der animierte Weltabschluss haben einen eigenen Bildaufbau.
        p.click('#map-close')
        p.evaluate('''() => {
          const {renderer:r}=superMartin;
          for(const id of ['1-4','3-5','5-1']){
            const g=new SM.Game(),s=g.reset(id);g.start();s.player.x=s.cellar-19;
            g.update(1/60,{down:true,downPressed:true});
            if(g.state.room!=='cellar')throw Error('Rohr '+id);
            r.draw(g.state);
            g.update(1/60,{});
            g.update(1/60,{down:true,downPressed:true});
            if(g.state!==s||!s.cellarUsed)throw Error('Rückweg '+id);
          }
        }''')
        p.evaluate('''seq=>{
          const g=superMartin.game;g.reset('1-6');g.start();
          for(const [code,n] of seq)for(let i=0;i<n;i++)g.update(1/60,{
            left:code.includes('<'),right:code.includes('>'),action:!code.includes('w'),
            jump:/[jh]/.test(code),jumpPressed:!i&&code.includes('j'),actionPressed:!i&&code.includes('x'),
            down:code.includes('d'),downPressed:!i&&code.includes('d'),reservePressed:!i&&code.includes('r'),
            dismountPressed:!i&&code.includes('c')
          });
        }''',inputs['1-6'])
        p.wait_for_selector('#castle-end')
        p.wait_for_function('''() => document.querySelector('#castle-end').getContext('2d')
          .getImageData(25,103,1,1).data[3]>0''')
        p.click('#win-menu')
        assert '2-1' in p.locator('#map-name').inner_text()
        p.close()
        for w, h in [(390, 844), (844, 390)]:
            p = new_page(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True)
            p.goto((root / 'super-martin.html').as_uri())
            ready(p)
            assert p.evaluate("""() => [...document.querySelectorAll('#title-list button')].every(b=>{
                const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;
            })""")
            p.tap('#map-open')
            assert p.evaluate('''()=>{const r=document.querySelector('#atlas-art').getBoundingClientRect();
              return r.top>=0 && r.bottom<=innerHeight && (innerWidth>=innerHeight||r.height>=300)}''')
            p.tap('#overview')
            p.tap('[data-level="1-1"]')
            p.wait_for_function('superMartin.game.state.time>.01')
            cdp = p.context.new_cdp_session(p)
            points = []
            for i, button in enumerate(['right', 'jump', 'action']):
                r = p.locator(f'[data-control="{button}"]').bounding_box()
                points.append(dict(x=r['x']+r['width']/2, y=r['y']+r['height']/2, id=i+1))
            cdp.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=points))
            p.wait_for_function('superMartin.game.state.player.vy<0&&superMartin.game.state.player.x>122')
            cdp.send('Input.dispatchTouchEvent', dict(type='touchCancel', touchPoints=[]))
            p.wait_for_function('!superMartin.input.pointers.size')
            p.tap('#pause-button')
            print(f'{w} × {h} · 55 Eingabeläufe, gerenderte Stichproben', p.evaluate(campaign, inputs))
            p.tap('#pause-menu')
            p.tap('#map-close')
            p.close()
        p = new_page()
        p.add_init_script("""Storage.prototype.setItem=function(){throw new Error('quota')};
          Storage.prototype.getItem=function(){throw new Error('blocked')}""")
        p.goto(base+href)
        ready(p)
        p.click('#slots')
        p.click('#extra-body button:nth-child(2)')
        assert 'blockiert' in p.locator('#toast').inner_text()
        p.close()
        browser.close()
    server.shutdown()
    server.server_close()
    assert not errors, errors
    print('Browserprüfungen bestanden')


if __name__ == '__main__':
    main()
