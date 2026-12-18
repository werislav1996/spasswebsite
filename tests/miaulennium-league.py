"""Prüft die Inszenierung, den lokalen Spielstand und jeden Ligaübergang in Chrome ohne Netz."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
document = (root / 'miaulennium' / os.getenv('MIA_DOCUMENT', 'MIAULENNIUM.html')).as_uri()
shots = os.getenv('MIA_SHOTS')
key = "nassfutter.miaulennium.v1"


def check(browser, width, height):
    errors = []
    touch = width < 1000
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch)
    page.context.set_offline(True)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda r: errors.append(r.url[:120]))
    page.add_init_script("""let n=0,at=0;
      window.requestAnimationFrame=callback=>{window.frame=callback;return ++n};
      window.advance=(count=1)=>{at=Math.max(at,performance.now());while(count--)frame(at+=120)};
    """)
    page.goto(document)
    page.evaluate("document.fonts.ready")

    def click(action):
        page.evaluate("action=>document.querySelector('[data-page='+action+']').click()", action)

    def shot(tag):
        page.evaluate("advance()")
        if shots:
            page.screenshot(path=Path(shots) / f'{tag}-{width}.jpg', quality=94)

    def result(people):
        assert page.evaluate("""people=>{
          const s=MIA.session(), top=s.game.ranking().slice(0,people);
          return s.podium.members.length===people &&
            s.podium.members.every(({sample},i)=>sample.index===top[i].index&&sample.podium===i+1) &&
            document.querySelectorAll('.winners span').length===people &&
            document.querySelector('#podium #game').clientHeight>64 &&
            document.querySelector('.finalGrid').clientHeight>100 &&
            [...document.querySelectorAll('.final button')].every(el=>{
              const r=el.getBoundingClientRect();
              return r.top>=0&&r.bottom<=innerHeight+1&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===el;
            }) && s.view.r.getContext().getError()===0;
        }""", people), (width, errors)

    # Alter Spielstand ohne Rüstungsfelder. Zwei verdiente Teile werden automatisch übernommen.
    page.evaluate("""key=>localStorage.setItem(key,JSON.stringify({
      stats:{stage:2,frags:51},settings:{cupLimit:0,index:1,detail:0}
    }))""", key)
    page.reload()
    page.evaluate("document.fonts.ready")
    assert page.evaluate("MIA.session().settings.regalia===2")
    click('actor')
    shot('Ausruestung')
    page.select_option('[data-field=regalia]', '1')
    assert page.evaluate("MIA.session().view.sample.regalia===1")
    click('home')
    click('tournament')
    shot('Liga')
    assert page.locator('[data-pick="8"]').count() == 0
    click('begin')
    shot('Einflug')
    assert page.evaluate("""()=>{const s=MIA.session();
      return s.openingRemaining>0 && s.game.time===0 && s.delay===3.1 &&
        s.game.player.regalia===1 && s.game.rival.index===10;
    }"""), errors
    page.keyboard.press('Escape')
    frozen = page.evaluate("MIA.session().openingRemaining")
    page.evaluate("advance(3)")
    assert page.evaluate("MIA.session().paused&&MIA.session().openingRemaining") == frozen
    click('resume')
    if touch:
        bounds = page.locator('#skipIntro').bounding_box()
        page.touchscreen.tap(bounds['x']+bounds['width']/2, bounds['y']+bounds['height']/2)
    else:
        page.keyboard.press('Enter')
    assert page.evaluate("MIA.session().openingRemaining===0 && MIA.session().delay===3.1")
    page.wait_for_function("MIA.session().sound.clips.league?.duration>9.65", polling=100)
    for stage in range(2, 8):
        assert page.evaluate('MIA.session().game.options.stage') == stage
        if stage == 7:
            shot('Finale')
        # Zwischenbilder der Wartezeit weglassen. Zwei echte Renderbilder pro Abschnitt genügen.
        page.evaluate("""()=>{
          const s=MIA.session(),draw=s.view.draw,opening=MIA.opening;
          s.view.draw=MIA.opening=()=>{};
          for(let i=0;i<24&&MIA.session().openingRemaining>0;i++)advance();
          if(MIA.session().openingRemaining>0)throw Error('Vorspann hängt');
          if(s.game.time!==0)throw Error('Simulation im Vorspann');
          advance(27);
          s.view.draw=draw;MIA.opening=opening;
        }""")
        assert page.evaluate("MIA.session().game.time>0 && MIA.session().game.skill===0")
        if stage == 2:
            shot('Duell')
        # Ligen gezielt abschliessen. Die eigentlichen Spielregeln prüfen die Node-Tests.
        page.evaluate("""()=>{
          const g=MIA.session().game;
          if(g.options.boss) g.rival.lives=2;
          g.rival.grace=0;
          g.hurt(g.rival,g.player,600,4);
          if(!g.options.boss) {
            if(g.teams)g.scores[g.player.team]=g.limit;
            else g.player.score=g.limit;
            g.check();
          }
        }""")
        if stage == 7:
            shot('Letztes-Leben')
            assert page.evaluate("MIA.session().game.finalePhase && document.querySelector('#duel').innerText.toLowerCase().includes('letztes leben')")
            page.evaluate("""()=>{
              const g=MIA.session().game; g.spawn(g.rival); g.rival.grace=0;
              g.hurt(g.rival,g.player,600,4); g.check();
            }""")
        page.evaluate('advance(2)')
        result(2 if stage == 7 else 3)
        if stage in (2, 7):
            shot('Meistertitel' if stage == 7 else 'Ehrung')
        if stage < 7:
            click('next')
    click('exit')
    assert page.evaluate("""()=>{const s=MIA.session();return !s.podium && !!document.querySelector('#game') &&
      s.stats.stage===8 && s.stats.bestStreak>=2 && s.stats.rivals===6 && s.settings.regalia===1}""")
    page.reload()
    click('actor')
    page.select_option('[data-field=regalia]', '8')
    shot('Meisterruestung')
    page.reload()
    assert page.evaluate("MIA.session().settings.regalia===8 && MIA.session().stats.frags>=58")
    # Finale verlieren, erneut starten, Pause und Ausstieg. Dabei darf keine Belohnung doppelt zählen.
    click('settings')
    page.evaluate("document.querySelector('[data-pref=intro]').click()")
    click('home')
    click('tournament')
    click('begin')
    assert page.evaluate("MIA.session().openingRemaining===0 && MIA.session().game.player.regalia===8")
    page.evaluate("""()=>{
      const s=MIA.session(),g=s.game,draw=s.view.draw;
      s.view.draw=()=>{};advance(28);s.view.draw=draw;
      g.player.lives=1;g.player.grace=0;g.hurt(g.player,g.rival,600,2);g.check();
      advance(2);
    }""")
    result(2)
    assert page.evaluate("!MIA.session().game.won && MIA.session().stats.stage===8 && !document.querySelector('.unlocked')")
    click('retry')
    assert page.evaluate("MIA.session().game.player.lives===4 && !MIA.session().podium && document.querySelectorAll('#game').length===1")
    page.keyboard.press('Escape')
    click('exit')
    assert page.evaluate("MIA.session().screen==='home' && !MIA.session().playing")
    # A completed v1 profile from before the optional league, without assaultWins.
    page.evaluate("""key=>{
      const profile=JSON.parse(localStorage.getItem(key));
      delete profile.stats.assaultWins;
      localStorage.setItem(key,JSON.stringify(profile));
    }""",key)
    page.reload()
    click('tournament')
    page.locator('[data-pick="8"]').click()
    assert page.evaluate("MIA.session().stats.stage===8 && MIA.session().stats.assaultWins===0")
    click('begin')
    for won, victories in [(False, 0), (True, 1), (True, 2)]:
        assert page.evaluate("""()=>{
          const g=MIA.session().game;
          return g.options.assaultFinal && g.mode==='assault' && g.map.id===8 &&
            g.skill===0 && !g.done && !g.attack && g.actors.filter(a=>a.bot).length===7;
        }""")
        page.evaluate("""won=>{
          const s=MIA.session(),g=s.game,draw=s.view.draw;
          s.view.draw=()=>{};advance(28);s.view.draw=draw;
          g.suddenWinner=won?0:1;g.check();advance(2);
        }""",won)
        result(3)
        assert page.evaluate("""n=>{
          const s=MIA.session();
          return s.stats.stage===8 && s.settings.regalia===8 && s.stats.assaultWins===n &&
            !document.querySelector('.unlocked');
        }""",victories)
        if victories<2:
            click('retry')
    click('exit')
    page.reload()
    assert page.evaluate("MIA.session().stats.stage===8 && MIA.session().stats.assaultWins===2")
    click('tournament')
    assert '✓' in page.locator('[data-pick="8"]').inner_text()
    assert not errors, errors
    print(width, height, 'Spielstand, Einflug, Pause, sechs Ligen, Podest und Rüstungen bestanden.', flush=True)
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
    for size in [(1440, 810), (844, 390), (390, 844)]:
        check(browser, *size)
    browser.close()
