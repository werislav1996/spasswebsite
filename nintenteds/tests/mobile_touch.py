"""Mobile Chrome. Eingaben über CDP und Playwright, Spielzeit im Prüfmodus in 1/30 s.
Ausführen mit python -B tests/mobile_touch.py --output <Verzeichnis ausserhalb der Website>.
"""
from browser import observe_page, Server, ThreadingHTTPServer, Thread, Path, sync_playwright, argparse, json

SIZES = [(320,568),(568,320),(375,667),(667,375),(390,844),(844,390),(430,932),(932,430)]


def check(page, url, out, report):
    report['network']=observe_page(page,report['errors'])
    page.set_default_timeout(6500)
    cdp=page.context.new_cdp_session(page)
    ev=page.evaluate
    def tap(selector):
        page.locator(selector).first.tap()
    def touch(event, *positions):
        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+event,
            touchPoints=[dict(x=x,y=y,id=i+1,radiusX=3,radiusY=3) for i,(x,y) in enumerate(positions)]))
    def screen(name):
        page.wait_for_timeout(110)
        page.screenshot(path=str(out/(name+'.jpg')),quality=88)
    def tick(t):
        return ev('seconds=>tick(seconds)',t)
    def size(w,h):
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_function('([w,h])=>innerWidth===w && innerHeight===h',arg=[w,h])
        page.wait_for_timeout(110)
    def shot_point(js):
        return ev('screenPoint('+js+')')
    def swipe(dx,dy,at=None):
        w,h=page.viewport_size.values()
        x,y=at or (w*.48-dx*.5,h*.45-dy*.5)
        touch('Start',(x,y))
        for n in range(1,6):
            touch('Move',(x+dx*n/5,y+dy*n/5))
        touch('End')
    def status():
        return ev('game.play.status')
    def audit(name):
        issues=ev("""()=>[...document.querySelectorAll('#top button,#dock button,#photoBar button,#status button,#home button,#wake,.studio')].flatMap(el=>{
          const r=el.getBoundingClientRect(),s=getComputedStyle(el);
          if(!r.width || !r.height)return [];
          const clipped=r.left<-.6 || r.top<-.6 || r.right>innerWidth+.6 || r.bottom>innerHeight+.6;
          const overlapped=!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
          return clipped||overlapped||r.width<47.99||r.height<47.99 ?
            [[el.textContent.trim()||el.ariaLabel, Math.round(r.width),Math.round(r.height),clipped,overlapped]]:[];
        })""")
        if issues:
            report['layout'].append([name,page.viewport_size,issues])
    def audit_sizes(name):
        for w,h in SIZES:
            size(w,h)
            audit(name)
            if w in (320,568,375,667):
                screen(f'{name}-{w}')
    page.goto(url+'?dev')
    page.wait_for_function('!!window.game?.dev?.tick')
    ev("""()=>{
      const {actor:a,view:v,play:p,dev:d,state,world}=game;
      d.speed=0;d.hour=14;d.snap=true;d.noAI=true;state.settings.quality='low';v.resize();
      window.inputs={};for(const type of ['pointerdown','pointerup','pointercancel'])document.addEventListener(type,e=>{
        if(e.isTrusted&&e.pointerType==='touch')inputs[type]=(inputs[type]||0)+1;
      },{capture:true});
      document.querySelector('#ted-dev').style.display='none';
      let t=0;
      window.tick=seconds=>{
        for(let i=0;i<seconds*30 && !game.paused;i++){
          t+=1/30;p.update(1/30);
          a.update(1/30,{hour:14,weather:'Sonne',active:p.active,noAI:true,focus:p.focus,quality:'low'});
        }
        v.draw({dt:1/30,t,hour:14,weather:'Sonne',actor:a,play:p,dev:d});
        return [p.status,a.action,a.cat.toArray()];
      };
      window.screenPoint=p=>{
        const q=new THREE.Vector3().copy(p).project(v.camera);
        return [(1+q.x)*innerWidth*.5,(1-q.y)*innerHeight*.5];
      };
      window.toys=()=>game.scene.children.find(o=>o.name.startsWith('NINTENTEDS · ')).children;
    }""")
    page.evaluate('document.fonts.ready')
    audit_sizes('intro')
    tap('#wake');tick(1.2);audit_sizes('home')
    tap('#home [data-do=visit]');tick(1.4)
    audit_sizes('hud')
    size(375,667)
    # A genuine pinch must not become a tap when the second finger lifts.
    z=ev('game.view.zoom')
    touch('Start',(59,330),(312,330));touch('Move',(24,373),(347,373));touch('End')
    report['pinch']=ev('[game.view.zoom,game.view.pan.toArray()]')
    assert abs(report['pinch'][0]-z)>.1
    assert abs(report['pinch'][1][2])>.001
    # Cancel during a camera swipe, then start with a fresh pointer after rotation.
    touch('Start',(30,301));touch('Move',(65,324));touch('Cancel')
    size(667,375)
    a=ev('game.view.angle')
    swipe(54,8,(28,171))
    assert abs(ev('game.view.angle')-a)>.12
    # Check that taps, swipes and two-finger gestures remain independent.
    size(375,667)
    ev("game.view.set('follow')");tick(.6)
    n=shot_point("game.ted.head.localToWorld(new THREE.Vector3(0,.045,.13))")
    touch('Start',n);touch('Move',(n[0]+6,n[1]+3));tick(.2);touch('Cancel')
    assert ev('!!game.lastZone')
    report['pet']=ev('game.lastZone')
    for i,(w,h) in enumerate(SIZES[2:]+SIZES[2:4]):
        try:
            size(w,h)
            if ev('game.mode')!='game':tap('#home [data-do=visit]')
            tap('#dock [data-value=play]');tap('#panel [data-value=games]')
            tap(f'#panel [data-do=game][data-value="{i}"]')
            if i==6:tap('#panel [data-do=train][data-value="2"]')
            if i==7:tap('#panel [data-do=mission][data-value="1"]')
            page.wait_for_function('i=>game.play.mode===i',arg=i)
            tick(16)
            audit('spiel'+str(i))
            screen('spiel-'+str(i))
            if i==0:
                for j in range(8):
                    swipe(102 if j%2 else -102,7)
                    print('Feder',ascii(tick(4.7)),flush=True)
                    if ev('game.state.scores.game0'): break
            elif i==1:
                ball="game.scene.getObjectByName('Kleiner Ball').position.toArray()"
                initial=ev(ball)
                touch('Start',(155,163));touch('Move',(225,156));touch('Cancel');tick(3)
                assert '0/3' in status() and ev(ball)==initial,status()
                # Zweiter Finger erst nach dem Beginn eines gültig langen Wischs.
                touch('Start',(155,163));touch('Move',(225,156))
                touch('Start',(225,156),(455,172));touch('Move',(247,155),(421,165))
                touch('End');tick(2)
                assert '0/3' in status() and ev(ball)==initial,status()
                touch('Start',(255,179));touch('Move',(310,174))
                size(375,667);touch('End');tick(4)
                assert '0/3' in status() and ev(ball)==initial,status()
                report['noThrow']=['cancel','secondPointer','rotation']
                size(w,h)
                for j in range(6):
                    swipe(54 if j%2 else -54, -24 if j%2 else 36);tick(7)
                    if ev('game.state.scores.game1'):break
            elif i==2:
                for _ in range(2):
                    page.touchscreen.tap(*shot_point("game.actor.cat.clone().setY(.34)"));tick(9)
            elif i==3:
                for j in [0,1,2]:
                    page.touchscreen.tap(*shot_point(f"toys()[{j}].position"))
                tick(37)
            elif i==4:
                for j,(dx,dy) in enumerate([(0,76),(92,0),(0,-76),(0,-76),(86,0),(0,78),(0,-80)]):
                    if j==3:size(844,390);tick(.2)
                    swipe(dx,dy);tick(5.2)
            elif i==5:
                for j in range(10):
                    pt=shot_point("({x:"+str(-.45 if j%2 else .5)+",z:6.52,y:.02})")
                    page.touchscreen.tap(*pt);tick(3.6)
                    if ev('game.state.scores.game5'):break
            elif i==6:
                for _ in range(5):
                    swipe(-92,1);tick(3)
                    if ev('game.state.tricks[2]'):break
            elif i==7:
                page.touchscreen.tap(w*.42,h*.39);tick(.83)
                tap('#photoBar [data-do=pause]')
                assert ev('game.paused')
                tap('#photoBar [data-do=shot]')
                page.wait_for_function('game.capture?.blob.size>0')
                tap('#photoBar [data-do=pause]')
            score=ev('game.state.scores.game'+str(i))
            report['scores'][str(i)]=score
            print(i,ascii([score,status()]),flush=True)
            assert score, [i,status()]
        except Exception as e:
            report['errors'].append([i,str(e)[:290],status()])
            screen('fehler-'+str(i))
        finally:
            if ev("game.panels.current!==''"):tap('#sheet [data-do=close]')
            if ev('game.play.active'):
                tap('#status [data-do=cancel]')
            if ev("game.view.mode==='photo'"):tap('#photoBar [data-do=leavePhoto]')
            tick(2)
            assert not ev('game.play.active')
    report['inputs']=ev('inputs')
    assert not report['errors'],report['errors']
    assert not report['layout'],report['layout']


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--output',type=Path,required=True)
    out=parser.parse_args().output.resolve()
    out.mkdir(parents=True,exist_ok=True)
    log=dict(scores={},errors=[],layout=[])
    with ThreadingHTTPServer(('127.0.0.1',0),Server) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        log['browser']=browser.version
        try:
            page=browser.new_page(is_mobile=True,has_touch=True,viewport=dict(width=375,height=667))
            check(page,f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/',out,log)
        finally:
            (out/'touch.json').write_text(json.dumps(log,indent=2,ensure_ascii=False),'utf8')
            print(ascii(log))
            browser.close()
            server.shutdown()
