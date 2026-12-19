"""Depot 17 · python -X utf8 tests/teddy-controls-browser.py [Bilderordner]"""
import base64
from pathlib import Path
from runpy import run_path
import sys

from playwright.sync_api import sync_playwright

# Use the campaign test's local subpath, asset handler and clock.
campaign = run_path(str(Path(__file__).with_name('teddy-browser.py')))
output = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if output:
    output.mkdir(parents=True, exist_ok=True)


def sequence(page, index):
    # Capture the game canvas itself, without the DOM weapon name or overlays.
    frames = page.evaluate("""index=>{
      TeddyGame.restart();
      const c=document.querySelector('#gameCanvas'), frames=[];
      const frame=(n=1)=>{while(n--)driver.frame()};
      const capture=()=>frames.push(c.toDataURL('image/png'));
      const cmd=code=>{for(const type of ['keydown','keyup'])
        document.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}))};
      if(index)TeddyGame.nextWeapon();
      frame(7);capture();
      cmd('Space');frame();capture();frame();capture();frame(3);capture();
      if(TeddyGame.getState().shots!==1)throw Error('shot count');
      frame(5);TeddyGame.reload();
      for(const t of [.21,.39,.51,.64,.78,.93]){
        for(let n=0;n<60&&TeddyGame.getState().reloading&&TeddyGame.getState().reloadProgress<t;n++)frame();
        capture();
      }
      for(let n=0;n<60&&TeddyGame.getState().reloading;n++)frame();
      capture();
      if(TeddyGame.getState().ammo!==TeddyModel.WEAPONS[index].capacity)throw Error('reload');
      return frames;
    }""", index)
    assert len(set(frames[:4])) == 4
    assert len(set(frames[4:])) == 7
    if output:
        for number, frame in enumerate(frames):
            (output / f'{index}-{number:02}.png').write_bytes(base64.b64decode(frame.split(',')[1]))


def fingers(page):
    # CDP supplies real captured pointers. Only the per-id cancellation is synthetic.
    session = page.context.new_cdp_session(page)
    js = page.evaluate
    js("""() => {
      window.pointers={};
      addEventListener('pointerdown', e=>{
        (pointers[e.target.closest('[id]').id]??=[]).push(e.pointerId);
      },true);
      window.advanceFrames=n=>{while(n--)driver.frame()};
      window.abortOne=(id,type='pointercancel')=>{
        const el=document.getElementById(id), pointerId=pointers[id].at(-1);
        el.dispatchEvent(new PointerEvent(type,{pointerId,pointerType:'touch',bubbles:true}));
      };
      TeddyGame.restart();
    }""")

    def contact(name, num, dx=0, dy=0):
        rect = page.locator('#'+name).bounding_box()
        return dict(id=num, x=rect['x']+rect['width']/2+dx, y=rect['y']+rect['height']/2+dy)

    def begin(*points):
        session.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=list(points)))

    def end(kind='touchCancel'):
        session.send('Input.dispatchTouchEvent', dict(type=kind, touchPoints=[]))

    def check(shots, pressed):
        assert js("TeddyGame.getState().shots") == shots
        assert bool(page.locator('#fireBtn.pressed').count()) == pressed

    one, two = contact('fireBtn', 1, -12), contact('fireBtn', 2, 12)
    begin(one)
    end()
    js('advanceFrames(2)')
    check(0, False)
    begin(one)
    js("abortOne('fireBtn','lostpointercapture')")
    end('touchEnd')
    js('advanceFrames(1)')
    check(0, False)
    begin(one)
    end('touchEnd')
    js('advanceFrames(6)')
    check(1, False)

    begin(one, two, contact('lookPad', 3))
    js("abortOne('lookPad');abortOne('fireBtn');abortOne('fireBtn','lostpointercapture');advanceFrames(5)")
    check(3, True)
    end('touchEnd')
    js('advanceFrames(6)')
    check(3, False)

    start = js('driver.game.s.player.x')
    begin(one, contact('movePad', 2, dy=-28), contact('lookPad', 3))
    js("abortOne('lookPad');advanceFrames(6)")
    check(5, True)
    assert abs(js('driver.game.s.player.x')-start) > .1
    js("window.dispatchEvent(new Event('blur'))")
    end()
    assert js("TeddyGame.getState().screen==='paused'")
    check(5, False)
    js('TeddyGame.resume();advanceFrames(1)')
    stop = js('driver.game.s.player.x')
    js('advanceFrames(5)')
    assert js('driver.game.s.player.x') == stop
    check(5, False)
    for _ in range(2):
        begin(contact('lookPad', 3))
        end('touchEnd')
    assert page.locator('#aimBtn').get_attribute('aria-pressed') == 'true'
    begin(one)
    js('TeddyGame.restart();advanceFrames(2)')
    end('touchEnd')
    js('advanceFrames(1)')
    check(0, False)
    assert page.locator('#aimBtn').get_attribute('aria-pressed') == 'false'
    session.detach()


