"""Direktstart, Hybridgerät, Adrenalin, kleine Vorschau und HUD in lokalem Chrome."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

root=Path(__file__).resolve().parents[1]
shots=os.getenv('MIA_SHOTS')
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",args=["--enable-unsafe-swiftshader"])
    for w,h,touch in [(1366,768,False),(844,390,True),(390,844,True)]:
        page=browser.new_page(viewport={"width":w,"height":h},has_touch=touch)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.add_init_script("""let tick=0;window.requestAnimationFrame=f=>{window.frame=f;return ++tick};
          window.advance=()=>frame(performance.now()+119);""")
        page.context.set_offline(True)
        page.goto((root/"miaulennium"/"MIAULENNIUM.html").as_uri())
        page.evaluate('document.fonts.ready')
        page.evaluate("advance()")
        page.wait_for_timeout(350)
        page.evaluate("advance()")
        if shots:
            page.screenshot(path=Path(shots)/f'Menu-{w}.jpg',quality=92)
        assert page.evaluate("""() => [...document.querySelectorAll('.home button')].every(el=>{
           const r=el.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;
           return r.x>=0&&r.right<=innerWidth+1 && document.elementFromPoint(cx,cy)?.closest("button")===el;
        })"""),w
        page.evaluate("document.querySelector('[data-page=dominion]').click()")
        page.wait_for_timeout(500)
        page.evaluate("""() => { const s=MIA.session(),v=s.view,draw=v.draw;v.draw=()=>{};
          for(let i=0;i<29;i++)frame(performance.now()+120*i);v.draw=draw;
          s.game.player.adrenaline=100;advance(); }""")
        state=page.evaluate("""()=>{const s=MIA.session();return [s.game.map.id,s.game.player.weapon,s.settings.detail,s.input.touch,s.delay]}""")
        print(w, state,flush=True)
        assert state==[8,4,0 if touch else 1,touch,0]
        if shots:
            page.screenshot(path=Path(shots)/f'HUD-{w}.jpg',quality=92)
        if touch:
            bounds=page.locator('#boost').bounding_box()
            page.touchscreen.tap(bounds['x']+bounds['width']/2,bounds['y']+bounds['height']/2)
        else:
            page.keyboard.press('b')
        page.evaluate("frame(performance.now()+3500)")
        assert page.evaluate("MIA.session().game.player.haste>7 && MIA.session().game.player.adrenaline===0")
        if not touch:
            page.dispatch_event('#game','pointerdown',{'pointerType':'touch'})
            assert page.evaluate("MIA.session().input.touch && !document.getElementById('touch').hidden")
            page.mouse.click(w//2,h//2)
            assert page.evaluate("!MIA.session().input.touch && document.getElementById('touch').hidden")
        assert not errors, errors
        page.close()
    browser.close()
