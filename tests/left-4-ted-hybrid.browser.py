"""Chrome · Maus und Touch in derselben Sitzung, alte Tonwerte und manuelle Wahl."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1] / 'left-4-ted'
OUT = Path(os.environ['L4_SHOTS']) if os.environ.get('L4_SHOTS') else None
if OUT:
    OUT.mkdir(parents=True,exist_ok=True)

def picture(p,name):
    if OUT:
        p.screenshot(path=OUT/(name+'.jpg'),quality=91)

def test(browser,offline):
    p=browser.new_page(viewport={'width':1366,'height':768},has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(7000)
    p.add_init_script("""Object.defineProperty(Navigator.prototype,'maxTouchPoints',{get:()=>10});
      const media=window.matchMedia.bind(window);
      window.matchMedia=q=>q==='(pointer:coarse)' ? {matches:false} : media(q);
      if(!localStorage['left-4-ted.v1'])localStorage['left-4-ted.v1']=JSON.stringify({options:{effects:0,music:23}});
    """)
    if offline:
        p.context.set_offline(True)
    p.goto((ROOT/('Left-4-Ted-offline.html' if offline else 'index.html')).as_uri())
    p.click('#options')
    for key in ['#effects','#voices','#infected']:
        assert p.input_value(key)=='0'
    for key,val in [('effects',32),('voices',64),('infected',86)]:
        p.locator('#'+key).fill(str(val))
    p.select_option('#direction','1')
    p.click('#ok')
    p.reload()
    p.click('#options')
    assert [p.input_value('#'+s) for s in ['effects','voices','infected','music','direction']]==['32','64','86','23','1']
    for w,h in [(390,844),(844,390),(320,568),(1366,768)]:
        p.set_viewport_size({'width':w,'height':h})
        p.evaluate('document.fonts.ready')
        assert p.evaluate('panel.scrollWidth<=panel.clientWidth+1')
        if not offline: picture(p,'Optionen-'+str(w))
    p.click('#ok')
    p.evaluate("""()=>{const game=L4.game;
      L4.game=config=>{window.g=game({...config,seed:7342});g.state.enemies=[];return g;};
    }""")
    p.click('#campaign')
    p.click('#start')
    p.wait_for_function('document.pointerLockElement===document.querySelector("#screen")')
    assert not p.locator('#pad').is_visible()
    page_state='()=>{const s=g.state.heroes[0];return [s.yaw,s.z,s.shots,s.speed]}'
    initial=p.evaluate(page_state)
    c=p.context.new_cdp_session(p)
    def fingers(kind,*coords):
        c.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[
            {'id':i,'x':x,'y':y} for i,(x,y) in enumerate(coords)]})
    fingers('touchStart',(170,550),(810,365))
    p.wait_for_function('!document.pointerLockElement && hud.classList.contains("touch")')
    fingers('touchMove',(170,513),(871,366))
    p.wait_for_function('y=>Math.abs(g.state.heroes[0].yaw-y)>.1 && g.state.heroes[0].speed>0',arg=initial[0])
    fingers('touchEnd')
    p.wait_for_function('g.state.heroes[0].speed===0')
    assert p.evaluate('document.body.dataset.screen')=='play'
    turn=p.evaluate(page_state)
    p.mouse.click(610,380)
    p.wait_for_function('!!document.pointerLockElement && !hud.classList.contains("touch")')
    p.mouse.move(670,380,steps=4)
    p.wait_for_function('y=>Math.abs(g.state.heroes[0].yaw-y)>.025',arg=turn[0])
    assert p.evaluate(page_state)[2:]==[0,0]
    p.mouse.click(660,380)
    p.wait_for_function('g.state.heroes[0].shots>0')
    for selected in ['2','1']:
        p.keyboard.press('p')
        p.click('#pref')
        p.select_option('#control',selected)
        p.click('#ok')
        p.click('#continue')
        p.wait_for_function('t=>hud.classList.contains("touch")===t && !!document.pointerLockElement!==t',arg=selected=='2')
    assert not errors,errors
    print('Hybrid, Einstellungsmigration, Richtung und manuelle Eingabewahl', 'offline' if offline else 'Website',flush=True)
    p.close()

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    for offline in (False,True):
        test(browser,offline)
    browser.close()
