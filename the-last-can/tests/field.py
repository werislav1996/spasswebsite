"""Prüft Touch, Zielwinkel, Bauwerte, Feldschutz und Teds Staffel in einer isolierten Szene."""
from browser import web, sync_playwright, OUT
import math

with web() as base, sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome')
    page=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(12000)
    page.goto(base+'the-last-can/?debug=1')
    page.wait_for_function('!!window.lab')
    page.add_style_tag(content='#dev{display:none}')
    def tap(action):page.locator('[data-do="'+action+'"]').first.tap()
    def capture(name):
        page.wait_for_timeout(360)
        assert not errors,errors
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=OUT/(name+'.jpg'),quality=91)
    page.evaluate("""()=>{
        lab.view.fast=0
        const s=lab.load({map:2,char:3,wave:12})
        Object.assign(s.mods,{towerRange:.08,efficiency:.15})
        s.scrap=512
        lab.sync()
    }""")
    tap('build')
    page.wait_for_timeout(300)
    assert page.evaluate("lab.view.page==='build'&&lab.view.type===null")
    tap('type:2')
    assert '346 m' in page.locator('body').inner_text()
    capture('bau-forschung')
    tap('done')
    page.evaluate("""()=>{
        const s=lab.load({map:3,char:3,wave:12,fort:true})
        lab.weapon(10)
        lab.group(18,0)
    }""")
    page.wait_for_timeout(300)
    cdp=page.context.new_cdp_session(page)
    def touch(kind,pts):
        cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[dict(id=1,x=x,y=y) for x,y in pts]})
    touch('touchStart',[(511,127)])
    touch('touchMove',[(593,186)])
    page.wait_for_timeout(100)
    angle,expected=page.evaluate("""()=>{
        const start=lab.renderer.world(511,127),target=lab.renderer.world(593,186)
        return [lab.get().aim,Math.atan2(target.y-start.y,target.x-start.x)]
    }""")
    assert angle is not None and math.isclose(angle,expected,abs_tol=.01),(angle,expected)
    touch('touchEnd',[])
    assert page.evaluate('lab.get().aim===null')
    tap('skill')
    assert page.evaluate("""()=>{
        const s=lab.get()
        for(let i=0;i<4;i++)lab.tick(s,{},1/30)
        return s.hero.special>0&&s.weapons.length===1&&s.weapons[0].type===10&&s.drones.length===3
    }""")
    capture('ted-tesla')
    for w,h in [(667,375),(390,844)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.evaluate("""()=>{
            const s=lab.load({wave:3,map:0,char:1})
            Object.assign(s.hero,{x:-335,y:100,moving:true,vx:140,hp:50})
            lab.sync()
        }""")
        capture('feld-'+str(w))
        assert '38' in page.locator('#life').inner_text()
        assert page.locator('#life').evaluate('(n)=>n.getBoundingClientRect().right<=innerWidth')
    b.close()
    print('Bau mit Forschung, Touch-Zielwinkel, Tesla-Staffel und Schutz in beiden Ausrichtungen OK')
