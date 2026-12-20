"""Rettung während eines Angriffs mit Maus/Tastatur und emuliertem Touch.

Die Testuhr wartet auf die drei Eingaben. Beim Aufhelfen laufen Gegner und
Deckung durch die beiden Bots in Echtzeit. Alle Treffer stammen aus sim.js.
"""
from pathlib import Path
import os

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SETUP = r"""()=>{
  function staged(game){
    const {state:s,nav,map,step}=game,[p,q,l,t]=s.heroes;
    const [x,z]=({0:[0,0],6:[34,-72],11:[39,-80]})[s.level];
    const put=(a,u,v)=> {
      const y=map.floor(x+u,z+v);
      if(!nav.free(x+u,z+v))throw Error('Hindernis '+[x+u,y,z+v]);
      Object.assign(a,{x:x+u,y,z:z+v,yaw:0,pitch:0});
    };
    put(p,0,0);put(q,0,-1.35);put(l,-1.55,.5);put(t,1.55,.5);
    q.hp=1;
    const rush=s.enemies.filter(e=>e.kind==='common'&&!e.gear).slice(0,3);
    rush.forEach((e,i)=>{put(e,[-1.6,0,1.6][i],-9-i*.8);e.yaw=Math.PI;});
    s.enemies=[];s.items=[];s.projectiles=[];
    const log=game.log={y:p.y,help:0,attack:0,injured:false};
    p.pitch=-.38;
    game.step=(dt,inputs)=>{
      const input=inputs[0];
      if(log.end)return s;
      if(!s.time && input.slot!==4)return s;
      if(s.time && !log.injured && !input.shove)return s;
      if(log.injured && !log.attack && !input.use)return s;
      if(!log.injured && p.progress>.24 && p.useKind==='heal'){
        log.injured=true;
        s.projectiles.push({id:955,kind:'fire',owner:2,x:q.x,y:q.y,z:q.z,life:.04,radius:.35});
      }
      if(q.down && input.use && !log.attack){
        log.attack=s.time;s.enemies=rush;
        game.setHumans([0,1]);
      }
      if(q.down && input.use)log.help++;
      step(dt,inputs);
      log.shots=l.shots+t.shots;
      log.kills=l.kills+t.kills;
      const helper=s.heroes.find(a=>a.revives);
      if(helper){
        log.helper=helper.name;log.end=s.time;log.hurt=p.hp<100;
        log.kit=p.kit;log.down=q.down;log.progress=p.progress;
        log.total=s.heroes.reduce((sum,a)=>sum+a.revives,0);
      }
      return s;
    };
    return game;
  }
  const create=L4.game;
  L4.game=opts=>window.g=staged(create({...opts,seed:418,runSeed:7342,humans:[0,1,2,3]}));
}"""


def run(browser, level, touch):
    width, height = ((390, 844) if level == 6 else (844, 390)) if touch else (1366, 768)
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch, is_mobile=touch)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(15000)
    page.goto((ROOT / 'left-4-ted/index.html').as_uri())
    page.evaluate(SETUP)
    press = page.tap if touch else page.click
    press('#campaign')
    press(f'[data-campaign="{level//4}"]')
    page.select_option('#chapter', str(level % 4))
    page.select_option('#difficulty', '1')
    press('#start')
    page.wait_for_function('window.g?.state.status==="playing"')
    if touch:
        cdp = page.context.new_cdp_session(page)

        def finger(key=None):
            points = []
            if key:
                b = page.locator(f'[data-key={key}]').bounding_box()
                points = [dict(x=b['x']+b['width']/2, y=b['y']+b['height']/2, id=1)]
            cdp.send('Input.dispatchTouchEvent', dict(type='touchStart' if key else 'touchEnd', touchPoints=points))

        page.tap('[data-slot="4"]')
    else:
        page.keyboard.press('4')
    page.wait_for_function('g.state.heroes[0].healTarget===1')
    if touch:
        finger('shove')
    else:
        if not page.evaluate('!!document.pointerLockElement'):
            page.mouse.move(width//2, height//2)
        page.mouse.down(button='right')
    page.wait_for_function("document.querySelector('#use progress').ariaLabel==='Diana versorgen'")
    page.wait_for_function('g.state.heroes[1].down')
    assert page.evaluate('g.state.heroes[0].progress===0 && g.state.heroes[0].kit')
    if touch:
        finger()
        button = page.locator('[data-key=use]')
        assert button.inner_text().lower() == 'retten'
        finger('use')
    else:
        page.mouse.up(button='right')
        page.keyboard.down('e')
    page.wait_for_function("g.state.heroes[0].progress>.42 && document.querySelector('#use progress').ariaLabel==='Diana aufhelfen'")
    if os.environ.get('L4_SHOTS'):
        out = Path(os.environ['L4_SHOTS'])
        out.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=out / f'Hilfe-{level}-{width}.jpg', quality=90)
    page.wait_for_function('g.log.end>0')
    if touch:
        finger()
    else:
        page.keyboard.up('e')
    result = page.evaluate('g.log')
    assert not errors, errors
    print(level, width, result, flush=True)
    assert result['total'] == 1 and result['kit'] and not result['down'] and result['progress'] == 0
    assert result['shots'] > 0 and result['help'] >= 186
    assert result['y'] == (3.5 if level == 11 else 0)
    if level == 11:
        assert result['hurt'] and result['helper'] == 'Lara'
    else:
        assert result['helper'] == 'Martin' and result['help'] == 186
    assert 3.099 <= result['end']-result['attack'] <= 3.5
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
        try:
            for level in (0, 6, 11):
                for touch in (False, True):
                    run(browser, level, touch)
        finally:
            browser.close()
