"""Regression for landscape with the Android browser toolbar still visible."""
from playwright.sync_api import sync_playwright
from rex_browser import game_url, launch, monitor

sizes = [(800, 288), (568, 320), (740, 340), (844, 390)]
with game_url() as url, sync_playwright() as pw:
    for engine in ("chrome", "firefox", "webkit"):
        errors = []
        browser = launch(pw, engine)
        page = browser.new_page(viewport={"width": 800, "height": 288}, has_touch=True)
        monitor(page, errors)
        page.add_init_script("""localStorage.setItem('rex-1957.v1',JSON.stringify({
          touchOpt:true, mute:true, reduce:true
        }))""")
        page.goto(url)
        page.tap('[data-panel="archive"]')
        page.tap('#nextProp')
        page.tap('#grade button:last-child')
        for width, height in sizes:
            page.set_viewport_size({"width": width, "height": height})
            page.wait_for_function("document.querySelector('#weather').width===innerWidth")
            assert page.evaluate("""()=>{
              const bounds=q=>document.querySelector(q).getBoundingClientRect();
              const grade=bounds('#grade'),view=bounds('#exhibit');
              return grade.bottom<=innerHeight && grade.top>=view.bottom-1 && view.height>100 &&
                [...document.querySelectorAll('#grade button')].every(b=>{
                  const r=b.getBoundingClientRect();
                  return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b;
                });
            }"""), (engine, width, height, "grades")
        page.tap('#archive .close')
        page.tap('#start')
        page.wait_for_function("rexGame.state==='play'")
        page.evaluate("rexGame.match.countdown=900")
        for width, height in sizes:
            page.set_viewport_size({"width": width, "height": height})
            page.wait_for_function("document.querySelector('#weather').width===innerWidth")
            gap = page.evaluate("""()=>{
              const r=id=>document.getElementById(id).getBoundingClientRect();
              const controls=['fire','aim','change','action','loadButton','pauseButton'].map(r);
              for(const [i,a] of controls.entries()){
                for(const b of controls.slice(i+1)){
                  if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)
                    throw Error('Overlapping touch controls '+i);
                }
              }
              return r('mag').top-r('fire').bottom;
            }""")
            assert gap >= 0, (engine, width, height, gap)
            page.wait_for_function("rexGame.match.cool<=0")
            before = page.evaluate("rexGame.match.shots")
            page.tap('#fire')
            page.wait_for_function("n=>rexGame.match.shots>n", arg=before)
            print(engine, width, height, "gap", round(gap, 1), flush=True)
        assert not errors, errors
        browser.close()
