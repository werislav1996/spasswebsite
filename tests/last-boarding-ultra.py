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
  const gl = renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
  function pixels() {
    const a = new Uint8Array(w*h*4);
    renderer.render(trainingRoom.scene,camera);
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);
    return a;
  }
  const before = power();
  fire();drawTraining(0);
  const peak = power();
  let litPixels=0;
  if (peak>0) {
    const on=pixels();
    lights[0].intensity=0;
    const off=pixels();
    for(let i=0;i<on.length;i+=4) if(on[i]-off[i]>4)litPixels++;
    lights[0].intensity=peak;
  }
  // A slow frame window may alter scenery but never a manual profile or weapon settings.
  const initialTier=quality;
  for(let i=0;i<41;i++)measure(.05);
  const firstWindow={tier:quality,decor:decorTier(),scale:scale5};
  for(let i=0;i<69;i++)measure(.05);
  const slowTier=quality;
  const fxLevel=weaponFx.level;
  if(profile==='auto')qualityMenu.onchange();
  view.reset();
  return {profile: localStorage.getItem('ted.boarding.quality'), quality, mobile, before,
    peak, litPixels, initialTier, firstWindow, slowTier, fxLevel, after:power(), count:lights.length, film:$('fx').classList.contains('film'),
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
            if not touch:
                # Windows may still advertise the host's digitizer in a mouse-only context.
                page.add_init_script("Object.defineProperty(navigator,'maxTouchPoints',{value:0})")
            page.goto(f'http://127.0.0.1:{server.server_port}/last-boarding/', timeout=120000)
            page.evaluate('armTest.start()')
            for profile in ['auto', '3', '0', '1', '2', '3']:
                r = page.evaluate('profileShot', profile)
                print(r, flush=True)
                ultra = profile == '3'
                assert r['profile'] == profile and r['mobile'] == touch and r['count'] <= 1
                assert r['quality'] == ((1 if touch else 2) if profile == 'auto' else min(2, int(profile)))
                tier = r['initialTier']
                if profile == 'auto':
                    assert r['firstWindow'] == dict(tier=tier, decor=tier-1, scale=.82)
                    assert r['slowTier'] == tier-1
                else:
                    assert r['firstWindow'] == dict(tier=tier, decor=tier, scale=1)
                    assert r['slowTier'] == tier
                assert r['fxLevel'] == (1 if calm else 2)
                assert r['shadows'] == ultra and r['before'] == r['after'] == 0
                assert (r['peak'] > 0) == (not calm and profile != '0')
                assert r['film'] == (not calm and (ultra or (not touch and r['quality']==2)))
                if r['peak'] > 0:
                    assert r['litPixels'] > 30, r
                if ultra:
                    assert r['buffer'] == [2532, 1170]
            if touch and not calm:
                # Restore an old profile, reject invalid values, then round-trip the controls.
                page.evaluate("""localStorage.setItem('ted.boarding.profile.2',JSON.stringify({
                    revision:6,medals:['B7'],kit:[4,1],prefs:{fxLevel:37,weaponFX:99,smoke:'false',cameraMotion:0}
                }))""")
                page.reload()
                assert page.input_value('#weaponFX')=='2' and page.is_checked('#smoke')
                assert page.input_value('#fxLevel')=='37' and page.input_value('#cameraMotion')=='0'
                page.evaluate("""()=>{
                  for(const [key,value] of Object.entries({weaponFX:3,weaponMotion:35,smoke:false,
                      marks:false,cases:false,particles:false,weaponKick:false,cameraKick:false,softFlash:true})){
                    const control=document.getElementById(key);
                    if(control.type==='checkbox')control.checked=value;else control.value=String(value);
                    control.dispatchEvent(new Event('change',{bubbles:true}));
                  }
                }""")
                page.reload()
                assert page.is_checked('#softFlash') and page.is_disabled('#light')
                assert page.input_value('#weaponMotion')=='35' and page.input_value('#weaponFX')=='3'
                assert page.evaluate("""()=>{
                  const {kit,medals,prefs}=JSON.parse(localStorage.getItem('ted.boarding.profile.2'));
                  return kit[0]===4 && medals[0]==='B7' && prefs.fxLevel===37 && prefs.weaponFX===3 &&
                    ['smoke','marks','cases','particles','weaponKick','cameraKick'].every(k=>prefs[k]===false)
                }""")
                page.evaluate('armTest.start()')
                assert page.evaluate('profileShot("3").peak')==0
            page.close()
    finally:
        browser.close()
        server.shutdown()