def switch_and_fire(page):
    # Compare the actual canvas transform at unlock with a quiet switch.
    result = page.evaluate("""()=>{
      const ctx=document.querySelector('#gameCanvas').getContext('2d');
      const draw=ctx.drawImage, frames=[];
      let visible;
      ctx.drawImage=function(image,...args){
        if(image.src?.endsWith('miau-7.webp')&&!visible){
          const t=ctx.getTransform();
          visible=[t.a,t.b,t.e,t.f];
        }
        draw.call(this,image,...args);
      };
      try {
        for(const held of [false,true]){
          TeddyGame.restart();TeddyGame.nextWeapon();
          if(held)document.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));
          for(let i=0;i<5;i++){
            visible=null;driver.frame();
            frames.push([visible,TeddyGame.getState().shots]);
          }
          document.dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}));
        }
      } finally {ctx.drawImage=draw}
      return frames;
    }""")
    assert [s for _, s in result] == [0]*8 + [1, 1], result
    # Idle breathing continues in real time across the two restarts.
    idle, fired = result[3][0], result[8][0]
    assert idle and fired and idle[:2] == fired[:2], result
    assert max(abs(a-b) for a, b in zip(idle[2:], fired[2:])) < 1, result
    assert result[4][0][3] - result[9][0][3] > 10, result


def mono(page):
    # Real Web Audio DSP, rendered offline in one channel. No speakers involved.
    levels = page.evaluate("""async()=>{
      const render=async(index,muted,radio)=>{
        class Mono extends OfflineAudioContext {
          constructor(){super(1, 14400, 48000)}
          get state(){return 'running'}
        }
        const original=window.AudioContext;
        let audio;
        try {
          window.AudioContext=Mono;
          audio=new TeddyAudio();
          if(!await audio.unlock())throw Error('offline audio');
        } finally {window.AudioContext=original}
        audio.setMuted(muted);
        if(radio){audio.radio();audio.enemyStep(4,.82)}
        audio.shot(index);
        const data=(await audio.ctx.startRendering()).getChannelData(0);
        const rms=(a,b)=>Math.sqrt(data.slice(a,b).reduce((acc,v)=>acc+v*v,0)/(b-a));
        return [rms(0,2300),rms(5300,6650),Math.max(...data.map(Math.abs))];
      };
      return [await render(0,false,false),await render(1,false,false),
        await render(0,true,true),await render(0,false,true)];
    }""")
    rifle, pistol, muted, mixed = levels
    assert muted == [0, 0, 0]
    assert all(0.001 < x[0] < x[2] < 1 for x in (rifle, pistol, mixed)), levels
    assert pistol[1] > rifle[1] and mixed[1] > rifle[1], levels
    print('Mono (Effektivwerte, Spitze)', [[round(n, 5) for n in x] for x in levels])


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        page = browser.new_page(viewport=dict(width=1180, height=700), has_touch=True)
        page.route('**/*', campaign['serve'])
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(campaign['BASE']+'callofteddy.html')
        page.on('console', lambda message: print(message.text[:220]) if message.type == 'error' else None)
        try:
            page.wait_for_function('window.TeddyGame?.getState().ready', timeout=9000)
        except Exception:
            print(errors, page.evaluate("document.getElementById('toast')?.textContent"))
            raise
        page.locator('#graphicsMenu').select_option('high')
        page.locator('#startBtn').tap()
        fingers(page)
        switch_and_fire(page)
        mono(page)
        page.evaluate("""()=>{
          window.reports=[];
          const original=TeddyAudio.prototype.shot;
          TeddyAudio.prototype.shot=function(index){reports.push(index);original.call(this,index)};
        }""")
        sequence(page, 0)
        sequence(page, 1)
        assert page.evaluate('reports') == [0, 1]
        assert not errors, errors
        print(browser.version, 'Waffensequenzen OK')
        browser.close()


if __name__ == '__main__':
    main()
