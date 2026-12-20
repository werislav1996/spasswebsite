"""Compare the real shot and render targets across profile changes on mouse and touch."""
from http.server import ThreadingHTTPServer
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
scenes = run_path(str(HERE / 'last-boarding-scenes.py'))
source = scenes['sources'](False)
key = '/last-boarding/mission.js'
game = source[key].decode().replace('\r\n', '\n').replace('requestAnimationFrame(draw);', '')
hook = (HERE / 'last-boarding-arsenal.js').read_text(encoding='utf8') + """
window.profileShot = (profile) => {
  qualityMenu.value = profile;
  qualityMenu.onchange();
  light(clock,player,quality,stage,preference==='3',story);
  loadWeapon(0);
  const lights = camera.children.filter(c=>c.isPointLight && c.distance===3.8);
  const power = () => lights[0]?.intensity || 0;
  const before = power();
  fire();drawTraining(0);
  const peak = power();
  view.reset();
  return {profile: localStorage.getItem('ted.boarding.quality'), quality, mobile, before,
    peak, after:power(), count:lights.length, film:$('fx').classList.contains('film'),
    shadows:renderer.shadowMap.enabled, buffer:[canvas.width,canvas.height]};
};
"""
tail = 'reset();resize();\n})();'
assert tail in game
source[key] = game.replace(tail, 'reset();resize();\n' + hook + '\n})();').encode()
ThreadingHTTPServer.request_queue_size = 128
with ThreadingHTTPServer(('127.0.0.1', 0), scenes['Files']) as server, sync_playwright() as pw:
    server.source = source
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
    try:
        for touch, calm in [(False, False), (True, False), (True, True)]:
            page = browser.new_page(viewport=dict(width=844, height=390), has_touch=touch,
                                    reduced_motion='reduce' if calm else 'no-preference')
            page.add_init_script("""HTMLElement.prototype.requestPointerLock=()=>Promise.resolve();
                Object.defineProperty(window, 'devicePixelRatio', {value: 3});""")
            page.goto(f'http://127.0.0.1:{server.server_port}/last-boarding/', timeout=120000)
            page.evaluate('armTest.start()')
            for profile in ['auto', '3', '0', '3']:
                r = page.evaluate('profileShot', profile)
                print(r, flush=True)
                ultra = profile == '3'
                assert r['profile'] == profile and r['mobile'] == touch and r['count'] <= 1
                assert r['quality'] == (2 if ultra else 0 if profile == '0' else 1 if touch else 2)
                assert r['shadows'] == ultra and r['before'] == r['after'] == 0
                assert (r['peak'] > 0) == r['film'] == (not calm and (ultra or (not touch and profile == 'auto')))
                if ultra:
                    assert r['buffer'] == [2532, 1170]
            page.close()
    finally:
        browser.close()
        server.shutdown()
