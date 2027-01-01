"""Durchlauf am PC oder auf Mobile im FEHLDRUCK-Client mit laufender Welt und regulärem Schaden.

Die Wegsuche und das Zielen gehören nur zum Prüfspieler. Sie speisen die
normalen Eingaben vor der Spiellogik ein. Flugziele werden wie auf der Karte
fokussiert. Spieler, Gegner, Munition und Missionen behalten ihre Spielwerte.
"""

from pathlib import Path


def pruefen(page, cdp, touch, ausrichtung, aufnahme, mobil):
    check = page.evaluate
    check(Path(__file__).with_name('huttwil-spielprobe.js').read_text())
    auswahl = page.tap if mobil else page.click

    def aktion(name):
        if mobil:
            return touch(name)
        if name == 'fire':
            page.mouse.down()
            check('advance()')
            page.mouse.up()
        else:
            page.keyboard.press({'alt': 'b', 'aim': 'm', 'use': 'f', 'swap': 'q', 'reload': 'r'}[name])
        return check('advance()')

    def bild(name):
        if mobil:
            aufnahme(name)
        else:
            print(name, check('jetzt()'), flush=True)

    def tablet(tab):
        if mobil:
            auswahl('#tabletTaste10')
        else:
            page.keyboard.press('Tab')
            check('advance()')
        auswahl(f'#opModal [data-page="{tab}"]')

    def einsatz(art):
        if not check('m.base()?.captured'):
            tablet('map')
            auswahl('#opPosts [data-id="brocki"]')
            auswahl('#op_go')
            check('advance()')
        tablet('jobs')
        auswahl('#op_' + art)
        assert check('advance(2);m.current?.kind') == art
        print(art, check('jetzt()'), flush=True)

    def fertig(art):
        assert check('!m.current && c.paused && m.records[' + repr(art) + ']?.completed>0'), check('jetzt()')
        print('OK', art, check('m.records[' + repr(art) + '].saved'), check('jetzt()'), flush=True)
        auswahl('#op_free')
        assert check('!c.paused && !m.story && !v.list.some(u=>u.story) && !a.units.some(u=>u.story)')

    def luft():
        tablet('air')
        auswahl('#op_ac')
        assert check("advance();fl.active==='ac' && c.phase==='support'")

    def hinflug(ziel):
        tablet('cars')
        auswahl('#op_carUH60')
        check("lauf(21,()=>schutz(),()=>best()?.mode==='park',.1)")
        check('marsch(best(),.52,3,2)')
        assert aktion('use') == 'vehicle', check('jetzt()')
        check("async()=>{window.lz=await landeplatz(" + ziel + ")}")
        check("fliege(lz,145,145)")
        if check("c.phase==='vehicle'"):
            aktion('use')
        # Falls der Heli getroffen wurde, den normalen Absprung zu Ende spielen.
        if check('c.phase==="fall"'):
            aktion('use')
        if check('c.phase==="chute"'):
            check(
                "lauf(50,()=>({dx:clamp(angle(yaw(lz)-p.yaw),.23),z:clamp(dist(lz)/12)-.22}),()=>c.phase!=='chute',.1)"
            )
            if check('p.dachY!==undefined'):
                aktion('use')
                check('lauf(3,()=>schutz())')
            assert check("c.phase==='foot'"), check('jetzt()')
            return
        assert check("c.phase==='foot'"), check('jetzt()')

    assert check('c.mobile') == mobil
    assert check("c.phase==='ac130'")
    aktion('alt')
    aktion('alt')
    aktion('aim')
    check("fl.focus({x:basis.x,y:basis.y+1,z:basis.z-4});advance(4)")
    assert check('fl.index===2 && c.camera.fov===15')
    aktion('fire')
    check("advance(24)")
    check("luftkampf(()=>a.enemies(basis).filter(u=>u.layer!=='room'),8)")
    assert aktion('use') == 'ride'
    assert aktion('use') == 'fall'
    check('lauf(1.5,fall)')
    assert aktion('use') == 'chute'
    check("lauf(25,fall,()=>c.phase==='foot',.1)")
    luft()
    check("luftkampf(()=>v.list.filter(q=>q.hp&&q.hostile&&dist(q)<190),20)")
    check("luftkampf(()=>a.enemies(basis).filter(u=>u.layer!=='room'),8)")
    if check('fl.air()'):
        aktion('use')
    if check('p.dachY!==undefined'):
        aktion('use')
        check('lauf(3,()=>schutz())')
    print('Brocki', check('nahkampf()'), flush=True)
    check("lauf(9,()=>schutz())")
    assert check("basis.captured && c.paused"), check('[jetzt(),indoor()]')
    bild('01-brocki')
    auswahl('#op_free')

    einsatz('konvoi')
    aktion('alt')
    aktion('alt')
    assert check('c.turret.status().index===2')
    check('lauf(45,turm,()=>false,.085)')
    check('lauf(85,turm,()=>false,.075)')
    bild('02-konvoi')
    check('lauf(240,turm,()=>false,.075)')
    fertig('konvoi')

    einsatz('adlerauge')
    hinflug('c.monument')
    check('marsch(c.monument,.48,7,1,30,()=>!!m.current.checkpoint)')
    assert check('m.current.checkpoint===1'), check('jetzt()')
    bild('03-adlerauge')
    luft()
    check('luftwache(130)')
    fertig('adlerauge')

    einsatz('rettung')
    check('lauf(9,()=>schutz(),()=>!!m.current.kontakt)')
    check('marsch(m.current.kontakt,.56,2.75,1,35,()=>!!m.current.checkpoint)')
    assert check('m.current.checkpoint===1'), check('jetzt()')
    bild('04-rettung')
    luft()
    check('luftwache(15)')
    if check('fl.air()'):
        aktion('use')
    check('lauf(95,()=>schutz(),()=>c.paused,.1)')
    fertig('rettung')

    einsatz('nachtschicht')
    tablet('arms')
    auswahl('.ars-vorrat')
    auswahl('#hofZu')
    aktion('reload')
    check('lauf(3)')
    luft()
    check("luftkampf(()=>live().filter(u=>u.layer!=='room'&&dist(u,m.get('krone'))<75),13)")
    aktion('use')
    hinflug("m.get('krone')")
    check("marsch(m.get('krone'),.72,12,2,64,()=>!!m.current.checkpoint)")
    assert check('m.current.checkpoint===1'), check('jetzt()')
    check("marsch(m.objective(),.3,.9,1,35,()=>m.story.prompt()==='Befreien')")
    assert check('m.story?.prompt()') == 'Befreien', check('jetzt()')
    bild('05-nachtschicht')
    aktion('use')
    check('marsch(m.current.treff,.3,1.6,1,55);lauf(23,()=>schutz())')
    fertig('nachtschicht')

    einsatz('stahl')
    aktion('swap')
    assert check("v.current.role==='Schütze'")
    bild('06-stahl')
    check("lauf(8,turm,()=>!v.current)")
    if check('!!m.current'):
        luft()
        check('luftwache(60)')
    fertig('stahl')

    einsatz('tiefflug')
    luft()
    check('luftwache(26,undefined,()=>!!m.current.checkpoint)')
    assert aktion('use') == 'vehicle'
    assert check('m.current.checkpoint===1'), check('jetzt()')
    if mobil:
        taste = page.locator('#touch [data-key="jump"]').bounding_box()
        punkt = {'x': taste['x'] + taste['width'] / 2, 'y': taste['y'] + taste['height'] / 2}
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [punkt]})
        check('advance(26)')
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    else:
        page.keyboard.down('Space')
        check('advance(26)')
        page.keyboard.up('Space')
    assert check("p.y>m.current.basis.y+1")
    bild('07-tiefflug')
    check("lauf(18.4,()=>({steigen:true}),()=>!v.current,.1)")
    check("fliege(m.current.abhol,190,210)")
    check("lauf(45,()=>({}),()=>m.current.checkpoint===2,.1)")
    assert check('m.current?.checkpoint===2'), check('jetzt()')
    # Bei Verlust auf dem Rückflug müssen die vier Techniker am letzten
    # Kontrollpunkt bereits an Bord sein. Den zweiten Versuch höher fliegen.
    for versuch, hoehe in enumerate((190, 248)):
        if versuch:
            assert check("c.phase==='dead' && p.hp===0 && m.current?.checkpoint===2")
            auswahl('#op_again')
            check('advance()')
            assert check("v.current?.kind==='UH60' && m.current?.checkpoint===2")
        aufstieg = 28 if versuch else 21
        check(f"lauf({aufstieg},()=>({{steigen:true}}),()=>!v.current,.1)")
        check(f"fliege(m.current.basis,{hoehe},10)")
        luft()
        check("luftkampf(()=>feinde(),14)")
        aktion('use')
        check(f"fliege(m.current.basis,{hoehe},230)")
        if not check("c.phase==='dead'"):
            break
        print('Tiefflug ab Kontrollpunkt wiederholen', check('jetzt()'), flush=True)
    fertig('tiefflug')

    einsatz('geisterzug')
    # Auch der reguläre Neustart muss die Dachposition und Frist behalten.
    # Ein Ausfall darf eine fehlende Bremstaste nicht verdecken.
    for versuch in range(3):
        if versuch:
            stand = check("m.current?.dach")
            print("Wiederholen ab Kontrollpunkt", stand, flush=True)
            auswahl("#op_again")
            if stand:
                assert check("c.zug.station") == stand["station"]
                assert check("c.zug.stand.s") == stand["s"]
                assert check("c.zug.stand.x") == stand["x"]
            check("advance()")
        if not check("m.current?.checkpoint"):
            check("lauf(4.5,()=>schutz())")
            if not versuch:
                bild('08-geisterzug')
            check("lok()")
        if check("c.phase==='dead'"):
            continue
        assert check("m.current?.checkpoint===1"), check("jetzt()")
        luft()
        check("luftkampf(()=>feinde().filter(u=>u.hostile),7)")
        if check("fl.air() && !c.paused"):
            aktion("use")
        check("lok()")
        if not check("c.phase==='dead'"):
            break
    print("Lok", check("jetzt()"), flush=True)
    assert check("m.story?.prompt()==='Bremsen'"), check("jetzt()")
    aktion('use')
    check("lauf(3.8,()=>schutz());lok(true,8)")
    assert check("m.story?.prompt()==='Sichern'"), check("jetzt()")
    aktion('use')
    fertig('geisterzug')
    check('lauf(16,()=>schutz(),()=>p.hp>=100,.1)')

    einsatz('ausgabe')
    luft()
    check("luftwache(28,undefined,()=>!!m.current.checkpoint)")
    aktion('use')
    tablet('arms')
    auswahl('.ars-vorrat')
    auswahl('#hofZu')
    aktion('reload')
    check('lauf(3)')
    if not check("m.current?.checkpoint"):
        check("nahkampf(feinde,25)")
    if not check("m.current?.checkpoint"):
        # Hinter der Brocki kann eine Wache durch das Vordach geschützt sein.
        check("""() => {
            const q=br.sicht(10,36,0,0,0)
            q.y=c.height(q.x,q.z)
            marsch(q,.48,1,2,44,()=>!!m.current.checkpoint)
            if(!m.current.checkpoint)nahkampf(feinde,17)
        }""")
    assert check("m.current?.checkpoint===1"), check('jetzt()')

    if not check("m.base()?.captured"):
        check("marsch(basis,.48,3,2,35,()=>!!m.base())")
    luft()
    check("luftkampf(()=>live().filter(u=>u.layer!=='room'&&dist(u,m.get('wolle'))<88),15)")
    aktion('use')
    hinflug("m.get('wolle')")
    check("marsch(m.get('wolle'),.52,7,2,40,()=>m.current.checkpoint===2)")
    check("marsch(m.get('wolle'),.42,2,2,30);nahkampf(feinde,50)")
    assert check("!feinde().length && m.current?.checkpoint===2"), check('jetzt()')
    check("marsch(m.objective(),.32,1.75,1,25,()=>!!m.story.prompt())")
    assert check("m.story?.prompt()==='Drucken'"), check('jetzt()')
    bild('09-druck')
    aktion('use')
    assert page.locator('.opZeitung').is_visible()
    print(page.locator('.opZeitung').inner_text(), flush=True)
    fertig('ausgabe')
    tablet('jobs')
    auswahl('#op_zeitung')
    if mobil:
        ausrichtung(392, 810)
    assert page.locator('.opZeitung').is_visible()
    assert check("document.querySelector('#opModal').scrollWidth<=innerWidth")
    bild('09-zeitung')
    print('Abschlüsse', check('Object.keys(m.records)'), flush=True)
    assert check('basis.captured && Object.values(m.records).filter(q=>q.completed).length===8')
