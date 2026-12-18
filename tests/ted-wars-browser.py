"""python tests/ted-wars-browser.py. Playwright and local Chrome, isolated storage."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        if not self.path.startswith('/studio/'):
            return self.send_error(404)
        self.path = self.path.removeprefix('/studio')
        super().do_GET()

    def log_message(self, *args):
        pass


def check(page, url, directory):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 and 'favicon' not in r.url else None)
    page.set_default_timeout(8000)
    page.goto(url)
    page.wait_for_selector('#startButton:enabled')
    # Instrument only the isolated browser. Use controls to start games and read the resulting model.
    def observe():
        page.evaluate("""() => {
          const old = WarGame.prototype.start;
          WarGame.prototype.start = function(opts) {
            const result=old.call(this,opts);
            if(opts?.mode)window.matchUnderTest=this;
            return result;
          };
        }""")

    def play():
        page.click('#startButton')
        page.wait_for_selector('#app[data-screen=playing]')

    def desk(name):
        page.click('#commandPost [data-page='+name+']')
        page.wait_for_selector('dialog[open]')

    def leave():
        page.keyboard.press('p')
        page.click('#pauseMenuButton')

    page.evaluate("""() => localStorage.setItem('ted-wars-settings-v1',JSON.stringify({
        sound:false,team:1,difficulty:'hard',trajectory:false,mode:'training',unrecognised:42
    }))""")
    page.evaluate("localStorage.setItem('ted-wars-island-v1',JSON.stringify({theme:'lake',seed:23,slot:-1}))")
    page.reload()
    page.wait_for_selector('#startButton:enabled')
    observe()
    assert page.locator('[data-mode=training]').get_attribute('aria-pressed') == 'true'
    assert page.locator('#soundButton').get_attribute('aria-pressed') == 'false'
    if url.startswith('file:'):
        page.click('#fullscreenButton')
        page.wait_for_function("document.fullscreenElement!==null")
        page.click('#fullscreenButton')
        page.wait_for_function("document.fullscreenElement===null")
        masks=page.evaluate("""() => {
          const r=new WarRenderer(document.createElement('canvas'));
          let passes=0;
          for(const {id} of WarWorld.themes){
            const t=new WarTerrain(237,id);
            for(let n=0;n<2;n++){
              if(n){t.explode(694,t.surfaceAt(694),74);t.paint(331,338,43,5);t.paint(331,338,21,0);}
              r._updateTerrain(t);
              const a=r.terrainLayer.getContext('2d').getImageData(0,0,1600,900).data;
              for(let i=0;i<t.data.length;i++)if(!!a[i*4+3]!==!!t.data[i])throw Error(id+' pixel '+i);
              passes++;
            }
          }
          return passes;
        }""")
        assert masks==32
    page.click('#menuHelp')
    assert not page.locator('#trajectorySetting').is_checked()
    page.check('#trajectorySetting')
    page.click('#helpDone')
    play()
    assert page.evaluate("matchUnderTest.mode==='training'")
    assert page.evaluate("matchUnderTest.terrain.generator===1 && matchUnderTest.seed===23")
    page.keyboard.down('d')
    page.wait_for_timeout(250)
    page.keyboard.up('d')
    page.keyboard.press('e')
    assert page.locator('#weaponGrid button').count() == 52
    page.click('#weaponGrid [data-weapon=artifact]')
    page.click('#equipButton')
    page.keyboard.press('Space')
    assert page.evaluate('matchUnderTest.gravity===.5')
    page.keyboard.down('Space')
    page.wait_for_timeout(460)
    page.keyboard.up('Space')
    assert page.evaluate("matchUnderTest.lastShot.power>.12")
    page.keyboard.press('p')
    before = page.evaluate('matchUnderTest.time')
    page.wait_for_timeout(160)
    assert before == page.evaluate('matchUnderTest.time')
    page.click('#resumeButton')
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    page.wait_for_selector('#pauseModal:visible')
    page.click('#restartButton')
    assert page.evaluate('matchUnderTest.gravity===1 && matchUnderTest.turnNumber===1')
    leave()
    desk('weapons')
    assert page.locator('#desk .weapon-tile').count() == 52
    assert page.evaluate("new Set([...document.querySelectorAll('#desk .weapon-tile img')].map(i=>i.src)).size") == 52
    page.keyboard.press('Escape')
    desk('teams')
    page.locator('#desk .teamCard').first.locator('input[type=text]').first.fill('Seepfoten')
    page.locator('#desk .member select').first.select_option('general')
    page.click('#desk .main-button')
    desk('rules')
    scene = page.locator('#desk select').first
    for theme in page.evaluate('WarWorld.themes.map(t=>t.id)'):
        scene.select_option(theme)
    terrain = page.locator('#desk select').nth(1)
    assert terrain.input_value() == '1'
    terrain.select_option('2')
    page.locator('#desk .settingsGrid select').nth(0).select_option('4')
    page.locator('#desk .settingsGrid select').nth(5).select_option('3')
    page.click('#desk .main-button')
    desk('editor')
    page.locator('#desk input[type=text]').first.fill('Testbrücke')
    canvas = page.locator('.editing')
    canvas.scroll_into_view_if_needed()
    box = canvas.bounding_box()
    x,y = box['x'] + box['width']*.31, box['y'] + box['height']*.32
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+85,y,steps=6)
    page.mouse.up()
    for tool,dx in [('0',55),('s0',6),('barrel',35)]:
        page.locator('#desk select').nth(1).select_option(tool)
        page.mouse.click(x+dx,y)
    with page.expect_download() as event:
        page.get_by_text('Export',exact=True).click()
    dest = Path(directory)/'test.json'
    event.value.save_as(dest)
    data = json.loads(dest.read_text(encoding='utf8'))
    assert data['generator'] == 2
    assert data['spawns'][0] and data['objects'][0]['kind']=='barrel'
    assert len(data['strokes'])>2 and data['strokes'][-1]['m']==0
    page.get_by_text('Neu',exact=True).click()
    page.locator('#desk input[type=file]').set_input_files(str(dest))
    page.get_by_text('Importiert.',exact=False).wait_for()
    page.click('#desk .main-button')
    page.reload()
    page.wait_for_selector('#startButton:enabled')
    observe()
    assert 'Testbrücke' in page.inner_text('#islandTitle')
    assert page.evaluate("JSON.parse(localStorage.getItem('ted-wars-settings-v1')).unrecognised===42")
    page.click('[data-mode=hotseat]')
    page.click('#startButton')
    page.wait_for_selector('#handoffModal:visible')
    assert page.evaluate("matchUnderTest.teams.length===4 && matchUnderTest.active.role==='general'")
    assert page.evaluate('matchUnderTest.terrain.generator===2')
    assert 'SEEPFOTEN' in page.inner_text('#handoffTitle').upper()
    for team in [0,1,2,3]:
        page.click('#handoffButton')
        assert page.evaluate('matchUnderTest.active.team')==team
        page.keyboard.press('q')
        page.wait_for_selector('#handoffModal:visible')
    page.click('#handoffButton')
    # Exercise series scoring and the result UI with controlled terminal positions.
    for i in [1,2]:
        page.evaluate("""() => {
          for (const u of matchUnderTest.units) if (u.team!==2) matchUnderTest._killUnit(u,'water');
        }""")
        page.wait_for_selector('#resultModal:visible')
        assert 'Dosenwache '+str(i) in page.inner_text('#resultCopy')
        if i==1:
            page.click('#againButton')
            page.click('#handoffButton')
    assert 'Serie gewonnen' in page.inner_text('#resultCopy')
    page.click('#resultMenuButton')
    desk('campaign')
    page.locator('.missionTabs button').nth(2).click()
    page.click('#desk .main-button')
    for i in range(2):
        page.wait_for_function("matchUnderTest.phase==='aim'")
        page.evaluate("""i => {
          const g=matchUnderTest,u=g.active,mark=g.objective.marks[i];
          g.setAim(Math.atan2(g._shoulder(u).y-mark.y,mark.x-u.x)*180/Math.PI);
        }""",i)
        page.keyboard.press('Space')
    page.wait_for_selector('#resultModal:visible')
    assert page.evaluate("matchUnderTest.winner===0")
    page.click('#againButton')
    assert page.evaluate("matchUnderTest.mission.id===4")
    # Controlled timeout, then go through the same retry path as a player.
    page.evaluate("matchUnderTest.time=matchUnderTest.limit")
    page.wait_for_selector('#resultModal:visible')
    assert page.evaluate("matchUnderTest.winner===1")
    page.click('#againButton')
    assert page.evaluate("matchUnderTest.mission.id===4 && matchUnderTest.time<2 && matchUnderTest.turnNumber===1")
    leave()
    page.reload()
    page.wait_for_selector('#startButton:enabled')
    observe()
    assert page.inner_text('#progressStamp').startswith('1 / 30')
    desk('stats')
    assert page.locator('.statStamp h3').first.inner_text()=='4'
    page.click('#deskClose')
    page.click('[data-mode=ai]')
    page.click('[data-team="0"]')
    page.click('[data-difficulty=easy]')
    play()
    page.wait_for_selector('#crewIntro',state='hidden')
    assert page.evaluate("matchUnderTest.mode==='ai' && matchUnderTest.difficulty==='easy'")
    page.keyboard.press('q')
    page.wait_for_function("matchUnderTest.stats.shots[1]>0")
    leave()
    for chapter in [3,5]:
        for edition in [1,2]:
            desk('campaign')
            page.locator('#desk select').first.select_option(str(chapter))
            page.locator('.missionTabs button').nth(1).click()
            page.locator('#desk select').nth(1).select_option(str(edition))
            page.click('#desk .main-button')
            assert page.evaluate('matchUnderTest.mission.id') == chapter*5+2
            assert page.evaluate('matchUnderTest.terrain.generator') == edition
            leave()
    for width,height in [(390,844),(844,390),(1366,768)]:
        page.set_viewport_size({'width':width,'height':height})
        page.wait_for_timeout(160)
        page.click('[data-mode=training]')
        play()
        page.click('#arsenalButton')
        page.click('#weaponGrid [data-weapon=board]')
        page.click('#equipButton')
        page.click('#fireButton')
        page.wait_for_selector('#replaySkip:visible')
        page.click('#replaySkip')
        leave()
    assert not errors,errors


def touch_and_storage(browser, base):
    page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    page.set_default_timeout(8000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(base + '#spiele')
    page.locator('.projects [data-game="ted-wars"] a').tap()
    page.wait_for_url('**/ted-wars.html')
    page.tap('[data-mode=training]')
    page.tap('#startButton')
    page.tap('#overviewButton')
    page.tap('#scene',position={'x':234,'y':192})
    page.tap('#arsenalButton')
    page.tap('#weaponGrid [data-weapon=grenade]')
    page.tap('#equipButton')
    page.tap('#fuseButton')
    assert '4 s' in page.inner_text('#fuseButton')
    page.tap('#fireButton')
    page.wait_for_function('document.querySelector("#fireButton").disabled')
    page.set_viewport_size({'width':844,'height':390})
    page.wait_for_selector('#pauseModal:visible')
    page.tap('#pauseMenuButton')
    page.tap('.menu-bottom a')
    page.wait_for_url('**/index.html')
    assert page.evaluate("JSON.parse(localStorage.getItem('nassfutter.recent')).includes('ted-wars')")
    page.evaluate("""() => {
      localStorage.setItem('ted-wars-maps-v1','[{"bad":true}]');
      localStorage.setItem('ted-wars-settings-v1','{');
    }""")
    page.goto(base+'ted-wars.html')
    page.wait_for_selector('#saveWarning:visible')
    page.tap('[data-mode=training]')
    page.tap('#startButton')
    page.wait_for_selector('#app[data-screen=playing]')
    page.add_init_script("Object.defineProperty(window, 'localStorage', {get(){throw Error('blocked')}})")
    page.reload()
    page.wait_for_selector('#saveWarning:visible')
    page.tap('[data-mode=hotseat]')
    page.tap('#startButton')
    page.tap('#handoffButton')
    page.wait_for_selector('#app[data-screen=playing]')
    assert not errors,errors
    page.close()
    print('OK Katalog, Touch, Drehung und Speicherfehler',flush=True)


if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),Site)
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p, TemporaryDirectory() as directory:
            browser=p.chromium.launch(channel='chrome')
            print('Chrome',browser.version,flush=True)
            for url in [(ROOT/'ted-wars.html').as_uri(),f'http://127.0.0.1:{server.server_port}/studio/ted-wars.html']:
                page=browser.new_page(viewport={'width':1366,'height':768})
                check(page,url,directory)
                page.close()
                print('OK',url,flush=True)
            touch_and_storage(browser,f'http://127.0.0.1:{server.server_port}/studio/')
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
