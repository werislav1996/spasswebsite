"""Zusätzliche Eingabe- und Audioprüfung im Desktop-Browser. Kein physisches Mobilgerät."""
from scenes import setup, start, leave, capture, URL
from browser import send
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page,errors=setup(browser,375,667)
    assert page.evaluate("!matchGame.audio.ctx")
    page.locator('#settings').click()
    page.wait_for_timeout(120)
    assert page.evaluate("matchGame.audio.ctx.state==='running'")
    page.locator('.primary').click()
    page.evaluate("""()=>{const a=matchGame.audio;window.meter=a.ctx.createAnalyser();
      a.bus.master.connect(meter);
      window.level=()=>{let f=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(f);
      return Math.max(...f.map(Math.abs))}}""")
    page.wait_for_function('level()>0.0001')
    page.locator('#settings').click()
    page.check('[name=mute]')
    page.wait_for_function('level()<0.000001')
    page.uncheck('[name=mute]')
    page.locator('.primary').click()
    start(page,'archery')
    # Real mouse capture with a synthetic lost capture event, then cancellation through orientation.
    send(page,300,550,'move')
    page.mouse.down()
    send(page,190,594,'move')
    assert page.evaluate('!!matchGame.game.held')
    page.evaluate("""()=>{const cv=document.querySelector('#field')
        const id=[...matchGame.input.pointers.keys()][0]
        cv.releasePointerCapture(id)}""")
    send(page,210,589,'move')
    page.mouse.up()
    assert page.evaluate("!matchGame.game.flight&&!matchGame.game.held&&matchGame.game.shots===0")
    send(page,300,550,'move')
    page.mouse.down()
    send(page,190,594,'move')
    page.set_viewport_size({'width':667,'height':375})
    page.wait_for_function("matchGame.game.w===720")
    page.mouse.up()
    assert page.evaluate("!matchGame.game.flight&&!matchGame.game.held&&matchGame.input.pointers.size===0")
    # Force the browser visibility handler when headless targets keep both tabs visible.
    page.evaluate("""()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true})
        document.dispatchEvent(new Event('visibilitychange'))}""")
    page.wait_for_function("matchGame.audio.ctx.state==='suspended'&&matchGame.game.paused")
    page.evaluate("""()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}""")
    page.wait_for_timeout(150)
    assert page.evaluate('matchGame.game.paused')
    page.locator('.primary').click()
    page.wait_for_function("matchGame.audio.ctx.state==='running'")
    leave(page)
    page.set_viewport_size({'width':375,'height':667})
    start(page,'airhockey',1)
    print('Desktop Chrome, 60 Bildabstände in ms',page.evaluate("""async()=>{
        const t=[]
        for(let i=0;i<61;i++)t.push(await new Promise(requestAnimationFrame))
        const dt=t.slice(1).map((v,i)=>v-t[i]).sort((a,b)=>a-b)
        return {median:dt[30],p95:dt[56]}
    }"""))
    leave(page)
    page.goto(URL+'../index.html')
    page.locator('#open-search').click()
    page.fill('#search-input','Nassfutter Duels')
    page.locator('.projects [data-game=nassfutter-duels]').scroll_into_view_if_needed()
    page.locator('.projects [data-game=nassfutter-duels] img').evaluate('im=>im.decode()')
    capture(page,'katalog')
    assert not errors,errors
    browser.close()
    print('Audio, Stumm, verlorener Capture, Drehung und emulierter Sichtbarkeitswechsel geprüft')
