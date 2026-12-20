"""Exakte Safe-Area-Ränder, Dialogpause und Wiederaufnahme im laufenden Chrome-Spiel."""
from browser import observe_page, Server, ThreadingHTTPServer, Thread, Path, sync_playwright, argparse, json


def exercise(p, base, out, log):
    cdp=p.context.new_cdp_session(p)
    p.set_default_timeout(11000)
    e=p.evaluate
    log['network']=observe_page(p,log['errors'])
    def tap(sel):
        p.locator(sel).first.tap()
    def frame(w,h,top,left,bottom,right):
        p.set_viewport_size(dict(width=w,height=h))
        cdp.send('Emulation.setSafeAreaInsetsOverride',{'insets':dict(top=top,left=left,bottom=bottom,right=right)})
        p.wait_for_timeout(310)
        bounds=e("""([l,t,b,r])=>[...document.querySelectorAll(
          '#top button,#dock button,#photoBar button,#status button,#home button,#wake,.studio'
        )].flatMap(el=>{
           const q=el.getBoundingClientRect();
           if(!q.width || !q.height)return [];
           if(q.left<l-.6||q.right>innerWidth-r+.6||q.top<t-.6||q.bottom>innerHeight-b+.6||
              q.width<47.9||q.height<47.9||!el.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2)))
             return [[el.textContent,q.x,q.y,q.width,q.height]];
           return [];
        })""",[left,top,bottom,right])
        return bounds
    def audit(name):
        for size in [(320,568,0,0,0,0),(390,844,47,0,34,0),(844,390,0,47,21,47),(667,375,0,28,20,0)]:
            issues=frame(*size)
            if issues:log['layout'].append([name,size,issues])
            if name in ('photo','status') or size[0]==390:
                p.screenshot(path=str(out/(name+'-safe-'+str(size[0])+'.jpg')),quality=86)
    p.goto(base+'?dev')
    p.wait_for_function('!!window.game?.dev?.tick')
    e("""()=>{document.querySelector('#ted-dev').style.display='none';
      game.dev.hour=13;game.state.settings.quality='low';game.view.resize();}""")
    tap('#wake');audit('menu')
    tap('#home [data-do=visit]');audit('hud')
    tap('#top [data-do=photo]');audit('photo')
    tap('#photoBar [data-do=leavePhoto]')
    tap('#dock [data-value=play]');tap('#panel [data-value=games]');tap('#panel [data-value="1"]')
    p.wait_for_function("game.play.status.includes('0/3')")
    audit('status')
    tap('#top [data-value=menu]')
    p.wait_for_function("game.panels.current==='menu'")
    snapshot='[game.actor.time,game.actor.cat.toArray(),game.play.status]'
    start=e(snapshot)
    p.wait_for_timeout(550)
    assert start==e(snapshot),[start,e(snapshot)]
    log['dialog-paused']=True
    tap('#panel [data-value=settings]')
    p.locator('input[data-volume=master]').press('Home')
    assert e('game.state.settings.volumes.master')==0
    tap('#sheet [data-do=close]')
    p.wait_for_function('t=>game.actor.time!==t',arg=start[0])
    assert e('game.play.active&&game.play.mode===1')
    log['dialog-resumed']=True
    # Verify interruption by a real tab change in Chromium.
    cdp.send('Emulation.setFocusEmulationEnabled',{'enabled':False})
    other=p.context.new_page()
    other.goto('about:blank')
    other.bring_to_front()
    p.wait_for_timeout(270)
    if e('document.hidden'):
        before=e(snapshot)
        p.wait_for_timeout(380)
        assert before==e(snapshot)
        p.bring_to_front()
        p.wait_for_function('t=>game.actor.time!==t',arg=before[0])
        log['hidden-tab']='paused and resumed'
    else:
        log['hidden-tab']='headless browser left tab visible'
    other.close()
    p.bring_to_front()
    # Headless Chromium may leave all tabs visible. Freeze and resume via the
    # Chrome lifecycle API and record actual browser events, not synthetic DOM events.
    e("""()=>{
       window.lifecycle=[];
       for(const type of ['freeze','resume','visibilitychange']){
         document.addEventListener(type,ev=>lifecycle.push({
           event:type, trusted:ev.isTrusted, hidden:document.hidden,
           time:game.actor.time, mode:game.play.mode
         }));
       }
    }""")
    window_id=cdp.send('Browser.getWindowForTarget')['windowId']
    cdp.send('Browser.setWindowBounds',dict(windowId=window_id,bounds=dict(windowState='minimized')))
    p.wait_for_timeout(210)
    cdp.send('Page.setWebLifecycleState',{'state':'frozen'})
    p.wait_for_timeout(420)
    cdp.send('Page.setWebLifecycleState',{'state':'active'})
    cdp.send('Browser.setWindowBounds',dict(windowId=window_id,bounds=dict(windowState='normal')))
    p.bring_to_front()
    p.wait_for_timeout(220)
    log['lifecycle']=e('lifecycle')
    pair=[event for event in log['lifecycle'] if event['event'] in ('freeze','resume')]
    if pair:
        assert [event['event'] for event in pair]==['freeze','resume'],log
        assert all(entry['trusted'] and entry['mode']==1 for entry in pair)
        assert pair[0]['time']==pair[1]['time']
        p.wait_for_function('t=>!document.hidden&&game.actor.time!==t',arg=pair[1]['time'])
    else:
        log['freeze']='Not observed in this headless session'
    # Resume with a real swipe and running clock, no simulated time steps.
    for kind,points in [('touchStart',[(290,180)]),('touchMove',[(315,177)]),('touchMove',[(343,166)]),('touchEnd',[])]:
        cdp.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[dict(x=x,y=y,id=1) for x,y in points]))
    p.wait_for_function("game.play.status.includes('1/3')",timeout=15000)
    log['first-throw']=e('game.play.status')
    # Die Runde muss trotz stummgeschaltetem, weiter aktivem Web-Audio-Mixer zählen.
    probe=e('game.audio.probe()')
    assert probe['state']=='running' and probe['peak']<.000005,probe
    log['mutedPeak']=probe['peak']
    tap('#status button')
    p.wait_for_function('!game.play.active')
    assert not log['errors'] and not log['layout'],log


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--output',type=Path,required=True)
    out=parser.parse_args().output.resolve()
    out.mkdir(parents=True,exist_ok=True)
    log=dict(errors=[],layout=[])
    with ThreadingHTTPServer(('127.0.0.1',0),Server) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        try:
            log['browser']=browser.version
            context=browser.new_context(is_mobile=True,has_touch=True,viewport=dict(width=390,height=844))
            page=context.new_page()
            exercise(page,f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/',out,log)
        finally:
            (out/'resume.json').write_text(json.dumps(log,indent=2,ensure_ascii=False),'utf8')
            print(ascii(log))
            browser.close()
            server.shutdown()
