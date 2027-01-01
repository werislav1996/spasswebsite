"""Huttwil auf einem Touch-Viewport, mit echten Wachen, HUD und WebGL-Bildern."""


def pruefen(page, cdp, touch, ausrichtung, aufnahme):
    check = page.evaluate
    mini = page.locator('#opMinikarte')
    werkzeug = page.locator('#opMiniWerkzeug')

    def karte(radius):
        assert mini.is_visible() and mini.get_attribute('data-radius') == str(radius)
        assert mini.evaluate("""el => {
          const m=el.getBoundingClientRect()
          if(m.left<0 || m.top<0 || m.right>innerWidth || m.bottom>innerHeight) return false
          return [...document.querySelectorAll('#stick,#touch > button,#pause,#tabletTaste10')]
            .every(t=>{
              const r=t.getBoundingClientRect()
              return !r.width || !r.height || r.left>=m.right || r.right<=m.left || r.bottom<=m.top || r.top>=m.bottom
            })
        }""")
        return mini.bounding_box()

    def finger(halten=False, dx=0, dy=0):
        r = mini.bounding_box()
        ort = {'x': r['x'] + r['width'] / 2, 'y': r['y'] + r['height'] / 2}
        def event(art):
            cdp.send('Input.dispatchTouchEvent', {'type': art, 'touchPoints': [] if art == 'touchEnd' else [ort]})
        event('touchStart')
        if halten:
            page.wait_for_timeout(590)
        if dx or dy:
            ort['x'] += dx
            ort['y'] += dy
            event('touchMove')
        event('touchEnd')
        assert werkzeug.is_visible()

    # Das Gelände an der Brocki liegt unter dem Nullpunkt. Die benachbarten
    # Wachen für den reproduzierbaren Vergleich kurz am Schiessen hindern.
    standort = check("""() => {
      const c=window.c=huttwilTest, p=c.player
      c.flight.end()
      c.vehicles.insertion(null)
      c.phase='foot'
      c.shieldUntil=c.time+80
      const u=window.wache=c.infantry.units.find(u=>u.id==='brocki/wache/1')
      for (const v of c.infantry.units) if(Math.hypot(v.x-u.x,v.z-u.z)<45) v.stunnedUntil=c.time+18
      c.clearGround({x:u.x+3.7,z:u.z})
      p.yaw=Math.atan2(u.x-p.x,p.z-u.z)
      p.pitch=-.315
      c.foot.reset()
      advance(4)
      if(!(u.hp>0 && u.y<0 && u.rig.key.endsWith('/nah') &&
          c.visible(c.camera.position,{x:u.x,y:u.y+1.2,z:u.z}))) throw Error('Keine nahe Wache')
      return {x:p.x,z:p.z}
    }""")
    quer = karte(75)
    assert mini.locator('canvas').evaluate("""el => {
      const d=el.getContext('2d').getImageData(0,0,el.width,el.height).data
      for(let i=0;i<d.length;i+=4) if(d[i]>225 && d[i+1]<115 && d[i+2]<100) return true
      return false
    }""")
    aufnahme('Brocki-Wache')
    check("""() => {
      const u=wache, at=new THREE.Vector3(u.x,u.y+1.23,u.z)
      c.infantry.damage(u,160,at,{id:'rifle',zone:'chest',dir:at.clone().sub(c.camera.position).normalize()})
    }""")

    def lage(frames):
        t, hp, sichtbar, winkel = check("""n => {
          advance(n,1/60)
          const u=wache, figur=u.rig.node
          const oben=new THREE.Vector3(0,1,0).applyQuaternion(figur.quaternion)
          return [c.time-u.dead,u.hp,figur.visible,Math.acos(Math.min(1,Math.max(-1,oben.y)))*180/Math.PI]
        }""", frames)
        print('Brocki · %.2f s · %d LP · %.2f° zur Senkrechten' % (t, hp, winkel))
        assert hp == 0 and sichtbar and 67 < winkel < 113

    lage(120)
    lage(252)
    aufnahme('Brocki-Quer')
    ausrichtung(392, 810)
    hoch = karte(75)
    lage(0)
    assert check("""() => {
      const ziel = document.getElementById('goal').getBoundingClientRect()
      return ['health', 'armament', 'tabletTaste10'].every(id=>{
        const r = document.getElementById(id).getBoundingClientRect()
        return ziel.bottom <= r.top || ziel.right <= r.left
      })
    }""")
    aufnahme('Brocki-Hoch')
    eingabe = '[c.player.pitch,c.player.yaw,c.arsenal.status.ammo]'
    tasten = """() => [...document.querySelectorAll('#stick,#touch > button')]
      .map(t => t.getBoundingClientRect().toJSON())"""
    positionen = check(tasten)
    vorher = check(eingabe)
    finger(halten=True)
    page.tap('#opMiniPlus')
    check('advance()')
    assert karte(75)['width'] > hoch['width']
    finger(dx=144, dy=100)
    neu = karte(75)
    assert abs(neu['x'] - hoch['x']) > 40
    aufnahme('Minikarte-Anpassen')
    page.tap('#opMiniFertig')
    assert werkzeug.is_hidden() and check(eingabe) == vorher
    assert check(tasten) == positionen
    profil = check("JSON.parse(localStorage.getItem('fehldruck.huttwil.minikarte.v1'))")
    assert profil['portrait']['skala'] > 1 and not profil['landscape']
    mini.tap()
    assert page.locator('#hofShop[open] #kommando10 .opAtlas canvas').is_visible()
    assert check('c.paused') and mini.is_hidden()
    page.tap('#hofZu')
    check('advance()')
    assert check(eingabe) == vorher
    ausrichtung(810, 392)
    assert karte(75) == quer
    ausrichtung(392, 810)
    assert karte(75) == neu
    finger(halten=True)
    page.tap('#opMiniStandard')
    page.tap('#opMiniFertig')
    assert karte(75) == hoch
    assert check(tasten) == positionen
    ausrichtung(810, 392)
    print('Minikarte · Halten, Grösse, Ziehen, Tablet, Drehen, Standard ohne Feuer oder Kamerabewegung')
    # Die Figur ausser Sichtweite freigeben und bei der Rückkehr neu zuordnen.
    check('q=>{c.clearGround({x:q.x+180,z:q.z});advance(2)}', standort)
    assert check('!wache.rig')
    check('q=>{c.clearGround(q);advance(2)}', standort)
    lage(0)
    check("""() => {
      const {x,z}=c.player, q=c.vehicles.supply('Humvee',x,z)
      if(!q) throw Error('Kein Parkplatz')
      c.clearGround(q)
      advance()
    }""")
    assert touch('use') == 'vehicle'
    karte(150)
    assert touch('swap') == 'vehicle' and check("c.vehicles.current.role==='Schütze'")
    karte(150)
    aufnahme('Humvee-150m')
    assert touch('use') == 'foot'
    karte(75)
    page.tap('#pause')
    assert mini.is_hidden()
    page.tap('#home')
    assert page.locator('#menu').is_visible() and not mini.count() and not werkzeug.count()
    print('OK · 75 m zu Fuss, 150 m am Steuer und Geschütz, Verlassen und Rückkehr')
