from pathlib import Path
from playwright.sync_api import sync_playwright

tests = Path(__file__).resolve().parent
source = (tests / 'ted-invaders.test.cjs').read_text(encoding='utf8')
pilot = source[source.index('function route(g)'):source.index('function run(key')]
with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome')
    for w,h in [(1280,720),(360,800),(844,390)]:
        errors = []
        mobile = w<1000
        p = browser.new_page(viewport=dict(width=w,height=h),has_touch=mobile,is_mobile=mobile)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(6000)
        p.goto((tests.parent/'ted-invaders'/'index.html').as_uri())
        p.evaluate("localStorage.setItem(storageKey,JSON.stringify({best:105,sound:false,mono:true}))")
        p.reload()
        def press(key):
            el = p.locator('#'+key)
            el.tap() if mobile else el.click()
        assert p.evaluate('!g.arcade&&g.fleet.length===34&&record===105&&mono')
        press('arcade')
        press('play')
        if mobile: press('shoot')
        else: p.keyboard.press('Space')
        assert p.evaluate('!!g.shot||g.score>0')
        press('pause')
        assert p.evaluate("g.state==='paused' && g.arcade && g.wave===0")
        press('play')
        for wave in range(3):
            if wave: press('play')
            assert p.evaluate('g.wave')==wave
            state = p.evaluate('''() => {
              const shoot=g=>fire(g,signal);
              '''+pilot+'''
              let axis=0;
              for(let i=0;i<24000&&g.state==='playing';i++){
                if(i%5===0)axis=route(g);
                step(g,STEP,axis,signal);
              }
              return g.state;
            }''')
            assert state==('won' if wave==2 else 'between'),(w,wave,state)
        best = p.evaluate('g.score')
        assert best>105 and p.evaluate('record===105')
        press('classic')
        p.reload()
        assert p.evaluate('arcadeBest')==best and p.evaluate('record===105 && !g.arcade')
        assert not errors, errors
        print(w,h,'Klassik',105,'Arcade',best)
        p.close()
    # Controls und der echte frame()-Aufruf bleiben aktiv. Nur das Eintreffen der
    # Bilder wird im zweiten Durchgang kontrolliert, damit beide Monitore dieselben
    # Tastendrücke und denselben Zufall erhalten.
    url = (tests.parent/'ted-invaders'/'index.html').as_uri()
    drive = (tests/'ted-invaders.pilot.js').read_text(encoding='utf8')
    def check_controls(page, ids):
        missed = page.evaluate("""ids=>ids.filter(id=>{
          const el=document.getElementById(id), r=el.getBoundingClientRect();
          return !r.width || r.left<0 || r.top<0 || r.right>innerWidth+.1 || r.bottom>innerHeight+.1 ||
              !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        })""", ids)
        assert not missed, (page.viewport_size, missed)

    def install(page):
        page.add_init_script("""let testSeed=7;
          Math.random=()=>((testSeed=Math.imul(testSeed,1664525)+1013904223>>>0)/4294967296);
          window.requestAnimationFrame=fn=>{window.paint=fn;return 1};
          window.framesForTest=n=>{for(let i=0;i<n;i++)paint(last+1000/30+.000001)};
        """)
        page.goto(url)
        page.set_default_timeout(7000)
        page.add_script_tag(content=drive)

    def run_room(page):
        return page.evaluate("""() => {
          const key=(type,code)=>dispatchEvent(new KeyboardEvent(type,{code,cancelable:true}));
          let direction=0, shots=0, warnings=0, previous=null;
          for(let i=0;g.state==='playing'&&i<2000;i++){
            const {axis,press}=warehouseInput(g);
            if(g.warning && g.warning!==previous)warnings++;
            previous=g.warning;
            if(axis!==direction){
              if(direction)key('keyup',direction<0?'ArrowLeft':'ArrowRight');
              if(axis)key('keydown',axis<0?'ArrowLeft':'ArrowRight');
              direction=axis;
            }
            if(press){key('keydown','Space');key('keyup','Space');shots++}
            framesForTest(1);
          }
          if(direction)key('keyup',direction<0?'ArrowLeft':'ArrowRight');
          return [g.state,g.score,g.lives,shots,warnings,Math.round(g.t*120),g.mission.progress,
            g.shields.map(b=>Array.from(b.mask).join(''))];
        }""")

    errors = []
    runs = []
    for green in (False, True):
        p = browser.new_page(viewport=dict(width=1366, height=768),
                             reduced_motion='reduce' if green else 'no-preference')
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('requestfailed',lambda r:errors.append(r.url))
        install(p)
        p.evaluate("""() => {
          localStorage.setItem(storageKey,JSON.stringify({best:512,sound:false,mono:false}));
          localStorage.setItem(arcadeKey,JSON.stringify({best:701}));
          localStorage.setItem(warehouseKey,JSON.stringify({best:80}));
        }""")
        p.reload()
        p.add_script_tag(content=drive)
        assert p.evaluate("record===512 && arcadeBest===701 && warehouseBest===80")
        if green:
            p.keyboard.press('g')
        assert p.evaluate("document.body.classList.contains('mono') && reduced.matches") == green
        p.locator('#warehouse').click()
        assert p.evaluate("g.mission && g.state==='ready' && !g.practice")
        current = []
        for i in range(4):
            p.keyboard.press('Enter')
            assert p.evaluate("g.state==='playing' && g.wave") == i
            info = run_room(p)
            assert info[0] == ('won' if i==3 else 'between'), (i,info[:-1],errors)
            assert info[3] and p.evaluate("record===512 && arcadeBest===701 && warehouseBest===g.score")
            current.append(info)
        print('Grün reduziert' if green else 'Farbe', [row[:-1] for row in current])
        runs.append(current)
        p.reload()
        assert p.evaluate("[record,arcadeBest,warehouseBest,mono]") == [512,701,current[-1][1],green]
        p.close()
    assert runs[0] == runs[1]

    p = browser.new_page(viewport=dict(width=320,height=640),has_touch=True,is_mobile=True)
    p.on('pageerror',lambda e:errors.append(str(e)))
    install(p)
    p.evaluate("localStorage.setItem('ted-invaders.preview.v1',JSON.stringify({best:115,sound:false,mono:true}))")
    p.reload()
    p.add_script_tag(content=drive)
    assert p.evaluate("record===115 && mono && !enabled && JSON.parse(localStorage.getItem(storageKey)).best===115")
    for w,h in [(320,568),(390,844),(568,320),(844,390),(320,640)]:
        p.set_viewport_size(dict(width=w,height=h))
        check_controls(p,['warehouse','classic','arcade','sound','monitor','left','right','shoot','play'])
    p.locator('#play').tap()
    cdp = p.context.new_cdp_session(p)
    def finger(selector, number):
        r = p.locator(selector).bounding_box()
        return dict(x=r['x']+r['width']/2,y=r['y']+r['height']/2,id=number)
    def touch(event, points):
        cdp.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=points))
    for w,h in [(320,640),(844,390)]:
        p.set_viewport_size(dict(width=w,height=h))
        check_controls(p,['pause','left','right','shoot'])
        left,shot = finger('#left',1),finger('#shoot',2)
        x = p.evaluate("g.x")
        touch('touchStart',[left])
        p.evaluate("framesForTest(2)")
        touch('touchStart',[left,shot])
        assert p.evaluate("touch.size===2 && !!g.shot && g.x") < x
        touch('touchCancel',[])
        assert p.evaluate("!touch.size && !document.querySelector('.down')")
        x = p.evaluate("g.x")
        p.evaluate("framesForTest(32)")
        assert p.evaluate("g.x") == x and p.evaluate("g.shot===null")
    p.keyboard.down('d')
    p.evaluate("framesForTest(2);window.dispatchEvent(new Event('blur'))")
    assert p.evaluate("g.state==='paused' && !held.size && !touch.size")
    p.keyboard.up('d')
    p.keyboard.press('p')
    p.evaluate("while(!g.warning && g.state==='playing' && g.t<12)framesForTest(1)")
    assert p.evaluate("!!g.warning")
    p.keyboard.press('Escape')
    before = p.evaluate('JSON.stringify(g)')
    p.evaluate('framesForTest(50)')
    assert p.evaluate('JSON.stringify(g)') == before
    p.keyboard.press('p')
    p.evaluate("framesForTest(6)")
    assert p.evaluate("!g.warning && g.incoming.length===1")
    p.keyboard.down('Space')
    p.evaluate("framesForTest(35)")
    p.keyboard.down('Space')
    assert p.evaluate("!g.shot")
    p.keyboard.up('Space')
    p.reload()
    p.add_script_tag(content=drive)
    p.locator('#warehouse').tap()
    for i in range(3):
        p.locator('#play').tap()
        assert run_room(p)[0] == 'between'
    p.locator('#play').tap()
    p.evaluate("for(let i=0;i<600 && g.state==='playing';i++)framesForTest(1)")
    assert p.evaluate("g.state==='lost' && !g.lives && g.wave===3")
    check_controls(p,['practice','play','warehouse'])
    # Ein Übungssieg muss auch über einem niedrigen bisherigen Rekord ungewertet bleiben.
    p.evaluate("warehouseBest=10;localStorage.setItem(warehouseKey,JSON.stringify({best:10}))")
    p.locator('#practice').tap()
    assert p.evaluate("g.practice && g.wave===3 && !g.score && g.lives===3")
    assert run_room(p)[:2] == ['won',650]
    assert p.evaluate("warehouseBest===10 && JSON.parse(localStorage.getItem(warehouseKey)).best===10")
    p.locator('#play').tap()
    assert p.evaluate("g.wave===0 && !g.practice && !g.score && g.mission && g.lives===3")
    p.close()

    for blocked in (True,False):
        p=browser.new_page()
        p.on('pageerror',lambda e:errors.append(str(e)))
        if blocked:
            p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})")
        else:
            p.add_init_script("""localStorage.setItem('ted-invaders.one-wave.v1','oops');
              localStorage.setItem('ted-invaders.arcade.v1','{"best":-5}');
              Storage.prototype.setItem=()=>{throw Error('quota')};""")
        install(p)
        assert p.evaluate("!record && !arcadeBest && !warehouseBest")
        p.locator('#warehouse').click()
        p.locator('#play').click()
        p.wait_for_function("synth && synth.state==='running'",polling=25)
        assert p.evaluate("""() => {
          for(let i=0;i<6;i++)signal('hit',i%4);
          const peak=voices.size;pause();return peak===8&&!voices.size;
        }""")
        p.keyboard.press('p')
        p.keyboard.press('m')
        assert p.evaluate("!enabled && !voices.size")
        assert run_room(p)[0]=='between'
        assert p.evaluate("warehouseBest>0 && !record && !arcadeBest")
        p.close()
    assert not errors, errors
    print('Chrome',browser.version,'Dosenlager, Pause, Zweifingereingabe, Abbruch, Übung, Web Audio und Speicher geprüft.')
    browser.close()
