"""Real WebGL, pointer/keyboard and touch checks for the isolated shooting range.
Set REX_FFMPEG to also encode rendered WebGL and HUD frames under REX_OUT.
"""
import os
import subprocess
from pathlib import Path

from playwright.sync_api import sync_playwright
from rex_browser import REPORTS, game_url, launch, monitor


errors = []
engine = os.getenv('REX_BROWSER', 'firefox')
out = Path(os.getenv('REX_OUT', REPORTS))
out.mkdir(exist_ok=True, parents=True)
seed = """
const previous=JSON.stringify({mute:true,touchOpt:TOUCH,reduce:false,
    record:21,best:7000,found:[18,22],runs:[{round:7,kills:65,earned:7000,date:10000,hero:1}]});
localStorage.setItem('rex-1957.v1',previous);
window.unchanged=()=>localStorage.getItem('rex-1957.v1')===previous;
HTMLCanvasElement.prototype.requestPointerLock=undefined;
"""
clock = """
const native=requestAnimationFrame.bind(window);
window.requestAnimationFrame=f=>f.name==='frame'?(window.rexFrame=f,1):native(f);
let time=1000;window.advance=(n=1,ms=50)=>{while(n-->0)rexFrame(time+=ms)};
"""
hit_test = """(selectors)=>selectors.every(q=>{
  const b=document.querySelector(q),r=b.getBoundingClientRect();
  if(!r.width||!r.height||r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight)return false;
  return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
})"""


def verify(browser, url, touch):
    page = browser.new_page(viewport={'width': 960, 'height': 540}, has_touch=touch)
    monitor(page, errors)
    page.add_init_script(seed.replace('TOUCH', str(touch).lower()) + clock)
    page.goto(url + ('?waffentest' if touch else ''))
    ev, press = page.evaluate, page.tap if touch else page.click
    assert ev('unchanged()')
    if touch:
        for width, height in [(568, 320), (800, 360), (844, 390), (390, 844), (360, 800), (768, 1024)]:
            page.set_viewport_size({'width': width, 'height': height})
            assert ev(hit_test, ['#start', '#rangeStart', '#records', '[data-panel="archive"]']), (width, height)
    page.screenshot(path=out / ('teststand-menu-touch.png' if touch else 'teststand-menu.png'))
    press('#start' if touch else '#rangeStart')
    ev("""()=>{
      window.m=rexGame.match;window.w=rexGame.world;
      m.random=()=>0;advance(6);
      if(!(m instanceof Rex.RangeMatch)||w.renderer.getContext().isContextLost()||!w.renderer.info.render.calls)
        throw Error('Live WebGL rehearsal not running');
    }""")
    if touch:
        for width, height in [(390, 844), (844, 390), (568, 320), (800, 360), (360, 800)]:
            page.set_viewport_size({'width': width, 'height': height})
            page.wait_for_function('weather.width===innerWidth')
            ev("advance()")
            assert ev(hit_test, ['#mapButton', '#aim', '#fire', '#loadButton', '#action', '#change', '#pauseButton'])
        press('#aim')
        ev('advance(10)')
        assert ev('m.aim>.9')
        press('#fire')
    else:
        page.mouse.move(440, 266)
        page.mouse.down()
        ev('advance(6)')
        page.mouse.up()
    ev('advance(3)')
    assert ev('m.shots>0&&m.measurement.shots===m.shots&&m.measurement.hits>0&&m.measurement.points.length>0')
    if touch:
        press('#loadButton')
        ev('advance()')
        assert ev('m.reload&&!m.reloadEmpty')
        press('#change')
        ev('advance(6)')
        assert ev('!m.reload&&m.item.id===23')
        press('#action')
        ev('advance(2)')
        assert ev('m.item.level===1')
        press('#mapButton')
    else:
        page.keyboard.press('m')
    assert ev("rexGame.state==='paused'&&!document.getElementById('booth').hidden")
    assert page.locator('#rangeGun option').count() == 48 and page.locator('#rangeTier option').count() == 4
    if touch:
        page.select_option('#rangeGun', '33')
    press('#rangePin')
    assert ev("m.reference?.id===33&&m.reference.hits>0&&m.reference.peak>0&&m.reference.trace.length>0")
    page.select_option('#rangeGun', '18')
    page.select_option('#rangeTier', '3')
    page.select_option('#rangeDistance', '5')
    for selector in ['#rangeMove', '#rangeSlow', '#rangeInfo']:
        press(selector)
    assert ev("m.item.id===18&&m.item.level===3&&m.enemies.length===1&&m.instruments&&m.moving&&m.slowMotion")
    page.screenshot(path=out / ('teststand-mobil.png' if touch else 'teststand-vergleich.png'))
    press('#rangeResume')
    elapsed = ev("()=>{const t=m.time;advance(10,100);return m.time-t}")
    assert .21 < elapsed <= .251 and ev("m.enemies[0].x>0&&!document.getElementById('rangeOverlay').hidden")
    ev('advance(6,100)')
    assert ev("m.reference.id===33&&m.measurement.shots===0&&unchanged()")
    if touch:
        press('#fire')
    else:
        page.keyboard.press('Space')
    ev("advance(4,100)")
    assert ev('m.measurement.shots===1&&m.reference.shots>0')
    page.screenshot(path=out / ('teststand-hoch.png' if touch else 'teststand-spiel.png'))
    if not touch:
        page.keyboard.press('3')
        ev('advance(18,100)')
        assert ev('m.slot===2')
        page.keyboard.press('4')
        assert ev('m.slot===3')
        page.keyboard.press('n')
        assert ev('m.group===2&&m.slot===0')
    ev("dispatchEvent(new Event('blur'))")
    assert ev("rexGame.state==='paused'")
    press('#rangePause')
    press('#rangeClear')
    press('#rangeGroup')
    assert ev('m.measurement.shots===0&&m.reference.id===33')
    press('#rangeHome')
    ev('advance(3)')
    assert ev("m.player.z===7.1&&m.player.yaw===0&&rexGame.state==='play'&&unchanged()")
    press('#mapButton')
    press('#rangeExit')
    assert ev("unchanged()&&rexGame.state==='menu'")
    press('#rangeStart' if touch else '#start')
    ev('advance(3)')
    assert ev("""!(rexGame.match instanceof Rex.RangeMatch)&&rexGame.match.slots.length===2&&
        rexGame.match.item.id===18&&rexGame.match.round===0&&unchanged()&&
        !document.body.classList.contains('testing')""")
    assert not errors, errors
    page.close()


