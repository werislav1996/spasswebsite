"""Unreal Tedament · Bot-Stufen, Spielstand und deaktiviertes LAN im Browser."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

game_dir = Path(__file__).resolve().parents[1] / 'miaulennium'
shots = os.getenv('MIA_SHOTS')


def check(browser, entry):
    page = browser.new_page(viewport={'width': 1366, 'height': 768})
    page.context.set_offline(True)
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda req: errors.append(req.url[:150])
            if req.url.endswith(('/network.js', '/api')) else None)
    page.goto((game_dir / entry).as_uri())

    def click(key):
        page.locator(f'[data-page="{key}"]').first.click()

    def skill(field='skill'):
        return page.locator(f'[data-field="{field}"]:visible')

    def snap(label):
        if shots:
            page.screenshot(path=Path(shots) / f'{label}-{entry}.jpg', quality=91)

    assert page.locator('[data-page=lan],#lobby').count() == 0
    assert page.evaluate('!MIA.network')
    assert skill().input_value() == '1'
    assert skill().locator('option').all_text_contents() == [
        'Neuling', 'Rekrut', 'Veteran', 'Profi', 'Meister', 'Titan']
    page.evaluate('document.fonts.ready')
    assert page.evaluate("""async () => {
        const source = getComputedStyle(document.querySelector('#shell')).getPropertyValue('--stage').trim();
        const image = new Image();
        image.src = source.slice(4,-1).replaceAll('"','').replaceAll("'",'');
        await image.decode();
        return image.naturalWidth === 1600 && image.naturalHeight === 900;
    }""")
    page.keyboard.press('ArrowDown')
    assert page.evaluate("document.activeElement.dataset.page==='quick'")
    page.keyboard.press('ArrowDown')
    assert page.evaluate("document.activeElement.dataset.page==='tournament'")
    page.locator('[data-skill-step="1"]').click()
    assert skill().input_value()=='2'
    page.locator('[data-skill-step="-1"]').click()
    assert skill().input_value()=='1'
    for w,h in [(1366,768),(844,390),(390,844),(320,568),(768,1024),(1024,600)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate("""() => [...document.querySelectorAll('.home button, #profile, #footer button, #footer a, #skillHome')].every(el => {
          const r=el.getBoundingClientRect();
          return r.left>=0 && r.top>=0 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1
            && el.scrollWidth<=el.clientWidth+1 && el.scrollHeight<=el.clientHeight+1
            && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        })"""), (entry,w,h)
        assert page.evaluate("""() => {
          const logo=document.querySelector('.crest').getBoundingClientRect();
          const first=document.querySelector('nav .btn').getBoundingClientRect();
          return first.top>logo.bottom;
        }"""), (entry,w,h,'Schriftzug')
        snap('Start-'+str(w))
    page.set_viewport_size({'width':1366,'height':768})
    skill().select_option('0')
    page.reload()
    assert skill().input_value()=='0'
    click('dominion')
    assert page.evaluate('MIA.session().game.skill===0')
    page.keyboard.press('Escape')
    page.wait_for_selector('.dialog')
    skill().select_option('2')
    assert page.evaluate('MIA.session().game.skill===2 && MIA.session().paused')
    click('resume')
    page.wait_for_function('MIA.session().game.time>0.08')
    page.keyboard.press('Escape')
    click('retry')
    assert page.evaluate('MIA.session().game.skill===2')
    page.keyboard.press('Escape')
    click('exit')
    click('quick')
    assert skill().input_value()=='2'
    skill().select_option('1')
    click('begin')
    assert page.evaluate('MIA.session().game.skill===1')
    page.keyboard.press('Escape')
    click('exit')
    # Vorhandenen Turnierstand und freigeschaltete letzte Liga nachstellen.
    page.evaluate("""() => {
      const key='nassfutter.miaulennium.v1',data=JSON.parse(localStorage.getItem(key));
      data.stats.stage=7;
      localStorage.setItem(key,JSON.stringify(data));
    }""")
    page.reload()
    click('tournament')
    assert page.locator('#stageSkill').inner_text().lower()=='titan'
    skill('cupLimit').select_option('0')
    assert page.locator('#stageSkill').inner_text().lower()=='neuling'
    snap('Liga')
    click('begin')
    assert page.evaluate('MIA.session().game.skill===0 && MIA.session().game.options.stage===7')
    page.keyboard.press('Escape')
    skill('cupLimit').select_option('1')
    assert page.evaluate('MIA.session().game.skill===1')
    snap('Pause')
    click('exit')
    page.reload()
    click('tournament')
    assert skill('cupLimit').input_value()=='1'
    assert page.evaluate('MIA.session().stats.stage===7')
    page.locator('[data-pick="0"]').click()
    assert page.locator('#stageSkill').inner_text().lower()=='neuling'
    click('home')
    assert skill().input_value()=='1'
    assert not errors, errors
    print(entry, 'Bot-Stufen, Direktstart, Pause, Liga, Speicherung und sechs Layouts bestanden.', flush=True)
    page.context.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
    for entry in ['index.html','MIAULENNIUM.html']:
        if not os.getenv('MIA_DOCUMENT') or os.getenv('MIA_DOCUMENT')==entry:
            check(browser, entry)
    browser.close()
