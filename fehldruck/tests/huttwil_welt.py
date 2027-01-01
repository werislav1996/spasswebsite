"""Freies Spiel mit echter Huttwil-Karte, Testuhr und eingespielten Treffern.

Die Testuhr beschleunigt die Wartezeiten zwischen Ereignissen. Zwei Startposten,
Alarmstufe und die übrigen Eroberungen werden im Test gesetzt. Der Spielclient
verwendet die normale Tablet-Bedienung, Wegsuche, Schadenslogik und Speicherung.
"""


def pruefen(page, touch, ausrichtung, aufnahme, mobil, start):
    check = page.evaluate
    waehlen = page.tap if mobil else page.click
    page.set_default_timeout(180000)

    def tablet(tab):
        if mobil:
            waehlen('#tabletTaste10')
        else:
            page.keyboard.press('Tab')
            check('advance()')
        waehlen(f'#opModal [data-page="{tab}"]')
        assert check('c.paused')

    def verbinden():
        check("""() => {
          Object.assign(window,{c:huttwilTest,m:huttwilTest.missions,a:huttwilTest.infantry,
            v:huttwilTest.vehicles,p:huttwilTest.player,w:huttwilTest.welt})
          c.hitPlayer=()=>{}
          window.lage=()=>w.lage()
          window.takt=(dauer)=>{
            for(let i=0;i<Math.ceil(4*dauer);i++) w.update(.25)
          }
          window.gegner=()=>a.storyAlive('welt/angriff')
          window.angreifer=()=>v.storyAlive('welt/angriff')
          window.halten=()=>{
            for(const u of gegner())a.damage(u,1000)
            for(const f of angreifer())v.damage(f,5000)
            advance(2)
          }
        }""")

    verbinden()
    assert check('!lage().jetzt && !c.flugabwehr.active && !w.ziele().length')
    check("""() => {
      c.flight.end()
      v.insertion(null)
      c.phase='foot'
      for(const id of ['brocki','wolle']){
        const q=m.get(id)
        for(const u of a.enemies(q))a.damage(u,1000)
        q.captured=true
        w.erobert(q)
      }
      c.travel(m.get('brocki'))
      advance(5)
    }""")
    assert check("c.besatzung.wachen.length===2 && lage().hauptposten==='brocki'")
    assert check("c.versorgung.start(m.get('krone'),m.get('post')) || c.versorgung.start()")
    check("advance(3)")
    tablet('jobs')
    assert page.locator('.opStories .opCard').count() == 8
    waehlen('#op_lieferung')
    assert check("""() => {
      const pos=m.objective()
      advance(9)
      return pos?.welt?.startsWith('konvoi/') && Math.hypot(pos.x-m.objective().x,pos.z-m.objective().z)>1
    }""")
    print('Wachen und beweglicher Nachschub', check('m.objective().name'))
    check("takt(w.save().angriffIn+.25);advance(2)")
    assert check("lage().angriff?.id==='wolle' && gegner().length>=4 && lage().rest>115")
    tablet('jobs')
    assert page.locator('#op_verteidigen').is_visible()
    aufnahme('01-gegenangriff')
    waehlen('#op_abwehr')
    assert page.locator('#opPosts button').count() == 20
    assert 'Angriff' in page.locator('#opFocus').inner_text()
    assert page.locator('#opZiele [data-welt^="flak/"]').count() == 4
    waehlen('#opZiele [data-welt="flak/nord"]')
    assert '270 m' in page.locator('#opFocus').inner_text()
    if mobil:
        ausrichtung(392, 810)
    aufnahme('02-flugabwehr')
    waehlen('#op_mark')
    assert check("m.objective().welt==='flak/nord'")
    if mobil:
        ausrichtung(810, 392)
    tablet('air')
    waehlen('#op_ac')
    assert check("advance(2);c.phase==='support' && c.flight.active==='ac'")
    tablet('map')
    waehlen('#opZiele [data-welt="flak/nord"]')
    waehlen('#op_look')
    if mobil:
        assert page.locator('#touch [data-icon="zoom"]:visible').count() == 1
        for aktion in ('aim', 'aim', 'alt', 'alt'):
            touch(aktion)
    else:
        for taste in ('m', 'm', 'b', 'b'):
            page.keyboard.press(taste)
            check('advance()')
    assert check("advance(4);c.flight.index===2 && c.camera.fov===2")
    aufnahme('03-flugpult')
    if mobil:
        touch('fire')
    else:
        page.mouse.down()
        check('advance()')
        page.mouse.up()
    assert check('advance(75,1/30);lage().flak') == 1
    check("c.flight.end();advance(2)")
    assert check('lage().flak===1 && !m.objective() && c.phase==="foot"')
    tablet('jobs')
    waehlen('#op_verteidigen')
    assert check("advance(5);m.base()?.id==='wolle' && c.besatzung.wachen.some(u=>u.post===m.base())")
    check("a.damage(gegner()[0],28); advance()")
    tablet('jobs')
    rest = check('w.save().angriff.rest')
    hp = check('gegner().map(u=>u.hp)')
    waehlen('#op_adlerauge')
    assert check("""advance(20);m.current?.kind==='adlerauge' && !gegner().length && !angreifer().length
       && !c.besatzung.wachen.length && !c.flugabwehr.active && !v.list.some(u=>u.nachschub)""")
    assert check('w.save().angriff.rest') == rest
    tablet('jobs')
    waehlen('#op_cancel')
    waehlen('#hofZu')
    assert check("advance();!m.current && !!c.versorgung.ziel() && gegner().length>0")
    assert check('gegner().map(u=>u.hp)') == hp
    check("c.travel(m.get('brocki'));advance(3);c.save(true)")
    assert check('!c.storageError')
    # Beim Verlassen kann die Wache noch einen Schuss abgeben. Verglichen
    # wird der Stand im Moment des Speicherns.
    hp = check('gegner().map(u=>u.hp)')
    reserve = check('w.save().angriff.wache')
    rest = check('w.save().angriff.rest')
    print('Auftrag und Rückkehr', check('[lage().rest,gegner().length,angreifer().length,lage().flak]'))
    if mobil:
        page.set_default_timeout(260000)
        page.reload(wait_until='domcontentloaded')
        assert start() == 'foot'
        page.set_default_timeout(180000)
        verbinden()
        assert check("lage().flak===1 && lage().angriff.id==='wolle' && !!c.versorgung.ziel()")
        assert check('Math.abs(w.save().angriff.rest-' + str(rest) + ')<1')
        assert check('gegner().map(u=>u.hp)') == hp
        assert check('w.save().angriff.wache') == reserve
        print('Lokaler Spielstand mit laufendem Angriff geladen')
    check("""() => {
      const wagen=v.list.find(f=>f.id===c.versorgung.aktiv.wagen)
      v.damage(wagen,5000)
      halten()
    }""")
    assert check('lage().verteidigt===1 && lage().abgefangen===1 && !lage().angriff')
    check("""() => {
      takt(w.save().angriffIn+.25)
      if(!gegner().length)throw Error('Zweiter Angriff fehlt')
      takt(121)
    }""")
    assert check("lage().verloren===1 && !m.get('wolle').captured && m.spawn().captured")
    check("""() => {
      const q=m.get('wolle')
      c.clearGround(q)
      Object.defineProperty(a,'alarm',{configurable:true,value:4})
      takt(80)
    }""")
    assert check("lage().alarm===4 && v.storyAlive('welt/alarm')[0]?.kind==='Steinbock'")
    assert check("w.sperrt(lage().hilfe)>0")
    print('Abwehr, Abfangen, Verlust und Alarm', check('[lage().verloren,lage().verteidigt,lage().alarm]'))
    check("""() => {
      for(const q of a.posts.filter(p=>!p.captured)){
        q.captured=true
        w.erobert(q)
      }
      c.travel(m.get('brocki'))
      advance(5)
    }""")
    assert check("lage().befreit && lage().rekord===20 && lage().rueckerobert===1")
    tablet('jobs')
    waehlen('.opFeldzug summary')
    assert check('document.querySelector(".opFeldzug details").open')
    assert check('document.querySelector("#opContent").scrollWidth <= document.querySelector("#opContent").clientWidth+1')
    aufnahme('04-befreiung')
    waehlen('#hofZu')
    assert check("!c.paused && !document.querySelector('#reloadGraphics').offsetWidth")
    print('Huttwil befreit · 20/20 ·', 'Mobile' if mobil else 'Desktop')