def record(browser, url, encoder):
    # Native Firefox video capture on Windows can miss composited WebGL tiles.
    # Submit *each* game frame and read back the whole page, including the HUD.
    page = browser.new_page(viewport={'width': 960, 'height': 540})
    monitor(page, errors)
    page.add_init_script(seed.replace('TOUCH', 'false') + clock)
    page.goto(url)
    fps = 20
    video = subprocess.Popen([encoder, '-hide_banner', '-loglevel', 'error', '-y',
        '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', str(fps), '-i', 'pipe:0',
        '-an', '-c:v', 'libvpx', '-b:v', '2600k', '-deadline', 'realtime',
        '-cpu-used', '5', str(out / 'schiessstand.webm')], stdin=subprocess.PIPE)

    def frames(n, still=False):
        for i in range(1 if still else n):
            page.evaluate('advance()')
            image = page.screenshot(type='jpeg', quality=94)
            video.stdin.write(image * (n if still else 1))
            assert not errors, errors

    try:
        frames(12, still=True)
        page.click('#rangeStart')
        page.evaluate("rexGame.match.random=()=>.247")
        frames(11)
        for key in ('1', '3'):
            page.keyboard.press(key)
            page.mouse.move(480, 270)
            frames(9)
            page.mouse.down()
            frames(17)
            page.mouse.up()
            frames(9)
            page.keyboard.press('m')
            assert page.is_visible('#booth'), (key, errors)
            if key == '1':
                page.click('#rangePin')
                page.check('#rangeInfo')
            else:
                page.check('#rangeMove')
                page.check('#rangeSlow')
                page.screenshot(path=out / 'schiessstand-vergleich.jpg', quality=94)
            frames(35, still=True)
            page.click('#rangeResume')
        page.keyboard.down('c')
        frames(20)
        page.mouse.move(480, 270)
        page.mouse.down()
        frames(33)
        page.mouse.up()
        page.keyboard.up('c')
        frames(9)
        assert page.evaluate("rexGame.match.shots>5&&rexGame.match.reference.shots>0&&unchanged()")
    finally:
        video.stdin.close()
        assert video.wait() == 0
        page.close()
    assert not errors, errors


with game_url() as url, sync_playwright() as pw:
    browser = launch(pw, engine)
    for touch in (False, True):
        verify(browser, url, touch)
        print(engine, browser.version, 'touch' if touch else 'mouse + keyboard', 'passed', flush=True)
    if os.getenv('REX_FFMPEG'):
        record(browser, url, os.environ['REX_FFMPEG'])
        print('Recorded', out / 'schiessstand.webm')
    browser.close()
