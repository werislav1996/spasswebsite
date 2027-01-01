"""Echte Tablet-Eingabe mit Testuhr, verkürzten Laufwegen und eingespielten Treffern."""


def pruefen(page, cdp, touch, ausrichtung, aufnahme):
    check = page.evaluate
    check("""() => {
        const c = window.c = huttwilTest, p = window.p = c.player
        c.flight.end()
        c.vehicles.insertion(null)
        c.phase = 'foot'
        const m = window.m = c.missions
        for (const id of ['brocki','krone','wolle']) m.get(id).captured = true
        c.travel(m.get('brocki'))
        c.hitPlayer = () => {}
        window.ort = (q, blick) => {
            Object.assign(p, {x:q.x,y:q.y,z:q.z,ebene:q.room?q.y:undefined,pitch:-.09})
            if(blick)p.yaw = Math.atan2(blick.x-p.x,p.z-blick.z)
            c.shieldUntil = c.time + 1000
        }
        window.sichern = () => {
            for (const u of c.infantry.units) if(u.story && u.hp>0) c.infantry.damage(u,u.maxHp)
            for (const v of c.vehicles.list) if(v.story && v.hostile && v.hp>0)
                c.vehicles.damage(v,4000,undefined,{incoming:true})
        }
        advance(2)
    }""")

    def tablet():
        page.tap('#tabletTaste10')
        page.tap('#opModal [data-page="jobs"]')

    def start(kind):
        check("c.travel(m.get('brocki'));advance(2)")
        tablet()
        assert page.locator('#opContent .opStories .opCard').count() == 8
        page.tap('#op_' + kind)
        assert check("advance(2);m.current.kind") == kind
        check('c.shieldUntil=c.time+1000')
        print(kind, check("m.story.status()"), flush=True)

    def ende():
        tablet()
        page.tap('#op_cancel')
        page.tap('#hofZu')
        assert check("""!m.current && !c.zug && !c.vehicles.list.some(v=>v.story) &&
            !c.infantry.units.some(u=>u.story) && !c.rettungFiguren?.some(f=>f.node.parent)""")

    start('rettung')
    check("""() => {
        advance(67)
        const q=m.current.kontakt, v=c.vehicles.list.find(v=>v.story&&!v.hp)
        const a=Math.atan2(q.x-v.x,v.z-q.z)
        const x=q.x+Math.sin(a)*7, z=q.z-Math.cos(a)*7
        ort({x,y:c.height(x,z),z},q)
        advance(2)
    }""")
    aufnahme('04-rettung')
    check("ort(m.current.kontakt);advance(2)")
    assert check("m.current.checkpoint") == 1
    check("sichern();advance(720)")
    assert check("m.records.rettung?.saved") == 2
    page.tap('#op_free')

    start('nachtschicht')
    assert check("c.clock.stunde < 3 && c.clock.wetter === 'regen'")
    check("""() => {
        c.clearGround(m.get('krone'))
        advance(2)
        const r=c.innen.raeume.find(r=>r.key==='krone'), q=m.objective()
        const [x,d]=r.lokal(q.x,q.z)
        ort({...r.sicht(1.38,d,0,0,1),y:q.y,room:q.room},q)
        advance(2)
    }""")
    assert check("m.story.prompt()") == 'Befreien'
    aufnahme('05-nachtschicht')
    touch('use')
    assert check('m.current.checkpoint') == 2
    ende()

    start('stahl')
    assert check("c.vehicles.current.kind==='Steinbock'")
    touch('swap')
    assert check("c.vehicles.current.role==='Schütze'")
    aufnahme('06-stahl')
    touch('reload')
    assert check('c.vehicleIR')
    touch('use')
    assert check("c.phase==='foot'")
    ende()

    start('tiefflug')
    assert check("c.vehicles.current.kind==='UH60'")
    vor = check("c.vehicles.current.y")
    taste = page.locator('#touch [data-key="jump"]')
    def halten(taste, dauer):
        bounds = taste.bounding_box()
        punkt = {'x': bounds['x']+bounds['width']/2, 'y': bounds['y']+bounds['height']/2}
        cdp.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':[punkt]})
        check(f'advance({dauer})')
        cdp.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
    halten(taste,26)
    assert check("c.vehicles.current.y") > vor + 1
    aufnahme('07-tiefflug')
    ende()

    start('geisterzug')
    check('advance(49)')
    assert check('!c.zug.stand.fest')
    aufnahme('08-geisterzug')
    # Die Ausfahrt scheitert im Missionsschritt nach dem Trupptakt.
    # Die Regeneration darf die Figur jetzt nicht wiederbeleben.
    check("c.zug.fahren(1529.5);advance(3)")
    assert check("c.phase==='dead' && p.hp===0 && c.paused")
    page.tap('#op_again')
    check("advance(49)")
    assert check("c.phase==='foot' && p.hp===100 && !c.zug.stand.fest")
    check('sichern();advance(2)')
    page.keyboard.down('w')
    check("advance(108)")
    page.keyboard.up('w')
    print('Meter auf dem Zug',check("c.zug.stand.s"))
    assert check("c.zug.stand.s >= 24 && m.current.checkpoint === 1")
    check("sichern();advance(2)")
    page.keyboard.down('w')
    check('advance(113)')
    page.keyboard.up('w')
    check('advance(3)')
    print('Lok',check('[c.zug.stand.s,m.story.prompt()]'))
    assert check("m.story.prompt()") == 'Bremsen'
    touch('use')
    check('advance(44)')
    assert check("m.current.checkpoint") == 2
    page.keyboard.down('s')
    check("for (let i=0; i<95 && c.zug.stand.s>49.8; i++) advance()")
    page.keyboard.up('s')
    check('advance(2)')
    assert check("m.story.prompt()") == 'Sichern'
    touch('use')
    assert check("!c.zug && m.records.geisterzug?.completed === 1")
    page.tap('#op_free')

    start('ausgabe')
    tablet()
    page.tap('#op_front1')
    assert check("m.story.fronten()[1].active")
    check("sichern();advance(2)")
    assert check("m.current.checkpoint") == 1
    check("c.clearGround(m.get('wolle'));advance(3)")
    assert check("m.current.checkpoint") == 2
    check("""() => {
        sichern();advance(2)
        const q=m.objective(), r=c.innen.raeume.find(r=>r.key==='wolle')
        const [x,d]=r.lokal(q.x,q.z)
        ort({...r.sicht(x,d-2.2,0,0,0),y:q.y,room:'wolle'},q)
        advance(2)
    }""")
    assert check("m.story.prompt()") == 'Drucken'
    aufnahme('09-druck')
    touch('use')
    assert page.locator('.opZeitung').is_visible()
    page.tap('#op_free')
    tablet()
    page.tap('#op_zeitung')
    ausrichtung(392,810)
    assert page.locator('.opZeitung').is_visible()
    assert check("document.querySelector('#opModal').scrollWidth<=innerWidth")
    aufnahme('09-zeitung')
    page.tap('#op_free')
    assert check("!m.current && !c.paused && !c.zug")
    check("m.update(65);advance()")
    tablet()
    page.tap('#op_funk')
    assert check("m.current.funk")
    ende()
    print('Missionen 04 bis 09 · Touch, Kontrollpunkte und Funk OK')
