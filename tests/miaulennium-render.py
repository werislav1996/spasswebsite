"""Alle sieben Modi mit 16 Plätzen aus der Offline-Datei rendern.

Der Test beschleunigt die Simulation zwischen realen WebGL-Bildern. Er misst
keine Bildrate. Optionale Aufnahmen mit MIA_SHOTS=Zielordner.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

root=Path(__file__).resolve().parents[1]
out=os.getenv("MIA_SHOTS")
errors=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport=dict(width=1152,height=648))
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.on('console',lambda e:errors.append(e.text[:250]) if e.type=='error' else None)
    pg.context.set_offline(True)
    # Simulationsuhr reproduzierbar stellen. Laden, Eingaben und GPU bleiben im Browser.
    pg.add_init_script("""let tick=1; window.requestAnimationFrame = f=>{window.advanceFrame=f;return tick++};
        window.animateTest=(n=1)=>{let now=performance.now();for(let j=1;j<=n;j++)window.advanceFrame(now+120*j)};""")
    pg.goto((root/'miaulennium'/'MIAULENNIUM.html').as_uri())
    pg.wait_for_function('typeof MIA.session==="function"',polling=100)
    for idx,mode in enumerate(['ctc','dm','tdm','insta','assault','dom','lms','ctc','ctc']):
        def tap(target):
            pg.locator('[data-page="'+target+'"]').first.evaluate("el=>el.click()")
        tap('quick')
        pg.locator('[data-field=mode]').evaluate('(el,value)=>{el.value=value;el.dispatchEvent(new Event("change",{bubbles:true}))}',mode)
        pg.locator('[data-field=count]').evaluate('el=>{el.value=16;el.dispatchEvent(new Event("change",{bubbles:true}))}')
        pg.locator(f'[data-pick="{idx}"]').evaluate("el=>el.click()")
        tap('begin')
        pg.evaluate("""() => {
           const {game:g,view:v}=MIA.session();
           g.player.bot=true; g.limit=200;
           const realDraw=v.draw.bind(v);
           // Countdown plus zwölf Sekunden reguläre Simulation.
           v.draw=()=>{};
           for(let n=0;n<4;n++)animateTest(34);
           v.draw=realDraw;
           animateTest(2);
        }""")
        pg.wait_for_timeout(150)
        info=pg.evaluate("""() => {
          const {game:g,view:v}=MIA.session();
          animateTest(1);
          return [g.map.id,g.mode,g.actors.length,g.time,g.actors.reduce((n,a)=>n+a.frags,0),
            v.r.info.memory.geometries,v.r.info.memory.textures,v.r.getContext().getError()];
        }""")
        print(info,flush=True)
        assert info[:3]==[idx,mode,16] and info[3]>9 and info[-1]==0
        if out:
            pg.screenshot(path=Path(out)/f'Match-{idx+1}-{mode}.jpg',quality=91,timeout=5000)
        pg.keyboard.press('Escape')
        tap('exit')
    pg.close()
    pg=b.new_page(viewport=dict(width=844,height=390),has_touch=True,is_mobile=True)
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.goto((root/'miaulennium'/'MIAULENNIUM.html').as_uri())
    pg.wait_for_function('!!window.MIA?.session')
    assert pg.evaluate("MIA.session().settings.detail===0")
    for detail,resolution,team in [(2,100,0),(2,75,1),(0,75,0),(1,75,0)]:
        tap('settings')
        pg.locator('[data-field=detail]').select_option(str(detail))
        pg.locator('[data-pref=resolution]').fill(str(resolution))
        tap('home')
        tap('quick')
        pg.locator('[data-pick="8"]').evaluate("el=>el.click()")
        pg.locator('[data-field=team]').select_option(str(team))
        verify="""()=>{const {view:v,settings:k}=MIA.session();return [k.detail,k.resolution,
          v.r.getContext().getContextAttributes().antialias,v.r.shadowMap.enabled,v.streaks.limit]}"""
        expected=[detail,resolution,detail==2,detail==2,448 if detail==2 else 160]
        assert pg.evaluate(verify)==expected
        tap('begin')
        assert pg.evaluate(verify)==expected
        assert pg.evaluate('MIA.session().game.player.team')==team
        pg.keyboard.press('Escape')
        tap('exit')
        pg.reload()
        pg.wait_for_function('!!window.MIA?.session')
        assert pg.evaluate('MIA.session().settings.detail')==detail
    print('Touch · Detailwechsel, Vorschau, beide Teams, 100/75 %, Neuladen OK')
    b.close()
assert not errors,errors
